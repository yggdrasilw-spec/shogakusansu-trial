const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(145,149)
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
       for(const el of svg.querySelectorAll('rect,circle,text,path,image')){
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const txt=svg.textContent
      const [a,b,c]=v
      const pieces=key=>[...svg.querySelectorAll('[data-piece^="'+key+'37-"]')]
      const y=el=>el.transform.baseVal.getItem(0).matrix.f
      if(id==='takeout'){
       const balls=pieces('ball')
       check(balls.length===a,'all balls')
       if(k>=2)check(balls.filter(el=>alt?!!el.querySelector('path'):y(el)>120).length===b,'removed')
       if(k===4)check(txt.endsWith(a+' − '+b+' ＝ '+(a-b))&&balls.filter(el=>el.querySelector('text')).length===a-b,'remaining')
      }
      if(id==='stepmark'){
       const now=a+Math.max(0,Math.min(2,k-1))*b
       check(svg.querySelector('[data-piece="foot37"]').transform.baseVal.getItem(0).matrix.e===38+(now-7)*54,'landing')
       if(k>=2&&k<4)check(motion.length>0,'hop')
      }
      if(id==='takepacks'){
       const n=pieces('ten').filter(el=>y(el)===78).length
       check(n*10+pieces('one').length===a+(k>=2?b:0),'value inside')
       if(k===4)check(txt.endsWith(a+(b>0?' ＋ ':' − ')+Math.abs(b)+' ＝ '+(a+b)),'sum or difference')
      }
      if(id==='clothpart'){
       const cut=k===3||k===4
       const bands=pieces('cloth')
       check(bands.length===2&&y(bands[c])===(cut?156:99)&&y(bands[1-c])===99,'known portion')
       if(alt){
        check(pieces('segment').filter(el=>y(el)===99).length===a-(cut?b:0),'centimetres')
       }else check(bands[c].querySelector('rect').width.baseVal.value===b*28,'length')
       if(k===2)check(txt.endsWith((c?'□ ＋ '+b:b+' ＋ □')+' ＝ '+a),'box')
       if(k===4)check(txt.endsWith(a+' − '+b+' ＝ '+(a-b)),'missing part')
       if(k===5)check(txt.endsWith((c?a-b:b)+' ＋ '+(c?b:a-b)+' ＝ '+a),'whole')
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
   const hit=name=>p.tap('#'+route.split('/')[0]+'-'+name)
   if(g.id==='takeout'){
    await hit('model');await hit('model');await hit('finish-model')
    await hit('piece-4');await hit('piece-3');await hit('check')
    for(const i of [0,1,2])await p.press('#remain-piece-'+i,'Enter')
    await hit('check');await p.fill('#remain-value','3');await p.press('#remain-value','Enter')
    await p.waitForSelector('#remain-next')
   }else if(g.id==='stepmark'){
    await hit('try');await p.press('#early-tens-begin','Enter')
    for(const n of [9,10,11,12]){
     await hit('point-'+n);await p.press('#early-tens-check','Enter')
     if(n===10)await p.reload()
    }
    await p.waitForSelector('#early-tens-next')
   }else if(g.id==='takepacks'){
    await p.locator('.choice-row button').filter({hasText:/^\s*40\s*$/}).tap()
    await p.press('#check','Enter');await p.waitForSelector('#next')
   }else{
    await p.fill('#rl-value','27+□=43');await p.press('#rl-value','Enter')
    await p.fill('#rl-value','16');await p.press('#rl-value','Enter')
    await p.waitForSelector('#rl-next')
   }
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  }
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
