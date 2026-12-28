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
const code='G3B3BIGCALC',external=process.argv.includes('--external');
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
   await value.waitFor();assert.equal(await value.getAttribute('inputmode'),'numeric');
   if(['5','10','4','9'].includes(n))assert.equal(await p.locator('#answer-unit').innerText(),'こ');
   else if(['4224','6412'].includes(n))assert.equal(await p.locator('#answer-unit').innerText(),'まい');
   else assert.equal(await p.locator('#answer-unit').count(),0);
   await value.fill(n);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(stage,lesson)=>{
   await button('練習を選ぶ');await svg.waitFor();await snap('guide');
   assert.match(await svg.getAttribute('aria-label'),/一が5こ/);
   const links=p.locator('.actions a');
   assert.equal(new URL(await links.nth(0).getAttribute('href')).hash,'#written/'+stage);
   assert.equal(await links.nth(1).getAttribute('href'),'https://yggdrasilw-spec.github.io/suji-ninshiki/hikizan_hissan.html');
   assert.equal(new URL(await links.nth(2).getAttribute('href'),base).hash,'#watch/'+lesson);
   for(const i of external?[0,1,2]:[2]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     try{
       if(i===0)await page.getByText(/0の 位を またいで くり下げる/).first().waitFor();
       if(i===1){
         await page.waitForLoadState('load');
         await page.setViewportSize({width:844,height:390});
         await page.getByText('305－148',{exact:true}).tap();
         assert.equal(await page.locator('#inp-a').inputValue(),'305');
         assert.equal(await page.locator('#inp-b').inputValue(),'148');
         const target=route==='hundreds'?/ひゃくのくらいから くり下げる/:/じゅうのくらいから 1 くり下げる/;
         const heading=page.locator('#step-title-text');
         for(let n=0;n<16&&!target.test(await heading.innerText());n++){
           await page.locator('#btn-next').tap();
           await page.locator('#step-num').filter({hasText:new RegExp('^'+(n+2)+'$')}).waitFor({timeout:4000});
         }
         assert.match(await heading.innerText(),target);
       }
       if(i===2){await page.locator('#filmCaption').waitFor();assert.equal(new URL(page.url()).hash,'#watch/'+lesson);}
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
 ['hundreds','4,425',2,'5','3445',7,'subpen'],['tens','4335',3,'10','3355',7,'subpen']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary})=>{
  await snap('first');assert.doesNotMatch(await p.locator('main').innerText(),/くずし|百の数|4325/);
  for(const bad of ['4603−278','1.4','1,08','ー']){
    await value.fill(bad);await button('回答を記録');
    await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await value.fill(b+'こ');await button('回答を記録');
  await p.locator('#value[aria-invalid=true]').waitFor();assert.equal((await state()).answers.length,1);
  assert.match(await svg.getAttribute('aria-label'),pos===2?/百が空らん/:/十が空らん/);
  const cells=await svg.locator('text').evaluateAll(nodes=>nodes.map(t=>[+t.getAttribute('x'),+t.getAttribute('y'),t.textContent]));
  assert.deepEqual(cells.filter(c=>c[1]===56).map(c=>c[2]),pos===2?['5','0','4']:['6','10','2']);
  assert.deepEqual(cells.filter(c=>c[1]===149).map(c=>c[2]),pos===2?['□','10','4']:['6','□','12']);
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary');await guide(stage,lesson);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await submit('６，１７４');await snap('transfer');await submit('4224','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('9127');await value.fill('6412');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'6412');await button('回答を記録');await next();
  assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit('８１３６',pos===2?undefined:'support');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['4425','4','3445'],['4335','9','3355']])await session('counter'+a,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
await session('hint',320,async({button,svg,state,value})=>{
  await button('手がかりを見る');await value.waitFor({state:'hidden'});await svg.waitFor();
  assert.match(await svg.getAttribute('aria-label'),/一が5こ/);
  assert.equal((await state()).answers[0].result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+'-5');
});
await session('tens-hint',320,async({p,button,svg,submit,state,value})=>{
  await submit('4335');await button('手がかりを見る');await value.waitFor({state:'hidden'});
  assert.match(await svg.getAttribute('aria-label'),/十が空らん/);
  assert.equal(new URL(await p.locator('.actions a').first().getAttribute('href')).hash,'#written/7');
  assert.equal((await state()).answers.at(-1).result,'held');
});
await session('story-hint',320,async({p,button,submit,state,value,snap} )=>{
  await submit('4325');await button('別の問題を試す');await submit('6174');
  await button('手がかりを見る');await value.waitFor({state:'hidden'});await snap('guide');
  const links=p.locator('.actions a');
  assert.equal(new URL(await links.first().getAttribute('href')).hash,'#written/8');
  assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,'#watch/addpen');
  assert.equal(await links.count(),2);assert.equal((await state()).answers.at(-1).result,'held');
  if(external)for(const i of [0,1]){
    const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
    try{
      if(i===0)await page.getByText(/のこりか 合わせた 数かを 考える/).first().waitFor();
      else await page.locator('#filmCaption').waitFor();
      if(dir)await page.screenshot({path:path.join(dir,code+'-story-destination'+i+'.png')});
    }finally{await page.close();}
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
