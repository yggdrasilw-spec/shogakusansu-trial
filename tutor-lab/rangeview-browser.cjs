const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(234,236)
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
 assert.equal(shows.length,2)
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
       for(const el of svg.querySelectorAll('rect,circle,text,path,ellipse,line,polygon')){
        if(el.closest('defs'))continue
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const [a,b,c,d]=v,txt=svg.textContent
      const count=prefix=>svg.querySelectorAll('[data-piece^="'+prefix+'-"]').length

      if(id==='twobounds'){
       if(!alt&&k<4)for(let end=0;end<=1;end++){
        const repeats=k>=end+2?c:1
        check(count('ribbon58-'+end)===repeats,'number of tapes '+key)
        for(const t of svg.querySelectorAll('[data-piece^="ribbon58-'+end+'-"]')){
         check(+t.textContent===(end?b:a),'endpoint')
         check(t.querySelector('rect').hasAttribute('stroke-dasharray')===!!end,'included vs excluded')
        }
       }
       if(k===4){
        check(txt.endsWith(a*c+' cm以上　'+b*c+' cm未満'),'bounds')
        const dots=[...svg.querySelectorAll('circle')].filter(o=>+o.getAttribute('r')===8)
        check(dots.length===4,'four endpoints')
        for(let i=0;i<2;i++)check(Math.abs((dots[i].cx.baseVal.value-34)*c-(dots[i+2].cx.baseVal.value-34))<.01,'same scale')
       }
      }else if(!alt){
       check(+svg.querySelector('[data-sphere58]').getAttribute('r')===d,'ball radius')
       const can=svg.querySelector('[data-can58]'),r=can.getBBox(),rad=[30,90,0,30,0][k]*Math.PI/180
       check(Math.abs(r.width-2*b)<.3&&Math.abs(r.height-c*Math.cos(rad)-2*b*Math.sin(rad))<.3,'can projection '+key+' '+r.height)
       if(k>0){
        const anim=motion.find(m=>m.effect.target===can)
        check(!!anim,'view motion')
        anim.currentTime=525
        const mid=([30,90,0,30][k-1]+[30,90,0,30,0][k])*Math.PI/360
        check(Math.abs(can.getBBox().height-c*Math.cos(mid)-2*b*Math.sin(mid))<.3,'mid projection '+key)
       }
      }else if(k){
       check(svg.querySelectorAll('path').length===Math.min(3,k),'can rows')
       check(svg.querySelectorAll('circle').length===Math.min(3,k),'ball rows')
       if(k===4)check(txt.endsWith((a?'イ':'ア')+' が 球'),'side')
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
   if(process.env.RANGE58_SHOTS)await p.screenshot({path:process.env.RANGE58_SHOTS+'/exercise58-'+index+'.png'})
   const answerFirst=async solo=>{
   if(g.id==='twobounds'){
    const task=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-four-rounding.js')).stages[solo?15:14].build(1)
    if(!solo)for(const x of ['trace','trace','trace','next'])await p.tap('#g4next-'+x)
    for(const step of task.steps){
     if(step.options)await p.tap('#g4next-option-'+step.answer)
     else await p.fill('#g4next-value',String(step.answer))
     await p.tap('#g4next-check')
    }
    await p.waitForSelector('#g4next-next')
    for(const style of ['closed','open'])assert.equal(await p.locator('#g4next-visual svg .'+style).count(),2)
   }else{
    const stage=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'circle-data.js')).stages[solo?8:7]
    if(!solo){
    const ex=p.locator('.g3-first-example')
    await ex.locator('summary').tap()
    await ex.locator('#g3-example-next').tap()
    await ex.locator('[data-view="side"] rect').waitFor()
    await ex.locator('summary').tap()
    }
    for(const cmd of ['view-side','view-oblique','choose-'+stage.rows[0].correct,'check'])await p.tap('#circle-'+cmd)
    await p.waitForSelector('#circle-next')
   }
   }
   await answerFirst(false)
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   assert.equal(await p.locator('#follow a[href^="../?topic="]').count(),0)
   await p.locator('#follow').getByRole('link',{name:'じぶんで たしかめる'}).tap()
   await p.waitForSelector(g.id==='sphereview'?'#circle-view-side':'#g4next-value')
   assert.equal(new URL(p.url()).hash,g.id==='sphereview'?'#circle/9':'#rounding/16')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(await p.locator('.g3-first-example,#g4next-trace').count(),0)
   await answerFirst(true)
   await p.reload()
   await p.waitForSelector(g.id==='sphereview'?'#circle-next':'#g4next-next')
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
