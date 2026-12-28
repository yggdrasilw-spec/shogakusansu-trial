const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(81,85)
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
       const pieces=[...svg.querySelectorAll('[data-piece] rect:first-child')]
       if(pieces.length){
        for(const [i,el] of pieces.entries())for(const other of pieces.slice(i+1)){
         const r=el.getBoundingClientRect(),q=other.getBoundingClientRect()
         check(Math.min(q.right,r.right)-Math.max(q.left,r.left)<0.3||Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)<0.3,key+' pieces overlap '+t)
        }
       }
      }
      const [a,b,c,d]=v
      const els=prefix=>[...svg.querySelectorAll('[data-piece^="'+prefix+'"]')]
      const text=svg.textContent
      const ratio=(x,y,n,d)=>{
       const parts=[...svg.querySelectorAll('text')].filter(e=>+e.getAttribute('x')===x)
       check(parts.length===2&&Number(parts[0].textContent)*d===Number(parts[1].textContent)*n&&+parts[0].getAttribute('y')<y,key+' fraction '+text)
      }
      if(id==='repeatfrac'){
       if(alt)check(Math.abs(els('integerHop')[0].transform.baseVal[0].matrix.e-34-166*a*Math.min(k,c)/b)<0.01,'jump')
       else check(els('strip').length===c&&els('strip').every(e=>e.children.length===a),'tape count')
       if(k===c+1)ratio(338,191,a*c,b)
      }
      if(id==='sharefrac'&&k===seq.length-1){
       const width=els('piece').reduce((w,e)=>w+e.firstChild.width.baseVal.value,0)
       check(Math.abs(width-320*a/b/c)<0.01,'share')
       ratio(alt&&a%c===0?285:338,191,a,b*c)
      }
      if(id==='blendfrac'&&k>=seq.length-2){
       const total=svg.querySelectorAll('rect[fill="#95e0d1"]').length
       check(total===(alt?c*a:c*a/b),'count of units')
       if(k===seq.length-2)ratio(338,191,c*a,10*b)
       else if(!alt)check(text.endsWith(String(a*c/(b*10))),'product')
       else if(c<15)ratio(301,191,a*c,b*10)
       else check(text.endsWith('1'),'one')
      }
      if(id==='splitprod'){
       const cols=els('column')
       check(cols.length===a+b,'columns')
       if(alt||k>=2)check(cols.every(e=>Math.abs(e.children[1].height.baseVal.value-60*c/d)<0.01),'common height')
       if(k===seq.length-1)check(alt?text.endsWith(String(a+b)):text.includes('＋')&&text.split('×').length===3,'law')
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
  if(g.id==='splitprod'){
   await p.getByRole('button',{name:'境目に線を入れる'}).tap()
   const check=p.getByRole('button',{name:'たしかめる',exact:true})
   if(await check.isVisible())await check.tap()
   await p.getByRole('button',{name:'左右に色をつける'}).waitFor()
  }else{
   if(g.id==='sharefrac'){
    await p.locator('#fo-plus').tap()
    await p.locator('#fo-check').tap()
   }
   const answer=async s=>{
    await p.locator('#fo-value').fill(s)
    await p.locator('#fo-value').press('Enter')
   }
   if(g.id==='repeatfrac'){await answer('21/14');await answer('3/2')}
   if(g.id==='sharefrac')await answer('2/11')
   if(g.id==='blendfrac'){await answer('11/6');await answer('55/48')}
   await p.waitForSelector('#fo-next')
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
