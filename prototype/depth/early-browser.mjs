import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
import {pilot} from './engine.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const published=process.argv.includes('--published');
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
 const p=await b.newPage({viewport:{width:380,height:844},hasTouch:true,locale:'ja-JP'});
 const errors=[],productionTouches=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',message=>{if(message.text().startsWith('QA production storage:'))productionTouches.push(message.text())});
 await p.addInitScript(()=>{
   const production='sansu-step:checkup:1';
   const get=Storage.prototype.getItem,set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
   if(get.call(localStorage,production)===null)set.call(localStorage,production,'{"demoIsolationSentinel":true}');
   window.qaVerifyProduction=()=>get.call(localStorage,production);
   for(const [name,run] of [['getItem',get],['setItem',set],['removeItem',remove]]){
     Storage.prototype[name]=function(key,...rest){
       if(this===localStorage&&key===production)console.log('QA production storage: '+name);
       return run.call(this,key,...rest)
     }
   }
 });
 p.setDefaultTimeout(35000);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();
 const next=async()=>{assert.equal(await p.locator('form').count(),0);await p.locator('[data-feedback-next]').tap()};
 const pick=async name=>{await tap(name);await next()};
 const {stories}=await import('./early-content.mjs');
 const state=year=>p.evaluate(y=>JSON.parse(localStorage.getItem('step:teacher-depth:early:'+y+':1')),year);
 const shot=async name=>{
  assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name);
  if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({path:process.env.CHECKUP_SCREEN_DIR+'/'+name+'.png',fullPage:true});
 };
 const start=async y=>{await p.goto(new URL('early.html?g='+y,base).href);await btn('5もん はじめる').waitFor()};
 const fill=async value=>{const x=p.locator('input:visible').first();await x.fill(value);await x.press('Enter')};
 const clear=async()=>{await p.evaluate(()=>{for(const year of [1,2])localStorage.removeItem('step:teacher-depth:early:'+year+':1')})};
 p.on('dialog',d=>d.accept());
 for(const y of [1,2]){
   const api=pilot(bank,y);
   await start(y);await shot('home'+y);await tap('5もん はじめる');
   for(let i=0;i<23;i++){
     const s=(await state(y)).check,t=api.plan(s);
     if(!t){if(!await btn('くわしく 3もん').count())break;await tap('くわしく 3もん');continue}
     const q=api.q(t.id);await shot(q.id);
     if(i===0){
       await tap(q.answer[0]);await tap('やすむ');await p.reload();await tap('つづきから');
       assert.equal(await p.locator('form input').inputValue(),q.answer[0]);
     }
     if(q.id.startsWith('ALIGN'))assert.match(await p.locator('h1').innerText(),/ひだりの はしを そろえて/);
     if(q.choices){await p.locator('[data-value="'+q.answer+'"]').tap();await tap('これにする')}
     else if(i===0){
       await p.locator('form input').fill(q.answer);
       await p.locator('form').evaluate(form=>{
         form.dispatchEvent(new Event('submit',{cancelable:true}));
         form.dispatchEvent(new Event('submit',{cancelable:true}));
       });
       await p.getByRole('heading',{name:'○ あって いるよ'}).waitFor();
       await p.reload();await p.getByRole('heading',{name:'○ あって いるよ'}).waitFor();
       assert.equal((await state(y)).check.log.length,1);
       assert.ok((await p.locator('main').innerText()).includes(q.answer));
       await shot('feedback'+y);
     }else await fill(q.answer);
     assert.equal((await state(y)).check.log.at(-1)?.kind,'correct',q.id);
     await next();
     if(i===4)await shot('summary'+y);
   }
   assert.ok((await state(y)).check.log.length>=10);console.log('PASS breadth and precision',y);
   await clear();await start(y);await tap('5もん はじめる');await tap('おしえて');await p.getByRole('heading',{name:'あとで いいよ'}).waitFor();await next();await shot('help'+y);
   assert.equal((await state(y)).check.log[0].kind,'help');
   const link=p.getByRole('link',{name:y===1?/そろばん/:/くらいの/});
   await p.locator('summary').first().tap();
   assert.equal(await link.getAttribute('target'),'_blank');
   assert.ok((await link.getAttribute('href')).includes(y===1?'100dama-soroban':'kuraidorihyo'));
   await p.reload();await tap('べつの もんだいへ');
   for(const i of [4,5]){const a=(await state(y)).check,f=api.family(y===1?'NCOUNT':'PLACE');
    assert.equal(api.plan(a).id,f.items[i].id);await fill(f.items[i].answer);await next()}
   assert.ok(Object.keys((await state(y)).check.due).length);
   await p.locator('summary').first().tap();await tap('かくのが むずかしい');
   assert.equal((await state(y)).check.log.at(-1).kind,'held');
   assert.doesNotMatch(await p.locator('#app').innerText(),/こたえ　/);await next();
   await clear();await start(y);await tap(y===1?'ひとつずつ のせる':'おなじ かずずつ');
   await shot('lab'+y);
   await p.setViewportSize({width:1366,height:768});
   const firstBall=p.locator('[data-ball="0"]');
   await firstBall.focus();await p.keyboard.press('Enter');
   assert.equal(await p.locator('.tray').first().evaluate(e=>e===document.activeElement),true);
   await p.keyboard.press('Enter');
   assert.equal(await p.locator('[data-ball="1"]').evaluate(e=>e===document.activeElement),true);
   await firstBall.press('Enter');await btn('たまを もどす').press('Enter');
   assert.ok((await state(y)).lab.placed.every(t=>t===-1));
   await shot('keyboard-lab'+y);await p.setViewportSize({width:380,height:844});
   await tap('おしえて');await next();await tap('ぜんぶ みる');await shot('lab-lesson'+y);
   const practice=p.locator('a[href*="sansu-hitotsuzutsu"]');
   assert.equal(await practice.getAttribute('target'),'_blank');
   assert.ok((await practice.getAttribute('href')).includes('#'+api.family(y===1?'MATCH':'SHAREEQ').stage));
   if(process.env.CHECKUP_LIVE==='1'){
     await p.getByText('どうぐで れんしゅう',{exact:true}).tap();
     const [tab]=await Promise.all([p.waitForEvent('popup'),practice.tap()]);
     await tab.waitForLoadState('domcontentloaded',{timeout:75000});
     await tab.getByText('ヒント',{exact:true}).first().waitFor({timeout:65000});
     assert.ok((await tab.locator('body').innerText()).includes(y===1?'ひとつに しるしを ひとつ':'同じ数ずつ 配る'));
     if(y===2)await tab.getByRole('button',{name:/^1人目/}).first().tap();
     console.log('LIVE',tab.url(),(await tab.locator('body').innerText()).slice(0,125));
     await tab.getByText('ヒント',{exact:true}).first().tap();
     await tab.close();await p.bringToFront();await btn('べつの かずで ためす').waitFor();
     assert.equal((await state(y)).labRows.length,1)
   }
   await tap('べつの かずで ためす');
   const x=(await state(y)).lab;
   if(y===2)assert.equal(x.n/x.trays,4);
   for(let i=0;i<(y===1?x.trays:x.n);i++){
     await p.getByRole('button',{name:(i+1)+'こめの たま まだ'}).tap();await p.locator('.tray').nth(i%x.trays).tap()
   }
   await tap('これにする');assert.equal((await state(y)).labRows.at(-1).kind,'correct');await next();
   await tap('はじめに もどる');await tap('おはなしで ためす');await shot('story'+y);
   await tap('おしえて');await p.reload();await next();await tap('ほかの おはなしへ');
   assert.equal((await state(y)).story.at,1);
   for(let i=1;i<3;i++){
     const w=(await state(y)).story,c=stories[w.ids[i]];
     assert.equal(await p.locator('svg').count(),0);assert.equal(await btn('÷').count(),0);
     assert.equal(await btn('×').count(),y===1?0:1);
     await fill(c.expression+(i===1?'＝99':'＝□'));await next();
   }
   assert.equal((await state(y)).words[1].writtenResult,'contrast');
   assert.equal((await state(y)).words[1].result,'match');
   assert.equal((await state(y)).words[1].context,'other');
   assert.equal((await state(y)).words[1].afterFeedback,false);
   assert.equal((await state(y)).words[2].afterFeedback,true);
   assert.equal(await btn('これを たしかめる').count(),2);await btn('これを たしかめる').first().tap();
   await tap('おしえて');await next();await tap('きろくへ');assert.equal(await btn('これを たしかめる').count(),1);
   await tap('これを たしかめる');
   const c=stories[(await state(y)).story.chosen];
   await pick(c.target[0]);await pick(c.relation[0]);await fill(c.answer);await next();await pick(c.meaning[0]);await fill(c.check);await next();
   await shot('record'+y);await tap('べつの おはなしへ');assert.ok((await state(y)).story.ids.every(id=>id%6>=3));
   console.log('PASS hold, lesson, pair, objects, frozen expression, separate calculation, resume, new stories',y)
 }
 assert.deepEqual(errors,[]);
 assert.deepEqual(productionTouches,[]);
 assert.equal(await p.evaluate(()=>window.qaVerifyProduction()),'{"demoIsolationSentinel":true}')
}finally{await b.close();server.close()}
