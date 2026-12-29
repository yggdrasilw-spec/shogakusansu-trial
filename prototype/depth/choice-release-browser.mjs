import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {bank,graph,childPilot,firstCheckpoint} from './choice-acceptance-fixtures.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const server=require('../../tutor-lab/preview.cjs')();
if(!process.env.CHECKUP_PUBLIC_LOBBY)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const lobby=process.env.CHECKUP_PUBLIC_LOBBY?new URL(process.env.CHECKUP_PUBLIC_LOBBY):new URL('/shogakusansu-trial/teacher-demo/','http://127.0.0.1:'+server.address().port);
const browser=await chromium.launch({channel:'chrome'});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(15000);
 await page.addInitScript(()=>{
   const production='sansu-step:checkup:1',oldTrial='depth-choice/1/later',log='qa-choice-storage-log';
   const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
   for(const key of [production,oldTrial])if(get.call(localStorage,key)===null)set.call(localStorage,key,'keep');
   const logs=()=>JSON.parse(get.call(sessionStorage,log)||'[]');
   window.qaKeys=()=>({logs:logs(),values:[get.call(localStorage,production),get.call(localStorage,oldTrial)]});
   for(const method of ['getItem','setItem','removeItem','clear']){
     const call=Storage.prototype[method];
     Storage.prototype[method]=function(key,...args){
       if(this===localStorage&&([production,oldTrial].includes(key)||method==='clear')){
         set.call(sessionStorage,log,JSON.stringify([...logs(),[method,key]]))
       }
       return call.call(this,key,...args)
     }
   }
   window.qaAudio=0;
   const create=AudioContext.prototype.createOscillator;
   AudioContext.prototype.createOscillator=function(){
     const node=create.call(this),start=node.start.bind(node);
     node.start=(...args)=>{window.qaAudio++;return start(...args)};
     return node
   }
 });
 const btn=name=>page.getByRole('button',{name,exact:true});
 await page.goto(lobby.href);
 const href=new URL('depth/choice.html',lobby).href;
 await Promise.all([page.waitForURL(href),page.getByRole('link',{name:'5問で区切る診断と学びの地図',exact:true}).tap()]);
 assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
 assert.equal(await page.getByLabel(/自分の 算数ステップの 記録を つかう/).count(),0);
 await btn('1年').tap();
 const input=page.locator('form input');
 await input.fill('4');await input.press('Enter');
 await btn('つぎへ').waitFor();
 const ring=page.locator('.checkup-correct-ring');
 await ring.waitFor();await page.waitForFunction(()=>window.qaAudio===1);
 assert.equal(await ring.evaluate(r=>getComputedStyle(r).animationName),'none');
 await page.reload();await btn('つぎへ').waitFor();
 await ring.waitFor();assert.equal(await page.evaluate(()=>window.qaAudio),0);
 await btn('つぎへ').tap();
 await page.getByText('あとで・こまった',{exact:true}).tap();
 await btn('書きにくい').tap();await btn('つぎへ').waitFor();
 assert.equal(await ring.count(),0);
 assert.equal(await page.evaluate(()=>window.qaAudio),0);
 await btn('つぎへ').tap();await btn('あとで 見る').tap();
 await btn('ここで やすむ').tap();await btn('ここまでの きろく').tap();
 await btn('まなびの ちず').tap();
 const nodes=page.locator('.focus-node,.spot');
 assert.ok(await nodes.count()>=5&&await nodes.count()<=7);
 await btn('島を みる').tap();
 await page.locator('[data-area=A]').tap();
 await page.locator('.spot[data-code=NCOUNT]').tap();
 const hrefs=await page.locator('.tools a').evaluateAll(nodes=>nodes.map(a=>a.href));
 assert.ok(hrefs.includes('https://yggdrasilw-spec.github.io/shogakusansu-trial/tutor-lab/#watch/count'));
 assert.ok(hrefs.some(href=>new URL(href).hash==='#group/3'&&href.includes('sansu-hitotsuzutsu')));
 const state=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('step:teacher-depth:choice:1')));
 assert.deepEqual(state.a.log.map(row=>row.kind),['correct','held']);
 assert.deepEqual(await page.evaluate(()=>window.qaKeys()),{logs:[],values:['keep','keep']});
 const pilot=childPilot(bank,5,graph);
 const now=Date.UTC(2025,0,1),attempt=pilot.start(true,'wide',now);
 firstCheckpoint(pilot,attempt,now);
 const pending=pilot.calculation(attempt);
 assert.ok(pending,'the five-question fixture must still have an unasked calculation');
 await page.evaluate(value=>sessionStorage.setItem('step:teacher-depth:choice:1',JSON.stringify(value)),
   {g:5,a:attempt,screen:'result'});
 await page.reload();
 await btn('きょうは おわる').tap();
 const finish=page.getByRole('heading',{name:'きょうは ここまで',exact:true});
 await finish.waitFor();
 await page.reload();
 await finish.waitFor();
 const summary=await page.locator('#view').innerText();
 const pendingTile=page.locator('.ops > div').filter({hasText:pending.title});
 assert.match(await pendingTile.innerText(),/まだ 出ていない/);
 assert.match(summary,/まだの ところは つぎの ときに/);
 assert.doesNotMatch(summary,/(?:全て|すべて|ぜんぶ).{0,12}確認済み|習得/);
 const stopped=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('step:teacher-depth:choice:1')));
 assert.equal(stopped.a.log.length,5);
 assert.deepEqual(errors,[]);
 console.log('PASS teacher entry, independent records, right-only audio, muted reload, hold, and current map links')
 for(const width of [320,390,1366]){
   const mapPage=await browser.newPage({viewport:{width,height:width===1366?768:844},hasTouch:width<400});
   try{
     await mapPage.goto(lobby.href);
     const entry=mapPage.getByRole('link',{name:'まなびの ちずを みる',exact:true});
     if(width<400)await entry.tap();else await entry.press('Enter');
     await mapPage.getByRole('heading',{name:'ちずで みる 学年は？'}).waitFor();
     const grade=mapPage.getByRole('button',{name:'1年',exact:true});
     if(width<400)await grade.tap();else await grade.press('Enter');
     await mapPage.getByRole('heading',{name:'まなびの ちず',exact:true}).waitFor();
     const mapStatus=await mapPage.evaluate(()=>({
       overflow:document.documentElement.scrollWidth>innerWidth,
       rows:JSON.parse(sessionStorage.getItem('step:teacher-depth:choice:1')).a.log.length
     }));
     assert.deepEqual(mapStatus,{overflow:false,rows:0},'the map opens directly with no assessment answer');
     await mapPage.getByRole('button',{name:'島を みる',exact:true}).press('Enter');
     await mapPage.getByRole('heading',{name:'じぶんの しま'}).waitFor();
     await mapPage.locator('[data-area=A]').press('Enter');
     await mapPage.locator('.spot[data-code=NCOUNT]').press('Enter');
     await mapPage.getByRole('link',{name:/説明を みる/}).first().waitFor();
     console.log('PASS direct map, no horizontal overflow, touch/keyboard and lesson link at '+width+'px');
   }finally{await mapPage.close()}
 }

}finally{await browser.close();if(server.listening)server.close()}
