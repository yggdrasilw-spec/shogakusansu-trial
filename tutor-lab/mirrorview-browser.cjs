const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(242,245)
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
 assert.equal(shows.length,3)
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
      const end=Math.max(0,...motion.map(a=>a.effect.getComputedTiming().endTime))
      for(let i=0;i<=24;i++){
       for(const a of motion){a.pause();a.currentTime=Math.min(i*end/24,a.effect.getComputedTiming().endTime)}
       for(const el of svg.querySelectorAll('[data-motion61] circle,[data-motion61] polygon')){
        const r=el.getBoundingClientRect()
        for(const t of svg.querySelectorAll('text')){
         const v=t.getBoundingClientRect()
         check(r.right<=v.left||r.left>=v.right||r.bottom<=v.top||r.top>=v.bottom,key+' motion over text '+t.textContent+' '+i)
        }
       }
       for(const el of svg.querySelectorAll('rect,circle,text,path,ellipse,line,polygon')){
        if(el.closest('defs'))continue
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const [a,b,c]=v,txt=svg.textContent
      if(id==='floorpin'){
       const pt=name=>svg.querySelector('[data-piece='+name+']').transform.baseVal.getItem(0).matrix
       const x=k>=1?a:0,y=k>=2?b:0,z=k>=3?c:0
       const pin=pt('floor61')
       check(pin.e===(alt?62+36*x:44+48*x+24*y)&&pin.f===(alt?162-31*y:169-18*y-27*z),'position '+key)
       if(alt)check(pt('height61').f===162-31*z,'height')
       if(k===4)check(txt.endsWith('横 '+a+'　たて '+b+'　高さ '+c),'order')
      }else if(id==='axisgap'){
       const dots=svg.querySelectorAll('circle')
       check(dots.length===(k>=3?2:1),'point count')
       if(k>=3){
        const value=el=>{
         const m=svg.getScreenCTM().inverse().multiply(el.getScreenCTM())
         const z=new DOMPoint(+el.getAttribute('cx'),+el.getAttribute('cy')).matrixTransform(m)
         return a?(185-z.y)/27:(z.x-44)/46
        }
        check(Math.abs(value(dots[0])-c)<.01&&Math.abs(value(dots[1])-(2*b-c))<.01,'mirror '+key)
       }
       if(k===4)check(txt.split(Math.abs(b-c)+'ます').length===3,'both distances')
      }else{
       const ps=alt?[...svg.querySelectorAll('circle[r="11"]')].map(el=>[+el.getAttribute('cx'),+el.getAttribute('cy')]):
        [...svg.querySelector('polygon').points].map(p=>[p.x,p.y])
       const same=transform=>ps.every(p=>ps.some(([x,y])=>x===transform(p)[0]&&y===transform(p)[1]))
       check(same(([x,y])=>[-x,y])===(j!==1)&&same(([x,y])=>[-x,-y])===(j!==0),'symmetry truth')
       if(k===1||k===3){
        const m=motion.find(m=>m.effect.target.dataset.motion61)
        check(!!m,'movement')
        m.currentTime=625
        const t=new DOMMatrix(getComputedStyle(m.effect.target).transform)
        check(k===1?Math.abs(t.a)<.001&&Math.abs(t.d-1)<.001:Math.abs(t.b-1)<.001&&Math.abs(t.c+1)<.001,'midpoint')
        m.finish()
       }
       if(k===4)check(txt.endsWith(['線対称だけ','点対称だけ','両方に あてはまる'][j]),'result')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   for(const alt of [false,true]){
    hit('next');hit('next')
    for(const j of [2,1,0]){
     hit('compare'+j)
     check(document.querySelector('#filmCaption').textContent===lecture.sequence(g,j,alt)[2].caption,'matched moment')
     check(ctrl('compare'+j).getAttribute('aria-pressed')==='true','active example')
     check(document.querySelector('#filmPlay').getAttribute('aria-pressed')==='false','stopped playback')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(const step of ['next','next','compare2','compare1','compare0'])await p.tap('[data-movie="'+step+'"]')
  assert.equal(await p.innerText('#filmProgress'),'3 / 5')
  const area=await p.locator('#studyCompare').boundingBox()
  assert(area.y+area.height<=640,g.id+' compare below viewport '+JSON.stringify(area))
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
   if(process.env.MIRROR61_SHOTS)await p.screenshot({path:process.env.MIRROR61_SHOTS+'/exercise61-'+index+'.png'})
   const geo=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade6-geometry-data.js'))
   if(g.id==='axisgap'){
    for(const [x,y,d] of [[7,6,3],[2,3,2]]){
     await p.tap('#g6-cell-'+x+'-'+y)
     await p.tap('#g6-check')
     await p.fill('#g6-value',String(d))
     await p.tap('#g6-check')
     await p.waitForSelector('#g6-next')
     if(x===7){await p.tap('#g6-next');await p.reload()}
    }
   }else if(g.id==='foldspin'){
    const tasks=geo.units['shape-symmetry'].stages[6].rows
    for(const [i,t] of tasks.entries()){
     const target=geo.classify(t.points)
     assert.equal(target,['line','point','both','neither'][i])
     await p.tap('#g6-pick-'+target)
     await p.tap('#g6-check')
     await p.waitForSelector('#g6-next')
     if(i<tasks.length-1)await p.tap('#g6-next')
    }
   }else{
    const st=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-four-solids.js')).stages[7]
    await p.waitForSelector('#g4next-trace')
    while(await p.locator('#g4next-trace').count())await p.tap('#g4next-trace')
    await p.tap('#g4next-next')
    for(const seed of [1,2]){
     for(const step of st.build(seed).steps){
      assert.equal(await p.innerText('#g4next-prompt'),step.prompt)
      if(step.options)await p.tap('#g4next-option-'+step.answer)
      else await p.fill('#g4next-value',String(step.answer))
      await p.tap('#g4next-check')
     }
     await p.waitForSelector('#g4next-next')
     if(seed===1){
      await p.tap('#g4next-next');await p.reload()
      await p.waitForSelector('#g4next-prompt')
      assert.equal(await p.locator('#g4next-help').count(),0)
     }
    }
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
