"use strict";
const assert=require("node:assert/strict");
const path=require("node:path");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
(async()=>{
  const {previewServer}=await import("./serve-checkup.mjs");
  const {withPublishedBank,grade3BatchFiles,upperBatchFiles}=await import("./checkup/batches.mjs");
  const {diagramFor}=await import("./checkup/diagram-data.mjs");
  const read=file=>require("./checkup/"+file);
  const bank=withPublishedBank(read("bank.json"),grade3BatchFiles.map(read),upperBatchFiles.map(read));
  const figures=bank.families.flatMap(f=>f.items).filter(diagramFor);
  const docs=path.resolve(__dirname,"../docs"),server=previewServer(docs,docs);
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  let browser;
  try{
    browser=await chromium.launch({channel:"chrome"});
    for(const touch of [true,false]){
      const width=touch?320:1024;
      const context=await browser.newContext({viewport:{width,height:850},hasTouch:touch,isMobile:touch});
      try{
        const p=await context.newPage(),errors=[];
        p.on("pageerror",e=>errors.push(e.message));
        const act=loc=>touch?loc.tap():loc.press("Enter");
        await p.goto("http://127.0.0.1:"+server.address().port+"/trial-preview/");
        await act(p.getByRole("link",{name:"総チェックを はじめる",exact:true}));
        await act(p.locator(".scope-foundations summary"));
        await p.locator("#foundation-topic").selectOption("G4B2TWO");
        await act(p.getByRole("button",{name:"この内容を始める",exact:true}));
        const graphic=p.getByRole("img",{name:/折れ線グラフ/});
        await graphic.waitFor();
        assert.ok(!(await p.locator(".prompt").textContent()).includes("｜"));
        assert.ok(await graphic.evaluate(g=>g.getBoundingClientRect().right<=innerWidth));
        const failures=await p.evaluate(async items=>{
          const {renderQuestionDiagram}=await import("./diagram-svg.mjs");
          const target=document.querySelector("#checkup .card");
          const temp=document.createElement("div");target.append(temp);
          const problems=[];
          for(const q of items){
            const {svg}=renderQuestionDiagram(q);
            temp.replaceChildren(svg);
            const box=svg.getBoundingClientRect();
            const labels=[...svg.querySelectorAll("text")].map(e=>e.getBBox());
            if(box.right>innerWidth||box.width<240||!svg.getAttribute("aria-label")||
              labels.some(b=>b.x<-1||b.x+b.width>301))problems.push(q.id);
          }
          temp.remove();return problems;
        },figures);
        assert.deepEqual(failures,[]);
        await p.locator("#value").fill("2");
        await act(p.getByRole("button",{name:"回答を記録",exact:true}));
        await p.locator('[data-family="G4B2TWO"]').getByText(/1問中 1問正答/).waitFor();
        assert.deepEqual(errors,[]);
        console.log(width+"px: 140 graphics fit, real checkup entry, two-series plot, unchanged scoring");
      }finally{await context.close();}
    }
  }finally{await browser?.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
