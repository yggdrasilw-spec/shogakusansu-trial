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
const code='G5B3DIAM',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#value'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=bounds.x&&r.x+r.width<=bounds.x+bounds.width&&r.y>=bounds.y&&r.y+r.height<=bounds.y+bounds.height;});
   }),'clipped digit');
 };
 const submit=async(v,mode)=>{
   await value.fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
   await next();
 };
 const figure=async(view)=>{
   assert.equal(await p.locator('#answer-unit').innerText(),'cm');
   if(view==='tapes'){
     const boxes=await svg.locator('rect').evaluateAll(nodes=>nodes.map(n=>[n.x.baseVal.value,n.width.baseVal.value]));
     assert.deepEqual(boxes,[[18,66],[84,66],[150,66],[216,66]]);
   }else if(view==='wheel'){
     const [a,b]=await svg.locator('circle[r="36"]').evaluateAll(nodes=>nodes.map(n=>n.cx.baseVal.value));
     assert.ok(Math.abs((b-a)/72-3.14)<1e-5);
     assert.equal(await svg.locator('circle[r="5"][cy="82"]').count(),2);
   }else{
     assert.equal(await svg.locator('circle[cx="150"][cy="96"][r="73"]').count(),1);
     assert.equal(await svg.locator('line[x1="77"][x2="223"][y1="96"][y2="96"]').count(),1);
     assert.equal(await svg.locator('line[x1="150"][x2="223"][y1="96"]').count(),view==='radius'?1:0);
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),stage=[3,4,6,4][index];
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#circle-perimeter/'+stage);assert.equal(url.searchParams.get('via'),'checkup');
   if(stage!==6)assert.equal(new URL(await links.nth(1).getAttribute('href')).hash,'#circle-perimeter/6');
   if(stage===3)assert.equal(await svg.getByText('半径',{exact:true}).count(),2);
   else{
     const widths=await svg.locator('rect').evaluateAll(ns=>ns.map(n=>n.width.baseVal.value));
     assert.ok(Math.abs(widths[0]/widths[1]-3.14)<1e-5);
   }
   if(!external||!visit)return;
   const story=stage===3?'needleturn':'rollrim';
   assert.equal(await links.last().getAttribute('href'),'../tutor-lab/?from=checkup#watch/'+story);
   for(const i of (index===0?[0,1,2]:[0,2])){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(25000);
     try{
       const tap=name=>page.getByRole('button',{name,exact:true}).tap();
       if(i===2){
         await page.locator('#filmCaption').waitFor();await page.locator('#filmNext').press('Enter');
         assert.ok(page.url().endsWith('#watch/'+story));
       }else{
       const hint=async()=>{await tap('ヒントを見る');await tap('次の ヒント');};
       if(i===0)await hint();
       if(i===1){
         for(const n of ['56.52','59.66','20']){
           if(n==='20'){
             assert.match(await page.locator('body').innerText(),/直径は 何 cm/);
             await hint();
           }
           await page.locator('#g5-value').fill(n);await tap('たしかめる');
           await page.getByText('できました。',{exact:true}).first().waitFor();
           if(n!=='20')await tap('次へ');
         }
       }else if(stage===3)await tap('C');
       else {for(let j=0;j<4;j++)await tap('1/4回転 すすめる');await tap('たしかめる');}
       await page.getByText('できました。',{exact:true}).first().waitFor();
       assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+i+'.png')});
       console.log('opened',route,i);
     }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,720));throw e;}
     finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['radius','２５',2,'13','37.5'],['tapes','492.98',3,'288','739.47']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure})=>{
  await snap('first');assert.equal(await value.getAttribute('inputmode'),'decimal');await figure('rim');
  for(const bad of ['50cm','50/1','5.0.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');await figure(route);
  await submit(b);await snap('repeat');await figure('wheel');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure('rim');await submit('４０');await snap('transfer');await figure('wheel');
  await submit('17.5','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure('rim');await submit('35');await figure('wheel');await value.fill('２２．５');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'２２．５');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure('rim');
  await submit(pos===2?'30':'15');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['25','26','37.5'],['492.98','18','739.47'],['492.98','288','75'],['25','13','739.47'],['492.98','4','739.47']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'25':'492.98');
  if(stage===3){await submit('50');await button('別の問題を試す');await submit('40');}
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
