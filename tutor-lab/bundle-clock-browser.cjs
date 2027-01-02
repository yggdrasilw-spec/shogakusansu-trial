// Test the two authored MP3 sequences without sending requests to the feedback service.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const server=require('./preview.cjs')()

async function check(browser,example,width,height,reduce=false){
 const p=await browser.newPage({viewport:{width,height},hasTouch:true,reducedMotion:reduce?'reduce':'no-preference'})
 await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 await p.addInitScript(()=>{
  const NativeAudio=window.Audio
  window.Audio=function(...args){return window.narration=new NativeAudio(...args)}
  window.samples=[]
  function sample(){
   if(window.narration && !narration.paused){
    const cues=[...document.querySelectorAll('[data-ten]')].map(el=>[el.dataset.ten,Number(getComputedStyle(el).opacity)])
    samples.push([narration.currentTime,Object.fromEntries(cues)])
   }
   requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
 })
 await p.goto('http://127.0.0.1:'+server.address().port+'/tutor-lab/?example='+example+'-main&frame=3#watch/bundle')
 const coords=()=>p.locator('#filmBoard [data-piece]').evaluateAll(els=>els.map(e=>[e.dataset.piece,e.getAttribute('transform')]))
 const tied=await coords()
 const tap=cmd=>p.locator('[data-movie="'+cmd+'"]').press('Enter')
 async function checkCue(key,from,to,expected){
  const ok=await p.evaluate(([key,from,to,expected])=>samples.some(([t,c])=>t>=from&&t<to&&c[key]===expected),[key,from,to,expected])
  assert.ok(ok,key+' missing at '+from+'–'+to)
 }
 await tap('next')
 assert.deepEqual(await coords(),tied)
 assert.equal(await p.evaluate(()=>window.eduTeacherContext().step),'4')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false)
 if(reduce){
  assert.equal(await p.locator('#filmBoard').evaluate(e=>e.getAnimations({subtree:true}).length),0)
  await p.close()
  return
 }
 await p.waitForFunction(()=>narration.readyState>=2&&narration.currentSrc.endsWith('/27a069b09abb.mp3'))
 await p.waitForFunction(()=>narration.ended)
 await checkCue('tag',.3,1.4,0)
 await checkCue('tag',2.2,3.5,1)
 await p.evaluate(()=>samples.length=0)
 await tap('next')
 await p.waitForFunction(()=>narration.readyState>=2&&!narration.currentSrc.endsWith('/27a069b09abb.mp3'))
 await p.waitForFunction(()=>narration.ended)
 await checkCue('loose',.3,1.3,0)
 await checkCue('loose',2.2,3.2,1)
 await checkCue('total',3.1,3.6,1)
 assert.equal((await p.locator('[data-ten=total]').textContent()).trim(),example===1?'＝ 14':'＝ 17')
 await tap('prev')
 await tap('again')
 await tap('prev')
 assert.equal(await p.evaluate(()=>window.eduTeacherContext().step),'3')
 await p.close()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  await check(browser,1,390,844)
  await check(browser,2,844,390)
  await check(browser,1,1366,768,true)
  console.log('Bundle playback cues, stick positions, reduced motion and return OK')
 }finally{server.close();await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
