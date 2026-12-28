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
const code='G5RATIO',external=process.argv.includes('--external');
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
 const figure=async(unit,ratio,known)=>{
   await svg.waitFor();
   assert.equal(await p.locator('#answer-unit').innerText(),unit);
   assert.equal(await value.getAttribute('inputmode'),'decimal');
   assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
   const bars=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>r.width.baseVal.value));
   if(ratio){
     assert.equal(bars.length,2);
     assert.ok(Math.abs(bars[0]/bars[1]-ratio)<1e-6);
   }else assert.equal(bars.length,0);
   assert.ok((await svg.locator('text').allTextContents()).includes(known));
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),stage=[6,7,6,5][index];
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#percentage-ratio/'+stage);
   assert.equal(url.searchParams.get('topic'),stage===6?'s5-base':'s5-part');
   assert.equal(url.searchParams.get('via'),'checkup');
   if(stage!==6)assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,'#percentage-ratio/6');
   assert.equal(await svg.locator('line').count(),[5,4,5,11][index]);
   const story=p.locator('.actions a[href$="#watch/findbase"]');
   if(process.argv.includes('--findbase'))assert.equal(await story.count(),1);
   if(!visit)return;
   const visits=[];
   if(external&&(!process.env.BASE_STAGE||Number(process.env.BASE_STAGE)===stage))visits.push(links.first());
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
         assert.ok(page.url().endsWith('#watch/findbase'));
         await page.locator('#filmNext').press('Enter');await page.locator('#filmNext').press('Enter');
         await page.waitForTimeout(600);
       }else{
         await tap('ん？ 図とヒントを見る');
         const [expr,n]=({6:['110 ÷ 1.25','88'],7:['100 × 0.85','85'],5:['76 × 0.25','19']})[stage];
         await tap(expr);await page.locator('#g5-value').fill(n);
         await tap('たしかめる');await page.getByText('できました。',{exact:true}).first().waitFor();
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }
       const target=link===story?'findbase':stage;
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
 ['multiply','12',2,'72','36'],['complement','50',3,'30','192']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure('cm',40/60,'30 cm');
  for(const bad of ['75cm','30÷0.4','1/2','40%']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure('cm',1/1.2,'60 cm');else await figure('%',30/70,'30%');
  await submit(b);await snap('repeat');await figure('cm',0,'48 cm');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure('cm',1/0.8,'44 cm');
  await submit('５５');await snap('transfer');await figure('cm',0,'32 cm');
  await submit('40','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure('cm',0,'63 cm');await submit('42');await figure('cm',1/0.35,'80 cm');await value.fill('28');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'28');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure('cm',0,'72 cm');
  await submit(pos===2?'60':'86.4');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['12','50','36'],['50','70','192'],['12','72','192'],['50','30','36'],['12','60','36'],['50','100','192']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'12':'50');
  if(stage===3){await submit('75');await button('別の問題を試す');await submit('55');}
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
