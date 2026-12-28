const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(137,141)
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
       for(const el of svg.querySelectorAll('rect,circle,text,path')){
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const txt=svg.textContent
      const [a,b,op]=v
      if(id==='storysign'){
       const tokens=Array.from(svg.querySelectorAll('[data-piece^="token35-"]'))
       const n=a+Math.sign(b)*Math.min(k,2)
       if(alt)check(tokens.length===1&&tokens[0].transform.baseVal.getItem(0).matrix.e===32+42*n,'number line')
       else check(tokens.filter(el=>el.transform.baseVal.getItem(0).matrix.e<240).length===n,'inside count')
       if(k===3)check(txt.includes('＝ '+(a+b)),'story result')
      }
      if(id==='storyop'&&k===3){
       const result=[a+b,a-b,a*b][op]
       const kept=[...svg.querySelectorAll('[data-piece^="group35-"]')].filter((_,i)=>op!==1||i===0)
       check(kept.reduce((n,el)=>n+(alt?Number(el.textContent):el.querySelectorAll('circle').length),0)===result,'parts')
       check(txt.endsWith(a+' '+['＋','−','×'][op]+' '+b+' ＝ '+result),'operation')
      }
      if(id==='backpart'){
       if(!alt)check(svg.querySelectorAll('circle').length===a,'no loss')
       if(k===3)check(txt.endsWith(a+' − '+b+' ＝ '+(a-b)),'previous')
       if(k===4)check(txt.endsWith((a-b)+' ＋ '+b+' ＝ '+a),'restored')
      }
      if(id==='boxstory'){
       if(alt)check(svg.querySelectorAll('[data-piece^="sheet35-"]').length===a+b,'card count')
       if(k===2)check(txt.endsWith(['□ ＋ 3 ＝ 8','5 ＋ □ ＝ 8','□ − 3 ＝ 5'][op]),'unknown')
       if(k===3)check(txt.endsWith(['8 − 3 ＝ 5','8 − 5 ＝ 3','5 ＋ 3 ＝ 8'][op]),'inverse')
       if(k===4)check(txt.endsWith(op===2?'8 − 3 ＝ 5':'5 ＋ 3 ＝ 8'),'verify')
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
   const act=name=>p.tap('.lesson-panel [data-action="'+name+'"]')
   if(g.id==='storysign'||g.id==='storyop'){
    if(g.id==='storysign'){
     for(let i=0;i<3;i++)await act('act-scene')
    }else{
     await act('intro');await act('intro')
     await act('operation-2')
     await p.fill('input[data-answer="total"]','12')
    }
    await act('check')
    await p.waitForSelector('.lesson-panel [data-action="next"]')
   }else if(g.id==='backpart'){
    const hit=name=>p.tap('#diagram-'+name)
    for(let j=0;j<4&&await p.locator('#diagram-intro-next').isVisible();j++)await hit('intro-next')
    await hit('whole-2');await hit('check')
    for(const [i,role] of [2,0,1].entries()){await hit('card-'+role);await hit('slot-'+i)}
    await hit('check');await p.reload()
    await hit('equation-0');await hit('check')
    await p.fill('#diagram-number','7');await p.press('#diagram-number','Enter')
    await p.waitForSelector('#diagram-next')
   }else{
    for(const choice of ['0','0','−'])await p.tap('.rl-choices [data-choice="'+choice+'"]')
    await p.fill('#rl-value','19');await p.press('#rl-value','Enter')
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
