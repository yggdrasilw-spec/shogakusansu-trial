const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(165,169)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(30000)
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
      if(k===2&&!alt&&id==='landunit')check(motion.length>=9,'stagger rows')
      if(k===2&&!alt&&id==='innerbox')check(motion.length>=2,'show back rows')
      const txt=svg.textContent
      const [a,b,c]=v
      const pieces=key=>[...svg.querySelectorAll('[data-piece^="'+key+'"]')]
      if(id==='prefix'){
       if(!alt&&k<3&&b==='kg')check(pieces('load42-').length===[1,5,10][k],'mass groups')
       if(alt)check(pieces('tag42-').length===a&&pieces('change42-').length===Math.min(a,k),'matching cards')
       if(k===4)check(txt.endsWith(a+b+' ＝ '+a*1000+c),'prefix')
      }else if(id==='landunit'){
       const land=pieces('land42-')
       if(k>=2)check(land.every(el=>el.querySelectorAll('rect').length===101),'100 squares')
       if(k===4)check(land.length===b&&txt.endsWith(b+(a===1?'a':'ha')+' ＝ '+b*100+(a===1?'m²':'a')),'area')
      }else if(id==='innerbox'){
       if(k>0&&!alt)check(pieces('cube').length===a*(k>1?b:1)*(k>=3?c:1),'water cubes')
       if(k===4)check(txt.endsWith(a*b*c+'cm³ ＝ '+a*b*c+'mL'),'volume')
      }else{
       const lo=(a-2)*(b-2)*c*c,hi=a*b*c*c
       if(k===4){
        check(txt.endsWith(lo+'cm² より 大きく '+hi+'cm² より 小さい'),'bounds')
        const [shape,inside,outer]=svg.querySelectorAll('rect')
        for(const r of [inside,shape])check(+r.getAttribute('width')<+outer.getAttribute('width'),'outer')
        check(+inside.getAttribute('width')===32*(a-2)&&+inside.getAttribute('height')===32*(b-2),'inner')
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
   if(g.id==='prefix'){
    const action=k=>p.tap('[data-action="'+k+'"]')
    for(let i=0;i<3;i++){
     await action('midmetric-'+i+'-0')
     await p.fill('[data-answer="amount'+i+'"]',String(1000*(i+2)))
    }
    await action('midanswer-kilo-0');await action('midanswer-milli-1')
    await p.getByRole('button',{name:'たしかめる',exact:true}).tap()
    await p.getByRole('button',{name:/次の|つぎ/}).first().waitFor()
   }else if(g.id==='landunit'){
    await p.fill('#g4-value','200');await tap('g4-check')
    await p.waitForSelector('#g4-next')
   }else if(g.id==='innerbox'){
    await tap('g5-check-choice-0');await p.fill('#g5-value','1080');await p.press('#g5-value','Enter')
    await p.waitForSelector('#g5-next')
   }else{
    for(const q of ['4','48','120']){
     await p.fill('#g6-value',q);await tap('g6-check')
    }
    await p.waitForSelector('#g6-next')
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
