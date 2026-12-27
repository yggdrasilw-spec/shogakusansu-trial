// Follow the diagnostic feedback screen when a scenario is testing the next item.
module.exports=async function clickThroughCheckupFeedback(page,click,name){
  if(!['回答を記録','後で考える','文の読み方を確認したい','入力を確認したい'].includes(name))return click(name);
  const heading=await page.locator('#screen-title').elementHandle();
  const message=await page.locator('#message').textContent();
  await click(name);
  await page.waitForFunction(({heading,message})=>heading!==document.querySelector('#screen-title')||
    document.querySelector('#message')?.textContent!==message,{heading,message});
  await heading.dispose();
  const next=page.locator('.feedback-next');
  if(await next.isVisible()){
    await click(await next.textContent());
    await next.waitFor({state:'hidden'});
  }
};
