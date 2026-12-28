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
const code='G4B2AREA';
async function session(width,route,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#value'),unit=p.locator('#answer-unit'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const box=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=box.width&&r.y>=0&&r.y+r.height<=box.height;});
   }),'label clipping');
 };
 const submit=async(n,mode,u='cm²')=>{
   await value.waitFor();assert.equal(await unit.innerText(),u);
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   await value.fill(n);
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const guide=async(stage,lesson,id)=>{
   await button('練習を選ぶ');await svg.waitFor();
   const links=p.locator('.actions a');
   assert.equal(new URL(await links.first().getAttribute('href')).hash,'#area-measure/'+stage);
   assert.equal(new URL(await links.nth(1).getAttribute('href'),p.url()).hash,'#watch/'+lesson);
   await snap(id);
   if(id==='guide'&&route!=='counter'){
     const [film]=await Promise.all([p.context().waitForEvent('page'),links.nth(1).tap()]);
     await film.locator('#filmCaption').waitFor({timeout:25000});
     assert.equal(new URL(film.url()).hash,'#watch/'+lesson);
     console.log('opened',lesson,await film.locator('#filmCaption').innerText());await film.close();
     assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 const startPair=async()=>{await button('元の内容を別の問題で確かめる');await value.waitFor();assert.equal(await svg.count(),0);};
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 try{await act({p,value,button,next,state,snap,submit,guide,startPair,summary,svg});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,probe,answer,repeat,stage,lesson] of [
  ['row','300',2,'100','700',3,'rectangle'],['copy','3',3,'1','7',1,'squareunit']
])await session(probe===3?320:390,route,async({p,value,button,next,state,snap,submit,guide,startPair,summary,svg})=>{
  await snap('first');
  for(const bad of ['30000cm²','3万','0.25']){
    await value.fill(bad);await button('回答を記録');
    await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+probe);
  assert.match(await svg.getAttribute('aria-label'),probe===2?/100 cm/:/1 m/);
  await snap('probe');await submit(answer,null,probe===3?'枚':'cm²');await snap('repeat');await submit(repeat);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary');await guide(stage,lesson,'guide');
  await startPair();await submit('120000');await snap('reverse');await submit('6','support','m²');
  assert.doesNotMatch(await summary(),/後日復習/);await guide(10,'squareunit','reverse-guide');
  await startPair();await submit('50000');await value.fill('9');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();
  await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'9');assert.equal((await state()).active,code+'-retry-2');
  await button('回答を記録');await next();
  assert.match(await summary(),/後日復習/);await snap('after');
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due-1));await p.reload();await summary();
  assert.equal(await p.getByRole('button',{name:'後日復習を始める'}).count(),0);
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');assert.equal(await svg.count(),0);await snap('later');
  await submit('８００００',route==='row'?undefined:'support');
  assert.match(await summary(),route==='row'?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
  await snap('final');
});
await session(320,'counter',async({submit,guide,summary})=>{
  await submit('300');await submit('10000');await submit('700');
  assert.doesNotMatch(await summary(),/同じ答えが続き/);await guide(10,'squareunit','guide');
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(320,mode,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
