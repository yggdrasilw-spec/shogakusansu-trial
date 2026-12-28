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
 p.setDefaultTimeout(75000);p.on('pageerror',e=>errors.push(e.message));
 const button=name=>p.getByRole('button',{name,exact:true}).tap();
 const shot=async id=>{if(dir)await p.screenshot({path:path.join(dir,code+'-'+id+'.png'),fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const next=async()=>{await p.locator('.feedback-next').tap();await p.locator('.feedback-next').waitFor({state:'hidden'});};
 await p.goto(base);await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');await p.locator('form').waitFor();
 return {p,errors,button,shot,state,next};
}
const code='G4B3MIX',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('#value'),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=0&&r.x+r.width<=bounds.width&&r.y>=0&&r.y+r.height<=bounds.height;});
   }),'clipped digit');
 };
 const scale=async(limit,denom,count)=>{
   const marks=await svg.locator('text').evaluateAll(nodes=>nodes.filter(n=>/^\d+$/.test(n.textContent)).map(n=>[Number(n.textContent),Number(n.getAttribute('x'))]));
   assert.deepEqual(marks.map(m=>m[0]),Array.from({length:limit+1},(_,i)=>i));
   const unit=marks[1][1]-marks[0][1];
   for(const [i,x] of marks)assert.ok(Math.abs(x-marks[0][1]-i*unit)<0.001);
   const dot=Number(await svg.locator('circle').getAttribute('cx'));
   assert.ok(Math.abs((dot-marks[0][1])*denom/unit-count)<0.001);
 };
 const submit=async(s,mode)=>{
   await value.waitFor();const id=(await state()).active;
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   if([code+'-2',code+'-3'].includes(id))assert.equal(await p.locator('#answer-unit').innerText(),'こ');
   else assert.equal(await p.locator('#answer-unit').count(),0);
   await value.fill(s);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await next();
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(stage,visit=true)=>{
   await svg.waitFor();await snap('guide');
   if(stage===5)await scale(2,6,11);
   const links=p.locator('.actions a');
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#fraction-meaning/'+stage);assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,'#watch/unbundle');
   assert.match(await svg.getAttribute('aria-label'),stage===7?/1 と 7 分の 2/:stage===5?/1 と 6 分の 5/:/9 分の 13/);
   if(!visit)return;
   for(const i of external?[0,1]:[1]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(45000);
     try{
       if(i===0){
         await page.getByText(stage===7?/帯分数を 同じ 小片に/:stage===5?/数直線で 1を こえる/:/仮分数を 1の まとまり/).first().waitFor();
         if(stage===5){
           const range=page.locator('#g4next-range');await range.press('Home');
           for(let k=0;k<6;k++)await range.press('ArrowRight');
           assert.equal(await range.inputValue(),'6');
         }else await page.locator('select:visible').first().selectOption({label:'1こ'});
         await page.getByRole('button',{name:/見本を なぞる/}).tap();
         await page.getByText(stage===5?/6目盛り 進んだ/:stage===7?/全部で 小片は/:/残った 小片/).first().waitFor();
       }else{
         const caption=page.locator('#filmCaption');await caption.waitFor();
         assert.equal(new URL(page.url()).hash,'#watch/unbundle');
         const sound=page.getByRole('button',{name:'声 あり',exact:true});
         if(await sound.isVisible())await sound.tap();
         const first=await caption.innerText();
         await page.getByRole('button',{name:'つぎへ',exact:true}).tap();
         await page.waitForFunction(t=>document.querySelector('#filmCaption').innerText!==t,first);
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+stage+'-'+i+'.png')});
       console.log('opened',stage,i);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,scale});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c,stage] of [
 ['units','６',2,'4','5',7],['end','14',3,'10','27',5]
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,scale})=>{
  await snap('first');assert.doesNotMatch(await p.locator('main').innerText(),/18|7 等分/);
  assert.match(await svg.getAttribute('aria-label'),/2 と 7 分の 4 は 7 分の 空らん/);
  for(const bad of ['18/7','2と4/7','１４こ','2.3']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)assert.equal(await svg.locator('rect').count(),9);
  else await scale(3,5,12);
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);await snap('summary');await button('練習を選ぶ');await guide(stage);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await submit('１７');await snap('transfer');
  assert.match(await svg.getAttribute('aria-label'),/7 分の 25 は 3 と 7 分の 空らん/);
  await submit('4','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('35');await value.fill('5');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'5');await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit('22',pos===2?undefined:'support');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['6','20','5'],['14','12','27'],['14','13','27'],['6','4','27'],['14','10','29']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [7,5,6])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage===5)await submit('14');
  if(stage===6){await submit('18');await button('別の問題を試す');await submit('17');}
  await button('手がかりを見る');await value.waitFor({state:'hidden'});await guide(stage,stage===6);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+(stage===6?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて答えられない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
