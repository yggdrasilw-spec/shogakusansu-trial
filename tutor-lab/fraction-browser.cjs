// Test the actual handoff between two rows at small width in Chrome.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r))
  const p=await b.newPage({viewport:{width:320,height:680},hasTouch:true})
  await p.route('https://**',r=>r.abort())
  await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/#watch/join')
  const tap=a=>p.locator('[data-movie="'+a+'"]').tap()
  await tap('voice')
  for(const [i,[a,b]] of [[1,2],[2,1],[2,4]].entries()){
   if(i)await tap('change')
   else await tap('next')
   const measured=await p.evaluate(()=>{
    document.querySelector('#filmNext').click()
    const cells=[...document.querySelectorAll('#filmBoard [data-piece^="slice"]')]
    const frames=cells.map(el=>el.getAnimations()[0])
    for(const anim of frames)anim.pause()
    return Array.from({length:21},(_,j)=>{
     for(const anim of frames)anim.currentTime=anim.effect.getTiming().duration*j/20
     return cells.map(el=>{const {e,f}=new DOMMatrix(getComputedStyle(el).transform);return [e,f]})
    })
   })
   for(const row of measured){
    assert.equal(row.length,b)
    for(const [j,[x,y]] of row.entries()){
     assert(x>=32+56*a-.05||y>=45+43-.05,'slice obscures an existing piece')
     assert(Math.abs(x-row[0][0]-56*j)<.05&&Math.abs(y-row[0][1])<.05)
    }
   }
   assert.deepEqual(measured.at(-1)[0],[32+56*a,45])
   await tap('prev')
   await tap('next')
  }
  await tap('variant')
  await p.locator('#filmNext').press('Enter')
  await p.waitForTimeout(1150)
  assert.equal(await p.locator('#filmBoard [data-piece=to]').count(),1)
  assert.equal(await p.locator('#movie h1').innerText(),'分母が 同じ たし算　数直線')
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
  await p.screenshot({path:require('node:path').resolve(__dirname,'../../sansu-tutor-scenes-preview/wave5-axis.png')})
  await p.reload()
  await p.waitForSelector('#filmBoard [data-piece=to]')
  await tap('next')
  await p.locator('#follow a[href*="lecture=join"]').tap()
  await p.locator('#ns-mark-2').press('Enter')
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.match(await p.locator('#movie h1').innerText(),/数直線/)
  assert.match(await p.locator('#filmCaption').innerText(),/ちょうど 1/)
  console.log('PASS three transfers, 21 samples each, interruption, 320px axis, keyboard practice and restored result')
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
