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
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.message));
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async id=>{if(dir)await p.screenshot({path:path.join(dir,code+'-'+id+'.png'),fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const next=async()=>{await p.locator('.feedback-next').tap();await p.locator('.feedback-next').waitFor({state:'hidden'});};
 await p.goto(base);await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');await p.locator('form').waitFor();
 return {p,errors,button,shot,state,next};
}
const code='G5DIVCALC',external=process.argv.includes('--external');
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
 const submit=async(n,mode)=>{
   await value.waitFor();const id=(await state()).active;
   const pieces=[code+'-6',code+'-retry-2'].includes(id);
   assert.equal(await value.getAttribute('inputmode'),pieces?'numeric':'decimal');
   if(pieces)assert.equal(await p.locator('#answer-unit').innerText(),'本');
   else assert.equal(await p.locator('#answer-unit').count(),0);
   await value.fill(n);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(stage,lesson)=>{
   await button('練習を選ぶ');await svg.waitFor();await snap('guide');
   assert.match(await svg.getAttribute('aria-label'),stage===1?/2.46 わる 0.6/:/3.6 わる 0.24/);
   const links=p.locator('.actions a');
   assert.equal(new URL(await links.nth(0).getAttribute('href')).hash,'#decimal-division/'+stage);
   assert.equal(await links.nth(1).getAttribute('href'),'https://yggdrasilw-spec.github.io/sonohoka/warizan-hissan.html');
   assert.equal(new URL(await links.nth(2).getAttribute('href'),base).hash,'#watch/'+lesson);
   for(const i of external?[0,1,2]:[2]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     try{
       if(i===0){
         await page.getByText(stage===1?/二つの数を同じ倍率で動かす/:/商が変わらない式を選ぶ/).first().waitFor();
         if(stage===1){
           await page.getByRole('button',{name:'両方を10倍',exact:true}).tap();
           assert.match(await page.locator('body').innerText(),/12\s+3\s+10倍\s+10倍/);
         }else{
           await page.getByRole('button',{name:'2.1 ÷ 7',exact:true}).tap();
           await page.getByText(/答えを たしかめよう/).first().waitFor();
           await page.getByRole('button',{name:/図とヒントを見る/}).tap();
           await page.getByText(/式の左と右が、それぞれ何倍/).first().waitFor();
         }
       }
       if(i===1){
         await page.waitForLoadState('load');await page.setViewportSize({width:844,height:440});
         await page.locator('[data-grade="grade5"]').tap();
         if(await page.locator('#btn-tts-toggle').isVisible())await page.locator('#btn-tts-toggle').tap();
         if(!await page.isVisible('#num-dividend'))await page.locator('button:visible').filter({hasText:'問題'}).first().tap();
         await page.fill('#num-dividend',stage===1?'2.46':'3.6');await page.fill('#num-divisor',stage===1?'0.6':'0.24');
         await page.locator('#btn-init').tap();await page.locator('#btn-next').tap();
         await page.getByText(stage===1?/24\.6 ÷ 6/:/360 ÷ 24/).first().waitFor();
       }
       if(i===2){
         const caption=page.locator('#filmCaption');
         await caption.waitFor();assert.equal(new URL(page.url()).hash,'#watch/'+lesson);
         const first=await caption.innerText();
         const sound=page.getByRole('button',{name:'声 あり',exact:true});
         if(await sound.isVisible())await sound.tap();
         await page.getByRole('button',{name:'つぎへ',exact:true}).tap();
         await page.waitForFunction(t=>document.querySelector('#filmCaption').innerText!==t,first);
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-destination'+i+'.png')});
       console.log('opened',stage,i,new URL(page.url()).pathname);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);
     assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,svg,value,summary,snap,submit,guide});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c,stage,lesson] of [
 ['divisor','７８',2,'4','2.8',1,'restunit'],['dividend','.78',3,'4.5','0.28',2,'restunit']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary})=>{
  await snap('first');assert.doesNotMatch(await p.locator('main').innerText(),/倍率|10倍|7\.8/);
  for(const bad of ['5.46÷0.7','2..04','7,8','ー']){
    await value.fill(bad);await button('回答を記録');
    await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  assert.match(await svg.getAttribute('aria-label'),pos===2?/216 わる 空らん/:/空らん わる 18/);
  assert.equal(await svg.locator('text').filter({hasText:'□'}).getAttribute('x'),pos===2?'219':'81');
  assert.doesNotMatch(await p.locator('main').innerText(),/100倍|10倍/);
  await value.fill(b+'倍');await button('回答を記録');
  await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,1);
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary');await guide(stage,lesson);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await submit('４．２０');await snap('transfer');await value.fill('24本');await button('回答を記録');
  await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,4);
  await submit('24','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('5.6');await value.fill('18');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'18');await button('回答を記録');await next();
  assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit('．７',pos===2?undefined:'support');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['78','40','2.8'],['0.78','450','0.28'],['78','4','280'],['0.78','4.5','2.8']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
await session('hint',320,async({button,svg,state,value})=>{
  await button('手がかりを見る');await value.waitFor({state:'hidden'});await svg.waitFor();
  assert.match(await svg.getAttribute('aria-label'),/2.46 わる 0.6/);
  assert.equal((await state()).answers[0].result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+'-5');
});
await session('dividend-hint',320,async({p,button,svg,submit,state,value})=>{
  await submit('0.78');await button('手がかりを見る');await value.waitFor({state:'hidden'});
  assert.match(await svg.getAttribute('aria-label'),/360 わる 24/);
  assert.equal(new URL(await p.locator('.actions a').first().getAttribute('href')).hash,'#decimal-division/2');
  assert.equal((await state()).answers.at(-1).result,'held');
});
await session('pieces-hint',320,async({p,button,submit,state,value,snap} )=>{
  await submit('7.8');await button('別の問題を試す');await submit('4.2');
  await button('手がかりを見る');await value.waitFor({state:'hidden'});await snap('guide');
  const link=p.locator('.actions a').first();
  assert.equal(new URL(await link.getAttribute('href')).hash,'#decimal-division/1');
  assert.equal((await state()).answers.at(-1).result,'held');
  if(external){
    const [page]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
    try{await page.getByText(/二つの数を同じ倍率で動かす/).first().waitFor();}
    finally{await page.close();}
  }
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+'-retry-1');
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
