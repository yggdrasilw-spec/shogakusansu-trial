import {previewServer} from './serve-checkup.mjs';
import {createRequire} from 'node:module';
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE);
const srv=previewServer(undefined,process.env.CHECKUP_PREVIEW_DOCS||fileURLToPath(new URL('../docs/',import.meta.url)));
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
const code='G6PLOT',external=process.argv.includes('--external');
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
 const figure=async(col,row,dx,dy,unit='L',all=false)=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
   assert.equal(await p.locator('#answer-unit').innerText(),unit);
   const pos=await svg.locator('circle').evaluate(el=>[el.cx.baseVal.value,el.cy.baseVal.value]);
   assert.deepEqual(pos,[col?49+30*col:125,216-30*row]);
   const labels=await svg.locator('text').evaluateAll(ts=>ts.map(t=>[t.textContent,t.x.baseVal[0].value,t.y.baseVal[0].value]));
   for(let j=0;j<=6;j++){
     if(all||j%(col?2:3)===0)assert.ok(labels.some(([v,x,y])=>x===(col?39:115)&&y===222-j*30&&Number(v)===dy*j));
     if(col&&j&&(dx===1||j%2===0))assert.ok(labels.some(([v,x,y])=>x===49+j*30&&y===240&&Number(v)===dx*j));
   }
   if(!col)assert.ok(!labels.some(([v])=>v===String(row*dy)),'scale probe must require reading an unlabelled tick');
   const line=svg.locator('line[stroke-width="3"]');
   if(col){
     const [x,y,a,b]=await line.evaluate(el=>[el.x1,el.y1,el.x2,el.y2].map(k=>k.baseVal.value));
     assert.deepEqual([x,y],[49,216]);assert.ok(Math.abs((a-x)*row-(y-b)*col)<0.001);
     assert.ok(a<=229&&b>=36&&a>=pos[0]&&b<=pos[1]);
   }else assert.equal(await line.count(),0);
   assert.equal(await svg.locator('[stroke-dasharray]').count(),0);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   const stage=index===1?'line-graph/6':'proportional-change/4';
   assert.equal(url.hash,'#'+stage);
   assert.equal(url.searchParams.get('topic'),index===1?'tb-d4-line-read':'s6-proportion');
   assert.equal(url.searchParams.get('via'),'checkup');
   if(index===1)assert.ok((await links.nth(1).getAttribute('href')).endsWith('#proportional-change/4'));
   assert.equal(await svg.locator('[stroke-dasharray]').count(),2);
   const story=p.locator('.actions a[href$="#watch/waterline"]');
   if(process.argv.includes('--waterline'))assert.equal(await story.count(),1);
   if(!visit)return;
   const visits=[];
   if(external&&index<2)visits.push(links.first());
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
         assert.ok(page.url().endsWith('#watch/waterline'));
         await page.locator('#filmNext').press('Enter');await page.locator('#filmNext').press('Enter');
         await page.waitForTimeout(600);
       }else{
         if(index===0){
           await page.locator('tr button').nth(3).tap();await tap('たしかめる');
           await page.getByText('数字で場所を選ぶ',{exact:true}).tap();
           for(const [axis,n] of [['横','3'],['縦','6']])await page.locator('#g6-coordinate-'+axis).selectOption({label:n});
           await tap('この場所に置く');await tap('たしかめる');
           await page.locator('input:visible').first().fill('2');await tap('たしかめる');
           await page.getByText(/できました/).first().waitFor();
         }else{
           await page.getByRole('button',{name:/見本を なぞる/}).first().tap();
           await page.getByText(/1目盛りは 2こ/).first().waitFor();
           await page.getByRole('button',{name:/見本を なぞる/}).first().tap();
         }
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }
       const target=link===story?'waterline':stage.replace('/','-');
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
 ['axis','2',2,'5','4'],['ticks','5',3,'4','3']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure(2,5,1,3);
  for(const bad of ['15L','2分','1/2','1.5']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(5,3,1,3,'L',true);else await figure(0,4,0,4);
  await submit(b);await snap('repeat');await figure(4,3,1,6);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(3,4,1,2);
  await submit('８');await snap('transfer');await figure(3,2,2,5,'分');
  await submit('6','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(4,5,1,5);await submit('25');await figure(5,4,2,3,'分');await value.fill('10');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'10');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(3,5,1,4);
  await submit(pos===2?'20':'5');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['2','9','4'],['5','16','3'],['2','5','3'],['5','4','4'],['2','3','4'],['5','12','3']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'2':'5');
  if(stage===3){await submit('15');await button('別の問題を試す');await submit('8');}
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
