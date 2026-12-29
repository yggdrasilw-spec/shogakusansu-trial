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
const code='CAPCAL',external=process.argv.includes('--external');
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
 const figure=async(l,d,change)=>{
   await svg.waitFor();
   const fills=await svg.locator('rect[fill="#93dafa"]').evaluateAll(els=>els.map(e=>['x','y','width','height'].map(k=>+e.getAttribute(k))));
   const x=(change?100:150)-(l*40+34)/2;
   const expected=Array.from({length:l},(_,i)=>[x+40*i,36,34,60]);
   expected.push([x+40*l,96-d*6,34,d*6]);
   if(change)expected.push([234,96-6*Math.abs(change),34,6*Math.abs(change)]);
   assert.deepEqual(fills,expected);
   assert.equal(await svg.locator('line:not([stroke-dasharray])').count(),l>1?3:0);
   assert.deepEqual(await svg.locator('text').allTextContents(),['はじめ',...(l?[l+'L']:[]),d+'dL',...(change?[change>0?'入れる':'使う',Math.abs(change)+'dL']:[])]);
   if(await value.count()){
     assert.equal(await value.getAttribute('inputmode'),'numeric');
     assert.equal(await p.locator('#answer-unit').innerText(),'dL');
   }
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a[href*="sansu-hitotsuzutsu"]'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#water/'+(3+index));
   assert.equal(url.searchParams.get('topic'),index===0?'s2-capacity-dl':'s2-capacity-add');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await svg.locator('line:not([stroke-dasharray])').count(),9);
   const msg=await p.locator('body').innerText();
   assert.match(msg,/総チェックの タブに 戻ってください/);
   assert.match(msg,index===1?/16 − 3 ＝ 13dL/:/18dL/);
   const prior=(await state()).answers;
   const lesson='watertrade';
   const story=p.locator('a[href$="#watch/'+lesson+'"]');
   assert.match(await story.innerText(),/1Lと10dLの交換/);
   if(!visit)return;
   const captions=['8dLに 2dLを たすよ。','あわせて 10dL。','10dLぶんを まとめよう。','ぴったり 1L。','10dLと 1Lは 同じ かさ。'];
   const pathsToCheck=[[lesson,story,captions]];
   for(const [id,link,steps] of pathsToCheck){
     const [film]=await Promise.all([p.context().waitForEvent('page'),link.tap()]);
     try{
       const caption=film.locator('#filmCaption');
       await caption.waitFor();
       assert.equal(film.url(),new URL('../tutor-lab/?from=checkup#watch/'+id,base).href);
       for(const [i,text] of steps.entries()){
         if(i)await film.locator('#filmNext').press('Enter');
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
     const hit=id=>page.locator('#water-'+id).tap();
     await hit('demo');await page.locator('#water-demo').press('Enter');
     await page.locator('#water-check').waitFor();
     if(index){
       for(let i=0;i<(index===1?1:2);i++)await hit('move-0');
       for(let i=0;i<(index===1?4:6);i++)await hit('move-1');
     }
     if(index!==1)await hit('exchange');
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-model.png'),fullPage:true});
     await hit('check');
     const answers=[['17'],['3','5'],['4','3']][index];
     for(const [j,v] of answers.entries())await page.locator('#water-value-'+j).fill(v);
     await hit('check');await page.locator('#water-next').waitFor();
     await page.reload();await page.locator('#water-next').waitFor();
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
 ['units','９',2,'5','6'],['sign','21',3,'3','37']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,radio})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(2,4,3);
  for(const bad of ['27dL','27/1','27.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+pos);await snap('probe');
  if(pos===2)await figure(3,2,0);
  else {await figure(0,7,4);assert.deepEqual(await p.locator('input[name=choice]').evaluateAll(rs=>rs.map(r=>r.value)),['3','11','7']);}
  await submit(b);await snap('repeat');await figure(3,5,-2);
  await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await radio(24).waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(1,8,6);
  await submit('24');await snap('transfer');await figure(3,4,-6);
  await submit('２８','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await radio(31).waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(2,6,5);
  await submit('31');await figure(2,5,-6);await value.fill('19');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'19');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'7');await snap('later');await figure(4,3,-5);await submit(pos===2?'38':'47');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['9','32','6'],['21','11','37'],['9','5','37'],['21','3','6'],['9','5','33'],['21','3','33'],['21','7','37']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,radio,submit,guide})=>{
  if(stage<2)await submit(stage===0?'9':'21');
  if(stage===3){await submit('27');await button('別の問題を試す');await submit('24');}
  await button('手がかりを見る');await guide(2,stage===3);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await radio(stage===3?31:24).waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary,figure,snap,submit})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();
   if(mode!=='unsure'){
     await snap('short');
     if(mode==='reading')await figure(3,2,0);
     await submit(mode==='reading'?'32':'11');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(records[1].component);assert.equal(records.length,2);
   }
   assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
