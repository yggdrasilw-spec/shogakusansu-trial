const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(105,109)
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
        if(el.tagName==='circle'){
         const c=el.getScreenCTM(),x=el.cx.baseVal.value,y=el.cy.baseVal.value
         const p=new DOMPoint(x,y).matrixTransform(c),radius=el.r.baseVal.value*Math.hypot(c.a,c.b)
         check(p.x-radius>=bounds.left-1&&p.x+radius<=bounds.right+1&&p.y-radius>=bounds.top-1&&p.y+radius<=bounds.bottom+1,key+' circle')
         continue
        }
        const r=el.getBoundingClientRect()
        check(r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1,key+' outside '+el.outerHTML)
       }

       if(id==='pacecar'&&k>0&&k<3&&(alt||k===2)){
        for(let i=0;i<2;i++){
         const car=svg.querySelector('[data-piece=car'+i+']')
         const m=new DOMMatrix(getComputedStyle(car).transform)
         const secs=(alt?k-1:0)+t/10,rate=v[2*i]/v[2*i+1]
         check(Math.abs(m.e-39-26*rate*secs)<.06,'constant speed '+key+' '+m.e+' '+secs)
         const trail=svg.querySelector('[data-drive="'+i+'"]')
         check(Math.abs(trail.getTotalLength()*(1-parseFloat(getComputedStyle(trail).strokeDashoffset))-m.e+39)<.06,'trail '+key)
        }
       }
      }
      const [a,b,c]=v
      const get=name=>svg.querySelector('[data-piece="'+name+'"]')
      const txt=svg.textContent



      if(id==='perbox'){
       const each=a/b
       if(k===seq.length-1)check(svg.querySelectorAll('circle').length===a&&txt.includes(each+'人'),'people')
       else check(svg.querySelectorAll('[data-piece^=fruit]').length===a,'apple count')
       if(k===seq.length-2){
        check(txt.includes(a+' ÷ '+b+' ＝ '+each),'amount/boxes')
        if(alt)check([...svg.querySelectorAll('[data-piece^=fruit]')].filter(e=>e.transform.baseVal.getItem(0).matrix.f>130).length===each,'single strip')
        else for(let j=0;j<b;j++)check([...svg.querySelectorAll('[data-piece^=fruit]')].filter(e=>Math.abs(e.transform.baseVal.getItem(0).matrix.e-(200-43*b+43+86*j))<40).length===each,'equal boxes')
       }
      }
      if(id==='yardrate'){
       const h=v[3]
       for(let i=0;i<2;i++){
        const tiles=alt&&k>=2?a:!alt&&k>=3?1:i?c:a
        const group=svg.querySelectorAll('[data-piece^=hare'+i+'] path')
        check(group.length===tiles*(i?h:b),'density '+key)
       }
       if(k===4)check(txt.includes(h===b?'同じ':h>b?'右':'左'),'denser')
      }
      if(id==='pacecar'&&k===3){
       const p=a/b,q=c/v[3]
       check(txt.includes(p===q?'同じ':(p>q?'A':'B')+'の ほう'),'faster')
      }
      if(id==='triptime'){
       const j=Math.min(k,a/b)
       const x=get(alt?'mark':'car0').transform.baseVal.getItem(0).matrix.e
       check(x===47+25*j*b,'interval position')
       if(k===seq.length-1)check(txt.includes(alt?b+' × '+a/b+' ＝ '+a:a+' ÷ '+b+' ＝ '+a/b),'time/distance')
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



  if(g.id==='yardrate'){
   await p.locator('#g5-measure-trace-a').tap()
   await p.locator('#g5-measure-trace-b').press('Enter')
   await p.locator('#g5-measure-trace-b').tap()
   await p.locator('#g5-measure-trace-pick-b').waitFor()
  }else{
   const pick=p.locator('#g5-check-choice-'+(g.id==='perbox'?1:0))
   if(!(await pick.innerText()).includes('÷'))await p.locator('#g5-check-choice-1').press('Enter')
   else await pick.press('Enter')
   await p.locator('#g5-value').waitFor()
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
