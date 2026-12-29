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
const code='G5B3CONCLUDE',external=process.argv.includes('--external');
async function session(route,width,act){
 const ctx=await open(code,width),{p,button,next,state,shot,errors}=ctx;
 const value=p.locator('input[name=choice]').first(),svg=p.locator('svg[role=img]');
 const snap=async id=>{
   await shot(route+'-'+id);
   if(await svg.count())assert.ok(await svg.evaluate(el=>{
     const bounds=el.viewBox.baseVal;
     return [...el.querySelectorAll('text')].every(t=>{const r=t.getBBox();return r.x>=bounds.x&&r.x+r.width<=bounds.x+bounds.width&&r.y>=bounds.y&&r.y+r.height<=bounds.y+bounds.height;});
   }),'clipped digit');
 };
 const select=v=>p.locator('input[name=choice][value="'+v+'"]').check();
 const submit=async(v,mode)=>{
   await select(v);
   if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();await next();
 };
 const figure=async(a,b,c,d,dots=false)=>{
   await svg.waitFor();
   assert.deepEqual(await p.locator('.meaning-choices label span').allTextContents(),['A班の割合が高い','同じ割合','B班の割合が高い']);
   assert.equal(await svg.getAttribute('aria-label'),'A班は全体 '+b+' 人のうち '+a+' 人が希望。B班は全体 '+d+' 人のうち '+c+' 人が希望');
   assert.equal(await svg.locator('circle').count(),dots?1+b+d:0);
   const labels=await svg.locator('text').allTextContents();
   if(dots){
     const colors=await svg.locator('circle').evaluateAll(cs=>cs.map(c=>c.getAttribute('fill')));
     assert.deepEqual(colors.slice(1).map(v=>v===colors[0]),[...Array.from({length:b},(_,k)=>k<a),...Array.from({length:d},(_,k)=>k<c)]);
   }else assert.deepEqual(labels,['班','全体','希望した人','A',b+'人',a+'人','B',d+'人',c+'人']);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a'),url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#g5-ratio-two-bases/1');
   assert.equal(url.searchParams.get('topic'),'tb-d5-stat-conclude');
   assert.equal(url.searchParams.get('via'),'checkup');
   assert.deepEqual(await svg.locator('rect').evaluateAll(rs=>rs.map(r=>r.width.baseVal.value)),[260,130,260,78]);
   const msg=await p.locator('body').innerText();
   assert.ok(msg.includes('A班は 1 人、B班は 2 人'));
   assert.ok(msg.includes(route.startsWith('hint')?'班全体を同じ長さ':['人数が少ない','その班の 100％'][index]));
   const prior=(await state()).answers;
   const story=p.locator('a[href$="#watch/pollpair"]');
   assert.match(await story.innerText(),/図書係/);
   assert.ok(msg.includes('説明や練習のあと、この総チェックのタブに戻ってください'));
   if(!visit)return;
   const pathsToCheck=[['pollpair',story,['5人も 10人も 全体を 同じ 長さに。','Ａは 60%。Ｂは 40%。','人数は Ｂが 多い。割合は Ａが 高い。']]];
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
     const click=async id=>page.locator('[data-action="'+id+'"]').click({timeout:12000});
     for(const [i,[whole,part,x,y,cmp]] of [[0,1,60,50,2],[1,0,70,80,0],[2,1,60,60,1]].entries()){
       if(i)await click('next');
       for(const [j,n] of [x,y].entries()){
         await click('upperratioBase-'+j+'-'+whole);await click('upperratioPart-'+j+'-'+part);
         for(let k=0;k<n/5;k++)await click('upperbarUp-'+j);
         await page.locator('input[data-answer="rate'+j+'"]').fill(String(n));
       }
       await click('upperanswer-compare-'+cmp);
       await click('check');
       await page.locator('[data-action="next"]').waitFor({timeout:8000});
       if(dir)await page.screenshot({path:path.join(dir,code+'-'+route+'-practice'+i+'.png'),fullPage:true});
     }
     assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
     console.log('practice',route,url.hash);
   }catch(e){console.error(page.url(),(await page.locator('body').innerText()).slice(0,500));throw e;}
   finally{await page.close();}
   assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure,select});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['part','2',2,'3','2'],['whole','3',3,'1','1']
])await session(route,pos===2?320:390,async({p,value,button,next,state,snap,submit,guide,summary,figure,select})=>{
  assert.equal(await p.locator('a[href*="#watch/"]').count(),0);await snap('first');await figure(8,10,8,20,true);
  await button('回答を記録');assert.equal((await state()).answers.length,0);
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2)await figure(5,10,10,20);else await figure(3,15,6,10);
  await submit(b);await snap('repeat');await figure(9,30,9,15);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  const previous=(await state()).answers;await p.reload();
  await button('元の内容を別の問題で確かめる');await value.waitFor();assert.deepEqual((await state()).answers,previous);await snap('new');
  await figure(12,30,10,20,true);
  await submit('3');await snap('transfer');await figure(6,15,10,25);
  await submit('2','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(6,10,12,20);await submit('2');await figure(15,20,5,10,true);await select('1');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.ok(await value.isChecked());
  await p.getByRole('button',{name:'回答を記録'}).press('Enter');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(14,20,18,30);
  await submit(pos===2?'1':'3');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of ['222','331','231','312','233','313','333'])await session('counter'+a+'-'+b+'-'+c,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,stage===1?768:320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'2':'3');
  if(stage===3){await submit('1');await button('別の問題を試す');await submit('3');}
  await button('手がかりを見る');await guide(stage,stage===3);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+(stage===3?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて選べない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary,figure,snap,submit})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();
   if(mode==='reading'){
     await snap('short');await figure(5,10,10,20);await submit('2');
     const records=(await state()).answers;
     assert.equal(records[1].result,'correct');assert.ok(!records[1].component);assert.equal(records.length,2);
   }else assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
