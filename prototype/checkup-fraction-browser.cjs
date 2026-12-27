"use strict";
const assert=require("node:assert/strict");
const path=require("node:path");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");

(async()=>{
  const {previewServer}=await import("./serve-checkup.mjs");
  const docs=path.resolve(process.env.CHECKUP_PUBLICATION_ROOT||path.join(__dirname,"../docs"));
  const server=previewServer(docs,docs);
  await new Promise(res=>server.listen(0,"127.0.0.1",res));
  let browser;
  try{
    browser=await chromium.launch({channel:"chrome"});
    for(const touch of [true,false]){
      const width=touch?320:1024;
      const context=await browser.newContext({viewport:{width,height:800},hasTouch:touch,isMobile:touch});
      try{
        const p=await context.newPage(),errors=[];
        p.on("pageerror",e=>errors.push(e.message));
        const activate=locator=>touch?locator.tap():locator.press("Enter");
        const clickRaw=name=>activate(p.getByRole("button",{name,exact:true}));
        const click=name=>require("./checkup-browser-feedback.cjs")(p,clickRaw,name);
        await p.goto("http://127.0.0.1:"+server.address().port+"/trial-preview/");
        await activate(p.getByRole("link",{name:"総チェックを はじめる",exact:true}));
        await activate(p.locator(".scope-topics summary"));
        await click("異分母のたし算");
        const numerator=p.getByRole("textbox",{name:"分子",exact:true});
        const denominator=p.getByRole("textbox",{name:"分母",exact:true});
        await numerator.waitFor();
        const upper=await numerator.boundingBox(),lower=await denominator.boundingBox();
        const bar=await p.locator(".fraction-answer-bar").boundingBox();
        assert.ok(upper.y+upper.height<=bar.y&&bar.y+bar.height<=lower.y);
        assert.equal(upper.x,lower.x);
        assert.ok(upper.height>=44&&lower.height>=44);
        assert.ok(upper.x>=0&&upper.x+upper.width<=width);
        assert.equal(await p.locator("#answer-unit").count(),0);
        if(touch)await numerator.tap();else await numerator.focus();
        await p.keyboard.type("100");
        await p.keyboard.press("Backspace");
        assert.equal(await numerator.inputValue(),"10");
        if(touch)await denominator.tap();
        else {
          await p.keyboard.press("Tab");
          assert.equal(await denominator.evaluate(e=>e===document.activeElement),true);
        }
        await p.keyboard.type("12");
        await click("小数で入力する");
        await p.locator("#value:focus").waitFor();
        await click("分数で入力する");
        assert.equal(await numerator.evaluate(e=>e===document.activeElement),true);
        assert.equal(await denominator.inputValue(),"12");
        await click("休む");
        await p.getByRole("button",{name:"つづきから",exact:true}).waitFor();
        await p.reload();await click("つづきから");
        assert.equal(await numerator.inputValue(),"10");
        assert.equal(await denominator.inputValue(),"12");
        await click("回答を記録");
        await p.locator('[data-family="F"]').getByText(/1問中 1問正答/).waitFor();
        assert.deepEqual(errors,[]);
        console.log(width+"px: stacked accessible fields, focus, deletion, format toggle, restore, equivalent fraction");
      }finally{await context.close();}
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
