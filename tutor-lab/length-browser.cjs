// A moving ruler must not stretch the tape. Marked paper and strips keep
// their size even when playback is interrupted halfway through a slide.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'no-preference'})
  await p.route('https://**',r=>r.abort())
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  for(const [id,model,n,key] of [
   ['align','',2,'lower'],['align','/other',1,'upper'],
   ['copy','',3,'carrier'],['copy','/other',3,'carrier'],
   ['centimetre','',1,'scale'],['centimetre','/other',1,'pieceCm0'],
   ['millimetre','',4,'finger']
  ]){
   await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/#watch/'+id+model)
   await p.waitForSelector('#filmNext')
   const result=await p.evaluate(({id,n,key,model})=>{
    const action=a=>document.querySelector('[data-movie="'+a+'"]').click()
    if(document.querySelector('[data-movie=voice]').getAttribute('aria-pressed')==='true')action('voice')
    if(id==='millimetre')action('change')
    for(let k=1;k<n;k++)action('next')
    const piece=()=>document.querySelector('#filmBoard [data-piece="'+key+'"]')
    const pos=()=>piece().transform.baseVal.getItem(0).matrix
    const start=pos(),w=piece().getBBox().width
    action('next')
    const end=pos(),animation=piece().getAnimations()[0]
    if(!animation)return {id,key,model,missing:true}
    animation.pause()
    const samples=[]
    for(let k=0;k<=10;k++){
     animation.currentTime=k*animation.effect.getTiming().duration/10
     const m=new DOMMatrix(getComputedStyle(piece()).transform)
     samples.push([m.a,m.d,m.e,m.f,piece().getBBox().width])
    }
    animation.currentTime=300
    action('variant')
    return {start:[start.e,start.f],end:[end.e,end.f],samples,w}
   },{id,n,key,model})
   assert(!result.missing,JSON.stringify(result))
   const {samples,start,end,w}=result
   assert.notDeepEqual(start,end)
   for(const [sx,sy,x,y,width] of samples){
    assert.deepEqual([sx,sy,width],[1,1,w])
    for(const [j,q] of [x,y].entries())assert(q>=Math.min(start[j],end[j])-.01&&q<=Math.max(start[j],end[j])+.01)
   }
   assert.deepEqual(samples[0].slice(2,4),start)
   assert.deepEqual(samples.at(-1).slice(2,4),end)
   const caption=await p.locator('#filmCaption').innerText()
   await p.waitForTimeout(850)
   assert.equal(await p.locator('#filmCaption').innerText(),caption)
   assert.equal(await p.locator('#filmBoard').evaluate(el=>el.getAnimations({subtree:true}).length),0)
   console.log('PASS length motion',id,model,key)
   await p.evaluate(()=>localStorage.removeItem('sansu.lecture.v1'))
   await p.goto('about:blank')
  }
  assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
