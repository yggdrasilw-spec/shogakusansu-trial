// Real browser, throwaway profiles, local preview only. No external requests.
import {previewServer} from './serve-checkup.mjs';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from './checkup/batches.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('./checkup/'+f,import.meta.url)));
const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const server=previewServer(undefined,fileURLToPath(new URL('../docs/',import.meta.url)));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/trial-preview/checkup/';
const browser=await chromium.launch({channel:'chrome'});
const shots=process.env.CHECKUP_SCREEN_DIR;
if(shots)fs.mkdirSync(shots,{recursive:true});
async function check(f,key,mode='match'){
  const code=f.code, width=key==='H1'?320:390;
  const p=await browser.newPage({viewport:{width,height:760},hasTouch:true,locale:'ja-JP'});
  await p.route('**/*',r=>r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort());
  p.setDefaultTimeout(6500);
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const button=name=>p.getByRole('button',{name,exact:true}).tap();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
  const shot=async id=>{
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),code+' '+id);
    if(shots)await p.screenshot({path:path.join(shots,[code,key,mode,id].join('-')+'.png'),fullPage:true});
  };
  const [a,b,c,d,next]=f.items,q=key==='H1'?b:c;
  async function answer(item,value,reason){
    await p.locator('form').waitFor();
    assert.equal((await state()).active,item.id);
    if(item.solids||item.box||item.diagonals)assert.equal(await p.locator('svg[role=img]').count(),1);
    await shot(item.role);
    if(reason==='unsure')await button('難しくて選べない（保留）');
    else{
      await p.locator('input[type=radio][value="'+value+'"]').check();
      if(reason)await p.selectOption('#answer-mode',reason);
      await button('回答を記録');
    }
    await p.locator('.feedback-next').waitFor();
    if(item===a)assert.ok((await p.locator('main').innerText()).includes(q.purpose));
    if(item===q)assert.match(await p.locator('main').innerText(),/一部分だけ/);
    await p.locator('.feedback-next').tap();
    await p.locator('.feedback-next').waitFor({state:'hidden'});
  }
  try{
    await p.goto(url);await p.locator('.scope-foundations summary').tap();
    await p.selectOption('#foundation-topic',code);await button('この内容を始める');
    await answer(a,a.predictions[key]);
    await answer(q,mode==='match'?q.predictions[key]:q.answer,['support','unsure'].includes(mode)?mode:null);
    if(['match','counter'].includes(mode))await answer(d,d.predictions[key]);
    await p.locator('.observation').first().waitFor();
    const text=await p.locator('.observation').first().innerText();
    assert.equal(text.includes(f.hypotheses[key==='H1'?0:1]),mode==='match',text);
    assert.ok(text.includes('一部分だけ'),text);
    if(mode==='support')assert.match(text,/手がかりを使った正答/);
    if(mode==='unsure')assert.match(text,/保留/);
    if(mode==='counter')assert.match(text,/自力：2問中 0問正答/);
    await shot('summary');
    await button('練習を選ぶ');await p.locator('.actions a').first().waitFor();
    const links=await p.locator('.actions a').evaluateAll(aa=>aa.map(a=>a.href));
    const stage=f.review.stages?.[mode==='match'?key==='H1'?0:1:-1]||f.review.stage||f.stage;
    const target=new URL(links[0]);
    assert.equal(target.searchParams.get('topic'),f.review.topic||f.topic);
    if(!f.review.local)assert.equal(target.hash,'#'+stage);
    if(f.review.lesson)assert.ok(links[1].endsWith('#watch/'+f.review.lesson[0]));
    await shot('practice');
    await button('元の内容を別の問題で確かめる');
    await p.locator('form').waitFor();assert.equal((await state()).active,next.id);
    assert.deepEqual(errors,[]);
    console.log('OK',code,key,mode,target.hash||target.search);
  }finally{await p.close();}
}
try{
  const families=bank.families.filter(f=>f.review).reverse();
  assert.equal(families.length,12);
  for(const f of families)await Promise.all(['H1','H2'].map(k=>check(f,k)));
  for(const mode of ['counter','support','unsure'])await check(families.find(f=>f.code==='G4B4REFLECT'),'H1',mode);
}finally{await browser.close();server.close();}
