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
const code='G4LINE',external=process.argv.includes('--external');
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
   const when=i=>axis[i]+(time?'':'曜日');
   const way=heights[column]<heights[column+1]?'深く':'浅く';
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(when(column)+'から'+when(column+1)+'までに、\n何 cm '+way+'なりましたか。'));
   assert.ok(msg.includes(way+'なった分（数字だけ）'));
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
   assert.equal(url.hash,'#line-graph/4');
   assert.equal(url.searchParams.get('topic'),'tb-d4-line');
   assert.equal(url.searchParams.get('via'),'checkup');
   const axis=await svg.locator('text').allTextContents();
   assert.deepEqual(axis.slice(-3),index===3?['9時','10時','11時']:['月','火','水']);
   const column=index===1||index===3?1:0;
   const paths=await svg.locator('line[stroke-dasharray]').evaluateAll(ls=>ls.map(l=>[l.x1,l.y1,l.x2,l.y2].map(v=>v.baseVal.value)));
   assert.deepEqual(paths,column?[[47,68,171,68],[47,112,263,112]]:[[47,134,79,134],[47,68,171,68]]);
   const selected=await svg.locator('circle[r="8"]').evaluateAll(cs=>cs.map(c=>c.cx.baseVal.value));
   assert.deepEqual(selected,column?[171,263]:[79,171]);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(['水曜日の点は使いません','6 cm は水曜日の深さ','10 − 4 で 6 cm','10 − 6 で 4 cm'][index]));
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/dayrise"]');
   assert.match(await story.innerText(),/月曜から火曜の箱の数/);
   assert.ok(msg.includes('説明や練習のあと、この総チェックのタブに戻ってください'));
   const scale=p.locator('a[href$="#watch/tickgap"]');
   assert.match(await scale.innerText(),/1目もり/);
   if(!visit)return;
   const pathsToCheck=[['dayrise',story,["月曜の 高さの まま 右へ 1日。","火曜の 点まで 上に 1目もり。","月曜から 火曜に 2こ ふえた。"]]];
   if(index===0)pathsToCheck.push(['tickgap',scale,['線と 線の 間が 1目もり。']]);
   for(const [id,link,captions] of pathsToCheck){
     const [film]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
     try{
       const caption=film.locator('#filmCaption');
       await caption.waitFor();
       assert.equal(film.url(),new URL('../tutor-lab/?from=checkup#watch/'+id,base).href);
       for(const [i,text] of captions.entries()){
         await film.locator('#filmNext').press('Enter');
         await film.getByText(text,{exact:true}).first().waitFor();
         assert.equal(await caption.innerText(),text);
         if(dir&&i>0)await film.screenshot({path:path.join(dir,code+'-'+route+'-'+id+i+'.png')});
       }
     }finally{await film.close();}
     await p.reload();await story.waitFor();
     assert.deepEqual((await state()).answers,prior);
     assert.equal((await state()).practice.at(-1).kind,'link_opened');
     console.log('lesson',id,route);
   }
   if(!external)return;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const control=id=>page.locator('#g4next-'+id);
     await control('trace').tap();await control('trace').tap();await control('trace').tap();
     await control('next').tap();
     const segment=control('visual').locator('[data-g4-interval="1"]');
     if(index===0){
       await control('visual').locator('[data-g4-interval="0"]').tap();await control('check').tap();
     }
     await segment.tap();await page.reload();await segment.waitFor();
     assert.equal(await segment.getAttribute('aria-pressed'),'true');
     await control('check').tap();
     assert.equal(await control('visual').locator('.g4line-height-guide').count(),2);
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-interval.png'),fullPage:true});
     await control('option-1').tap();await control('check').tap();
     await control('value').fill('2');await control('check').tap();
     if(index===0){
       await page.getByRole('button',{name:'べつの 問題で たしかめる'}).tap();
       await segment.tap();await control('check').tap();
       assert.equal(await control('visual').locator('.g4line-height-guide').count(),1);
       if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-flat.png'),fullPage:true});
       await control('option-2').tap();await control('check').tap();
       await control('value').fill('0');await control('check').tap();
     }
     await page.getByRole('button',{name:'次の 問題'}).first().waitFor();
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     console.log('interval',route,url.hash);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['whole','１４',2,'6','8'],['end','10',3,'12','6']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(2,8,[1,5,8],0);
  for(const bad of ['10cm','4人','20/2','10.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(3,6,[4,1,6],1,false,true);else await figure(3,6,[6,4,1],0,false,true);
  await submit(b);await snap('repeat');await figure(2,8,[7,8,3],1);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(4,8,[8,5,1],0);
  await submit('１２');await snap('transfer');await figure(3,8,[4,5,7],1,true);
  await submit('6','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(3,8,[8,3,2],0);await submit('15');await figure(4,8,[3,2,7],1,true);await value.fill('20');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'20');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(4,8,[2,6,7],0);
  await submit(pos===2?'16':'24');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['14','15','8'],['10','6','6'],['14','6','6'],['10','12','8'],['14','6','10'],['10','12','10'],['6','9','2']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'14':'10');
  if(stage===3){await submit('8');await button('別の問題を試す');await submit('12');}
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
     await snap('short');await figure(3,6,[4,1,6],1,false,true);await submit('15');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(!records[1].component);assert.equal(records.length,2);
   }else assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
