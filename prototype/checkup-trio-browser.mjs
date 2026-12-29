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
const code='ADDTRIO',external=process.argv.includes('--external');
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
 const figure=async(a,b,c)=>{
   await svg.waitFor();
   assert.deepEqual(await svg.locator('text').allTextContents(),['はじめ',a+'まい','もらう',b+'まい','また もらう',c+'まい']);
   for(const [i,n] of [a,b,c].entries()){
     const cards=svg.locator('rect[width="16"]');
     assert.equal(await cards.evaluateAll((rs,i)=>rs.filter(r=>Math.floor(r.x.baseVal.value/100)===i).length,i),n);
   }
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.locator('#answer-unit').innerText(),'まい');
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#three/1');
   assert.equal(url.searchParams.get('topic'),'s1-three-add');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await svg.locator('rect[width="16"]').count(),7);
   assert.deepEqual((await svg.locator('text').allTextContents()).slice(-2),[index===1?'もらった 5まい':'とちゅう 4まい','ぜんぶで 7まい']);
   assert.deepEqual(await svg.locator('line').nth(1).evaluate(l=>[l.x1.baseVal.value,l.x2.baseVal.value]),index===1?[105,295]:[5,195]);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(['4まいは とちゅう','はじめの 2まいも','つぎは 4まいから'][index]));
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/twoarrivals"]');
   const requireLesson=live||process.argv.includes('--lesson');
   if(requireLesson){
     assert.match(await story.innerText(),/とちゅうと さいご/);
     assert.ok(msg.includes('総チェックの タブに もどってください'));
   }
   if(!visit)return;
   const pathsToCheck=await story.count()?[['twoarrivals',story,['2まい もらって 5まい。','つぎは 5から はじめます。','あと 1まい もらいます。','さいごは 6まい。']]]:[];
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
     const hit=id=>page.locator('#three-'+id).tap();
     await hit('modelstep');await hit('modelstep');await hit('modelclose');
     for(const k of [0,1,2])await hit('trace-'+k);
     await hit('check');
     const move=()=>page.locator('.three-tray').nth(1).locator('button').first().tap();
     await move();await hit('check');
     const input=async n=>{await page.fill('#three-value',n);await hit('check');};
     await input('８');await page.reload();
     await page.locator('.three-middle strong').waitFor();
     assert.equal(await page.locator('.three-middle strong').innerText(),'8');
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-middle.png'),fullPage:true});
     await hit('plus');await hit('check');await move();await move();await hit('check');
     await input('10');await page.waitForSelector('#three-next');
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
 ['middle','６',2,'3','7'],['gain','5',3,'1','3']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(4,2,3);
  for(const bad of ['9まい','9/1','9.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+pos);await snap('probe');
  if(pos===2)await figure(2,1,4);else assert.deepEqual(await p.locator('.meaning-choices label span').allTextContents(),['9まい','10まい','4まい']);
  await submit(b);await snap('repeat');assert.equal(await p.locator('svg[role=img]').count(),0);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await radio(3).waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  assert.equal(await radio(3).locator('..').innerText(),'5 ＋ 1');
  await submit('3');await snap('transfer');assert.equal(await p.locator('#answer-unit').innerText(),'まい');
  await submit('７','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(1).waitFor();assert.equal((await state()).active,code+'-retry-1');
  assert.equal(await radio(1).locator('..').innerText(),'6 ＋ 2');
  await submit('1');await value.fill('10');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'10');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'7');await snap('later');await submit(pos===2?'8':'7');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['6','7','7'],['5','2','3'],['6','3','3'],['5','1','7'],['6','3','8'],['5','1','8'],['4','3','7']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'6':'5');
  if(stage===3){await submit('9');await button('別の問題を試す');await submit('3');}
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
     if(mode==='reading')await figure(2,1,4);
     await submit(mode==='reading'?'7':'2');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(records[1].component);assert.equal(records.length,2);
   }
   assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
