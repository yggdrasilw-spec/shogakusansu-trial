const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(186,190)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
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
      const [a]=v,txt=svg.textContent
      const all=q=>[...svg.querySelectorAll(q)]
      if(id==='patchwork'&&k===4){
       const tiles=all(alt?'rect[fill]:not([fill="none"])':'polygon')
       const n=alt?[2,3,9][j]:2*a
       check(tiles.length===n&&txt===n+'まい','tiles')
       const polygons=tiles.map(e=>e.getBoundingClientRect())
       const area=polygons.reduce((s,e)=>s+e.width*e.height/(alt?1:2),0)
       const joint=(Math.max(...polygons.map(r=>r.right))-Math.min(...polygons.map(r=>r.left)))*(Math.max(...polygons.map(r=>r.bottom))-Math.min(...polygons.map(r=>r.top)))
       check(Math.abs(joint-area)<.05,'exact area')
      }
      if(id==='loopside'){
       const n=a===2?4:3
       if(k===4)check(all('polygon')[0].points.length===n&&all('[data-trace]').length===n&&txt.endsWith(n+'本　'+(n===3?'三角形':'四角形')),'closed boundary')
       if(alt&&k<=1)check(!all('polygon').length,'open boundary')
      }
      if(id==='papercorner'&&k===4){
       const pts=Array.from(all('polygon')[0].points)
       const lengths=new Set(pts.map((p,i)=>Math.hypot(p.x-pts[(i+1)%pts.length].x,p.y-pts[(i+1)%pts.length].y)))
       const right=pts.filter((p,i)=>{
        const l=pts[(i+pts.length-1)%pts.length],r=pts[(i+1)%pts.length]
        return (l.x-p.x)*(r.x-p.x)+(l.y-p.y)*(r.y-p.y)===0
       }).length
       check(right===[1,4,4,0][a]&&(lengths.size===1)===(a===2),'corners and sides')
       check(txt===['直角三角形','長方形','正方形','直角なし'][a],'name')
      }
      if(id==='turnbox'&&!alt){
       const faces=all('[data-face47][opacity="1"]').map(f=>+f.dataset.face47)
       check(faces.join()===[ '0,1,2','0,1,2','1,2,3','2,3,4','3,4,5'][k],'face identities '+faces)
       check(all('[data-piece^="token47-"] circle[fill="#12394b"]').length===[0,3,4,5,6][k],'count only once')
      }
      if(id==='turnbox'&&alt&&k>=1){
       const pairs=all('[data-piece^="pair47-"] rect')
       check(pairs.length===2*Math.min(k,3),'pairs')
       for(let i=0;i<pairs.length;i+=2)for(const attr of ['width','height'])check(pairs[i].getAttribute(attr)===pairs[i+1].getAttribute(attr),'congruent')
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
   if(process.env.SHAPE47_SHOTS)await p.screenshot({path:process.env.SHAPE47_SHOTS+'/exercise47-'+index+'.png'})
   const steps=[
    ['shape-model','shape-model','shape-modelclose','shape-rotate'],
    ['review-mark-0'],
    ['rect-preview','rect-begin','rect-place','rect-turn'],
    ['box-preview','box-begin','box-turn']
   ][index]
   const before=await p.innerHTML('#app')
   for(const step of steps)await p.tap('#'+step)
   assert.notEqual(await p.innerHTML('#app'),before)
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
