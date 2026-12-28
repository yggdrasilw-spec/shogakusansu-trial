const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(141,145)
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
      if(id==='pairfirst'&&alt&&k===3){
       for(const direction of ['prev','next']){
        hit(direction)
        const win=svg.querySelector('[data-piece="window36"] rect')
        const moves=svg.getAnimations({subtree:true})
        check(moves.length>=2,'sliding and resizing')
        for(let i=0;i<=10;i++){
         for(const m of moves){m.pause();m.currentTime=i*m.effect.getComputedTiming().endTime/10}
         const r=win.getBoundingClientRect()
         check(r.left>=box.left&&r.right<=box.right,'window overflow on '+direction)
        }
       }
      }
      const txt=svg.textContent
      const [a,b,c]=v
      const piece=name=>svg.querySelector('[data-piece="'+name+'"]')
      const x=name=>piece(name).transform.baseVal.getItem(0).matrix.e
      if(id==='tilepair'){
       check(piece('tile36-0')&&piece('tile36-1'),'two parts')
       if(k===4)check(txt.endsWith(a+' ＋ '+b+' ＝ '+(a+b)),'two target shapes')
      }
      if(id==='twoarrivals'){
       const now=k===0?a:k<=2?a+b:a+b+c
       if(alt)check(x('token35-0')===28+43*now,'endpoint')
       else check([...svg.querySelectorAll('[data-piece^="card36-"]')].filter(el=>el.transform.baseVal.getItem(0).matrix.f===144).length===now,'received cards')
       if(k)check(txt.endsWith('＝ '+now),'subtotal')
      }
      if(id==='swapadd'){
       check((x('swap36-0')<x('swap36-1'))===(k<2),'order')
       for(const [i,n] of [a,b].entries()){
        const el=piece('swap36-'+i)
        check((alt?Number(el.textContent):el.querySelectorAll('circle').length)===n,'part')
       }
       if(k===3)check(txt.endsWith(b+' ＋ '+a+' ＝ '+(a+b)),'sum')
       if(k===5)check(txt.endsWith((a+b)+' − '+a+' ＝ '+b),'inverse')
      }
      if(id==='pairfirst'){
       if(!alt)check(svg.querySelectorAll('circle').length===a+b+c,'conservation')
       const u=Math.floor(340/(a+b+c))
       if(k>0&&k<5){
        const w=piece('window36').querySelector('rect').width.baseVal.value
        check(w===(alt?(k<3?a+b:b+c)*u:224)+12,'group width')
        check(txt.includes(k<3?a+'＋'+b+'＝'+(a+b):b+'＋'+c+'＝'+(b+c)),'partial')
       }
       if(k===5)check(txt.endsWith(a+' ＋ '+b+' ＋ '+c+' ＝ '+(a+b+c)),'sum')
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
   if(g.id==='tilepair'){
    for(let i=0;i<4&&await p.locator('#combine-intro').isVisible();i++)await hit('intro')
    await hit('begin')
    for(const n of [0,1])await hit('group-'+n)
    await hit('check')
    for(const n of [0,1]){await hit('group-'+n);await hit('tray')}
    await hit('check')
    await p.fill('#combine-part0','6');await p.fill('#combine-part1','3')
    await p.press('#combine-part1','Enter');await hit('plus');await hit('check')
    await p.fill('#combine-total','9');await p.press('#combine-total','Enter');await p.waitForSelector('#combine-next')
   }else if(g.id==='twoarrivals'){
    await hit('modelstep');await hit('modelstep');await hit('modelclose')
    for(let i=0;i<3;i++)await p.press('#three-trace-'+i,'Enter')
    await hit('check')
    const give=()=>p.locator('.three-tray').nth(1).locator("button").first().tap()
    await give();await hit('check');await p.fill('#three-value','8');await p.press('#three-value','Enter')
    await hit('plus');await hit('check');await give();await give();await hit('check')
    await p.fill('#three-value','10');await p.press('#three-value','Enter');await p.waitForSelector('#three-next')
   }else if(g.id==='swapadd'){
    const act=name=>p.tap('.lesson-panel [data-action="'+name+'"]'),fill=(k,v)=>p.fill('input[data-answer="'+k+'"]',v)
    await act('intro');await act('intro');await fill('forward','13');await act('inverse-2')
    await fill('swapped','13');await act('inverse-3-0');await fill('remain','5');await fill('part','8')
    await act('check');await p.waitForSelector('.lesson-panel [data-action="next"]')
   }else{
    for(let i=0;i<3;i++)await hit('example')
    await hit('tile-0');await hit('tile-1');await hit('check')
    for(const [i,v] of [40,9,49].entries())await p.fill('#strategy-value-'+i,String(v))
    await hit('check');await p.waitForSelector('#strategy-next')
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
