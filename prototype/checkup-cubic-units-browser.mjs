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
const code='G5CUBUNIT',external=process.argv.includes('--external');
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
 const figure=async(view)=>{
   if(view==='edge'){
     for(const face of ['front','right','top'])assert.equal(await svg.locator('[data-face='+face+'] polygon').count(),16);
     assert.deepEqual(await svg.locator('text').allTextContents(),['奥行き 1 m','高さ','1 m','横 1 m']);
   }else if(view==='face')assert.equal(await svg.locator('rect').count(),25);
   else if(view==='inverse'){
     assert.equal(await svg.count(),0);assert.equal(await p.locator('#answer-unit').innerText(),'m³');
   }else{
     assert.equal(await svg.locator('g[data-cube]').count(),view);
     assert.equal(await p.locator('#answer-unit').innerText(),'cm³');
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   assert.deepEqual(await svg.locator('text').allTextContents(),Array(3).fill('100 cm'));
   const links=p.locator('.actions a'),deep=(index===1);
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#box-volume/'+(deep?3:6));assert.equal(url.searchParams.get('via'),'checkup');
   if(deep)assert.equal(new URL(await links.nth(1).getAttribute('href')).hash,'#box-volume/6');
   const lesson=p.locator('.actions a[href$="#watch/buildbox"]');
   assert.equal(await lesson.count(),1);
   if(!external||!visit)return;
   for(const i of [0,1]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(30000);
     try{
       if(!deep&&i===1){
         await page.locator('#filmCaption').waitFor();
         await page.locator('#filmNext').press('Enter');
         assert.match(page.url(),/#watch\/buildbox$/);
       }else{
         const tap=name=>page.getByRole('button',{name,exact:true}).tap();
         await tap('ん？ 図とヒントを見る');
         if(deep&&i===0){
           await page.getByText(/高さに いくつ 積める/).first().waitFor();
           await tap('1段 重ねる');await tap('1段 もどす');
           await tap('1段 重ねる');await tap('1段 重ねる');
           assert.match(await page.locator('#g5-solid-progress').innerText(),/3段/);
         }else{
           await tap('次の ヒント');
           await page.getByText(/1列に 100こ/).first().waitFor();
           await tap('20 × 100 × 100 × 100');await page.locator('#g5-value').fill('20000000');
         }
         await tap('たしかめる');
         await page.locator('#g5-next').waitFor();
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
 ['edge','１，２００',2,'4','150,000'],['face','120000',3,'25','1500']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure})=>{
  await snap('first');assert.equal(await value.getAttribute('inputmode'),'numeric');
  assert.equal(await svg.count(),0);assert.equal(await p.locator('#answer-unit').innerText(),'cm³');
  await value.fill('１２，０００，０００');await snap('digits');
  assert.match(await p.locator('#volume-preview').innerText(),/12,000,000 cm³/);
  assert.ok(await value.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'full-width entry clipped');
  for(const bad of ['12,0000','1200cm³','1200.5','1200/1']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(route);
  assert.equal(await p.locator('#answer-unit').innerText(),'こ');await submit(b);await snap('repeat');await figure('inverse');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure(14);await submit('１４，０００，０００');await snap('transfer');await figure('inverse');
  await submit('17','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(11);await value.fill('11000000');await snap('retry-group');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.match(await p.locator('#volume-preview').innerText(),/11,000,000 cm³/);
  await submit('11,000,000');await figure('inverse');await value.fill('13');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'13');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');assert.match(await p.locator('.prompt').first().innerText(),/16 m³/);
  await submit(pos===2?'16000000':'1600');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['1200','64','150000'],['120000','125','1500'],['120000','25','15'],['1200','4','1500'],['120000','5','1500']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'1200':'120000');
  if(stage===3){await submit('12000000');await button('別の問題を試す');await submit('14000000');}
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
