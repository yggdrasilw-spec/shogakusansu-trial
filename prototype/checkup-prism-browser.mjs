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
const code='G6PRISM',external=process.argv.includes('--external');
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
   await value.fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
   await next();
 };
 const figure=async(view)=>{
   assert.equal(await p.locator('#answer-unit').innerText(),view==='height'?'cm':'cm³');
   assert.equal(await svg.locator('polygon').count(),3);
   const [a,b,c]=await svg.locator('polygon').last().evaluate(el=>Array.from(el.points,p=>[p.x,p.y]));
   const [d,e,f]=await svg.locator('polygon').first().evaluate(el=>[el.points[1],el.points[2],el.points[3]].map(p=>[p.x,p.y]));
   assert.deepEqual(f,c);
   const axis=Number(view==='layers'||view==='upright');
   assert.ok(d[axis]-c[axis]>8,'separate back edge from front vertex');
   const upright=view==='layers'||view==='upright';
   assert.equal(a[+upright],b[+upright]);assert.equal(a[+!upright],d[+!upright]);
   assert.ok(Math.abs(d[+upright]-a[+upright]-(e[+upright]-c[+upright]))<.01);
   assert.equal(await svg.locator('line[stroke-dasharray]').count(),view==='layers'?0:1);
   const labels=await svg.locator('text').allTextContents();
   const units=[['6 cm','8 cm','底面積　48 cm²'],['3 枚','1 枚の体積　16 cm³'],['9 cm','6 cm','三角形の面が底面'],
     ['9 cm','10 cm','底面積　45 cm²'],['7 cm','8 cm','底面積　42 cm²'],['9 cm','11 cm','底面積　55 cm²'],
     ['7 cm','8 cm','底面積　44 cm²'],['10 cm','12 cm','底面積　50 cm²'],['6 cm','9 cm','底面積　54 cm²']];
   const id=(await state()).active.split('-').slice(1).join('-');
   assert.deepEqual(labels,units[id.startsWith('retry')?6+Number(id.at(-1)):Number(id)-1]);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),stage=index===0?1:7;
   for(const i of [0,1]){
     const url=new URL(await links.nth(i).getAttribute('href'),base);
     assert.equal(url.hash,'#prism-volume/'+(i===0?stage:8-stage));
     assert.equal(url.searchParams.get('via'),'checkup');assert.equal(url.searchParams.get('topic'),'s6-prism');
   }
   if(index===0){
     assert.equal(await links.last().getAttribute('href'),'../tutor-lab/?from=checkup#watch/morelayers');
     assert.equal(await svg.locator('line[stroke-width="2"]').count(),6);
   }else assert.equal(await svg.locator('line[stroke-width="4"]').count(),1);
   if(!external||!visit)return;
   for(const i of index===0?[0,2]:[0]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(35000);
     try{
       const tap=name=>page.getByRole('button',{name,exact:true}).tap();
       if(i===2){
         await page.locator('#filmCaption').waitFor();await page.locator('#filmNext').press('Enter');
         assert.ok(page.url().endsWith('#watch/morelayers'));
       }else{
         await tap('ヒント');await tap('次のヒント');
         if(stage===1){for(let j=0;j<3;j++)await tap('一層重ねる');}
         else await tap('底面からもう一つの底面までの垂直な長さ');
         await tap('たしかめる');
         await page.getByText('ここまで合っています。',{exact:true}).first().waitFor();
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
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
 ['layers','５４',2,'19','55'],['height','384',3,'6','405']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure})=>{
  await snap('first');assert.equal(await value.getAttribute('inputmode'),'numeric');await figure('side');
  for(const bad of ['288cm³','288/1','28.8']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');await figure(route);
  await submit(b);await snap('repeat');await figure('upright');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure('upright');await submit('３３６');await snap('transfer');await figure('side');
  await submit('495','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure('upright');await submit('600');await figure('side');await value.fill('３２４');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'３２４');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure('side');
  await submit(pos===2?'308':'44');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['54','48','55'],['384','9','405'],['384','6','450'],['54','19','405'],['384','8','405']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'54':'384');
  if(stage===3){await submit('288');await button('別の問題を試す');await submit('336');}
  await button('手がかりを見る');await guide(stage,false);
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
