import {previewServer} from './serve-checkup.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
const srv=previewServer(undefined,fileURLToPath(new URL('../docs/',import.meta.url)));
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port+'/trial-preview/checkup/';
const b=await chromium.launch({channel:'chrome'});
const dir=process.env.CHECKUP_SCREEN_DIR;
if(dir)fs.mkdirSync(dir,{recursive:true});
async function open(code,width=320){
 const p=await b.newPage({viewport:{width,height:760},hasTouch:true,isMobile:true,locale:'ja-JP'});
 const errors=[];
 await p.route('**/*',r=>r.request().url().startsWith(new URL(base).origin+'/')?r.continue():r.abort());
 p.setDefaultTimeout(9500);p.on('pageerror',e=>errors.push(e.message));
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async id=>{if(dir)await p.screenshot({path:path.join(dir,code+'-'+id+'.png'),fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const next=async()=>{await p.locator('.feedback-next').tap();await p.locator('.feedback-next').waitFor({state:'hidden'});};
 await p.goto(base);await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');await p.locator('form').waitFor();
 return {p,errors,button,shot,state,next};
}
try{
const cases=[
 // first response, expected probe, a correct counterexample, repeat response, named practice
 ['G6CIRCLE','25.12',3,'153.86','37.68','circle-area/4','cm²'],
 ['G6CIRCLE','200.96',2,'28.26','452.16','circle-area/4','cm²'],
 ['G6PROP','39',2,'36','51','proportional-change/3','m'],
 ['G6PROP','144/7',3,'12','225/11','proportional-change/3','m'],
 ['G6SURVEY','2000',3,'27','3500','scale-drawings/7','m'],
 ['G6SURVEY','8',2,'240','5','scale-drawings/7','m'],
 ['G6RSCALE','32',2,'6','45','scale-drawings/7','cm'],
 ['G6RSCALE','23',3,'6','34','scale-drawings/7','cm']
];
for(const [code,first,probe,correct,repeat,stage,unit] of cases){
 const {p,errors,button,shot,state,next}=await open(code,probe===2?320:390);
 const value=p.locator('#value');
 const submit=async v=>{
   if(v.includes('/')){
     await button('分数で入力する');
     await p.locator('#numerator').fill(v.split('/')[0]);await p.locator('#denominator').fill(v.split('/')[1]);
   }else await value.fill(v);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
 };
 try{
   assert.equal(await p.locator('#answer-unit').innerText(),unit);
   assert.equal(await value.getAttribute('inputmode'),'decimal');
   if(code==='G6CIRCLE')assert.match(await p.locator('svg[role=img]').getAttribute('aria-label'),/直径は 8 cm/);
   if(['G6PROP','G6RSCALE'].includes(code))assert.equal(await p.locator('table td').last().innerText(),'？');
   await shot('first'+probe);
   await value.fill(first+unit);await button('回答を記録');await p.locator('#value:focus[aria-invalid=true]').waitFor();
   assert.match(await p.locator('#message').innerText(),/まだ採点していません/);
   assert.equal((await state()).answers.length,0);
   await shot('invalid'+probe);
   await submit(first);
   await shot('why'+probe);
   assert.doesNotMatch(await p.locator('.next-question-reason').innerText(),/次の問題で、続けて/);
   await next();await value.waitFor();
   assert.equal((await state()).active,code+'-'+probe);
   assert.equal(await p.locator('#answer-unit').innerText(),code==='G6SURVEY'&&probe===2?'cm':unit);
   await shot('probe'+probe);
   await submit(correct);await next();await value.waitFor();
   assert.equal((await state()).answers.at(-1).result,'correct');
   await submit(repeat);await next();
   const result=await p.locator('.observation').innerText();
   assert.match(result,/自力：2問中 0問正答/);assert.match(result,/途中の確認「.+」は自力で正答/);
   assert.doesNotMatch(result,/同じ答えが続き/);
   await shot('summary'+probe);
   await button('練習を選ぶ');const link=p.locator('.actions a').first();
   assert.equal(new URL(await link.getAttribute('href')).hash,'#'+stage);
   await shot('help'+probe);
   await button('元の内容を別の問題で確かめる');await value.waitFor();assert.equal((await state()).active,code+'-5');
   assert.deepEqual(errors,[]);console.log('OK',code,probe);
 }finally{await p.close();}
}
for(const mode of ['fraction','support','unsure','exact']){
 const {p,errors,button,shot,state,next}=await open('G6CIRCLE',mode==='exact'?1024:320);
 try{
   if(mode==='fraction'){
     await p.locator('#value').fill('50.24');await button('分数で入力する');
     await p.locator('#numerator').fill('5024');await p.locator('#denominator').fill('0');
     await button('回答を記録');await p.locator('#denominator:focus[aria-invalid=true]').waitFor();
     assert.equal((await state()).answers.length,0);await shot('zero');
     await p.locator('#denominator').fill('100');
     await button('整数・小数で入力する');assert.equal(await p.locator('#value').inputValue(),'50.24');
     await button('分数で入力する');await button('休む');await p.getByRole('button',{name:'つづきから'}).waitFor();
     await p.reload();await button('つづきから');
     assert.equal(await p.locator('#denominator').inputValue(),'100');await button('回答を記録');
   }else if(mode==='unsure')await button('難しくて答えられない（保留）');
   else{
     await p.locator('#value').fill('５０．２４');
     if(mode==='support')await p.selectOption('#answer-mode','support');await button('回答を記録');
   }
   await next();await p.locator('.observation').waitFor();
   assert.equal((await state()).answers.at(-1).result,mode==='support'?'supported_correct':mode==='unsure'?'held':'correct');
   const result=await p.locator('.observation').innerText();
   if(mode==='unsure')assert.match(result,/難しくて答えられない/);
   if(mode==='support')assert.match(result,/支援あり：1問中 1問正答/);
   if(mode==='exact')assert.match(result,/この正答だけでは/);
   await shot(mode);assert.deepEqual(errors,[]);console.log('OK',mode);
 }finally{await p.close();}
}
}finally{await b.close();srv.close();}
