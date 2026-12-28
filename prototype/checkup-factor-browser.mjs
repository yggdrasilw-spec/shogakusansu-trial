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
for(const [code,first,branch,probe,repeat,stage,a,b2,again,transfer] of [
 ['G6FMULMEAN','75',2,'36','35.2',1,'18','56','30','36'],
 ['G6FMULMEAN','135',3,'100','220',2,'18','56','30','36'],
 ['G6DIVMEAN','15.75',2,'8','58.8',6,'42','25','25','24'],
 ['G6DIVMEAN','7',3,'9','6',5,'42','25','25','24']
]){
 const {p,button,next,state,shot,errors}=await open(code,branch===2?320:390);
 const value=p.locator('#value'),unit=p.locator('#answer-unit'),svg=p.locator('svg[role=img]');
 const snap=id=>shot(branch+'-'+id);
 const answer=async(n,support=false)=>{
   await value.fill(n);
   if(support)await p.selectOption('#answer-mode','support');
   await button('回答を記録');await next();
 };
 const practice=async()=>{
   await button('練習を選ぶ');await svg.waitFor();
   await button('元の内容を別の問題で確かめる');await value.waitFor();
   assert.equal(await svg.count(),0);
 };
 try{
   assert.equal(await unit.innerText(),'cm');assert.equal(await svg.count(),0);
   await snap('first');await value.fill(first+'cm');await button('回答を記録');
   await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
   await answer(first);await svg.waitFor();assert.equal((await state()).active,code+'-'+branch);
   await snap('bands');await answer(probe);await value.waitFor();
   assert.equal(await unit.innerText(),'mL');assert.equal(await svg.count(),0);
   await answer(repeat);await p.locator('.observation').waitFor();await snap('summary');
   assert.match(await p.locator('.observation').innerText(),/同じ答えが続き/);
   await button('練習を選ぶ');await svg.waitFor();
   const href=await p.locator('.actions a').first().getAttribute('href');
   assert.equal(new URL(href).hash,'#fraction-multiples/'+stage);
   await snap('guide');await button('元の内容を別の問題で確かめる');await value.waitFor();
   assert.equal(await svg.count(),0);
   await answer(a,branch===2);
   if(branch===3){
     await value.waitFor();assert.equal((await state()).active,code+'-6');
     await answer(b2,true);
   }
   await p.locator('.observation').waitFor();await snap('support');
   assert.doesNotMatch(await p.locator('.observation').innerText(),/後日復習/);
   await practice();assert.equal((await state()).active,code+'-retry-1');
   await snap('retry');await answer(again);
   await value.waitFor();assert.equal((await state()).active,code+'-retry-2');
   assert.equal(await unit.innerText(),'g');
   await value.fill(transfer);await button('休む');await p.getByRole('button',{name:'つづきから'}).waitFor();
   await p.reload();await button('つづきから');await value.waitFor();
   assert.equal(await value.inputValue(),transfer);assert.equal(await svg.count(),0);
   await button('回答を記録');await next();await p.locator('.observation').waitFor();await snap('pair');
   assert.match(await p.locator('.observation').innerText(),/後日復習/);
   assert.deepEqual(errors,[]);console.log('OK',code,branch,'diagram, link, support, two fresh checks and due date');
 }finally{await p.close();}
}
}finally{await b.close();if(!live)srv.close();}
