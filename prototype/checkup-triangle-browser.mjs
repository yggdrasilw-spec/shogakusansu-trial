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
const code='G5B4AREA';
async function session(width,route,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#value'),unit=p.locator('#answer-unit'),svg=p.locator('svg[role=img]');
 const snap=async(id,suffix='cm²')=>{
   if(suffix){
     await value.waitFor();assert.equal(await unit.innerText(),suffix);
     assert.match(await svg.getAttribute('aria-label'),/cm/);
   }
   await shot(route+'-'+id);
 };
 const submit=async(n,mode)=>{
   await value.fill(n);
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const guide=async(stage,id)=>{
   await button('練習を選ぶ');await svg.waitFor();
   assert.equal(new URL(await p.locator('.actions a').first().getAttribute('href')).hash,'#polygon-area/'+stage);
   await snap(id,null);
 };
 const startPair=async()=>{await button('元の内容を別の問題で確かめる');await value.waitFor();};
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 try{
   await act({p,value,button,next,state,snap,submit,guide,startPair,summary});
   assert.deepEqual(errors,[]);console.log('OK',route);
 }finally{await p.close();}
}
try{
for(const [route,a,probe,answer,repeat,stage] of [
  ['half','72',2,'54','144',4],['height','60',3,'13','120',1]
])await session(probe===2?320:390,route,async({p,value,button,next,state,snap,submit,guide,startPair,summary})=>{
  await snap('first');await value.fill('36cm²');await button('回答を記録');
  await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
  await submit(a);assert.equal((await state()).active,code+'-'+probe);
  await snap('probe',probe===2?'cm²':'cm');await submit(answer);await snap('repeat');await submit(repeat);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary',null);await guide(stage,'guide');
  await startPair();await snap('new');await submit('56');await snap('outside');await submit('48','support');
  assert.doesNotMatch(await summary(),/後日復習/);await guide(1,'outside-guide');
  await startPair();await snap('retry');await submit('33');await snap('retry-outside');
  await value.fill('52');await button('休む');await p.getByRole('button',{name:'つづきから'}).waitFor();
  await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'52');assert.equal((await state()).active,code+'-retry-2');
  await button('回答を記録');await next();
  assert.match(await summary(),/後日復習/);await snap('after',null);
});
await session(320,'counter',async({submit,guide,summary})=>{
  await submit('60');await submit('12');await submit('120');
  assert.doesNotMatch(await summary(),/同じ答えが続き/);await guide(5,'guide');
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(320,mode,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
