const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(117,121)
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
       if(id==='fixedshare'){
        const units=[...svg.querySelectorAll('[data-piece^=unit]')].map(g=>new DOMMatrix(getComputedStyle(g).transform))
        for(const [i,v] of units.entries())for(const w of units.slice(i+1))
         check(Math.abs(v.e-w.e)>=(alt?23.98:16)||Math.abs(v.f-w.f)>=(alt?21.98:16),key+' overlap '+t)
       }
       if(id==='waterline'&&!alt&&k>0){
        const y=svg.querySelector('[data-piece=surface]').getScreenCTM().f
        check(Math.abs(svg.querySelector('[data-litres]').getBoundingClientRect().top-y)<.15,'surface alignment '+key)
       }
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
      if(id==='tblgrow'){
       if(!alt)check(svg.querySelectorAll('circle').length===a*b*(k?c:1),'beads')
       if(k>=2)check(txt.includes(String(a*b*c)),'product')
       if(k===3)check(txt.includes(c+'倍'),'factor')
      }
      if(id==='startgift'){
       if(k===3)check(txt.includes((a+b)+' × 2 ＝ '+(a+b)*2+'　実際は '+(a*2+b)),'starting amount')
       if(k===4)check(seq[k].caption.includes('比例しない')===!!b,'proportional?')
      }
      if(id==='waterline'){
       if(k>=2){
        const m=get('cursor').transform.baseVal.getItem(0).matrix
        check(m.e===192+40*b&&m.f===174-(k>=3?a*b*20:0),'coordinate')
       }
       if(k===4)check(txt.includes(a+' × '+b+' ＝ '+a*b),'rate')
      }
      if(id==='fixedshare'){
       const cells=[...svg.querySelectorAll('[data-piece^=unit]')]
       check(cells.length===a&&new Set(cells.map(g=>g.transform.baseVal.getItem(0).matrix.f)).size===(k<2?b:c),'equal division')
       if(k===3)check(txt.includes(b+' × '+a/b+' ＝ '+c+' × '+a/c+' ＝ '+a),'invariant')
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
  if(g.id==='tblgrow'){
   await p.locator('#g5-value').fill('3')
   await p.locator('#g5-value').press('Enter')
   await p.waitForSelector('#g5-status[data-kind=success]')
  }else if(g.id==='startgift'){
   await p.locator('button[data-choice]').filter({hasText:'ならない'}).tap()
   await p.waitForSelector('#g5-status[data-kind=success]')
  }else{
   await p.locator('#g6-pick-row-3').tap()
   await p.locator('#g6-check').press('Enter')
   await p.waitForFunction(t=>document.querySelector('.lesson-panel').innerText!==t,before)
   assert.match(await p.locator('.lesson-panel').innerText(),/ここまで合っています/)
   if(g.id==='waterline'){
    await p.locator('#g6-cell-3-6').tap()
    await p.locator('#g6-check').press('Enter')
    await p.locator('#g6-value').fill('2')
   }else{
    await p.locator('#g6-value').fill('12')
    await p.locator('#g6-check').press('Enter')
    await p.locator('#g6-pick-inverse').tap()
   }
   await p.locator('#g6-check').tap()
   await p.locator('#g6-next').waitFor()
  }
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + first operation + return + checkup')
 }
 await p.goto(new URL('/sansu-hitotsuzutsu/?topic=tb-d5-stat-analyze#part-graphs/7',base).href)
 await p.locator('button[data-choice]').filter({hasText:'棒グラフ'}).tap()
 await p.waitForSelector('#g5-status[data-kind=success]')
 const dest=new URL(await p.locator('.lesson-db a').getAttribute('href'))
 assert.equal(dest.searchParams.get('topic'),'tb-d5-stat-analyze')
 await p.goto(new URL(dest.pathname+dest.search,base).href)
 await p.waitForFunction(()=>document.querySelector('#topic')?.value==='tb-d5-stat-analyze')
 console.log('PASS graph selection, topic return')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
