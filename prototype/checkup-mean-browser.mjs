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
for(const [code,a,pos,probe,repeat,stage,first,transfer,r1,r2,later] of [
 ['G5MEAN','12',2,'3','20','average/4','6','4.5','7','7.5','11'],
 ['G5MEAN','6',3,'4','12','average/4','6','4.5','7','7.5','11'],
 ['G6MEAN','7',2,'7','8','data-investigation/4','12','8.5','11','7.5','10'],
 ['G6MEAN','9.5',3,'9.5','10.5','average/1','12','8.5','11','7.5','10'],
]){
 const {p,button,next,state,shot,errors}=await open(code,pos===2?320:390);
 const g5=code==='G5MEAN';
 const value=p.locator('#value'),unit=p.locator('#answer-unit'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(pos+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const b=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=b.width&&r.y>=0&&r.y+r.height<=b.height;});
   }),id+' clipped');
 };
 const answer=async(n,u,mode)=>{
    assert.equal(await unit.innerText(),u);await value.fill(n);
    if(mode)await p.selectOption('#answer-mode',mode);
    await button('回答を記録');await next();
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 try{
   await snap('first');
   if(g5){
     assert.match(await svg.getAttribute('aria-label'),/2回目、0 個。3回目、記録なし/);
     assert.deepEqual(await svg.locator('text').allTextContents(),['1回目','10 個','2回目','0 個','3回目','記録','なし','4回目','14 個']);
   }
   await value.fill('8個');await button('回答を記録');
   await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
   await answer(a,g5?'個':'cm');assert.equal((await state()).active,code+'-'+pos);
   await snap('probe');await answer(probe,g5?'回':'cm');await snap('repeat');
   await answer(repeat,g5?'cm':'個');assert.match(await summary(),/同じ答えが続き/);await snap('summary');
   await button('練習を選ぶ');await svg.waitFor();
   const links=p.locator('.actions a');
   assert.equal(new URL(await links.first().getAttribute('href')).hash,'#'+stage);
   assert.equal(new URL(await links.nth(1).getAttribute('href'),p.url()).hash,'#watch/mean');
   await snap('practice');
   if(pos===2){
     const [film]=await Promise.all([p.context().waitForEvent('page'),links.nth(1).tap()]);
     await film.locator('#filmCaption').waitFor({timeout:25000});assert.equal(new URL(film.url()).hash,'#watch/mean');
     console.log('lecture',await film.locator('#filmCaption').innerText());await film.close();
   }
   await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
   await answer(first,g5?'枚':'cm');await snap('transfer');
   await answer(transfer,g5?'cm':'mL','support');
   assert.doesNotMatch(await summary(),/後日復習/);await snap('support');
   await button('練習を選ぶ');await svg.waitFor();await snap('transfer-review');
   assert.equal(new URL(await links.first().getAttribute('href')).hash,'#average/5');
   assert.match(await svg.getAttribute('aria-label'),g5?/10 cm/:/20 mL/);
   await button('元の内容を別の問題で確かめる');await value.waitFor();
   assert.equal((await state()).active,code+'-retry-1');await answer(r1,g5?'個':'cm');
   await value.fill(r2);await button('休む');await p.getByRole('button',{name:'つづきから'}).waitFor();
   await p.reload();await button('つづきから');await value.waitFor();assert.equal(await value.inputValue(),r2);
   assert.equal((await state()).active,code+'-retry-2');await answer(r2,g5?'cm':'g');
   assert.match(await summary(),/後日復習/);
   const due=(await state()).answers.at(-1).at+2*86400000;
   await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
   assert.equal((await state()).active,code+'-7');await snap('later');
   await answer(later,g5?'個':'枚',pos===2?undefined:'support');
   assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
   await snap('after');assert.deepEqual(errors,[]);console.log('OK',code,pos);
 }finally{await p.close();}
}
for(const code of ['G5MEAN','G6MEAN'])for(const mode of ['counter','reading','input','unsure']){
 const {p,button,next,state,errors}=await open(code);
 try{
   if(mode==='counter'){
     for(const n of code==='G5MEAN'?['12','4','20']:['9.5','9','10.5']){
       await p.locator('#value').fill(n);await button('回答を記録');await next();
     }
     assert.doesNotMatch(await p.locator('.observation').innerText(),/同じ答えが続き/);
   }else{
     if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
     await button({input:'入力を確認したい',reading:'文の読み方を確認したい',unsure:'難しくて答えられない（保留）'}[mode]);
     await next();assert.match(await p.locator('.observation').innerText(),/保留/);
     const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
   }
   assert.deepEqual(errors,[]);console.log('OK',code,mode);
 }finally{await p.close();}
}
}finally{await b.close();if(!live)srv.close();}
