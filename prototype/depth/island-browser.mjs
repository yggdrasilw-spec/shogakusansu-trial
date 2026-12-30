import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const {chromium}=createRequire(import.meta.url)('playwright');
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {recommendation} from './island-model.mjs';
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

 await start(1);const api=childPilot(bank,1,graph);
 for(let i=0;i<5;i++)await respond(1,api);
 await tap('まなびの ちず');await shot('island-near');
 const nodes=p.locator('.spot,.focus-node');
 assert.ok(await nodes.count()>=5&&await nodes.count()<=7);
 assert.equal(await p.locator('.focus-node').getAttribute('data-code'),'ADD');
 await p.locator('.branches .spot[data-code=TEN]').tap();await shot('island-ten');
 await tap('おすすめに もどる');
 await tap('島を みる');await shot('island-wide');
 await p.locator('[data-area=A]').tap();await p.locator('.spot[data-code=NCOUNT]').tap();
 assert.match(await p.locator('.focus-node').innerText(),/正解あり/);
 const href=await p.locator('.tools a').first().getAttribute('href');
 assert.equal(href,'https://yggdrasilw-spec.github.io/shogakusansu-trial/tutor-lab/#watch/count');
 assert.match(await p.locator('.tools a').last().getAttribute('href'),/sansu-hitotsuzutsu.*#group\/3$/);
 // Keep this run offline. Inspect the destination, never fake a completion.
 await p.context().route(/https:\/\/yggdrasilw-spec\.github\.io\/(?:shogakusansu-trial\/tutor-lab\/|sansu-hitotsuzutsu\/)/,route=>route.abort());
 const opened=p.context().waitForEvent('page');await p.locator('.tools a').first().tap();
 const tab=await opened;await tab.close();
 await btn('自分で べつの 2もん').waitFor();
 assert.equal((await state()).a.log.length,5);
 assert.equal((await state()).a.events.at(-1).source,'map-open');
 assert.equal((await state()).a.events.at(-1).type,'visit');
 await tap('自分で べつの 2もん');await respond(1,api);await respond(1,api);
 await tap('ちずに もどる');await shot('island-after');
 const a=(await state()).a;
 assert.equal(new Set(a.log.map(x=>x.id)).size,7);assert.ok(a.due.NCOUNT);
 await p.clock.setFixedTime(new Date(a.due.NCOUNT+120));await p.reload();await tap('つづきを ためす');
 await respond(1,api);await tap('ちずに もどる');await shot('island-later');
 assert.match(await p.locator('.focus-node').innerText(),/★ 習得の目安/);
 assert.equal(await p.locator('.spot[data-code^=XG]').count(),0);
 assert.equal((await state()).a.log.at(-1).stage,'later');
 const flower=()=>p.locator('.land[data-area=A] span').innerText();
 await tap('島を みる');const flowersBefore=await flower();await tap('近くの ちず');
 const beforeVisit=(await state()).a;
 const recommendedBefore=recommendation(api,beforeVisit);
 await p.clock.setFixedTime(new Date(beforeVisit.log.at(-1).at+1000));
 for(const via of ['watch','practice']){
   const link=p.locator('.tools a')[via==='watch'?'first':'last']();
   const pendingTab=p.context().waitForEvent('page');
   await link.tap();await (await pendingTab).close();
   const visit=(await state()).a.events.at(-1);
   assert.deepEqual([visit.type,visit.source,visit.via],['visit','map-open',via]);
   await p.reload();
   assert.match(await p.locator('.focus-node').innerText(),/★ 習得の目安/);
 }
 await p.evaluate(({key,c})=>{
   const s=JSON.parse(sessionStorage.getItem(key));
   s.a.events.push({type:'practice',source:'map-open',c,at:Date.now()});
   sessionStorage.setItem(key,JSON.stringify(s));
 },{key,c:'NCOUNT'});
 await p.reload();
 assert.match(await p.locator('.focus-node').innerText(),/★ 習得の目安/);
 const afterVisit=(await state()).a;
 assert.deepEqual(afterVisit.log,beforeVisit.log);
 assert.deepEqual(afterVisit.due,beforeVisit.due);
 assert.deepEqual(recommendation(api,afterVisit),recommendedBefore);
 await tap('島を みる');assert.equal(await flower(),flowersBefore);await tap('近くの ちず');
 await p.setViewportSize({width:1366,height:768});
 await btn('先生・大人の 系統図').press('Enter');await shot('island-teacher');
 assert.equal(await p.locator('option').count(),260);
 await p.locator('select').selectOption('G6FDIV');assert.match(await p.locator('.atlas').innerText(),/範囲外/);
 await btn('近くの ちず').press('Space');await shot('island-chrome');
 await btn('1もん ためす').press('Enter');await respond(1,api);await tap('ちずに もどる');
 assert.ok((await state()).a.log.at(-1).cued);
 await start(6);await tap('ここで やすむ');await tap('ここまでの きろく');await tap('まなびの ちず');
 await btn('島を みる').press('Enter');assert.equal(await p.locator('.land').count(),6);
 await shot('island-six');await p.setViewportSize({width:320,height:650});
 await btn('先生・大人の 系統図').press('Space');
 await p.locator('select').selectOption('G6FDIV');await shot('island-small');
 const newFilms={...{"KEEP":"stonepath","ATTRIBUTE":"whattool","BOXPAREN":"innercard","G4B4REFLECT":"restorecheck","G5B3CYCLE":"votesteps","G5B3PROBLEM":"canask","G5B3PLAN":"fairtime","G5B3ANALYZE":"chooseview","G4B2REASON":"twobounds","G3B3SPHERE":"sphereview","PARTS":"inout","SHAREEQ":"dishturn","UNITPACK":"fullset","ADDEST":"nearsum","G3B3EXPR":"readmove","G3B3UNDO":"rewindtwo","G4B3POS":"floorpin","G6AXIS":"axisgap","G6SYM":"foldspin","SHIFT":"tenshift","G3B3EST":"betweenprod","G4B2DIVPROP":"unitquot","G4B4FORM":"pricecard","G4B4MODEL":"everybox","FEATURE":"faceprint","EDGES":"edgewalk","RANGESEL":"twoends","G3B3MODEL":"fairtray","G4B4EXPLAIN":"provearea","G5B2MEASURE":"matchscale","G4B2RELATED":"namebase","G3B2REL":"countunits","G4PART":"bluepart","G5B4EXPRREAD":"beadformula","G5B3DIAM":"rimback","G6PROP":"predictpath"},G6SCALE:'gridzoom',G6CORR:'edgezoom',G6SURVEY:'mapwalk',G6RSCALE:'mapback',
   G6LETTER:'boxletter',G6SUBST:'insertcard',G6PAIR:'pairflags',G6LIST:'listcheck'};
 const before=(await state()).a;
 for(const [code,film] of Object.entries(newFilms)){
   await p.locator('select').selectOption(code);
   assert.equal(await p.locator('.tools a').first().getAttribute('href'),
     'https://yggdrasilw-spec.github.io/shogakusansu-trial/tutor-lab/#watch/'+film);
   const goal={"KEEP":"keep-count/1","ATTRIBUTE":"what-measure/1","BOXPAREN":"parentheses-box/1","G4B4REFLECT":"subtraction-check/1","G5B3CYCLE":"stat-study-steps/1","G5B3PROBLEM":"stat-questions/1","G5B3PLAN":"fair-study-plan/1","G5B3ANALYZE":"stat-record-analysis/1","G4B2REASON":"rounding/15","G3B3SPHERE":"circle/8","PARTS":"group/4","SHAREEQ":"share-equally/1","UNITPACK":"make-units/1","ADDEST":"g2-add-estimate/1","G3B3EXPR":"grade-three-operations/2","G3B3UNDO":"grade-three-operations/1","G4B3POS":"solid-space/8","G6AXIS":"shape-symmetry/2","G6SYM":"shape-symmetry/7","SHIFT":"multiply/9","G3B3EST":"grade-three-operations/4","G4B2DIVPROP":"division-column/11","G4B4FORM":"g4-buy-now/1","G4B4MODEL":"g4-every-box/1","FEATURE":"solid/2","EDGES":"review/3","RANGESEL":"g2-number-range/1","G3B3MODEL":"multiply/2","G4B4EXPLAIN":"concept-bridges/1","G5B2MEASURE":"unit-speed/10","G4B2RELATED":"multiples/1","G3B2REL":"times-comparison/3","G4PART":"multiples/10","G5B4EXPRREAD":"simple-proportion/9","G5B3DIAM":"circle-perimeter/6","G6PROP":"proportional-change/3"}[code];
   if(goal)assert.ok((await p.locator('.tools a').last().getAttribute('href')).endsWith('via=map#'+goal));
   else assert.match(await p.locator('.tools a').last().getAttribute('href'), /via=map#(?:scale-drawings[/](3|5|7)|letter-expressions[/][12]|counting-cases[/][45])$/);
 }
 assert.deepEqual((await state()).a, before);

 const goals=createRequire(import.meta.url)('../../docs/sansu-db-links.js').gradeOneGoals;
 for(const [code,goal] of Object.entries(goals)){
   await p.locator('select').selectOption(code);
   const practice=p.locator('.tools a[href$="#'+goal.route+'"]');
   const url=new URL(await practice.getAttribute('href'));
   assert.equal(url.searchParams.get('topic'),goal.topic);
   assert.equal(url.searchParams.get('via'),'map');
   await p.locator('.tools a[href$="#watch/'+{"XGSUMDIFF":"reachsix","XGADD":"picksum","XGSUB":"whichleft","XGEXPR":"blanktime"}[code]+'"]').waitFor();
   await p.locator('.tools a[href$="#watch/'+goal.lecture+'"]').waitFor();
   const opened=p.context().waitForEvent('page');
   await practice.tap();
   await (await opened).close();
   const after=(await state()).a;
   assert.deepEqual(after.log,before.log);
   assert.deepEqual(after.due,before.due);
   assert.deepEqual([after.events.at(-1).type,after.events.at(-1).via,after.events.at(-1).c],['visit','practice',code]);
 }

 await start(1);await tap('おしえて');await tap('つぎへ');
 await p.getByRole('heading',{name:'やりかたを 見よう'}).waitFor();
 const learned=(await state()).a;
 assert.equal(learned.events.at(-1).type,'practice');
 assert.equal(learned.log.at(-1).kind,'help');
 assert.equal(learned.log.filter(r=>r.kind==='correct').length,0);
 await tap('べつの もんだいへ');
 assert.equal(api.plan((await state()).a).stage,'repair');
 assert.deepEqual(errors,[]);console.log('PASS map links, new and legacy visits preserve the star, flower and recommendation; real support leads to a repair task')
}finally{await b.close();if(server.listening)server.close()}
