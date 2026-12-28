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
 p.setDefaultTimeout(35000);p.on('pageerror',e=>errors.push(e.message));
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async id=>{if(dir)await p.screenshot({path:path.join(dir,code+'-'+id+'.png'),fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const next=async()=>{await p.locator('.feedback-next').tap();await p.locator('.feedback-next').waitFor({state:'hidden'});};
 await p.goto(base);await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');await p.locator('form').waitFor();
 return {p,errors,button,shot,state,next};
}
const code='G5BOX',external=process.argv.includes('--external');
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
 const submit=async(v,mode)=>{
   await value.fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
   await next();
 };
 const figure=async(w,d,h)=>{
   await svg.waitFor();
   if(h===1)assert.equal(await svg.locator('rect').count(),w*d);
   else if(!d){
     assert.equal(await svg.locator('rect').count(),h);
     assert.deepEqual((await svg.locator('text').allTextContents()).slice(1),Array(h).fill(w+' こ'));
   }else{
     for(const [face,n] of [['front',w*h],['right',d*h],['top',w*d]])
       assert.equal(await svg.locator('[data-face='+face+'] polygon').count(),n);
     assert.deepEqual(await svg.locator('text').allTextContents(),['奥行き '+d+' cm','高さ',h+' cm','横 '+w+' cm']);
     assert.ok(await svg.evaluate(el=>{
       const [depth,,,width]=[...el.querySelectorAll('text')].map(t=>t.getBBox());
       if(width.x+width.width>=depth.x)return false;
       const lines=[...el.querySelectorAll('line')],cells=[...el.querySelectorAll('polygon')];
       return lines.length===3&&lines.every(line=>Array.from({length:21},(_,j)=>
         line.getPointAtLength(line.getTotalLength()*j/20)).every(p=>!cells.some(cell=>cell.isPointInFill(p))));
     }),'dimension line crosses the grid or labels overlap');
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#box-volume/'+[3,2,4,3][index]);assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await links.nth(1).getAttribute('href'),'https://yggdrasilw-spec.github.io/sonohoka/taiseki_koushiki.html');
   await figure(...[[4,2,3],[5,3,1],[5,2,4],[12,0,2]][index]);
   if(!external||!visit)return;
   for(const i of index===0?[0,1]:[0]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(45000);
     try{
       if(i===0){
         const tap=name=>page.getByRole('button',{name,exact:true}).tap();
         await tap('ん？ 図とヒントを見る');
         await page.getByText(index===1?/横の 個数と 列の 数/:/高さに いくつ 積める/).first().waitFor();
         const add=index===1?'1列 ならべる':'1段 重ねる';
         await tap(add);await tap(index===1?'1列 もどす':'1段 もどす');
         for(let n=0;n<(index===1?3:2);n++)await tap(add);
         assert.match(await page.locator('#g5-solid-progress').innerText(),index===1?/3列/:/3段/);
         await tap('たしかめる');
         await page.locator('#g5-next').waitFor();
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }else{
         await page.setViewportSize({width:850,height:450});
         await page.locator('#voiceBtn').tap();
         for(let n=2;n<=5;n++){
           await page.locator('#btnNext').tap();
           await page.locator('#stepTitle').filter({hasText:'ステップ '+n}).waitFor();
           if(n===3)assert.match(await page.locator('#stepFormula').innerText(),/15 個/);
         }
         assert.match(await page.locator('#stepFormula').innerText(),/60 個/);
         await page.getByRole('button',{name:'上から見る',exact:true}).tap();
         await page.locator('#prismCanvas').scrollIntoViewIfNeeded();
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+i+'.png')});
       console.log('opened',route,i);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['layer','３３',2,'14','20'],['front','22',3,'6','40']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure})=>{
  await snap('first');assert.equal(await value.getAttribute('inputmode'),'numeric');
  await figure(11,3,2);assert.equal(await p.locator('#answer-unit').innerText(),'cm³');
  assert.match(await svg.getAttribute('aria-label'),/横 11 cm、奥行き 3 cm、高さ 2 cm/);
  for(const bad of ['66cm³','66こ','66.5','66/1']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(...(pos===2?[14,0,3]:[6,4,1]));
  assert.equal(await p.locator('#answer-unit').innerText(),'こ');await submit(b);await snap('repeat');await figure(10,2,4);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure(10,4,3);await submit('１２０');await snap('transfer');await figure(21,0,4);
  await submit('84','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(11,4,2);await submit('88');await figure(18,0,3);await value.fill('54');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'54');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(12,3,2);
  await submit(pos===2?'72':'36');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['33','42','20'],['22','24','40'],['22','6','80'],['33','14','40'],['22','4','40']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'33':'22');
  if(stage===3){await submit('66');await button('別の問題を試す');await submit('120');}
  await button('手がかりを見る');await guide(stage,false);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
