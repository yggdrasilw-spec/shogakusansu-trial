const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(195,199)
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
 assert.equal(shows.length,4)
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
       for(const el of svg.querySelectorAll('rect,circle,text,path,image,polygon')){
        if(el.closest('defs'))continue // pattern geometry is local to the painted seat box
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')

      const [a,b]=v,txt=svg.textContent
      const all=q=>[...svg.querySelectorAll(q)]
      const checkPoint=(name,i,h,tick=2)=>{
       const el=svg.querySelector('[data-piece="'+name+'49-'+i+'"]')
       const m=el.transform.baseVal.getItem(0).matrix
       const card=name==='record'
       check(m.e===(card?95+108*i:99+110*i)&&m.f===163-(card?21:29)*h/tick,key+' xy '+i)
      }
      if(id==='plotday'){
       if(k>=3)checkPoint('pt',a,b)
       if(alt&&(k===2||k===3))check(all('[data-piece^=basket49-] circle').length===b,'balls')
      }
      if(id==='tickread'){
       if(!alt||k===4)[1,3,2].forEach((h,i)=>checkPoint('pt',i,h*a,a))
       if(alt&&(k===2||k===3))check(all('[data-piece^=packet49-] circle').length===3*a,'3 groups')
      }
      if(id==='twinlines'){
       if(!alt){
        ;[2,6,8].forEach((h,i)=>checkPoint('pt',i,h))
        ;[8,a,2].forEach((h,i)=>checkPoint('tri',i,h))
        check(all('polygon').length===4,'legend')
       }else if(k>=2)check(all('[data-piece^=ball49-]').length===a+6,'both rows')
       if(k===4)check(txt.endsWith(a===6?'差は 0こ':(a>6?2:1)+'組が '+Math.abs(6-a)+'こ 多い'),'difference')
      }
      if(id==='startstep'){
       const count=Math.min(k,2)
       if(alt)for(let i=0;i<=count;i++)checkPoint('record',i,a+b*i,1)
       else check(all('[data-piece^=card49-]').length===a+b*count,key+' cards')
       if(k===4)check(txt.endsWith('＝ '+(a+2*b)+'（まい）'),'equation')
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
   if(process.env.LINE49_SHOTS)await p.screenshot({path:process.env.LINE49_SHOTS+'/exercise49-'+index+'.png'})
   const steps=['g4next-trace']
   const before=await p.innerHTML('#app')
   for(const step of steps)await p.tap('#'+step)
   assert.notEqual(await p.innerHTML('#app'),before)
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
