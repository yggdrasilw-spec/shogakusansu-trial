const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(245,248)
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
      if(id==='tenshift'){
       if(alt){
        const x=name=>svg.querySelector('[data-piece='+name+']').transform.baseVal.getItem(0).matrix.e
        check(x('high62')===(k?100:200)&&x('low62')===(k>=2?200:300),'place')
        check(!!svg.querySelector('[data-piece=zero62]')===(k>=3),'new zero')
       }else{
        const parts=[...svg.querySelectorAll('[data-piece^="row62-"]')]
        check(parts.reduce((s,e)=>s+(e.textContent==='10'?10:1),0)===a*(k?10:1),'conserved groups')
       }
       if(k===4)check(txt.endsWith('＝ '+a*10),'product')
      }else if(id==='betweenprod'){
       const l=10*Math.floor(a/10),h=l+10
       if(alt){
        for(const [i,n] of [l,a,h].entries()){
         const strips=[...svg.querySelectorAll('[data-piece^="band62-'+i+'-"]')]
         check(strips.length===(k===0&&i!==1?0:k<2?1:b),'strips')
         for(const s of strips)check(Math.abs(s.querySelector('rect').width.baseVal.value*h*b-300*n)<.1,'length')
        }
       }else for(const d of svg.querySelectorAll('circle'))check(Math.abs(+d.getAttribute('cx')-(40+32*(a-l)))<.1,'position')
       if(k===4)check(l*b<a*b&&a*b<h*b&&txt.endsWith([l*b,a*b,h*b].join(' ＜ ')),'bounds')
      }else{
       const n=a*c,d=b*c,q=Math.floor(n/d),r=n%d
       if(!alt){
        const bundles=[...svg.querySelectorAll('[data-piece^="bundle62-"]')]
        check(bundles.reduce((s,el)=>s+Number(el.textContent),0)===n,'total')
        if(k>=2)check(bundles.filter(el=>el.transform.baseVal.getItem(0).matrix.e===355).length*c===r,'restored')
       }
       if(k===4)check(txt.endsWith(n+' ÷ '+d+' ＝ '+q+(r?' あまり '+r:'')),'answer')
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
   if(process.env.TENS62_SHOTS)await p.screenshot({path:process.env.TENS62_SHOTS+'/exercise62-'+index+'.png'})
   if(g.id==='tenshift'){
    for(const a of [16,25]){
     await p.tap('#mul-digit-ten')
     await p.tap('#mul-digit-one')
     await p.tap('#mul-check')
     await p.fill('#mul-value-0',String(a*10))
     await p.tap('#mul-check')
     await p.waitForSelector('#mul-next')
     if(a===16){await p.tap('#mul-next');await p.reload()}
    }
   }else{
    const st=g.id==='betweenprod'?require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-three-operations.js')).stages[3]:require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-four-division.js')).stages[10]
    await p.waitForSelector('#g4next-trace')
    for(let i=0;i<6&&await p.locator('#g4next-trace').count();i++)await p.tap('#g4next-trace')
    await p.tap('#g4next-next')
    for(const seed of [1,2]){
     for(const step of st.build(seed).steps){
      if(step.range){
       await p.locator('#g4next-range').press('Home')
       for(let i=0;i<step.answer;i+=10)await p.locator('#g4next-range').press('ArrowRight')
      }else await p.fill('#g4next-value',String(step.answer))
      await p.tap('#g4next-check')
     }
     await p.waitForSelector('#g4next-next')
     if(seed===1){await p.tap('#g4next-next');await p.reload()}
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
