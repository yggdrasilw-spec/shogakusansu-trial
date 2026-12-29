import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
import {pilot} from './engine.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const published=process.argv.includes('--published');
const api=pilot(bank);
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
const lobby=origin+'/shogakusansu-trial/teacher-demo/';
const base=published?lobby+'depth/index.html':origin+'/depth/index.html';
try{
 const p=await b.newPage({viewport:{width:360,height:800},hasTouch:true,locale:'ja-JP'});
 const errors=[],productionTouches=[],requests=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('console',message=>{if(message.text().startsWith('QA production storage:'))productionTouches.push(message.text())});
 p.on('request',request=>requests.push(request.url()));
 await p.addInitScript(()=>{
   const production='sansu-step:checkup:1';
   const get=Storage.prototype.getItem,set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;
   if(get.call(localStorage,production)===null)set.call(localStorage,production,'{"demoIsolationSentinel":true}');
   window.qaVerifyProduction=()=>get.call(localStorage,production);
   for(const [name,method] of [['getItem',get],['setItem',set],['removeItem',remove]]){
     Storage.prototype[name]=function(key,...rest){
       if(this===localStorage&&key===production)console.log('QA production storage: '+name);
       return method.call(this,key,...rest);
     };
   }
   window.qaSpeech=[];
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}};
   Object.defineProperty(speechSynthesis,'getVoices',{value:()=>window.qaNoVoice?[]:[{localService:true,lang:'ja-JP'}]});
   Object.defineProperty(speechSynthesis,'speak',{value:utterance=>window.qaSpeech.push(utterance.text)});
   Object.defineProperty(speechSynthesis,'cancel',{value:()=>{}});
 });
 p.setDefaultTimeout(18000);
 const btn=name=>p.getByRole('button',{name,exact:true});
 const tap=name=>btn(name).tap();
 const next=async()=>{assert.equal(await p.locator('form').count(),0);await p.locator('[data-feedback-next]').tap()};
 const storyAnswer=async()=>{await tap('答えを きめる');await next()};
 const storyChoice=async text=>{await tap(text);await next()};
 const storyFill=async value=>{await p.locator('input').fill(value);await storyAnswer()};
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('step:teacher-depth:5:1')).s);
 const shot=async name=>{if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({path:process.env.CHECKUP_SCREEN_DIR+'/'+name+'.png',fullPage:true});assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))};
 const send=async v=>{
   const before=await state(),id=api.plan(before).id,q=api.q(id);
   const x=v??q.answer;
   if(q.choices){await p.locator('input[type=radio][value="'+x+'"]').check();await tap('これにする')}
   else{
    const val=x.includes('/')&&q.format!=='fraction'?String(x.split('/').reduce((a,t)=>Number(a)/Number(t))):x;
    await p.locator('form input').fill(val);
    if(v==='72')await p.locator('form').evaluate(form=>{
      form.dispatchEvent(new Event('submit',{cancelable:true}));
      form.dispatchEvent(new Event('submit',{cancelable:true}));
    });
    else await p.locator('form input').press('Enter');
   }
   assert.equal((await state()).log.at(-1).id,id);
   assert.equal((await state()).log.length,before.log.length+1);
   if(v==='72'){
    await p.getByRole('heading',{name:'正しい答えと ちがいました'}).waitFor();
    await p.getByText(/正しい答えの例.*36/).waitFor();
    await p.getByText(/底辺と、それに直角な高さ/).waitFor();
    await tap('声で聞く');assert.match(await p.evaluate(()=>window.qaSpeech.at(-1)),/36.*底辺/);
    await shot('feedback-area');
    await p.reload();await tap('つづきから');
    await p.getByText(/正しい答えの例.*36/).waitFor();
    assert.equal((await state()).log.length,before.log.length+1);
   }
   await next();
 };
 if(published){
   await p.goto(lobby);
   await p.getByRole('heading',{name:'教員向け 算数診断デモ'}).waitFor();
   const links=await p.getByRole('main').locator('a').evaluateAll(a=>a.map(link=>link.href));
   assert.deepEqual(links,[lobby+'depth/early.html?g=1',lobby+'depth/early.html?g=2',lobby+'depth/three.html',lobby+'depth/stories.html',lobby+'depth/upper.html?g=4',base,lobby+'depth/upper.html?g=6',lobby+'depth/choice.html',lobby+'depth/choice.html?view=map']);
   assert.match(await p.locator('meta[name=robots]').getAttribute('content'),/noindex/);
   await shot('teacher-demo-entry');
   await p.getByRole('link',{name:'小5の粗・精密診断'}).tap();
 }else await p.goto(base);
 await btn('ざっくり 始める').waitFor();await shot('start');await tap('ざっくり 始める');
 await send();await shot('area');await send('72');await tap('短い練習をする');await shot('learn');
 await tap('別の問題を自分で解く');await send();await send();assert.ok((await state()).due.G5B4AREA);
 await p.locator('form input').fill('25');await tap('ここで休む');await p.reload();await tap('つづきから');
 assert.equal(await p.locator('form input').inputValue(),'25');await send();await shot('mean');
 for(let i=0;i<15&&await p.locator('form').count();i++)await send();
 await shot('summary');console.log('PASS touch, lesson, pair, resume, keyboard');
 p.on('dialog',d=>d.accept());
 await tap('試作の記録を消す');await tap('ざっくり 始める');
 for(let i=0;i<11;i++)await send();
 await tap('くわしく 続ける');for(let i=0;i<5;i++)await send();
 await shot('map');assert.equal(await btn('この問題も解く').count(),2);
 await p.getByText('まだ見ていない所を選ぶ').tap();await p.locator('select').selectOption('G5B3NET');await tap('ここを確かめる');await send();await btn('この問題も解く').first().tap();assert.equal(api.plan(await state()).id,'G4PART-1');
 await send('1/3');assert.equal(api.status(await state(),'G4PART'),'wrong');
 console.log('PASS coarse, fine, omission, override');
 const three=pilot(bank,3),g3=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('step:teacher-depth:3:1')).s);
 const enter=async x=>{const t=three.plan(await g3());const item=three.q(t.id);
   await p.locator('form input').fill(x||item.answer);await p.locator('form input').press('Enter');
   assert.equal((await g3()).log.at(-1).id,t.id);await next()};
 await p.goto(new URL('three.html',base).href);await tap('5問 はじめる');
 await tap('声で聞く');assert.match(await p.evaluate(()=>window.qaSpeech.at(-1)),/32.*わる.*8/);
 await p.evaluate(()=>{window.qaNoVoice=true});await tap('声で聞く');await p.getByText('端末の日本語音声がありません。読み方は保留にできます。').waitFor();
 for(const n of ['fact','circle','ruler','bars','box']){await shot('g3-'+n);await enter()}
 await tap('くわしく 続ける');
 assert.notEqual(three.plan(await g3()).id,'V3-D-01');
 for(let i=0;i<4;i++)await enter();
 await shot('g3-normal-four');assert.equal(await btn('この問題も解く').count(),0);
 await tap('試作の記録を消す');await tap('5問 はじめる');
 for(let i=0;i<5;i++)await enter();
 await p.evaluate(()=>{const k='step:teacher-depth:3:1';const saved=JSON.parse(localStorage.getItem(k));saved.s.experimental=true;localStorage.setItem(k,JSON.stringify(saved))});
 await p.reload();await tap('つづきから');
 await tap('くわしく 続ける');await shot('g3-transfer');assert.equal(await p.locator('svg path').last().evaluate(e=>getComputedStyle(e).fill),'none');
 assert.equal(await p.locator('svg path').count(),9);
 assert.equal(await p.locator('svg rect').getAttribute('height'),'63');await enter('１５');await enter();await enter();await enter();
 assert.equal(await btn('この問題も解く').count(),2);
 await btn('この問題も解く').first().tap();await enter('6');
 assert.equal(three.deferred(await g3(),Date.now()).length,0);
 await tap('試作の記録を消す');await tap('5問 はじめる');await enter();await tap('おしえて');
 await p.getByRole('heading',{name:'保留にしました'}).waitFor();
 assert.equal(await p.getByText(/正しい答えの例/).count(),0);await shot('feedback-held');await next();
 await shot('g3-radius');await p.reload();await tap('つづきから');await tap('別の問題を自分で解く');await enter();await enter();
 assert.ok((await g3()).due.G3CIRCLE);assert.equal(three.plan(await g3()).id,'G3B3TICKS-1');
 await p.locator('summary').tap();await tap('答えを入れにくい');assert.equal((await g3()).log.at(-1).kind,'held');await next();
 console.log('PASS grade 3 five domains, combined, audit, lesson, new pair, reload, input');
 const {cards}=await import('./mixed.mjs');
 const mix=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('step:teacher-depth:stories:1')));
 await p.goto(new URL('stories.html',base).href);await tap('はじめる');await shot('story');
 const firstStory=(await mix()).queue[0].id;
 await p.setViewportSize({width:320,height:700});
 await tap('おしえて');await next();await shot('story-early-help');
 assert.equal((await mix()).queue.length,24);
 assert.ok((await mix()).queue.every(task=>task.id!==firstStory));
 assert.equal((await mix()).rows[0].hold,'support');
 await p.reload();await tap('まだ見ていない 問題へ');
 const nextStory=cards[(await mix()).queue[0].id];
 await p.locator('input').fill(nextStory.expression+'＝□');await tap('答えを きめる');
 await p.getByRole('heading',{name:'○ 正解です'}).waitFor();
 await p.reload();await p.getByRole('heading',{name:'○ 正解です'}).waitFor();
 assert.equal((await mix()).rows.length,2);await shot('feedback-story');await next();
 assert.equal((await mix()).rows[1].result,'match');
 assert.equal((await mix()).rows[1].id,nextStory.id);
 await tap('休む');await tap('お話の きろくを 消す');
 await p.setViewportSize({width:390,height:844});
 await tap('はじめる');
 for(let i=0;i<30;i++){
   if(i&&i%5===0){await p.reload();await tap('つづける')}
   const {id,step,options}=(await mix()).queue[0],c=cards[id];
   if(step==='form'){
     assert.equal(await p.locator('h1').textContent(),c.story);
     assert.equal(await p.locator('svg,a,select').count(),0);
     assert.equal(await p.locator('input').inputValue(),'');
     if(c.skill==='before'){for(const t of '□−3＝12')await tap(t);await storyAnswer();continue}
   }
   if(options.length)await storyChoice(c[step][0]);
   else await storyFill(step==='form'?c.expression:c[step]);
 }
 assert.ok((await mix()).rows.every(r=>r.result==='match'));
 assert.equal(await p.getByRole('group',{name:'この お話の きろく'}).count(),1);
 await shot('story-skill');
 await p.locator('summary').first().tap();await p.getByText('この お話の れんしゅう').first().tap();
 await shot('story-support');await p.reload();await tap('べつの お話で ためす');
 assert.ok((await mix()).queue.every(r=>r.id>=5));await p.locator('summary').tap();await tap('書けない');await next();
 assert.equal((await mix()).rows[0].hold,'input');await tap('おしえて');await next();
 assert.equal((await mix()).rows[1].hold,'support');assert.equal((await mix()).previous.length,30);
 console.log('PASS concealed form, box, target, relation, computation, meaning, fresh form, hold');
 await tap('お話の きろくを 消す');await tap('はじめる');
 for(let i=0;i<5;i++){const c=cards[(await mix()).queue[0].id];await storyFill(c.id===3?'12×3':c.expression)}
 await p.getByText('お話を 1つだけ くわしく').tap();
 await tap(cards[3].story);
 for(const k of ['target','relation'])await storyChoice(cards[3][k][0]);
 await storyFill('4');await storyChoice(cards[3].meaning[1]);await storyFill('5');
 assert.equal((await mix()).rows.length,10);
 await tap('この やり方を 見る');await shot('explain-groups');
 await tap('べつの お話で ためす');
 for(let i=0;i<5;i++){const c=cards[(await mix()).queue[0].id];await storyFill(c.expression)}
 await p.getByText('お話を 1つだけ くわしく').tap();await tap(cards[8].story);
 for(const k of ['target','relation'])await storyChoice(cards[8][k][0]);
 await storyFill('6');await storyChoice(cards[8].meaning[0]);await storyFill('3');
 assert.equal((await mix()).previous.find(r=>r.id===3&&r.step==='meaning').result,'contrast');
 assert.equal((await mix()).rows.find(r=>r.id===8&&r.step==='meaning').result,'match');
 await p.reload();await p.getByText('◇ 説明のあとの 別のお話').first().waitFor();await p.setViewportSize({width:1366,height:768});
 await p.emulateMedia({reducedMotion:'reduce'});if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({path:process.env.CHECKUP_SCREEN_DIR+'/g3-result.png'});
 console.log('PASS targeted 10 responses, preserved contradiction, fresh independent five, paired meaning');
 assert.deepEqual(errors,[]);
 assert.deepEqual(productionTouches,[]);
 assert.equal(await p.evaluate(()=>window.qaVerifyProduction()),'{"demoIsolationSentinel":true}');
 if(published){
   assert.ok(requests.every(url=>url.startsWith(lobby)),JSON.stringify(requests.filter(url=>!url.startsWith(lobby))));
   const original=await p.request.get(origin+'/shogakusansu-trial/checkup/');
   assert.equal(original.ok(),true);
   assert.doesNotMatch(await original.text(),/teacher-demo/);
 }
 console.log('PASS first-use links, scoped requests, storage isolation, local Japanese speech text and no-voice path');
}finally{await b.close();server.close()}
