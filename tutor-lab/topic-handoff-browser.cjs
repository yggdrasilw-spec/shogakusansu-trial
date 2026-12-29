const assert=require("node:assert/strict");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const server=require("./preview.cjs")();

(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base="http://127.0.0.1:"+server.address().port+"/shogakusansu-trial/";
  const browser=await chromium.launch({channel:"chrome"});
  try{
    for(const width of [320,390,1024]){
      const touch=width<500;
      const ctx=await browser.newContext({viewport:{width,height:840},hasTouch:touch,isMobile:touch,reducedMotion:"reduce"});
      try{
        await ctx.route(/^https?:/, r=>r.request().url().startsWith(base)?r.continue():r.abort());
        const page=await ctx.newPage();
        page.setDefaultTimeout(14000);
        const activate=locator=>touch?locator.tap():locator.press("Enter");
        const query=id=>page.locator("#"+id);
        const readState=()=>page.evaluate(()=>structuredClone(state));
        const itemTopic=async expected=>{
          const matching=await page.waitForFunction(topic=>typeof state!=="undefined"&&state?.pending?.topic===topic&&state.pending,expected);
          return matching.jsonValue();
        };
        async function openLessonCheck(){
          await page.goto(base+"tutor-lab/#watch/common",{waitUntil:"domcontentloaded"});
          const link=query("follow").getByRole("link",{name:"じぶんで たしかめる",exact:true});
          for(let frame=0;frame<12&&!await link.isVisible();frame++)await activate(query("filmNext"));
          await activate(link);
          await page.waitForURL(url=>url.searchParams.get("topic")==="c-common");
        }
        async function selected(topic){
          await page.waitForFunction(id=>document.activeElement?.id==="start-selected"&&document.querySelector("#topic")?.value===id,topic);
        }

        await page.goto(base+"?topic=a-basic",{waitUntil:"domcontentloaded"});
        await selected("a-basic");
        await activate(query("start-selected"));
        const pending=await itemTopic("a-basic");
        const before=await readState();
        await page.goto(base+"?topic=a-basic",{waitUntil:"domcontentloaded"});
        assert.equal((await itemTopic("a-basic")).item_id,pending.item_id);
        assert.equal(await query("linked-topic-notice").count(),0);

        await page.goto(base+"?topic=unrecognized",{waitUntil:"domcontentloaded"});
        assert.equal((await itemTopic("a-basic")).item_id,pending.item_id);
        assert.equal(await query("linked-topic-notice").count(),0);

        await openLessonCheck();
        const notice=query("linked-topic-notice");
        await notice.waitFor();
        await page.waitForFunction(()=>document.activeElement?.id==="linked-topic-title");
        assert.match(await notice.innerText(),/リンク先は「分母をそろえる」。今は「基本のたし算」/);
        assert.equal((await readState()).pending.item_id,pending.item_id);
        assert.equal((await readState()).revision,before.revision);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));

        await activate(notice.getByRole("button"));
        await selected("c-common");
        const paused=await readState();
        assert.equal(paused.pending,null);
        assert.equal(paused.session.stop,"paused");
        assert.equal(await notice.count(),0);

        await activate(query("start-selected"));
        await itemTopic("c-common");
        assert.equal(await notice.count(),0);
        for(const field of await query("answer-fields").locator("input:visible").all())await field.fill("1");
        await activate(query("check-answer"));
        await query("result-screen").waitFor();
        await page.goto(base+"?topic=tb-f5-frac-to-dec",{waitUntil:"domcontentloaded"});
        await notice.waitFor();
        assert.match(await notice.innerText(),/分数を小数に|分数を 小数に/);
        assert.equal(await query("result-screen").isVisible(),true);
        const completed=await readState();
        await activate(notice.getByRole("button"));
        await selected("tb-f5-frac-to-dec");
        assert.deepEqual((await readState()).session_summary,completed.session_summary);

        console.log(width+"px: lecture target, unrelated pending attempt, matching and unknown topic, explicit switch, and previous result");
      }finally{await ctx.close();}
    }
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>server.close());
