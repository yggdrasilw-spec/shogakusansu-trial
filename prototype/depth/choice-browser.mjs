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
 for(let g=1;g<=6;g++){
   const api=childPilot(bank,g,graph);
   await start(g);
   for(let i=1;i<=5;i++)await respond(g,api,'g'+g+'-'+i);
   assert.equal(await h(),'ここまでの きろく');
   await shot('g'+g+'-break');await tap(api.calculation((await state()).a).title+'を 1もん');
   await respond(g,api,'g'+g+'-calc');
   assert.equal((await state()).a.log[5].stage,'manual');
   await tap('お話から 式を つくる');
   const w=(await state()).words,c=deck(g).find(x=>x.id===w.queue[0]);
   assert.equal(await h(),c.story||c.text);
   await shot('g'+g+'-story');await p.locator('form input').fill(c.expression||c.forms[0]);
   await p.locator('form input').press('Enter');assert.equal(await h(),'○ せいかい');
   await tap('この お話を くわしく');
   assert.equal(await h(),c.story||c.text);await tap(c.target[0]);await tap('これにする');
   await tap('きろくへ もどる');assert.equal((await state()).a.log.length,6);
   console.log('PASS G'+g+' five, choose calculation, form, target and return')
 }
 await start(5);await tap('おしえて');await btn('つぎへ').waitFor();
 await p.reload();await btn('つぎへ').waitFor();
 await tap('つぎへ');await tap('べつの もんだいへ');
 const api=childPilot(bank,5,graph);
 await respond(5,api,'after-help-1');await respond(5,api,'after-help-2');
 assert.ok((await state()).a.due.G5B2MULT);
 await tap('ここで やすむ');await tap('この端末に 保存');
 const due=(await state()).a.due.G5B2MULT;
 await p.evaluate(()=>sessionStorage.clear());await p.clock.setFixedTime(new Date(due+1000));
 await p.reload();await tap('前の つづきから');await tap('ここまでの きろく');await tap('日を おいて ためす');
 await respond(5,api,'later');assert.equal((await state()).a.log.at(-1).stage,'later');
 await p.clock.setFixedTime(new Date());
 await start(5);await p.locator('summary').first().tap();await tap('書きにくい');await tap('つぎへ');await tap('あとで 見る');
 assert.equal((await state()).a.focus.length,0);
 await tap('ここで やすむ');await p.reload();await tap('つづきから');
 assert.equal((await state()).a.log.length,1);
 const code='NCOUNT',f=bank.families.find(x=>x.code===code);let old=create();
 const push=(action,d,value)=>{old=transition(bank,old,action,{code,revision:old.revision,value},Date.now()-DAY*d)};
 push('start',6);push('answer',5,f.items[0].answer);push('independent',4.5);
 push('answer',4,f.items[4].answer);push('answer',3,f.items[5].answer);
 push('delayed',.6);push('answer',.5,f.items[6].answer);
 await start(1,old);assert.equal((await state()).a.previous.length,1);await tap('今も ためす');
 assert.equal((await state()).a.broad[0],f.items[3].id);
 old.answers[2].cued=true;await start(1,old);assert.equal((await state()).a.previous.length,0);
 assert.deepEqual(errors,[]);console.log('PASS support, input hold, resume, current-only history and opt-out')
}finally{await b.close();server.close()}
