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
const code='G5B4SPEED',external=process.argv.includes('--external');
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
   await p.locator('#value,input[name=choice]').first().waitFor();
   if(await value.count())await value.fill(v);else await choose(v);
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();await next();
 };
 const figure=async(unit,ratio)=>{
   await svg.waitFor();
   if(unit){
     assert.equal(await p.locator('#answer-unit').innerText(),unit);
     assert.equal(await value.getAttribute('inputmode'),'decimal');
     assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
   }else assert.equal(await p.locator('input[name=choice]').count(),3);
   if(ratio){
     const [l,m,r]=await svg.locator('circle').evaluateAll(es=>es.map(e=>e.cx.baseVal.value));
     assert.equal((m-l)/(r-l),ratio);
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),stage=[8,5,8,7][index];
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#unit-speed/'+stage);
   assert.equal(url.searchParams.get('topic'),stage===5?'s5-speed':'tb-r5-speed-three');
   assert.equal(url.searchParams.get('via'),'checkup');
   if(stage!==8)assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,'#unit-speed/8');
   assert.equal(await svg.locator('line').count(),[7,6,7,6][index]);
   const story=p.locator('.actions a[href$="#watch/triptime"]');
   if(process.argv.includes('--triptime'))assert.equal(await story.count(),1);
   if(!visit)return;
   const visits=[];
   if(external&&(!process.env.TRIP_STAGE||Number(process.env.TRIP_STAGE)===stage))visits.push(links.first());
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
         assert.ok(page.url().endsWith('#watch/triptime'));
         await page.locator('#filmNext').press('Enter');await page.locator('#filmNext').press('Enter');
         await page.waitForTimeout(600);
       }else{
         await tap('ん？ 図とヒントを見る');
         const [expr,n]=({8:['1595 ÷ 55','29'],5:['40 ÷ 8','5'],7:['4 × 8','32']})[stage];
         await tap(expr);await page.locator('#g5-value').fill(n);
         await tap('たしかめる');await page.getByText('できました。',{exact:true}).first().waitFor();
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }
       const target=link===story?'triptime':stage;
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+target+'.png')});
       console.log('opened',route,target);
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
 ['multiply','1',2,'3','2'],['reverse','3',3,'０．２５','1']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure();
  await button('回答を記録');assert.equal((await state()).answers.length,0);
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(pos===3?'m/s':null);
  await submit(b);await snap('repeat');await figure(null,0.5);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure('秒');
  for(const bad of ['10秒','80÷8','1/2']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,3);
  }
  await submit('１０');await snap('transfer');await figure('m');
  await submit('240','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure('分');await submit('6');await figure('m');await value.fill('45');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'45');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure('秒',0.75);
  await submit(pos===2?'０．７５':'48');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['1','1','2'],['3','4','1'],['1','3','1'],['3','0.25','2'],['1','2','2'],['3','256','1']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'1':'3');
  if(stage===3){await submit('2');await button('別の問題を試す');await submit('10');}
  await button('手がかりを見る');await guide(stage,stage===3);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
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
