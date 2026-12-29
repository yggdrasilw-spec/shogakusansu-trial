const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
 for(const [code,id] of Object.entries({"G5B3CYCLE":"votesteps","G5B3PROBLEM":"canask","G5B3PLAN":"fairtime","G5B3ANALYZE":"chooseview"})){
  const ctx=await b.newContext({viewport:{width:320,height:740},hasTouch:true})
  await ctx.route('https://**',r=>r.abort())
  const p=await ctx.newPage()
  ctx.setDefaultTimeout(55000)
  const btn=name=>p.getByRole('button',{name,exact:true})
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')))
  await p.goto(base)
  await p.locator('a[href="./checkup/"]').first().tap()
  {
   await p.locator('.scope-foundations summary').tap()
   await p.selectOption('#foundation-topic',code)
   await btn('この内容を始める').tap()
  }
  await p.locator('form').waitFor()
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0)
  await btn('手がかりを見る').tap()
  const advance=p.locator('.feedback-next')
  if(await advance.isVisible())await advance.tap()
  const story=p.locator('a[href$="#watch/'+id+'"]')
  await story.waitFor()


  const route={"G5B3CYCLE":"stat-study-steps/1","G5B3PROBLEM":"stat-questions/1","G5B3PLAN":"fair-study-plan/1","G5B3ANALYZE":"stat-record-analysis/1"}[code]
  assert.equal(await p.locator('a[href$="#'+route+'"]').count(),1)
  assert.equal(await p.locator('a[href$="#part-graphs/7"],a[href$="#concept-bridges/3"]').count(),0)
  const before=await state()
  assert.equal(before.answers.at(-1).reason,'hint')
  assert.equal(before.answers.at(-1).result,'held')
  const [tab]=await Promise.all([ctx.waitForEvent('page'),story.tap()])
  await tab.waitForSelector('#filmCaption')
  assert.equal(tab.url(),base+'tutor-lab/?from=checkup#watch/'+id)
  await tab.locator('#filmNext').press('Enter')
  await tab.close()
  await p.reload()
  await story.waitFor()
  assert.deepEqual((await state()).answers,before.answers)
  await btn('元の内容を別の問題で確かめる').tap()
  await p.locator('form').waitFor()
  assert.notEqual((await state()).active,before.answers.at(-1).item)
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0)
  console.log('PASS',code,id,'hold, lesson, reload, fresh item')
  await ctx.close()
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
