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
        const p=await context.newPage();
        const errors=[];
        p.on("pageerror",e=>errors.push(e.message));
        const activate=locator=>touch?locator.tap():locator.press("Enter");
        const btn=text=>p.getByRole("button",{name:text,exact:true});
        const clickRaw=text=>activate(btn(text));
        const click=name=>require("./checkup-browser-feedback.cjs")(p,clickRaw,name);
        const image=p.getByRole("img",{name:/テープと目盛/});
        await p.goto("http://127.0.0.1:"+server.address().port+"/trial-preview/");
        await activate(p.getByRole("link",{name:"総チェックを はじめる",exact:true}));
        await activate(p.locator(".scope-topics summary"));
        await click("途中から測る長さ");
        await image.waitFor();
        const actual=await image.evaluate(svg=>{
          const ticks=[...svg.querySelectorAll(".ruler-tick")].map(t=>Number(t.getAttribute("x1")));
          const span=svg.querySelector(".ruler-span");
          const box=svg.getBoundingClientRect();
          return {x:Number(span.getAttribute("x")),w:Number(span.getAttribute("width")),ticks,
            labels:[...svg.querySelectorAll(".ruler-number")].map(n=>n.textContent),
            fits:box.left>=0&&box.right<=innerWidth};
        });
        assert.equal(actual.x,actual.ticks[3]);
        assert.ok(Math.abs(actual.x+actual.w-actual.ticks[11])<1e-7);
        assert.ok(actual.ticks.every((v,i,a)=>!i||Math.abs((v-a[i-1])-(a[1]-a[0]))<1e-7));
        assert.deepEqual(actual.labels,Array.from({length:13},(_,i)=>String(i)));
        assert.ok(actual.fits);
        const input=p.getByRole("textbox",{name:"答え（数だけ）"});
        assert.equal(await input.getAttribute("aria-describedby"),"answer-unit");
        assert.equal(await p.locator("#answer-unit").textContent(),"cm");
        assert.equal(await p.locator("#answer-unit").evaluate(e=>e.previousElementSibling.tagName),"INPUT");
        await input.fill(touch?"11":"8");
        await click("休む");
        await p.reload();
        await click("つづきから");
        await image.waitFor();
        assert.equal(await input.inputValue(),touch?"11":"8");
        await click("回答を記録");
        if(touch){
          await p.getByRole("img",{name:/紙と目盛/}).waitFor();
          assert.equal(await p.locator("#answer-unit").textContent(),"cm");
          await click("後で考える");
          await p.locator('[data-family="L"]').getByText(/保留/).waitFor();
        }else{
          const row=p.locator('[data-family="L"]');
          await row.getByText(/1問中 1問正答/).waitFor();
          await activate(row.getByRole("button",{name:"別の問題を試す"}));
          await p.getByRole("img",{name:/鉛筆と目盛/}).waitFor();
          assert.equal(await p.locator("#answer-unit").textContent(),"cm");
        }
        assert.deepEqual(errors,[]);
        console.log(width+"px: entrance, exact ruler, separate cm, pause/reload, "+(touch?"wrong/probe/hold":"correct/new independent item"));
      }finally{await context.close();}
    }
  }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
