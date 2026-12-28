const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(77,81)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(6500)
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
      const nodes=[...svg.querySelectorAll('rect,path,text,circle')]
      for(let t=0;t<=10;t++){
       for(const a of motion){a.pause();a.currentTime=t*a.effect.getComputedTiming().endTime/10}
       for(const el of nodes){
        const r=el.getBoundingClientRect()
        check(r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1,key+' outside '+el.outerHTML)
       }
       if(id==='threeways'&&k===2){
        const shares=[...svg.querySelectorAll('[data-piece^=share] rect')].map(el=>el.getBoundingClientRect())
        for(const [i,r] of shares.entries())for(const q of shares.slice(i+1)){
         check(Math.min(q.right,r.right)-Math.max(q.left,r.left)<0.2||Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)<0.2,key+' shares overlap '+t)
        }
       }
      }
      const chips=[...svg.querySelectorAll('[data-piece^=bite]')]
      if(id==='faircut'){
       if(alt){
        check(chips.length===12,'lost food')
        if(k===seq.length-1)for(let r=0;r<v;r++)check(chips.filter(el=>Math.abs(el.transform.baseVal[0].matrix.e-(200+(r-(v-1)/2)*88-12))<=15).length===12/v,'unequal trays')
       }else{
        const widths=[...svg.querySelectorAll('rect')].map(el=>el.width.baseVal.value)
        check(widths.length===v&&widths.reduce((a,b)=>a+b,0)===324,'paper length')
        check((new Set(widths).size===1)===(k>=2),'paper equality')
       }
      }
      if(k===seq.length-1){
       const [a,b,c,d]=Array.isArray(v)?v:[1,v]
       const text=svg.textContent
       if(id==='halfmark'){
        const diff=c?a*d-c*b:a*2-b
        check(text.includes(diff<0?'＜':diff>0?'＞':'＝'),'relation')
        if(!diff)check(!/[＜＞]/.test(text),'equal')
       }
       if(id==='decimalmark')check(text.includes('＝ '+a+' ÷ '+b+' ＝ '+a/b),'decimal')
       if(id==='threeways')check(text.includes(a+(alt?'L':'m')+' ÷ '+b+(alt?'L':'m')),'reference unit')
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
  if(g.examples.length===4){
   await p.locator('[data-movie=bridgeExample]').tap()
   await p.locator('#filmNext').press('Enter')
   const cap=await p.locator('#filmCaption').innerText()
   await p.reload()
   assert.equal(await p.locator('#filmCaption').innerText(),cap)
   assert.match(await p.locator('.filmline').innerText(),/れい 4/)
   await finish()
  }
  await p.locator('#follow a[href*="lecture="]').tap()
  await p.waitForSelector('.lesson-panel')
  if(g.id==='faircut'){
   await p.locator('#fraction-intro').tap()
   assert.match(await p.locator('.lesson-panel').innerText(),/れんしゅうへ/)
  }
  if(g.id==='halfmark'){
   await p.locator('fieldset').first().getByText('6等分',{exact:true}).tap()
   await p.locator('fieldset').first().getByText('12等分',{exact:true}).tap()
   await p.locator('fieldset input').first().fill('8')
  }
  if(g.id==='decimalmark'){
   await p.locator('#g5-value').fill('1.1')
   await p.locator('#g5-value').press('Enter')
   await p.waitForSelector('#g5-next')
  }
  if(g.id==='threeways'){
   for(const i of [0,1,2])await p.locator('#g5-pc-op-'+i).tap()
   assert.match(await p.locator('.lesson-panel').innerText(),/全部の 花/)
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
