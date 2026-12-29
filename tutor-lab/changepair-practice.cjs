const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const {stages}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-four-change.js'))
const {dimensions}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'grade-four-change.js'))
for(const {id,examples} of require('./lecture-data.js').slice(199,204)){
 for(const [a,b] of examples){
  if(id==='rectpair')assert.equal(dimensions('rect',a,6,1),6-a)
  if(id==='sidemove')assert.equal(dimensions('rect',3,3+a,1),a)
  if(id==='outerjoin')assert.equal(dimensions('strip',a+1,0,1)-dimensions('strip',a,0,1),2)
  if(id==='stairgain')for(let i=0;i<=2;i++)assert.equal(dimensions('stairs',a+i,0,b),4*b*(a+i))
  if(id==='striprule')for(let j=1;j<=3;j++)assert.equal(dimensions('strip',j,0,b),2*b*j+2*b)
 }
}
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({hasTouch:true,viewport:{width:390,height:640}})
 p.setDefaultTimeout(85000)
 await p.route('https://**',r=>r.abort())
 for(const g of require('./lecture-data.js').slice(199,204)){
  await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  await p.tap('[data-movie=variant]')
  for(let i=0;i<4;i++)await p.tap('#filmNext')
  const caption=await p.innerText('#filmCaption')
  await p.locator('#follow a').first().tap()
  const button=name=>p.locator('#g4next-'+name)
  await button('trace').waitFor()
  assert.match(await p.innerText('#app'),/同じ 行/)
  assert.doesNotMatch(await p.innerText('#app'),/同じ 列/)
  for(let i=0;i<10&&await button('trace').isVisible();i++)await button('trace').tap()
  await button('next').tap()
  const stage=stages[+g.route.split('/')[1]-1]
  const q=stage.build(1)
  for(const s of q.steps){
   if(s.kind==='change-cell'){
    const row=p.locator('table.g4track-table tr.active-row')
    assert.match(await p.innerText('#app'),/行の 右の □/)
    assert.equal((await row.locator('td').nth(1).textContent()).trim(),'□')
    if(process.env.PAIR50_SHOTS)await p.screenshot({path:process.env.PAIR50_SHOTS+'/'+g.id+'-row50.png',fullPage:true})
   }
   if(s.options)await button('option-'+s.answer).tap()
   else if(s.range){
    await button('range').press('Home')
    for(let i=s.range.min;i<s.answer;i+=(s.range.step||1))await button('range').press('ArrowRight')
   }else await button('value').fill(String(s.answer))
   await button('check').tap()
  }
  assert(await button('next').isVisible(),g.id+' '+await p.innerText('#app'))
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.equal(await p.innerText('#filmCaption'),caption)
  await p.reload()
  await p.waitForSelector('#follow')
  assert.equal(await p.innerText('#filmCaption'),caption)
  console.log(g.id,'alternate, guided model, correct new item, restored alternate',q.steps.map(s=>s.kind))
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
