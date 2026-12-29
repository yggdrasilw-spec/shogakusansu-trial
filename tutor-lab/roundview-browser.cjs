const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(173,177)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(55000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,4)
 for(const [index,original] of [...shows,shows[2]].entries()){
  const alternate=index===4
  const g=alternate?{...original,route:'rounding/2'}:original
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  if(alternate){
   await p.tap('[data-movie=variant]')
   await p.tap('[data-movie=change]')
  }
  const count=alternate?0:await p.evaluate(id=>{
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
       for(const el of svg.querySelectorAll('rect,circle,text,path,image')){
        if(el.closest('defs'))continue // pattern geometry is local to the painted seat box
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')
      const [a,b]=v,txt=svg.textContent,near=(n,u)=>Math.floor((n+u/2)/u)*u
      if(id==='nearstep'&&k===4)check(txt.endsWith(a+' → '+near(a,b)),'rounded number')
      if(id==='roundspan'&&k===4){
       if(alt)check(txt.endsWith(v[2]?a+b/2-1+' まで':a-b/2+' から'),'last integer')
       else check(txt.endsWith(a-b/2+'以上  '+(a+b/2)+'未満'),'bounds')
      }
      if(id==='enoughyen'){
       const fn=alt?Math.floor:Math.ceil,total=fn(a/100)+fn(b/100)
       const coins=k===0?0:k===1?Math.floor(a/100):k===2?fn(a/100):total
       check(svg.querySelectorAll('image').length===coins,'coins')
       if(k===4)check(txt.endsWith('＝ '+total*100+'円'),'budget')
      }
      if(id==='nearprod'){
       if(!alt&&k<3){
        const seats=svg.querySelector('rect[fill="url(#seats44)"]')
        check(+seats.getAttribute('width')===5*(k?near(a,10):a)&&+seats.getAttribute('height')===5*(k>=2?near(b,10):b),'seat grid')
       }
       const estimate=near(a,10)*near(b,10)
       if(!alt&&k>=3)check(svg.querySelectorAll('[data-piece^=pack44]').length===estimate/100,'hundreds')
       if(k===4)check(txt.endsWith('およそ '+estimate+'席'),'estimate')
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
   assert(rect.height>=44&&rect.y>=0&&rect.y+rect.height<=720,JSON.stringify(rect))
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   const tap=s=>p.tap('#'+s)
   const {stages}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-four-rounding.js'))
   const stage=stages[Number(route.split('/')[1])-1]
   for(let i=0;i<8&&await p.locator('#g4next-trace').isVisible();i++)await tap('g4next-trace')
   await tap('g4next-next')
   for (const step of stage.build(1).steps){
    if(step.options)await tap('g4next-option-'+step.answer)
    else await p.fill('#g4next-value',String(step.answer))
    await tap('g4next-check')
   }
   await p.waitForSelector('#g4next-next')
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   const restored=new URL(p.url())
   assert.equal(restored.hash,'#watch/'+g.id)
   assert.equal(restored.searchParams.get('from'),'checkup')
   assert.equal(restored.searchParams.get('view'),alternate?'other':'main')
   assert.equal(restored.searchParams.get('return'),'practice')
   assert(await p.locator('#movie a[href="../checkup/"]').isVisible())
  }
  // Follow the restored link directly, without injecting the marker again.
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,g.route,count,'frames + operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
