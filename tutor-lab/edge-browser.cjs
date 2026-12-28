const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(149,153)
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
      const txt=svg.textContent
      const [a,b,c]=v
      const pieces=key=>[...svg.querySelectorAll('[data-piece^="'+key+'"]')]
      const tr=el=>el.transform.baseVal.getItem(0).matrix
      if(id==='endrank'){
       const x=45+62*(a===1?0:5)
       check(tr(pieces('finger')[0]).e===x+a*62*Math.max(0,Math.min(b,k)-1),'rank')
       if(k===b+1)check(txt.includes(b+'ばんめ')&&txt.includes('ここだけ'),'one')
      }else if(id==='twoplaces'){
       for(const [i,e] of pieces('digit38').entries()){
        check(e.textContent===String(v[i])&&tr(e).e===(k>=3?178+44*i:111+178*i),'tens and ones')
       }
       if(k===4)check(txt.endsWith('＝ '+(a*10+b)),'value')
      }else if(id==='crosshundred'){
       const actual=a+Math.sign(b)*Math.min(Math.abs(b),Math.max(0,k-1))
       if(alt)check(tr(pieces('moving38')[0]).e===200+(actual-100)*78,'line')
       else check(svg.querySelectorAll('circle').length-pieces('dot38').filter(g=>tr(g).e>233||(tr(g).e===233&&tr(g).f>100)).length===actual,'dot count')
       check(txt.endsWith(String(actual)),'count')
      }else{
       const bands=pieces('strip38')
       check(tr(bands[0]).e===58&&tr(bands[1]).e===(k?58:130),'alignment')
       check(bands.every((g,i)=>g.querySelector('rect').width.baseVal.value===v[i]*42),'length')
       if(alt&&k===2)check(pieces('pair38').length===Math.min(a,b),'pair')
       if(k===4)check(txt.endsWith(Math.max(a,b)+' − '+Math.min(a,b)+' ＝ '+Math.abs(a-b)),'difference')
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
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   const hit=name=>p.tap('#'+route.split('/')[0]+'-'+name)
   if(g.id==='endrank'){
    await hit('intro');await hit('intro');await hit('begin')
    await hit('start-0');await hit('check')
    await hit('piece-1');await p.press('#ordinal-check','Enter');await p.waitForSelector('#ordinal-next')
   }else if(g.id==='twoplaces'){
    await p.tap('#np-model');await p.tap('#np-begin')
    await p.fill('#np-digit-0','4');await p.press('#np-digit-0','Enter')
    await p.fill('#np-digit-1','6');await p.press('#np-digit-1','Enter')
    await p.waitForSelector('#np-next')
   }else if(g.id==='crosshundred'){
    await p.locator('.choice-row button').filter({hasText:/^\s*100\s*$/}).tap()
    await p.press('#check','Enter');await p.waitForSelector('#next')
   }else{
    for(let i=0;i<3;i++)await hit('model')
    await hit('begin')
    for(const n of [5,3]){
     for(let i=0;i<n;i++)await hit('add')
     await hit('check')
     if(n===5)await p.reload()
    }
    await hit('choice-a');await p.press('#length-check','Enter')
    await p.waitForSelector('#length-next')
   }
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  }
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
