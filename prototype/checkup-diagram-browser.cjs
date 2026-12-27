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
  const docs=path.resolve(process.env.CHECKUP_PUBLICATION_ROOT||path.join(__dirname,"../docs")),server=previewServer(docs,docs);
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
            const alternate=renderQuestionDiagram({...q,answer:"00000000",choices:q.choices?.slice().reverse()}).svg;
            if(svg.outerHTML!==alternate.outerHTML)problems.push(q.id);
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
        await p.locator("#screen-title").filter({hasText:"○ 正解です"}).waitFor();
        assert.equal(await p.locator(".prompt").count(),0);
        assert.equal(await graphic.count(),0);
        await p.locator(".survey-evidence").filter({hasText:"直接確認 1件"}).waitFor();
        await act(p.getByRole("button",{name:"結果を見る",exact:true}));
        await p.locator('[data-family="G4B2TWO"]').getByText(/1問中 1問正答/).waitFor();
        await act(p.getByRole("button",{name:"範囲・内容を選び直す",exact:true}));
        await act(p.locator(".scope-foundations summary"));
        await p.locator("#foundation-topic").selectOption("CHARTCOPY");
        await act(p.getByRole("button",{name:"この内容を始める",exact:true}));
        await p.getByRole("img",{name:/棒/}).waitFor();
        const options=p.getByRole("radio");
        assert.equal(await options.count(),3);
        assert.equal(await p.locator('input[type=radio]:checked').count(),0);
        const [first]=bank.families.find(f=>f.code==="CHARTCOPY").items;
        const incorrect=first.choices.find(choice=>choice!==first.answer);
        await p.locator('input[type=radio][value="'+incorrect+'"]').check();
        await act(p.getByRole("button",{name:"回答を記録",exact:true}));
        await p.locator("#screen-title").filter({hasText:"正答とちがいました"}).waitFor();
        assert.equal(await p.locator(".prompt").count(),0);
        await p.reload();
        await p.locator("#screen-title").filter({hasText:"正答とちがいました"}).waitFor();
        await act(p.getByRole("button",{name:"つぎへ",exact:true}));
        await p.locator(".prompt").waitFor();
        await p.locator(".latest-observation").filter({hasText:"正答とちがいました"}).waitFor();
        const startTopic=async code=>{
          await p.evaluate(()=>localStorage.clear());
          await p.goto("http://127.0.0.1:"+server.address().port+"/trial-preview/checkup/");
          await act(p.locator(".scope-foundations summary"));
          await p.locator("#foundation-topic").selectOption(code);
          await act(p.getByRole("button",{name:"この内容を始める",exact:true}));
        };
        const answer=()=>act(p.getByRole("button",{name:"回答を記録",exact:true}));
        const result=()=>act(p.getByRole("button",{name:"結果を見る",exact:true}));

        await startTopic("G3B3BARREAD");
        const bar=p.getByRole("img",{name:/棒グラフ.*1目盛りは 2こ/});
        await bar.waitFor();
        assert.equal(await bar.locator("rect").count(),1);
        assert.equal(await bar.locator("line").count(),10);
        assert.match(await bar.getAttribute("aria-label"),/6つ目の目盛り/);
        assert.doesNotMatch(await p.locator(".prompt").textContent(),/■/);
        await p.locator("#value").fill("12");
        await answer();
        await p.locator("#screen-title").filter({hasText:"○ 正解です"}).waitFor();

        await startTopic("G5B2GRAPHTOTAL");
        const bands=p.getByRole("img",{name:/割合の図/});
        await bands.waitFor();
        await bands.getByText(/全体 20人/).waitFor();
        await bands.getByText(/全体 40人/).waitFor();
        assert.equal(await bands.getByText("100%",{exact:true}).count(),2);
        const widths=await bands.locator("rect").evaluateAll(nodes=>nodes.slice(0,4).map(node=>Number(node.getAttribute("width"))));
        assert.deepEqual(widths.map(Math.round),[264,185,264,106]);
        assert.doesNotMatch(await bands.getAttribute("aria-label"),/14人|16人/);
        await p.locator('input[type=radio][value="3"]').check();
        await answer();
        await p.locator("#screen-title").filter({hasText:"○ 正解です"}).waitFor();

        await startTopic("G3B3BARMAKE");
        assert.equal(await p.locator('svg[role="img"]').count(),0);
        await p.locator("#value").fill("6");
        await answer();
        await p.locator(".survey-evidence").filter({hasText:"直接確認 0件"}).waitFor();
        await p.locator(".survey-evidence").filter({hasText:"目盛りの計算のみ確認 1件"}).waitFor();
        await result();
        const partial=p.locator('[data-family="G3B3BARMAKE"]');
        await partial.getByText("目盛りの計算のみ確認",{exact:true}).waitFor();
        assert.equal(await partial.getByText("直接確認：自力で正答",{exact:true}).count(),0);
        await partial.getByText(/棒をかく操作は練習で/).waitFor();
        assert.deepEqual(errors,[]);
        console.log(width+"px: 140 graphics, numeric scoring, choice feedback, saved feedback, scaled bar, equal percentage bands, and partial construction evidence");
      }finally{await context.close();}
    }
  }finally{await browser?.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
