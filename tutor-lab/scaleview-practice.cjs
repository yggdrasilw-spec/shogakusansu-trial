const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const {units,targets,transformed,scaledPoint}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade6-scale-cases-data.js'))
for(const {id,examples} of require('./lecture-data.js').slice(204,208)){
 for(const [a,b,c] of examples){
  if(id==='gridzoom')assert.deepEqual(scaledPoint({dest:[1,2],origin:[3,2],k:c},[3+a,2+b]),[1+c*a,2+c*b])
  if(id==='edgezoom'){
   const [p,q]=transformed({points:[[0,0],[a,0],[0,a*12/19]],k:b/a,turn:c})
   assert.equal(Math.hypot(p[0]-q[0],p[1]-q[1]),b)
  }
  if(id==='mapwalk')assert.equal(targets.mapLength({length:a,den:b,unit:'m'}),a*b/100)
  if(id==='mapback')assert.equal(targets.mapReverse({length:c,den:b*100/a,unit:'m'}),c*a/b)
 }
}
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 for(const g of require('./lecture-data.js').slice(204,208)){
 const p=await b.newPage({hasTouch:true,viewport:{width:390,height:640}})
 p.setDefaultTimeout(85000)
 await p.route('https://**',r=>r.abort())
  await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  await p.tap('[data-movie=variant]')
  for(let i=0;i<4;i++)await p.tap('#filmNext')
  const caption=await p.innerText('#filmCaption')
  await p.locator('#follow a').first().tap()
  const button=name=>p.locator('#g6-'+name)
  await button('check').waitFor()
  const demo=p.locator('.geo-lesson .g6-worked-example').first()
  await demo.locator(':scope > summary').tap()
  await demo.locator(':scope > summary').tap()
  const stage=units['scale-drawings'].stages[+g.route.split('/')[1]-1]
  const q=stage.rows[0]
  for(const [j,key] of q.phases.entries()){
   const answer=targets[key](q,j)
   if(key==='point')await button('cell-'+answer.replace(',','-')).tap()
   else await button('value').fill(String(answer))
   await button('check').tap()
  }
  assert(await button('next').isVisible(),g.id+' '+await p.innerText('#app'))
  if(g.id==='mapback'){
   await button('next').tap()
   for(const row of stage.rows.slice(1)){
    const key=row.phases[0]
    await button('value').fill(String(targets[key](row)))
    await button('check').tap()
    await button('next').tap()
   }
   const summary=await p.innerText('.geo-lesson')
   assert.match(summary,/支援を使ってできた問題 1 問/)
   assert.match(summary,/初回に自分でできた問題 2 問/)
   console.log('mapLength twice, mapReverse, 1 supported and 2 independent')
  }
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.equal(await p.innerText('#filmCaption'),caption)
  await p.reload()
  await p.waitForSelector('#follow')
  assert.equal(await p.innerText('#filmCaption'),caption)
  console.log(g.id,'alternate, guided model, correct new item, restored alternate',q.phases)
  await p.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
