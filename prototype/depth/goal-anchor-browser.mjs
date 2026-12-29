import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
const goals=JSON.parse(readFileSync(new URL('goal-priority.json',import.meta.url)));
const {chromium}=createRequire(import.meta.url)('playwright');
const b=await chromium.launch({channel:'chrome'});
try{
 const ctx=await b.newContext({viewport:{width:390,height:840},hasTouch:true,locale:'ja-JP',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.abort());
 const p=await ctx.newPage();
 const show=async q=>(await q.locator('body').innerText()).replace(/\s+/g,' ').trim();

 const base='https://trial.test/depth/choice.html';
 await ctx.route('https://trial.test/**',route=>{
   const path=new URL(route.request().url()).pathname;
   if(!/^\/(depth|checkup)\/[a-zA-Z0-9_.\/-]+$/.test(path)||path.includes('..'))return route.abort();
   return route.fulfill({body:readFileSync(new URL('..'+path,import.meta.url)),contentType:path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html; charset=utf-8'})
 });
 const errors=[];p.on('pageerror',e=>console.error(e.message)||errors.push(e.message));
 p.setDefaultTimeout(9500);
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
 const select=async c=>{await tap('先生・大人の 系統図');await p.locator('select').selectOption(c);await tap('近くの ちず')};

 for(const {code:c,anchor} of goals){
   const q=bank.families.find(x=>x.code===c).items[0];
   const value=q.predictions.H1;
   await start(6);await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
   await select(c);await tap('1もん ためす');

   await shot('audit-'+c);
   console.log(c,(await show(p)).slice(0,160));
   if(q.choices)await p.locator('form button[aria-pressed]').nth(q.choices.indexOf(value)).tap();
   else await p.locator('form input').fill(value);
   await tap('これにする');await btn('つぎへ').waitFor();
   assert.equal((await state()).a.log.at(-1).id,anchor);
   await shot('audit-after-'+c)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
