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
 await p.context().route('**/*',r=>{
   const url=r.request().url();
   const allowed=url.startsWith(new URL('../',base).href)||(external&&url.startsWith('https://yggdrasilw-spec.github.io/'));
   return allowed&&r.request().method()==='GET'?r.continue():r.abort();
 });
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async id=>{if(dir)await p.screenshot({path:path.join(dir,code+'-'+id+'.png'),fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const next=async()=>{await p.locator('.feedback-next').tap();await p.locator('.feedback-next').waitFor({state:'hidden'});};
 await p.goto(base);await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');await p.locator('form').waitFor();
 return {p,errors,button,shot,state,next};
}
const code='G3MCOL',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#value'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=bounds.width&&r.y>=0&&r.y+r.height<=bounds.height;});
   }),'clipped digit');
 };
 const submit=async(n,mode)=>{
   await value.waitFor();assert.equal(await value.getAttribute('inputmode'),'numeric');
   if(['1140','1740'].includes(n))assert.equal(await p.locator('#answer-unit').innerText(),'まい');
   else assert.equal(await p.locator('#answer-unit').count(),0);
   await value.fill(n);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(stage,lesson)=>{
   await button('練習を選ぶ');await svg.waitFor();await snap('guide');
   assert.match(await svg.getAttribute('aria-label'),/51 かける 12/);
   const links=p.locator('.actions a');
   assert.equal(new URL(await links.nth(0).getAttribute('href')).hash,'#written-multiply/'+stage);
   assert.equal(await links.nth(1).getAttribute('href'),'https://yggdrasilw-spec.github.io/suji-ninshiki/kakezan.html');
   assert.equal(new URL(await links.nth(2).getAttribute('href'),base).hash,'#watch/'+lesson);
   for(const i of external?[0,1,2]:[2]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     try{
       if(i===0)await page.getByText(stage===7?/十の位の 段を 一つ 左から/:/二つの 部分積を 足す/).first().waitFor();
       if(i===1){
         // The exercise returns to its home screen during DOMContentLoaded.
         await page.waitForLoadState('load');
         await page.getByText('自由練習をはじめる',{exact:true}).tap();
         await page.fill('#customTopInput','51');await page.fill('#customBottomInput','12');
         await page.getByText('この式で練習',{exact:true}).tap();
         await page.locator('#hint').waitFor();
       }
       if(i===2){await page.locator('#filmCaption').waitFor();assert.equal(new URL(page.url()).hash,'#watch/'+lesson);}
       if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-destination'+i+'.png')});
       console.log('opened',stage,i,new URL(page.url()).pathname);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);
     assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,svg,value,summary,snap,submit,guide});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c,stage,lesson] of [
 ['shift','156',2,'108','256',7,'mulpen'],['sum','104',3,'153','192',8,'mulpen']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary})=>{
  await snap('first');assert.doesNotMatch(await p.locator('main').innerText(),/2 だん目|十の位|624/);
  for(const bad of ['52×12','1.4','1,08','ー']){
    await value.fill(bad);await button('回答を記録');
    await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  assert.match(await svg.getAttribute('aria-label'),pos===2?/1、0、8 と並び、右はしの数字が十の位/:/2 だん目は 510/);
  const cells=await svg.locator('text').evaluateAll(nodes=>nodes.map(t=>[+t.getAttribute('x'),+t.getAttribute('y'),t.textContent]));
  assert.deepEqual(cells.filter(c=>c[1]===135).map(c=>c[2]),pos===2?['2','6','1']:['3','5','1']);
  assert.deepEqual(cells.filter(c=>c[1]===176),pos===2?[[204,176,'8'],[162,176,'0'],[120,176,'1']]:[[246,176,'0'],[204,176,'1'],[162,176,'5']]);
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary');await guide(stage,lesson);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await submit('１，６６４');await snap('transfer');await submit('1140','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('1403');await value.fill('1740');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'1740');await button('回答を記録');await next();
  assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit('７２８',pos===2?undefined:'support');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['156','1,080','256'],['104','663','192']])await session('counter'+a,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
await session('hint',320,async({button,svg,state,value})=>{
  await button('手がかりを見る');await value.waitFor({state:'hidden'});await svg.waitFor();
  assert.match(await svg.getAttribute('aria-label'),/51 かける 12/);
  assert.equal((await state()).answers[0].result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+'-5');
});
await session('sum-hint',320,async({p,button,svg,submit,state,value})=>{
  await submit('104');await button('手がかりを見る');await value.waitFor({state:'hidden'});
  assert.match(await svg.getAttribute('aria-label'),/2 だん目は 510/);
  assert.equal(new URL(await p.locator('.actions a').first().getAttribute('href')).hash,'#written-multiply/8');
  assert.equal((await state()).answers.at(-1).result,'held');
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
