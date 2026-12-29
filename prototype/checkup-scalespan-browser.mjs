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
const code='G3B3TICKS',external=process.argv.includes('--external');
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
 const figure=async(lo,step,n,a,b,view='ends')=>{
   await svg.waitFor();
   const up=view==='up';
   const ticks=await svg.locator('line:not([stroke-dasharray])').evaluateAll(lines=>lines.slice(1).map(e=>[+e.getAttribute('x1'),+e.getAttribute('y1')]));
   assert.equal(ticks.length,n+1);
   const pos=i=>up?238-210*i/n:24+252*i/n;
   for(const [i,[x,y]] of ticks.entries())assert.deepEqual([x,y],up?[132,pos(i)]:[pos(i),66]);
   const band=await svg.locator('rect').evaluate(e=>['x','y','width','height'].map(k=>+e.getAttribute(k)));
   assert.deepEqual(band,up?[90,pos(b),24,pos(a)-pos(b)]:[pos(a),30,pos(b)-pos(a),20]);
   const digits=(await svg.locator('text').allTextContents()).filter(t=>/^\d+$/.test(t)).map(Number);
   assert.deepEqual(digits,view==='labels'?Array.from({length:n+1},(_,i)=>lo+i*step):[lo,lo+n*step]);
   if(await value.count()){
     assert.equal(await value.getAttribute('inputmode'),'numeric');
     assert.equal(await p.locator('#answer-unit').innerText(),'cm');
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const offset=index===0;
   const links=p.locator('.actions a[href*="sansu-hitotsuzutsu"]'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,offset?'#measure-length/5':'#measure-length/3');
   assert.equal(url.searchParams.get('topic'),'tb-me3-length-measure');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.deepEqual((await svg.locator('text').allTextContents()).filter(x=>x.endsWith('cm')&&x!=='cm'),['5cm','5cm']);
   const msg=await p.locator('body').innerText();
   assert.match(msg,/この総チェックのタブに戻ってください/);
   assert.match(msg,offset?/15 − 5 ＝ 10cm/:/5 × 2 ＝ 10cm/);
   const prior=(await state()).answers;
   const lesson=offset?'offset':'interval';
   const story=p.locator('a[href$="#watch/'+lesson+'"]');
   assert.match(await story.innerText(),offset?/両はしの 数/:/線と線の 間/);
   if(!visit)return;
   const captions=offset?['ひと目盛りで 1cm。','2cm。','ここまでで 3cm。','右の 5から 左の 2を ひくよ。']:
     ['線と 線の 間が ひとつ。','つぎの 間で 2つ。','みっつ。','間は 4つ。','ふえた 数は 40。','ひと目盛りは 10だね。'];
   const pathsToCheck=[[lesson,story,captions]];
   for(const [id,link,steps] of pathsToCheck){
     const [film]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
     try{
       const caption=film.locator('#filmCaption');
       await caption.waitFor();
       assert.equal(film.url(),new URL('../tutor-lab/?from=checkup#watch/'+id,base).href);
       for(const [i,text] of steps.entries()){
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
     const hit=id=>page.locator('#ml-'+id).tap();
     const [start,end,answer]=offset?[3,9,'60']:[0,1,'5'];
     for(let i=0;i<start;i++)await hit('forward');
     await hit('anchor');
     for(let i=start;i<end;i++)await hit('forward');
     assert.equal(await page.locator('#ml-cursor').inputValue(),String(end));
     assert.match(await page.locator('#ml-endpoints').innerText(),offset?/左はし 30cm.*右はし 90cm/:/1区間。.*4区間/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-trace.png'),fullPage:true});
     for(const d of answer)await hit('digit-'+d);
     await hit('check');await page.locator('#ml-next').waitFor();
     await page.reload();await page.locator('#ml-next').waitFor();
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
 ['end','１８',2,'10','35'],['gaps','4',3,'2','3']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(0,3,7,2,6);
  for(const bad of ['12cm','12/1','12.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(0,2,6,3,5,'labels');
  else {await figure(0,4,5,1,3,'labels');assert.deepEqual(await p.locator('input[name=choice]').evaluateAll(rs=>rs.map(r=>r.value)),['2','8','12']);}
  await submit(b);await snap('repeat');await figure(10,5,6,2,5);
  await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await radio(9).waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(5,3,6,1,4);
  await submit('9');await snap('transfer');await figure(0,5,7,1,5,'up');
  await submit('２０','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(6).waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(0,2,7,2,5);
  await submit('6');await figure(10,6,6,1,4,'up');await value.fill('18');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'18');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(6,4,7,2,6);await submit(pos===2?'16':'4');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['18','4','35'],['4','8','3'],['18','10','3'],['4','2','35'],['18','10','15'],['4','2','15'],['4','12','3']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'18':'4');
  if(stage===3){await submit('12');await button('別の問題を試す');await submit('9');}
  await button('手がかりを見る');await guide(2,stage===3);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await radio(stage===3?6:9).waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary,figure,snap,submit})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();
   if(mode!=='unsure'){
     await snap('short');
     if(mode==='reading')await figure(0,2,6,3,5,'labels');
     await submit(mode==='reading'?'4':'8');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(records[1].component);assert.equal(records.length,2);
   }
   assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
