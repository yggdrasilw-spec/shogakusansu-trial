const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(181,186)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:640}})
 p.setDefaultTimeout(55000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,5)
 for(const [index,g] of shows.entries()){
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  {
   await p.tap('[data-movie=play]')
   await p.waitForFunction(()=>document.querySelector('#filmProgress').textContent==='2 / 5')
   assert.equal(await p.innerText('#voiceStatus'),'')
   await p.tap('[data-movie=play]')
   await p.tap('[data-movie=prev]')
  }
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
     for(const [k,f] of seq.entries()){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===f.caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true}),box=svg.getBoundingClientRect()
      for(let i=0;i<=10;i++){
       for(const a of motion){a.pause();a.currentTime=i*a.effect.getComputedTiming().endTime/10}
       for(const el of svg.querySelectorAll('rect,circle,text,path,image')){
        if(el.closest('defs'))continue // pattern geometry is local to the painted seat box
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')
      const [a,b,m]=v,txt=svg.textContent
      const answer={baseband:a*2,piecesize:30/a,tinysquare:a*b/100,bothmove:a/b,bothparts:a*(10+b)/10}[id]
      if(k===4)check(txt.endsWith('＝ '+answer),'result '+key+' '+txt)
      const items=key=>[...svg.querySelectorAll('[data-piece^='+key+']')]
      if(id==='baseband'&&k>=2)check(items(alt?'tape46':'part46')[0].querySelectorAll('rect').length===a,'tenths')
      if(id==='piecesize'&&k>0){
       const n=k===1?1:answer
       check(items(alt?'glass46':'rope46').length===n,'cut count')
       if(alt){
        check(txt.includes((30-n*a)/10+'L'),'volume')
        const fills=[...svg.querySelectorAll('rect[fill="#79d6ef"]')]
        check(fills.every(r=>Number(r.getAttribute('width'))===36),'same width')
        check(Math.abs(fills.reduce((s,r)=>s+Number(r.getAttribute('height')),0)-108)<.001,'water conserved')
       }
      }
      if(id==='tinysquare'&&!alt&&k>=2)check(svg.querySelectorAll('rect[fill="#b2eee3"]').length===a*b,'hundredths')
      if(id==='bothmove'){
       if(k>=3&&!alt)check(items('part46').length===a/b,'piece count')
       if(k===2&&alt)check(txt.includes('×'+m)&&items('num').length===2,'equal scales')
      }
      if(id==='bothparts'&&!alt){
       const rect=items('right46')[0].querySelector('rect')
       check(Math.abs(+rect.getAttribute('width')*10-43*b)<.001&&+rect.getAttribute('height')===43*a,'area scale')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  {
   const route=g.route
   const last=await p.locator('#filmCaption').innerText()
   const rect=await p.locator('#follow a').first().boundingBox()
   assert(rect.height>=44&&rect.y>=0&&rect.y+rect.height<=640,JSON.stringify(rect))
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   if(process.env.TENTH_SHOTS)await p.screenshot({path:process.env.TENTH_SHOTS+'/exercise46-'+index+'.png'})
   const action=['more-scale','check-choice-0','dp-grow-a','df-scale-both','check-choice-2'][index]
   const before=await p.innerText('#app')
   await p.tap('#g5-'+action)
   await p.waitForFunction(t=>document.querySelector('#app').innerText!==t,before)
   if(index===2)await p.tap('#g5-dp-grow-b')
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   const restored=new URL(p.url())
   assert.equal(restored.hash,'#watch/'+g.id)
   assert.equal(restored.searchParams.get('from'),'checkup')
   assert.equal(restored.searchParams.get('view'),'main')
   assert.equal(restored.searchParams.get('return'),'practice')
   assert(await p.locator('#movie a[href="../checkup/"]').isVisible())
  }
  // Follow the restored link directly, without injecting the marker again.
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,g.route,count,'frames + practice + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
