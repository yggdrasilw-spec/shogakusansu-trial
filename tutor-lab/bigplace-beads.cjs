const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const data=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'soroban-data.js'))
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').filter(g=>['beamfive','beamdecimal'].includes(g.id))
for(const {examples} of shows)for(const digits of examples){
 const rods=digits.slice().reverse()
 assert.deepEqual(data.board(data.valueOf(rods),rods.length),rods)
 for(const d of rods){
  const upper=d>=5?data.move(0,5):0
  assert.equal(d%5?data.move(upper,d%5):upper,d)
 }
}
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({hasTouch:true,viewport:{width:390,height:640}})
  p.setDefaultTimeout(60000)
  await p.route('https://**',r=>r.abort())
  for(const g of shows){
   await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/#watch/'+g.id)
   await p.waitForSelector('#filmBoard')
   for(let i=0;i<4;i++)await p.tap('#filmNext')
   await p.locator('#follow a').first().tap()
   await p.waitForSelector('#sb-check')
   const bead=s=>p.tap('#sb-bead-'+s)
   const read=()=>p.locator('.sb-rod').evaluateAll(els=>els.map(e=>[...e.querySelectorAll('[aria-pressed=true]')].reduce((v,btn)=>v+Number(btn.textContent),0)).join(''))
   if(g.id==='beamfive'){
    assert.equal(await read(),'1')
    await bead('0-4')
    assert.equal(await read(),'4')
   }else{
    assert.equal(await read(),'023')
    await bead('1-5');await bead('1-1')
    assert.equal(await read(),'053')
    await p.tap('#sb-check')
    await p.reload()
    await p.waitForSelector('#sb-check')
    assert.equal(await read(),'053')
    await bead('0-5');await bead('0-3')
    assert.equal(await read(),'057')
   }
   await p.tap('#sb-check')
   await p.waitForSelector('#sb-next')
   assert.match(await p.innerText('#sb-help'),/正解/)
   console.log(g.id,await read(),'correct')
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
   await p.locator('#close-film').tap()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
