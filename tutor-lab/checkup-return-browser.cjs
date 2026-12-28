const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
const key='sansu-step:checkup:1'
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 const origin='http://127.0.0.1:'+server.address().port, base=origin+'/shogakusansu-trial/'
 const engine=await import('../docs/checkup/engine.mjs')
 const batch=await import('../docs/checkup/batches.mjs')
 const read=file=>require('../docs/checkup/'+file)
 const bank=batch.withPublishedBank(read('bank.json'),batch.grade3BatchFiles.map(read),batch.upperBatchFiles.map(read))
 const f=bank.families.find(f=>f.target==='m-correspondence')
 assert(f)
 const subset={...bank,families:[f]}
 let s=engine.create()
 s=engine.transition(subset,s,'start',{grade:f.grade,revision:s.revision})
 for(let i=0;i<12&&s.step==='question';i++){
  const q=engine.current(subset,s)
  const value=q.predictions?.H1??q.choices?.find(c=>c!==q.answer)
  s=engine.transition(subset,s,'answer',{value,revision:s.revision})
 }
 assert.equal(engine.surveyProgress(bank,s).suggestedPractice.code,'MATCH')
 const original=s
 async function fixture(){
  const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'})
  ctx.setDefaultTimeout(12000)
  await ctx.route('https://**',r=>r.abort())
  const p=await ctx.newPage()
  await p.goto(base+'checkup/')
  await p.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[key,original])
  return {ctx,p}
 }
 async function watch(p){
  await p.locator('#filmCaption').waitFor()
  const next=p.locator('#filmNext')
  for(let i=0;i<40&&!await next.isDisabled();i++)await next.tap()
  return p.getByText('手を うごかす 練習',{exact:true})
 }
 const result=p=>p.getByRole('link',{name:'総チェックの 結果に もどる',exact:true})
 const story=p=>p.getByRole('link',{name:'おはなしに もどる',exact:true})
 const state=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
 try{
  for(const [id,view,from] of [['match','main',true],['count','main',true],['compare','main',true],['compare','other',true],['bundle','main',true],['ten','main',true],['match','main',false],['compare','other',false]]){
   const {ctx,p}=await fixture()
   if(id==='match'&&from){
    await p.reload()
    await p.locator('a[href$="?from=checkup#watch/match"]').tap()
   }else await p.goto(base+'tutor-lab/'+(from?'?from=checkup':'')+'#watch/'+id+(view==='other'?'/other':''))
   const practice=await watch(p)
   const title=await p.locator('#movie h1').innerText()
   await practice.tap()
   await story(p).waitFor()
   if(id==='match'&&from){
    const tap=id=>p.locator('#group-'+id).tap()
    const fruits=p.locator('[data-group^="left-"]')
    for(let round=0;round<3;round++){
     if(round===1){
      const demo=p.locator('#group-show-mark')
      await demo.tap()
      await demo.tap()
      await tap('begin-mark')
     }
     const count=await fruits.count()
     assert(count>0)
     for(let i=0;i<count;i++){
      await tap('left-'+i)
      if(round===0)await tap('right-'+i)
     }
     await tap('check')
     await tap('next')
    }
    await p.getByText('この れんしゅうは おわったよ。',{exact:true}).waitFor()
    assert.deepEqual(await state(p),original)
   }
   await story(p).tap()
   await p.locator('#filmCaption').waitFor()
   const u=new URL(p.url())
   assert.deepEqual([...u.searchParams].sort(),[['return','practice'],['view',view],...(from?[['from','checkup']]:[])].sort())
   assert.equal(await p.locator('#movie h1').innerText(),title)
   assert.equal(await result(p).count(),Number(from))
   if(from){
    await result(p).tap()
    await p.locator('.observation').first().waitFor()
    assert.deepEqual((await state(p)).answers,original.answers)
    assert.deepEqual((await state(p)).seen,original.seen)
    if(id==='match'){
     const practiceButton=p.getByRole('button',{name:'この内容を練習する',exact:true})
     await practiceButton.tap()
     await p.getByRole('button',{name:'元の内容を別の問題で確かめる',exact:true}).tap()
     await p.locator('form').waitFor()
     const next=await state(p)
     assert(!original.seen.includes(next.active))
     assert.deepEqual(next.answers,original.answers)
    }
   }
   console.log('PASS native',id,view,from)
   await ctx.close()
  }
  {
   const {ctx,p}=await fixture()
   await p.goto(origin+'/sansu-hitotsuzutsu/?lecture=match&from=elsewhere&view=custom&learner=synthetic&score=99&next=https://example.invalid/#group/1')
   await story(p).tap()
   await p.locator('#filmCaption').waitFor()
   assert.equal(p.url(),base+'tutor-lab/?return=practice#watch/match')
   assert.equal(await result(p).count(),0)
   await ctx.close()
   console.log('PASS unrecognized markers are discarded')
  }
  for(const [id,from] of [['carry',true],['division',true],['fraction',true],['carry',false]]){
   const {ctx,p}=await fixture()
   await p.goto(base+'tutor-lab/'+(from?'?from=checkup':'')+'#watch/'+id+(id==='fraction'?'/other':''))
   const practice=await watch(p)
   const title=await p.locator('#movie h1').innerText()
   await practice.tap()
   await p.locator('#lesson-pause').tap()
   await p.locator('[data-act=practice]').waitFor()

   await p.reload()
   await p.locator('[data-act=resume]').tap()
   assert.equal(await result(p).count(),Number(from))
   await p.locator('[data-act=practice]').tap()
   await p.locator('#lesson-pause').tap()
   await story(p).tap()
   await p.locator('#filmCaption').waitFor()
   assert.equal(await p.locator('#movie h1').innerText(),title)
   assert.equal(await result(p).count(),Number(from))
   if(from){
    await result(p).tap()
    await p.locator('.observation').first().waitFor()
   }
   assert.deepEqual(await state(p),original)
   console.log('PASS special',id,from)
   await ctx.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
