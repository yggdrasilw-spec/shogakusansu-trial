// Generate a survey with the actual engine in a disposable browser profile.
// No learner records or external requests.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
 const p=await b.newPage({viewport:{width:390,height:800},hasTouch:true})
 p.setDefaultTimeout(5500)
 p.on('pageerror',console.error)
 await p.route('https://**',r=>r.abort())
 await p.goto(base+'checkup/')
 const data=await p.evaluate(async()=>{
  const {transition,current,create}=await import('./engine.mjs')
  const {grade3BatchFiles,upperBatchFiles,withPublishedBank}=await import('./batches.mjs')
  const read=f=>fetch('./'+f).then(r=>r.json())
  const bank=withPublishedBank(await read('bank.json'),await Promise.all(grade3BatchFiles.map(read)),await Promise.all(upperBatchFiles.map(read)))
  const hit=['m-correspondence','n1-count','n1-compare','n1-tens-unit','o1-compose10']
  let s=create(),first=null
  const send=(name,args={})=>s=transition(bank,s,name,{revision:s.revision,...args})
  send('start',{grade:1})
  while(s.step==='question'&&s.answers.length<12){
   const item=current(bank,s)
   send('answer',{value:item.choices?.at(-1)||'999'})
   if(!first)first=transition(bank,s,'finish',{revision:s.revision})
   const rec=s.routing.practice
   if(rec&&hit.includes(bank.families.find(x=>x.code===rec.code)?.target))break
  }
  send('finish')
  return {first,s,ids:s.answers.map(x=>x.item)}
 })
 console.log(data.ids,data.s.routing.practice)
 const load=async s=>{
  await p.evaluate(v=>localStorage.setItem('sansu-step:checkup:1',JSON.stringify(v)),s)
  await p.reload();await p.waitForSelector('#screen-title')
 }
 await load(data.first)
 const link=p.locator('#checkup a[href*="tutor-lab"]')
 assert.equal(await link.count(),0)
 assert(data.s.routing.practice?.contexts>=2)
 await load(data.s)
 const href=await link.getAttribute('href')
 await link.tap();await p.waitForSelector('#filmCaption')
 assert.equal(new URL(p.url()).hash,href.split('checkup')[1].replace('/other',''))
 await p.locator('#movie a[href="../checkup/"]').tap()
 await link.waitFor()
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1'))),data.s)
 // The lecture CSP allows media playback only. Decode in a same-origin test document.
 await p.goto(base+'manifest.json')
 const count=await p.evaluate(async names=>{
  const context=new AudioContext()
  for(const n of names){
   const buf=await context.decodeAudioData(await (await fetch('./tutor-lab/voice/'+n+'.mp3')).arrayBuffer())
   if(buf.duration<.4||buf.duration>15||!buf.getChannelData(0).some(x=>Math.abs(x)>.01))throw Error(n)
  }
  await context.close();return names.length
 },Object.values(require('./lecture-lines.json')))
 console.log('PASS single response withheld, two contexts, return, audio decode',href,count)
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
