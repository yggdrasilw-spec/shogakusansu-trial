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
const code='G4B2READ',external=process.argv.includes('--external');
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
 const figure=async(unit,top,heights,column,time=false,all=false)=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.locator('#answer-unit').innerText(),'cm');
   const labels=await svg.locator('text').allTextContents();
   const axis=time?['9時','10時','11時']:['月','火','水'];
   const ticks=Array.from({length:top+1},(_,i)=>i).filter(n=>all||n%2===0);
   assert.deepEqual(labels,['深さ（cm）',...ticks.map(n=>String(n*unit)),...axis]);
   assert.ok((await p.locator('body').innerText()).includes(axis[column]+(time?'':'曜日')+'は何 cm'));
   const dots=await svg.locator('circle').evaluateAll(cs=>cs.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]));
   assert.deepEqual(dots,heights.map((n,i)=>[79+92*i,46+22*(top-n)]));
   assert.equal(await svg.locator('line[stroke-dasharray]').count(),0);
   const lines=await svg.locator('line[stroke-width="3"]').evaluateAll(ls=>ls.map(l=>[l.x1,l.y1,l.x2,l.y2].map(v=>v.baseVal.value)));
   assert.deepEqual(lines,[[...dots[0],...dots[1]],[...dots[1],...dots[2]]]);
   const desc=await svg.getAttribute('aria-label');
   heights.forEach((n,i)=>assert.ok(desc.includes(axis[i]+'は下から '+n+' ます')));
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   const scale=index!==1;
   assert.equal(url.hash,scale?'#line-graph/6':'#line-graph/3');
   assert.equal(url.searchParams.get('topic'),'tb-d4-line-read');
   assert.equal(url.searchParams.get('via'),'checkup');
   const labels=await svg.locator('text').allTextContents();
   assert.deepEqual(labels.slice(-3),index===3?['9時','10時','11時']:['月','火','水']);
   const paths=await svg.locator('line[stroke-dasharray]').evaluateAll(ls=>ls.map(l=>[l.x1,l.y1,l.x2,l.y2].map(v=>v.baseVal.value)));
   assert.deepEqual(paths,[[171,178,171,90],[47,90,171,90]]);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(['2 × 4','月曜日の点','火曜日から上','10 時の上'][index]));
   if(!visit||!external)return;
   const prior=(await state()).answers;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const tap=name=>page.getByRole('button',{name,exact:true}).first().tap();
     await page.getByRole('button',{name:/見本を なぞる/}).first().tap();
     if(scale)await tap('見本を なぞる　4');
     await tap('自分で やってみる');
     const answer=page.locator('input:visible').first();
     await answer.waitFor();
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-external.png'),fullPage:true});
     if(scale){
       await answer.fill('5');await tap('たしかめる');
       await page.getByText('1目盛りは 5こ。',{exact:true}).first().waitFor();
     }
     await answer.fill(scale?'10':'4');await tap('たしかめる');
     await page.getByRole('button',{name:'次の 問題'}).first().waitFor();
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-stage-'+route+'.png')});
     console.log('opened',route,url.hash);
     // Optional next activity in the practice tab only. A change of two points
     // is not a diagnostic observation of reading one point.
     if(!scale){
       const interval=new URL(url);interval.hash='line-graph/4';
       await page.goto(interval.href);
       const control=id=>page.locator('#g4next-'+id);
       await control('trace').tap();await control('trace').tap();await control('trace').tap();
       await control('next').tap();
       const segment=control('visual').locator('[data-g4-interval="1"]');
       await segment.tap();await page.reload();await segment.waitFor();
       assert.equal(await segment.getAttribute('aria-pressed'),'true');
       await control('check').tap();
       assert.equal(await control('visual').locator('.g4line-height-guide').count(),2);
       if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-interval.png'),fullPage:true});
       await control('option-1').tap();await control('check').tap();
       await control('value').fill('2');await control('check').tap();
       await page.getByRole('button',{name:'次の 問題'}).first().waitFor();
       assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       console.log('optional interval',route,interval.hash);
     }
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['scale','５',2,'4','3'],['column','4',3,'8','25']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure(2,8,[2,5,6],1);
  for(const bad of ['10cm','4人','20/2','10.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(3,6,[4,2,5],0,false,true);else await figure(2,6,[5,4,3],2,false,true);
  await submit(b);await snap('repeat');await figure(5,8,[7,5,3],2);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(4,6,[3,5,6],1);
  await submit('２０');await snap('transfer');await figure(2,8,[8,2,7],2,true);
  await submit('14','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(4,8,[7,3,6],2);await submit('24');await figure(4,8,[5,7,3],1,true);await value.fill('28');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'28');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(3,8,[5,2,7],2);
  await submit(pos===2?'21':'7');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['5','12','3'],['4','6','25'],['5','4','25'],['4','8','3'],['5','4','15'],['4','8','15'],['12','15','35']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'5':'4');
  if(stage===3){await submit('10');await button('別の問題を試す');await submit('20');}
  await button('手がかりを見る');await guide(stage,stage===3);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary,figure,snap,submit})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();
   if(mode==='reading'){
     await snap('short');await figure(2,6,[5,4,3],2,false,true);await submit('6');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(!records[1].component);assert.equal(records.length,2);
   }else assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
