const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(216,221)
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
       for(const el of svg.querySelectorAll('rect,circle,text,path,image,polygon')){
        if(el.closest('defs'))continue // pattern geometry is local to the painted seat box
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const [a,b,c,d]=v,txt=svg.textContent
      const count=prefix=>svg.querySelectorAll('[data-piece^="'+prefix+'-"]').length
      if(id==='sortmarks'){
       check(count('card54')===5,'one per card')
       if(k===4)check(txt.endsWith([...a].filter(t=>+t===b).length+'枚'),'category total')
      }else if(id==='meetcell'){
       const hit=[...a].filter(t=>Math.floor(+t/2)===b&&+t%2===c).length
       if(k===4)check(txt.endsWith(hit+'枚'),'two conditions')
       if(k===2&&alt)check(count('tile54')===hit,'both filters')
      }else if(id==='levelmean'){
       const sum=a+b+c
       if(!alt||k===4)check(count('unit54')===sum,'quantity changed')
       if(!alt&&k===3){
        for(const x of [80,200,320])check(svg.querySelectorAll('[data-piece^="unit54-"][transform^="translate('+x+' "]').length===sum/3,'not level')
       }
       if(k===4)check(txt.endsWith(sum/3+'こ'),'mean')
      }else if(id==='whichstat'){
       if(k===4)check(txt.endsWith([4,3,2][a]+'冊'),'representative')
       if(!alt&&!a&&k>=2)check(count('copy54')===20,'total books')
      }else if(id==='onlyseen'){
       check(count('read54')===4,'sample')
       if(k>=3)check(txt.includes('記録なし'),'missing record')
       if(k===4)check(txt.endsWith([a,b,c,d].filter(v=>v>=5).length+'人'),'threshold')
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
   if(process.env.RECORD54_SHOTS)await p.screenshot({path:process.env.RECORD54_SHOTS+'/exercise54-'+index+'.png'})
   if(g.id==='sortmarks'){
    for(const n of [1,0,2,0,1,0,2])await p.tap('#ns-mark-'+n)
    await p.tap('#ns-model-check');await p.fill('#ns-value','3');await p.press('#ns-value','Enter');await p.waitForSelector('#ns-next')
   }else if(g.id==='meetcell'){
    for(let n=0;n<8&&await p.locator('#g4next-trace').isVisible();n++)await p.tap('#g4next-trace')
    await p.tap('#g4next-next')
    for(const n of [0,1]){await p.tap('#g4next-option-'+n);await p.tap('#g4next-check')}
    assert.equal(await p.locator('.g4line-tokens .active-slot').count(),1)
    await p.fill('#g4next-value','1');await p.tap('#g4next-check');await p.waitForSelector('#g4next-next')
   }else{
    if(g.id==='levelmean'){
     for(let i=0;i<3;i++){await p.tap('#g6-stats-pile-2');await p.tap('#g6-stats-pile-0')}
     await p.tap('#g6-check');await p.fill('#g6-value','5')
    }else if(g.id==='whichstat'){
     await p.fill('#g6-value','5')
    }else await p.tap('#g6-pick-0')
    await p.tap('#g6-check');await p.waitForSelector('#g6-next')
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
  console.log('PASS',g.id,g.route,count,'frames + practice + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
