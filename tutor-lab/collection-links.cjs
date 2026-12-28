// Return paths with prerequisite explanations in clean profiles.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
  for(const g of require('./lecture-data.js').filter(x=>['together','packs','times','pour','litre','mean','milli','tenths','parts','point','farther','join','redivide','ribbon','boundary','unbundle','quotient'].includes(x.id))){
   const p=await browser.newPage({viewport:{width:390,height:800},hasTouch:true,reducedMotion:'reduce'})
   p.setDefaultTimeout(15000)
   await p.route('https://**',r=>r.abort())
   await p.goto(base+'tutor-lab/#watch/'+g.id)
   await p.locator('[data-movie=voice]').tap()
   await p.locator('[data-movie=next]').tap()
   const part=await p.locator('#filmCaption').innerText()
   if(['pour','parts'].includes(g.id))await p.reload()
   else{
   await p.locator('#movie a[href*="/for-"]').tap()
   await p.locator('#movie a[href*="/resume"]').waitFor()
   await p.reload()
   await p.locator('#movie a[href*="/resume"]').tap()
   }
   await p.waitForFunction(t=>document.getElementById('filmCaption')?.textContent===t,part)
   for(let i=0;i<8&&!await p.locator('#follow').isVisible();i++)await p.locator('#filmNext').press('Enter')
   await p.locator('#follow a[href*="topic="]').tap()
   await p.waitForFunction(()=>!!document.querySelector('#topic')?.value)
   assert.equal(await p.locator('#topic').inputValue(),g.topic)
   console.log('PASS resume, Step topic',g.id,g.topic)
   await p.close()
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
