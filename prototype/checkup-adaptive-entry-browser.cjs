const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'../docs');
const entrance='https://yggdrasilw-spec.github.io/shogakusansu-trial/';
const prefix=new URL(entrance).pathname;
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml'};
const active=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
async function fixture(context,candidate){
  await context.route('**/*',async route=>{
    const url=new URL(route.request().url());
    if(url.origin!==new URL(entrance).origin||!url.pathname.startsWith(prefix))return route.abort();
    const relative=url.pathname.slice(prefix.length);
    const file=path.resolve(root,relative.endsWith('/')||!relative?relative+'index.html':relative);
    if(!file.startsWith(root+path.sep))return route.abort();
    const chosen=candidate&&relative==='checkup/engine.mjs'?path.resolve(__dirname,'checkup/engine.mjs'):file;
    if(!fs.existsSync(chosen)||!fs.statSync(chosen).isFile())return route.fulfill({status:404});
    const type=mime[path.extname(file)]||'application/octet-stream';
    return route.fulfill({status:200,body:fs.readFileSync(chosen),contentType:type+'; charset=utf-8'});
  });
}
async function submit(page,q){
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
  await page.getByRole('button',{name:'回答を記録'}).click();
  await page.waitForFunction(id=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')).active!==id,q.id);
}
async function run(browser,bank,candidate){
  const context=await browser.newContext({viewport:{width:candidate?390:1024,height:850}});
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
      if(candidate||i<8)await submit(page,q);
    }
    if(candidate){
      const s=await active(page);
      assert.equal(s.scanCount,12);assert.equal(s.step,'summary');
      assert.ok(trace.every((q,i)=>!i||q.grade>=trace[i-1].grade));
      assert.equal(trace.at(-1).grade,6);
    }else{
      assert.equal(trace[7].grade,6);assert.equal(trace[8].grade,1);
    }
    return trace.map(q=>q.id+'(G'+q.grade+')').join(' → ');
  }finally{await context.close();}
}
(async()=>{
  const {withPublishedBank,grade3BatchFiles,upperBatchFiles}=await import(pathToFileURL(path.join(root,'checkup/batches.mjs')).href);
  const read=file=>JSON.parse(fs.readFileSync(path.join(root,'checkup',file),'utf8'));
  const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
  const browser=await chromium.launch({headless:true,channel:'chrome'});
  try{
    console.log('Published assets, public entry: '+await run(browser,bank,false));
    console.log('candidate, same entry: '+await run(browser,bank,true));
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
