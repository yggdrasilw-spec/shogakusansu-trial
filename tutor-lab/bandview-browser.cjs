const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(212,216)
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


      const [a,b,c,d,jj]=v,txt=svg.textContent
      const count=prefix=>svg.querySelectorAll('[data-piece^="'+prefix+'-"]').length
      if(id==='bartop'){
       const total=[b,c,d][jj]*a
       if(alt&&k>=3)check(svg.querySelectorAll('circle').length===(total||a*c),'bar groups')
       if(k===4)check(txt.endsWith(total+'人'),'height')
      }
      if(id==='bandall'){
       if(!alt)check(count('person53')===a,'whole')
       if(alt&&k>=3)check(txt.includes(100*b/a+'％'),'part')
       if(k===4)check(txt.endsWith('100％ は '+a+'人'),'100 percent')
      }
      if(id==='bandjoin'||id==='bandpart'){
       const strips=[...svg.querySelectorAll('[data-piece^="strip53-"] rect')]
       if(k===4){
        check(strips.length===3,'segments')
        const widths=strips.map(e=>+e.getAttribute('width')/3.2)
        check(widths.every((n,i)=>Math.abs(n-[a,b,100-a-b][i])<0.001),'proportions')
        if(id==='bandpart'){
         const part=[a,b,100-a-b][c]
         check(alt?[...svg.querySelectorAll('text')].some(e=>e.textContent===part+'％'&&+e.getAttribute('y')===198):txt.endsWith(part+'％'),'width')
         if(alt)check(Math.abs(svg.querySelector('[data-piece="lift53"] rect').getBoundingClientRect().left-strips[0].getBoundingClientRect().left)<1,'start')
        }else check(txt.includes((a+b)+'％'),'boundary')
       }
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
   if(process.env.BAND53_SHOTS)await p.screenshot({path:process.env.BAND53_SHOTS+'/exercise53-'+index+'.png'})
   if(g.id==='bandjoin'){
    for(let n=0;n<3;n++)await p.tap('#g5-gp-model-build')
    for(const v of [25,50]){
     const dial=p.locator('[data-g5-band-dial]')
     await dial.scrollIntoViewIfNeeded()
     const pt=await dial.evaluate((target,val)=>{
      const pos=new DOMPoint(11+val*2.78,25).matrixTransform(target.ownerSVGElement.getScreenCTM())
      return [pos.x,pos.y]
     },v)
     await p.touchscreen.tap(...pt)
     await p.tap('#g5-gp-pie-place')
    }
    await p.tap('#g5-check')
    await p.waitForSelector('#g5-next')
   }else if(g.id==='bartop'){
    for(const val of ['2','14']){
     await p.tap('#ns-bar-guide-2')
     await p.fill('#ns-value',val);await p.press('#ns-value','Enter')
    }
    await p.waitForSelector('#ns-next')
   }else{
    await p.tap('#g5-hint')
    await p.fill('#g5-value','40')
    await p.press('#g5-value','Enter')
    await p.waitForSelector('#g5-next')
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
