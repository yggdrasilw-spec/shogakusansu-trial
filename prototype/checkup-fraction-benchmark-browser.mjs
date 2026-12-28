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
const code='G5FEQ',external=process.argv.includes('--external');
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
 const fill=async v=>{
   await p.locator('form').waitFor();
   if(await value.count())return value.fill(v);
   const radio=p.locator('input[name=choice][value="'+v+'"]');
   await radio.locator('..').tap();assert.ok(await radio.isChecked());
 };
 const submit=async(v,mode)=>{
   await fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();await next();
 };
 const bands=async(a,b,c,d)=>{
   const cells=await svg.locator('rect').evaluateAll(es=>es.map(e=>[e.getAttribute('fill'),e.getBBox().width,e.getBBox().x,e.getBBox().y]));
   assert.equal(cells.length,b+d);
   for(const [i,[color,w,x,y]] of cells.entries()){
     const [n,k,j]=i<b?[a,b,i]:[c,d,i-b];
     assert.equal(color,j<n?'#65b9cb':'#fff');assert.equal(y,i<b?38:114);
     assert.ok(Math.abs(w-270/k)<0.01&&Math.abs(x-15-j*270/k)<0.01);
   }
 };
 const point=async(n,d)=>{
   const lines=await svg.locator('line').evaluateAll(es=>es.map(e=>[+e.getAttribute('x1'),+e.getAttribute('y1')]));
   assert.equal(lines.length,d+3);
   for(let i=0;i<=d;i++)assert.equal(lines[1+i][0],18+i*264/d);
   const dot=svg.locator('circle');
   assert.equal(+await dot.getAttribute('cx'),lines[n+1][0]);
   assert.equal(+await dot.getAttribute('cy'),lines[0][1]);
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#'+['fraction-add-subtract/1','g5-compare-converted/1','number-representations/1'][index]);
   assert.equal(url.searchParams.get('via'),'checkup');
   const lesson='#watch/'+(index===0?'redivide':'halfmark');
   assert.equal(new URL(await links.nth(1).getAttribute('href'),base).hash,lesson);
   assert.equal(await p.locator('a[href$="#watch/halfmark"]').count(),1);
   if(index===2)await point(3,5);
   else if(!index)await bands(1,5,3,15);
   else {await bands(3,8,6,10);assert.equal(await svg.locator('line').getAttribute('x1'),'150');}
   if(!visit)return;
   for(const i of external?[0,1]:[1]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(45000);
     try{
       if(i===0){
         const tap=name=>page.getByRole('button',{name,exact:true}).tap();
         if(index===2){
           for(let j=0;j<3;j++)await tap('1区切り 進む');
           await tap('たしかめる');
           await page.getByText(/できました/).first().waitFor();
         }else if(index===0){
           await tap('3つずつに 分ける');await page.getByText(/分けた帯 6\/12/).first().waitFor();
         }else{
           await tap('ヒント');await page.getByText(/両方を 同じ 小片に/).first().waitFor();
           await page.getByRole('button',{name:'12等分',exact:true}).last().tap();
         }
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }else{
         const caption=page.locator('#filmCaption');await caption.waitFor();
         assert.equal(new URL(page.url()).hash,lesson);
         const sound=page.getByRole('button',{name:'声 あり',exact:true});
         if(await sound.isVisible())await sound.tap();
         const first=await caption.innerText();
         await page.getByRole('button',{name:'つぎへ',exact:true}).tap();
         await page.waitForFunction(t=>document.querySelector('#filmCaption').innerText!==t,first);
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+i+'.png')});
       console.log('opened',route,i);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,bands,point,fill});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['shift','1',2,'１１','1'],['bottom','3',3,'2','2']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,bands,point,fill})=>{
  await snap('first');
  assert.deepEqual(await p.locator('input[name=choice]').evaluateAll(es=>es.map(e=>[e.value,e.parentNode.textContent])),
    [['3','A の方が大きい'],['1','同じ大きさ'],['2','B の方が大きい']]);
  assert.match(await svg.getAttribute('aria-label'),/7 分の 3、B は 9 分の 5/);
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  if(pos===2){
    assert.equal(await value.getAttribute('inputmode'),'numeric');
    for(const v of ['6/16','6.0','6こ']){
      await value.fill(v);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
      assert.equal((await state()).answers.length,1);
    }
  }else await bands(6,8,3,4);
  await submit(b);await snap('repeat');await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await submit('１２');await snap('transfer');await point(5,6);
  await submit('3','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await submit('4');await point(4,6);await fill('1');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');
  await p.locator('input[name=choice]:checked').waitFor({state:'attached'});
  assert.equal(await p.locator('input[name=choice]:checked').inputValue(),'1');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await svg.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');
  await submit(pos===2?'2':'3');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['1','6','1'],['3','1','2'],['1','11','3'],['3','2','1'],['3','3','3'],['1','1','1']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const [stage,first] of [[0,'1'],[1,'3'],[2,'2'],[1,null]])await session('hint'+stage+'-'+first,320,async({button,state,value,submit,guide})=>{
  if(first)await submit(first);
  if(stage===2){await button('別の問題を試す');await submit('12');}
  await button('手がかりを見る');await guide(stage,stage===2);
  assert.equal((await state()).answers.at(-1).result,'held');
  await button('元の内容を別の問題で確かめる');await value.waitFor();
  assert.equal((await state()).active,code+(stage===2?'-retry-1':'-5'));
});
for(const [mode,name] of [['input','入力を確認したい'],['reading','文の読み方を確認したい'],['unsure','難しくて選べない（保留）']]){
 await session(mode,320,async({p,state,button,next,summary})=>{
   if(mode!=='unsure')await p.getByText('読み方や入力が気になる',{exact:true}).tap();
   await button(name);await next();assert.match(await summary(),/保留/);
   const [row]=(await state()).answers;assert.equal(row.reason,mode);assert.equal(row.result,'held');
 });
}
}finally{await b.close();if(!live)srv.close();}
