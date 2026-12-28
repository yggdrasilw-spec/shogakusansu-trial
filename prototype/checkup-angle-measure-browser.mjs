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
const code='G4B3ANGLE',external=process.argv.includes('--external');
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
 const submit=async(v,mode)=>{
   await value.fill(v);if(mode)await p.selectOption('#answer-mode',mode);
   await button('回答を記録');await p.locator('.feedback-next').waitFor();
   await next();
 };
 const figure=async(start,parts)=>{
   const rays=await svg.locator('line').evaluateAll(lines=>lines.map(el=>{
     const [x,y,a,b]=['x1','y1','x2','y2'].map(key=>Number(el.getAttribute(key)));
     return Math.atan2(y-b,a-x)*180/Math.PI;
   }));
   assert.equal(rays.length,parts.length+1);
   assert.equal(await svg.locator('path').count(),parts.length);
   let expected=start;
   for(const [i,r] of rays.entries()){
     assert.ok(Math.abs(expected-r)<1e-4,'angle '+expected+' vs '+r);
     if(i<parts.length)expected+=parts[i];
   }
   const collision=await svg.evaluate(el=>{
     const lines=[...el.querySelectorAll('line')];
     return [...el.querySelectorAll('text')].some(t=>{
       const box=t.getBBox();
       return lines.some(l=>{
         for(let s=0;s<=l.getTotalLength();s++){
           const p=l.getPointAtLength(s);
           if(p.x>box.x&&p.x<box.x+box.width&&p.y>box.y&&p.y<box.y+box.height)return true;
         }
         return false;
       });
     });
   });
   assert.equal(collision,false,'label crosses ray');
 };
 const summary=async()=>{await p.locator('.observation').waitFor();return p.locator('.observation').innerText();};
 const guide=async(index,visit=true)=>{
   await svg.waitFor();await snap('guide');
   const links=p.locator('.actions a');
   const url=new URL(await links.first().getAttribute('href'),base);
   assert.equal(url.hash,'#angle-size/'+(index===1?9:4));assert.equal(url.searchParams.get('via'),'checkup');
   assert.equal(await links.nth(1).getAttribute('href'),'https://yggdrasilw-spec.github.io/sonohoka/kakudo_gakushu.html');
   await figure(...[[0,[90,90]],[90,[25,30,35]],[0,[35,100,45]],[0,[50,40]]][index]);
   if(!external||!visit)return;
   for(const i of index===0?[0,1]:[0]){
     const prior=(await state()).answers;
     assert.match(await links.nth(i).getAttribute('rel'),/noreferrer/);
     const [page]=await Promise.all([p.context().waitForEvent('page'),links.nth(i).tap()]);
     page.setDefaultTimeout(45000);
     try{
       if(i===0){
         const tap=name=>page.getByRole('button',{name,exact:true}).tap();
         if(index===1){
           await tap('見本を なぞる　たす');await tap('見本を なぞる　75');
         }else await tap('見本を なぞる　90');
         await tap('自分で やってみる');await tap('ん？ ヒント');
         await page.getByText(index===1?/重ねた ときの 残り/:/矢印の 向きに/).first().waitFor();
         if(index===1){
           await tap('ひく');await tap('たしかめる');
           await page.getByText(/重なった 小さい 角/).first().waitFor();
         }
         assert.match(await page.locator('body').innerText(),/もとの 総チェックの タブへ/);
       }else{
         // The original teaching board scales a fixed landscape canvas.
         await page.waitForLoadState('load');
         await page.setViewportSize({width:760,height:360});
         const menu=page.locator('button.menu-btn').filter({hasText:'ちょっかく・ちょくせん・1しゅう'});
         await menu.scrollIntoViewIfNeeded();
         await menu.tap();
         await page.locator('#s2-btn-90').waitFor({state:'visible',timeout:6000});
         for(const deg of [90,180]){
           await page.locator('#s2-btn-'+deg).tap();
           await page.waitForFunction(n=>document.querySelector('#s2-readout').innerText.includes(n+'°'),deg);
         }
       }
       if(dir)await page.screenshot({path:path.join(dir,code+'-stage'+route+'-'+i+'.png')});
       console.log('opened',route,i);
     }finally{await page.close();}
     assert.deepEqual((await state()).answers,prior);assert.equal((await state()).practice.at(-1).kind,'link_opened');
   }
 };
 try{await act({...ctx,value,svg,summary,snap,submit,guide,figure});assert.deepEqual(errors,[]);console.log('OK',route);}
 finally{await p.close();}
}
try{
for(const [route,a,pos,b,c] of [
 ['whole','２０',2,'90','27'],['sum','70',3,'54','63']
])await session(route,pos===2?320:390,async({p,value,button,next,state,svg,snap,submit,guide,summary,figure})=>{
  await snap('first');assert.equal(await value.getAttribute('inputmode'),'numeric');
  await figure(0,[32,110,38]);assert.equal(await p.locator('#answer-unit').innerText(),'°');
  assert.match(await svg.getAttribute('aria-label'),/32 度、はてな、38 度/);
  for(const bad of ['110°','110度','110.5','110/1']){
    await value.fill(bad);await button('回答を記録');await p.locator('input[aria-invalid=true]').waitFor();
    assert.equal((await state()).answers.length,0);
  }
  await submit(a);assert.equal((await state()).active,code+'-'+pos);await snap('probe');
  await figure(...(pos===2?[-90,[180]]:[0,[26,28,36]]));
  await submit(b);await snap('repeat');await figure(0,[117,34,29]);await submit(c);
  assert.match(await summary(),/同じ答えが続き/);
  await snap('summary');await button('練習を選ぶ');await guide(pos-2);
  await button('元の内容を別の問題で確かめる');await value.waitFor();await snap('new');
  await figure(0,[68,47,65]);await submit('６５');await snap('transfer');await figure(90,[48,42]);
  await submit('48','support');assert.doesNotMatch(await summary(),/後日復習/);
  await button('別の問題を試す');await value.waitFor();assert.equal((await state()).active,code+'-retry-1');
  await figure(0,[54,88,38]);await submit('88');await figure(0,[58,32]);await value.fill('32');await snap('retry');await button('休む');
  await p.getByRole('button',{name:'つづきから'}).waitFor();await p.reload();await button('つづきから');await value.waitFor();
  assert.equal(await value.inputValue(),'32');
  await button('回答を記録');await next();assert.match(await summary(),/後日復習/);
  const due=(await state()).answers.at(-1).at+2*86400000;
  await p.clock.setFixedTime(new Date(due));await p.reload();await button('後日復習を始める');await value.waitFor();
  assert.equal((await state()).active,code+'-7');await snap('later');await figure(0,[39,97,44]);
  await submit(pos===2?'97':'83');
  assert.match(await summary(),pos===2?/後日の問題でも正答/:/後日の問題では自力での正答を確認できません/);
});
for(const [a,b,c] of [['20','180','27'],['70','36','63'],['70','54','117'],['20','90','63'],['70','28','63']])await session('counter'+a+'-'+b,320,async({submit,summary})=>{
  await submit(a);await submit(b);await submit(c);assert.doesNotMatch(await summary(),/同じ答えが続き/);
});
for(const stage of [0,1,2,3])await session('hint'+stage,320,async({button,state,value,submit,guide})=>{
  if(stage<2)await submit(stage===0?'20':'70');
  if(stage===3){await submit('110');await button('別の問題を試す');await submit('65');}
  await button('手がかりを見る');await guide(stage,false);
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
