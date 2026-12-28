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
const code='G5BANDCOUNT',external=process.argv.includes('--external');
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
 const figure=async(total,marks,colors)=>{
   await svg.waitFor();
   assert.equal(await value.getAttribute('inputmode'),'numeric');
   assert.ok((await p.locator('body').innerText()).includes(total?'を選んだ人は何人':'の割合は何％'));
   assert.equal(await p.locator('#answer-unit').innerText(),total?'人':'％');
   const desc=await svg.getAttribute('aria-label');
   const boxes=await svg.locator('rect').evaluateAll(rs=>rs.map(r=>[r.x.baseVal.value,r.width.baseVal.value]));
   assert.deepEqual(boxes,[...colors].map((_,i)=>[25+marks[i]*2.5,(marks[i+1]-marks[i])*2.5]));
   const labels=await svg.locator('text').allTextContents();
   assert.deepEqual(labels,[total?'全体で '+total+' 人（100％）':'全体で 100％',...colors,...marks.map(v=>v+'%')]);
   [...colors].forEach((c,i)=>assert.ok(desc.includes(c+'は'+marks[i]+'%から'+marks[i+1]+'%まで')));
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   const rate=index===1;
   assert.equal(url.hash,rate?'#percentage-ratio/5':'#part-graphs/3');
   assert.equal(url.searchParams.get('topic'),rate?'s5-part':'tb-d5-pie-band-read');
   assert.equal(url.searchParams.get('via'),'checkup');
   const labels=await svg.locator('text').allTextContents();
   assert.deepEqual(labels,index===3?['全体で 40 人（100％）','黄','赤','緑','青','0%','20%','40%','70%','100%','緑の幅 30％']:
     ['全体で 80 人（100％）','赤','青','黄','0%','25%','55%','100%','青の幅 30％']);
   assert.ok((await p.locator('body').innerText()).includes(index===3?'12 人':'24 人'));
   if(!visit||!external)return;
   const prior=(await state()).answers;
   assert.match(await links.first().getAttribute('rel'),/noreferrer/);
   const [page]=await Promise.all([p.context().waitForEvent('page'),links.first().tap()]);
   page.setDefaultTimeout(40000);
   try{
     const tap=name=>page.getByRole('button',{name,exact:true}).first().tap();
     const answer=page.locator('input:visible').first();
     if(rate)await tap('76 × 0.25');
     await answer.waitFor();
     assert.ok((await page.locator('body').innerText()).includes(rate?'76 cm':'秋の運動会'));
     if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-external.png'),fullPage:true});
     await answer.fill(rate?'19':'40');await tap('たしかめる');await page.getByText('できました。',{exact:true}).first().waitFor();
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     if(dir)await page.screenshot({path:path.join(dir,code+'-stage-'+route+'.png')});
     console.log('opened',route,url.hash);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['end','３３',2,'65','60'],['number','35',3,'40','45']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure})=>{
  await snap('first');await figure(60,[0,20,55,100],'赤青黄');
  for(const bad of ['21人','35％','42/2','21.0']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(null,[0,25,65,100],'青赤黄');else await figure(50,[0,40,100],'青黄');
  await submit(b);await snap('repeat');await figure(80,[0,30,75,100],'黄赤青');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(40,[0,20,45,100],'青黄赤');
  await submit('１０');await snap('transfer');await figure(60,[0,20,40,65,100],'黄赤緑青');
  await submit('15','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(120,[0,40,75,100],'黄青赤');await submit('42');await figure(40,[0,20,55,75,100],'緑赤青黄');await value.fill('14');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'14');
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(90,[0,50,80,100],'赤黄青');
  await submit(pos===2?'27':'30');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['33','40','60'],['35','20','45'],['33','65','45'],['35','40','60'],['33','65','36'],['35','40','36'],['55','65','75']])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'33':'35');
  if(stage===3){await submit('21');await button('別の問題を試す');await submit('10');}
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
