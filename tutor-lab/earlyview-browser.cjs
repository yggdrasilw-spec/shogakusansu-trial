const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(248,252)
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
      const end=Math.max(0,...motion.map(a=>a.effect.getComputedTiming().endTime))
      for(let i=0;i<=24;i++){
       for(const a of motion){a.pause();a.currentTime=Math.min(i*end/24,a.effect.getComputedTiming().endTime)}
       for(const el of svg.querySelectorAll('rect,circle,text,path,ellipse,line,polygon')){
        if(el.closest('defs'))continue
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const a=v[0],txt=svg.textContent
      const pieces=prefix=>[...svg.querySelectorAll('[data-piece^="'+prefix+'"]')].map(el=>el.transform.baseVal.getItem(0).matrix)
      if(id==='reachsix'){
       if(alt)check(pieces('pin63')[0].e===24+39*(k>=2?6:a),'destination')
       else check(pieces('bead63-').filter(m=>m.f===95).length===(k>=2?6:a),'quantity')
       if(k===4)check(txt.endsWith(a+(a>6?' − ':' ＋ ')+Math.abs(6-a)+' ＝ 6'),'same target')
      }else if(id==='picksum'){
       const n=a===2?3:5
       check(pieces('apple63-2-')[0].f===72,'excluded plate')
       if(k>=3)check(pieces('apple63-').filter(m=>m.f===161).length===n,'joined')
       if(k===4)check(txt.endsWith('3 ＋ '+(n-3)+' ＝ '+n),'sum')
      }else if(id==='whichleft'){
       if(alt&&k>=2)check(svg.querySelector('[data-piece=rest63] rect').width.baseVal.value===180,'three units')
       if(!alt)check(pieces('part63-').filter(m=>m.f===81).length===(a===0&&k?3:5),'positions')
       if(k===4)check(txt.endsWith('5 − 2 ＝ 3')&&f.caption.includes(['のこり','ちがい','たりない'][a]),'meaning')
      }else{
       const ns=alt?[6,2,4]:[4,2,6]
       for(let j=0;j<=Math.min(k,2);j++)check(pieces('time63-'+j+'-').length===ns[j],'timeline')
       if(k===4)check(txt.endsWith('□ は '+ns[a]),'hidden value')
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
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),Object.values(require('../docs/sansu-db-links.js').gradeOneGoals).find(v=>v.topic===g.topic).dbTopic)
   if(process.env.EARLY63_SHOTS)await p.screenshot({path:process.env.EARLY63_SHOTS+'/exercise63-'+index+'.png'})
   const act=name=>p.tap('[data-action="'+name+'"]')
   if(g.id==='picksum'){
    await p.tap('#combine-intro');await p.tap('#combine-intro');await p.tap('#combine-begin')
    await p.tap('#combine-group-0');await p.tap('#combine-group-1');await p.tap('#combine-check')
   }else{
    for(let l=0;l<({reachsix:4,whichleft:6,blanktime:3}[g.id]);l++)await act('intro')
    if(g.id==='reachsix')await act('numbermodel')
    await act(g.id==='reachsix'?'operation-0':'quantitypart-1');await act('check');await act('next')
    await p.reload();await p.waitForSelector('.lesson-panel')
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
