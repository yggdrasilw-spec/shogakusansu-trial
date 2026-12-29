const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(236,239)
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
 assert.equal(shows.length,3)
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
      const end=Math.max(0,...motion.map(a=>a.effect.getComputedTiming().endTime))
      for(let i=0;i<=24;i++){
       for(const a of motion){a.pause();a.currentTime=Math.min(i*end/24,a.effect.getComputedTiming().endTime)}
       const apples=[...svg.querySelectorAll('[data-piece^="apple59-"]')].map(e=>e.getBoundingClientRect())
       for(const [j,r] of apples.entries())for(const s of apples.slice(j+1))
        check(r.right<=s.left+1||s.right<=r.left+1||r.bottom<=s.top+1||s.bottom<=r.top+1,key+' moving apples overlap '+i)
       for(const el of svg.querySelectorAll('rect,circle,text,path,ellipse,line,polygon')){
        if(el.closest('defs'))continue
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const [a,b,c,d]=v,txt=svg.textContent
      const count=prefix=>svg.querySelectorAll('[data-piece^="'+prefix+'-"]').length

      if(id==='inout'){
       check(count('whole59')===a,'all objects stay visible')
       if(k===4)check(txt.endsWith(b+' ＋ '+(a-b)+' ＝ '+a),'parts total')
       if(k>0){
        const rect=svg.querySelector('[data-trace=ring59]')||svg.querySelectorAll('rect')[1]
        const r=rect.getBBox()
        check(r.width===64*b&&r.x===200-32*a+(c?64*(a-b):0),'boundary '+key)
       }
      }else if(id==='dishturn'){
       check(count('apple59')===a,'fruit changed')
       const pos=[...svg.querySelectorAll('[data-piece^="apple59-"]')].map(e=>e.transform.baseVal.getItem(0).matrix)
       const numbers=Array.from({length:b},(_,j)=>pos.filter(m=>m.f>90&&Math.floor((m.e-20)*b/360)===j).length)
       const counts=[...svg.querySelectorAll('text')].filter(e=>+e.getAttribute('y')===205)
       check(counts.length===b&&counts.every((e,i)=>e.textContent===numbers[i]+'こ'),'dish labels '+key)
       if(alt&&k<2)check(numbers[0]-numbers[b-1]===2,'unequal sides')
       if(!alt&&k===2)check(numbers.every(n=>n===1),'one round')
       if(k>=3)check(numbers.every(n=>n===a/b),'equal distribution')
      }else{
       const sets=k===0?0:k===1?1:Math.floor(a/b)
       check(svg.querySelectorAll('[data-trace^=pack59-]').length===sets,'groups')
       check(count('bead59')+(alt&&k<4?sets*b:0)===a,'packed + loose')
       if(k===4)check(txt.endsWith(Array(sets).fill(b).concat(a%b).join(' ＋ ')+' ＝ '+a),'total')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   for(const alt of [false,true]){
    hit('next');hit('next')
    for(const j of [2,1,0]){
     hit('compare'+j)
     check(document.querySelector('#filmCaption').textContent===lecture.sequence(g,j,alt)[2].caption,'matched moment')
     check(ctrl('compare'+j).getAttribute('aria-pressed')==='true','active example')
     check(document.querySelector('#filmPlay').getAttribute('aria-pressed')==='false','stopped playback')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(const step of ['next','next','compare2','compare1','compare0'])await p.tap('[data-movie="'+step+'"]')
  assert.equal(await p.innerText('#filmProgress'),'3 / 5')
  const area=await p.locator('#studyCompare').boundingBox()
  assert(area.y+area.height<=640,g.id+' compare below viewport '+JSON.stringify(area))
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
   if(process.env.SETS59_SHOTS)await p.screenshot({path:process.env.SETS59_SHOTS+'/exercise59-'+index+'.png'})
   if(g.id==='inout'){
    const client=await p.context().newCDPSession(p)
    await p.locator('#group-enclosure-pad').evaluate(el=>el.scrollIntoView({block:'center'}))
    for(let i=0;i<3;i++){
     const r=await p.locator('[data-enclose-object="'+i+'"]').boundingBox()
     for(let j=0;j<=20;j++)await client.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[{x:r.x+r.width/2+15*Math.cos(j*Math.PI/10),y:r.y+r.height/2+15*Math.sin(j*Math.PI/10)}]})
     await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }
    await p.tap('#group-check');await p.tap('#group-digit-4');await p.tap('#group-check')
    assert.equal(await p.innerText('#group-prompt'),'できたよ。')
   }else{
    const act=a=>p.tap('[data-action="'+a+'"]')
    if(g.id==='dishturn'){
     await p.locator('.foundation-operations summary').tap()
     for(const i of [1,0,1,0,1])await act('share-add-'+i)
     await p.fill('input[data-answer=each]','3')
    }else{
     await act('intro');await act('intro')
     for(let i=0;i<8;i++){await act('token-'+i);if(i%4===3)await act('bundle')}
     await p.fill('input[data-answer=groups]','2');await p.fill('input[data-answer=loose]','3')
    }
    await act('check');await p.waitForSelector('[data-action=next]')
    await p.reload();await p.waitForSelector('[data-action=next]')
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
