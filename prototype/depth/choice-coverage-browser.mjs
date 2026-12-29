import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {deck} from './choice-words.mjs';
import {create,transition,DAY} from '../checkup/engine.mjs';
const graph=JSON.parse(await readFile(new URL('catalog.json',import.meta.url))).graph;
const server=createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(!/^\/(depth|checkup)\/[a-zA-Z0-9_./-]+$/.test(url.pathname)||url.pathname.includes('..'))throw Error();
  const bytes=await readFile(new URL('..'+url.pathname,import.meta.url));
  res.setHeader('Content-Type',url.pathname.endsWith('.mjs')?'text/javascript':url.pathname.endsWith('.json')?'application/json':'text/html; charset=utf-8');res.end(bytes);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({channel:'chrome'});
const base='http://127.0.0.1:'+server.address().port+'/depth/index.html';
try{
 const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,locale:'ja-JP'});
 const errors=[];p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
 p.setDefaultTimeout(30000);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();



 const state=()=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('depth-choice/1')));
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

 await p.emulateMedia({reducedMotion:'reduce'});
 await start(6);await p.locator('button[aria-label="正解の音"]').tap();
 await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
 await tap('先生・大人の 系統図');await p.locator('select').selectOption('G6FMULMEAN');await tap('1もん ためす');
 assert.match(await p.locator('form').innerText(),/cm/);await shot('fix-unit');
 await p.locator('form input').fill('27');await tap('これにする');
 assert.equal(await h(),'○ せいかい');assert.match(await p.locator('.feedback').innerText(),/27 cm/);
 assert.match(await p.locator('#view').innerText(),/＝ 27 cm です。/);
 assert.equal(await p.locator('button[aria-label="正解の音"]').getAttribute('aria-pressed'),'false');
 assert.equal(await p.locator('.part-bars i').count(),8);assert.ok(!(await p.locator('#view').innerText()).includes('135/5'));await shot('fix-unit-answer');
 await tap('つぎへ');await tap('きょうは おわる');await p.reload();await tap('きろくへ もどる');
 assert.equal((await state()).a.log.length,1);
 const api=childPilot(bank,5,graph);await start(5);await tap('おしえて');await tap('つぎへ');await tap('べつの もんだいへ');
 for(let k=0;k<4;k++)await respond(5,api);
 assert.match(await p.locator('.coverage').innerText(),/3つを 見たよ/);await shot('fix-three');
 await tap('のこり 2つを 見る');await respond(5,api);await respond(5,api);
 assert.match(await p.locator('.coverage').innerText(),/5つを 見たよ/);
 await btn('小数のかけ算を 1もん').waitFor();await shot('fix-five');
 await tap('お話から 式を つくる');
 for(let i=0;i<2;i++){
   const w=(await state()).words,card=deck(5).find(x=>x.id===w.queue[0]);
   await p.locator('form input').fill(card.forms[0]);await tap('これにする');await tap('つぎへ')
 }
 await tap('きろくへ もどる');assert.match(await p.locator('#view').textContent(),/前の解説を見た後（支援あり）/);
 const f=api.family('G5B2MULT'),seen=[f.items[0].id,f.items[3].id];
 await start(5,{version:'checkup/1',practice:[],seen,answers:seen.map(item=>({item,code:f.code,result:'held',reason:'reading',at:Date.now()-10*DAY}))});
 await tap('はじめる');for(let k=0;k<4;k++)await respond(5,api);
 assert.match(await p.locator('.coverage').innerText(),/4つを 見たよ/);
 assert.match(await p.locator('.coverage').innerText(),/新しい問が必要/);await shot('fix-four');
 await tap('きょうは おわる');assert.equal((await state()).a.log.length,4);
 assert.deepEqual(errors,[]);console.log('PASS cm, sound preference, stop, 3/5, 5/5, 4/5 and assisted story')
}finally{await b.close();server.close()}
