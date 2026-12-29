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
const earlySwaps=[];
const code='ADDSWAP',external=process.argv.includes('--external');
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
 const figure=async(a,b,left=false)=>{
   await svg.waitFor();
   assert.deepEqual(await svg.locator('text').allTextContents(),[String(a),String(b),left?'□':String(b),left?String(a):'□','＋','＋']);
   const circles=await svg.locator('circle').evaluateAll(rs=>rs.map(r=>[r.cx.baseVal.value,r.cy.baseVal.value]));
   for(const [i,n] of [a,b,left?0:b,left?a:0].entries())
     assert.equal(circles.filter(([x,y])=>(x>150?1:0)+(y>100?2:0)===i).length,n);
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.equal(await p.locator('#answer-unit').count(),0);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   assert.match(await p.locator('.actions a').first().getAttribute('href'),/#watch\/swapadd$/);
   const links=p.locator('.actions a[href*="g2-inverse-parts"]'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#g2-inverse-parts/1');
   assert.equal(url.searchParams.get('topic'),'tb-o2-add-exchange');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await svg.locator('circle').count(),12);
   assert.deepEqual(await svg.locator('text').allTextContents(),['4','2','2','4','＋','＋','ぜんぶで 6こ']);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes(['6こは ぜんぶ','もう 左に','どちらも ぜんぶ'][index]));
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/swapadd"]');
   const requireLesson=live||process.argv.includes('--lesson');
   if(requireLesson){
     assert.match(await story.innerText(),/二つの まとまり/);
     assert.ok(msg.includes('総チェックの タブに もどってください'));
   }
   if(!visit)return;
   const pathsToCheck=await story.count()?[['swapadd',story,['まとまりの まま 動かします。','青は 右へ。黄色は 左へ。','＋は そのまま。','順番が かわっても 7こ。','青の 2こを とると 5こ。']]]:[];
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
     const act=id=>page.locator('[data-action="'+id+'"]').tap();
     const input=(id,value)=>page.locator('[data-answer="'+id+'"]').fill(value);
     await page.locator('[data-action="intro"],[data-action="inverse-1"]').first().waitFor();
     for(let j=0;j<2&&await page.locator('[data-action="intro"]').isVisible();j++)await act('intro');
     const parts=page.locator('.g2-inverse-part');
     if(await page.locator('[data-action="inverse-1"]').isVisible())await act('inverse-1');
     await input('forward','13');
     const before=await parts.allTextContents();
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-before.png'),fullPage:true});
     // The external drill on d12373b renders the swapped order one step early.
     // Keep a strict check for use after rollout, and report the affected version.
     if(before.join()!=='8,5'){
       assert.deepEqual(before,['5','8']);
       console.warn('External practice already shows 5,8 before swap');
       earlySwaps.push(route);
     }
     await act('inverse-2');
     assert.deepEqual(await parts.allTextContents(),['5','8']);
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-swap.png'),fullPage:true});
     await input('swapped','13');await page.reload();
     await act('inverse-3-0');await input('remain','5');await input('part','8');
     await act('check');await page.waitForSelector('[data-action="next"]');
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
 ['total','９',2,'8','11'],['copy','6',3,'1','7']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(3,6);
  for(const bad of ['3こ','3/1','3.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+pos);await snap('probe');
  if(pos===2)await figure(3,5,true);else assert.deepEqual(await p.locator('.meaning-choices label span').allTextContents(),['2','6','8']);
  await submit(b);await snap('repeat');assert.equal(await p.locator('svg[role=img]').count(),0);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await radio(3).waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  assert.deepEqual(await p.locator('.meaning-choices label span').allTextContents(),['9 − 4','10 ＋ 3','9 ＋ 4']);
  await submit('3');await snap('transfer');assert.equal(await p.locator('#answer-unit').count(),0);
  await submit('８','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(1).waitFor();assert.equal((await state()).active,code+'-retry-1');
  assert.deepEqual(await p.locator('.meaning-choices label span').allTextContents(),['7 ＋ 3','8 ＋ 2','7 − 3']);
  await submit('1');await value.fill('4');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'4');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'7');await snap('later');await submit(pos===2?'7':'8');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['9','5','11'],['6','2','7'],['9','8','7'],['6','1','11'],['9','8','4'],['6','1','4'],['2','8','11']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'9':'6');
  if(stage===3){await submit('3');await button('別の問題を試す');await submit('3');}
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
     if(mode==='reading')await figure(3,5,true);
     await submit(mode==='reading'?'5':'2');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(records[1].component);assert.equal(records.length,2);
   }
   assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
if(external)assert.deepEqual(earlySwaps,[],'External g2-inverse-parts/1 must show 8,5 before the swap');
}finally{await b.close();if(!live)srv.close();}
