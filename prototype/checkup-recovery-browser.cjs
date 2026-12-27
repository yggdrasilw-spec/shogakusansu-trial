"use strict";
const assert=require("node:assert/strict");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const path=require("node:path");
const {pathToFileURL}=require("node:url");
const artifact=process.env.CHECKUP_PUBLICATION_ROOT;
const source=artifact?path.join(artifact,"checkup"):path.join(__dirname,"checkup");
const read=file=>require(path.join(source,file));

(async()=>{
  const {previewServer}=await import("./serve-checkup.mjs");
  const batches=await import(pathToFileURL(path.join(source,"batches.mjs")));
  const bank=batches.withPublishedBank(read("bank.json"),batches.grade3BatchFiles.map(read),batches.upperBatchFiles.map(read));
  const server=previewServer(artifact,artifact);
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const url="http://127.0.0.1:"+server.address().port+(artifact?"/trial-preview/checkup/":"/checkup/");
  let browser;
  try{
    browser=await chromium.launch({channel:"chrome"});
    for(const held of [true,false]){
      const width=held?320:390;
      const code=held?"ADDEST":"G3B3CHECK";
      const context=await browser.newContext({viewport:{width,height:760},hasTouch:held,isMobile:held});
      try{
        const p=await context.newPage();
        const errors=[];
        p.on("pageerror",e=>errors.push(e.message));
        const act=async locator=>held?locator.tap():locator.press("Enter");
        const button=name=>p.getByRole("button",{name,exact:true});
        const clickRaw=name=>act(button(name));
        const click=name=>require("./checkup-browser-feedback.cjs")(p,clickRaw,name);
        const readSaved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("sansu-step:checkup:1")));
        const topic=code==="ADDEST"?"60":"30";
        await p.goto(url);
        await act(p.locator(".scope-foundations summary"));
        await p.locator("#foundation-topic").selectOption(code);
        await click("この内容を始める");
        const f=bank.families.find(f=>f.code===code);
        const answer=async value=>{
          if(await p.locator("#value").count())await p.locator("#value").fill(value);
          else {
            const choice=p.getByRole("radio",{name:value,exact:true});
            if(held)await choice.tap();else await choice.press("Space");
          }
          await click("回答を記録");
        };
        const matches=q=>p.locator(".prompt").filter({hasText:q.prompt.split("\n")[0]}).waitFor();
        const row=p.locator('[data-family="'+code+'"]');
        await matches(f.items[0]);await answer(f.items[0].answer);
        await act(row.getByRole("button",{name:"別の問題を試す",exact:true}));
        await matches(f.items[4]);
        if(held){
          await act(p.getByText("読み方や入力が気になる",{exact:true}));
          await click("文の読み方を確認したい");
        }else await answer(topic);
        await act(row.getByRole("button",{name:"練習を選ぶ",exact:true}));
        await click("元の内容を別の問題で確かめる");
        await matches(f.items[5]);await answer(f.items[5].answer);
        await act(row.getByRole("button",{name:"練習を選ぶ",exact:true}));
        await click("元の内容を別の問題で確かめる");
        const reserve=bank.recovery[code];
        await matches(reserve);
        await p.reload();await matches(reserve);
        await answer(reserve.answer);
        await row.getByText("自力確認",{exact:true}).waitFor();
        await row.getByText(/後日復習/).waitFor();
        const saved=await readSaved();
        assert.equal(saved.answers.find(a=>a.item===f.items[4].id).result,held?"held":"wrong");
        assert.equal(saved.answers.filter(a=>a.item===reserve.id).length,1);
        assert.deepEqual(errors,[]);
        console.log(width+"px "+(held?"reading held":"wrong answer")+": practice, new question, reload, independent pair, delayed date");
      }finally{await context.close();}
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
