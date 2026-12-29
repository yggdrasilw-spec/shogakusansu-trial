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
const code='G3BAR',external=process.argv.includes('--external');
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
 const figure=async(unit,top,levels,horizontal=false,sum=false)=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.locator('#answer-unit').innerText(),'人');
   const labels=await svg.locator('text').allTextContents();
   const ticks=Array.from({length:top+1},(_,i)=>i).filter(n=>top===6||n%2===0).map(i=>String(i*unit));
   assert.deepEqual(labels,horizontal?[...ticks,'（人）','1組','2組']:['（人）',...ticks,'1組','2組']);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes('答え（数字だけ）'));
   assert.equal(msg.includes('あわせる'),sum);
   const bars=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>[r.x,r.y,r.width,r.height].map(v=>v.baseVal.value)));
   assert.deepEqual(bars,levels.map((n,i)=>horizontal?[51,26+63*i,28*n,35]:[78+112*i,44+22*(top-n),52,22*n]));
   assert.equal(await svg.locator('line[stroke-dasharray]').count(),0);
   const desc=await svg.getAttribute('aria-label');
   levels.forEach((n,i)=>assert.ok(desc.includes((i+1)+'組は '+n+' ます')));
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#bar-table/5');
   assert.equal(url.searchParams.get('topic'),'tb-d3-bar');
   assert.equal(url.searchParams.get('via'),'checkup');
   const color=await svg.locator('rect[fill="#ffd47a"]').evaluateAll(rs=>rs.map(r=>[r.x,r.y,r.width,r.height].map(v=>v.baseVal.value)));
   assert.deepEqual(color,index===3?[[51,26,140,35],[51,89,56,35]]:index===1?[[107,26,84,35]]:[[78,66,52,66]]);
   assert.equal(await svg.locator('line[stroke-dasharray]').count(),index===3?0:1);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(['2組の 4 人と同じ高さ','右に出ている分','長い棒がはみ出した分','10 ＋ 4 で 14 人'][index]));
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/bargap"]');
   assert.match(await story.innerText(),/本の数を比べる/);
   assert.ok(msg.includes('説明や練習のあと、この総チェックのタブに戻ってください'));
   const scale=p.locator('a[href$="#watch/tickgap"]');
   assert.match(await scale.innerText(),/1目もり/);
   if(!visit)return;
   const pathsToCheck=[['bargap',story,["棒の 上から 左へ たどります。","上に 出た 分が ちがいです。","合計は 両方を 全部 合わせます。"]]];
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
     const answer=async n=>{
       const box=page.locator('#ns-value');
       await box.fill(String(n));await box.press('Enter');
       await page.locator('#ns-next').waitFor();
       await page.getByText('できたね。',{exact:true}).first().waitFor();
     };
     if(dir)await page.locator('.ns-board .cp-chart').first().screenshot({path:path.join(dir,code+'-'+route+'-practice.png')});
     await answer(6);
     await page.locator('#ns-next').tap();
     await answer(0);
     await page.locator('#ns-next').tap();
     await answer(60);
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-sum.png'),fullPage:true});
     console.log('practice',route,url.hash);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['high','１４',2,'15','24'],['sum','20',3,'28','33']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(2,8,[3,7]);
  for(const bad of ['10cm','4人','20/2','10.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(3,6,[5,2]);else await figure(4,6,[2,5],true);
  await submit(b);await snap('repeat');await figure(3,8,[8,3]);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(2,8,[7,2]);
  await submit('１０');await snap('transfer');await figure(3,8,[3,7],true,true);
  await submit('30','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(4,8,[3,8],true);await submit('20');await figure(2,8,[7,4],false,true);await value.fill('22');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'22');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(4,8,[1,5],true);
  await submit(pos===2?'16':'24');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['14','9','24'],['20','12','33'],['14','15','33'],['20','28','24'],['14','15','15'],['20','28','15'],['6','8','9']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'14':'20');
  if(stage===3){await submit('8');await button('別の問題を試す');await submit('10');}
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
     await snap('short');await figure(3,6,[5,2]);await submit('9');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(!records[1].component);assert.equal(records.length,2);
   }else assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
