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
   if(!live&&external&&process.env.LECTURE_PRACTICE_ROOT&&url.startsWith('https://yggdrasilw-spec.github.io/sansu-hitotsuzutsu/')){
     const name=new URL(url).pathname.slice('/sansu-hitotsuzutsu/'.length)||'index.html';
     if(r.request().method()!=='GET'||!/^[a-zA-Z0-9_.-]+$/.test(name)||name.includes('..'))return r.abort();
     return r.fulfill({path:path.join(process.env.LECTURE_PRACTICE_ROOT,name)});
   }
   const allowed=url.startsWith(new URL('../',base).href)||(external&&(live||!process.env.LECTURE_PRACTICE_ROOT)&&url.startsWith('https://yggdrasilw-spec.github.io/'));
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
const code='LENDIFF',external=process.argv.includes('--external');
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
 const radio=v=>p.locator('input[name=choice][value="'+v+'"]');
 const submit=async(v,mode)=>{
   if(await value.count())await value.fill(v);else await radio(v).check();
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();await next();
 };
 const figure=async(x,a,y,b,vertical=false)=>{
   await svg.waitFor();
   const bars=await svg.locator('rect').evaluateAll(rows=>rows.map(el=>['x','y','width','height'].map(k=>Number(el.getAttribute(k)))));
   assert.equal(bars.length,a+b);
   const size=bars[0][2];
   const start=vertical?200:(300-Math.max(x+a,y+b)*size)/2;
   for(const [i,row] of [bars.slice(0,a),bars.slice(a)].entries()){
     const first=i?y:x;
     for(const [j,r] of row.entries()){
       const n=first+j;
       assert.deepEqual(r,vertical?[91+i*92,start-(n+1)*size,size,size]:[start+n*size,10+i*(size+11),size,size]);
     }
   }
   if(await value.count()){
     assert.equal(await value.getAttribute('inputmode'),'numeric');
     assert.equal(await p.locator('#answer-unit').innerText(),'こぶん');
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a[href*="sansu-hitotsuzutsu"]'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#length/3');
   assert.equal(url.searchParams.get('topic'),'tb-me1-length-compare');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await svg.locator('rect').count(),20);
   assert.equal((await svg.locator('text').allTextContents()).at(-1),'6こぶん');
   const msg=await p.locator('body').innerText();
   assert.match(msg,/おなじ こまを おいて/);
   if(index===0)assert.match(msg,/ながい ほうは 8こぶん/);
   if(index===1)assert.match(msg,/したの テープを ひだりに/);
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/lengthgap"]');
   const requireLesson=live||process.argv.includes('--lesson');
   if(requireLesson){
     assert.match(await story.innerText(),/はしを そろえて/);
     assert.ok(msg.includes('総チェックの タブに もどってください'));
   }
   if(!visit)return;
   const pathsToCheck=await story.count()?[['lengthgap',story,['ひだりの はしを そろえます。','おなじ ぶんを かくします。','あが 2こぶん ながい。','ちがいは 2こぶん。']]]:[];
   for(const [id,link,captions] of pathsToCheck){
     const [film]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
     try{
       const caption=film.locator('#filmCaption');
       await caption.waitFor();
       assert.equal(film.url(),new URL('../tutor-lab/?from=checkup#watch/'+id,base).href);
       for(const [i,text] of captions.entries()){
         await film.locator('#filmNext').press('Enter');
         await film.getByText(text,{exact:true}).first().waitFor();
         assert.equal(await caption.innerText(),text);
         if(dir&&i>0)await film.screenshot({path:path.join(dir,code+'-'+route+'-'+id+i+'.png')});
       }
     }finally{await film.close();}
     await p.reload();await story.waitFor();
     assert.deepEqual((await state()).answers,prior);
     assert.equal((await state()).practice.at(-1).kind,'link_opened');
     console.log('lesson',id,route);
   }
   if(!external)return;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(90000);
   try{
     const hit=id=>page.locator('#length-'+id).tap();
     for(let i=0;i<3;i++)await hit('model');
     await hit('begin');
     for(const n of [5,3]){
       for(let i=0;i<n;i++)await hit('add');
       await hit('check');
     }
     await hit('choice-a');await hit('check');
     await hit('lineUp');
     const edges=await page.locator('.length-strip').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().left));
     assert.equal(edges.length,2);
     assert.ok(Math.abs(edges[0]-edges[1])<0.15);
     await page.locator('#length-cover').press('Enter');
     assert.equal(await page.locator('.length-tile-covered').count(),6);
     assert.equal(await page.locator('.length-tile:not(.length-tile-covered)').count(),2);
     await page.locator('#length-value').fill('２');
     await hit('check');await page.locator('#length-next').waitFor();
     await page.reload();await page.locator('#length-next').waitFor();
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-done.png'),fullPage:true});
     console.log('practice',route,url.hash);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure,radio});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['longer','７',2,'6','8'],['endpoint','1',3,'3','2']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(0,7,4,4);
  for(const bad of ['3こぶん','3/1','3.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+pos);await snap('probe');
  if(pos===2)await figure(4,2,0,6);
  else {await figure(3,5,0,5);assert.deepEqual(await p.locator('input[name=choice]').evaluateAll(rs=>rs.map(r=>r.value)),['3','0','5']);}
  await submit(b);await snap('repeat');await figure(3,3,0,8);
  await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await radio(1).waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(0,5,3,4);
  await submit('1');await snap('transfer');await figure(2,3,0,7,true);
  await submit('４','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(1).waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(0,8,4,5);
  await submit('3');await figure(0,7,4,2,true);await value.fill('5');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'5');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'7');await snap('later');await figure(0,2,1,2);await submit(pos===2?'0':'1');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['7','4','8'],['1','0','2'],['7','6','2'],['1','3','8'],['7','6','5'],['1','3','5'],['7','0','8']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'7':'1');
  if(stage===3){await submit('3');await button('別の問題を試す');await submit('1');}
  await button('手がかりを見る');await guide(2,stage===3);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await radio(1).waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary,figure,snap,submit})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();
   if(mode!=='unsure'){
     await snap('short');
     if(mode==='reading')await figure(4,2,0,6);
     await submit(mode==='reading'?'4':'0');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(records[1].component);assert.equal(records.length,2);
   }
   assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
