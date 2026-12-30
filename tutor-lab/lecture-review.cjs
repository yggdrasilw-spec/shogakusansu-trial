// Render actual published diagrams at compact width for visual review.
const {chromium}=require('playwright'),path=require('node:path')
const server=require('./preview.cjs')()
const out=path.resolve(__dirname,'../../sansu-tutor-scenes-preview')
const shows=require('./lecture-data.js')
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:320,height:770},reducedMotion:'reduce'})
 p.on('pageerror',e=>console.log(e.message))
 await p.route('https://**',r=>r.abort())
 await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/')
 console.log('voice',await p.evaluate(()=>speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ja')).map(v=>v.name)))
 await p.screenshot({path:path.join(out,'catalogue.png')})
 const get=async id=>{
  await p.locator('a[href="#watch/'+id+'"]').click()
  await p.waitForSelector('#filmCaption',{timeout:2500})
 }
 await get('match')
 await p.screenshot({path:path.join(out,'first.png')})
 for(const id of process.argv.slice(2).length?process.argv.slice(2):shows.map(s=>s.id)){
  await p.setViewportSize({width:930,height:240})
  await p.evaluate(id=>{
    const g=lecture.shows.find(s=>s.id===id)
    document.querySelector('#review')?.remove()
    const parent=document.createElement('div')
    parent.id='review'
    parent.style='background:white;display:grid;grid-template-columns:repeat(3,310px);font-size:15px;font-weight:600'
    document.body.prepend(parent)
    for(const alt of ['compare','carry','fraction','together','packs','times','pour','litre','mean','milli','tenths','parts','point','farther','join','redivide','ribbon','boundary','unbundle','quotient','integers','reduce','common','order','hands','hours','seconds','elapsed','align','copy','centimetre','millimetre','pace','patch','squareunit','rectangle','interval','offset','needle','kilo','hundred','emptyplace','hundredrest','thousand','parity','multiple','divisor','greatest','twos','gridstep','inverse','meeting','addpen','subpen','mulpen','divpen','midzero','trydigit','putback','restunit','chainadd','pastzero','tensrow','addrows','hundredths','pointsum','growten','splitten','ofset','crossgrid','howmany','flipunit','faircut','halfmark','decimalmark','threeways','repeatfrac','sharefrac','blendfrac','splitprod','sidestick','fanopen','zeroray','straightcorners','slideguide','sidepairs','tilehalf','buildbox','needleturn','equalturn','rollrim','morelayers','foldpair','cubicstep','fanstrip','tripile','strawbox','edgegap','twocaps','wrapwalls','perbox','yardrate','pacecar','triptime','switchref','goalpct','warimark','findbase','endmark','frontback','samepack','splitpool','tblgrow','startgift','waterline','fixedshare','classmark','midpair','tallest','pollpair','tickgap','barcap','dotstack','dotspan','fruitrow','namegrid','bargap','dayrise','readtray','turntray','cuttray','tenpacks','storysign','storyop','backpart','boxstory','tilepair','twoarrivals','swapadd','pairfirst','takeout','stepmark','takepacks','clothpart','endrank','twoplaces','crosshundred','lengthgap','roweq','addrow','emptyplate','lastbox','retie','stride','fitband','gaprate','metreeye','sameedge','roadkm','watertrade','prefix','landunit','innerbox','roughgrid','crossmid','wholeturn','walkrim','pairedoff','nearstep','roundspan','enoughyen','nearprod','pourleft','tenthex','stacktenth','sharetenth','baseband','piecesize','tinysquare','bothmove','bothparts','patchwork','loopside','papercorner','turnbox','manroom','okutrade','chopack','beamfive','beamdecimal','plotday','tickread','twinlines','startstep','rectpair','sidemove','outerjoin','stairgain','striprule','gridzoom','edgezoom','mapwalk','mapback','boxletter','insertcard','pairflags','listcheck','bartop','bandall','bandjoin','bandpart','sortmarks','meetcell','levelmean','whichstat','onlyseen','firstgroup','cutcolumns','signbags','unitbag','allrows','stonepath','whattool','innercard','restorecheck','votesteps','canask','fairtime','chooseview','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(id)?[false,true]:[false])
     g.examples.forEach((_,n)=>lecture.sequence(g,n,alt).forEach(f=>{
      const el=document.createElement('div')
      el.style='border:1px solid #ccc;padding:4px;line-height:1.35'
      el.innerHTML='<svg viewBox="0 0 400 228" style="display:block">'+f.art+'</svg>'+f.caption
      parent.append(el)
     }))
  },id)
  await p.locator('#review').screenshot({path:path.join(out,'wave18-'+id+'.png')})
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
