const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(73,77)
const practice=process.env.LECTURE_PRACTICE_ROOT||'../../sansu-tenfold-practice'
const {problem,units}=require(path.resolve(practice,'fraction-operations-data.js'))
const {exerciseSteps}=require(path.resolve(practice,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:760}})
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 for(const g of shows){
  assert.equal(g.examples.length,3)
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  const results=g.examples.map(v=>{
   const input=g.id==='ofset'?[v[0],1,v[1],v[2]]:v
   const q=problem(units[g.route.split('/')[0]],input)
   return q.product
  })
  await p.goto(base+'?qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  const count=await p.evaluate(({id,results})=>{
   const g=lecture.shows.find(a=>a.id===id),board=document.querySelector('#filmBoard')
   const ctrl=k=>document.querySelector('[data-movie="'+k+'"]'),hit=k=>ctrl(k).click()
   if(ctrl('voice').getAttribute('aria-pressed')==='true')hit('voice')
   let frames=0
   const check=(condition,msg)=>{if(!condition)throw Error(id+' '+msg)}
   for(const alt of [false,true]){
    for(let j=0;j<3;j++){
     const seq=lecture.sequence(g,j,alt)
     check(seq.some((f,k)=>f.art!==lecture.sequence(g,j,!alt)[k].art),'duplicate views')
     for(let k=0;k<seq.length;k++){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard')
      check(document.querySelector('#filmCaption').textContent===seq[k].caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const key=alt+' '+j+' '+k
      const motion=svg.getAnimations({subtree:true})
      for(let t=0;t<=10;t++){
       for(const a of motion){a.pause();a.currentTime=t*a.effect.getTiming().duration/10}
       const bounds=svg.getBoundingClientRect()
       const inside=el=>{const q=el.getBoundingClientRect();check(q.left>=bounds.left-1&&q.right<=bounds.right+1&&q.top>=bounds.top-1&&q.bottom<=bounds.bottom+1,key+' clip '+el.outerHTML);return q}
       for(const el of svg.querySelectorAll('rect,circle'))inside(el)
       const txt=[...svg.querySelectorAll('text')].map(inside)
       if(t===10)for(const r of txt)for(const s of txt)if(r!==s)
        check(r.right<=s.left||s.right<=r.left||r.bottom<=s.top||s.bottom<=r.top,key+' overlap '+r.x+' '+r.y+' '+s.x+' '+s.y)
       if(id==='flipunit'&&alt&&k<3){
        const rows=[...svg.querySelectorAll('[data-resize] rect')].map(inside)
        const [n,d]=results[j]
        check(Math.abs(rows[0].width*d-rows[1].width*n)<.1,key+' ratio')
        for(const r of svg.querySelectorAll('[data-resize]')){
         const end=svg.querySelector('[data-piece="'+r.dataset.resize+'"]')
         check(Math.abs(r.getBoundingClientRect().right-end.getBoundingClientRect().left)<1,key+' split edge')
        }
       }
      }
      if(k===seq.length-1){
       const [n,d]=results[j]
       const col=x=>[...svg.querySelectorAll('text')].filter(e=>+e.getAttribute('x')===x&&+e.getAttribute('y')>160).map(e=>Number(e.textContent))
       const [p,q=1]=col(338).length?col(338):col(277)
       check(q*d!==0&&n*q===p*d,key+' result '+[n,d,p,q])
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },{id:g.id,results})
  for(let k=0;k<8&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  await p.locator('#follow a[href*="lecture="]').tap()
  await p.waitForSelector('#fo-prompt')
  const prompt=p.locator('#fo-prompt')
  const before=await prompt.innerText()
  if(g.id==='crossgrid')await p.locator('#fo-value').fill('35')
  if(g.id==='flipunit')await p.locator('#fo-pick-right').tap()
  if(g.id==='ofset')for(let n=0;n<2;n++)await p.locator('#fo-plus').tap()
  if(g.id==='howmany'){
   assert.equal(await p.locator('[data-action-cue]').first().getAttribute('data-action-cue'),'choose')
   assert.match(await p.locator('.fo-tools output').innerText(),/10/)
   assert.match(await p.locator('#app').innerText(),/変えなくても/)
   await p.locator('#fo-minus').tap()
   await p.locator('#fo-plus').press('Enter')
   assert.match(await p.locator('.fo-tools output').innerText(),/10/)
  }
  await p.locator('#fo-check').tap()
  assert.notEqual(await prompt.innerText(),before)
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  console.log('PASS',g.id,count,'frames + first exercise operation + return')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
