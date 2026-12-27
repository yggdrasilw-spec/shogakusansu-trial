const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');

const root=path.resolve(process.env.CHECKUP_PUBLICATION_ROOT||path.join(__dirname,'../docs'));
const entrance='https://yggdrasilw-spec.github.io/shogakusansu-trial/';
const prefix=new URL(entrance).pathname;
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
async function fixture(context,candidate,baseline='bdba3cf'){
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(entrance).origin||!url.pathname.startsWith(prefix))return route.abort();
    const relative=url.pathname.slice(prefix.length);
    const file=path.resolve(root,relative.endsWith('/')||!relative?relative+'index.html':relative);
    if(!file.startsWith(root+path.sep))return route.abort();
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404});
    const type=mime[path.extname(file)]||'application/octet-stream';
    const body=!candidate&&['checkup/engine.mjs','checkup/ui.mjs'].includes(relative)
      ? execFileSync('git',['show',baseline+':docs/'+relative],{cwd:path.resolve(__dirname,'..')})
      : fs.readFileSync(file);
    return route.fulfill({status:200,body,contentType:type+'; charset=utf-8'});
  });
}
async function continueFeedback(page,touch,heading){
  const next=page.locator('.feedback-next');
  if(heading)await page.locator('#screen-title').filter({hasText:heading}).waitFor();
  await next.waitFor();
  assert.equal(await page.locator('.prompt').count(),0);
  if(touch)await next.tap();else await next.press('Enter');
  await next.waitFor({state:'hidden'});
}
async function submit(page,q,button=page.getByRole('button',{name:'回答を記録'}),touch=false){
  if(q.choices)await page.locator('input[type=radio]').filter({visible:true}).all().then(async radios=>{
    for(const radio of radios)if(await radio.getAttribute('value')===q.answer){await radio.check();return;}
    throw Error('missing choice '+q.id);
  });
  else if(await page.locator('#numerator').isVisible()){
    let [n,d]=q.answer.split('/');
    if(!d&&n.includes('.')){const [a,b]=n.split('.');d=String(10**b.length);n=a+b;}
    await page.locator('#numerator').fill(n);
    await page.locator('#denominator').fill(d||'1');
  }else await page.locator('#value').fill(q.answer);
  if(touch)await button.tap();else await button.press('Enter');
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')).active!==id,q.id);
  if(await page.locator('.feedback-next').isVisible()){
    const result=(await active(page)).answers.at(-1).result;
    const headings={correct:'○ 正解です',wrong:'正答とちがいました'};
    await continueFeedback(page,touch,headings[result]);
  }
}
async function run(browser,bank,candidate){
  const context=await browser.newContext({viewport:{width:candidate?320:1024,height:850},hasTouch:candidate,isMobile:candidate});
  try{
    await fixture(context,candidate);
    const page=await context.newPage();page.setDefaultTimeout(20_000);
    await page.goto(entrance);
    await page.getByRole('link',{name:'総チェックを はじめる'}).click();
    await page.locator('#grade-scope').selectOption('6');
    await page.getByRole('button',{name:'この範囲で始める',exact:true}).click();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1'))?.step==='question');
    const trace=[];
    for(let i=0;i<(candidate?12:9);i++){
      const s=await active(page),family=bank.families.find(f=>f.code===s.focus);
      const q=family.items.find(item=>item.id===s.active);
      trace.push({id:q.id,grade:family.grade});
      if(candidate&&i===4){
        await page.getByRole('button',{name:'休む',exact:true}).click();
        await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1'))?.step==='paused');
        await page.reload();
        await page.getByRole('button',{name:'つづきから'}).click();
        await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1'))?.step==='question');
        assert.equal((await active(page)).active,q.id);
      }
      if(candidate){
        assert.ok(await page.locator('.next-question-reason').textContent());
        assert(await page.locator('.survey-evidence').isVisible());
        if(i)await page.locator('.latest-observation').filter({hasText:'自分で正答'}).waitFor();
        assert(await page.locator('.prompt').evaluate(node=>node.getBoundingClientRect().top<innerHeight/2));
        assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),320);
      }
      if(candidate||i<8)await submit(page,q,undefined,candidate);
    }
    if(candidate){
      const s=await active(page);
      assert.equal(s.scanCount,12);assert.equal(s.step,'summary');
      assert.ok(trace.every((q,i)=>!i||q.grade>=trace[i-1].grade));
      assert.equal(trace.at(-1).grade,6);
      await page.locator('.survey-overview').filter({hasText:/直接確かめた内容 12件/}).waitFor();
      await page.getByText('直接確認：自力で正答',{exact:true}).first().waitFor();
      if(s.routing?.deferred?.length){
        await page.getByRole('button',{name:'手前の未出題も確かめる'}).tap();
        await page.locator('.next-question-reason').filter({hasText:'手前の内容'}).waitFor();
      }
    }else{
      assert.equal(trace[7].grade,6);assert.equal(trace[8].grade,1);
    }
    return trace.map(q=>q.id+'(G'+q.grade+')').join(' → ');
  }finally{await context.close();}
}
async function branch(browser,bank,held,candidate=true){
  const context=await browser.newContext({viewport:{width:1024,height:850}});
  try{
    await fixture(context,candidate,'b69cc818');
    const page=await context.newPage();
    await page.goto(entrance);
    await page.getByRole('link',{name:'総チェックを はじめる'}).press('Enter');
    await page.locator('#grade-scope').selectOption('6');
    const button=name=>page.getByRole('button',{name,exact:true});
    await button('この範囲で始める').press('Enter');
    await page.locator('.next-question-reason').waitFor();
    const first=await active(page);
    const original=bank.families.find(f=>f.code===first.focus).items.find(q=>q.id===first.active);
    if(held){
      await page.getByText('読み方や入力が気になる',{exact:true}).press('Enter');
      await button('文の読み方を確認したい').press('Enter');
      await continueFeedback(page,false,'保留にしました');
    }else{
      const wrong=original.choices?.find(value=>value!==original.answer)||Object.values(original.predictions||{})[0]||'0';
      await submit(page,{...original,answer:wrong});
    }
    if(!candidate){
      await page.locator('.prompt').waitFor();
      assert.equal(await page.locator('.feedback-next').count(),0);
      assert.equal(await page.locator('.survey-evidence').isVisible(),false);
      console.log('b69cc818: the next item obscures confirmation status in a closed disclosure');
      return;
    }
    await page.locator('.latest-observation').filter({hasText:held?'誤答には数えません':'正答とちがいました'}).waitFor();
    const reason=held?'前の問題は保留にしました。次は別の内容':'ちがう問題';
    await page.locator('.next-question-reason').filter({hasText:reason}).waitFor();
    const next=await active(page);
    if(held)assert.notEqual(next.focus,first.focus);
    else assert.equal(next.focus,first.focus);
    assert.notEqual(next.active,first.active);
    assert.equal(next.answers[0].result,held?'held':'wrong');
    await page.getByText('ここまでの進み方',{exact:true}).press('Enter');
    await page.getByText(/この回：1問を記録。/).waitFor();
    await page.locator('.survey-evidence').filter({hasText:'要確認 '+(held?0:1)+'件'}).waitFor();
    await page.locator('.survey-evidence').filter({hasText:/未確認 [1-9]/}).waitFor();
    await button('ここまでの結果を見る').press('Enter');
    const row=page.locator('[data-family="'+first.focus+'"]');
    await row.getByText(held?'保留':'追加確認の候補',{exact:true}).waitFor();
    await page.locator('.unstarted summary').filter({hasText:/未確認の項目/}).waitFor();
    if(!held){
      const evidence=row.getByText('観察の根拠を見る',{exact:true});
      await evidence.press('Enter');
      await row.getByText(/確認した問題は全バンクで 34問/).waitFor();
    }
    console.log('1024px keyboard: '+(held?'reading held':'wrong answer')+', next reason, progress and summary');
  }finally{await context.close();}
}
async function inference(browser,bank){
  const context=await browser.newContext({viewport:{width:1024,height:850}});
  try{
    await fixture(context,true);
    const page=await context.newPage();
    await page.goto(entrance);
    await page.getByRole('link',{name:'総チェックを はじめる'}).press('Enter');
    await page.locator('#grade-scope').selectOption('6');
    const button=name=>page.getByRole('button',{name,exact:true});
    await button('この範囲で始める').press('Enter');
    await page.getByText('ここまでの進み方',{exact:true}).press('Enter');
    await button('ここまでの結果を見る').press('Enter');
    await page.locator('.unstarted summary').press('Enter');
    await page.locator('[data-family="F"]').getByRole('button',{name:'別の問題を試す',exact:true}).press('Enter');
    const family=bank.families.find(f=>f.code==='F');
    for(const q of family.items.slice(4,6)){
      await page.waitForFunction(id=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')).active===id,q.id);
      await submit(page,q);
    }
    const status=target=>page.locator('[data-family="'+bank.families.find(f=>f.target===target).code+'"]');
    const related=status('f4-equivalent-frac');
    await related.getByText('関連する問題から推定',{exact:true}).waitFor();
    await related.getByText(/この内容は直接確かめていません/).waitFor();
    await status('f5-common-denom').getByText('追加確認の候補',{exact:true}).waitFor();
    await related.getByText('観察の根拠を見る',{exact:true}).press('Enter');
    await related.getByText(/確認した問題は全バンクで 34問/).waitFor();
    await button('残りの総チェックを続ける').press('Enter');
    await page.getByText('ここまでの進み方',{exact:true}).press('Enter');
    await page.locator('.survey-evidence').filter({hasText:/関連から推定 [1-9]/}).waitFor();
    console.log('1024px keyboard: two independent contexts, tentative related inference, progress, and explanation');
  }finally{await context.close();}
}
async function accessHold(browser,bank,engine,anchor,fallback,reason,candidate,expected){
  const context=await browser.newContext({viewport:{width:390,height:850},hasTouch:true,isMobile:true});
  try{
    const original=bank.families.find(f=>f.code===anchor);
    const other=bank.families.find(f=>f.code===fallback);
    const starting=engine.transition({...bank,families:[original,other]},engine.create(),'start',
      {grade:original.grade,revision:0});
    await context.addInitScript(saved=>{
      const key='sansu-step:checkup:1';
      if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(saved));
    },starting);
    await fixture(context,candidate,'fa378ee');
    const page=await context.newPage();
    await page.goto(entrance);
    await page.getByRole('link',{name:'総チェックを はじめる'}).tap();
    await page.locator('.prompt').waitFor();
    assert.equal((await active(page)).active,original.items[0].id);
    if(anchor==='F')assert(await page.locator('#denominator').isVisible());
    if(anchor==='A')assert(await page.getByText('cm²',{exact:true}).isVisible());
    await page.getByText('読み方や入力が気になる',{exact:true}).tap();
    const hold=reason==='reading'?'文の読み方を確認したい':'入力を確認したい';
    await page.getByRole('button',{name:hold,exact:true}).tap();
    if(candidate){
      await page.locator('.feedback-next').waitFor();
      await page.reload();
      await continueFeedback(page,true,'保留にしました');
    }
    const message=!candidate?'表し方のちがう問題':anchor==='G4B2READ'?'同じ内容を、読むところが少ない別の問題':'前の問題は保留にしました。次は別の内容';
    await page.locator('.next-question-reason').filter({hasText:message}).waitFor();
    const saved=await active(page);
    assert.equal(saved.active,expected);
    assert.equal(saved.answers.at(-1).result,'held');
    assert.equal(saved.answers.at(-1).reason,reason);
    if(candidate){
      await page.getByRole('button',{name:'休む',exact:true}).tap();
      await page.getByRole('button',{name:'つづきから'}).waitFor();
      await page.reload();
      await page.getByRole('button',{name:'つづきから'}).tap();
      await page.locator('.next-question-reason').filter({hasText:message}).waitFor();
      assert.equal((await active(page)).active,expected);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),390);
    }
    console.log((candidate?'candidate':'fa378ee')+' '+original.items[0].id+' ['+reason+'] → '+expected);
  }finally{await context.close();}
}

(async()=>{
  const {withPublishedBank,grade3BatchFiles,upperBatchFiles}=await import(pathToFileURL(path.join(root,'checkup/batches.mjs')).href);
  const read=file=>JSON.parse(fs.readFileSync(path.join(root,'checkup',file),'utf8'));
  const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try{
    console.log('Published assets, public entry: '+await run(browser,bank,false));
    console.log('candidate, same entry (320px): '+await run(browser,bank,true));
    await branch(browser,bank,false,false);
    await branch(browser,bank,false);
    await branch(browser,bank,true);
    await inference(browser,bank);
    const engine=await import(pathToFileURL(path.join(root,'checkup/engine.mjs')).href);
    for(const [code,other,reason,oldId,newId] of [
      ['A','G4DECUNIT','reading','A2','G4DECUNIT-1'],
      ['F','R','input','F2','R1'],
      ['P','D','reading','P2','D1'],
    ]){
      await accessHold(browser,bank,engine,code,other,reason,false,oldId);
      await accessHold(browser,bank,engine,code,other,reason,true,newId);
    }
    await accessHold(browser,bank,engine,'G4B2READ','G4LINE','reading',true,'G4B2READ-3');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
