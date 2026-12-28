import {previewServer} from './serve-checkup.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
const srv=previewServer(undefined,process.env.CHECKUP_PREVIEW_DOCS||fileURLToPath(new URL('../docs/',import.meta.url)));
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
const code='G6HIST',external=process.argv.includes('--external');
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
   await value.fill(v);
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();await next();
 };
 const figure=async(values,dots=false)=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
   assert.equal(await p.locator('#answer-unit').innerText(),'人');
   assert.ok((await svg.getAttribute('aria-label')).includes(values.join('、')));
   if(!dots){
     assert.equal(await svg.locator('rect').count(),values.length);
     assert.deepEqual((await svg.locator('text').allTextContents()).slice(1).map(Number),values);
     return;
   }
   const labels=await svg.locator('text').evaluateAll(ts=>ts.slice(1).map(t=>[+t.textContent,t.x.baseVal[0].value]));
   assert.deepEqual(labels,Array.from({length:7},(_,j)=>[values[0]+j,30+40*j]));
   const points=await svg.locator('circle').evaluateAll(cs=>cs.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]));
   assert.deepEqual(points,values.map((v,i)=>[30+40*(v-values[0]),i&&v===values[i-1]?51:78]));
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const first=index===1||index===3?2:1;
   for(const [i,k] of [first,3-first].entries()){
     const url=new URL(await links.nth(i).getAttribute('href'),base);
     assert.equal(url.hash,'#data-investigation/'+k);
     assert.equal(url.searchParams.get('topic'),'tb-d6-histogram');
     assert.equal(url.searchParams.get('via'),'checkup');
   }
   if(index===3){
     assert.equal(await svg.locator('circle').count(),6);
     assert.match(await p.locator('body').innerText(),/点 1 つ/);
   }else{
     const bars=await svg.locator('rect').evaluateAll(rs=>rs.slice(6).map(r=>['x','y','width','height'].map(k=>r[k].baseVal.value)));
     assert.deepEqual(bars,[[54,166,70,52],[124,140,70,78],[194,192,70,26]]);
     assert.deepEqual((await svg.locator('text').allTextContents()).slice(-5),['4','8','12','16','読書時間（分）']);
   }
   if(!visit||!external)return;
   const prior=(await state()).answers;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const tap=name=>page.getByRole('button',{name,exact:true}).first().tap();
     if(first===1){
       for(const name of ['10 以上 20 未満','20 以上 30 未満']){await page.getByRole('button',{name:new RegExp('^'+name+'（分）')}).tap();await tap('たしかめる');}
       await page.getByText(/今入れる値は 24 分/).first().waitFor();
     }else{
       await tap('棒を 3 件の目盛りに合わせる');
       await page.getByText(/の棒は 3 件/).first().waitFor();
       await tap('たしかめる');await page.getByText(/すべての階級を合わせる/).first().waitFor();
     }
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-stage-'+route+'.png')});
     console.log('opened',route,first);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['upper','5',2,'4','6'],['lower','2',3,'1','3']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure([11,12,13,14,16,16,17]);
  for(const bad of ['3人','2分','1/2','1.5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(pos===2?[21,24,25,25,26]:[16,18,18,19]);
  await submit(b);await snap('repeat');await figure([23,24,24,25,26,27,28,29]);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure([13,15,16,18,19,20,20,22]);
  await submit('４');await snap('transfer');await figure([7,8,8,9,10,10,11,12,13],true);
  await submit('6','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure([19,20,20,21,24,26]);await submit('3');await figure([9,10,11,12,12,13,14,14,15],true);await value.fill('5');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'5');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure([29,30,30,31,32,32,33,34,35,36]);
  await submit(pos===2?'7':'5');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['5','2','6'],['2','3','3'],['5','4','3'],['2','1','6'],['5','3','6'],['2','2','3']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'5':'2');
  if(stage===3){await submit('3');await button('別の問題を試す');await submit('4');}
  await button('手がかりを見る');await guide(stage,stage===3);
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
