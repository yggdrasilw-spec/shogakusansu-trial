const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({channel:'chrome'})
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
 try{
 for(const [code,id,topic] of [['G4B4FORM','g4-buy-now','tb-x4-formula'],['G4B4MODEL','g4-every-box','tb-x-all-model']]){
  const pay=code==='G4B4FORM'
  const context=await browser.newContext({hasTouch:true,viewport:{width:320,height:640}})
  await context.route('https://**',r=>r.abort())
  const p=await context.newPage(),btn=name=>p.getByRole('button',{name,exact:true})
  p.setDefaultTimeout(25000)
  await p.goto(base)
  await p.locator('a[href="./checkup/"]').first().tap()
  await p.locator('.scope-foundations summary').tap()
  await p.selectOption('#foundation-topic',code)
  await btn('この内容を始める').tap()
  await btn('手がかりを見る').tap()
  const advance=p.locator('.feedback-next')
  if(await advance.isVisible())await advance.tap()
  const status=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')))
  await p.locator('a[href$="#'+id+'/1"]').waitFor()
  const before=await status()
  assert.equal(before.answers.at(-1).result,'held')
  const link=p.locator('a[href$="#'+id+'/1"]')
  assert.equal(new URL(await link.getAttribute('href')).searchParams.get('topic'),topic)
  const [t]=await Promise.all([context.waitForEvent('page'),link.tap()])
  await t.waitForLoadState('domcontentloaded').catch(()=>{})
  const target=new URL(await link.getAttribute('href'))
  assert.equal(target.pathname,'/sansu-hitotsuzutsu/')
  if(target.protocol==='https:')await t.goto(new URL(base).origin+target.pathname+target.search+target.hash)
  t.setDefaultTimeout(20000)
  const on=a=>t.locator('[data-action="'+a+'"]')
  const tap=a=>on(a).tap()
  const read=()=>t.evaluate(k=>JSON.parse(LessonRuns.storage.getItem('sansu-hitotsuzutsu-foundation-operations-v1'))?.[k],id)
  const shot=async tag=>{
   assert(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+id+tag)
   if(process.env.DIRECT69)await t.locator('.lesson-panel').screenshot({path:path.join(process.env.DIRECT69,id+tag+'.png')})
  }
  await on('intro').waitFor()
  assert.equal((await read())?.results.length||0,0)
  await tap('intro');await shot('-demo');await tap('intro');await tap('intro')
  const cases=pay?[[[0,1,2],24],[[2,3,4,5],48],[[0,1],24],[[2,3,4],90],[[0,1,2,3,4],75]]:
   [[3,'different'],[3,'same'],[3,'different'],[4,'different'],[4,'same']]
  for(const [i,[v,a]] of cases.entries()){
   if(i===1){await tap('hint');await tap('hint');await t.reload();await on('hint').waitFor();assert((await read()).draft.curriculum.assisted)}
   if(i===3)await t.setViewportSize({width:1280,height:720})
   if(pay){
    for(const j of v)await on('dcprice-'+j).press('Enter')
    await t.locator('[data-answer="amount"]').fill(String(a))
    if(i===2)await tap('dcprice-2')
   }else{
    for(let j=0;j<v;j++)await tap('dcopen-'+j)
    await on('dcjudge-'+(i===2?'same':a)).press('Space')
   }
   if(i===2){
    await tap('check')
    assert.equal((await read()).results.length,2)
    assert.match(await t.locator('#fo-status').innerText(),pay?/手もち/:/2箱目/)
    await shot('-retry')
    await t.reload()
    await tap(pay?'dcprice-2':'dcjudge-different')
   }
   if(i===0)await shot('-task')
   await tap('check')
   assert.equal((await read()).results.length,i+1,await t.locator('#fo-status').innerText())
   await tap('next')
  }
  assert.deepEqual((await read()).results.map(r=>r.observation),['practice','supported','retry','first-independent','first-independent'])
  await on('dcrepeat').press('Enter')
  assert.equal((await read()).originalResults.length,5)
  await t.close()
  await p.reload();await link.waitFor()
  assert.deepEqual((await status()).answers,before.answers)
  await btn('元の内容を別の問題で確かめる').tap()
  await p.locator('form').waitFor()
  assert.notEqual((await status()).active,before.answers.at(-1).item)
  console.log('PASS',code,id,'demo, 5 rows, reload, corrections, evidence, return')
  await context.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
