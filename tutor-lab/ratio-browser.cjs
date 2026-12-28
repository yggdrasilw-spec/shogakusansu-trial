const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(113,117)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(15000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,4)
 for(const g of shows){
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  const count=await p.evaluate(id=>{
   const g=lecture.shows.find(a=>a.id===id)
   const ctrl=k=>document.querySelector('[data-movie="'+k+'"]'),hit=k=>ctrl(k).click()
   if(ctrl('voice').getAttribute('aria-pressed')==='true')hit('voice')
   let frames=0
   const check=(condition,msg)=>{if(!condition)throw Error(id+' '+msg)}
   for(const alt of [false,true]){
    for(const [j,v] of g.examples.entries()){
     const seq=lecture.sequence(g,j,alt)
     check(seq.some((f,k)=>f.art!==lecture.sequence(g,j,!alt)[k]?.art),'duplicate views')
     for(let k=0;k<seq.length;k++){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===seq[k].caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true})
      const bounds=svg.getBoundingClientRect()
      const nodes=[...svg.querySelectorAll('rect,path,text,circle,polygon')]
      for(let t=0;t<=10;t++){
       for(const a of motion){a.pause();a.currentTime=t*a.effect.getComputedTiming().endTime/10}
       for(const el of nodes){
        if(el.tagName==='circle'){
         const c=el.getScreenCTM(),x=el.cx.baseVal.value,y=el.cy.baseVal.value
         const p=new DOMPoint(x,y).matrixTransform(c),radius=el.r.baseVal.value*Math.hypot(c.a,c.b)
         check(p.x-radius>=bounds.left-1&&p.x+radius<=bounds.right+1&&p.y-radius>=bounds.top-1&&p.y+radius<=bounds.bottom+1,key+' circle')
         continue
        }
        const r=el.getBoundingClientRect()
        check(r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1,key+' outside '+el.outerHTML)
       }

      }
      const [a,b,c]=v
      const get=name=>svg.querySelector('[data-piece="'+name+'"]')
      const txt=svg.textContent
      if(id==='endmark'){
       const ref=svg.querySelector('[data-base]')
       check(+ref.dataset.base===a&&+ref.getAttribute('width')===212,'base')
       if(k>=2){
        const width=+svg.querySelector('[data-compare]').getAttribute('width')
        check(Math.abs(width/212-b/a)<.0001,'scale')
        const pos=get('tip').transform.baseVal.getItem(0).matrix
        check(Math.abs(pos.e-42-width)<.0001&&pos.f===(k===2?118:150),'marker')
       }
       if(k===4)check(txt.includes(alt?b/2+' × '+2/a+' ＝ '+b/a:b+'cm は '+a+'cm の '+b/a+'倍'),'endpoint')
      }
      if(id==='frontback'){
       if(!alt)check([...svg.querySelectorAll('[data-cm]')].every((r,i)=>+r.getAttribute('width')===[a,b][i]*64),'lengths')
       if(alt)check(svg.querySelectorAll('[data-piece^=strip]').length===b&&+get('strip0').querySelector('rect').getAttribute('width')===a*64/b,'quotient')
       if(k===3)check(txt.includes(a+' ÷ '+b+' ＝ '+({0.5:'1/2',2:'2',0.75:'3/4'}[a/b])),'direction')
      }
      if(id==='samepack'){
       if(!alt)check(svg.querySelectorAll('circle').length===(a+b)*(k?c:1),'items')
       if(alt&&k===2)check(txt.includes(a*c+'：'+(b+a*c-a))&&b+a*c-a!==b*c,'addition contrast')
       if(k===3)check(txt.includes(a+' ： '+b+' ＝ '+a*c+' ： '+b*c),'equal ratio')
      }
      if(id==='splitpool'){
       const step=c/(a+b)
       if(!alt)check(svg.querySelectorAll('circle').length===c,'total')
       if(alt&&k)check(svg.querySelectorAll('[data-piece^=section]').length===a+b,'parts')
       if(k===2)check(txt.includes(c+' ÷ '+(a+b)+' ＝ '+step),'unit')
       if(k===4)check(txt.includes(a*step+' ＋ '+b*step+' ＝ '+c),'sum')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  async function finish(){
   for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
   await p.waitForSelector('#follow')
  }
  await finish()
  await p.locator('#follow a[href*="lecture="]').tap()
  await p.waitForSelector('.lesson-panel')
  const before=await p.locator('.lesson-panel').innerText()
  if(g.id==='endmark'){
   await p.locator('.g5-ratio-keys[data-action-cue=tap]').waitFor()
   assert.equal(await p.locator('.lesson-action-note').count(),0)
   assert.equal(await p.locator('.g5-ratio-marks [data-guide-role=choice]').count(),9)
   const mark=p.locator('#g5-ratio-mark-2')
   assert.equal(await mark.innerText(),'0.4')
   await mark.tap()
   await p.locator('#g5-check').press('Enter')
   await p.waitForSelector('#g5-status[data-kind=success]')
  }else{
   if(g.id==='samepack')await p.locator('#g6-pick-both').tap()
   else await p.locator('#g6-value').fill(g.id==='frontback'?'3/4':'9')
   await p.locator('#g6-check').press('Enter')
   await p.waitForFunction(t=>document.querySelector('.lesson-panel').innerText!==t,before)
   assert.match(await p.locator('.lesson-panel').innerText(),/できました|ここまで合っています|比を書|1こ分|一つ分/)
  }
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + first operation + return + checkup')
 }
 // Start directly at the practice stage. Keep the selected mark and support
 // evidence across a detour, including a separate same-order replay.
 const tape=new URL('/sansu-hitotsuzutsu/?topic=tb-r5-percent-expression&via=map#percentage-ratio/2',base)
 await p.goto(tape.href)
 await p.waitForSelector('#g5-prompt')
 const state=()=>p.evaluate(()=>JSON.parse(LessonRuns.storage.getItem('sansu-hitotsuzutsu-percentage-ratio-v1'))[1])
 assert.equal((await state()).usedHelp,false)
 await p.locator('#g5-next').tap()
 await p.locator('#g5-tape-lesson').waitFor()
 const original=await p.locator('#g5-story').innerText()
 const axis=p.locator('[data-ratio-axis]')
 await axis.scrollIntoViewIfNeeded()
 const [x,y]=await axis.evaluate(node=>{
  const point=new DOMPoint(34+144*.5,93).matrixTransform(node.getScreenCTM())
  return [point.x,point.y]
 })
 await p.touchscreen.tap(x,y)
 const current=await state()
 assert.equal(current.geometry.pick,.5)
 await p.locator('#g5-tape-lesson').press('Enter')
 await p.waitForSelector('#filmCaption')
 assert.equal(new URL(p.url()).hash,'#watch/endmark')
 await p.locator('[data-movie=variant]').tap()
 await p.reload()
 await p.locator('#close-film').tap()
 await p.waitForSelector('#g5-story')
 assert.equal(await p.locator('#g5-story').innerText(),original)
 assert.equal(new URL(p.url()).searchParams.get('topic'),'tb-r5-percent-expression')
 assert.equal(new URL(p.url()).searchParams.get('via'),'map')
 assert.deepEqual(await state(),{...current,usedHelp:true})
 assert.match(await p.locator('.g5-ratio-keys output').innerText(),/0\.5/)
 // A correct submission after watching still goes through supported
 // practice. Only the new retry can be recorded as independent.
 async function answerTape(){
  const [base,,part]=(await p.locator('#g5-story').innerText()).match(/\d+(?:\.\d+)?/g).map(Number)
  const mark=[0,.25,.4,.5,.75,1,1.2,1.25,1.5].findIndex(x=>Math.abs(x-part/base)<.0001)
  assert(mark>=0)
  await p.locator('#g5-ratio-mark-'+mark).tap()
  await p.locator('#g5-check').tap()
  await p.locator('#g5-next').tap()
 }
 await answerTape()
 await p.locator('#g5-practice').tap()
 await answerTape()
 assert.equal(await p.locator('#g5-tape-lesson').count(),0)
 assert.notEqual(await p.locator('#g5-story').innerText(),original)
 await answerTape()
 const after=await state()
 assert.equal(after.results[0].outcome,'independent')
 assert.equal(after.results[1].outcome,'supported')
 assert.equal(after.results[1].retry,'independent')
 await p.evaluate(()=>LessonRuns.start('percentage-ratio/2','percentage-ratio',true))
 await p.waitForURL(u=>u.searchParams.has('run'))
 await p.locator('#g5-tape-lesson').tap()
 await p.waitForSelector('#filmCaption')
 for(let i=0;i<5&&!await p.locator('#follow').isVisible();i++)await p.locator('#filmNext').tap()
 await p.locator('[data-movie=backTape]').tap()
 await p.waitForSelector('#g5-story')
 assert.equal(new URL(p.url()).searchParams.get('run'),'percentage-ratio/2~1')
 assert.equal((await state()).usedHelp,true)
 assert.equal((await state()).results.length,0)
 console.log('PASS tape support, return and run isolation')
 for(const [route,topic] of [['group/4','tb-m-partwhole'],['measure-length/6','s3-km']]){
  await p.goto(new URL('/sansu-hitotsuzutsu/?topic='+topic+'#'+route,base).href)
  const dest=new URL(await p.locator('.lesson-db a').getAttribute('href'))
  assert.equal(dest.searchParams.get('topic'),topic)
  await p.goto(new URL(dest.pathname+dest.search,base).href)
  await p.waitForFunction(t=>document.querySelector('#topic')?.value===t,topic)
  console.log('PASS topic return',topic)
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
