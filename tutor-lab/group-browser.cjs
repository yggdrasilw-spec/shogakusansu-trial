const {chromium}=require("playwright"),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const root='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
 const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844}})
 await p.route('https://**',r=>r.abort())
 const errors=[]
 p.on("response",r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
 p.on("pageerror",e=>errors.push(e.message))
 await p.addInitScript(()=>{window.voiced=[];document.addEventListener("playing",e=>window.voiced.push(e.target.currentSrc),true);const play=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){this.addEventListener("playing",()=>window.voiced.push(this.currentSrc),{once:true});return play.call(this)}})
 for(const g of require("./lecture-data.js").filter(g=>['integers','reduce','common','order','hands','hours','seconds','elapsed','align','copy','centimetre','millimetre','pace','patch','squareunit','rectangle','interval','offset','needle','kilo','hundred','emptyplace','hundredrest','thousand','parity','multiple','divisor','greatest','twos','gridstep','inverse','meeting','addpen','subpen','mulpen','divpen','midzero','trydigit','putback','restunit','chainadd','pastzero','tensrow','addrows','hundredths','pointsum','growten','splitten','ofset','crossgrid','howmany','flipunit','faircut','halfmark','decimalmark','threeways','repeatfrac','sharefrac','blendfrac','splitprod','sidestick','fanopen','zeroray','straightcorners','slideguide','sidepairs','tilehalf','buildbox','needleturn','equalturn','rollrim','morelayers','foldpair','cubicstep','fanstrip','tripile','strawbox','edgegap','twocaps','wrapwalls','perbox','yardrate','pacecar','triptime','switchref','goalpct','warimark','findbase','endmark','frontback','samepack','splitpool','tblgrow','startgift','waterline','fixedshare','classmark','midpair','tallest','pollpair','tickgap','barcap','dotstack','dotspan','fruitrow','namegrid','bargap','dayrise','readtray','turntray','cuttray','tenpacks','storysign','storyop','backpart','boxstory','tilepair','twoarrivals','swapadd','pairfirst','takeout','stepmark','takepacks','clothpart','endrank','twoplaces','crosshundred','lengthgap','roweq','addrow','emptyplate','lastbox','retie','stride','fitband','gaprate','metreeye','sameedge','roadkm','watertrade','prefix','landunit','innerbox','roughgrid','crossmid','wholeturn','walkrim','pairedoff','nearstep','roundspan','enoughyen','nearprod','pourleft','tenthex','stacktenth','sharetenth','baseband','piecesize','tinysquare','bothmove','bothparts','patchwork','loopside','papercorner','turnbox','manroom','okutrade','chopack','beamfive','beamdecimal','plotday','tickread','twinlines','startstep','rectpair','sidemove','outerjoin','stairgain','striprule','gridzoom','edgezoom','mapwalk','mapback','boxletter','insertcard','pairflags','listcheck','bartop','bandall','bandjoin','bandpart','sortmarks','meetcell','levelmean','whichstat','onlyseen','firstgroup','cutcolumns','signbags','unitbag','allrows','stonepath','whattool','innercard','restorecheck','votesteps','canask','fairtime','chooseview','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(g.id))){
 await p.goto(root+"tutor-lab/#watch/"+g.id)
 await p.locator('#filmCaption').waitFor()
 const spoken=await p.evaluate(id=>lecture.sequence(lecture.shows.find(x=>x.id===id),0,false)[0].spoken,g.id)
 await p.locator('#filmPlay').tap()
 await p.waitForFunction(()=>document.querySelector('#filmProgress')?.textContent.startsWith('2 /')&&window.voiced.some(u=>u.includes('/voice/')),null,{timeout:25000})
 await p.locator('#filmPlay').tap()
 assert((await p.evaluate(()=>window.voiced)).some(u=>u.endsWith(require("./lecture-lines.json")[spoken]+".mp3")))
 const m=await p.locator('#filmCaption').innerText()
 if(['hands','align','patchwork','turnbox','beamfive','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(g.id)){
  if(['patchwork','turnbox','beamfive','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(g.id))assert.equal(await p.locator('#movie a[href*="/for-"]').count(),0)
  await p.reload()
 }
 else{
 await p.locator('#movie a[href*="/for-"]').tap()
 await p.locator('#movie a[href*="/resume"]').waitFor()
 await p.reload()
 await p.locator('#movie a[href*="/resume"]').tap()
 }
 await p.waitForFunction(t=>document.getElementById('filmCaption')?.textContent===t,m)
 if(await p.locator('[data-movie=voice]').getAttribute('aria-pressed')==='true')await p.locator('[data-movie=voice]').tap()
 for(let i=0;i<14&&!await p.locator('#follow').isVisible();i++)await p.locator('#filmNext').press('Enter')
 if(['twobounds','sphereview'].includes(g.id)){
  await p.locator('#follow').getByRole('link',{name:'じぶんで たしかめる'}).tap()
  await p.waitForSelector(g.id==='twobounds'?'#g4next-value':'#circle-view-side')
  assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
  assert.equal(new URL(p.url()).hash,g.id==='twobounds'?'#rounding/16':'#circle/9')
  console.log('PASS audio/restore/independent',g.id,g.topic)
  continue
 }
 if(["reachsix","picksum","whichleft","blanktime","pricecard","everybox"].includes(g.id)){
  const direct=new URL(await p.locator('#follow a[href$="#'+g.route+'"]').getAttribute('href'),p.url())
  assert.equal(direct.searchParams.get('topic'),g.topic)
  // Reset voice and per-page play events before the next hash-only navigation.
  await p.goto('about:blank')
  console.log('PASS audio/restore/goal',g.id,g.topic)
  continue
 }
 await p.locator('#follow a[href^="../?topic="]').tap()
 await p.waitForFunction(t=>document.querySelector('#topic')?.value===t,g.topic)
 console.log('PASS audio/restore/topic',g.id,g.topic)
 }
 // Interruption while a delayed cut is being shown. Switching views must cancel all old effects.
 await p.goto(root+'tutor-lab/#watch/common')
 const tap=cmd=>p.locator('[data-movie='+cmd+']').tap()
 if(await p.locator('[data-movie=voice]').getAttribute('aria-pressed')==='true')await tap('voice')
 await p.locator('#filmPrev:enabled').count().then(async n=>{if(n)await tap('prev')})
 await tap('next')
 assert(await p.locator('#filmBoard').evaluate(el=>el.getAnimations({subtree:true}).length>0))
 await tap('variant')
 const text=await p.locator('#filmCaption').innerText()
 await p.waitForTimeout(1700)
 assert.equal(await p.locator('#filmCaption').innerText(),text)
 assert.equal(await p.locator('#filmBoard').evaluate(el=>el.getAnimations({subtree:true}).length),0)
 await tap('next')
 await tap('next')
 for(const [width,height] of [[320,640],[768,1024],[1366,768]]){
  await p.setViewportSize({width,height})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
