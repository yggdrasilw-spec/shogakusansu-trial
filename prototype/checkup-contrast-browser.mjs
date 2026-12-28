// Run with an isolated Chrome profile. Set CHECKUP_SCREEN_DIR for private screenshots.
import {previewServer} from './serve-checkup.mjs';
import {fileURLToPath} from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from './checkup/batches.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('./checkup/'+f,import.meta.url)));
const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const baseline=process.argv.includes('--baseline');
if(baseline&&!process.env.CHECKUP_BASELINE_DOCS)throw Error('Set CHECKUP_BASELINE_DOCS to the absolute docs directory at 11f80e8');
const server=previewServer(undefined,baseline?path.resolve(process.env.CHECKUP_BASELINE_DOCS):fileURLToPath(new URL('../docs/',import.meta.url)));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+server.address().port+'/trial-preview/checkup/';
const browser=await chromium.launch({channel:'chrome'});
const shots=process.env.CHECKUP_SCREEN_DIR;
try{
  const focus=['G4B3NET','G4B3POS','G4FRACFORM','G5B2GRAPHTOTAL','G4B4GRAPH','G4B4DIFF'];
  const others=bank.families.filter(f=>f.items[4].legend&&!focus.includes(f.code)).map(f=>f.code);
  for(const code of baseline?focus:[...focus,...others]){
    const f=bank.families.find(f=>f.code===code);
    const width=code==='G4B3POS'||code==='G4B4GRAPH'?390:320;
    const p=await browser.newPage({viewport:{width,height:800},hasTouch:true,locale:'ja-JP'});
    await p.route('**/*',r=>r.request().url().startsWith(new URL(url).origin+'/')?r.continue():r.abort());
    p.setDefaultTimeout(12000);
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    const button=name=>p.getByRole('button',{name,exact:true}).tap();
    const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
    const shot=async id=>{
      if(shots){
        fs.mkdirSync(shots,{recursive:true});
        await p.screenshot({path:path.join(shots,(baseline?'before-':'')+code+'-'+id+'.png'),fullPage:true});
      }
      if(!baseline)assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    };
    await p.goto(url);await p.locator('.scope-foundations summary').tap();
    await p.selectOption('#foundation-topic',code);await button('この内容を始める');
    await p.locator('form').waitFor();await shot('first');
    const answer=async (value)=>{
      await p.locator('input[type=radio][value="'+value+'"]').check();
      await button('回答を記録');await p.locator('.feedback-next').tap();
      await p.locator('.feedback-next').waitFor({state:'hidden'});
    };
    if(!baseline&&!focus.includes(code)){
      await answer(f.items[0].answer);
      await button('別の問題を試す');await p.locator('form').waitFor();
      await shot('a');await answer(f.items[4].answer);await shot('b');
      await answer(f.items[4].answer);
      assert.doesNotMatch(await p.locator('main').innerText(),/後日復習/);
    }else if(!baseline){
      const option=f.items[0].choices.find(c=>f.items[0].answer!==c);
      await answer(option);
      const expected=f.items[f.items[0].contrast[option]-1];
      assert.equal((await state()).active,expected.id);
      if(code==='G4B3NET'||code==='G4B3POS')assert.equal(await p.locator('svg[role=img]').count(),1);
      await shot('probe');await answer(expected.answer);await answer(f.items[3].answer);
      await button('練習を選ぶ');await p.locator('.actions a').first().waitFor();await shot('help');
      await button('元の内容を別の問題で確かめる');await p.locator('form').waitFor();
      await shot('a');await answer(f.items[4].answer);await shot('b');await answer(f.items[5].answer);
      assert.match(await p.locator('main').innerText(),/後日復習/);
      if(code==='G4B3NET'){
        await p.evaluate(()=>localStorage.removeItem('sansu-step:checkup:1'));await p.reload();
        await p.locator('.scope-foundations summary').tap();await p.selectOption('#foundation-topic',code);await button('この内容を始める');
        await button('難しくて選べない（保留）');await p.locator('.feedback-next').tap();
        await p.locator('.feedback-next').waitFor({state:'hidden'});
        assert.equal((await state()).answers[0].result,'held');
        assert.match(await p.locator('main').innerText(),/選べなかった問題は誤答に含めません/);
        await shot('unsure');
      }
    }else{
      await answer(f.items[0].legacy.answer);
      await button('別の問題を試す');await p.locator('form').waitFor();await shot('a');
      await answer(f.items[4].legacy.answer);await shot('b');await answer(f.items[4].legacy.answer);
      assert.match(await p.locator('main').innerText(),/後日復習/);
    }
    assert.deepEqual(errors,[]);
    await p.close();
    console.log('OK',code,width);
  }
}finally{await browser.close();server.close();}
