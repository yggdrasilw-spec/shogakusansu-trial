// Sample the rendered transforms, not just the final SVG attributes.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),server=require('./preview.cjs')()
const samples=21
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const root='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
 const p=await browser.newPage({viewport:{width:390,height:810},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('https://**',r=>r.abort())
 const tap=k=>p.locator('[data-movie="'+k+'"]').tap()
 const shot=name=>p.screenshot({path:path.resolve(__dirname,'../../sansu-tutor-scenes-preview/time8-'+name+'.png')})
 const open=async id=>{
  await p.goto(root+'tutor-lab/#watch/'+id)
  await p.locator('#filmCaption').waitFor()
  if(await p.locator('[data-movie=voice]').getAttribute('aria-pressed')==='true')await tap('voice')
 }
 async function motion(h,start,end,seconds=false){
  const rows=await p.evaluate(N=>{
   document.getElementById('filmNext').click()
   const parts=[...document.querySelectorAll('#filmBoard [data-hand],#filmBoard [data-sweep]')]
   const runs=parts.map(el=>el.getAnimations()[0])
   for(const a of runs)a.pause()
   return Array.from({length:N},(_,i)=>{
    runs.forEach(a=>a.currentTime=a.effect.getTiming().duration*i/(N-1))
    return parts.map(el=>{
     const css=getComputedStyle(el),r=new DOMMatrix(css.transform)
     return el.dataset.hand?[el.dataset.hand,r.a,r.b]:['arc',parseFloat(css.strokeDashoffset)]
    })
   })
  },samples)
  rows.forEach((parts,i)=>{
   assert.equal(parts.length,seconds?2:3)
   const time=start+(end-start)*i/(samples-1)
   for(const [key,x,y] of parts){
    if(key==='arc'){assert(Math.abs(x-(1-i/(samples-1)))<1e-4);continue}
    const angle=(key==='hour'?(h+time/60)/12:time/60)*2*Math.PI
    assert(Math.abs(Math.cos(angle)-x)<1e-4&&Math.abs(Math.sin(angle)-y)<1e-4,JSON.stringify({key,i,x,y,h,start,end}))
   }
  })
 }
 await open('hands')
 await shot('initial')
 await tap('change');await tap('change')
 await motion(11,0,30)
 await tap('next');await shot('between')
 await tap('variant')
 await motion(11,0,30)
 await tap('next')
 await tap('next')
 await shot('separate')
 for(const id of ['hours','seconds']){
  await open(id)
  await tap('change');await tap('change')
  await motion(8,0,60,id==='seconds')
  await motion(8,60,120,id==='seconds')
  await motion(8,120,id==='seconds'?128:135,id==='seconds')
  await tap('next');await shot(id)
 }
 await open('elapsed')
 await tap('change');await tap('change')
 await motion(9,47,60);await motion(9,60,70)
 await tap('prev');await tap('again')
 await tap('variant')
 await p.waitForTimeout(1550)
 assert.match(await p.locator('#filmProgress').innerText(),/^1 /)
 assert.equal(await p.locator('#filmBoard [data-hand]').count(),0)
 await tap('next');await tap('next');await tap('next')
 for(const [width,height] of [[320,650],[768,1024],[1366,768]]){
  await p.setViewportSize({width,height})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await shot('line'+width)
 }
 assert.deepEqual(errors,[])
 console.log('PASS ten clock transitions x 21 instants, interruption, line widths')
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
