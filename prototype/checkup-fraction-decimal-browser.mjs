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
const code='G5B3FRACDEC',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#value'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=bounds.width&&r.y>=0&&r.y+r.height<=bounds.height;});
   }),'clipped digit');
 };
 const submit=async(v,mode)=>{
   await value.fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
   await next();
 };
 const figure=async(index,n,d,start=0)=>{
   const cells=await svg.locator('rect').evaluateAll(es=>es.map(e=>[e.getAttribute('fill'),e.getBBox().width,e.getBBox().x,e.getBBox().y]));
   if(index===2){
     const ticks=await svg.locator('line').evaluateAll(es=>es.slice(1).map(e=>Number(e.getAttribute('x1'))));
     assert.equal(ticks.length,1+(2-start)*d);
     for(const [i,x] of ticks.entries())assert.equal(x,18+i*264/((2-start)*d));
     const point=svg.locator('circle');
     assert.equal(Number(await point.getAttribute('cx')),ticks[n-start*d]);
     assert.equal(await point.getAttribute('cy'),await svg.locator('line').first().getAttribute('y1'));
   }else if(index===1){
     assert.equal(cells.length,100);
     for(const [i,row] of cells.entries())assert.deepEqual(row,[i<n?'#65b9cb':'#fff',15,75+i%10*15,29+Math.floor(i/10)*15]);
   }else{
     assert.equal(cells.length,n+d);
     for(const [i,[fill,w,x,y]] of cells.entries()){
       const k=i<n?n:d;
       assert.equal(fill,i===n?'#65b9cb':'#fff');assert.equal(y,i<n?32:102);
       assert.ok(Math.abs(w-272/k)<0.01&&Math.abs(x-14-(i<n?i:i-n)*272/k)<0.01);
     }
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#number-representations/'+(route==='hint0'?4:[2,4,1][index]));assert.equal(url.searchParams.get('via'),'checkup');
   const lesson='#watch/'+['quotient','hundredths','point'][index];
   assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,lesson);
   await figure(index,...[[3,8],[6,100],[6,4,1]][index]);
   if(!visit)return;
   for(const i of external?[0,1]:[1]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(45000);
     try{
       if(i===0){
         const tap=name=>page.getByRole('button',{name,exact:true}).tap();
         if(index===2){
           for(let j=0;j<3;j++)await tap('1区切り 進む');
           await tap('たしかめる');
         }else{
           await tap('ん？ 図とヒントを見る');await tap('次の ヒント');
           await page.getByText(index===0?/1を 人数で 等分/:/分数は、上の 数を 下の 数で/).first().waitFor();
         }
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }else{
         const caption=page.locator('#filmCaption');await caption.waitFor();
         assert.equal(new URL(page.url()).hash,lesson);
         const sound=page.getByRole('button',{name:'声 あり',exact:true});
         if(await sound.isVisible())await sound.tap();
         const first=await caption.innerText();
         await page.getByRole('button',{name:'つぎへ',exact:true}).tap();
         await page.waitForFunction(t=>document.querySelector('#filmCaption').innerText!==t,first);
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+i+'.png')});
       console.log('opened',route,i);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['share','１．６',2,'.8','3.125'],['grid','.5',3,'0.7','.8']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure})=>{
  await snap('first');assert.equal(await value.getAttribute('inputmode'),'decimal');
  assert.match(await svg.getAttribute('aria-label'),/8 分の 5/);
  for(const bad of ['5/8','0.625L','0..5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(pos-2,...(pos===2?[5,4]:[7,100]));if(pos===2)assert.equal(await p.locator('#answer-unit').innerText(),'L');
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await submit('０．６８');await snap('transfer');await figure(2,9,8);
  await submit('1.125','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('0.62');await figure(2,23,20,1);await value.fill('1.15');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'1.15');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit(pos===2?'1.16':'0.16');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['1.6','1.25','3.125'],['.5','.07','.8'],['.5','.7','.32'],['1.6','.8','.8'],['.5','.9','.8']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage===1)await submit('.5');
  if(stage===2){await submit('.625');await button('別の問題を試す');await submit('.68');}
  await button('手がかりを見る');await guide(stage,stage===2);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+(stage===2?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
