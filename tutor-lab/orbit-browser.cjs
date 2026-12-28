const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(93,97)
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
       if(id==='rollrim'&&!alt&&[1,2].includes(k)){
        const wheel=svg.querySelector('[data-piece=rim]')
        const m=new DOMMatrix(getComputedStyle(wheel).transform)
        const path=svg.querySelector('[data-sweep]')
        const pos=(1-parseFloat(getComputedStyle(path).strokeDashoffset))*path.getTotalLength()
        check(Math.abs(m.e-54-pos)<.01,'rolling distance '+key)
        check(Math.abs(m.b-Math.sin(2*pos/(11*v[0])))<.002,'rotation '+key)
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


      if(id==='needleturn'){
       const ring=svg.querySelector('[data-sweep]')
       if(k||alt)check(Math.abs(ring.getTotalLength()-2*Math.PI*26*a)<.2,'radius')
       if(k===seq.length-1){
        const p=get('first'),q=get('second')
        if(alt)check(p.getCTM().e===q.getCTM().e&&p.getCTM().f<q.getCTM().f,'align')
        else check(q.dataset.turn-p.dataset.turn===180,'opposite')
        check(txt.includes('＝ '+(alt?a:a*2)+' cm'),'length')
       }
      }
      if(id==='equalturn'&&k===4){
       const P=Array.from(svg.querySelector('polygon').points)
       check(P.length===a&&txt.includes('＝ '+360/a+'°'),'vertices')
       for(const [i,p] of P.entries()){
        const q=P[(i+1)%a]
        check(Math.abs(Math.hypot(p.x-q.x,p.y-q.y)-166*Math.sin(Math.PI/a))<.01,'chord')
       }
      }
      if(id==='rollrim'){
       if(k>=2){
        const L=svg.querySelector('[data-sweep]').getTotalLength()
        check(Math.abs(L-11*a*Math.PI)<.01,'perimeter')
        if(!alt)check(Math.abs(get('rim').transform.baseVal[0].matrix.e-54-L)<.01,'one turn')
       }
       if(k===5)check(txt.includes('＝ '+(314*a/100)+' cm'),'approximation')
      }
      if(id==='morelayers'){
       const copies=Math.min(k,v[3])
       check(svg.querySelectorAll('[data-piece^=cube]').length===a*b*c*(1+copies),'volume')
       if(copies>1){
        const start=get('group0').getCTM(),end=get('group1').getCTM()
        check(alt?end.e>start.e:end.e===start.e&&end.f<start.f,'fixed dimension')
       }
       if(k===seq.length-1)check(txt.includes('＝ '+a*b*c*v[3]+' cm³'),'proportion')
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


  if(g.id==='needleturn'){
   await p.locator('#circle-split').tap()
   await p.locator('#circle-split[aria-pressed=true]').waitFor()
  }else if(g.id==='equalturn'){
   await p.locator('[data-geometry=orbit-3]').press('Enter')
   await p.locator('[data-geometry=orbit-3][aria-pressed=true]').waitFor()
  }else if(g.id==='rollrim'){
   await p.locator('[data-geometry=roll]').tap()
   await p.getByText('1 / 4 回転',{exact:true}).waitFor()
   await p.locator('[data-geometry=back]').press('Enter')
   await p.getByText('0 / 4 回転',{exact:true}).waitFor()
  }else{
   await p.locator('#g5-value').fill('8')
   assert.equal(await p.locator('#g5-value').inputValue(),'8')
   await p.locator('#g5-value').clear()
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
