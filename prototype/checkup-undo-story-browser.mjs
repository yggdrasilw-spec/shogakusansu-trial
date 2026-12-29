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
const code='ADDUNDO',external=process.argv.includes('--external');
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
 const figure=async(n,k,known=false)=>{
   await svg.waitFor();
   const centers=await svg.locator('circle').evaluateAll(c=>c.map(d=>d.cx.baseVal.value));
   assert.equal(centers.filter(x=>x<107).length,known?n-k:0);
   assert.equal(centers.filter(x=>x>193).length,n);
   assert.deepEqual(await svg.locator('rect').evaluateAll(rs=>rs.map(r=>r.width.baseVal.value)),[104,104]);
   assert.deepEqual(await svg.locator('text').allTextContents(),['はじめ','いま',(known?n-k:'□')+'こ',k+'こ','入れた',n+'こ']);
   if(!known){
     assert.equal(await value.getAttribute('inputmode'),'numeric');
     assert.equal(await p.locator('#answer-unit').innerText(),'こ');
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#diagram/3');
   assert.equal(url.searchParams.get('topic'),'tb-o2-addsub-properties');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await svg.locator('circle').count(),18);
   assert.equal(await svg.locator('circle[fill="#ffce70"]').count(),8);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(index===0?'9この 中に':index===1?'のこった 5こ':'5 ＋ 4 ＝ 9'));
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/backpart"]');
   const requireLesson=live||process.argv.includes('--lesson');
   if(requireLesson){
     assert.match(await story.innerText(),/入れた たま/);
     assert.ok(msg.includes('総チェックの タブに もどってください'));
   }
   if(!visit)return;
   const pathsToCheck=await story.count()?[['backpart',story,['ふえた 分は 中に あります。','その 分だけ 外します。','はじめは 5こ。','足して 今の 数に もどりました。']]]:[];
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
   page.setDefaultTimeout(40000);
   try{
     const hit=id=>page.locator('#diagram-'+id).tap({timeout:12000});
     await page.locator('#diagram-intro-next, #diagram-whole-2').first().waitFor();
     for(let j=0;j<4&&await page.locator('#diagram-intro-next').isVisible();j++)await hit('intro-next');
     await hit('whole-2');await hit('check');
     for(const [i,role] of [2,0,1].entries()){await hit('card-'+role);await hit('slot-'+i);}
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-boxes.png'),fullPage:true});
     await hit('check');await page.reload();
     await hit('equation-0');await hit('check');
     await page.locator('#diagram-number').fill('7');await page.locator('#diagram-number').press('Enter');
     await page.locator('#diagram-next').waitFor({timeout:9000});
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
 ['add','１４',2,'10','16'],['change','3',3,'3','6']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(11,3);
  for(const bad of ['8こ','8/1','8.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+pos);await snap('probe');
  if(pos===2)await figure(8,2);else assert.deepEqual(await p.locator('.meaning-choices label span').allTextContents(),['13こ','3こ','5こ']);
  await submit(b);await snap('repeat');assert.equal(await p.locator('svg[role=img]').count(),0);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await radio(3).waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(14,5,true);assert.equal(await radio(3).locator('..').innerText(),'14 − 5');
  await submit('3');await snap('transfer');assert.equal(await p.locator('#answer-unit').innerText(),'こ');
  await submit('６','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(1).waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(11,7,true);assert.equal(await radio(1).locator('..').innerText(),'11 − 7');
  await submit('1');await value.fill('12');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'12');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'7');await snap('later');await submit(pos===2?'7':'8');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['14','6','16'],['3','2','6'],['14','10','6'],['3','3','16'],['14','10','4'],['3','3','4'],['11','10','16']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'14':'3');
  if(stage===3){await submit('8');await button('別の問題を試す');await submit('3');}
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
     if(mode==='reading')await figure(8,2);
     await submit(mode==='reading'?'6':'2');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(records[1].component);assert.equal(records.length,2);
   }
   assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
