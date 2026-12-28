// Capture real Chrome media events in a disposable, offline profile.
// Do not mock time, playback completion, or the learner's controls.
const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path')
const server=require('./preview.cjs')()
const out=path.resolve(__dirname,'../../sansu-tutor-scenes-preview')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await browser.newPage({viewport:{width:390,height:800},hasTouch:true})
 await p.route('https://**',r=>r.abort())
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  window.traces=[]
  const original=HTMLMediaElement.prototype.play
  const seen=new WeakSet()
  HTMLMediaElement.prototype.play=function(){
   if(!seen.has(this)){
    seen.add(this)
    for(const event of ['playing','ended'])this.addEventListener(event,()=>{
     window.traces.push({event,id:this.currentSrc.split('/').pop(),caption:document.querySelector('#filmCaption')?.textContent})
    })
   }
   return original.apply(this,arguments)
  }
 })
 const clips=require('./lecture-lines.json')
 const tap=a=>p.locator('[data-movie="'+a+'"]').tap()
 const shot=name=>p.screenshot({path:path.join(out,'motion-'+name+'.png')})
 const unit=process.argv[2]
 const cases={milli:[0,2],tenths:[0,1],parts:[0,2],point:[0,2],farther:[0,2],join:[0,2],redivide:[0,2],ribbon:[0,1],boundary:[0,1],unbundle:[0,2],quotient:[0,2]}
 if(unit)assert(Object.hasOwn(cases,unit))
 const samples=unit?cases[unit].map((index,i)=>[unit,index,i===1]):[['pour',0],['litre',0],['mean',2]]
 for(const [id,index,alt=false] of samples){
  if(alt)await p.goto('about:blank')
  await p.goto(base+'#watch/'+id)
  await p.waitForFunction(id=>location.hash.startsWith('#watch/'+id)&&document.querySelector('#filmCaption')?.textContent===lecture.sequence(lecture.shows.find(s=>s.id===id),0,false)[0].caption,id)
  await p.evaluate(()=>window.traces.length=0)
  if(alt)await tap('variant')
  for(let j=0;j<index;j++)await tap('change')
  const source=await p.evaluate(({id,index,alt})=>lecture.sequence(lecture.shows.find(s=>s.id===id),index,alt).map(f=>[f.spoken,f.caption]),{id,index,alt})
  await tap('play')
  assert(await p.locator('#filmPlay').evaluate(b=>getComputedStyle(b).color!==getComputedStyle(b).backgroundColor&&getComputedStyle(b).backgroundColor==='rgb(5, 93, 86)'))
  if(unit){
   await p.waitForFunction(()=>document.querySelector('#filmBoard').getAnimations({subtree:true}).length>0)
   const {clip,caption}=await p.evaluate(()=>({clip:window.traces.at(-1)?.id,caption:document.querySelector('#filmCaption').textContent}))
   if(!clip||!source.some(([line,text])=>text===caption&&clips[line]+'.mp3'===clip)){
    await p.waitForFunction(()=>window.traces.at(-1)?.event==='playing'&&window.traces.at(-1).caption===document.querySelector('#filmCaption').textContent)
   }
   await p.waitForTimeout(180)
   await shot(id+(alt?'-other':''))
  }
  if(id==='pour'){
   await p.waitForFunction(()=>document.querySelector('[data-flow="out"]')?.getAnimations().length>0)
   const [a,b]=await p.evaluate(async()=>{
    const items=[...document.querySelectorAll('[data-flow]')]
    const anim=items[0].getAnimations()[0]
    while(anim.currentTime<530)await new Promise(r=>requestAnimationFrame(r))
    return items.map(x=>new DOMMatrix(getComputedStyle(x).transform).d)
   })
   assert(a>0&&a<1&&Math.abs(a+b-1)<.01)
   await shot('pour')
  }
  if(id==='litre'){
   await p.waitForFunction(()=>document.querySelector('[data-steps="8"]')?.getAnimations().length>0)
   await p.waitForTimeout(650)
   assert(await p.locator('[data-end-label]').evaluateAll(nodes=>nodes.length>0&&nodes.every(x=>getComputedStyle(x).opacity==='0')))
   await shot('litre')
  }
  if(id==='mean'){
   await p.waitForFunction(()=>document.querySelector('[data-piece^="page"]')&&document.querySelector('#filmBoard').getAnimations({subtree:true}).length>0)
   await p.waitForTimeout(345)
   await shot('mean')
  }
  await p.waitForFunction(n=>window.traces.filter(e=>e.event==='ended').length>=n,source.length,{timeout:49000})
  const actual=await p.evaluate(()=>window.traces)
  const expected=source.flatMap(([spoken,caption])=>['playing','ended'].map(event=>({event,id:clips[spoken]+'.mp3',caption})))
  assert.deepEqual(actual,expected)
  console.log('PASS',id,'matching actual playback start/end and caption for',source.length,'frames')
 }
 assert.deepEqual(errors,[])
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
