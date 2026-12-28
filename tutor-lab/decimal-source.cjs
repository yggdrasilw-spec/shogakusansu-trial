const {chromium}=require('playwright'),cp=require('node:child_process'),assert=require('node:assert/strict')
const source=cp.execFileSync('git',['-C','../../sonohoka','show','91042e91d:10bai.html'],{encoding:'utf8'})
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:1050,height:750}})
 await p.route('**/*',r=>r.request().resourceType()==='document'?r.fulfill({contentType:'text/html; charset=utf-8',body:source}):/\/img\/(1|5|10|100)yen\.png$/.test(r.request().url())?r.fulfill({contentType:'image/png',body:cp.execFileSync('git',['-C','../../sonohoka','show','91042e91d:'+new URL(r.request().url()).pathname.slice(1)])}):r.abort())
 await p.goto('http://localhost/10bai.html')
 for(const [mode,x,y] of [['Mul',10,1],['Div',100,10]]){
  await p.locator('#mode'+mode+'Btn').click()
  for(const [j,value] of [x,y].entries()){
   await p.locator('#groupList select').nth(j).selectOption(String(value))
   const a=p.locator('#groupList input[type=number]').nth(j)
   await a.fill(String(j+1));await a.press('Tab')
  }
  await p.locator('#buildBtn').click()
  const total=await p.evaluate(()=>originalTotal())
  assert.equal(total,x+2*y)
  const count=await p.evaluate(()=>steps.length)
  for(let i=0;i<count;i++){
   await p.locator('#nextBtn').click()
   await p.waitForFunction(i=>!isStepRunning&&stepIndex>i,i)
   const msg=await p.locator('#status').innerText()
   if(i===0||/黄色い|④この中/.test(msg)||i===count-2){
    console.log(mode,i,msg.slice(0,35))
    await p.locator('#stage').screenshot({path:'../../sansu-tutor-scenes-preview/coins-'+mode+i+'.png'})
   }
  }
  assert((await p.locator('#equation').innerText()).includes(mode==='Mul'?'120':'12'))
 }
 await p.locator('#reprCardsBtn').click()
 for(const [mode,n,result] of [['Mul','0.34','3.4'],['Div','0.4','0.04']]){
  await p.locator('#mode'+mode+'Btn').click()
  await p.fill('#cardNumberInput',n)
  await p.press('#cardNumberInput','Enter')
  for(const type of ['Digits','Point']){
   await p.locator('#view'+type+'Btn').click()
   const count=await p.evaluate(()=>steps.length)
   for(let i=0;i<count;i++){
    await p.locator('#nextBtn').click()
    await p.waitForFunction(i=>!isStepRunning&&stepIndex>i,i)
   }
   const msg=await p.locator('#cardStage').innerText()
   console.log(mode,type,count,msg.replaceAll('\n',' ').slice(0,160))
   assert(msg.includes(result))
   await p.locator('#cardStage').screenshot({path:'../../sansu-tutor-scenes-preview/original18-'+mode+type+'.png'})
  }
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
