import {previewServer} from './serve-checkup.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
const srv=previewServer(undefined,fileURLToPath(new URL('../docs/',import.meta.url)));
const live=process.argv.includes('--live');
if(!live)await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base=live?'https://yggdrasilw-spec.github.io/shogakusansu-trial/checkup/':'http://127.0.0.1:'+srv.address().port+'/trial-preview/checkup/';
const b=await chromium.launch({channel:'chrome'});
const dir=process.env.CHECKUP_SCREEN_DIR;
if(dir)fs.mkdirSync(dir,{recursive:true});
async function open(code,width=320){
 const p=await b.newPage({viewport:{width,height:760},hasTouch:true,isMobile:true,locale:'ja-JP'});
 const errors=[];
 await p.route('**/*',r=>r.request().url().startsWith(new URL('../',base).href)?r.continue():r.abort());
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async id=>{if(dir)await p.screenshot({path:path.join(dir,code+'-'+id+'.png'),fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const next=async()=>{await p.locator('.feedback-next').tap();await p.locator('.feedback-next').waitFor({state:'hidden'});};
 await p.goto(base);await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');await p.locator('form').waitFor();
 return {p,errors,button,shot,state,next};
}
try{
for(const [code,first,branch,probe,repeat,stage,pair,retry] of [
 ['G6RUNIT','5/13',2,'0.625','2.5','ratio/3',['1.75','0.8'],['0.7','2.4']],
 ['G6RUNIT','2600',3,'4','400','weight/6',['1.75','0.8'],['0.7','2.4']],
 ['G6RSHARE','28',2,'30','72','ratio/7',['32','63'],['24','35']],
 ['G6RSHARE','50',3,'36','50','ratio/2',['32','63'],['24','35']]
]){
 const {p,button,next,state,shot,errors}=await open(code,branch===2?320:390);
 const value=p.locator('#value'),unit=p.locator('#answer-unit'),svg=p.locator('svg[role=img]');
 const weight=code==='G6RUNIT';
 const snap=id=>shot(branch+'-'+id);
 const answer=async(n,support=false)=>{
   if(n.includes('/')){
     await button('分数で入力する');
     const [a,d]=n.split('/');
     await p.locator('#numerator').fill(a);await p.locator('#denominator').fill(d);
     assert.equal(await unit.innerText(),'倍');
   }else await value.fill(n);
   if(support)await p.selectOption('#answer-mode','support');
   await button('回答を記録');await next();
 };
 const guide=async(stage,id)=>{
   await button('練習を選ぶ');await svg.waitFor();
   assert.equal(new URL(await p.locator('.actions a').first().getAttribute('href')).hash,'#'+stage);
   await snap(id);
   await button('元の内容を別の問題で確かめる');await value.waitFor();
   assert.equal(await svg.count(),0);
 };
 try{
   assert.equal(await unit.innerText(),weight?'倍':'個');assert.equal(await svg.count(),0);
   await snap('first');await value.fill('20'+await unit.innerText());await button('回答を記録');
   await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
   await value.fill('');await answer(first);await svg.waitFor();assert.equal((await state()).active,code+'-'+branch);
   assert.equal(await unit.innerText(),weight?(branch===2?'倍':'g'):'個');
   const desc=await svg.getAttribute('aria-label');
   assert.ok(desc.includes(weight?(branch===2?'800 g':'4 kg'):(branch===2?'45 個':'84 個')));
   await snap('probe');await answer(probe);await value.waitFor();
   assert.equal(await unit.innerText(),weight?'倍':'cm');assert.equal(await svg.count(),0);
   await answer(repeat);await p.locator('.observation').waitFor();await snap('summary');
   assert.match(await p.locator('.observation').innerText(),/同じ答えが続き/);
   await guide(stage,'guide');
   await answer(pair[0],branch===2);
   if(branch===3){
     await value.waitFor();assert.equal((await state()).active,code+'-6');
     await answer(pair[1],true);
   }
   await p.locator('.observation').waitFor();await snap('support');
   assert.doesNotMatch(await p.locator('.observation').innerText(),/後日復習/);
   await guide(weight?'ratio/3':branch===2?'ratio/7':'ratio/6','retry-guide');
   assert.equal((await state()).active,code+'-retry-1');
   await snap('retry');await answer(retry[0]);
   await value.waitFor();assert.equal((await state()).active,code+'-retry-2');
   assert.equal(await unit.innerText(),weight?'倍':'個');
   await value.fill(retry[1]);await button('休む');await p.getByRole('button',{name:'つづきから'}).waitFor();
   await p.reload();await button('つづきから');await value.waitFor();
   assert.equal(await value.inputValue(),retry[1]);assert.equal(await svg.count(),0);
   await button('回答を記録');await next();await p.locator('.observation').waitFor();await snap('pair');
   assert.match(await p.locator('.observation').innerText(),/後日復習/);
   assert.deepEqual(errors,[]);console.log('OK',code,stage,'input, figures, review, support, retry, reload and delayed date');
 }finally{await p.close();}
}
}finally{await b.close();if(!live)srv.close();}
