import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {writeFileSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const repo=process.env.SONO_REPO,shots=process.env.CHECKUP_SCREEN_DIR;
const ref='304b38c51f785195a0f75c5a1ae34bfdd5829f47';
const host='https://yggdrasilw-spec.github.io/sonohoka/';
const git=(...args)=>execFileSync('git',['-C',repo,...args],{maxBuffer:64e6});
const files=git('ls-tree','-r','--name-only',ref).toString().split('\n').filter(f=>/^(?:(?:word-problem-lab|wariai-lab|wariai-tokikata-lab|tape-diagram|css|js|hako_shape_review_app_package)\/)?[^/]+\.(?:html|js|css|json)$/.test(f));
const batch=execFileSync('git',['-C',repo,'cat-file','--batch'],{input:files.map(f=>ref+':'+f+'\n').join(''),maxBuffer:65e6});
let off=0;const assets=new Map();
for(const f of files){const j=batch.indexOf(10,off),len=Number(batch.toString('ascii',off,j).split(' ').at(-1));assert.ok(len>0);assets.set(f,batch.subarray(j+1,j+1+len));off=j+len+2}
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
import {portfolio} from './island-model.mjs';
const b=await chromium.launch({channel:'chrome'});
try{
 const publicLobby=process.env.CHECKUP_PUBLIC_LOBBY;
 const publicOrigin=publicLobby?new URL(publicLobby).origin:null;
 const ctx=await b.newContext({viewport:{width:390,height:810},hasTouch:true,locale:'ja-JP',serviceWorkers:'block'});
 ctx.setDefaultTimeout(7000);
 await ctx.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(url.origin===publicOrigin&&url.pathname.startsWith('/shogakusansu-trial/teacher-demo/'))return route.continue();
  const f=url.pathname.replace(/^\/sonohoka\//,'');
  if(!url.href.startsWith(host)||!assets.has(f))return route.abort();
  return route.fulfill({body:assets.get(f),contentType:({css:'text/css',html:'text/html; charset=utf-8',json:'application/json'})[f.split('.').at(-1)]||'text/javascript'})
 });
 const p=await ctx.newPage();
 const show=async q=>(await q.locator('body').innerText()).replace(/\s+/g,' ').trim();

 const base=publicLobby?new URL('depth/choice.html',publicLobby).href:'https://trial.test/shogakusansu-trial/teacher-demo/depth/choice.html';
 await ctx.route('https://trial.test/**',route=>{
   const path=new URL(route.request().url()).pathname.replace('/shogakusansu-trial/teacher-demo/','/');
   if(!/^\/(depth|checkup)\/[a-zA-Z0-9_.\/-]+$/.test(path)||path.includes('..'))return route.abort();
   return route.fulfill({body:readFileSync(new URL('../../docs/teacher-demo'+path,import.meta.url)),contentType:path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html; charset=utf-8'})
 });
 const errors=[];p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
 p.setDefaultTimeout(9500);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();

 const state=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('step:teacher-depth:choice:1')));
 const h=()=>p.locator('h1').innerText();
 const shot=async name=>{
   if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({fullPage:true,path:process.env.CHECKUP_SCREEN_DIR+'/'+name+'.png'});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
 };
 const start=async(g,history=null)=>{
   await p.goto(new URL('choice.html',base).href);
   await p.evaluate(h=>{sessionStorage.clear();localStorage.clear();if(h)localStorage.setItem('sansu-step:checkup:1',JSON.stringify(h))},history);
   await p.reload();await btn(g+'年').waitFor();
   if(history)await p.locator('input').nth(1).check();
   await tap(g+'年');
   if(!history)await p.locator('form').waitFor()
 };
 const respond=async(g,pilot,name)=>{
   const current=await state(),q=pilot.q(pilot.plan(current.a,await p.evaluate(()=>Date.now())).id);
   if(name)await shot(name);
   const x=p.locator('form input');
   if(q.choices)await p.locator('form button[aria-pressed]').nth(q.choices.indexOf(q.answer)).tap();
   else await x.fill(q.format==='decimal'&&q.answer.includes('/')?String(q.answer.split('/')[0]/q.answer.split('/')[1]):q.answer);
   await tap('これにする');await btn('つぎへ').waitFor();assert.equal(await h(),'○ せいかい',q.id);
   assert.equal((await state()).a.log.at(-1).id,q.id);
   if(name)await shot(name+'-after');
   await tap('つぎへ')
 };


 ctx.on('page',tab=>tab.on('pageerror',e=>errors.push(e.message)));
 const select=async c=>{await tap('先生・大人の 系統図');await p.locator('select').selectOption(c);await tap('近くの ちず')};
 const primary=p.locator('.focus-node [data-best]');
 const steps={
   KUKU:['はじめる','7のだん','7ほんずつ ふやす',/7のだん.*1セット/],
   SHIFT:['button#nextBtn',/10倍.*25/],
   G3B2REL:['じぶんで 考える','#questionSelect',/何倍.*2 \/ 3/],
   G3B3MODEL:['同じ一つ分','はじめの まとまりを 見る',/3こずつ/],
   G4B2DIVPROP:['つぎへ',/100が24こ/],
   G4B2RELATED:['じぶんで 考える',/もと（1倍）：3m/],
   G4B4DIST:['ヒント',/あおい わく/],
   G4B4MODEL:['くらべてみる',/3こずつ 4さら.*3この さらと/],
   G4B4FORM:['ねだん','ヒント',/円.*何円.*オレンジ/],
   G5B2PERONE:['同じ一つ分','#groupsUnknown','はじめの まとまりを 見る',/12このあめを、4皿.*一皿分は何こ/],
   G5B2EXPR:['同じ一つ分','はじめの まとまりを 見る',/3こずつ/],
   G5B2MEASURE:['2年 長い長さ',/1m = 100cm/],
   G5B4VOL:['次へ進む',/1列目/],
   G6MEAN:['おてほんを ひとつ',/1ばん 4こ/]
 };
 const failures=[];
 for(const [c,s] of Object.entries(portfolio)){
   if(process.env.ONLY&&!process.env.ONLY.split(',').includes(c))continue;
   try{
   const value=s.expected[0],width=c==='G4B4MODEL'?320:c==='G5B4VOL'?1366:390,height=810;

   await p.setViewportSize({width,height});
   await start(6);await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
   await select(c);await tap('1もん ためす');
   const pilot=childPilot(bank,6,graph),q=pilot.q(pilot.anchor(c));
   if(q.choices)await p.locator('form button[aria-pressed]').nth(q.choices.indexOf(value)).tap();
   else await p.locator('form input').fill(value);
   await tap('これにする');await tap('つぎへ');await tap('あとで 見る');await tap('ちずに もどる');
   await shot('route-'+c);
   const card=p.locator('.focus-node');
   const tabFor=async link=>{
     const opened=p.context().waitForEvent('page');await link.tap();
     const tab=await opened;await tab.waitForLoadState('domcontentloaded');
     return tab
   };

   const action=await primary.getAttribute('data-best');
   const previous=(await state()).a;
   const mark=await card.getAttribute('class');
   if(c==='G5B4VOL')assert.equal(await card.locator('a[href$="/morelayers"]').count(),0);
   const link=card.locator('a[href*="/sonohoka/"]');
   assert.equal(await link.count(),1,await card.innerText());
   const tab=await tabFor(link);assert.equal(tab.url(),host+s.file);
   if(['G4B4MODEL','G4B4FORM'].includes(c))await tab.setViewportSize({width:844,height:390});
   if(c==='G5B4VOL'){
     await tab.locator('.param-label').filter({hasText:'横：'}).locator('..').getByText('+',{exact:true}).tap();
     assert.match(await show(tab),/横： - 6 \+ 高さ： - 4/);
   }
   const seq=steps[c];
   for(const cmd of seq.slice(0,-1)){
     if(cmd.startsWith('#'))await tab.locator(cmd).selectOption({index:1});
     else if(cmd.startsWith('button'))await tab.locator(cmd).tap();
     else await tab.getByText(cmd,{exact:false}).first().tap()
   }
   await tab.waitForTimeout(750);
   const body=await show(tab);assert.match(body,seq.at(-1));
   if(shots)await tab.screenshot({path:shots+'/app-'+c+'.png'});
   await tab.close();await p.bringToFront();await p.reload();
   assert.equal(await primary.getAttribute('data-best'),action);
   const visit=(await state()).a.events.at(-1);
   assert.equal(visit.type,'visit');assert.equal(visit.via,'portfolio');
   assert.deepEqual((await state()).a.log,previous.log);
   assert.deepEqual((await state()).a.due,previous.due);
   assert.equal(await card.getAttribute('class'),mark);
   await tap('お手本で 練習した');await p.reload();
   assert.equal(await primary.getAttribute('data-best'),'check');
   assert.equal(await link.count(),0);
   await primary.press('Enter');await respond(6,pilot);await respond(6,pilot);await tap('ちずに もどる');
   const a=(await state()).a;
   assert.ok(a.due[c]);assert.equal(a.log[0].kind,'wrong');
   assert.deepEqual(a.log.slice(1).map(r=>r.id),pilot.family(c).items.slice(4,6).map(x=>x.id));
   console.log(c,action,a.log.map(x=>x.id),body.slice(-95))
   }catch(e){for(const opened of ctx.pages())if(opened!==p)await opened.close();failures.push(c);console.error(c,e.message.slice(0,360))}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(failures,[]);
}finally{await b.close()}
