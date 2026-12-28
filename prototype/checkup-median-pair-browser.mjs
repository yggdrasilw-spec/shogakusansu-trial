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
const code='G6EVENMED',external=process.argv.includes('--external');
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
   assert.equal(await value.getAttribute('inputmode'),'decimal');
   assert.equal(await p.locator('#answer-unit').innerText(),'分');
   assert.ok((await svg.getAttribute('aria-label')).includes(values.join('、')));
   if(!dots){
     const rects=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>r.getAttribute('fill')));
     assert.deepEqual(rects,values.map(()=>'#f6fbfc'));
     assert.deepEqual((await svg.locator('text').allTextContents()).slice(1).map(Number),values);
   }else{
     const step=246/(values.at(-1)-values[0]);
     const points=await svg.locator('circle').evaluateAll(cs=>cs.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]));
     assert.deepEqual(points,values.map((v,i)=>[Math.fround(27+step*(v-values[0])),82-25*(i-values.indexOf(v))]));
     const labels=(await svg.locator('text').allTextContents()).slice(1).map(Number);
     assert.deepEqual(labels,Array.from({length:values.at(-1)-values[0]+1},(_,i)=>i+values[0]));
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#data-investigation/5');
   assert.equal(url.searchParams.get('topic'),'tb-d6-median');
   assert.equal(url.searchParams.get('via'),'checkup');
   const marks=svg.locator('rect[fill="#ffe2a1"]');
   assert.deepEqual(await marks.evaluateAll(rs=>rs.map(r=>r.x.baseVal.value)),[104.5,153.5]);
   assert.deepEqual((await svg.locator('text').allTextContents()).slice(-7,-1).map(Number),index===3?[4,4,5,8,9,10]:[4,4,5,8,10,12]);
   assert.equal(await svg.locator('circle').count(),index===3?6:0);
   if(!visit||!external)return;
   const prior=(await state()).answers;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const cards=page.locator('#g6-form > .rs-order .rs-order-cards button');
     const tap=name=>page.getByRole('button',{name,exact:true}).first().tap();
     for(const [i,values,key] of [[1,[11,3,7,4,8],7],[2,[14,4,11,7,9,5],8]]){
      await cards.first().waitFor();
      assert.deepEqual((await cards.allTextContents()).map(Number),values);
      const sorted=values.slice().sort((a,b)=>a-b);
      if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-median-')+i+'-before.png'});
      for(let j=0;j<values.length;j++){
       const k=values.indexOf(sorted[j]);
       if(j!==k){await cards.nth(j).tap();await cards.nth(k).tap();[values[j],values[k]]=[values[k],values[j]];}
      }
      assert.deepEqual((await cards.allTextContents()).map(Number),sorted);
      await tap("たしかめる");
      await page.locator('input:visible').first().fill(String(key));
      if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-median-')+i+'-after.png'});
      await tap("たしかめる");await page.getByText('できました',{exact:true}).first().waitFor();
      if(i===1)await tap('次へ');
     }
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-stage-'+route+'.png')});
     console.log('opened',route,'data-investigation/5');
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['one','８',2,'9','14'],['order','13',3,'4','19.5']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure([8,6,22,4,2,12]);
  for(const bad of ['7分','6と8','14/2','1.5.5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(pos===2?[3,9,13,31]:[10,2,6,26]);
  await submit(b);await snap('repeat');await figure([11,6,18,21,14,8]);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure([16,7,23,5,10,3]);
  await submit('８．５');await snap('transfer');await figure([4,5,5,6,8,9],true);
  await submit('5.5','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure([8,30,5,15,3,11]);await submit('9.5');await figure([10,11,14,15,15,16],true);await value.fill('14.5');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'14.5');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure([9,28,4,15,19,3]);
  await submit(pos===2?'12':'13');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['6','11','11'],['13','8','19.5'],['8','13','19.5'],['13','4','14'],['6','14','11'],['13','11','19.5'],['9','9','13']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'6':'13');
  if(stage===3){await submit('7');await button('別の問題を試す');await submit('8.5');}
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
