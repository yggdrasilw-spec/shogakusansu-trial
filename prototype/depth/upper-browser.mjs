import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
import {pilot} from './engine.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const published=process.argv.includes('--published');
import {cards,next} from './upper-stories.mjs';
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
 const errors=[];p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
 p.setDefaultTimeout(18000);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();

 const state=g=>p.evaluate(g=>JSON.parse(localStorage.getItem('step:teacher-depth:upper:'+g+':1')),g);
 const shot=async name=>{
   if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({fullPage:true,path:process.env.CHECKUP_SCREEN_DIR+'/'+name+'.png'});
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name)
 };
 const start=async g=>{await p.goto(new URL('upper.html?g='+g,base).href);await btn('最大5問で始める').waitFor()};
 const fill=async value=>{const x=p.locator('form input');await x.fill(value);await x.press('Enter')};
 const clear=async g=>{await p.evaluate(y=>localStorage.removeItem('step:teacher-depth:upper:'+y+':1'),g);await start(g)};
 const step=async(g,reload=false)=>{
   await btn('つぎへ').waitFor();const before=await state(g);assert.ok(before.feedback);
   assert.equal(await p.locator('form input').count(),0);
   const row=before.feedback.word?before.forms[before.active].rows.at(-1):before.a.log.at(-1);
   if(!row.hold&&!row.reason){
     assert.ok((await p.locator('body').innerText()).includes('あなたの答え'));
     assert.ok(await p.locator('.strip,.segments,.squares').count());
   }
   if(reload){await p.reload();await btn('つぎへ').waitFor();assert.deepEqual(await state(g),before)}
   await tap('つぎへ');assert.ok(!(await state(g)).feedback)
 };
 for(const g of [4,6]){
   const api=pilot(bank,g);
   await start(g);await tap('最大5問で始める');
   for(let k=0;k<30;k++){
     const a=(await state(g)).a,t=api.plan(a);
     if(!t){
       if(!await btn('くわしく 最大3問').count())break;
       await tap('くわしく 最大3問');continue
     }
     const q=api.q(t.id);
     await shot(q.id);
     if(!k){
       await tap('1');await tap('休む');await p.reload();await tap('つづきから');
       assert.equal(await p.locator('form input').inputValue(),'1');
       if(g===6){await fill('1/0');assert.equal((await state(g)).a.log.length,0)}
     }
     if(q.choices){await p.locator('[data-value="'+q.answer+'"]').tap();await tap('これにする')}
     else if(!k){
       await p.locator('form input').fill(q.answer);
       await p.locator('form').evaluate(form=>{
         const submit=()=>form.dispatchEvent(new Event('submit',{cancelable:true}));
         submit();submit()
       });
       assert.equal((await state(g)).a.log.length,1);
       assert.deepEqual(errors,[],'A stale form must not submit again');
       for(const [width,height] of [[320,640],[390,844],[1366,768]]){
         await p.setViewportSize({width,height});
         await shot('feedback'+g+'-'+width);
         assert.ok((await btn('つぎへ').boundingBox()).height>=44);
       }
       await p.setViewportSize({width:360,height:800});
     }
     else await fill(q.format==='integer'&&q.answer.includes('/')?String(q.answer.split('/').reduce((a,b)=>a/b)):q.answer);
     assert.equal((await state(g)).a.log.at(-1).kind,'correct',q.id);
     await btn('つぎへ').waitFor();
     if(k<5)await shot('feedback'+q.id);
     await step(g,!k);
     if(k===4)await shot('summary'+g)
   }
   console.log('PASS wide/fine',g,(await state(g)).a.log.length);
   assert.ok((await state(g)).a.log.length>12);
   await clear(g);await tap('最大5問で始める');
   const f=api.family(g===4?'A':'G6FMULINT');
   await fill(f.items[0].predictions.H1);
   assert.ok((await state(g)).a.offer.branch);await shot('wrong'+g);await tap('休む');await p.reload();await tap('つづきから');await step(g,true);
   await tap('1つ確かめる');const t=api.plan((await state(g)).a);
   assert.equal(t.stage,'probe');await tap('教えて');await step(g);
   await shot('learn'+g);
   assert.ok((await p.locator('a').first().getAttribute('href')).includes(f.stage));
   await tap('別の問題で試す');
   for(const i of [4,5]){
     const a=(await state(g)).a;
     assert.equal(api.plan(a).id,f.items[i].id);await fill(f.items[i].answer);await step(g)
   }
   assert.ok((await state(g)).a.due[f.code]);
   await p.getByText('あとに回す・困った',{exact:true}).tap();await tap('文や図が読みにくい');
   assert.equal((await state(g)).a.log.at(-1).kind,'held');
   assert.ok(!(await p.locator('body').innerText()).includes('正しい答え'));await step(g);
   console.log('PASS probe/help/pair/hold',g);
   if(g===6){
     await clear(g);await tap('最大5問で始める');
     await p.evaluate(()=>{
       const key='step:teacher-depth:upper:6:1',snapshot=JSON.parse(localStorage.getItem(key));
       snapshot.a.broad=['G6FMULMEAN-1'];snapshot.a.limit=1;
       localStorage.setItem(key,JSON.stringify(snapshot))
     });
     await p.reload();
     await fill('27');
     await p.getByRole('heading',{name:'○ 正解です'}).waitFor();
     await p.getByText(/正しい答え\s+27 cm/).waitFor({timeout:2000});
     assert.notEqual(await p.locator('main aside').innerText(),'正しい答え　135/5');
     await step(g,true)
   }
   await clear(g);await tap('4つのお話へ');await shot('story'+g);
   await tap('教えて');await step(g);await tap('この組に戻る');
   for(let i=1;i<4;i++){
     const w=(await state(g)).forms[0];assert.equal(w.index,i);
     const c=cards[next(w).id];assert.equal(await p.locator('svg').count(),0);
     if(i===1){
       await p.locator('form input').fill(c.forms[0]+'＝999');
       await p.locator('form').evaluate(form=>{
         const submit=()=>form.dispatchEvent(new Event('submit',{cancelable:true}));
         submit();submit()
       });
       assert.equal((await state(g)).forms[0].rows.length,2);
       await shot('storySplit'+g);assert.equal((await state(g)).forms[0].rows.at(-1).written,'contrast')
     }else await fill(c.forms[0]+'＝□');
     await step(g,true)
   }
   assert.equal(await btn('このお話を確かめる').count(),3);
   await btn('このお話を確かめる').first().tap();
   for(let i=0;i<5;i++){
     const w=(await state(g)).forms[0],t=next(w),c=cards[t.id];
     if(Array.isArray(c[t.phase])){await tap(c[t.phase][0]);await tap('これにする')}
     else await fill(t.phase==='value'?c.value:c.result);
     assert.equal((await state(g)).forms[0].rows.at(-1).kind,'correct');
     await step(g)
   }
   await shot('result'+g);
   const scored=await state(g), rows=scored.forms[0].rows;
   assert.equal(rows.find(row=>row.phase==='value').phase,'value');
   await p.getByText('提示された式から計算',{exact:true}).waitFor();
   await p.getByText('別の式で計算を確認',{exact:true}).waitFor();
   assert.ok(await p.getByText('前の解説・支援のあとに立式',{exact:true}).count());
   await tap('新しい4問へ');
   assert.ok((await state(g)).forms[1].ids.every(id=>id%8>=4));
   await clear(g);await tap('4つのお話へ');await tap('教えて');await step(g);await tap('別のお話で試す');
   const alt=(await state(g)).forms[1];await fill(cards[next(alt).id].forms[0]);
   assert.equal((await state(g)).forms[1].rows[0].afterHelp,true);await step(g);await tap('前の組に戻る');
   assert.equal((await state(g)).forms[0].index,1);
   console.log('PASS stories and independent dimensions, help across blocks',g)
 }
 assert.deepEqual(errors,[])
}finally{await b.close();server.close()}
