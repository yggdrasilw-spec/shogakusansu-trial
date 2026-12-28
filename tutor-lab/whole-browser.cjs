// Exercise intermediate frames, including interruptions. No trainee data.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const srv=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:390,height:780},hasTouch:true})
  await p.route('https://**',r=>r.abort())
  const enter=async id=>{
   await p.goto('http://127.0.0.1:'+srv.address().port+'/shogakusansu-trial/tutor-lab/#watch/'+id)
   await p.locator('#filmCaption').waitFor()
   const button=p.locator('[data-movie=voice]')
   if(await button.getAttribute('aria-pressed')==='true')await button.tap()
  }
  const cmd=id=>p.locator('[data-movie='+id+']').tap()
  async function positions(selector){
   return p.evaluate(selector=>{
    document.querySelector('#filmNext').click()
    const list=[...document.querySelectorAll('#filmBoard '+selector)]
    const animations=list.map(el=>el.getAnimations()[0])
    for(const a of animations)a.pause()
    return Array.from({length:21},(_,i)=>{
     for(const a of animations)a.currentTime=a.effect.getTiming().duration*i/20
     return list.map(el=>{
      const {e,f,d}=new DOMMatrix(getComputedStyle(el).transform)
      return [e,f,d]
     })
    })
   },selector)
  }
  await enter('ribbon')
  await cmd('change')
  const track=await positions('[data-piece="strip"]')
  assert.equal(track[0][0][0],167)
  assert.equal(track.at(-1)[0][0],35)
  assert(track.every(([[x,y,d]],i)=>d===1&&y===34&&(!i||x<=track[i-1][0][0])))
  await cmd('again')
  await cmd('variant')
  assert.equal(await p.locator('#filmProgress').innerText(),'1 / 4')
  await enter('quotient')
  for(const d of [2,4]){
   await cmd('change')
   await cmd('next')
   const steps=await positions('[data-piece^="shareCut"]')
   assert.equal(steps[0].length,3)
   for(const row of steps)for(let i=1;i<3;i++){
    const [x,y]=row[i],[a,b]=row[i-1]
    assert(x-a>=132/d-.02||y-b>=30-.02)
   }
   await cmd('next')
  }
  await cmd('variant')
  const levels=await positions('[data-flow]')
  for(const [[,,source],...cups] of levels){
   assert.equal(cups.length,4)
   assert(cups.every(([,,d])=>Math.abs(source+d-1)<.001))
  }
  await cmd('prev')
  assert.equal(await p.locator('[data-flow]').count(),0)
  console.log('PASS 21 samples per transition: fixed ribbon, 3/2 and 3/4 pieces, volume, interruption')
 }finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
