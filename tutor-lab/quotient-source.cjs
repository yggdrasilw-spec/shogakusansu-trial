const {chromium}=require("playwright"),cp=require("node:child_process"),fs=require("fs"),assert=require('node:assert/strict')
const get=(repo,ref)=>cp.execFileSync("git",["-C","../../"+repo,"show",ref],{encoding:'utf8',maxBuffer:15000000})
const pen=get("sonohoka","4742e7398:warizan-hissan.html"),hint=get("suji-ninshiki","2eb92c0:warizan_renshu_hint.html")
const shows=require('./lecture-data.js')
const out="../../sansu-tutor-scenes-preview/src16-"
fs.mkdirSync(require('path').dirname(out),{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:"chrome"})
 try{
 const p=await b.newPage({viewport:{width:1060,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 let doc=pen.replace('function initSimulation() {','window.demo={initSimulation,setGrade,applyStepUI,go:k=>{currentStepIdx=k;applyStepUI()},steps:()=>appState.steps};function initSimulation() {')
 await p.route("**/*",r=>r.request().resourceType()==='document'?r.fulfill({contentType:"text/html; charset=utf-8",body:doc}):/\/js\/[a-z-]+\.js$/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:get('suji-ninshiki','2eb92c0:'+new URL(r.request().url()).pathname.slice(1))}):r.abort())
 await p.goto("http://localhost/source")
 await p.evaluate(()=>demo.setGrade("grade4"))
 for(const n of [62,72,91,606,609,612]){
 const phases=await p.evaluate(n=>{
 document.querySelector('#num-dividend').value=n
 document.querySelector('#num-divisor').value=n<100?24:3
 demo.initSimulation()
 return demo.steps().map(s=>s.phase)
 },n)
 if(n>=100)assert(phases.includes('build-zero'))
 else assert.equal(phases.includes('trial-fix'),n!==72)
 console.log(n,phases.join(','))
 if(n===62||n===612)for(const [k,v] of phases.entries())if(v==='build-zero'||v.startsWith('trial')||k===phases.length-2){
  await p.evaluate(k=>demo.go(k),k);await p.waitForTimeout(390)
  await p.screenshot({path:out+n+'-'+v+'.png'})
 }
 }
 doc=hint.replace('function genLevel6_1(prevKey){','window.gen={genLevel6_1,genLevel8_2,genLevel8_3,estimateTrialQuotient};function genLevel6_1(prevKey){')
 await p.goto("http://localhost/generator")
 const rows=await p.evaluate(()=>{
 const old=Math.random
 try{return [606,609,612,62,72,91].map(n=>{
 const d=n>=100?3:24,q=Math.floor(n/d),r=n%d
 const draws=n>=100?[.4,.32,(q%10-.5)/4]:[13.5/39,(q-1.5)/8,r?.1:.7,(r-.5)/23]
 Math.random=()=>draws.shift()??old()
 const g=n>=100?gen.genLevel6_1():r?gen.genLevel8_3():gen.genLevel8_2()
 if(g.dividend!==n||g.divisor!==d)throw Error(JSON.stringify(g))
 return [n,d,g.level,g.quotient,g.remainder,n>=100?null:gen.estimateTrialQuotient(n,d)]
 })}finally{Math.random=old}
 })
 assert.deepEqual(rows,[[606,3,'6-1',202,0,null],[609,3,'6-1',203,0,null],[612,3,'6-1',204,0,null],[62,24,'8-3',2,14,3],[72,24,'8-2',3,0,3],[91,24,'8-3',3,19,4]])
 assert.deepEqual(errors,[])
 for(const [n,d] of rows)assert(shows.find(s=>s.id===(n>=100?'midzero':'trydigit')).examples.some(([a,b])=>a===n&&b===d))
 console.log(rows)
 for(const name of ['pen','eraser']){
  const svg=pen.split(name+".innerHTML = '")[1].split("';")[0]
  assert(fs.readFileSync('quotient-scenes.js','utf8').includes(svg))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
