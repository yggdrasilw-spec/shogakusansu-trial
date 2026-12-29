const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(226,230)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
const keepPractice=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'keep-count.js'))
const boxPractice=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'parentheses-box.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:640}})
 p.setDefaultTimeout(55000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,4)
 for(const [index,g] of shows.entries()){
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  {
   await p.tap('[data-movie=play]')
   await p.waitForFunction(()=>document.querySelector('#filmProgress').textContent==='2 / 5')
   assert.equal(await p.innerText('#voiceStatus'),'')
   await p.tap('[data-movie=play]')
   await p.tap('[data-movie=prev]')
  }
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
     for(const [k,f] of seq.entries()){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===f.caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true}),box=svg.getBoundingClientRect()
      for(let i=0;i<=10;i++){
       for(const a of motion){a.pause();a.currentTime=i*a.effect.getComputedTiming().endTime/10}
       for(const el of svg.querySelectorAll('rect,circle,text,path,image,polygon')){
        if(el.closest('defs'))continue // pattern geometry is local to the painted seat box
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const [a,b,c,d]=v,txt=svg.textContent
      const count=prefix=>svg.querySelectorAll('[data-piece^="'+prefix+'-"]').length
      if(id==='stonepath'){
       check(count('stone56')===a+(k>=2?b:0),'stone conservation')
       if(k===4)check(txt.includes((a+b)+'こ'),'final count')
      }else if(id==='whattool'){
       check(count('jug56')===2,'pair')
       if(k===4)check(txt.endsWith(['みぎが おおい','ひだりが たかい','みぎが おもい'][a]),'attribute')
       if(!a&&k>=3){
        const liquid=[...svg.querySelectorAll('[data-piece^=jug56] rect')].map(r=>+r.getAttribute('width')*+r.getAttribute('height'))
        check(liquid[0]===2*32*60&&liquid[1]===3*32*60,'cups')
       }
      }else if(id==='innercard'){
       if(k>=2)check(txt.includes('とった '+(a-c)+'まい'),'total removed')
       if(k===4)check(txt.endsWith((a-c)+' − '+b+' ＝ '+(a-c-b)),'part removed')
      }else if(id==='restorecheck'){
       if(k>=3)check(txt.includes(c+' ＋ '+b+' ＝ '+(b+c)),'check candidate')
       if(k===4)check(txt.includes('多い')===(c+b>a),'counterexample')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  {
   const route=g.route
   const last=await p.locator('#filmCaption').innerText()
   const rect=await p.locator('#follow a').first().boundingBox()
   assert(rect.height>=44&&rect.y>=0&&rect.y+rect.height<=640,JSON.stringify(rect))
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   if(process.env.GOAL56_SHOTS)await p.screenshot({path:process.env.GOAL56_SHOTS+'/exercise56-'+index+'.png'})
   if(g.id==='stonepath'){
    for(let i=0;i<keepPractice.example[0];i++)await p.tap('#keep-move-'+i)
    await p.tap('#keep-show');await p.tap('#keep-begin')
    const task=keepPractice.stages[0].rows[0]
    for(let i=0;i<task[0];i++)await p.tap('#keep-move-'+i)
    for(const step of ['show','pick-'+keepPractice.relations.indexOf(keepPractice.answer(task)),'check'])await p.tap('#keep-'+step)
    await p.waitForSelector('#keep-next')
   }else if(g.id==='whattool'){
    for(let i=0;i<7;i++)await p.tap('#measure-attr-act-'+(i<4?0:1))
    for(const step of ['begin','tool-height','act-0','act-1','pick-0','check'])await p.tap('#measure-attr-'+step)
    await p.waitForSelector('#measure-attr-next')
   }else if(g.id==='innercard'){
    const task=boxPractice.stages[0].rows[0]
    for(const [i,row] of [boxPractice.example,task].entries()){
     for(let j=0;j<row.left;j++)await p.tap('#pbox-add-left')
     await p.tap('#pbox-step')
     for(let j=0;j<row.known;j++)await p.tap('#pbox-add-red')
     await p.tap('#pbox-step')
     if(i===0)await p.tap('#pbox-begin')
    }
    await p.fill('#pbox-answer',String(boxPractice.missing(task)))
    await p.tap('#pbox-check')
    await p.waitForSelector('#pbox-next')
   }else if(g.id==='restorecheck'){
    for(const step of ['restore','example-next','restore','begin','restore','formula-1','check'])await p.tap('#subcheck-'+step)
    await p.fill('#subcheck-answer','32')
    for(const step of ['check','yes','check'])await p.tap('#subcheck-'+step)
    await p.waitForSelector('#subcheck-next')
   }
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   const restored=new URL(p.url())
   assert.equal(restored.hash,'#watch/'+g.id)
   assert.equal(restored.searchParams.get('from'),'checkup')
   assert.equal(restored.searchParams.get('view'),'main')
   assert.equal(restored.searchParams.get('return'),'practice')
   assert(await p.locator('#movie a[href="../checkup/"]').isVisible())
  }
  // Follow the restored link directly, without injecting the marker again.
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,g.route,count,'frames + practice + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
