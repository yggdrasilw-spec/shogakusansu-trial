const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {selection}=require('../docs/enclosure-input.js');
assert.deepEqual(selection([[0,0],[60,0],[60,60],[0,60],[9,8]], [{id:4,center:[30,30]}]),[4]);
assert.equal(selection([[0,0],[60,0],[60,60],[0,60]],[]),null);
assert.equal(selection([[0,0],[10,0],[10,1],[0,1],[0,0]],[]),null);
assert.deepEqual(selection([[0,0],[60,0],[60,60],[0,60],[0,0]],[{id:4,center:[61,61]}]),[]);
(async()=>{
 const {previewServer}=await import('./serve-checkup.mjs');
 const server=previewServer(undefined,path.resolve(__dirname,'../docs'));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url=process.env.ENCLOSURE_LIVE_URL||'http://127.0.0.1:'+server.address().port+'/trial-preview/';
 const browser=await chromium.launch({channel:'chrome'});
 try{
  for(const [topic,width,input] of [['tb-n2-group-count-strategy',390,'touch'],['tb-o2-mul-exchange',320,'pen'],['b-group',1024,'mouse']]){
   const page=await browser.newPage({viewport:{width,height:760},hasTouch:input==='touch'});
   const cdp=await page.context().newCDPSession(page);
   const issues=[];page.on('pageerror',e=>issues.push(e.message));
   await page.goto(url+'?topic='+topic);
   await page.waitForFunction(id=>document.querySelector('#topic')?.value===id,topic);
   await page.locator('#start-selected').click();
   const getState=()=>page.evaluate(()=>learningTransport.state());
   await page.locator('#question').filter({hasText:/\S/}).waitFor();
   const before=await getState();
   await page.getByRole('button',{name:'別の数で やり方を見る'}).click();
   const next=page.getByRole('button',{name:'つぎの動き'});
   await next.click();
   await next.click();
   await page.getByRole('button',{name:'別の図で まとまりを作る'}).click();
   const panel=page.locator('.practice-enclosure');
   const svg=panel.locator('svg');
   const count=()=>panel.locator('[data-enclosure-outlines] > *').count();
   const toggle=panel.getByRole('button',{name:'見本を外して描く'});
   assert.equal(await count(),1);
   await toggle.press('Enter');
   async function draw(coords,cancel=false){
    await svg.scrollIntoViewIfNeeded();
    const box=await svg.boundingBox();
    const points=coords.map(([x,y])=>({x:box.x+x*box.width/1000,y:box.y+y*box.height/1000}));
    if(input==='touch'){
     for(let i=0;i<points.length;i++)await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[points[i]]});
     await cdp.send('Input.dispatchTouchEvent',{type:cancel?'touchCancel':'touchEnd',touchPoints:[]});
    }else if(input==='pen'){
     for(let i=0;i<points.length;i++)await cdp.send('Input.dispatchMouseEvent',{type:i?'mouseMoved':'mousePressed',button:'left',buttons:1,clickCount:1,pointerType:'pen',...points[i]});
     await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',buttons:0,clickCount:1,pointerType:'pen',...points.at(-1)});
    }else{
     await page.mouse.move(points[0].x,points[0].y);
     await page.mouse.down();
     for(const {x,y} of points.slice(1))await page.mouse.move(x,y,{steps:3});
     await page.mouse.up();
    }
   }
   const upper=[[80,110],[920,110],[920,408],[80,408],[80,110]];
   const middle=[[80,415],[920,415],[920,595],[80,595],[80,415]];
   const lower=[[80,615],[920,615],[920,880],[80,880],[80,615]];
   assert.equal(await count(),0);
   await draw(upper.slice(0,4));
   assert.equal(await count(),0);
   if(input==='touch'){await draw(upper,true);assert.equal(await count(),0);}
   await draw(upper);
   assert.equal(await count(),1);
   await draw(upper);
   assert.equal(await count(),1);
   await panel.getByRole('button',{name:'一つ戻す'}).click();
   assert.equal(await count(),0);
   await draw(upper);
   if(input==='touch')await draw(middle);
   await draw(lower);
   assert.equal(await count(),input==='touch'?3:2);
   if(topic==='tb-o2-mul-exchange'){
    await panel.getByRole('button',{name:'同じ点を縦に見る'}).click();
    assert.equal((await panel.locator('p').first().textContent()).includes('縦一列'),true);
    await toggle.click();
    await draw(upper);
    assert.equal(await count(),0);
    await draw([[70,120],[270,120],[270,900],[70,900],[70,120]]);
    assert.equal(await count(),1);
   }
   await panel.getByRole('button',{name:'全部やり直す'}).click();
   assert.equal(await count(),0);
   await panel.getByRole('button',{name:'点を選ぶ補助に切り替える'}).click();
   assert.notEqual(await svg.evaluate(el=>getComputedStyle(el).touchAction),'none');
   const targetLabels=await panel.locator('[data-target]').evaluateAll(b=>b.map(el=>el.getAttribute('aria-label')));
   const pick=targetLabels.filter(label=>topic==='tb-o2-mul-exchange'?label.includes('1列'):label.startsWith('1行'));
   for(const label of pick)await panel.getByRole('button',{name:label,exact:true}).press('Space');
   await panel.getByRole('button',{name:'この点を一組にする'}).press('Enter');
   assert.equal(await count(),1);
   await page.locator('#back-question').click();
   await page.locator('#practice-first-example p').waitFor();
   const after=await getState();
   assert.equal(after.pending.item_id,before.pending.item_id);
   assert.equal(after.pending.hint_used,true);
   assert.equal(after.pending.answer_exposed,false);
   assert.deepEqual(after.session_summary,before.session_summary);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
   assert.deepEqual(issues,[]);
   console.log(topic,width,input,'model, open/cancel, loops, undo/reset, keyboard aid, support record');
   await page.close();
  }
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
