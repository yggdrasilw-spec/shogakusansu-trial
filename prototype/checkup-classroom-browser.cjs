"use strict";
const assert=require("node:assert/strict");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const key="sansu-step:checkup:1";

async function exercise(browser,base,record,width,touch){
  const context=await browser.newContext({viewport:{width,height:760},hasTouch:touch,isMobile:touch});
  try{
    const p=await context.newPage();
    const errors=[];
    p.on("pageerror",e=>errors.push(e.message));
    await p.goto(base+"checkup/");
    await p.evaluate(({key,record})=>localStorage.setItem(key,JSON.stringify(record)),{key,record});
    await p.reload();
    const activate=async locator=>touch ? locator.tap() : locator.press("Enter");
    p.setDefaultTimeout(8000);
    const clickRaw=async name=>{
      const oldScreen=await p.locator("#screen-title").elementHandle();
      await activate(p.getByRole("button",{name,exact:true}));
      await oldScreen.waitForElementState("hidden");
    };
    const click=name=>require("./checkup-browser-feedback.cjs")(p,clickRaw,name);
    const persist=p.getByRole("checkbox",{name:"このブラウザーに続きと結果を保存する"});
    const change=async()=>touch ? persist.tap() : persist.press("Space");
    const summary=()=>p.getByRole("heading",{name:"ここまでの確認と次の練習",exact:true});
    const stored=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
    const finish=async()=>{
      for(let i=0;i<12;i++){
        if(await summary().isVisible())break;
        await click("後で考える");
      }
      await summary().waitFor();
    };
    assert.equal(await persist.isChecked(),true);
    const guide=p.locator("#checkup-storage-guide");
    assert.match(await guide.textContent(),/範囲を変えても前の回答を引き継ぎます/);
    assert.match(await guide.textContent(),/始める前に毎回チェックを外してください/);
    await p.locator("#grade-scope").selectOption("5");
    await click("この範囲で始める");
    await finish();
    await p.getByText(/保存した前の回答も含みます/).waitFor();
    await p.locator('[data-family="MULEX"]').getByText(/自力：1問中 0問正答/).waitFor();
    assert.ok((await stored()).seen.includes(record.seen[0]));
    await click("範囲・内容を選び直す");
    await persist.waitFor();
    const a=await stored();

    await change();
    assert.equal(await persist.isChecked(),false);
    await p.locator("#grade-scope").selectOption("1");
    await click("この範囲で始める");
    await finish();
    await p.getByText(/一時利用中の回答です。再読込するとこの回を終了します/).waitFor();
    assert.equal(await p.locator('[data-family="MULEX"]').count(),0);
    assert.deepEqual(await stored(),a);

    await p.reload();
    assert.equal(await persist.isChecked(),true);
    assert.equal(await summary().isVisible(),false);
    assert.deepEqual(await stored(),a);
    assert.deepEqual(errors,[]);
    console.log(width+" px: 学年変更でAの誤答継続、一時利用Bの空白開始、A保存保全、再読込でB終了");
  } finally {await context.close();}
}

(async()=>{
  const {grade3BatchFiles,upperBatchFiles,withPublishedBank}=await import("./checkup/batches.mjs");
  const read=file=>require("./checkup/"+file);
  const bank=withPublishedBank(read("bank.json"),grade3BatchFiles.map(read),upperBatchFiles.map(read));
  const e=await import("./checkup/engine.mjs");
  const move=(s,action,args)=>e.transition(bank,s,action,{revision:s.revision,...args},1798336800000);
  let a=move(e.create(),"start",{code:"MULEX"});
  const first=e.current(bank,a);
  const wrong=first.choices.find(value=>String(value)!==String(first.answer));
  a=move(a,"answer",{value:wrong});
  assert.equal(a.answers.length,1);
  assert.equal(e.observation(bank,a,"MULEX",1798336800000).correct,0);
  a=move(a,"scope",{});
  const artifact=process.env.CHECKUP_PUBLICATION_ROOT;
  assert.ok(artifact,"Pass the generated checkup artifact");
  const {previewServer}=await import("./serve-checkup.mjs");
  const server=previewServer(artifact,artifact);
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  let browser;
  try {
    browser=await chromium.launch({channel:"chrome"});
    for(const touch of [true,false]) await exercise(browser,"http://127.0.0.1:"+server.address().port+"/trial-preview/",a,touch?320:390,touch);
  } finally {await browser?.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
