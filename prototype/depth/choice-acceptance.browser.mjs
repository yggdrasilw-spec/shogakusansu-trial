import test,{after,before} from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {depth,graph,bank,childPilot,oldRecord,firstCheckpoint} from './choice-acceptance-fixtures.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(!/^\/(?:depth|checkup)\/[a-zA-Z0-9-]+\.(?:mjs|json|html)$/.test(path)){res.writeHead(404);res.end();return}
 try{
  const bytes=await readFile(new URL('..'+path,depth));
  res.setHeader('Content-Type',path.endsWith('.mjs')?'text/javascript':path.endsWith('.json')?'application/json':'text/html; charset=utf-8');
  res.end(bytes)
 }catch{res.writeHead(404);res.end()}
});
let browser,url;
before(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 url='http://127.0.0.1:'+server.address().port+'/depth/choice.html';
 browser=await chromium.launch({channel:'chrome'})
});
after(async()=>{await browser?.close();server.close()});
const appKey='depth-choice/1',oldKey='sansu-step:checkup:1';
const now=Date.now();

async function pageTest(fn,{width=390}={}){
 const context=await browser.newContext({viewport:{width,height:844},hasTouch:true,locale:'ja-JP'});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 page.setDefaultTimeout(6000);
 const button=name=>page.getByRole('button',{name,exact:true});
 const saved=()=>page.evaluate(key=>JSON.parse(sessionStorage.getItem(key)),appKey);
 const stage=async s=>{
  await page.goto(url);
  await button(s.g+'年').waitFor();
  await page.evaluate(({key,value})=>sessionStorage.setItem(key,JSON.stringify(value)),{key:appKey,value:s});
  await page.reload();
  await page.locator('h1').waitFor()
 };
 try{
  await fn({page,button,saved,stage});
  assert.deepEqual(errors,[])
 }finally{await context.close()}
}

test('B1 checkpoint visibly separates answer count, strand coverage and missing strands after help',()=>pageTest(async({page,stage})=>{
 const g=5,api=childPilot(bank,g,graph),a=api.start(true,'wide',now);
 firstCheckpoint(api,a,now,{help:true});
 const visited=new Set(a.survey.filter(id=>a.log.some(x=>x.id===id))).size;
 await stage({g,a,screen:'result'});
 const text=(await page.locator('#view').innerText()).normalize('NFKC');
 const answerCount=new RegExp('(?:取り組んだ|とりくんだ|提示|回答|こたえた|見た問題)(?:[^。\\n]{0,20})'+a.log.length+'|'+a.log.length+'\\s*(?:件|問|もん|枠)[^。\\n]{0,15}(?:提示|回答|こたえた|取り組んだ)');
 assert.match(text,answerCount,'plain results surface the number of question slots used');
 const strandCount=new RegExp('(?:領域|りょういき|分野)[^。\\n]{0,20}'+visited+'\\s*(?:/|／|つ|領域|分野)|'+visited+'\\s*(?:/5|領域|分野)|5つの\\s*うち\\s*'+visited+'つ');
 assert.match(text,strandCount,'plain results identify actual strand coverage');
 const visibleUnseen=await page.getByText(/未出題|見ていない 分野|まだ.+りょういき|まだ 見ていない/).first().isVisible();
 assert.ok(visibleUnseen,'remaining strands are visible before choosing to stop')
},{width:320}));

test('B2 voluntary grade-five arithmetic names the target and shows that it is still unasked',()=>pageTest(async({page,stage,saved})=>{
 const g=5,api=childPilot(bank,g,graph),a=api.start(true,'wide',now);
 firstCheckpoint(api,a,now);
 const target=api.calculation(a);
 if(!target){
   assert.ok(a.log.some(r=>r.c==='G5B2MUL'),'no opt-in is necessary only if the target was already visited');
   return
 }
 assert.ok(!a.log.some(r=>r.id===target.id));
 await stage({g,a,screen:'result'});
 const label=/小数.{0,12}(?:かけ|掛け|×|乗)|(?:かけ|掛け|×|乗).{0,12}小数/;
 const opt=page.getByRole('button',{name:label}).first();
 assert.ok(await opt.count(),'the voluntary calculation button names the actual skill');
 const footer=(await page.locator('#view').innerText()).normalize('NFKC');
 const visibleUnasked=/未出題|まだ.{0,15}(?:聞|き|出|ため|見)/.test(footer);
 assert.ok(visibleUnasked,'the unmet area is apparent at the stop');
 assert.equal((await saved()).a.log.length,a.log.length);
 await opt.tap();
 assert.match(await page.locator('h1').innerText(),/0\.34|0\.6|小数/);
 assert.equal((await saved()).a.log.length,a.log.length,'choosing a topic does not score an answer')
}));

