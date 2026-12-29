import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {performance} from 'node:perf_hooks';
import {resolve,sep} from 'node:path';
import {bank as fullBank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';

const root=resolve(process.argv[2]||'.','docs');
const baseline=process.argv.includes('--baseline');
const publicLobby=process.env.CHECKUP_PUBLIC_LOBBY;
const {chromium}=createRequire(import.meta.url)('playwright');
const missing='g6-families-03.json',requests=[];
let broken=true;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname.replace(/^\/shogakusansu-trial/,'');
  const target=resolve(root,'.'+path);
  if(!target.startsWith(root+sep))return res.writeHead(400).end();
  const file=target.split(sep).at(-1),json=file.endsWith('.json');
  if(json)requests.push(file);
  if(broken&&file===missing)return res.writeHead(404).end();
  try{
    const data=await readFile(target);
    const contentType=json?'application/json':file.endsWith('.mjs')?'text/javascript':'text/html; charset=utf-8';
    res.writeHead(200,{'Content-Type':contentType,'Cache-Control':'no-store'}).end(data)
  }catch{res.writeHead(404).end()}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:'chrome'});
const url=publicLobby?new URL('depth/choice.html',publicLobby).href:'http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/teacher-demo/depth/choice.html';
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
  if(publicLobby)await page.route('**/teacher-demo/**/*.json',route=>{
    const file=new URL(route.request().url()).pathname.split('/').at(-1);
    requests.push(file);
    return broken&&file===missing?route.fulfill({status:404}):route.continue()
  });
  const button=name=>page.getByRole('button',{name,exact:true});
  const heading=name=>page.getByRole('heading',{name,exact:true});
  const saved=()=>page.evaluate(()=>sessionStorage.getItem('step:teacher-depth:choice:1'));
  await page.goto(url);
  if(baseline){
    await page.getByText('もんだいを 開けませんでした。通信を たしかめてね。').waitFor();
    assert.equal(await button('1年').count(),0);
    assert.ok(requests.includes(missing));
    console.log('REPRO: '+missing+' 404 blocks the base grade and map');
  }else{
    await heading('どの 学年で ためす？').waitFor();
    assert.deepEqual(requests.toSorted(),['catalog.json','island-links.json']);
    const ms=[];
    for(const pass of ['cold','warm']){
      const mark=requests.length,t=performance.now();
      await button('1年').tap();
      await page.locator('form').waitFor();
      ms.push({pass,ms:Math.round(performance.now()-t),json:requests.slice(mark)});
      assert.deepEqual(requests.slice(mark),pass==='cold'?['bank.json']:[]);
      await button('ここで やすむ').tap();
      await button('ここまでの きろく').tap();
      page.once('dialog',d=>d.accept());
      await button('学年を えらびなおす').tap();
    }
    console.log('Same browser, loopback, grade selection to first form',JSON.stringify(ms));
    await button('まなびの ちずを みる').tap();
    await button('6年').tap();
    await button('もういちど よみこむ').waitFor();
    await heading('まなびの ちず').waitFor();
    assert.equal(await page.locator('form').count(),0);
    assert.equal(await button('1もん ためす').count(),0);
    assert.equal(await saved(),null);
    assert.ok(requests.includes(missing));
    await button('先生・大人の 系統図').tap();
    await page.locator('select').selectOption('REPEAT');
    assert.match(await page.locator('.atlas').innerText(),/同じ単位で長さを測る/);
    await button('近くの ちず').tap();
    await button('学年を えらぶ').tap();
    await button('1年').tap();
    await heading('まなびの ちず').waitFor();
    const map=JSON.parse(await saved());
    assert.equal(map.g,1);
    assert.equal(map.a.log.length,0);
    await button('先生・大人の 系統図').tap();
    await page.locator('select').selectOption('REPEAT');
    await button('近くの ちず').tap();
    assert.match(await page.locator('.focus-node').innerText(),/おなじ こまで ながさを はかる/);
    assert.ok(await page.locator('a[href$="#measure-tiles/1"]').count());
    await page.setViewportSize({width:320,height:700});
    await button('先生・大人の 系統図').tap();
    await page.locator('select').selectOption('JOINSH');
    await button('近くの ちず').tap();
    assert.match(await page.locator('.focus-node').innerText(),/かたちを あわせて ちょうほうけいを つくる/);
    assert.ok(await page.locator('a[href$="#shape/3"]').count());
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.setViewportSize({width:390,height:844});

    await page.evaluate(()=>sessionStorage.removeItem('step:teacher-depth:choice:1'));
    await page.goto(url);
    await button('6年').tap();await button('もういちど よみこむ').waitFor();
    assert.equal(await saved(),null);
    const retries=requests.filter(f=>f===missing).length;
    broken=false;
    await button('もういちど よみこむ').tap();await page.locator('form').waitFor();
    assert.equal(requests.filter(f=>f===missing).length,retries+1);
    const pilot=childPilot(fullBank,6,JSON.parse(await readFile(new URL('./catalog.json',import.meta.url))).graph);
    const session=JSON.parse(await saved());
    const problem=pilot.q(pilot.plan(session.a).id);
    if(problem.choices)await page.locator('form button[aria-pressed]').nth(problem.choices.indexOf(problem.answer)).tap();
    else await page.locator('form input').fill(problem.answer);
    await button('これにする').tap();
    await heading('○ せいかい').waitFor();
    const original=await page.evaluate(()=>{
      const key='step:teacher-depth:choice:1',s=JSON.parse(sessionStorage.getItem(key));
      s.a.events.push({type:'visit',source:'map-open',via:'watch',c:'G6FDIV',at:Date.now(),offset:0});
      const raw=JSON.stringify(s);sessionStorage.setItem(key,raw);return raw
    });
    broken=true;await page.reload();await button('もういちど よみこむ').waitFor();
    assert.equal(await saved(),original);
    await button('ちずを みる').tap();await heading('まなびの ちず').waitFor();
    assert.equal(await saved(),original);
    broken=false;
    await button('もういちど よみこむ').tap();await heading('○ せいかい').waitFor();
    assert.deepEqual(JSON.parse(await saved()),JSON.parse(original));
    console.log('PASS grade 6 rejects incomplete bank, map and grade 1 work, explicit retry preserves saved visits')
  }
}finally{await browser.close();server.close()}
