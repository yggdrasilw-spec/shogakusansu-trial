// Fresh browser contexts. Optional --live checks only the trial's own Pages paths.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {previewServer} from './serve-checkup.mjs';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const server=previewServer(undefined,fileURLToPath(new URL('../docs/',import.meta.url)));
const live=process.argv.includes('--live');
if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r));
const url=live?'https://yggdrasilw-spec.github.io/shogakusansu-trial/checkup/':'http://127.0.0.1:'+server.address().port+'/trial-preview/checkup/';
const shots=process.env.CHECKUP_SCREEN_DIR;
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
  for(const [code,width,touch] of [['G5B4PROPASSUME',320,true],['G5B3ANALYZE',390,true],['R',390,true],['R3',1024,false],['F',390,false]]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:touch,locale:'ja-JP'});
    await page.context().route('**/*',route=>route.request().url().startsWith(new URL('../',url).href)?route.continue():route.abort());
    page.setDefaultTimeout(live?30000:10000);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const tap=loc=>touch?loc.tap():loc.press('Enter');
    const click=name=>tap(page.getByRole('button',{name,exact:true}));
    const shot=async name=>{
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      if(shots){
        fs.mkdirSync(shots,{recursive:true});
        await page.screenshot({path:path.join(shots,code+'-'+name+'.png'),fullPage:true});
      }
    };
    const submit=async (v,correct=false,support=false)=>{
      await page.locator('form').waitFor();
      const field=page.locator('#value');
      if(await field.count())await field.fill(v);
      else await page.locator('input[type=radio][value="'+v+'"]').check();
      if(support)await page.selectOption('#answer-mode','support');
      await click('回答を記録');
      await page.locator('.feedback-next').waitFor();
      const heading=await page.locator('h1').innerText();
      assert.ok(heading.includes(support?'手がかり':correct?'正解':'ちがいました'),heading);
      await shot('feedback-'+(await page.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')).revision)));
      await tap(page.locator('.feedback-next'));
      await page.locator('.feedback-next').waitFor({state:'hidden'});
    };
    await page.goto(url);
    if(code==='R'||code==='R3'||code==='F'){
      await tap(page.locator('.scope-topics summary'));await click(code==='F'?'異分母のたし算':'百分率');
    }else{
      await tap(page.locator('.scope-foundations summary'));await page.selectOption('#foundation-topic',code);
      await click('この内容を始める');
    }
    await page.locator('form').waitFor();
    await shot('start');
    if(code==='G5B4PROPASSUME'){
      assert.doesNotMatch(await page.locator('main').innerText(),/比例とは限らない/);
      assert.deepEqual(await page.locator('table td').allTextContents(),['2','4','6','70','110','150']);
      await page.getByLabel('比例している',{exact:true}).check();
      await click('休む');await page.getByRole('button',{name:'つづきから',exact:true}).waitFor();
      await page.reload();await click('つづきから');
      assert.ok(await page.getByLabel('比例している',{exact:true}).isChecked());
      await submit('1');await shot('contrast');await submit('2',true);await submit('1',true);
      await click('練習を選ぶ');await page.locator('.actions a').first().waitFor();await shot('review');
      assert.deepEqual(await page.locator('table td').allTextContents(),['2','4','6','70','110','150']);
      assert.match(await page.locator('.actions a').first().getAttribute('href'),/simple-proportion\/6/);
      await click('元の内容を別の問題で確かめる');
      await page.locator('table').waitFor();await shot('independent');
      assert.deepEqual(await page.locator('table td').allTextContents(),['5','10','15','20','40','56']);
      await submit('2',true);
      await shot('transfer');await submit('1',true);
      assert.match(await page.locator('main').innerText(),/後日復習/);
    }else if(code==='G5B3ANALYZE'){
      await submit('2');await shot('contrast');await submit('3',true);await submit('1',true);
      await click('練習を選ぶ');
      assert.match(await page.locator('.actions a').first().getAttribute('href'),/topic=tb-d5-stat-analyze/);
      await click('元の内容を別の問題で確かめる');await submit('3',true);
      await shot('transfer');await submit('2',true,true);
      assert.doesNotMatch(await page.locator('main').innerText(),/後日復習/);
      assert.match(await page.locator('main').innerText(),/支援あり：1問中 1問正答/);
      assert.match(await page.locator('.latest-observation').innerText(),/手がかりを使った正答/);
      assert.match(await page.locator('.live-progress').innerText(),/「要確認」に含めます/);
    }else if(code==='F'){
      await click('手がかりを見る');
      const lecture=page.locator('a[href="../tutor-lab/?from=checkup#watch/fraction"]');
      await lecture.waitFor();
      await shot('hint');
      const [movie]=await Promise.all([page.context().waitForEvent('page'),tap(lecture)]);
      await movie.locator('#filmCaption').waitFor();
      assert.equal(new URL(movie.url()).hash,'#watch/fraction');
      assert.equal(await movie.locator('#movie input').count(),0);
      await movie.close();
      await page.waitForFunction(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')).practice.at(-1).kind==='link_opened');
      assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')).answers.map(a=>a.result)),['held']);
      await click('元の内容を別の問題で確かめる');
      await page.locator('form').waitFor();
      await page.locator('.fields input').first().fill('2');
      await page.locator('.fields input').last().fill('7');
      await page.selectOption('#answer-mode','support');await click('回答を記録');
      await page.locator('.feedback-next').waitFor();
      assert.match(await page.locator('h1').innerText(),/手がかり.*ちがいました/);
      await tap(page.locator('.feedback-next'));
      await page.locator('.feedback-next').waitFor({state:'hidden'});
      assert.match(await page.locator('main').innerText(),/支援あり：1問中 0問正答/);
    }else{
      const convert=code==='R';
      await submit(convert?'0.25':'400');await shot('contrast');
      assert.match(await page.locator('.prompt').innerText(),convert?/0.6/:/何倍/);
      await submit(convert?'0.6':'4');await submit(convert?'0.2':'500');
      if(!convert)assert.match(await page.locator('main').innerText(),/自力：2問中 0問正答/);
      await shot('summary');
      await click('練習を選ぶ');
      assert.ok((await page.locator('.actions a').first().getAttribute('href')).endsWith('percentage-ratio/'+(convert?4:3)));
      await shot('practice');
      await click('元の内容を別の問題で確かめる');
      await submit('50',true);await submit('40',true);await shot('return');
      assert.match(await page.locator('.latest-observation').innerText(),/自分で正答/);
      assert.match(await page.locator('main').innerText(),/後日復習/);
    }
    await shot('end');
    assert.deepEqual(errors,[]);
    console.log('OK',code,width,touch?'touch':'keyboard');
    await page.close();
  }
} finally {await browser.close();if(!live)server.close();}
