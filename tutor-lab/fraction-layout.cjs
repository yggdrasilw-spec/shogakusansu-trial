const {chromium}=require('playwright'),assert=require('node:assert/strict')
process.chdir(__dirname)
const srv=require('./preview.cjs')()
;(async()=>{
await new Promise(r=>srv.listen(0,'127.0.0.1',r))
const b=await chromium.launch({channel:'chrome'})
try{
 const p=await b.newPage({viewport:{width:320,height:680},reducedMotion:'reduce'})
 await p.route('https://**',r=>r.abort())
 for(const g of require('./lecture-data.js').filter(g=>['farther','join','redivide','ribbon','boundary','unbundle','quotient','integers','reduce','common','order','hands','hours','seconds','elapsed','align','copy','centimetre','millimetre','pace','patch','squareunit','rectangle','interval','offset','needle','kilo','hundred','emptyplace','hundredrest','thousand','parity','multiple','divisor','greatest','twos','gridstep','inverse','meeting'].includes(g.id))){
  await p.goto('http://127.0.0.1:'+srv.address().port+'/shogakusansu-trial/tutor-lab/#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  const count=await p.evaluate(()=>{
   let count=0
   const hit=cmd=>document.querySelector('[data-movie="'+cmd+'"]').click()
   hit('voice')
   for(let n=0;n<2;n++){
    for(let j=0;j<3;j++){
     for(let k=0;k<8;k++){
      const c=document.querySelector('#filmCaption')
      if(c.scrollWidth>c.clientWidth+1||document.documentElement.scrollWidth>innerWidth)throw Error(c.innerText)
      for(const m of c.textContent.matchAll(/\d+分の\d+/g)){
       const s=new Range()
       s.setStart(c.firstChild,m.index);s.setEnd(c.firstChild,m.index+m[0].length)
       if(s.getClientRects().length>1)throw Error('split '+c.innerText)
      }
      for(const t of document.querySelectorAll('#filmBoard text')){
       // Nested translations place local coordinates in the SVG viewport.
       const b=t.getBoundingClientRect(),v=t.ownerSVGElement.getBoundingClientRect()
       if(b.left<v.left-.1||b.top<v.top-.1||b.right>v.right+.1||b.bottom>v.bottom+.1)throw Error(t.outerHTML)
      }
      count++
      if(document.getElementById('filmNext').disabled)break
      hit('next')
     }
     if(j<2||!n)hit('change')
    }
    if(!n)hit('variant')
   }
   return count
  })
  assert.equal(count,({farther:22,join:20,redivide:24,ribbon:24,boundary:24,unbundle:26,quotient:25,integers:24,reduce:28,common:24,order:18,hands:22,hours:24,seconds:24,elapsed:24,align:24,copy:30,centimetre:33,millimetre:28,pace:32,patch:24,squareunit:32,rectangle:29,interval:33,offset:27,needle:28,kilo:23,hundred:29,emptyplace:25,hundredrest:26,thousand:25,parity:24,multiple:31,divisor:22,greatest:30,twos:20,gridstep:24,inverse:36,meeting:40})[g.id])
  console.log(g.id,count)
  await p.screenshot({path:'../../sansu-tutor-scenes-preview/ten-final-'+g.id+'.png'})
 }
}finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