test('B3 the length 27 is accepted with cm on both sides of the submission',()=>pageTest(async({page,button,saved,stage})=>{
 const g=6,api=childPilot(bank,g,graph),a=api.start(false,'fine',now);
 a.queue.unshift({id:'G6FMULMEAN-1',stage:'fine',why:'まだ見ていない内容を確認'});
 await stage({g,a,screen:'run'});
 assert.match(await page.locator('h1').innerText(),/45 cm/);
 const field=page.locator('form input');
 const unitBefore=/(?:^|\s)cm(?:\s|$)/.test(await page.locator('form').innerText());
 await field.fill('27');
 await field.press('Enter');
 await Promise.race([button('つぎへ').waitFor(),page.locator('[role=alert]').filter({hasText:/\S/}).waitFor()]);
 const error=await page.locator('[role=alert]').allTextContents();
 assert.equal((await saved()).a.log.at(-1)?.kind,'correct',error.join(' '));
 assert.ok(unitBefore,'the field supplies the unit');
 assert.match(await page.locator('.feedback').innerText(),/27\s*cm/);
 await page.reload();await button('つぎへ').waitFor();
 assert.match(await page.locator('.feedback').innerText(),/27\s*cm/);
 assert.equal((await saved()).a.log.length,1)
}));

test('B4 a supported formulation on a different story is visibly qualified in the record',()=>pageTest(async({page,button,saved,stage})=>{
 const {beginWords,deck}=await import(new URL('choice-words.mjs',depth));
 const g=5,api=childPilot(bank,g,graph),a=api.start(false,'wide',now),words=beginWords(g),cards=deck(g);
 words.queue=[0,1];
 await stage({g,a,screen:'word',words});
 await button('おしえて').tap();
 await button('べつの お話で ためす').tap();
 const alternateId=(await saved()).words.queue[0];
 const alternate=cards.find(c=>c.id===alternateId);
 assert.notEqual(alternate.id,0);
 assert.equal(alternate.skill,cards[0].skill);
 const field=page.locator('form input');
 await field.fill(alternate.forms[0]);
 await field.press('Enter');
 await button('つぎへ').tap();
 await field.fill(cards[1].forms[0]);
 await field.press('Enter');
 await button('つぎへ').waitFor();
 const second=(await saved()).words.rows.at(-1);
 assert.equal(second.earlierFeedback,true);
 assert.equal(second.newAfterSupport,true);
 await button('きろくへ もどる').tap();
 await page.getByText('見た もんだいの 記録',{exact:true}).tap();
 const records=page.locator('details').filter({hasText:'お話の記録（別枠）'});
 const result=await records.innerText();
 assert.match(result,/(?:支援後|説明のあと|おしえて.*あと).{0,14}(?:別場面|別の|べつの)/,'records distinguish a different story after teaching');
 assert.equal((await saved()).a.log.length,0,'story form does not alter diagnostic records')
}));

test('B7 an ordinary earlier explanation remains visible without mislabelling it support',()=>pageTest(async({page,button,saved,stage})=>{
 const {beginWords}=await import(new URL('choice-words.mjs',depth));
 const g=5,api=childPilot(bank,g,graph),a=api.start(false,'wide',now),words=beginWords(g);
 words.queue=[0,1];
 await stage({g,a,screen:'word',words});
 const field=page.locator('form input');
 await field.fill('84÷7');
 await field.press('Enter');await button('つぎへ').tap();
 await field.fill('84×7');
 await field.press('Enter');await button('つぎへ').waitFor();
 const row=(await saved()).words.rows.at(-1);
 assert.equal(row.earlierFeedback,true);
 assert.equal(row.newAfterSupport,false);
 assert.equal(row.afterExplanation,false);
 await button('きろくへ もどる').tap();
 await page.getByText('見た もんだいの 記録',{exact:true}).tap();
 const records=page.locator('details').filter({hasText:'お話の記録（別枠）'});
 const result=await records.innerText();
 assert.match(result,/前.{0,14}(?:解説|せつめい|説明)|先.{0,14}(?:解説|せつめい|説明)/,
   'a previous explanation remains distinct from working through the same story');
 assert.doesNotMatch(result,/支援後/);
 assert.equal((await saved()).a.log.length,0)
}));

