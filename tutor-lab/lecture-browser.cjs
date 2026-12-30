const assert=require('node:assert/strict'),{chromium}=require('playwright')
const server=require('./preview.cjs')(),live=process.argv.includes('--live'),path=require('node:path')
const shows=require('./lecture-data.js'),out=path.resolve(__dirname,'../../sansu-tutor-scenes-preview')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base=(live?'https://yggdrasilw-spec.github.io':'http://127.0.0.1:'+server.address().port)+'/shogakusansu-trial/'
 const p=await b.newPage({viewport:{width:320,height:740},hasTouch:true})
 const errors=[],clips=[]
 p.setDefaultTimeout(live?30000:8500)
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.on('response',r=>{if(r.url().includes('.mp3'))clips.push(r.status())})
 if(!live)await p.route('https://**',r=>r.abort())
 const shot=async id=>{
  await p.screenshot({path:path.join(out,'film-'+(live?'live-':'')+id+'.png')})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),id)
 }
 const click=async action=>p.locator('[data-movie="'+action+'"]').tap()
 const current=()=>p.locator('#filmCaption').innerText()
 const wait=()=>p.waitForSelector('#filmCaption')
 const go=async id=>{await p.locator('.showgrid a[href="#watch/'+id+'"]').tap();await wait()}
 const events=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu.scenes.v1'))?.events||[])
 await p.goto(base)
 await p.locator('a[href="./tutor-lab/"]').tap()
 await p.waitForSelector('.showgrid')
 const previous=await events()
 await go('match')
 await click('play')
 await p.waitForFunction(()=>document.querySelector('#filmProgress').textContent.startsWith('2 /'),null,{timeout:16000})
 await click('play')
 const paused=await current()
 await p.waitForTimeout(1250)
 assert.equal(await current(),paused)
 assert(clips.some(s=>[200,206].includes(s)))
 assert.equal(await p.locator('#voiceStatus').innerText(),'')
 await shot('paused')
 await p.reload();await wait();assert.equal(await current(),paused)
 await click('again');await click('change')
 await p.waitForTimeout(900);assert.equal(await p.locator('#filmProgress').innerText(),'1 / 6')
 await p.locator('#close-film').tap()
 await go('compare');await click('next')
 const fruit=await current()
 await click('variant')
 await p.locator('#filmNext').press('Enter')
 assert.notEqual(await current(),fruit)
 await p.reload();await wait();assert.match(await current(),/つみき/)
 await click('variant');await click('next');assert.equal(await current(),fruit)
 await click('voice')
 await p.locator('#close-film').tap()
 await go('carry');await click('next')
 const split=await current()
 await p.locator('a[href="#watch/ten/for-carry"]').tap()
 await p.locator('a[href="#watch/carry/resume"]').waitFor()
 await click('next');await p.reload()
 await p.locator('a[href="#watch/carry/resume"]').tap()
 await p.waitForFunction(s=>document.querySelector('#filmCaption')?.textContent===s,split)
 await p.locator('#close-film').tap()
 for(const [i,g] of shows.entries()){
  await p.setViewportSize({width:[320,390,1366][i%3],height:768})
  await go(g.id)
  if(await p.locator('[data-movie=voice]').getAttribute('aria-pressed')==='true')await click('voice')
  assert.equal(await p.locator('#movie input').count(),0)
  if(['together','packs','times','pour','litre','mean','milli','tenths','parts','point','farther','join','redivide','ribbon','boundary','unbundle','quotient','integers','reduce','common','order','hands','hours','seconds','elapsed','align','copy','centimetre','millimetre','pace','patch','squareunit','rectangle','interval','offset','needle','kilo','hundred','emptyplace','hundredrest','thousand','parity','multiple','divisor','greatest','twos','gridstep','inverse','meeting','addpen','subpen','mulpen','divpen','midzero','trydigit','putback','restunit','chainadd','pastzero','tensrow','addrows','hundredths','pointsum','growten','splitten','ofset','crossgrid','howmany','flipunit','faircut','halfmark','decimalmark','threeways','repeatfrac','sharefrac','blendfrac','splitprod','sidestick','fanopen','zeroray','straightcorners','slideguide','sidepairs','tilehalf','buildbox','needleturn','equalturn','rollrim','morelayers','foldpair','cubicstep','fanstrip','tripile','strawbox','edgegap','twocaps','wrapwalls','perbox','yardrate','pacecar','triptime','switchref','goalpct','warimark','findbase','endmark','frontback','samepack','splitpool','tblgrow','startgift','waterline','fixedshare','classmark','midpair','tallest','pollpair','tickgap','barcap','dotstack','dotspan','fruitrow','namegrid','bargap','dayrise','readtray','turntray','cuttray','tenpacks','storysign','storyop','backpart','boxstory','tilepair','twoarrivals','swapadd','pairfirst','takeout','stepmark','takepacks','clothpart','endrank','twoplaces','crosshundred','lengthgap','roweq','addrow','emptyplate','lastbox','retie','stride','fitband','gaprate','metreeye','sameedge','roadkm','watertrade','prefix','landunit','innerbox','roughgrid','crossmid','wholeturn','walkrim','pairedoff','nearstep','roundspan','enoughyen','nearprod','pourleft','tenthex','stacktenth','sharetenth','baseband','piecesize','tinysquare','bothmove','bothparts','patchwork','loopside','papercorner','turnbox','manroom','okutrade','chopack','beamfive','beamdecimal','plotday','tickread','twinlines','startstep','rectpair','sidemove','outerjoin','stairgain','striprule','gridzoom','edgezoom','mapwalk','mapback','boxletter','insertcard','pairflags','listcheck','bartop','bandall','bandjoin','bandpart','sortmarks','meetcell','levelmean','whichstat','onlyseen','firstgroup','cutcolumns','signbags','unitbag','allrows','stonepath','whattool','innercard','restorecheck','votesteps','canask','fairtime','chooseview','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(g.id)){
   await p.setViewportSize({width:320,height:720})
   await click('change')
   await click('variant')
   const start=await current()
   await click('next')
   // A short two-frame variation is already complete. Reload replays
   // completed examples from the beginning but resumes partial ones.
   const mark=await p.locator('#follow').isVisible()?start:await current()
   await p.reload();await wait()
   assert.equal(await current(),mark)
   assert.match(await p.locator('.filmline').innerText(),/れい 2/)
   if(g.id==='milli'||g.id==='tenths')assert.match(await p.locator('#movie h1').innerText(),/コップ|テープ/)
   await shot('second-'+g.id)
   await click('change')
   assert.match(await p.locator('.filmline').innerText(),/れい 3/)
   await click('next')
   if(await p.locator('#filmNext').isEnabled())await click('next')
   await p.waitForTimeout(850)
   await shot('third-'+g.id)
   await click('variant')
   assert.match(await p.locator('.filmline').innerText(),/れい 3/)
  }
  if(g.id==='carry'||g.id==='fraction'){
   await click('variant');await click('next');await click('variant')
  }
  for(let k=0;k<20&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  await p.waitForSelector('#follow')
  const solo={twobounds:'#rounding/16',sphereview:'#circle/9'}[g.id]
  if(["reachsix","picksum","whichleft","blanktime","pricecard","everybox"].includes(g.id))assert.equal(await p.locator('#follow a[href^="../?topic="]').count(),0)
  else if(solo)assert.equal(new URL(await p.locator('#follow').getByRole('link',{name:'じぶんで たしかめる'}).getAttribute('href'),p.url()).hash,solo)
  else assert.equal(await p.locator('#follow a[href^="../?topic="]').getAttribute('href'),'../?topic='+(g.id==='tenthex'?'s3-dec-sub':g.topic))
  assert.deepEqual(await events(),previous)
  await shot(g.id)
  if((i<8||i>=11)&&(!live||i===0||i>=11)){
   await p.locator('#follow a[href*="lecture="]').first().tap()
   await p.waitForSelector('a[href*="return=practice"]')
   const target=new URL(p.url())
   assert.equal(target.hash,g.id==='tenthex'?'#decimal-add-sub/4':g.id==='enoughyen'&&target.searchParams.get('view')==='other'?'#rounding/2':'#'+g.route)
   await p.waitForSelector('#app .lesson-panel')
   await shot('return-'+g.id)
   if(['hundredths','pointsum','growten'].includes(g.id)){
    if(g.id==='hundredths'){
     const slider=p.locator('#g4next-range')
     for(let n=0;n<7;n++)await slider.press('ArrowRight')
     assert.equal(await slider.inputValue(),'7')
    }
    await p.locator('#g4next-trace').tap()
    await shot('marked-'+g.id)
   }
   if(g.id==='splitten'){
    // The existing exercise introduces the inverse by showing x10 first.
    await p.locator('#g5-dp-move-left').tap()
    await p.locator('#g5-check').press('Enter')
    await p.locator('#g5-next').tap()
    assert.match(await p.locator('#app .lesson-panel').innerText(),/1\/10/)
    await p.locator('#lesson-action-note[data-action-cue="choose"]').waitFor()
    assert.doesNotMatch(await p.locator('#lesson-action-note').innerText(),/左へ|右へ/)
    await p.locator('#g5-dp-move-right').press('Enter')
    assert.match(await p.locator('#app .lesson-panel').innerText(),/0\.095/)
    await shot('marked-'+g.id)
    await p.locator('#g5-check').tap()
    await p.locator('#g5-next').waitFor()
   }
   if(['midzero','trydigit','restunit'].includes(g.id)){
    await p.locator('#g4next-trace').tap()
    await shot('marked-'+g.id)
   }
   if(g.id==='putback'){
    await p.locator('#rl-hint').press('Enter')
    await p.locator('#rl-help').waitFor()
    await shot('marked-'+g.id)
   }
   if(['chainadd','pastzero'].includes(g.id)){
    const start=g.id==='chainadd'?0:3
    await p.locator('#written-move-'+start).tap()
    await p.locator('#written-undo').press('Enter')
    await p.locator('#written-hint').tap()
    await p.locator('#written-help').waitFor()
    await shot('marked-'+g.id)
   }
   if(['tensrow','addrows'].includes(g.id)){
    const a=g.id==='tensrow'?23:68,b=g.id==='tensrow'?32:36
    await p.locator('#wm-place-0').tap()
    await p.locator('#wm-value').fill(String(a*(b%10)))
    await p.locator('#wm-check').press('Enter')
    await p.locator('#wm-place-1').tap()
    await p.locator('#wm-place-1').press('Enter')
    await p.locator('#wm-value').fill(String(a*Math.floor(b/10)))
    await p.locator('#wm-check').press('Enter')
    await p.locator('#wm-status').filter({hasText:/十|位/}).waitFor()
    await shot('marked-'+g.id)
    await p.locator('#wm-value').fill(String(a*Math.floor(b/10)*10))
    await p.locator('#wm-check').press('Enter')
    if(g.id==='addrows'){
     await p.locator('#wm-value').fill(String(a*b))
     await p.locator('#wm-check').press('Enter')
    }
    await p.locator('#wm-next').waitFor()
   }
   if(g.id==='addpen'){
    await p.getByRole('button',{name:'10こを たばに する'}).tap()
    await p.getByText(/ばらは7こ/).first().waitFor()
    await shot('marked-'+g.id)
   }
   if(g.id==='subpen'){
    await p.getByRole('button',{name:'百から 十へ 分ける'}).press('Enter')
    await p.getByText(/十は 11こ/).first().waitFor()
    await shot('marked-'+g.id)
   }
   if(g.id==='mulpen'){
    await p.locator('#wm-value').fill('18')
    await p.locator('#wm-check').press('Enter')
    await p.locator('#wm-bundle-0').tap()
    await p.locator('#wm-undo').waitFor()
    await shot('marked-'+g.id)
    await p.locator('#wm-undo').press('Enter')
   }
   if(g.id==='divpen'){
    for(let n=0;n<12 && await p.locator('#g4next-trace').isVisible();n++){
     if(n%2)await p.locator('#g4next-trace').press('Enter')
     else await p.locator('#g4next-trace').tap()
    }
    await p.locator('#g4next-next').press('Enter')
    await p.locator('#g4next-hint').tap()
    await p.locator('#g4next-help').waitFor()
    await shot('marked-'+g.id)
   }
   if(g.id==='ribbon'){
    await p.locator('#ns-mark-next').tap()
    await p.locator('#ns-mark-0[aria-pressed="true"]').waitFor()
    await p.locator('#ns-undo').press('Enter')
    await p.locator('#ns-mark-0[aria-pressed="false"]').waitFor()
   }
   if(g.id==='boundary'){
    await p.locator('#g4next-option-1').press('Enter')
    await shot('marked-'+g.id)
   }
   if(g.id==='unbundle'){
    await p.locator('#g4next-trace').tap()
    await shot('marked-'+g.id)
   }
   if(g.id==='pace'||g.id==='patch'){
    const intro=p.locator('[data-action="intro"]')
    for(let j=0;j<2&&await intro.isVisible();j++)await intro.tap()
    const item=p.locator('[data-action="'+(g.id==='pace'?'piece-0':'tile-0-4')+'"]')
    const initial=await item.getAttribute('aria-pressed')
    await item.tap()
    assert.notEqual(await item.getAttribute('aria-pressed'),initial)
    await item.press('Enter')
    assert.equal(await item.getAttribute('aria-pressed'),initial)
    await p.locator('[data-action="hint"]').tap()
    await shot('marked-'+g.id)
   }
   if(g.id==='squareunit'||g.id==='rectangle'){
    await p.locator('#g4-mark').tap()
    assert.equal(await p.locator('#g4-undo').getAttribute('aria-disabled'),'false')
    await shot('marked-'+g.id)
    await p.locator('#g4-undo').press('Enter')
    assert.equal(await p.locator('#g4-undo').getAttribute('aria-disabled'),'true')
   }
   if(['hundred','emptyplace','thousand'].includes(g.id)){
    const demo=p.locator('#place-first-example')
    for(let k=0;k<5&&await demo.isVisible();k++)await demo.tap()
    await p.waitForSelector('#place-form')
    if(g.id==='hundred'){
     for(let n=0;n<9;n++)await p.locator('#place-tile-1-'+n).tap()
     const tray=p.locator('.place-transfer-tray')
     assert.match(await tray.innerText(),/9\s*\/\s*10/)
     await p.locator('#place-tile-1-9').press('Enter')
     assert.match(await tray.innerText(),/10\s*\/\s*10/)
     const to=p.locator('#place-to-0')
     await tray.evaluate(t=>t.scrollIntoView({block:'center'}))
     const a=await tray.boundingBox(),z=await to.boundingBox()
     await p.mouse.move(a.x+a.width/2,a.y+a.height/2)
     await p.mouse.down()
     await p.mouse.move(z.x+z.width/2,z.y+z.height/2,{steps:15})
     await p.mouse.up()
     const plate=p.locator('.place-transfer-arrival')
     await plate.waitFor()
     await plate.evaluate(async e=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await Promise.allSettled(e.getAnimations().map(a=>a.finished))})
     assert.equal(await plate.locator('..').getAttribute('aria-label'),'100の まとまり 1こ')
     const placed=await plate.boundingBox(),cell=await plate.locator('xpath=ancestor::section[1]').boundingBox()
     assert(placed.y>=cell.y&&placed.y+placed.height<=cell.y+cell.height)
    }else{
     const digit=g.id==='emptyplace'?0:2,col=g.id==='emptyplace'?1:0
     await p.locator('#place-card-'+digit).tap()
     await p.locator('#place-to-'+col).press('Enter')
     assert((await p.locator('#place-to-'+col).innerText()).includes(String(digit)))
    }
    await shot('marked-'+g.id)
   }
   if(['parity','multiple','divisor','greatest'].includes(g.id)){
    const key=({parity:'ng-pair-add',multiple:'ng-group-add',divisor:'ng-share-0',greatest:'ng-show-a'})[g.id]
    const control=p.locator('#g5-'+key)
    const intro=p.locator('[data-action="intro"]')
    for(let j=0;j<4&&await intro.isVisible();j++)await intro.tap()
    const before=await p.locator('#app').innerText()
    await control.tap()
    assert.notEqual(await p.locator('#app').innerText(),before)
    if(g.id==='greatest'){
     await p.locator('#g5-ng-show-b').press('Enter')
     assert.equal(await p.locator('.g5-ng-tiles').count(),2)
     assert.match(await p.locator('#app').innerText(),/一番 大きい/)
    }
    await shot('marked-'+g.id)
    if(['parity','multiple'].includes(g.id))await p.locator('#g5-'+key.replace('add','back')).press('Enter')
   }
   if(g.id==='twos'||g.id==='gridstep'){
    if(await p.locator('#kuku-preview').isVisible()){
     await p.locator('#kuku-preview').tap()
     await p.locator('#kuku-begin').press('Enter')
    }
    const key=g.id==='twos'?'#kuku-move':'#kuku-cell-8'
    await p.locator(key).tap()
    await p.locator(key+'[aria-pressed="true"]').waitFor()
    await shot('marked-'+g.id)
    if(g.id==='twos')await p.locator(key).press('Enter')
   }
   if(g.id==='inverse'||g.id==='meeting'){
    const key=g.id==='inverse'?'#dv-hint':'#g5-hint'
    await p.locator(key).tap()
    if(g.id==='meeting'){
     await p.locator('#g5-more-hint').press('Enter')
     assert.equal(await p.locator('.g5-ng-tiles').count(),2)
    }else{
     await p.locator('#dv-help').waitFor()
     await p.locator('#dv-value').fill('6')
     await p.locator('#dv-check').press('Enter')
     if(await p.locator('#dv-next').isVisible())await p.locator('#dv-next').tap()
     await p.waitForFunction(()=>/4\s*×\s*6\s*＝\s*□/.test(document.querySelector('#app').innerText))
    }
    await shot('marked-'+g.id)
   }
   if(g.id==='hundredrest'){
    const intro=p.locator('[data-action="intro"]')
    for(let k=0;k<3&&await intro.isVisible();k++)await intro.tap()
    const collected=p.locator('[aria-label="集めた 分"]')
    const amount=await collected.innerText()
    await p.locator('[data-action="collect-0"]').tap()
    assert.notEqual(await collected.innerText(),amount)
    await shot('marked-'+g.id)
    await p.locator('[data-action="return-0"]').press('Enter')
    assert.equal(await collected.innerText(),amount)
   }
   if(g.id==='interval'){
    await p.locator('#ns-value').fill('1000')
    await p.locator('#ns-value').press('Enter')
    await p.locator('#ns-mark-next').tap()
    await p.locator('#ns-mark-0[aria-pressed="true"]').waitFor()
    await shot('marked-'+g.id)
    await p.locator('#ns-undo').press('Enter')
    await p.locator('#ns-mark-0[aria-pressed="false"]').waitFor()
   }
   if(g.id==='offset'){
    const cursor=p.locator('#ml-cursor')
    const initial=Number(await cursor.inputValue())
    await p.locator('#ml-forward').press('Enter')
    assert.equal(Number(await cursor.inputValue()),initial+1)
    await shot('marked-'+g.id)
    await p.locator('#ml-back').tap()
    assert.equal(Number(await cursor.inputValue()),initial)
   }
   if(g.id==='needle'||g.id==='kilo'){
    const read=g.id==='needle'
    const undo=p.locator(read?'#weight-clear':'#weight-undo-trade')
    assert(await undo.isDisabled())
    await p.locator(read?'#weight-trace':'#weight-trade').tap()
    assert(await undo.isEnabled())
    await shot('marked-'+g.id)
    await undo.press('Enter')
    assert(await undo.isDisabled())
    await p.locator('#weight-hint').tap()
    assert.equal(await p.locator('#weight-hint').getAttribute('aria-expanded'),'true')
   }
   if(g.id==='align'||g.id==='copy'){
    for(let j=0;j<6&&await p.locator('#length-model').isVisible();j++)await p.locator('#length-model').tap()
    if(await p.locator('#length-begin').isVisible())await p.locator('#length-begin').press('Enter')
    if(g.id==='copy')await p.locator('#length-copy').tap()
    const band=p.locator('#length-grab')
    const start=Number(await band.getAttribute('aria-valuenow'))
    await band.press('ArrowLeft')
    assert.equal(Number(await band.getAttribute('aria-valuenow')),start-1)
    await p.locator('#length-right').tap()
    assert.equal(Number(await band.getAttribute('aria-valuenow')),start)
    await shot('marked-'+g.id)
   }
   if(g.id==='centimetre'||g.id==='millimetre'){
    for(let j=0;j<9&&await p.locator('#ruler-demo').isVisible();j++)await p.locator('#ruler-demo').tap()
    await p.locator('#ruler-more').press('Enter')
    await shot('marked-'+g.id)
    await p.locator('#ruler-less').tap()
    await p.locator('#ruler-hint').tap()
    assert.equal(await p.locator('#ruler-hint').getAttribute('aria-expanded'),'true')
   }
   if(g.id==='hands'){
    if(await p.locator('#hc-preview').isVisible()){
     await p.locator('#hc-preview').tap()
     await p.locator('#hc-begin').press('Enter')
    }
    await p.locator('#hc-hint').tap()
    assert.equal(await p.locator('#hc-hint').getAttribute('aria-expanded'),'true')
    await shot('marked-hands')
   }
   if(['hours','seconds','elapsed'].includes(g.id)){
    if(g.id==='hours'){
     for(let j=0;j<4;j++)await p.locator('#time-trace-demo').tap()
    }
    await p.locator('#time-more').press('Enter')
    assert(Number(await p.locator('#time-position').inputValue())>0)
    await shot('marked-'+g.id)
    await p.locator('#time-undo').tap()
    assert.equal(await p.locator('#time-position').inputValue(),'0')
   }
   if(['quotient','integers','reduce','common','order'].includes(g.id)){
    await p.locator('#g5-hint').tap()
    assert.equal(await p.locator('#g5-hint').getAttribute('aria-expanded'),'true')
    await shot('marked-'+g.id)
   }
   if(g.id==='farther'){
    const less=p.locator('#app button[data-option]').filter({hasText:'＜'})
    await less.press('Enter')
    assert.equal(await less.getAttribute('aria-pressed'),'true')
    await shot('marked-'+g.id)
   }
   if(g.id==='join'){
    const piece=p.locator('#ns-mark-2')
    await piece.tap()
    assert.equal(await piece.getAttribute('aria-pressed'),'true')
    await shot('marked-'+g.id)
   }
   if(g.id==='redivide'){
    await p.locator('[data-action="cfden-1-4"]').tap()
    const add=p.locator('[data-action="cfadd-1"]')
    await add.press('Enter')
    await add.tap()
    assert.equal(await p.locator('#app fieldset:last-child .fo-fraction-strip .filled').count(),2)
    await shot('marked-'+g.id)
   }
   if(g.id==='milli'){
    await p.locator('#water-demo').tap()
    await p.reload()
    assert.deepEqual(await p.locator('.water-model-demo section:last-child .visually-hidden').allTextContents(),['0L','13dL'])
   }
   if(['tenths','parts','point'].includes(g.id)){
    const mark=p.locator('#ns-mark-next')
    if(g.id==='parts')await mark.press('Enter')
    else await mark.tap()
    await p.waitForFunction(()=>!document.querySelector('#ns-mark-next:enabled'))
    await shot('marked-'+g.id)
   }
   await p.locator('a[href*="return=practice"]').tap()
   await wait();await p.waitForSelector('#follow')
   assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
   assert.deepEqual(await events(),previous)
  }
  console.log('PASS',g.id,'view only')
  await p.locator('#close-film').tap()
 }
 await p.goto(base+'tutor-lab/?from=checkup#watch/fraction/other')
 await wait()
 assert.match(await p.locator('#movie h1').innerText(),/ます/)
 await p.locator('#movie a[href="../checkup/"]').tap()
 await p.waitForSelector('#checkup')
 await p.goto(base+'tutor-lab/#watch/ten')
 await wait();await click('voice')
 while(!await p.locator('#follow').isVisible())await click('next')
 await p.locator('#follow a[href^="../?topic="]').tap()
 await p.waitForFunction(()=>document.querySelector('#topic')?.value==='a-complement')
 await p.goto(base+'tutor-lab/#watch/carry')
 await wait();await click('voice')
 while(!await p.locator('#follow').isVisible())await click('next')
 await click('practice')
 await p.waitForSelector('#lesson-pause')
 await p.locator('#lesson-pause').tap()
 await p.waitForSelector('[data-act="practice"]')
 assert.deepEqual(errors,[])
 console.log('PASS voice, pause, restore, alternate, place/return, topic, integrated practice')
 }finally{await b.close();if(!live)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
