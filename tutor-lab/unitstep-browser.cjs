const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(157,161)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(30000)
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
     for(const [k,f] of seq.entries()){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===f.caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true}),box=svg.getBoundingClientRect()
      for(let i=0;i<=10;i++){
       for(const a of motion){a.pause();a.currentTime=i*a.effect.getComputedTiming().endTime/10}
       if(id==='retie'&&alt){
        const tiles=[...svg.querySelectorAll('[data-piece^="keep40-"] rect')].map(e=>e.getBoundingClientRect())
        for(const [j,u] of tiles.entries())for(const v of tiles.slice(j+1))
         check(Math.abs(u.left-v.left)>=u.width-1||Math.abs(u.top-v.top)>=u.height-1,'overlap')
       }
       for(const el of svg.querySelectorAll('rect,circle,text,path,image')){
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const txt=svg.textContent
      const [a,b,c]=v
      const pieces=key=>[...svg.querySelectorAll('[data-piece^="'+key+'"]')]
      const tr=el=>el.transform.baseVal.getItem(0).matrix
      if(id==='retie'){
       const items=pieces('keep40-')
       check(items.length===a&&a%b===0&&a%c===0,'same quantity')
       if(alt&&k===3)check(new Set(items.map(el=>tr(el).e)).size===a/c,'columns')
       if(k===4)check(txt.endsWith(b+' × '+a/b+' ＝ '+a+c+' × '+a/c+' ＝ '+a),'pair')
      }else if(id==='stride'){
       const step=Math.min(c,k)
       check(tr(pieces(alt?'cap40':'hop40')[0]).e===28+38*(a+b*step),'landing')
       if(alt)check(pieces('rod40-').length===step,'rods')
       if(k>c)check(txt.endsWith(a+' ＋ '+b*c+' ＝ '+(a+b*c)),'offset')
      }else if(id==='fitband'){
       if(alt)check(tr(pieces('pair40')[0]).e===46+50*a*Math.min(k,b),'aligned scales')
       else check(pieces('copy40-').length===Math.min(k,b)&&pieces('copy40-').every(el=>el.querySelector('rect').width.baseVal.value===50*a),'copies')
       if(k>b)check(txt.endsWith(a*b+' ÷ '+a+' ＝ '+b+'倍'),'division')
      }else{
       if(alt)check(pieces('dot40-').length===(k?b:a),'two totals')
       else check(+svg.querySelector('[data-stretch40]').dataset.stretch40===26*(k?b:a),'length')
       if(k===2)check(txt.endsWith(b+' − '+a+' ＝ '+(b-a)+(alt?'こ':' cm')),'difference')
       if(k===3)check(txt.endsWith(b+' ÷ '+a+' ＝ '+b/a+'倍'),'multiple')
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
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   if(['retie','stride'].includes(g.id)){
    await p.tap('#g2a-intro');await p.tap('#g2a-intro')
    if(g.id==='retie'){
     for(const [a,b] of [[2,6],[3,4]]){
      await p.tap('#g2a-number-'+a);await p.tap('#g2a-number-'+b);await p.press('#g2a-add','Enter')
     }
    }else for(const v of [3,5,7])await p.tap('#g2a-jump-'+v)
    await p.waitForSelector('#g2a-next')
   }else if(g.id==='fitband'){
    await p.tap('#ns-option-1');await p.tap('#ns-choice-check')
    await p.fill('#ns-value','4');await p.press('#ns-value','Enter')
    await p.waitForSelector('#ns-next')
   }else{
    await p.tap('#g4next-trace');await p.tap('#g4next-trace');await p.tap('#g4next-next')
    await p.tap('#g4next-option-1');await p.tap('#g4next-check')
    await p.fill('#g4next-value','8');await p.press('#g4next-value','Enter')
    await p.waitForSelector('#g4next-next')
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
  console.log('PASS',g.id,count,'frames + operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
