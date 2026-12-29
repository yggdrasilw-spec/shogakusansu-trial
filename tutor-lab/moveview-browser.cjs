const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(239,242)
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
       const counters=[...svg.querySelectorAll('[data-piece^="counter60-"]')].map(e=>e.getBoundingClientRect())
       for(const [j,r] of counters.entries())for(const s of counters.slice(j+1))
        check(r.right<=s.left+1||s.right<=r.left+1||r.bottom<=s.top+1||s.bottom<=r.top+1,key+' moving counters overlap '+i)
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
      if(id==='nearsum'){
       const l=Math.round(a/10)*10,r=Math.round(b/10)*10
       if(k===4)check(txt.endsWith('およそ '+(l+r)+'　ぴったり '+(a+b)),key+' estimate vs sum')
       if(!alt)for(const [i,n] of [a,b].entries()){
        const x=svg.querySelector('[data-piece=distance60-'+i+']').transform.baseVal.getItem(0).matrix.e
        check(x===65+27*(k>i?Math.round(n/10)*10-n+n%10:n%10),key+' position')
       }
       else{
        const squares=[...svg.querySelectorAll('rect')]
        check(squares.filter(e=>e.getAttribute('stroke')==='#08796b').length===a+b,key+' original amount')
       }
      }else if(!alt){
       const n=id==='readmove'?(k>=2?a+b:a):[a,a+b,a+b+c,a+b,a][k]
       const pieces=[...svg.querySelectorAll('[data-piece^=counter60-]')]
       check(pieces.filter(e=>e.transform.baseVal.getItem(0).matrix.f===117).length===n,key+' in tray')
       if(id==='rewindtwo')check(pieces.length===Math.max(a,a+b,a+b+c),key+' conserved')
      }else if(id==='readmove'){
       const ticks=svg.querySelectorAll('[data-tick60]')
       check(ticks.length===Math.abs(b)+1,key+' ticks')
       check(txt.includes('● '+a)&&txt.includes('▲ '+(a+b)),key+' start/end')
       if(k>=2)check(svg.querySelectorAll('[data-delay48]').length===Math.abs(b),key+' gaps')
      }else{
       const values=[...svg.querySelectorAll('text[y="90"]')].map(e=>e.textContent)
       check(values.join(',')===[k>=3?a:'□',k>=2?a+b:'□',a+b+c].join(','),key+' reverse order')
       if(k===2||k===3){
        const d=k===2?c:b,z=k===2?a+b:a
        check(txt.endsWith((z+d)+(d>0?' − ':' ＋ ')+Math.abs(d)+' ＝ '+z),key+' inverse')
       }
      }
      if(id==='readmove'&&k===4)check(txt.endsWith(a+(b>0?' ＋ ':' − ')+Math.abs(b)+' ＝ '+(a+b)),key+' equation')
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
   if(process.env.MOVE60_SHOTS)await p.screenshot({path:process.env.MOVE60_SHOTS+'/exercise60-'+index+'.png'})
   if(g.id==='nearsum'){
    for(const cmd of ['intro','intro','ten-20','ten-10','sum-30','next','ten-30','ten-30','sum-60'])await p.tap('#g2a-'+cmd)
    await p.waitForSelector('#g2a-next')
    await p.reload();await p.waitForSelector('#g2a-next')
   }else{
    const st=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-three-operations.js')).stages[g.id==='readmove'?1:0]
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
