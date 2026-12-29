const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const root=process.env.LECTURE_PRACTICE_ROOT
const letters=require(path.resolve(root,'grade6-letters-data.js'))
const cases=require(path.resolve(root,'grade6-scale-cases-data.js'))
for(const {id,examples} of require('./lecture-data.js').slice(208,212)){
 for(const [a,b,c] of examples){
  if(id==='boxletter'||id==='insertcard')assert.equal(letters.valueAt({kind:'groups',k:a,b},c),a*c+b)
  if(id==='pairflags')assert.equal(cases.casesFor({type:b?'order':'set',cards:[...'0123'].slice(0,a)}).length,a*(a-1)/(b?1:2))
  if(id==='listcheck')assert.equal(cases.targets.caseAudit({type:a?'order':'set',cards:[...'012'],records:b.split(' ').map(s=>[...s])}),a?'missing':b.split(' ').length===3?'both':'duplicate')
 }
}
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 for(const g of require('./lecture-data.js').slice(208,212)){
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
  const [unit,idx]=g.route.split('/')
  const data=unit==='letter-expressions'?letters:cases
  const stage=data.units[unit].stages[+idx-1]
  const solve=async q=>{
   for(const key of q.phases){
    const answer=data.targets[key](q)
    if(key==='caseList'){
     for(const pair of answer){
      for(const card of pair)await button('case-card-'+q.cards.indexOf(card)).tap()
      await button('case-add').tap()
     }
    }else if(data.numeric.includes(key))await button('value').fill(String(answer))
    else await button('pick-'+answer).tap()
    await button('check').tap()
   }
   assert(await button('next').isVisible(),g.id+' '+await p.innerText('#app'))
  }
  const q=stage.rows[0]
  await solve(q)
  if(g.id==='listcheck'||g.id==='insertcard'){
   await button('next').tap()
   for(const row of stage.rows.slice(1)){
    await solve(row)
    await button('next').tap()
   }
   const summary=await p.innerText('.geo-lesson')
   assert.match(summary,/支援を使ってできた問題 1 問/)
   assert.match(summary,/初回に自分でできた問題 2 問/)
   console.log(g.id,'1 supported and 2 independent')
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
