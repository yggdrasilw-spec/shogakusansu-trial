const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(97,101)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(15000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,4)
 for(const g of shows){
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  const count=await p.evaluate(id=>{
   const g=lecture.shows.find(a=>a.id===id)
   const ctrl=k=>document.querySelector('[data-movie="'+k+'"]'),hit=k=>ctrl(k).click()
   if(ctrl('voice').getAttribute('aria-pressed')==='true')hit('voice')
   let frames=0
   const check=(condition,msg)=>{if(!condition)throw Error(id+' '+msg)}
   for(const alt of [false,true]){
    for(const [j,v] of g.examples.entries()){
     const seq=lecture.sequence(g,j,alt)
     check(seq.some((f,k)=>f.art!==lecture.sequence(g,j,!alt)[k]?.art),'duplicate views')
     for(let k=0;k<seq.length;k++){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===seq[k].caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true})
      const bounds=svg.getBoundingClientRect()
      const nodes=[...svg.querySelectorAll('rect,path,text,circle,polygon')]
      for(let t=0;t<=10;t++){
       for(const a of motion){a.pause();a.currentTime=t*a.effect.getComputedTiming().endTime/10}
       for(const el of nodes){
        // For a spinning sector the transformed bounding box includes
        // corners well outside the circle. Inspect the actual contour.
        if(el.tagName==='path'&&el.closest('[data-turn]')){
         const tr=el.getScreenCTM(),len=el.getTotalLength()
         for(let i=0;i<=60;i++){
          const p=el.getPointAtLength(i*len/60).matrixTransform(tr)
          check(p.x>=bounds.left&&p.x<=bounds.right&&p.y>=bounds.top&&p.y<=bounds.bottom,key+' turning path '+el.outerHTML)
         }
         continue
        }
        if(el.tagName==='circle'){
         const c=el.getScreenCTM(),x=el.cx.baseVal.value,y=el.cy.baseVal.value
         const p=new DOMPoint(x,y).matrixTransform(c),radius=el.r.baseVal.value*Math.hypot(c.a,c.b)
         check(p.x-radius>=bounds.left-1&&p.x+radius<=bounds.right+1&&p.y-radius>=bounds.top-1&&p.y+radius<=bounds.bottom+1,key+' circle')
         continue
        }
        const r=el.getBoundingClientRect()
        check(r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1,key+' outside '+el.outerHTML)
       }

       if(id==='foldpair'&&k<=2){
        const faces=[...svg.querySelectorAll('[data-hinge]')]
        const corner=(i,x,y)=>new DOMPoint(x,y).matrixTransform(faces.find(el=>el.dataset.hinge==i).getCTM())
        for(let u=0;u<=1;u++){
         for(const [p,q] of [[corner(0,0,u),corner(4,0,u)],[corner(1,0,u),corner(4,1,u)],
          [corner(2,u,0),corner(4,u,0)],[corner(3,u,0),corner(4,u,1)],[corner(5,u,0),corner(3,u,1)]]){
           check(Math.hypot(p.x-q.x,p.y-q.y)<.02,'hinge '+key)
         }
         if(k===2&&t===10){
          const p=corner(5,u,1),q=corner(2,u,1)
          check(Math.hypot(p.x-q.x,p.y-q.y)<.02,'lid closure')
         }
        }
       }
       if(id==='cubicstep'&&k>0){
        const cube=svg.querySelector('[data-grow]')
        check(motion.length>0&&cube,'counting animation')
        if(t===5)check(getComputedStyle(cube).clipPath.includes('inset'),'grid sweep')
       }
       for(const el of svg.querySelectorAll('[data-turn]')){
        const tr=getComputedStyle(el).transform
        const m=tr==='none'?new DOMMatrix():new DOMMatrix(tr)
        check(Math.abs(m.a*m.d-m.b*m.c-1)<.001,'deformed '+key)
       }
      }
      const [a,b,c]=v
      const get=name=>svg.querySelector('[data-piece="'+name+'"]')
      const txt=svg.textContent



      if(id==='foldpair'){
       check(svg.querySelectorAll('[data-hinge]').length===6,'6 faces')
       const marked=Array.from(svg.querySelectorAll('[data-hinge] circle'),e=>+e.parentElement.dataset.hinge)
       check(marked.includes(2*a)&&marked.includes(2*a+1)&&marked.length===2,'pair')
      }
      if(id==='fanstrip'&&k){
       const m=k<3?b:k===3?32:64
       const sectors=[...svg.querySelectorAll('[data-piece^=slice]')]
       check(sectors.length===m,'sector count')
       const len=sectors.map(e=>e.lastElementChild.getTotalLength())
       check(Math.abs(len.reduce((a,b)=>a+b)-2*Math.PI*69)<.2,'arc sum')
       if(k>=2){
        const half=69*Math.sin(Math.PI/m)
        sectors.forEach((e,i)=>{
         check(+e.dataset.turn===180*(i%2),'alternate')
         if(i)check(Math.abs(e.getCTM().e-sectors[i-1].getCTM().e-half*svg.getCTM().a)<.02,'no gap')
        })
       }
       if(k===6)check(txt.includes('＝ '+314*a*a/100+' cm²'),'area')
      }
      if(id==='cubicstep'&&k===seq.length-1){
       check(svg.querySelectorAll('[data-grow]').length===a,'boxes')
       check(txt.includes((a*1000000).toLocaleString('en-US')+' cm³'),'scale')
      }
      if(id==='tripile'&&k===seq.length-1){
       check(svg.querySelectorAll('[data-piece^=level]').length===c,'layers')
       check(Boolean(get('mate'))===alt&&txt.includes('＝ '+a*b*c/2+' cm³'),'volume')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  async function finish(){
   for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
   await p.waitForSelector('#follow')
  }
  await finish()
  await p.locator('#follow a[href*="lecture="]').tap()
  await p.waitForSelector('.lesson-panel')



  if(g.id==='foldpair'){
   await p.locator('#g4next-trace').tap()
   await p.waitForFunction(()=>!document.querySelector('#g4next-trace:enabled'))
  }else if(g.id==='cubicstep'){
   await p.locator('#g5-check-choice-1').press('Enter')
   await p.locator('#g5-value').waitFor()
  }else if(g.id==='fanstrip'){
   await p.locator('#g6-plus').tap()
   await p.locator('#g6-check').press('Enter')
   await p.locator('#g6-plus').tap()
   await p.getByText(/並べた扇形 1 枚/).first().waitFor()
   await p.reload()
   await p.getByText(/並べた扇形 1 枚/).first().waitFor()
  }else{
   await p.locator('#g6-value').fill('21')
   assert.equal(await p.locator('#g6-value').inputValue(),'21')
   await p.locator('#g6-value').clear()
  }
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + first operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
