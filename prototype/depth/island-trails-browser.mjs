import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {network} from './island-model.mjs';
import {createRequire} from 'node:module';
import {readFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=process.env.CHECKUP_SCREEN_DIR;
if(out)mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({hasTouch:true,viewport:{width:1366,height:768},locale:'ja-JP',reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(40000);
 await p.route('**/*',route=>{
   const {host,pathname}=new URL(route.request().url());
   if(host!=='trial.test'||!/^\/(depth|checkup)\/[a-zA-Z0-9_.\/\-]+$/.test(pathname)||pathname.includes('..'))return route.abort();
   return route.fulfill({body:readFileSync(new URL('..'+pathname,import.meta.url)),contentType:pathname.endsWith('.mjs')?'text/javascript':pathname.endsWith('.json')?'application/json':'text/html; charset=utf-8'})
 });
 const btn=name=>p.getByRole('button',{name,exact:true});
 const key='depth-choice/1';
 const current=()=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k)),key);
 const start=async g=>{
   if(p.url().startsWith("https://trial.test/"))await p.evaluate(()=>sessionStorage.clear());
   await p.goto('https://trial.test/depth/choice.html?view=map');
   await btn(g+'年').tap();await p.locator('.focus-node').waitFor()
 };
 const snap=async(name,fullPage=false)=>{
   await p.evaluate(()=>document.fonts.ready);
   if(out)await p.screenshot({path:join(out,'after-'+name+'.png'),fullPage,animations:'disabled'});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name);
   const clipped=await p.locator('.voyage :is(button,a,summary)').evaluateAll(nodes=>nodes
     .filter(x=>{
       if(!x.getClientRects().length)return false;
       // The connector pseudo-elements intentionally extend outside the button.
       // Check actual text bounds and all visible touch targets.
       const box=x.getBoundingClientRect(),range=document.createRange();
       range.selectNodeContents(x);
       return box.height<47.9||box.width<47.9||[...range.getClientRects()].some(r=>r.left<box.left-1||r.right>box.right+1)
     })
     .map(x=>x.innerText));
   assert.deepEqual(clipped,[],name);
 };
 const size=(width,height)=>p.setViewportSize({width,height});
 await start(6);await snap('wide');
 assert.equal(await p.locator('.focus-node .bloom').count(),0);
 assert.equal(await p.locator('.branches .next-port').count(),0);
 await btn('島を みる').press('Enter');await snap('sea');
 await size(390,844);await snap('phone-sea',true);
 await btn('近くの ちず').tap();await snap('phone');
 await start(1);await snap('first',true);
 assert.equal((await current()).map.code,'NCOUNT');

 const graph=JSON.parse(readFileSync(new URL('./catalog.json',import.meta.url))).graph;
 const net=network(graph);
 assert.equal(net.by.size,260);
 assert.equal(graph.reduce((n,x)=>n+x.incoming.length,0),419);
 const pilot=childPilot(bank,1,graph);
 const answer=async()=>{
   const q=pilot.q(pilot.plan((await current()).a,Date.now()).id);
   if(q.choices)await p.locator('form button[aria-pressed]').nth(q.choices.indexOf(q.answer)).tap();
   else await p.locator('form input').fill(q.answer);
   await btn('これにする').tap();
   await btn('つぎへ').press('Enter')
 };
 await btn('1もん ためす').tap();await answer();await btn('ちずに もどる').tap();
 await snap('progress',true);
 await size(1366,768);await snap('earned');
 await btn('島を みる').tap();await snap('earned-sea');
 const earned=(await current()).a;
 assert.equal(earned.log.length,1);
 const assertUnchanged=async()=>assert.deepEqual((await current()).a,earned);
 assert.equal(await p.locator('.land .bloom').count(),1);
 assert.equal(await p.locator('[data-area=A] .bloom').count(),1);
 await p.locator('[data-area=A]').press('Space');
 await p.locator('.spot[data-code=NCOUNT].flowered').press('Enter');
 const next=p.locator('.next-port');
 assert.equal(await next.count(),1);
 assert.equal(await p.locator('.destination .seal').innerText(),'○ 正解あり');
 await next.press('Enter');
 const target=(await current()).map.code;
 assert.notEqual(target,'NCOUNT');
 assert.equal(await p.locator('.focus-node.flowered').count(),0);
 await p.locator('.trail').press('Enter');
 assert.equal((await current()).map.code,'NCOUNT');
 await assertUnchanged();
 await p.reload();await p.locator('.focus-node.flowered').waitFor();await assertUnchanged();
 await size(320,680);await snap('small',true);
 await p.emulateMedia({forcedColors:'active'});
 await snap('contrast',true);
 await p.emulateMedia({forcedColors:'none'});
 await btn('先生・大人の 系統図').tap();
 assert.equal(await p.locator('option').count(),260);
 assert.equal(await p.locator('.voyage,.islet').count(),0);
 const edges=net.near.get('NCOUNT');
 assert.equal(await p.locator('.atlas .spot').count(),edges.length);
 await assertUnchanged();
 await start(2);await btn('島を みる').tap();await snap('second',true);
 await start(6);await btn('島を みる').tap();await snap('small-sea',true);
 const imageShapes=await p.locator('.land svg').evaluateAll(nodes=>nodes.map(x=>x.innerHTML));
 assert.equal(new Set(imageShapes).size,6);
 await btn('近くの ちず').tap();
 // The number of answers is never a fraction of mastery. Exercise high
 // counts, inference and pending states with an isolated view fixture.
 const tests=await p.evaluate(async key=>{
   const {showMap}=await import('./island-ui.mjs');
   const {network,area}=await import('./island-model.mjs');
   const {graph}=await (await fetch('./catalog.json')).json();
   const net=network(graph);
   const s=JSON.parse(sessionStorage.getItem(key));
   const code=s.map.code;
   const group=[...net.by.values()].filter(n=>n.grade&&area(n)==='A');
   const others=group.filter(n=>n.code!==code);
   const el=(tag,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;x.className=cls;return x};
   const container=document.querySelector('#view');
   function run(view,status,count){
     s.map={view,code};
     const rows=group.map(n=>({code:n.code,status:n.code===code?status:others.indexOf(n)<count?'correct':'unknown',correct:n.code===code?0:1}));
     const fake={summary:()=>({rows}),resume:()=>{},plan:()=>null,calculation:()=>({code}),family:()=>null};
     showMap({s,p:fake,net,links:{},el,add:(...args)=>container.replaceChildren(...args),
       b:(name,fn,cls)=>el('button',name,cls),line:t=>el('p',t),title:t=>el('h1',t),fold:t=>el('details',t),audio:()=>null,
       action:()=>el('div')});
     const card=container.querySelector('.focus-node,.land');
     return [card.querySelectorAll('.bloom').length,card.querySelector(view==='near'?'.seal':'.lagoon span').textContent,
       card.classList.contains('flowered'),card.querySelector('.petals i')?.style.width]
   }
   return {total:group.length,seven:run('islands','inferred',7),six:run('islands','inferred',6),
     states:['inferred','held','help','prior','wrong','mixed','unknown'].map(status=>run('near',status,0))}
 },key);
 assert.equal(tests.seven[0],6);assert.equal(tests.seven[1],'正解あり 7 / '+tests.total);
 assert.ok(parseFloat(tests.seven[3])>parseFloat(tests.six[3]));
 assert.deepEqual(tests.states.map(x=>x[1]),['◇ 推定','Ⅱ あとで','△ 練習中','▧ 前の記録','△ もう一度','↺ 見直し','・ まだ']);
 assert.ok(tests.states.every(([n,,flower])=>n===0&&!flower));
 console.log('PASS',b.version(),'map, next/back, six islands, 7 badge states, uncapped tallies, 260 concepts, 419 edges');
 assert.deepEqual(errors,[]);
}finally{await b.close()}