test('B5 legacy production record is opt-in, read-only and remains distinct on reload',()=>pageTest(async({page,button,saved})=>{
 const g=1,{state:history,family}=oldRecord(g,false,now);
 const original=JSON.stringify(history);
 await page.addInitScript(({key,serialized})=>{
  const get=Storage.prototype.getItem,set=Storage.prototype.setItem;
  if(get.call(localStorage,key)===null)set.call(localStorage,key,serialized);
  const countName='__qa-choice-history-count';
  const readCounts=()=>JSON.parse(get.call(sessionStorage,countName)||'[0,0]');
  window.qaHistory=()=>({counts:readCounts(),value:get.call(localStorage,key)});
  const count=i=>{
   const counts=readCounts();counts[i]++;set.call(sessionStorage,countName,JSON.stringify(counts))
  };
  for(const method of ['getItem','setItem','removeItem','clear']){
   const run=Storage.prototype[method];
   Storage.prototype[method]=function(k,...rest){
    if(this===localStorage&&(k===key||method==='clear'))count(method==='getItem'?0:1);
    return run.call(this,k,...rest)
   }
  }
 },{key:oldKey,serialized:original});
 await page.goto(url);
 await button(g+'年').tap();
 await page.locator('form').waitFor();
 assert.deepEqual((await page.evaluate(()=>window.qaHistory())).counts,[0,0]);
 assert.equal((await saved()).a.previous.length,0);
 await page.evaluate(key=>sessionStorage.removeItem(key),appKey);
 await page.reload();
 await page.getByLabel(/自分の 算数ステップの 記録を つかう/).check();
 await button(g+'年').tap();
 await button('はじめる').waitFor();
 assert.equal((await saved()).a.previous[0].code,family.code);
 assert.equal((await saved()).a.previous[0].today,'unseen');
 assert.equal((await saved()).a.log.length,0);
 await page.reload();await button('はじめる').waitFor();
 const storage=await page.evaluate(()=>window.qaHistory());
 assert.ok(storage.counts[0]>=1);
 assert.equal(storage.counts[1],0);
 assert.equal(storage.value,original);
 assert.equal((await saved()).a.log.length,0)
}));

test('B6 two exhausted forms in a held legacy series remain visibly pending',()=>pageTest(async({page,button,saved})=>{
 const g=5,api=childPilot(bank,g,graph),family=api.family('G5B2MULT');
 const seen=[family.items[0].id,family.items[3].id];
 const history={version:'checkup/1',seen,practice:[],answers:seen.map(item=>({item,code:family.code,result:'held',reason:'reading'}))};
 await page.goto(url);
 await button(g+'年').waitFor();
 await page.evaluate(({key,record})=>localStorage.setItem(key,JSON.stringify(record)),{key:oldKey,record:history});
 await page.getByLabel(/自分の 算数ステップの 記録を つかう/).check();
 await button(g+'年').tap();
 await button('はじめる').waitFor();
 const {a}=await saved();
 assert.deepEqual(a.previous,[]);
 assert.equal(a.log.length,0);
 if(a.survey.some(id=>api.of.get(id)===family.code)){
   assert.ok(a.survey.filter(id=>api.of.get(id)===family.code).every(id=>!seen.includes(id)));
   return
 }
 assert.ok(a.pending.includes(family.code));
 await button('はじめる').tap();
 await page.locator('form').waitFor();
 const checkpoint=await saved();
 firstCheckpoint(api,checkpoint.a,now);
 checkpoint.screen='result';
 await page.evaluate(({key,value})=>sessionStorage.setItem(key,JSON.stringify(value)),{key:appKey,value:checkpoint});
 await page.reload();await page.locator('#view h1').waitFor();
 const notice=(await page.locator('#view').innerText()).normalize('NFKC');
 assert.match(notice,/未確認|未出題|新しい.{0,12}(?:問題|もんだい)|まだ.{0,15}(?:領域|りょういき|分野|見ていない)/,
   'a missing strand remains visible at the checkpoint when legacy records have used both forms');
 assert.ok((await saved()).a.pending.includes(family.code));
 assert.match(notice,/5つの\s*うち\s*4つ|(?:領域|分野)[^。\n]{0,16}4\s*(?:\/\s*5|つ)|4\s*(?:領域|分野)/,'four visited strands must be distinguishable from a five-strand checkpoint')
}));
