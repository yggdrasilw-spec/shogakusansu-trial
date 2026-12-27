const assert=require('node:assert/strict');
const path=require('node:path');
const {mkdirSync,readFileSync}=require('node:fs');
const {execFileSync}=require('node:child_process');
const pack=require('../docs/browser-pack.json');
const registry=require('../docs/sansu-db-links.js');
const assets=readFileSync(path.join(__dirname,'../WORKED-EXAMPLE-ASSETS.tsv'),'utf8').trimEnd().split(/\r?\n/).slice(1);
const expectedStages=new Map(assets.map(line=>{const row=line.split('\t');return [row[1],row[5]];}));
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const {previewServer}=await import('../prototype/serve-checkup.mjs');
 const server=previewServer(undefined,path.resolve(__dirname,'../docs'));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/trial-preview/';
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const before=await browser.newPage({viewport:{width:320,height:850}});
  await before.route(/\/(index\.html|relearning-ui\.js|relearning\.css)(\?|$)|\/trial-preview\//,async route=>{
   const relative=new URL(route.request().url()).pathname.replace('/trial-preview/','')||'index.html';
   if(!['index.html','relearning-ui.js','relearning.css'].includes(relative))return route.continue();
   const body=execFileSync('git',['show','51a41c6:docs/'+relative],{cwd:path.join(__dirname,'..')});
   return route.fulfill({body,contentType:relative.endsWith('.html')?'text/html; charset=utf-8':relative.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8'});
  });
  await before.goto(url+'?topic=as-add-transfer');
  await before.waitForFunction(()=>document.querySelector('#topic')?.value==='as-add-transfer');
  await before.locator('#start-selected').click();
  await before.locator('#question').filter({hasText:/\S/}).waitFor();
  assert.equal(await before.locator('#practice-first-example').count(),0);
  assert(await before.locator('#hint').isVisible());
  console.log('51a41c6: problem and hint only, no separate example on entry');
  await before.close();
  const screenshotDir=process.env.FIRST_PRACTICE_SCREENSHOTS;
 if(screenshotDir)mkdirSync(screenshotDir,{recursive:true});
 const screenshotTopics=new Set(('s1-count-visual,tb-o2-mul-exchange,b-group,s4-angle,s5-average,s6-frac-mul,s6-circle,tb-d6-dotplot').split(','));
 const selected=process.env.FIRST_PRACTICE_TOPICS?.split(',').map((id,i)=>[id,[320,390,1024][i%3]]);
  for(const [topic,width] of selected||[['as-add-transfer',320],['s1-tens',1024],['s1-count-visual',390],['tb-n1-equal-share',390],['a-complement',320],['as-sub-transfer',390],['s1-match-visual',390],['s1-compare-visual',1024]]){
   const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<400});
   const issues=[];page.on('pageerror',error=>issues.push(error.message));
   await page.goto(url+'?topic='+topic);
   await page.locator('#topic').waitFor();
   await page.waitForFunction(id=>document.querySelector('#topic')?.value===id,topic);
   await page.locator('#start-selected').click();
   await page.locator('#question').filter({hasText:/\S/}).waitFor();
   const problem=await page.locator('#question').textContent();
   const demo=page.getByRole('button',{name:'別の数で やり方を見る'});
   await demo.click();
   const dialog=page.getByRole('dialog',{name:'別の数で やってみよう'});
   await dialog.waitFor();
   await dialog.getByText('見本 1（全3手）',{exact:true}).waitFor();
   if(topic==='tb-me1-clock')assert(await dialog.locator('svg').count()>0);
   const first=await dialog.locator('.practice-model-figure').textContent();
   assert.notEqual(first.trim(),problem.trim(),topic+' repeats the practice prompt');
   const link=dialog.getByRole('link',{name:'操作する教材を開く（別タブ）'});
   const expected=expectedStages.get(topic);
   assert.ok(expected,topic+' is documented');
   assert.equal(await link.count(),expected==='—'?0:1,topic+' stage visibility');
   if(expected!=='—'){
    const url=new URL(await link.getAttribute('href'));
    const stage=url.hash.slice(1);
    assert.equal(stage,expected);
    assert.ok(registry.steps.some(([id,,...topics])=>id===stage&&topics.includes(topic)),topic+' links to '+stage);
    assert.equal(url.searchParams.get('topic'),topic);
    assert.equal(url.searchParams.get('via'),'worked-example');
   }
   const next=dialog.getByRole('button',{name:'つぎの動き'});
   await next.press('Enter');
   await dialog.getByText('見本 2（全3手）',{exact:true}).waitFor();
   if(screenshotDir&&screenshotTopics.has(topic))await dialog.screenshot({path:path.join(screenshotDir,topic+'.png')});
   await next.click();
   await dialog.getByText('見本 3（全3手）',{exact:true}).waitFor();
   assert.notEqual(await dialog.locator('.practice-model-figure').textContent(),first);
   await page.locator('#back-question').click();
   assert.equal((await page.locator('#question').textContent()),problem);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   let state=await page.evaluate(()=>learningTransport.state());
   assert.equal(state.pending.hint_used,true);
   assert.equal(state.pending.answer_exposed,false);
   await page.reload();
   await page.locator('#practice-first-example p').waitFor();
   const pool=require('../docs/'+pack.topics[topic].pool.url);
   const firstId=state.pending.item_id;
   async function submit(item){
    const row=pool.rows.find(row=>row.prompt===item.prompt);
    const answer=row.answer;
    if(await page.locator('#choice-answers').isVisible())await page.locator('#choice-answers button[data-value="'+answer+'"]').click();
   else if(typeof answer==='object'){
    const denominator=row.required_denominator||answer.d;
    await page.locator('#n').fill(String(answer.n*denominator/answer.d));
    await page.locator('#d').fill(String(denominator));
   }else await page.locator('#value').fill(String(answer));
   await page.locator('#check-answer').click();
   await page.locator('#result-screen').waitFor();
   }
   await submit(state.pending.item);
   let summary=(await page.evaluate(()=>learningTransport.state())).session_summary.find(row=>row.topic===topic);
   assert.equal(summary.supported,1);
   assert.equal(summary.independent_correct,0);
   await page.locator('#next-question').click();
   await page.waitForFunction(()=>!document.querySelector('#attempt').hidden);
   state=await page.evaluate(()=>learningTransport.state());
   assert.notEqual(state.pending.item_id,firstId);
   assert.equal(state.pending.hint_used,false);
   assert.equal(await page.locator('#practice-first-example').isVisible(),false);
   await submit(state.pending.item);
   summary=(await page.evaluate(()=>learningTransport.state())).session_summary.find(row=>row.topic===topic);
   assert.equal(summary.supported,1);
   assert.equal(summary.independent_correct,1);
   assert.deepEqual(issues,[]);
   console.log(topic,width,'model → supported → fresh item');
   await page.close();
  }
 }finally{await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
