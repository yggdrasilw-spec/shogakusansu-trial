"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || "playwright");
const trialRoot=path.resolve(__dirname,"../docs");
const topicRoot=process.env.QA_TOPIC_ROOT || trialRoot;
const appRoot=process.env.QA_APP_ROOT;
assert.ok(appRoot,"Set QA_APP_ROOT to the local lesson checkout");
const pack=require("../docs/browser-pack.json");
const live="https://yggdrasilw-spec.github.io";
const base=live+"/shogakusansu-trial/";
const mime={".mjs":"text/javascript",".js":"text/javascript",".json":"application/json",".css":"text/css",".html":"text/html",".png":"image/png",".svg":"image/svg+xml"};

async function routeFiles(context) {
  await context.route("**/*",async route=>{
    const url=new URL(route.request().url());
    const [,site,...parts]=url.pathname.split("/");
    if(url.origin!==live||!["shogakusansu-trial","sansu-hitotsuzutsu"].includes(site)) return route.abort();
    const root=site==="sansu-hitotsuzutsu"?appRoot:parts[0]==="topics"?topicRoot:trialRoot;
    const file=path.resolve(root,parts.join("/")||"index.html");
    if(!file.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(file)) return route.abort();
    return route.fulfill({path:file,contentType:mime[path.extname(file)]||"application/octet-stream"});
  });
}
async function run(browser,topic,width,touch) {
  const c=await browser.newContext({viewport:{width,height:820},hasTouch:touch,isMobile:touch});
  try {
    await routeFiles(c);
    const p=await c.newPage();
    const errors=[];
    p.on("pageerror",error=>errors.push(error.message));
    const act=selector=>touch?p.locator(selector).tap():p.locator(selector).press("Enter");
    const visible=selector=>p.locator(selector).waitFor({state:"visible"});
    const state=()=>p.evaluate(()=>window.learningTransport.state());
    const fits=async()=>assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    const shot=async name=>{if(process.env.GUIDED_QA_DIR) await p.screenshot({path:path.join(process.env.GUIDED_QA_DIR,name+".png"),fullPage:true});};
    async function answerCorrect(){
      const {pending}=await state();
      const fingerprint=pending.item_id.split(":").at(-1);
      const rows=JSON.parse(fs.readFileSync(path.join(topicRoot,pack.topics[pending.topic].pool.url))).rows;
      const row=rows.find(x=>x.semantic_fingerprint===fingerprint);
      if(await p.locator("#choice-answers").isVisible()) await act('#choice-answers [data-value="'+row.answer+'"]');
      else if(pending.item.response_type==="rational"){
        const {n,d}=row.answer;
        const target=row.required_denominator||d;
        await p.locator("#n").fill(String(n*target/d));
        await p.locator("#d").fill(String(target));
      } else await p.locator("#value").fill(String(row.answer));
      await act("#check-answer");await visible("#result-title");
      assert.equal(await p.locator("#result-title").innerText(),"正解です！");
      return fingerprint;
    }

    await p.goto(base+"?topic="+topic);
    await p.locator("#trial-search").fill(topic);
    await act('[data-trial-topic="'+topic+'"]');
    for(let i=0;i<2;i++){
      await visible("#question");
      if(topic==="c-add"){await p.locator("#n").fill("0");await p.locator("#d").fill("1");}
      else await p.locator("#value").fill("0");
      await act("#check-answer");await visible("#result-title");
      if(i===0) await act("#next-question");
    }
    await visible('#detour-panel [data-detour-action="detour-return"]');
    const original=(await state()).session.id;
    const priorQuestion=(await state()).feedback.item.prompt;
    const originLabel=topic==="c-add"?"ちがう分母のたし算":"2桁のたし算";
    assert.match(await p.locator(".detour-origin").innerText(),new RegExp(originLabel));
    assert.equal(await p.locator("#next-question").isVisible(),false);
    await fits();await shot(topic+"-offer-"+width);
    await p.reload();await visible("#detour-title");

    if(topic==="c-add"){
      assert.match(await p.locator(".detour-related").innerText(),/考え方がつながる/);
      await act('[data-detour-action="detour-check"][data-topic="c-common"]');
      await visible("#question");
      await act("#hint");await visible("#support-dialog");
      await act("#close-support");
      if(await p.locator("#n").isVisible()) await p.locator("#n").fill("4");
      const before=await state();
      await act("#pause");await visible('[data-detour-action="detour-resume"]');
      assert.deepEqual((await state()).session_summary,before.session_summary);
      await p.reload();await visible('[data-detour-action="detour-resume"]');
      await act('[data-detour-action="detour-resume"]');await visible("#question");
      assert.equal((await state()).pending.item_id,before.pending.item_id);
      if(await p.locator("#n").isVisible()) assert.equal(await p.locator("#n").inputValue(),"4");
      await answerCorrect();
      assert.equal((await state()).feedback.independent,false);
      assert.equal((await state()).session.detour.phase,"return");
    }else{
      const external='[data-detour-action="detour-external"][data-topic="s1-tens"]';
      await act(external);await p.waitForURL("**/sansu-hitotsuzutsu/**");
      assert.deepEqual([...new URL(p.url()).searchParams.entries()],[["topic","s1-tens"]]);
      await p.goBack();await visible("#detour-title");
      assert.equal((await state()).session.detour.phase,"external");
      await act(external);await p.waitForURL("**/sansu-hitotsuzutsu/**");
      await visible("#early-tens-prompt");
      // The current lesson starts in drawing mode. Exercise the accessible
      // tap/keyboard option before selecting the ten counters.
      if(await p.locator("#early-tens-enclosure").isVisible())await act("#early-tens-mode");
      for(let i=0;i<10;i++) await act("#early-tens-mark-"+i);
      await act("#early-tens-check");await act("#early-tens-check");
      await p.locator("#early-tens-value-0").fill("12");
      await act("#early-tens-check");await visible("#early-tens-next");
      await act(".lesson-db a");await p.waitForURL("**/shogakusansu-trial/?topic=s1-tens");
      await visible("#detour-title");assert.equal((await state()).session.id,original);
      assert.equal((await state()).session_summary[0].attempts,2);
      await fits();await shot("column-return-"+width);
    }

    await act('[data-detour-action="detour-return"]');await visible("#question");
    assert.equal((await state()).pending.topic,topic);
    assert.equal((await state()).session.id,original);
    assert.equal((await state()).return_question.prompt,priorQuestion);
    await act(".detour-previous summary");
    assert.equal(await p.locator(".detour-previous").getAttribute("open"),"");
    assert.ok((await p.locator(".detour-previous p").innerText()).trim());
    const first=await answerCorrect();
    await act("#next-question");await visible("#question");
    const second=await answerCorrect();
    assert.notEqual(second,first);
    assert.equal((await state()).feedback.independent,true);
    await act("#next-question");await visible("#summary");
    assert.match(await p.locator("#summary").innerText(),/別の問題で自力2連続正答/);
    assert.ok((await state()).reviews[topic]);
    await fits();
    assert.deepEqual(errors,[]);
    console.log(topic+" "+width+"px: choice, saved return, independent confirmation passed");
  } finally { await c.close(); }
}
(async()=>{
  const browser=await chromium.launch({channel:"chrome"});
  try {
    for (const [width,touch] of [[320,true],[390,false]]) {
      for (const topic of ["c-add","s2-add-column"]) await run(browser,topic,width,touch);
    }
  }
  finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
