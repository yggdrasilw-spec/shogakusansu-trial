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
   await p.locator('#view h1').waitFor();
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

 for(const g of [4,5,6]){
   const api=childPilot(bank,g,graph);
   await start(g);
   for(let i=0;i<5;i++)await respond(g,api);
   await shot('ops-'+g);
   await tap('きょうは おわる');await shot('ops-end-'+g);
   const end=await p.locator('.operation').innerText();
   if(g!==6)assert.match(end,/まだ 答えていません/);
   else assert.match(end,/答えたのは 1つ/);
   await tap('きろくへ もどる');await p.getByText('ほかの 計算を 1もん えらぶ',{exact:true}).tap();
   if(g===5){
     await tap('分母がちがうひき算');await tap('おしえて');
     await btn('べつの 数で ためす').waitFor();
     await tap('つぎへ');await p.reload();
     await p.getByText('ほかの 計算を 1もん えらぶ',{exact:true}).tap();
     assert.match(await p.locator('.operation').innerText(),/説明を見た/);
     await shot('ops-resume');await tap('分母がちがうひき算（べつの数）');
     assert.equal(await h(),'7/8 − 1/3');
     await tap('ここで やすむ');await p.reload();await tap('つづきから');
     assert.equal(await h(),'7/8 − 1/3');
     await p.locator('form input').fill('13/24');await tap('これにする');await tap('つぎへ');
     assert.match(await p.locator('.operation').innerText(),/例を見たあと/);
     assert.equal((await state()).a.log.length,5);
     const rows=(await state()).a.differences;
     assert.deepEqual(rows.map(x=>[x.id,x.kind,x.afterExample]),[['diff-a','help',false],['diff-b','correct',true]]);
     await p.reload();await btn('きょうは おわる').waitFor();
     assert.equal(await p.locator('.operation button').filter({hasText:'分母がちがうひき算'}).count(),0)
   }else{
     await tap(g===4?'小数のひき算':'5年の分数のたし算');await respond(g,api);
     assert.equal((await state()).a.log.at(-1).cued,true)
   }
   await tap('きょうは おわる');await p.reload();await btn('きろくへ もどる').waitFor();
   await shot('ops-end2-'+g);
 }
 assert.deepEqual(errors,[]);console.log('PASS upper-grade per-operation ledger, exit without calculation, explicit choice, support and fresh answer')
}finally{await b.close();if(server.listening)server.close()}
