"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||"playwright");
const site="https://yggdrasilw-spec.github.io";
async function run(browser,width,touch){
  const context=await browser.newContext({viewport:{width,height:760},hasTouch:touch,isMobile:touch});
  try{
    const roots={"/shogakusansu-trial/":path.resolve(process.env.CHECKUP_PUBLICATION_ROOT||path.join(__dirname,"../docs")),"/sansu-hitotsuzutsu/":path.resolve(process.env.QA_APP_ROOT)};
    await context.route("**/*",route=>{
      const u=new URL(route.request().url());
      const prefix=Object.keys(roots).find(k=>u.pathname.startsWith(k));
      if(u.origin!==site||!prefix)return route.abort();
      const rel=u.pathname.slice(prefix.length);
      const file=path.resolve(roots[prefix],!rel||rel.endsWith("/")?rel+"index.html":rel);
      return file.startsWith(roots[prefix]+path.sep)&&fs.existsSync(file)?route.fulfill({path:file}):route.abort();
    });
    const p=await context.newPage(),errors=[];
    context.on("page",page=>page.on("pageerror",e=>errors.push(e.message)));
    p.on("pageerror",e=>errors.push(e.message));
    const act=loc=>touch?loc.tap():loc.press("Enter");
    const button=name=>p.getByRole("button",{name,exact:true});
    const home=site+"/shogakusansu-trial/";
    const check=()=>p.getByRole("link",{name:"総チェックを はじめる",exact:true});
    const popup=async link=>(await Promise.all([p.waitForEvent("popup"),act(link)]))[0];
    await p.goto(home);
    assert.equal(await p.locator('a[href="./checkup/"]:visible').count(),1);
    const cta=await check().boundingBox();
    assert.ok(cta.height>=54&&cta.y+cta.height<600);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
    assert.ok(await p.getByRole("heading",{name:"おすすめの練習"}).count());
    if(process.env.QA_INTEGRATED_SCREENSHOTS) {
      await p.screenshot({path:path.join(process.env.QA_INTEGRATED_SCREENSHOTS,width+"-home.png")});
    }
    await act(p.locator('#browse'));
    await act(p.locator('#full-map > summary'));
    const node=p.locator('.tree-node[data-id="s1-tens"]').first();
    await act(node);
    const mapLesson=await popup(p.locator('#node-practice-link'));
    await mapLesson.getByText(/もとの 学びのマップの タブへ/).waitFor();
    assert.equal(new URL(mapLesson.url()).searchParams.get("topic"),"s1-tens");
    assert.equal(new URL(mapLesson.url()).searchParams.get("via"),"map");
    await mapLesson.close();
    await p.locator('#node-dialog').waitFor();
    await act(p.locator('#close-node'));
    await p.goto(home);
    await act(check());
    const persist=p.getByRole("checkbox",{name:"このブラウザーに続きと結果を保存する"});
    if(touch)await persist.tap();else await persist.press("Space");
    await act(p.locator(".scope-foundations summary"));
    await p.locator("#foundation-topic").selectOption("EQSCENE");
    await act(button("この内容を始める"));
    await act(button("手がかりを見る"));
    const lesson=await popup(p.getByRole("link",{name:"さんすうひとつずつで練習（別タブ）",exact:true}));
    await lesson.getByText(/もとの 総チェックの タブへ/).waitFor();
    assert.equal(new URL(lesson.url()).hash,"#equation-scene/1");
    assert.equal(new URL(lesson.url()).searchParams.get("via"),"checkup");
    const direct=lesson.locator(".lesson-db a").first();
    assert.equal(new URL(await direct.getAttribute("href")).searchParams.get("topic"),"tb-x1-read-expression");
    await lesson.close();
    await act(button("元の内容を別の問題で確かめる"));
    await p.locator("#screen-title").filter({hasText:/別の問題で確認/}).waitFor();
    assert.equal(await p.evaluate(()=>localStorage.getItem("sansu-step:checkup:1")),null);
    await p.goto(site+"/sansu-hitotsuzutsu/#grade/1");
    const back=p.getByRole("link",{name:"算数ステップの 入口",exact:true});
    await back.waitFor();
    assert.equal(await back.getAttribute("href"),home);
    assert.equal(await check().getAttribute("href"),home+"checkup/");
    await p.goto(site+"/sansu-hitotsuzutsu/#grade/1/equation-scene");
    await p.locator('details[data-unit="equation-scene"][open]').waitFor();
    assert.equal(await check().getAttribute("href"),home+"checkup/");
    await act(back);await check().waitFor();
    await act(p.locator("#start-recommended"));
    await p.locator("#question").waitFor();
    const queued=await p.evaluate(async()=>({mode:(await learningTransport.state()).session?.mode,diagnosis:localStorage.getItem("sansu-step:checkup:1")}));
    assert.equal(queued.diagnosis,null);
    assert.deepEqual(errors,[]);
    console.log(width+"px: home, map practice and return, temporary checkup practice and fresh item, lesson grade index return");
  }finally{await context.close();}
}
(async()=>{
 const browser=await chromium.launch({channel:"chrome"});
 try{await run(browser,320,true);await run(browser,1024,false);}
 finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
