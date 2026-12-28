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
const code='G5B3NET',external=process.argv.includes('--external');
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
 const radio=n=>p.locator('input[name=choice][value="'+n+'"]');
 const choose=async n=>{await radio(n).locator('..').tap();assert.ok(await radio(n).isChecked());};
 const submit=async(v,mode)=>{
   if(await value.count())await value.fill(v);else await choose(v);
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();await next();
 };
 const figure=async(n,panels=0)=>{
   await svg.waitFor();
   assert.equal(await svg.locator('polygon').last().evaluate(el=>el.points.length),n);
   assert.equal(await svg.locator('rect').count(),panels);
   if(await svg.locator('text').first().textContent()==='点線はかくれた辺'){
     assert.equal(await svg.locator('polygon').count(),n===3?3:5);
   }
   if(panels){
     const {edge,w}=await svg.evaluate(el=>{
       const points=Array.from(el.querySelector('polygon').points);
       const rect=el.querySelector('rect');
       return {edge:points.filter(p=>Math.abs(p.y-rect.y.baseVal.value)<.01).map(p=>p.x),w:rect.width.baseVal.value};
     });
     assert.equal(edge.length,2);assert.ok(Math.abs(Math.abs(edge[0]-edge[1])-w)<.01);
   }
   if(await value.count()){
     assert.equal(await value.getAttribute('inputmode'),'numeric');assert.equal(await p.locator('#answer-unit').innerText(),'枚');
   }else assert.equal(await p.locator('input[name=choice]').count(),4);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),stage=[4,3,5,4][index];
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#prisms-cylinders/'+stage);
   assert.equal(url.searchParams.get('topic'),stage===3?'tb-g5-prism-cylinder':'tb-g5-prism-net');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(new URL(await links.nth(stage===5?1:2).getAttribute('href'),base).search,'?topic=tb-g5-prism-net');
   if(stage!==5)assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,'#prisms-cylinders/5');
   assert.equal(await svg.locator('polygon').count(),index===3?2:1);
   if(!visit)return;
   const wrap=p.locator('a[href$="#watch/wrapwalls"]');
   if(process.argv.includes('--wrap'))assert.equal(await wrap.count(),1);
   const visits=index===0?[0,1,2]:[0];
   if(await wrap.count())visits.push(3);
   for(const i of visits){
     if(i<2&&!external)continue;
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(65000);
     try{
       const tap=name=>page.getByRole('button',{name,exact:true}).tap();
       if(i===3){
         await page.locator('#filmCaption').waitFor();
         assert.ok(page.url().endsWith('#watch/wrapwalls'));
         await page.locator('#filmNext').press('Enter');
         await page.locator('#filmNext').press('Enter');
       }else if(i===2){
         await page.waitForFunction(()=>document.querySelector('#topic')?.value==='tb-g5-prism-net');
         await page.locator('#start-selected').tap();await tap('別の数で やり方を見る');
         await tap('つぎの動き');assert.match(await page.locator('body').innerText(),/一辺|七辺/);
         await tap('つぎの動き');await tap('閉じて戻る');
       }else{
         await tap('ん？ 図とヒントを見る');
         if(i===1){await tap('展開図を ひらく');await tap('もとの 立体に もどす');}
         else{
           if(stage===4){await tap('上 1');await tap('下 2');}
           else await page.locator('#g5-value').fill('4');
           await tap('たしかめる');await page.getByText('できました。',{exact:true}).first().waitFor();
         }
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+i+'.png')});
       console.log('opened',route,i);
     }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(-400));throw e;}
     finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure,radio,choose});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['cap','1',2,'０','4'],['rim','4',3,'９','2']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure,radio,choose})=>{
  await snap('first');await figure(5);
  await button('回答を記録');assert.equal((await state()).answers.length,0);
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(6,6);else await figure(8);
  for(const bad of ['1枚','1/1','1.5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,1);
  }
  await submit(b);await snap('repeat');await figure(3);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await radio(2).waitFor();await snap('new');
  await figure(8);await submit('2');await snap('transfer');await figure(6,2);
  await submit('4','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(4).waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(10);await submit('4');await figure(5,2);await choose('1');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await radio(1).waitFor();
  assert.ok(await radio(1).isChecked());
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await radio(3).waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(9);
  await submit(pos===2?'3':'1');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['2','0','4'],['1','1','4'],['4','8','2'],['4','9','1'],['1','0','2'],['4','6','2']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'1':'4');
  if(stage===3){await submit('3');await button('別の問題を試す');await submit('2');}
  await button('手がかりを見る');await guide(stage,false);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await radio(1).waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて選べない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
