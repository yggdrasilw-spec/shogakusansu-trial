const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')(),live=process.argv.includes('--live')
const out=path.resolve(__dirname,'../../sansu-tutor-scenes-preview')
const only=process.argv[2]
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const origin=live?'https://yggdrasilw-spec.github.io':'http://127.0.0.1:'+server.address().port
 const base=origin+'/shogakusansu-trial/'
 const errors=[]
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 if(!live)await p.route('https://**',r=>r.abort())
 p.setDefaultTimeout(live?30000:12000)
 const click=async sel=>p.locator(sel).first().click()
 const visible=async sel=>p.locator(sel).first().isVisible()
 const tap=async(...actions)=>{for(const a of actions)await p.locator('[data-act="'+a+'"]').tap()}
 const shot=async label=>{
  await p.waitForTimeout(150)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label)
  await p.screenshot({path:path.join(out,'path-'+(live?'live-':'')+label+'.png'),fullPage:true})
 }
 const answer=async(id,value)=>{
  await p.fill('#'+id,String(value));await p.locator('#'+id).press('Enter')
 }
 async function begin(id,width){
  await p.setViewportSize({width,height:width>500?768:800})
  assert.equal((await p.goto(base)).status(),200)
  // A paused regular exercise can resume first on the next visit.
  await p.waitForLoadState('networkidle')
  if(await visible('#pause'))await p.locator('#pause').tap()
  await p.locator('a[href="./tutor-lab/"]').tap()
  await p.locator('details.former summary').tap()
  await tap('open-'+id)
  assert.equal(await visible('[data-act=skip]'),false)
  if(id==='carry')await tap('step','step','guide','pick-0','pick-1','pick-2','fill','step')
  if(id==='division')await tap(...Array(9).fill('step'),'guide',...Array(3).fill(['plate-0','plate-1']).flat(),'step',...Array(3).fill(0).flatMap((_,i)=>['pick-'+2*i,'pick-'+(2*i+1),'pack']))
  if(id==='fraction')await tap('step','step','join','guide','split-2','join')
  await tap('practice')
  await p.waitForSelector('#lesson-pause')
  await shot(id+'-start')
 }
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu.step.practice.v2:'+new URL(location.href).searchParams.get('stepLesson'))))
 const advance=async route=>{
  const job=await state()
  assert.equal(job.routes[job.at],route)
  await p.waitForSelector('#lesson-on')
  console.log('complete',route,JSON.stringify(job.rounds.at(-1)))
  await click('#lesson-on')
 }
 async function finish(id,n,a){
  await p.waitForSelector('[data-act=checkpath]')
  const job=await p.evaluate(id=>JSON.parse(localStorage.getItem('sansu.step.practice.v2:'+id)),id)
  assert.equal(job.status,'returned');assert.equal(job.at,n)
  assert(job.routes.every(route=>job.rounds.some(x=>x.route===route&&x.ready)))
  if(id==='carry'&&!live&&!repair){
   assert.equal(job.rounds.length,5)
   assert.equal(job.rounds[0].ready,false)
   assert.equal(job.rounds[1].set,1)
   assert.equal(job.rounds[2].route,'make-ten/1')
   assert.equal(job.rounds[3].rows[0].prerequisite,true)
  }
  await tap('checkpath')
  assert.equal(await p.locator('.aid').count(),0)
  if(id==='division')await tap('role-share')
  if(id==='fraction'){await p.fill('#num0','3');await answer('num1','8')}
  else await answer('num0',a)
  await p.waitForSelector('h1:has-text("せいかい")')
  await shot(id+'-finish')
  await tap('more','hint')
  await p.reload()
  await tap('resume')
  assert(await visible('.aid'))
  if(id==='carry')await answer('num0','18')
  if(id==='division'){await tap('role-group');await answer('num0','6')}
  if(id==='fraction'){await p.fill('#num0','5');await answer('num1','9')}
  await p.waitForSelector('h1:has-text("せいかい")')
  const rec=await p.evaluate(()=>JSON.parse(localStorage.getItem('sansu.scenes.v1')).events.slice(-10))
  assert(rec.some(e=>e.type==='自力で正答'));assert(rec.some(e=>e.type==='支援つき正答'))
  if(id==='carry'){
   await p.locator('a[href*="topic=as-add-transfer"]').tap()
   await p.waitForFunction(()=>document.querySelector('#topic')?.value==='as-add-transfer')
   await p.locator('#start-selected').tap()
   await p.waitForSelector('#attempt:not([hidden])')
   await p.locator('#pause').tap()
  }
  console.log('PASS fresh then aided',id)
 }
 async function carryStage(k,rows,hints=false){
  if(await visible('#carry-try'))await click('#carry-try')
  if(await visible('#carry-begin'))await click('#carry-begin')
  for(const [a,b] of rows){
   if(hints||(repair&&k===2&&a===4)){await click('#carry-hint');await click('#carry-hint')}
   if(k===1){await click('#carry-choice-'+(10-a));await click('#carry-check')}
   if(k!==3){
    for(let i=0;i<10-a;i++)await click('#carry-piece-'+i)
    await click('#carry-check');await click('#carry-check')
    for(let i=0;i<a+b-10;i++)await click('[data-piece]')
    await click('#carry-check')
   }else await answer('carry-value',10-a)
   if(k>1)await answer('carry-value',a+b-10)
   if(k<3)assert.equal(await p.locator('.carry-equation').first().innerText(),a+' ＋ '+b+' ＝ 10 ＋ '+(a+b-10))
   await answer('carry-value',a+b)
   await click('#carry-next')
  }
 }
 async function carry(){
  await begin('carry',320)
  const rows=[[8,3],[9,5],[7,5]]
  if(!live){
   await carryStage(1,rows,true)
   assert(!await visible('#lesson-on'))
   await p.reload()
   await p.waitForSelector('#lesson-other')
   assert.equal((await state()).rounds.length,1)
   if(repair){
    for(const item of [[9,7],[6,7]]){
     await click('#lesson-extra')
     await carryStage(1,[item])
    }
   }else{
    await click('#lesson-other')
    assert.equal((await state()).set,1)
   }
  }
  if(live||!repair)await carryStage(1,live?rows:[[8,5],[9,3],[6,6]])
  await advance('carry/1')
  await click('#carry-piece-0')
  if(!live){
   await click('#lesson-gap')
   await click('#early-tens-try');await click('#early-tens-begin')
   for(const n of [6,2,5,0]){
    for(let j=0;j<n;j++)await click('#early-tens-addBlock')
    await click('#early-tens-check')
    await answer('early-tens-value-0',n)
    await click('#early-tens-next')
   }
   await click('#lesson-return')
   assert.deepEqual((await state()).work.selected,[0])
  }
  await click('#lesson-pause')
  await tap('practice')
  await p.waitForSelector('#carry-check')
  await p.reload()
  await p.waitForSelector('#carry-check')
  assert.deepEqual((await state()).work.selected,[0])
  await click('#carry-undo')
  await carryStage(2,[[6,9],[4,8],[8,8]]);
  if(repair){
   await click('#lesson-extra')
   assert.equal((await state()).extra,0)
   assert(!await visible('#carry-try'))
   await carryStage(2,[[8,9]])
   const last=(await state()).rounds.at(-1)
   assert(last.ready&&last.rows[0].firstClean)
   console.log('PASS carry recovery with no automatic example')
  }
  await advance('carry/2')
  await carryStage(3,[[7,9],[5,8],[9,2]]);await advance('carry/3')
  await finish('carry',3,17)
 }
 async function division(){
  await begin('division',390)
  for(const [k,rows] of [[1,[[2,3],[3,2],[4,3]]],[2,[[2,4],[3,3],[4,2]]],[5,[[5,3],[5,3],[3,6]]],[3,[[3,4],[2,5],[4,4]]],[4,[[3,5],[5,2],[4,5]]]]){
   for(const [i,[d,q]] of rows.entries()){
    if(k===5)await click('#dv-role-'+(i?'group':'share'))
    else{
     if(k%2)for(let j=0;j<d*q;j++)await click('#dv-person-'+(j%d))
     else for(let g=0;g<q;g++){
      for(let j=0;j<d;j++)await click('#dv-piece-'+(g*d+j))
      await click('#dv-circle')
     }
     await click('#dv-board-check')
     if(k<=2)await answer('dv-value',q)
     else{
      for(let j=0;j<3&&await visible('.dv-slots');j++){
       if(await visible('[data-quantity]'))await click('[data-quantity="'+['total','divisor','quotient'][j]+'"]')
       await answer('dv-value',[d*q,d,q][j])
      }
      if(await visible('#dv-value'))await answer('dv-value',d*q+'÷'+d+'='+q)
     }
    }
    await click('#dv-next')
   }
   await advance('division/'+k)
  }
  await finish('division',5,5)
 }
 const repair=process.argv.includes('--repair')
 async function fraction(){
  await begin('fraction',1366)
  for(const n of [3,2,3,2]){
   for(const id of ['df-split-'+n,'check','next'])await p.locator('#g5-'+id).press('Enter')
  }
  await advance('fraction-add-subtract/1')
  for(const [kind,steps] of Object.entries({
    align:[[[2],1,3],[[3],2,5],[[2],2,4]],
    collect:[[[],1,3],[[],3,4],[[],3,5]],
    pair:[[[5,2],4,9],[[4,3],3,7],[[3,2],4,7]]
  })){
   await p.setViewportSize({width:320,height:680});await shot(kind)
   const strip=a=>p.locator('[data-strip="'+a+'"]').press('Enter')
   if(repair&&kind==='align')steps.push([[3],1,4],[[2],2,4],[[3],3,6])
   for(const [i,[cuts,moves,sum]] of steps.entries()){
    if(i===3)await click('#lesson-other')
    if(repair&&kind==='collect'&&i===1)await strip('hint')
    if(repair&&kind==='pair'&&i===2)await strip('cut-2')
    if(repair&&kind==='align'&&[1,5].includes(i))await strip('cut-2')
    for(const c of cuts)await strip('cut-'+c)
    for(let r=0;r<moves;r++)await strip('move')
    await strip('count-'+sum)
    await strip('next')
   }
   if(repair&&kind==='align'){
    assert(!await visible('#lesson-on'))
    const last=(await state()).rounds.slice(-2)
    assert.deepEqual(last.map(r=>r.rows.filter(x=>x.clean).length),[1,1])
    assert(last.every(r=>!r.ready&&r.rows[0].example&&!r.rows[0].firstClean))
    assert.deepEqual(last[1].progress.map(x=>x.op),[2,2])
    await p.reload()
    await p.waitForSelector('#lesson-extra')
    assert.equal((await state()).rounds.filter(r=>r.route==='strip/align').length,2)
   }
   if(repair){
    await shot('need-'+kind)
    await p.locator('#lesson-extra').tap()
    await shot('extra-'+kind)
    assert.equal((await state()).extra,0)
    const [cuts,moves,sum]={align:[[3],4,7],collect:[[],3,4],pair:[[4,3],3,11]}[kind]
    for(const c of cuts)await strip('cut-'+c)
    await p.locator('[data-strip=move]').tap()
    if(kind==='align'){
     await click('#lesson-pause')
     await tap('practice')
     await p.waitForSelector('#strip-task')
     await p.reload()
     await p.waitForSelector('#strip-task')
     assert.equal((await state()).work.moved,1)
    }
    if(kind==='collect')await strip('hint')
    for(let r=1;r<moves;r++)await strip('move')
    await strip('count-'+sum)
    await strip('next')
    if(kind==='collect'){
     // The first added task was supported. Its replacement must use different numbers.
     assert(!await visible('#lesson-on'))
     await click('#lesson-extra')
     assert.equal((await state()).extra,1)
     await strip('move');await strip('count-3');await strip('next')
    }
    const result=(await state()).rounds.at(-1)
    assert(result.ready&&result.rows[0].firstClean)
    assert.equal(result.progress.length,kind==='align'?3:2)
    console.log('PASS single fresh example',kind)
   }
   await advance('strip/'+kind)
  }
  await finish('fraction',4)
 }
 try{
  if(!live&&!only){
   await p.goto(origin+'/sansu-hitotsuzutsu/#carry/1')
   // The standalone warmup forms ten and moves the leftover block before practice.
   await click('#carry-try')
   await click('#carry-model-ring')
   await click('#carry-model-move')
   await click('#carry-begin')
   await click('#carry-hint')
   await p.locator('#carry-help').waitFor()
   assert(!await visible('#lesson-pause'))
   const before=await p.evaluate(()=>localStorage.getItem('sansu-hitotsuzutsu-carry-v1'))
   assert(before)
   await p.goto(origin+'/sansu-hitotsuzutsu/?stepLesson=carry&ticket=invalid#carry/1')
   await p.waitForSelector('text=練習を 開けませんでした。')
   assert(!await visible('#lesson-pause'))
   await p.goto(origin+'/sansu-hitotsuzutsu/#division/1')
   await click('#dv-hint')
   await p.goto(origin+'/sansu-hitotsuzutsu/#fraction-add-subtract/1')
   await click('#g5-hint')
   p.normalRecord=before
   console.log('PASS normal hints and invalid ticket')
  }
  for(const [id,test] of Object.entries({carry,division,fraction}))if(!only||only==='--live'||id===only)await test()
  if(p.normalRecord)assert.equal(await p.evaluate(()=>localStorage.getItem('sansu-hitotsuzutsu-carry-v1')),p.normalRecord)
  assert.deepEqual(errors,[])
 }catch(e){
  console.error(p.url(),(await p.locator('body').innerText()).slice(0,550))
  await p.screenshot({path:path.join(out,'failure-'+(only||'all')+'.png'),fullPage:true})
  throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1}).finally(()=>{if(!live)server.close()})
