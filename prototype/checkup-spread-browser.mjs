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
const code='G6SPREAD',external=process.argv.includes('--external');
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
 const figure=async(values,start)=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.locator('#answer-unit').innerText(),'分');
   const labels=await svg.locator('text').allTextContents();
   assert.equal(labels[0],'読書時間（分）');
   if(values.length===2){
     assert.deepEqual(labels.slice(1),['最小値','最大値',...values.map(String)]);return;
   }
   assert.ok((await svg.getAttribute('aria-label')).includes(values.join('、')));
   if(!start){
     assert.deepEqual(labels.slice(1).map(Number),values);
     assert.equal(await svg.locator('rect[fill="#f6fbfc"]').count(),6);return;
   }
   assert.deepEqual(labels.slice(1).map(Number),Array.from({length:12},(_,j)=>start+j));
   const dots=await svg.locator('circle').evaluateAll(cs=>cs.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]));
   assert.deepEqual(dots,values.map((n,i)=>[15.25+24.5*(n-start),80-21*(i-values.indexOf(n))]));
   const gaps=await svg.locator('text').evaluateAll(ts=>ts.slice(1).map(t=>t.getBoundingClientRect()).slice(1).map((r,i)=>r.left-ts[i+1].getBoundingClientRect().right));
   assert.ok(gaps.every(g=>g>=3),'overlapping tick labels');
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#data-investigation/3');
   assert.equal(url.searchParams.get('topic'),'tb-d6-distribution');
   assert.equal(url.searchParams.get('via'),'checkup');
   const labels=await svg.locator('text').allTextContents();
   if(index===3){
     assert.deepEqual(await svg.locator('rect[fill="#ffe2a1"]').evaluateAll(rs=>rs.map(r=>r.x.baseVal.value)),[55.5,202.5]);
     assert.equal(labels.at(-1),'15 − 5 ＝ 10（分）');
   }else{
     assert.equal(labels.at(-1),'範囲 10 分');
     assert.equal(await svg.locator('circle').count(),7);
   }
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(['最も長い時間','点は 7 つ','最大値と最小値の差','カードの中'][index]));
   const story=p.getByRole('link',{name:'「記録の広がり」で両はしの点を見比べる（別タブ）'});
   assert.equal(new URL(await story.getAttribute('href'),base).href,new URL('../tutor-lab/?from=checkup#watch/dotspan',base).href);
   assert.ok(msg.includes('どちらも 5 人です'));
   if(!visit)return;
   const prior=(await state()).answers;
   const [film]=await Promise.all([p.context().waitForEvent('page'),story.tap()]);
   try{
     const caption=film.locator('#filmCaption');
     await caption.waitFor();
     assert.match(await caption.innerText(),/5人/);
     await film.locator('#filmNext').press('Enter');
     await film.getByText(/左右の 端の 点/).first().waitFor();
     await film.locator('#filmNext').press('Enter');
     await film.getByText(/最大.*最小/).first().waitFor();
     if(dir)await film.screenshot({path:path.join(dir,code+'-'+route+'-film.png')});
     console.log('dotspan',route,await caption.innerText());
   }finally{await film.close();}
   await p.reload();await story.waitFor();
   assert.deepEqual((await state()).answers,prior);
   assert.equal((await state()).practice.at(-1).kind,'link_opened');
   if(!external)return;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const tap=name=>page.getByRole('button',{name,exact:true}).first().tap();
     const answer=page.locator('input:visible').first();
     await answer.fill('3');await tap('たしかめる');await page.getByText('できました',{exact:true}).first().waitFor();
     await tap('次へ');await tap('B を見る');await tap('たしかめる');
     await page.getByRole('button',{name:'B の分布'}).waitFor();
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-external.png'),fullPage:true});
     await tap('B の分布');await tap('たしかめる');await page.getByText('できました',{exact:true}).first().waitFor();
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-stage-'+route+'.png')});
     console.log('opened',route,url.hash);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['max','１９',2,'21','22'],['count','6',3,'7','5']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure([11,13,13,14,17,19],10);
  for(const bad of ['8分','6人','16/2','8.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure([16,21]);else await figure([13,13,14,14,14,17,17],11);
  await submit(b);await snap('repeat');await figure([15,18,18,20,22],12);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure([13,15,15,18,20,22],12);
  await submit('９');await snap('transfer');await figure([18,14,25,16,14,23]);
  await submit('11','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure([17,18,18,20,20,21,21,23],13);await submit('6');await figure([19,24,12,21,10,23]);await value.fill('14');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'14');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure([15,15,16,16,17,18,18],11);
  await submit(pos===2?'3':'7');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['19','5','22'],['6','4','5'],['19','21','5'],['6','7','22'],['19','21','7'],['6','7','7'],['11','16','15']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'19':'6');
  if(stage===3){await submit('8');await button('別の問題を試す');await submit('9');}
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
