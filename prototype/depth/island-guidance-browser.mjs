import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
const graph=JSON.parse(await readFile(new URL('catalog.json',import.meta.url))).graph;
const publicLobby=process.env.CHECKUP_PUBLIC_LOBBY;
const published=!!publicLobby||process.argv.includes('--published');
const key=published?'step:teacher-depth:choice:1':'depth-choice/1';
const server=published?createRequire(import.meta.url)('../../tutor-lab/preview.cjs')():createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(!/^\/(depth|checkup)\/[a-zA-Z0-9_./-]+$/.test(url.pathname)||url.pathname.includes('..'))throw Error();
  const bytes=await readFile(new URL('..'+url.pathname,import.meta.url));
  res.setHeader('Content-Type',url.pathname.endsWith('.mjs')?'text/javascript':url.pathname.endsWith('.json')?'application/json':'text/html; charset=utf-8');res.end(bytes);
 }catch{res.writeHead(404);res.end()}
});
if(!publicLobby)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({channel:'chrome'});
const base=publicLobby?new URL('depth/index.html',publicLobby).href:'http://127.0.0.1:'+server.address().port+(published?'/shogakusansu-trial/teacher-demo/depth/index.html':'/depth/index.html');
try{
 const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,locale:'ja-JP'});
 const errors=[];p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
 p.setDefaultTimeout(30000);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();

 const state=()=>p.evaluate(key=>JSON.parse(sessionStorage.getItem(key)),key);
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

 // Exercise both real first-party players without touching user profiles, production
 // histories or sending learner events. Pin practice JS/CSS/HTML to one commit.
 const hit=process.env.HITOTSU_REPO;
 if(!hit)throw Error('set HITOTSU_REPO to a local practice checkout');
 const git=(...args)=>execFileSync('git',['-C',hit,...args],{maxBuffer:64e6});
 const ref='2a9a2ba69cdf5c58c1afe7327d170543649b7bcf';
 const files=git('ls-tree','--name-only',ref).toString().split('\n').filter(x=>/\.(js|mjs|css|json|html)$/.test(x));
 const raw=execFileSync('git',['-C',hit,'cat-file','--batch'],{input:files.map(f=>ref+':'+f+'\n').join(''),maxBuffer:96e6});
 let offset=0;const assets=new Map();
 for(const f of files){
   const eol=raw.indexOf(10,offset),size=Number(raw.toString('ascii',offset,eol).split(' ').at(-1));
   assert.ok(Number.isInteger(size));assets.set(f,raw.subarray(eol+1,eol+1+size));offset=eol+size+2
 }
 const film=await readFile(new URL('../../docs/tutor-lab/index.html',import.meta.url));
 await p.context().route('https://**/*',route=>{
   const {pathname}=new URL(route.request().url());
   if(pathname==='/shogakusansu-trial/tutor-lab/')return route.fulfill({body:film,contentType:'text/html; charset=utf-8'});
   if(pathname.startsWith('/shogakusansu-trial/teacher-demo/'))return route.fallback();
   const f=pathname.replace(/^\/sansu-hitotsuzutsu\//,'')||'index.html';
   if(!assets.has(f))return route.abort();
   return route.fulfill({body:assets.get(f),contentType:({css:'text/css',html:'text/html',json:'application/json'})[f.split('.').at(-1)]||'text/javascript'})
 });
 const primary=p.locator('.focus-node [data-best]');
 const target=async(label,hash)=>{
   const popup=p.context().waitForEvent('page');await primary.tap();const tab=await popup;
   await tab.waitForLoadState('domcontentloaded');
   assert.equal(new URL(await tab.url()).hash,hash);
   const body=tab.locator('body');
   await body.waitFor();
   if(hash==='#watch/divpen'){
     assert.match(await body.innerText(),/52\s*÷\s*2/);
     for(let i=0;i<5;i++)await tab.getByRole('button',{name:'つぎへ',exact:true}).click();
     await tab.getByText(/6\s*\/\s*10/).first().waitFor({timeout:5000});
     assert.match(await body.innerText(),/まっすぐ おろす/);
   }else{
     assert.match(await body.innerText(),/24\s*÷\s*4/);
     await tab.getByRole('button',{name:'ヒント',exact:true}).click();
     await tab.locator('input:visible').first().fill('6');
     await tab.getByRole('button',{name:'たしかめる',exact:true}).click();
     await tab.getByText(/4\s*×\s*6\s*＝\s*□/).first().waitFor({timeout:5000});
   }
   if(process.env.CHECKUP_SCREEN_DIR)await tab.screenshot({path:process.env.CHECKUP_SCREEN_DIR+'/'+label+'.png'});
   console.log(label,(await body.innerText()).slice(0,310));
   await tab.close();await p.bringToFront()
 };
 const api=childPilot(bank,4,graph);
 await start(4);
 for(let i=0;i<5;i++)await respond(4,api);
 await tap('わり算の筆算を 1もん');await p.locator('form input').fill('100');await tap('これにする');
 await tap('つぎへ');await tap('あとで 見る');await tap('まなびの ちず');
 await shot('guide-100');assert.equal(await primary.getAttribute('data-best'),'watch');
 const before=(await state()).a.log.length;
 await p.locator('.branches [data-code=DFACT]').tap();
 assert.equal(await primary.getAttribute('data-best'),'check');await shot('guide-before');
 await primary.press('Enter');await respond(4,api);
 await tap('ちずに もどる');await p.reload();await p.locator('.trail').tap();
 assert.equal(await p.locator('.focus-node').getAttribute('data-code'),'G4B2DIV');
 await target('guide-watch','#watch/divpen');
 assert.equal((await state()).a.log.length,before+1);
 await p.reload();assert.equal(await primary.getAttribute('data-best'),'watch');
 assert.equal((await state()).a.events.at(-1).type,'visit');
 await tap('お手本で 練習した');await p.reload();await primary.waitFor();await shot('guide-return');
 assert.equal((await state()).a.events.at(-1).source,'map-support');
 assert.equal(await primary.getAttribute('data-best'),'check');
 await tap('自分で べつの 2もん');await respond(4,api);
 await tap('ここで やすむ');await tap('ここまでの きろく');await tap('ちずに もどる');
 await p.reload();assert.equal(await primary.getAttribute('data-best'),'check');
 await shot('guide-second');await primary.press('Enter');await respond(4,api);
 await tap('ちずに もどる');await shot('guide-due');
 const final=(await state()).a;
 assert.ok(final.due.G4B2DIV);assert.equal(new Set(final.log.map(x=>x.id)).size,final.log.length);
 assert.deepEqual(final.log.slice(-2).map(x=>x.id),['G4B2DIV-5','G4B2DIV-6']);
 assert.equal(final.log.filter(x=>x.c==='G4B2DIV'&&x.kind==='wrong').length,1);
 assert.equal(await primary.getAttribute('data-best'),'back');
 await p.clock.setFixedTime(new Date(final.due.G4B2DIV+1000));
 await p.reload();assert.equal(await primary.getAttribute('data-best'),'check');
 await primary.press('Enter');await respond(4,api);await tap('ちずに もどる');
 await shot('guide-later');
 assert.equal((await state()).a.log.at(-1).id,'G4B2DIV-7');
 assert.match(await p.locator('.focus-node').innerText(),/習得の目安/);
 const flowers=async()=>{
   await tap('島を みる');
   const tile=p.locator('.land[data-area=A]');
   const res=[await tile.innerText(),await tile.locator('svg circle[fill="#ffbd3a"]').count()];
   await tap('近くの ちず');return res
 };
 const baseline=await flowers();assert.ok(baseline[1]>0);
 const star=(await state()).a;
 const revisit=p.context().waitForEvent('page');
 await p.locator('.focus-node a[href*="#watch/midzero"]').tap();
 const view=await revisit;await view.waitForLoadState('domcontentloaded');await view.close();
 await p.bringToFront();
 for(const format of ['visit','practice']){
   if(format==='practice')await p.evaluate(key=>{
     const s=JSON.parse(sessionStorage.getItem(key));
     s.a.events.at(-1).type='practice';sessionStorage.setItem(key,JSON.stringify(s))
   },key);
   await p.reload();
   assert.equal(await primary.getAttribute('data-best'),'back');
   assert.match(await p.locator('.focus-node').innerText(),/★ 習得の目安/);
   assert.deepEqual(await flowers(),baseline);
   const after=(await state()).a;
   assert.equal(after.events.length,star.events.length+1);
   assert.equal(after.events.pop().source,'map-open');assert.deepEqual(after,star);
   await shot('guide-visit-'+format)
 }
 await tap('先生・大人の 系統図');
 assert.match(await p.locator('.atlas').innerText(),/教材の訪問 2回。本人が練習を記録 1回/);
 await start(4);await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
 const select=async c=>{await tap('先生・大人の 系統図');await p.locator('select').selectOption(c);await tap('近くの ちず')};
 await select('DFACT');await tap('1もん ためす');await p.locator('form input').fill('24');
 await tap('これにする');await tap('つぎへ');await tap('あとで 見る');await tap('ちずに もどる');
 assert.equal(await primary.getAttribute('data-best'),'practice');
 await shot('guide-practice');await target('guide-inverse','#division/6');
 assert.equal((await state()).a.log.length,1);
 assert.equal(await primary.getAttribute('data-best'),'practice');
 await tap('お手本で 練習した');assert.equal(await primary.getAttribute('data-best'),'check');
 await select('FEATURE');assert.equal(await p.locator('.focus-node a[href*="watch"]').count(),0);
 await select('KEEP');assert.equal(await p.locator('.focus-node a').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS guided map')
}finally{await b.close();if(server.listening)server.close()}
