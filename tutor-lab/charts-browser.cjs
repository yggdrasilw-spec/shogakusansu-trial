const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(125,129)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(8000)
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
       for(const el of svg.querySelectorAll('rect,circle,text,path')){
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const txt=svg.textContent
      if(id==='tickgap'){
       if(alt)check(svg.querySelectorAll('circle').length===v[0],'each person once')
       if(k===3)check(txt.includes(v[0]+' ÷ '+v[1]+' ＝ '+v[0]/v[1]+'人'),'scale')
      }
      if(id==='barcap'&&k===3){
       const bars=[...svg.querySelectorAll('rect')].filter(a=>a.getAttribute('x')==='295')
       check(v[1]===0?!bars.length:bars.length===1&&+bars[0].getAttribute('height')===32*v[1]/v[0]&&+bars[0].getAttribute('y')===161-32*v[1]/v[0],'bar height')
      }
      if(id==='dotstack'){
       const dots=[...svg.querySelectorAll('[data-piece^=reader]')]
       check(dots.length===5,'one person one dot')
       if(k>=2)check(dots.every((a,i)=>a.transform.baseVal.getItem(0).matrix.e===42+63*(v[i]-1)),'stack position')
       if(k===3)check(txt.includes('3冊の 人は '+v.filter(i=>i===3).length+'人'),'reading')
      }
      if(id==='dotspan'){
       if(!alt||k<2)check(svg.querySelectorAll('circle').length===10,'same size')
       const r=Math.max(...v)-Math.min(...v)
       if(k>=2&&alt)check([...svg.querySelectorAll('[data-piece^=range] rect')].map(a=>a.getAttribute('width')).join(',')===[4*43,r*43].join(','),'span')
       if(k===3)check(txt.includes(r===4?'範囲は 同じ':r>4?'Ｂの 方が 広い':'Ｂの 方が せまい'),'compare')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  const act=id=>p.locator('#g6-'+id).tap()
  {
   const route=g.route
   const last=await p.locator('#filmCaption').innerText()
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   if(g.id==='tickgap'){
    for(const val of ['2','14']){
     await p.tap('#ns-bar-guide-2')
     await p.fill('#ns-value',val);await p.press('#ns-value','Enter')
    }
    await p.waitForSelector('#ns-next')
   }else if(g.id==='barcap'){
    await p.tap('#ns-option-6')
    await p.reload()
    assert.equal(await p.locator('#ns-option-6').getAttribute('aria-pressed'),'true')
    await p.tap('#ns-choice-check');await p.waitForSelector('#ns-next')
   }else{
    if(!await p.locator('#g6-next').isVisible()){
     await p.fill('#g6-value','3');await act('check')
    }
    await p.waitForSelector('#g6-next')
    if(g.id==='dotspan'){
     await act('next');await act('plus');await act('check');await act('pick-other');await act('check')
     await p.waitForSelector('#g6-next')
    }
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
