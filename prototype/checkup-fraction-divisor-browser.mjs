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
const code='G6FDIV',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const num=p.locator('#numerator'),den=p.locator('#denominator'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=bounds.width&&r.y>=0&&r.y+r.height<=bounds.height;});
   }),'clipped digit');
 };
 const fill=async s=>{const [n,d]=s.split('/');await num.fill(n);await den.fill(d);};
 const submit=async(s,mode)=>{
   await num.waitFor();const id=(await state()).active;
   const length=[code+'-6',code+'-retry-2'].includes(id);
   for(const input of [num,den])assert.equal(await input.getAttribute('inputmode'),'numeric');
   if(length)assert.equal(await p.locator('#answer-unit').innerText(),'本分');
   else assert.equal(await p.locator('#answer-unit').count(),0);
   await fill(s);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async stage=>{
   await svg.waitFor();await snap('guide');
   const link=p.locator('.actions a').first(),url=new URL(await link.getAttribute('href'),base);
   assert.equal(url.hash,'#fraction-divide/'+stage);
   assert.equal(url.searchParams.get('via'),'checkup');assert.match(await link.getAttribute('rel'),/noreferrer/);
   assert.match(await svg.getAttribute('aria-label'),stage===4?/10 分の 3 わる 5 分の 2/:stage===5?/12 分の 5 わる 6 分の 5/:/15 分の 4 メートル/);
   if(!external)return;
   const prior=(await state()).answers;
   const [page]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
   const tap=name=>page.getByRole('button',{name,exact:true}).tap();
   try{
     await page.getByText(({4:'割る数だけ逆数にする',5:'かけ算で商を確かめる',7:'場面からわり算を選ぶ'})[stage],{exact:true}).first().waitFor();
     if(stage===4)await tap('割られる数（左）');
     if(stage===5)await page.locator('#fo-value').fill('5/6');
     if(stage===7)await tap('×');
     await tap('たしかめる');
     if(stage!==5)await tap('ヒント');
     await page.getByText(stage===4?/元の量を表す左の数/:stage===5?/求めた商に割る数をかけると/:/何組分か/).first().waitFor();
     if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+stage+'.png'),fullPage:true});
     console.log('opened',stage);
   }finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,num,den,svg,summary,fill,snap,submit,guide});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c,stage] of [
 ['factor','９/２２',2,'3/5','12/7',4],['check','33/24',3,'5/13','21/25',5]
])await session(route,pos===2?320:390,async({p,num,den,button,next,state,fill,svg,snap,submit,guide,summary})=>{
  await snap('first');assert.doesNotMatch(await p.locator('main').innerText(),/逆数|左右の数/);
  assert.equal(await num.getAttribute('placeholder'),'分子');assert.equal(await den.getAttribute('placeholder'),'分母');
  for(const bad of ['1/0','３/','4.1/2','1/3本分']){
    await fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  assert.match(await svg.getAttribute('aria-label'),pos===2?/12 分の 7 かける 空らん/:/商 かける 空らん/);
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary');await button('練習を選ぶ');await guide(stage);
  await button('元の内容を別の問題で確かめる');await num.waitFor();await snap('new');
  await fill('63/42');await button('整数・小数で入力する');await p.locator('#value').waitFor();
  if(pos===2){
    await button('分数で入力する');assert.equal(await num.inputValue(),'63');assert.equal(await den.inputValue(),'42');
  }else await p.locator('#value').fill('１．５');
  await button('回答を記録');await next();await snap('transfer');
  const widths=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>r.width.baseVal.value));
  assert.ok(Math.abs(widths[0]/widths[1]-4/7)<0.00001);
  await submit('4/7','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await num.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('5/6');await fill('4/3');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await num.waitFor();
  assert.equal(await num.inputValue(),'4');assert.equal(await den.inputValue(),'3');await button('回答を記録');await next();
  assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await num.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit('28/60',pos===2?undefined:'support');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['9/22','5/3','12/7'],['11/8','2/3','21/25'],['11/8','3/2','21/25'],['9/22','3/5','21/25'],['22/9','3/5','7/12']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [4,5,7])await session('hint'+stage,320,async({button,state,num,submit,guide})=>{
  if(stage===5)await submit('11/8');
  if(stage===7){await submit('8/11');await button('別の問題を試す');await submit('3/2');}
  await button('手がかりを見る');await num.waitFor({state:'hidden'});await guide(stage);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await num.waitFor();
  assert.equal((await state()).active,code+(stage===7?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
