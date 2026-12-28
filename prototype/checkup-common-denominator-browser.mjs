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
const code='G5COMMON',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#numerator'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=bounds.width&&r.y>=0&&r.y+r.height<=bounds.height;});
   }),'clipped digit');
 };
 const den=p.locator('#denominator'),whole=p.locator('#value');
 const fill=async v=>{
   if(!v.includes('/')){await whole.fill(v);return;}
   const [a,b]=v.split('/');
   await value.fill(a);await den.fill(b);
 };
 const submit=async(v,mode,partial=false)=>{
   await fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
   if(partial){assert.match(await p.locator('main').innerText(),/途中まで 合っています/);await shot(route+'-partial');}
   await next();
 };
 const band=async(a,b,c,d,grid)=>{
   const cells=await svg.locator('rect').evaluateAll(es=>es.map(e=>[e.getAttribute('fill'),e.getBBox().width,e.getBBox().x]));
   assert.equal(cells.length,b+d);
   for(const [n,k,start,y] of [[a,b,0,32],[c,d,b,105]]){
     for(let i=0;i<k;i++){
       const [color,width,x]=cells[start+i];
       assert.equal(color,i<n?'#65b9cb':'#fff');
       assert.ok(Math.abs(width-270/k)<0.01&&Math.abs(x-(15+i*270/k))<0.01);
     }
     const lines=await svg.locator('line[y1="'+y+'"]').evaluateAll(es=>es.map(e=>Number(e.getAttribute('x1'))));
     assert.equal(lines.length,grid?grid-k:0);
     if(grid)for(let j=1;j<grid;j++)assert.equal(lines.some(x=>Math.abs(x-(15+j*270/grid))<0.01),j*k%grid!==0);
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#fraction-add-subtract/'+(index===2?1:3));assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,'#watch/common');
   await band(...[[0,2,0,6,6],[0,2,0,5,10],[1,3,3,5,15]][index]);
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
           await page.getByText('同じ広さを細かく分ける',{exact:true}).first().waitFor();
           await tap('3つずつに 分ける');await page.getByText(/分けた帯 6\/12/).first().waitFor();
         }else{
           await page.getByText('一番小さい共通の分母',{exact:true}).first().waitFor();
           await tap('ん？ 図とヒントを見る');await tap('次の ヒント');
           await page.getByText(/二つの分母の公倍数/).first().waitFor();
         }
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }else{
         const caption=page.locator('#filmCaption');await caption.waitFor();
         assert.equal(new URL(page.url()).hash,'#watch/common');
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
 try{await act({...ctx,value,svg,summary,snap,submit,guide,fill,den,whole,band});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['product','８０',2,'16','90'],['larger','10',3,'14','15']
])await session(route,pos===2?320:390,async({p,value,den,button,next,state,svg,snap,submit,guide,summary,fill,whole,band})=>{
  await snap('first');assert.equal(await whole.getAttribute('inputmode'),'numeric');
  assert.match(await svg.getAttribute('aria-label'),/8 分の 5 と 10 分の 3/);
  for(const bad of ['3/4','40こ','4.5']){
    await whole.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a,undefined,pos===2);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await band(...(pos===2?[0,2,0,8]:[0,4,0,14]));assert.equal(await p.locator('#answer-unit').innerText(),'等分');
  await submit(b,undefined,pos===2);await snap('repeat');await submit(c,undefined,pos===2);
  assert.match(await summary(),/同じ答えが続き/);
  if(pos===2)assert.match(await summary(),/このうち 2 問は、使える分母/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2,pos===2);
  await button('元の内容を別の問題で確かめる');await whole.waitFor();await snap('new');
  await submit('５６');await snap('transfer');await band(2,3,7,10);
  for(const bad of ['16/0','16/','1.6/24']){
    await fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,4);
  }
  await submit('20/30','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await whole.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('48');await band(5,11,3,5);await fill('33/55');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'33');assert.equal(await den.inputValue(),'55');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit(pos===2?'25/60':'5/12',undefined,pos===3);
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['80','8','90'],['10','28','15'],['120','16','90'],['10','14','30'],['80','16','15']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2])await session('hint'+stage,320,async({button,state,whole,submit,guide})=>{
  if(stage===1)await submit('10');
  if(stage===2){await submit('40');await button('別の問題を試す');await submit('56');}
  await button('手がかりを見る');await guide(stage,stage===2);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await whole.waitFor();
  assert.equal((await state()).active,code+(stage===2?'-retry-1':'-5'));
});
for(const [v,label] of [['2/30','分母は合って'],['2/3','大きさを保て'],['40/60','使える分母']])await session('transfer'+v.replace('/','_'),320,async({submit,button,summary})=>{
  await submit('40');await button('別の問題を試す');await submit('56');await submit(v,undefined,true);
  assert.ok((await summary()).includes(label));assert.doesNotMatch(await summary(),/後日復習/);
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
