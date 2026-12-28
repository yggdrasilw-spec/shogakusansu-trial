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
const code='G6INV',external=process.argv.includes('--external');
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
 const figure=async(x,y,n,view='table')=>{
   await svg.waitFor();
   assert.equal(await p.locator('#answer-unit').innerText(),view==='area'?'cm':'枚');
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
   const bars=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>r.width.baseVal.value));
   if(view==='bags'){
     assert.equal(bars.length,x+n);
     for(const [j,w] of bars.entries())assert.ok(Math.abs(w*(j<x?x:n)-280)<1e-4);
   }else assert.equal(bars.length,0);
   const desc=await svg.getAttribute('aria-label');
   for(const z of [x,y,n,'□'])assert.ok(desc.includes(' '+z+' '));
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#proportional-change/5');
   assert.equal(url.searchParams.get('topic'),'s6-inverse');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await svg.locator('line').count(),[48,32,36,0][index]);
   if(index===3){
     const tiles=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>['x','y','width','height'].map(k=>r[k].baseVal.value)));
     assert.equal(tiles.length,4);
     const [[x,y,w,h],[x2,y2],[x3,y3],[x4,y4]]=tiles;
     assert.ok(tiles.every(t=>t[2]===w&&t[3]===h&&w*3===h*5));
     assert.deepEqual([x2,y2,x4,y4],[x,y+h,x3+w,y3]);
   }
   const story=p.locator('.actions a[href$="#watch/perbox"]');
   assert.equal(await story.count(),index===3?0:1);
   if(!visit)return;
   const visits=[];
   if(external&&index===0)visits.push(links.first());
   if(await story.count())visits.push(story);
   for(const link of visits){
     const prior=(await state()).answers;
     assert.match(await link.getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
     page.setDefaultTimeout(45000);
     try{
       const tap=name=>page.getByRole('button',{name,exact:true}).tap();
       if(link===story){
         await page.locator('#filmCaption').waitFor();
         assert.ok(page.url().endsWith('#watch/perbox'));
         await page.locator('#filmNext').press('Enter');await page.locator('#filmNext').press('Enter');
         await page.waitForTimeout(600);
       }else{
         await page.locator('tr button').nth(2).tap();
         await tap('たしかめる');await page.locator('input:visible').first().fill('12');await tap('たしかめる');
         await page.getByText('y = 12 ÷ x',{exact:true}).tap();await tap('たしかめる');
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
         await page.getByText(/できました/).first().waitFor();
       }
       const target=link===story?'perbox':'stage5';
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+target+'.png')});
       console.log('opened',route,target);
     }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(-400));throw e;}
     finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['factor','20',2,'4','6'],['sum','7',3,'10','16']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure(3,10,6,'bags');
  for(const bad of ['5枚','30÷6','1/2','1.5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(10,8,5,'bags');else await figure(4,12,6);
  await submit(b);await snap('repeat');await figure(8,12,4);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(5,14,7);
  await submit('１０');await snap('transfer');await figure(9,10,6,'area');
  await submit('15','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(6,9,3,'bags');await submit('18');await figure(4,18,8,'area');await value.fill('9');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'9');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(7,12,6);
  await submit(pos===2?'14':'13');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['20','16','6'],['7','8','16'],['20','4','16'],['7','10','6'],['20','13','6'],['7','18','16']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'20':'7');
  if(stage===3){await submit('5');await button('別の問題を試す');await submit('10');}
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
