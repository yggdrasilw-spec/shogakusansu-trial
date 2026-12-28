// Run the pinned teaching apps locally. No learner profile or network requests.
const {chromium}=require('playwright'),cp=require('node:child_process'),fs=require('fs'),assert=require('node:assert/strict')
const read=f=>cp.execFileSync('git',['-C','../../suji-ninshiki','show','8d1f63b:'+f],{encoding:'utf8',maxBuffer:1e7})
const out='../../sansu-tutor-scenes-preview/'
fs.mkdirSync(out,{recursive:true})
const rows=[[[146,154],[146,153],[146,155]],[[302,117],[300,117],[1000,117]],[[12,12],[12,22],[12,32],[23,12],[23,13],[23,14]]]
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1100,height:760}})
 p.on('pageerror',e=>console.log('error',e.message.slice(0,100)))
 let doc
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({contentType:'text/html; charset=utf-8',body:doc}):/\/js\/[a-z-]+\.js$/.test(r.request().url())?r.fulfill({contentType:'text/javascript',body:read(new URL(r.request().url()).pathname.slice(1))}):r.abort())
 for(const [i,name] of ['tashizan_hissan','hikizan_hissan','kakezan'].entries()){
  doc=read(name+'.html')
  await p.goto('http://localhost/'+name)
  for(const [a,d] of rows[i]){
   const r=await p.evaluate(([a,d,i])=>{
    if(i!==2){
     setProblem(a,d)
     const frames=buildSteps()
     const k=frames.findIndex((s,j)=>j>2&&/くり|繰|かり|借/.test(s.title))
     stepIdx=k<0?3:k
     updateUI(true)
     return [frames.map(s=>s.title.replace(/<[^>]+>/g,'')),Object.keys(frames[0])]
    }
    openPractice()
    document.querySelector('#customTopInput').value=a
    document.querySelector('#customBottomInput').value=d
    generateCustomProblem()
    for(const item of inputMap){
     if(item.bottomIndex===1)break
     setFieldValue(item.id,item.correct)
     advanceStep('practice')
    }
    updateHints()
    return [answerRows.map(v=>[v.digitsStr,v.startCol]),currentStep,document.querySelector('#hint').innerText]
   },[a,d,i])
   console.log(a,d,JSON.stringify(r).slice(0,i===2?110:320))
   if([154,300,1000,22,14].includes(i===1?a:d)){
    await p.waitForTimeout(350)
    await p.screenshot({path:out+'source17-'+a+'-'+d+'.png'})
   }
  }
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
