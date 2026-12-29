import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const server=require('../../tutor-lab/preview.cjs')();
const grades=[
  {grade:1,route:'early.html?g=1',key:'early:1',start:'5もん はじめる',answer:'4',hold:'あとで'},
  {grade:2,route:'early.html?g=2',key:'early:2',start:'5もん はじめる',answer:'305',hold:'あとで'},
  {grade:3,route:'three.html',key:'3',start:'5問 はじめる',answer:'4',hold:'わからない・保留'},
  {grade:4,route:'upper.html?g=4',key:'upper:4',start:'最大5問で始める',answer:'28',hold:'まだ習っていない',fold:'あとに回す・困った'},
  {grade:5,route:'index.html',key:'5',start:'ざっくり 始める',answer:'48',hold:'わからない・保留'},
  {grade:6,route:'upper.html?g=6',key:'upper:6',start:'最大5問で始める',answer:'15/14',hold:'まだ習っていない',fold:'あとに回す・困った'},
].map(route=>({...route,key:'step:teacher-depth:'+route.key+':1'}));
const protectedKeys=['sansu-step:checkup:1','mathstep:upper:4:1','mathstep:upper:6:1'];

await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const lobby=new URL('/shogakusansu-trial/teacher-demo/','http://127.0.0.1:'+server.address().port);
const browser=await chromium.launch({channel:'chrome'});
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,locale:'ja-JP'});
  const errors=[],storageViolations=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{
    if(message.text().startsWith('Unexpected demo storage:'))storageViolations.push(message.text());
  });
  await page.addInitScript(({grades,protectedKeys})=>{
    window.qaToneStarts=0;
    const create=AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator=function(){
      const node=create.call(this),start=node.start.bind(node);
      node.start=(...args)=>{window.qaToneStarts++;return start(...args)};
      return node
    };
    const get=Storage.prototype.getItem,set=Storage.prototype.setItem,remove=Storage.prototype.removeItem,clear=Storage.prototype.clear;
    protectedKeys.forEach(key=>{
      if(get.call(localStorage,key)===null)set.call(localStorage,key,'{"fixture":"keep"}');
    });
    const url=new URL(location.href);
    const active=grades.find(route=>url.pathname.endsWith('/depth/'+route.route.split('?')[0])&&
      new URL(route.route,url).searchParams.get('g')===url.searchParams.get('g'));
    window.demoSnapshot=keys=>keys.map(key=>get.call(localStorage,key));
    for(const [method,original] of [['getItem',get],['setItem',set],['removeItem',remove],['clear',clear]]){
      Storage.prototype[method]=function(key,...args){
        if(this===localStorage&&(!active||key!==active.key||method==='clear'))console.error('Unexpected demo storage: '+method+' '+key);
        return original.call(this,key,...args)
      };
    }
  },{grades,protectedKeys});
  const button=name=>page.getByRole('button',{name,exact:true});
  const keys=grades.map(route=>route.key);
  const log=async key=>{
    const [saved]=await page.evaluate(key=>window.demoSnapshot([key]),key);
    const data=JSON.parse(saved);
    return (data.a||data.check||data.s).log
  };
  for(const route of grades){
    await page.goto(lobby.href);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'),'noindex,nofollow');
    const href=new URL('depth/'+route.route,lobby).href;
    const before=await page.evaluate(keys=>window.demoSnapshot(keys),keys);
    assert.equal(before[keys.indexOf(route.key)],null,'each grade starts with its own empty record');
    const link=page.getByRole('link',{name:new RegExp('^小'+route.grade+'の')}).filter({hasNotText:'混合文章題'});
    await Promise.all([page.waitForURL(href),link.tap()]);
    await button(route.start).tap();
    const field=page.locator('form input').first();
    await field.fill(route.answer);
    await field.press('Enter');
    await button('つぎへ').waitFor();
    assert.match(await page.locator('h1').innerText(),/正解|あって/);
    await page.locator('.checkup-correct-ring').waitFor();
    await page.waitForFunction(()=>window.qaToneStarts===1);
    assert.equal(await page.locator('form').count(),0);
    assert.deepEqual((await log(route.key)).map(row=>row.kind),['correct']);
    await page.reload();
    if(route.grade===3||route.grade===5)await button('つづきから').tap();
    await button('つぎへ').waitFor();
    assert.equal(await page.locator('.checkup-correct-fresh').count(),0);
    assert.equal(await page.evaluate(()=>window.qaToneStarts),0);
    assert.deepEqual((await log(route.key)).map(row=>row.kind),['correct']);
    await button('つぎへ').tap();
    if(route.fold)await page.getByText(route.fold,{exact:true}).tap();
    await button(route.hold).tap();
    await button('つぎへ').waitFor();
    assert.match(await page.locator('h1').innerText(),/保留|あとで/);
    assert.equal(await page.locator('.checkup-correct-ring').count(),0);
    assert.equal(await page.evaluate(()=>window.qaToneStarts),0);
    assert.deepEqual((await log(route.key)).map(row=>row.kind),['correct','held']);
    assert.equal(await page.locator('form').count(),0);
    await button('つぎへ').tap();
    const after=await page.evaluate(keys=>window.demoSnapshot(keys),keys);
    for(const [index,key] of keys.entries())if(key!==route.key)assert.equal(after[index],before[index],key);
    assert.deepEqual(await page.evaluate(keys=>window.demoSnapshot(keys),protectedKeys),protectedKeys.map(()=>'{"fixture":"keep"}'));
    console.log('PASS grade '+route.grade+': lobby, answer, reload, hold, separate record');
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(storageViolations,[]);
}finally{
  await browser.close();
  server.close();
}
