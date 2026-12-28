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
const code='G5B4PERAREA',external=process.argv.includes('--external');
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
 const figure=async(unit,areas,totals,table=false)=>{
   await svg.waitFor();
   const labels=await svg.locator('text').allTextContents();
   const cells=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>[+r.getAttribute('width'),+r.getAttribute('height'),+r.getAttribute('y')]));
   assert.equal(cells.length,table?0:areas.reduce((a,b)=>a+b));
   for(const [j,a] of areas.entries()){
     assert.ok(labels.includes(a+' m²'));assert.ok(labels.includes(totals[j]+' '+unit));
     if(!table)assert.equal(cells.filter(([w,h,y])=>w===h&&w===19&&y===55+46*j).length,a);
   }
   if(areas.length===1){
     assert.equal(await p.locator('#answer-unit').innerText(),unit);
     assert.equal(await value.getAttribute('inputmode'),'decimal');
   }else assert.equal(await p.locator('input[name=choice]').count(),Math.max(3,areas.length));
   assert.equal(await p.getByRole('button',{name:/（保留）/}).count(),1);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),stage=[2,1,2,1][index];
   for(const [i,n] of [stage,3-stage].entries()){
     const url=new URL(await links.nth(i).getAttribute('href'),base);
     assert.equal(url.hash,'#unit-speed/'+n);assert.equal(url.searchParams.get('topic'),'s5-unit');
     assert.equal(url.searchParams.get('via'),'checkup');
   }
   assert.equal(await svg.locator('rect[fill="#ffedac"]').count(),2);
   assert.equal(await svg.locator('circle').count(),[12,9,10,10][index]);
   const counts=await svg.evaluate(el=>[...el.querySelectorAll('rect')].map(r=>{const box=r.getBBox();return [...el.querySelectorAll('circle')].filter(c=>{const p=c.getBBox();return p.x>=box.x&&p.x+p.width<=box.x+box.width&&p.y>=box.y&&p.y+p.height<=box.y+box.height;}).length;}));
   assert.deepEqual(counts,[[3,3,2,2,2],[1,1,1,2,2,2],[2,2,2,2,2],[2,2,2,2,2]][index]);
   const story=p.locator('.actions a[href$="#watch/yardrate"]');
   if(process.argv.includes('--yardrate'))assert.equal(await story.count(),1);
   if(!visit)return;
   const visits=[];
   if(external&&index<2&&(!process.env.DENSITY_STAGE||Number(process.env.DENSITY_STAGE)===stage))visits.push(links.first());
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
         assert.ok(page.url().endsWith('#watch/yardrate'));
         await page.locator('#filmNext').press('Enter');await page.locator('#filmNext').press('Enter');
         await page.waitForTimeout(600);
       }else{
         await tap('ん？ 図とヒントを見る');
         if(stage===1){
           await tap('Aに 1人 入れる');await tap('Bに 1人 入れる');await tap('Bに 1人 入れる');await tap('B');
         }else{await tap('18 ÷ 6');await page.locator('#g5-value').fill('3');}
         await tap('たしかめる');await page.getByText('できました。',{exact:true}).first().waitFor();
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }
       const target=link===story?'yardrate':stage;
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
 ['total','1',2,'2','3'],['small','2',3,'1','1']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio,choose})=>{
  await snap('first');await figure('本',[8,3,5],[24,6,20]);
  await button('回答を記録');assert.equal((await state()).answers.length,0);
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure('本',[4,6],[12,12]);else await figure('本',[5,5],[10,15]);
  await submit(b);await snap('repeat');await figure('人',[3,4,9],[9,16,18],true);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure('人',[7],[21]);
  for(const bad of ['3人','21÷7','1/2']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,3);
  }
  await submit('３');await snap('transfer');await figure('本',[6,9,4,2],[30,36,8,6],true);
  await submit('1','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure('本',[9],[45]);await submit('5');await figure('人',[9,7,2,3],[27,14,2,12]);await choose(4);await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await radio(4).waitFor();
  assert.ok(await radio(4).isChecked());
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await radio(2).waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure('本',[8,5,4,7],[32,30,12,35],true);
  await submit(pos===2?'2':'4');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['1','1','3'],['2','3','1'],['1','2','1'],['2','1','3'],['1','3','3'],['2','2','1']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'1':'2');
  if(stage===3){await submit('3');await button('別の問題を試す');await submit('3');}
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
