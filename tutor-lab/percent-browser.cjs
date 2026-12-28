const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(109,113)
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

       if(id==='goalpct'&&!alt&&k>0){
        const pos=new DOMMatrix(getComputedStyle(svg.querySelector('[data-piece=runner]')).transform).e
        const drawn=[...svg.querySelectorAll('[data-road]')].reduce((total,el)=>total+el.getTotalLength()*(1-parseFloat(getComputedStyle(el).strokeDashoffset)),0)
        check(Math.abs(pos-40-drawn)<.08,'distance marker '+key)
       }
      }
      const [a,b,c]=v
      const get=name=>svg.querySelector('[data-piece="'+name+'"]')
      const txt=svg.textContent



      if(id==='switchref'){
       if(!alt){
        const lengths=[...svg.querySelectorAll('[data-length]')].map(el=>+el.getAttribute('width')/32)
        check(lengths[0]===Math.min(a,b)&&lengths[1]===Math.max(a,b),'ribbon')
        if(k)check(get('ref').transform.baseVal.getItem(0).matrix.e===73+a*32,'unit')
       }
       if(k===3)check(txt.includes(b+' ÷ '+a+' ＝ '+b/a),'direction')
      }
      if(id==='goalpct'){
       const pct=b*100/a,d=k===0?0:k===1?Math.min(a,b):b
       if(alt)check(svg.querySelectorAll('[data-cell="1"]').length===100*d/a,'cells')
       else check(get('runner').transform.baseVal.getItem(0).matrix.e===40+10.5*d,'flag')
       if(k===3)check(txt.includes(b+' ÷ '+a+' ＝ '+b/a+' → '+pct+'％'),'goal ratio')
      }
      if(id==='warimark'){
       const n=k===0?10:k===1?a-a%10:a
       if(!alt)check(svg.querySelectorAll('[data-cell="1"]').length===n,'percent')
       else check(Math.abs(get('pin').transform.baseVal.getItem(0).matrix.e-29-n*2.6)<.001,'mark')
       if(k===seq.length-1)check(txt.includes(a/100+' ＝ '+a+'％ ＝ '+Math.floor(a/10)+'割'+(a%10?a%10+'分':'')),'notation')
      }
      if(id==='findbase'){
       const part=a*25/b,base=a*100/b
       if(k===1)check(txt.includes(a+' ÷ '+b/25+' ＝ '+part),'quarter')
       if(k===2)check(txt.includes(part+' × 4 ＝ '+base),'base')
       if(k===3)check(txt.includes(a+' ÷ '+b/100+' ＝ '+base),'recover')
       if(k===4)check(txt.includes(base+' × '+b/100+' ＝ '+a),'inverse')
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



  if(g.id==='switchref'){
   const guide=p.locator('#g4next-trace')
   const before=await p.locator('.lesson-panel').innerText()
   await guide.tap()
   await p.waitForFunction(t=>document.querySelector('.lesson-panel').innerText!==t,before)
  }else if(g.id==='warimark'){
   const field=p.locator('#g5-value')
   await field.press('1')
   await field.press('4')
   await field.press('5')
   assert.equal(await field.inputValue(),'145')
  }else{
   const picks=p.locator('[id^=g5-check-choice-]')
   const choice=picks.filter({hasText:g.id==='goalpct'?/26 *÷ *52/:/110 *÷ *1[.]25/})
   await choice.press('Enter')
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
