const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(221,226)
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
      if(id==='firstgroup'){
       const q=d===1?a+b*c:(d===2?a-b:a+b)*c
       if(k===4)check(txt.endsWith(q+'こ'),'order')
       if(!alt&&k===4)check(count('box55')===c&&svg.querySelectorAll('circle').length===q,'counters')
      }else if(id==='cutcolumns'){
       check(count('col55')===b+c&&svg.querySelectorAll('circle').length===a*(b+c),'columns')
       if(k===4)check(txt.endsWith(alt?a+'×'+(b+c):a*(b+c)+'こ'),'sum of products')
      }else if(id==='signbags'){
       if(k>0)check(count('bag55')===c+1,'bag count')
       if(k===4)check(txt.endsWith(a*c+b+'まい'),'same substitution')
      }else if(id==='unitbag'){
       check(svg.querySelectorAll('circle').length===a*b,'beads')
       if(k===4)check(txt.endsWith(a+' × '+b+' ＝ '+a*b+'こ'),'unit roles')
      }else if(id==='allrows'){
       if(k>=3)check(txt.includes(a+'×'+b+'＝'+a*b)&&txt.includes(a+'×'+c+'＝'+a*c),'rule')
       if(!alt&&k>=2)check(count('row55')===b+c,'number of rows')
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
   if(process.env.FORMULA55_SHOTS)await p.screenshot({path:process.env.FORMULA55_SHOTS+'/exercise55-'+index+'.png'})
   if(g.id==='unitbag'){
    for(const number of ['3','4']){
     assert.equal((await p.innerText('#g5-pc-op-0')).trim(),number)
     await p.tap('#g5-pc-op-0')
    }
    const choice=p.getByRole('button',{name:'3 × 4',exact:true})
    if(await choice.isVisible())await choice.tap()
    if(await p.locator('#g5-check').isVisible())await p.tap('#g5-check')
    await p.waitForSelector('#g5-next')
   }else{
    for(let n=0;n<9&&await p.locator('#g4next-trace').isVisible();n++)await p.tap('#g4next-trace')
    await p.tap('#g4next-next')
    const steps={
     firstgroup:['o0',6,18],cutcolumns:['r5',15,9,24],signbags:['r3','o2',20],allrows:['r3','o2','o1',12]
    }[g.id]
    for(const v of steps){
     if(typeof v==='number')await p.fill('#g4next-value',String(v))
     else if(v[0]==='o')await p.tap('#g4next-option-'+v[1])
     else if(await p.locator('select#g4next-range').count())await p.selectOption('#g4next-range',v[1])
     else{
      await p.press('#g4next-range','Home')
      for(let j=0;j<Number(v[1])-Number(await p.getAttribute('#g4next-range','min'));j++)await p.press('#g4next-range','ArrowRight')
     }
     await p.tap('#g4next-check')
    }
    await p.waitForSelector('#g4next-next')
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
