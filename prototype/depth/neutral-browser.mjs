import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const published=!process.argv.includes('--source');
import {supplements} from './neutral-probes.mjs';
const server=published?require('../../tutor-lab/preview.cjs')():createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost');
  if(!/^\/(depth|checkup)\/[a-zA-Z0-9_./-]+$/.test(url.pathname)||url.pathname.includes('..'))throw Error();
  const bytes=await readFile(new URL('..'+url.pathname,import.meta.url));
  res.setHeader('Content-Type',url.pathname.endsWith('.mjs')?'text/javascript':url.pathname.endsWith('.json')?'application/json':'text/html; charset=utf-8');res.end(bytes);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const b=await chromium.launch({channel:'chrome'});
const origin='http://127.0.0.1:'+server.address().port;
const base=origin+(published?'/shogakusansu-trial/teacher-demo/depth/index.html':'/depth/index.html');
try{
 const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,locale:'ja-JP'});
 const errors=[],unexpectedStorage=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',msg=>{if(msg.text().startsWith('Probe used localStorage:'))unexpectedStorage.push(msg.text())});
 await p.addInitScript(()=>{
   const protectedKeys=['sansu-step:checkup:1','step:teacher-depth:upper:4:1'];
   const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
   for(const key of protectedKeys)if(get.call(localStorage,key)===null)set.call(localStorage,key,'keep');
   window.probeCheckLocal=()=>protectedKeys.map(key=>get.call(localStorage,key));
   for(const method of ['getItem','setItem','removeItem','clear']){
     const original=Storage.prototype[method];
     Storage.prototype[method]=function(key,...args){
       if(this===localStorage)console.error('Probe used localStorage: '+method+' '+key);
       return original.call(this,key,...args)
     }
   }
 });
 p.setDefaultTimeout(18000);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();


 const pageFor=c=>new URL('neutral.html?code='+c,base).href;
 const start=async c=>{
   await p.goto(pageFor(c));
   await p.evaluate(code=>sessionStorage.removeItem('step:teacher-depth:neutral:'+code+':1'),c);
   await p.reload();await btn('これにする').waitFor()
 };
 if(published){
   await p.goto(new URL('../index.html',base).href);
   await Promise.all([p.waitForURL(new URL('neutral.html',base).href),p.getByRole('link',{name:'考え方を確かめる追加問題'}).tap()]);
   assert.equal(await p.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
 }
 const shot=async name=>{
   if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({fullPage:true,path:process.env.CHECKUP_SCREEN_DIR+'/'+name+'.png'});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name)
 };
 for(const c of Object.keys(supplements)){
   await start(c);
   for(const [i,q] of supplements[c].items.entries()){
     assert.equal(await p.locator('h1').innerText(),q.ask);
     assert.equal(await p.locator('aside').count(),0);
     if(q.unit)assert.ok((await p.locator('form').innerText()).includes(q.unit));
     if(c==='LENUNIT')assert.equal(await p.locator('svg').count(),0);
     if(c==='EQSETS'&&i)assert.doesNotMatch(await p.locator('svg').getAttribute('aria-label'),/Aに3こ、Bに3こ、Cに3こ/);
     if(c==='TRIQUAD')assert.doesNotMatch(await p.locator('svg').getAttribute('aria-label'),/三角|四角/);
     await shot(q.id);
     if(q.options.length){await tap(q.key);await tap('これにする')}
     else{await p.locator('input').fill(q.key);await p.locator('input').press('Enter')}
     await btn('つぎへ').waitFor();assert.equal(await p.locator('h1').innerText(),'○ 正解です');
     assert.ok((await p.locator('aside').innerText()).includes(q.key));
     if(c==='LENUNIT')assert.ok(await p.locator('svg').count());
     if(c==='EQSETS'&&i)assert.match(await p.locator('svg').getAttribute('aria-label'),/Aに3こ、Bに3こ、Cに3こ/);
     if(!i&&['TRACE','LENUNIT','G5B4CAP','G3B3EXPR'].includes(c))await shot(q.id+'-feedback');
     await tap(i?'つぎへ':'別の問題をためす')
   }
   assert.equal(await p.locator('h1').innerText(),'ここまでです')
 }
 console.log('PASS 36 x 2 questions, manual feedback, 360px touch / Enter');
 await start('G5REDUCE');await tap('9/24');await tap('これにする');
 await p.reload();assert.equal(await p.locator('h1').innerText(),'大きさは同じ。まだ約分できます');
 assert.match(await p.locator('aside').innerText(),/3\/8/);
 await tap('別の問題をためす');await tap('4/7');await tap('これにする');
 assert.equal(await p.locator('h1').innerText(),'○ 正解です');await tap('つぎへ');
 await start('NCOUNT');await p.locator('input').fill('５');await p.locator('input').press('Enter');
 assert.equal(await p.locator('h1').innerText(),'○ 正解です');
 await start('RANGESEL');await p.locator('input').fill('六');await tap('これにする');
 assert.ok(await p.locator('[role=alert]').innerText());await p.locator('input').fill('6');await tap('これにする');
 assert.equal(await p.locator('h1').innerText(),'答えがちがいました');await tap('つぎへ');
 await start('EDGES');await p.locator('summary').tap();await tap('読みにくい');
 assert.equal(await p.locator('h1').innerText(),'保留です');assert.equal(await p.locator('aside').count(),0);
 await start('TRACE');await tap('教えて');assert.equal(await p.locator('h1').innerText(),'解き方を見てみよう');
 await p.reload();await btn('別の問題をためす').waitFor();
 assert.match(await p.locator('aside').innerText(),/正しい答え/);
 await tap('別の問題をためす');
 assert.equal(await p.locator('h1').innerText(),supplements.TRACE.items[1].ask);
 await tap('B');await p.reload();assert.equal(await btn('B').getAttribute('aria-pressed'),'true');
 await p.locator('form').evaluate(form=>{
   form.dispatchEvent(new Event('submit',{cancelable:true}));
   form.dispatchEvent(new Event('submit',{cancelable:true}));
 });
 await p.reload();await btn('つぎへ').waitFor();
 const saved=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('step:teacher-depth:neutral:TRACE:1')));
 assert.deepEqual(saved.rows.map(row=>[row.result,row.afterProbeFeedback,row.diagnosticEvidence]),[['held',false,false],['correct',true,false]]);
 await tap('つぎへ');await p.reload();assert.equal(await p.locator('h1').innerText(),'ここまでです');
 await tap('この組をはじめから');assert.equal(await p.locator('h1').innerText(),supplements.TRACE.items[0].ask);
 assert.deepEqual(await p.evaluate(()=>window.probeCheckLocal()),['keep','keep']);
 assert.deepEqual(unexpectedStorage,[]);
 assert.deepEqual(errors,[]);console.log('PASS wrong, hold, reload, supported transfer and isolated session');
}finally{await b.close();server.close()}
