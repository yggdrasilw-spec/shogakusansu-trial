import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import {current,equalValue} from '../../docs/checkup/engine.mjs';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from '../../docs/checkup/batches.mjs';

const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const read=async name=>JSON.parse(await readFile(new URL('../../docs/checkup/'+name,import.meta.url),'utf8'));
const bank=withPublishedBank(await read('bank.json'),await Promise.all(grade3BatchFiles.map(read)),await Promise.all(upperBatchFiles.map(read)));
const topic=bank.families.find(f=>f.code==='G3B3CHECK');
const server=require('../../tutor-lab/preview.cjs')();
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/';
const browser=await chromium.launch({channel:'chrome'});

try{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'reduce'});
 const errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>{
   window.qaToneStarts=0;
   window.qaSpeaking=false;
   Object.defineProperty(speechSynthesis,'speaking',{get:()=>window.qaSpeaking});
   const create=AudioContext.prototype.createOscillator;
   AudioContext.prototype.createOscillator=function(){
     const oscillator=create.call(this),start=oscillator.start.bind(oscillator);
     oscillator.start=(...args)=>{window.qaToneStarts++;return start(...args)};
     return oscillator
   }
 });
 const btn=name=>p.getByRole('button',{name,exact:true});
 const mute=btn('正解の音');
 const count=()=>p.evaluate(()=>window.qaToneStarts);
 const waitForTone=()=>p.waitForFunction(()=>window.qaToneStarts===1);
 const ring=p.locator('.checkup-correct-ring');
 const next=()=>p.locator('.feedback-next').tap();
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-step:checkup:1')));
 const record=async()=>(await state()).answers;
 const start=async(reset=false)=>{
   await p.goto(base+'checkup/index.html');
   if(reset){await p.evaluate(()=>localStorage.removeItem('sansu-step:checkup:1'));await p.reload()}
   await p.locator('.scope-foundations summary').tap();
   await p.locator('#foundation-topic').selectOption(topic.code);
   await btn('この内容を始める').tap();
   await btn('回答を記録').waitFor()
 };
 const answer=async(value,repeat=false)=>{
   await btn('回答を記録').waitFor();
   if(await p.locator('#value').count())await p.locator('#value').fill(value);
   else await p.locator('input[name=choice][value='+JSON.stringify(value)+']').check();
   const form=repeat?await p.locator('form').elementHandle():null;
   await btn('回答を記録').tap();
   if(form)await form.evaluate(node=>node.dispatchEvent(new Event('submit',{cancelable:true})))
 };
 await start();
 await answer(topic.items[0].answer,true);
 await ring.waitFor();await waitForTone();
 assert.equal(await ring.evaluate(r=>getComputedStyle(r).animationName),'none');
 assert.ok(await ring.evaluate(r=>parseFloat(getComputedStyle(r).fontSize)>32));
 assert.equal((await record()).length,1);
 assert.equal(await count(),1);
 await p.reload();await ring.waitFor();
 assert.equal(await p.locator('.checkup-correct-fresh').count(),0);
 assert.equal(await count(),0);
 await next();
 await p.locator('[data-family="'+topic.code+'"]').getByRole('button',{name:'別の問題を試す',exact:true}).tap();
 await btn('回答を記録').waitFor();
 const retry=current(bank,await state());
 await answer(retry.choices?.find(value=>!equalValue(value,retry.answer))||'999');
 await p.getByRole('heading',{name:'今回は 正答とちがいました',exact:true}).waitFor();
 assert.equal(await ring.count(),0);assert.equal(await count(),0);

 await start(true);
 await p.getByText('読み方や入力が気になる',{exact:true}).tap();
 await btn('文の読み方を確認したい').tap();
 await p.getByRole('heading',{name:'保留にしました',exact:true}).waitFor();
 assert.equal(await ring.count(),0);assert.equal(await count(),0);

 await start(true);
 await mute.tap();
 await p.reload();
 assert.equal(await mute.getAttribute('aria-pressed'),'false');
 await answer(topic.items[0].answer);await ring.waitFor();
 assert.equal(await count(),0);
 await mute.tap();
 assert.equal(await count(),0,'unmuting never replays a result');

 await p.goto(base+'teacher-demo/depth/early.html?g=1');
 await btn('5もん はじめる').tap();
 await p.evaluate(()=>{window.qaSpeaking=true});
 await p.locator('form input').fill('4');
 await p.locator('form input').press('Enter');
 await ring.waitFor();
 assert.equal(await count(),0,'existing speech suppresses the tone');
 await p.reload();await ring.waitFor();
 assert.equal(await count(),0,'reload stays silent');
 await btn('つぎへ').tap();
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.goto(base+'teacher-demo/depth/upper.html?g=4');
 await btn('最大5問で始める').tap();
 await p.locator('form input').fill('28');
 await p.locator('form input').press('Enter');
 await ring.waitFor();await waitForTone();
 assert.equal(await ring.evaluate(r=>getComputedStyle(r).animationName),'checkup-correct-pop');
 await p.locator('.checkup-correct-title').waitFor();
 if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({path:process.env.CHECKUP_SCREEN_DIR+'/correct-feedback-grade4.png'});
 assert.deepEqual(errors,[]);
 console.log('PASS production and teacher demo: oscillator, manual next, wrong, hold, retry, reload, mute, speech and reduced motion')
}finally{await browser.close();server.close()}
