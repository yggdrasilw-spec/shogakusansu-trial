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
   await tap(g+'年')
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

 await start(1);const api=childPilot(bank,1,graph);
 for(let i=0;i<5;i++)await respond(1,api);
 await tap('まなびの ちず');await shot('island-near');
 const nodes=p.locator('.spot,.focus-node');
 assert.ok(await nodes.count()>=5&&await nodes.count()<=7);
 assert.equal(await p.locator('.focus-node').getAttribute('data-code'),'ADD');
 await p.locator('.branches .spot[data-code=TEN]').tap();await shot('island-ten');
 await tap('おすすめに もどる');
 await tap('島を みる');await shot('island-wide');
 await p.locator('[data-area=A]').tap();await p.locator('.spot[data-code=NCOUNT]').tap();
 assert.match(await p.locator('.focus-node').innerText(),/正解あり/);
 const href=await p.locator('.tools a').first().getAttribute('href');
 assert.equal(href,'https://yggdrasilw-spec.github.io/shogakusansu-trial/tutor-lab/#watch/count');
 assert.match(await p.locator('.tools a').last().getAttribute('href'),/sansu-hitotsuzutsu.*#group\/3$/);
 // Keep this run offline. Inspect the destination, never fake a completion.
 await p.context().route('https://yggdrasilw-spec.github.io/**',route=>route.abort());
 const opened=p.context().waitForEvent('page');await p.locator('.tools a').first().tap();
 const tab=await opened;await tab.close();
 await btn('自分で べつの 2もん').waitFor();
 assert.equal((await state()).a.log.length,5);
 assert.equal((await state()).a.events.at(-1).source,'map-open');
 await tap('自分で べつの 2もん');await respond(1,api);await respond(1,api);
 await tap('ちずに もどる');await shot('island-after');
 const a=(await state()).a;
 assert.equal(new Set(a.log.map(x=>x.id)).size,7);assert.ok(a.due.NCOUNT);
 await p.clock.setFixedTime(new Date(a.due.NCOUNT+120));await p.reload();await tap('つづきを ためす');
 await respond(1,api);await tap('ちずに もどる');await shot('island-later');
 assert.match(await p.locator('.focus-node').innerText(),/★ 習得の目安/);
 assert.equal(await p.locator('.spot[data-code^=XG]').count(),0);
 assert.equal((await state()).a.log.at(-1).stage,'later');
 await p.setViewportSize({width:1366,height:768});
 await btn('先生・大人の 系統図').press('Enter');await shot('island-teacher');
 assert.equal(await p.locator('option').count(),260);
 await p.locator('select').selectOption('G6FDIV');assert.match(await p.locator('.atlas').innerText(),/範囲外/);
 await btn('近くの ちず').press('Space');await shot('island-chrome');
 await btn('1もん ためす').press('Enter');await respond(1,api);await tap('ちずに もどる');
 assert.ok((await state()).a.log.at(-1).cued);
 await start(6);await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
 await btn('島を みる').press('Enter');assert.equal(await p.locator('.land').count(),6);
 await shot('island-six');await p.setViewportSize({width:320,height:650});
 await btn('先生・大人の 系統図').press('Space');
 await p.locator('select').selectOption('G6FDIV');await shot('island-small');
 const newFilms={G6SCALE:'gridzoom',G6CORR:'edgezoom',G6SURVEY:'mapwalk',G6RSCALE:'mapback',
   G6LETTER:'boxletter',G6SUBST:'insertcard',G6PAIR:'pairflags',G6LIST:'listcheck'};
 const before=(await state()).a;
 for(const [code,film] of Object.entries(newFilms)){
   await p.locator('select').selectOption(code);
   assert.equal(await p.locator('.tools a').first().getAttribute('href'),
     'https://yggdrasilw-spec.github.io/shogakusansu-trial/tutor-lab/#watch/'+film);
   assert.match(await p.locator('.tools a').last().getAttribute('href'), /via=map#(?:scale-drawings[/](3|5|7)|letter-expressions[/][12]|counting-cases[/][45])$/);
 }
 assert.deepEqual((await state()).a, before);

 assert.deepEqual(errors,[]);console.log('PASS local, islands, links (offline), two fresh, later, teacher, keyboard and touch')
}finally{await b.close();server.close()}
