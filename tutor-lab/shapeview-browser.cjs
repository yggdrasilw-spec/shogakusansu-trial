const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(169,173)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(55000)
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
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')
      if(id==='crossmid'&&k===4){
       const [,,rect]=v
       if(alt)check(svg.textContent.includes(rect?'直角では ない':'直角'),'right card')
       else check(svg.querySelectorAll('[data-trace]').length===2,'two lines')
      }
      if(id==='wholeturn'&&alt&&k===4){
       const corners=[...svg.querySelectorAll('[data-piece^=sector43]')]
       const angle=corners.reduce((sum,p)=>{
        const [x,y]=p.querySelector('path').getAttribute('d').match(/-?[.0-9]+/g).map(Number).slice(2)
        const q=p.querySelector('path').getAttribute('d').split(' 1 ').at(-1).slice(0,-1).split(',').map(Number)
        return sum+Math.acos((x*q[0]+y*q[1])/1225)
       },0)
       check(corners.length===4&&corners.every(p=>p.getAttribute('transform')==='translate(0 0)')&&Math.abs(angle-Math.PI*2)<1e-5,'one revolution')
      }
      if(id==='walkrim'&&k===4){
       const [n]=v
       check(svg.querySelectorAll('[data-run43]').length===(alt?n-3:n),'lines')
       check(svg.textContent.includes('頂点 '+n+'つ'),'vertex count')
      }
      if(id==='pairedoff'&&k===4){
       const [deg,i,names]=v,j=(i+1)%3
       check(svg.textContent.includes('ABC'[i]+'ABC'[j]+' ↔ '+names[i]+names[j]),'corresponding ends')
       if(!alt){
        const ends=key=>[...svg.querySelector('[data-piece="'+key+'"]').querySelector('path').getAttribute('d').matchAll(/(-?[.0-9]+),(-?[.0-9]+)/g)].map(a=>a.slice(1).map(Number))
        const right=ends('right43'),left=ends('moving43')
        const a=deg*Math.PI/180
        check(left.length===3&&left.every(([x,y],i)=>Math.hypot(x*Math.cos(a)-y*Math.sin(a)-right[i][0],x*Math.sin(a)+y*Math.cos(a)-right[i][1])<.001),'coincidence')
       }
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
   assert(rect.height>=44&&rect.y>=0&&rect.y+rect.height<=720,JSON.stringify(rect))
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   const tap=s=>p.tap('#'+s)
   if(g.id==='crossmid'){
    await tap('g4-tool');await tap('g4-option-0');await tap('g4-check')
    await p.waitForSelector('#g4-next')
   }else{
    if(g.id==='wholeturn'){
     await p.fill('#g5-value','111');await p.press('#g5-value','Enter')
    }else if(g.id==='walkrim'){
     await tap('g5-choice-1');await tap('g5-check')
    }else await tap('g5-check-choice-0')
    await p.waitForSelector('#g5-next')
   }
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
  console.log('PASS',g.id,count,'frames + operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
