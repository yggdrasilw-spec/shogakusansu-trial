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
const code='G6MODE',external=process.argv.includes('--external');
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
 const figure=async(values,view='cards')=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
   assert.equal(await p.locator('#answer-unit').innerText(),'冊');
   const labels=await svg.locator('text').allTextContents();
   if(view==='cards'){
     assert.ok((await svg.getAttribute('aria-label')).includes(values.join('、')));
     assert.equal(await svg.locator('rect').count(),values.length);
     assert.deepEqual(labels.slice(1).map(Number),values);
   }else if(view==='table'){
     assert.deepEqual(labels,['冊数','7','8','9','10','11','人数','1','4','2','2','3']);
     assert.equal(await svg.locator('rect').count(),12);
   }else{
     const points=await svg.locator('circle').evaluateAll(cs=>cs.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]));
     const step=240/(values.at(-1)-values[0]);
     assert.deepEqual(points,values.map((v,i)=>[30+step*(v-values[0]),94-22*(i-values.indexOf(v))]));
     assert.deepEqual(labels.slice(0,-1).map(Number),[...new Set(values)]);
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const first=index===3?3:6;
   const expected=first===3?[3,6]:index===0?[6,3]:[6];
   for(const [i,k] of expected.entries()){
     const url=new URL(await links.nth(i).getAttribute('href'),base);
     assert.equal(url.hash,'#data-investigation/'+k);
     assert.equal(url.searchParams.get('topic'),k===3?'tb-d6-dotplot':'tb-d6-mode');
     assert.equal(url.searchParams.get('via'),'checkup');
   }
   assert.deepEqual(await svg.locator('circle').evaluateAll(cs=>cs.map(c=>c.cx.baseVal.value)),[30,150,150,150,210,210,270,270]);
   assert.equal(await svg.locator('rect').getAttribute('x'),'126');
   assert.equal(await svg.locator('text').first().textContent(),'3 人');
   if(!visit||!external)return;
   const prior=(await state()).answers;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const tap=name=>page.getByRole('button',{name,exact:true}).first().tap();
     await page.locator('input:visible').first().waitFor();
     if(first===3){
       await page.getByText(/指定された値は、何回ある/).first().waitFor();
       assert.equal(await page.locator('svg circle.rs-point').count(),3);
     }else await page.getByText(/いちばん多く出る値/).first().waitFor();
     if(dir)await page.screenshot({path:path.join(dir,code+'-before-'+route+'.png')});
     await page.locator('input:visible').first().fill(first===3?'3':'5');
     await tap('たしかめる');await page.getByText('できました',{exact:true}).first().waitFor();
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
 ['count','3',2,'4','2'],['maximum','10',3,'16','15']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure([6,10,6,8,9,6,8]);
  for(const bad of ['3人','6冊','1/2','1.5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure([],'table');else await figure([10,11,12,13,14,14,15,16],'dots');
  await submit(b);await snap('repeat');await figure([14,11,12,11,13,8,15]);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure([14,16,12,15,12,14,12,13]);
  await submit('１２');await snap('transfer');await figure([5,5,6,7,7,8,9,9,9,10,10],'dots');
  await submit('9','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure([7,5,5,6,7,5,8,9]);await submit('5');await figure([4,4,4,5,6,6,7,8,8],'dots');await value.fill('4');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'4');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure([11,13,16,13,16,17,13,18]);
  await submit(pos===2?'13':'3');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['3','8','2'],['10','14','15'],['3','4','15'],['10','16','2'],['3','11','2'],['10','2','15']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'3':'10');
  if(stage===3){await submit('6');await button('別の問題を試す');await submit('12');}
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
