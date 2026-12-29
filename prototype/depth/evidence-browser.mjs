import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {bank as raw} from './catalog.mjs';
import {contrastBank} from './evidence-pilot.mjs';
import {childPilot} from './choice-flow.mjs';
import {beginCheck} from './island-model.mjs';
const bank=contrastBank(raw);
const goals=JSON.parse(readFileSync(new URL('goal-priority.json',import.meta.url)));
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({channel:'chrome'});
try{
 const ctx=await b.newContext({viewport:{width:390,height:840},hasTouch:true,locale:'ja-JP',serviceWorkers:'block'});
 const publicLobby=process.env.CHECKUP_PUBLIC_LOBBY;
 const origin=publicLobby?new URL(publicLobby).origin:null;
 await ctx.route('**/*',route=>{
   const url=new URL(route.request().url());
   return url.origin===origin&&url.pathname.startsWith('/shogakusansu-trial/teacher-demo/')?route.continue():route.abort()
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
 p.setDefaultTimeout(20000);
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
   await p.locator('#view h1').waitFor();
   await p.evaluate(h=>{sessionStorage.clear();localStorage.clear();if(h)localStorage.setItem('sansu-step:checkup:1',JSON.stringify(h))},history);
   await p.reload();await btn(g+'年').waitFor();
   if(history)await p.locator('input').nth(1).check();
   await tap(g+'年')
 };
 const select=async c=>{await tap('先生・大人の 系統図');await p.locator('select').selectOption(c);await tap('近くの ちず')};


 const enter=async c=>{
   const f=bank.families.find(x=>x.code===c);
   await start(f.grade);await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
   await select(c);await tap('1もん ためす');
   return f.items;
 };
 const submit=async(q,v)=>{
   const buttons=p.locator('form button[aria-pressed]');
   if(q.choices){
     if(q.labels)assert.deepEqual(await buttons.allTextContents(),q.labels);
     await buttons.nth(q.choices.indexOf(v)).tap();
   }else await p.locator('form input').fill(v);
   await tap('これにする');await btn('つぎへ').waitFor();
   const r=(await state()).a.log.at(-1);
   assert.equal(r.id,q.id);
   assert.equal(r.kind,v===q.answer?'correct':'wrong');
   if(q.why)assert.ok((await show(p)).includes(q.why));
   return r;
 };
 for(const {code:c} of goals){
   const items=await enter(c),q=items[0];
   await shot('candidate-'+c);
   if(c==='KEEP'){
    const r=await submit(q,q.answer);
    assert.ok(r.part&&r.limited);await tap('つぎへ');await tap('ちがう ときも ためす');
    await submit(items[1],items[1].answer);continue
   }
   if(c==='G3B3SPHERE'){
    await submit(q,'1');await tap('つぎへ');await tap('考え方を一つずつ確認');
    await shot('candidate-sphere-probe');await submit(items[1],items[1].answer);continue
   }
   if(!c.startsWith('G5B3')){
    await submit(q,q.predictions.H1);continue
   }
   for(const h of ['H1','H2']){
    if(h==='H2')await enter(c);
    const r=await submit(q,q.predictions[h]);assert.deepEqual(r.matches,[h]);
    await tap('つぎへ');await tap('考え方を一つずつ確認');
    const probe=items[h==='H1'?1:2];
    const result=await submit(probe,probe.answer);assert.ok(result.part);
   }
   await enter(c);await tap('おしえて');await tap('つぎへ');await tap('べつの もんだいへ');
   assert.equal((await state()).a.limit,2);
   await shot('candidate-fresh-'+c);
   await submit(items[4],items[4].answer);await tap('つぎへ');
   await p.reload();await btn('これにする').waitFor();
   await submit(items[5],items[5].answer);
   const a=(await state()).a;
   assert.ok(a.due[c]);
   console.log(c,a.log.map(r=>[r.stage,r.kind]))
 }
 const legacyPilot=childPilot(raw,5,JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph);
 const legacy=legacyPilot.start();
 beginCheck(legacyPilot,legacy,'G5B3PROBLEM');
 const old=legacyPilot.q(legacyPilot.plan(legacy).id);
 legacyPilot.answer(legacy,old.id,old.answer,'');
 await p.evaluate(({a,q})=>sessionStorage.setItem('step:teacher-depth:choice:1',JSON.stringify({g:5,a,screen:'feedback',feedback:{id:q.id,value:q.answer}})),{a:legacy,q:old});
 await p.reload();
 await p.getByText('まえの もんだいの 記録だよ。いまの もんだいは まだ ためしていないよ。').waitFor();
 assert.match(await p.locator('.feedback').innerText(),/A組.*最も長く/);
 assert.equal((await state()).a.log[0].evidenceHold,'different-edition');
 assert.deepEqual(errors,[]);
 console.log('PASS 10 anchors, contrast branches, recall after support, and archived edition')
}finally{await b.close()}
