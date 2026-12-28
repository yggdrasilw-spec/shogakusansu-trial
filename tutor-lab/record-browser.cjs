const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(129,133)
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
      if(id==='fruitrow'){
       const num=v.filter(t=>!t).length,items=svg.querySelectorAll('[data-piece^=item]')
       if(!alt)check(items.length===5,'fruit conserved')
       if(k>=2)check([...items].filter(a=>a.transform.baseVal.getItem(0).matrix.f===(alt?134:107)).length===num,'apple row')
       if(k===3)check(txt.includes('りんごは '+num+'こ'),'fruit count')
      }
      if(id==='namegrid'){
       for(let c=0;c<2;c++){
        const cells=[...svg.querySelectorAll('[data-piece^=token'+c+']')]
        check(cells.length===(alt||k>c?(c?2:v[1]):0),'filled cells')
        check(cells.every((el,i)=>{let tr=el.transform.baseVal.getItem(0).matrix;return tr.e===225+93*(v[0]?1-c:c)&&tr.f===126-34*i}),'column identity')
       }
      }
      if(id==='bargap'){
       if(alt)check(svg.querySelectorAll('[data-piece^=book]').length===v[0]+4,'books')
       if(k===2)check(txt.endsWith('＝ '+Math.abs(v[0]-4)+'冊'),'difference')
       if(k===3)check(txt.endsWith('＝ '+(4+v[0])+'冊'),'total')
      }
      if(id==='dayrise'){
       if(alt)check(svg.querySelectorAll('[data-piece^=parcel]').length===v[0]+4,'boxes')
       else check([...svg.querySelectorAll('circle[cy]')].every((el,i)=>+el.getAttribute('cy')===154-16*[4,v[0],8][i]),'day values')
       if(k===3)check(txt.endsWith('＝ '+Math.abs(v[0]-4)+'こ')&&f.caption.includes(v[0]>4?'ふえた':v[0]<4?'へった':'まま'),'change')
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
   if(g.id==='fruitrow'){
    for(const [i,c] of [...'1010010'].entries()){
     await p.tap('#sort-card-'+i);await p.tap('#sort-lane-'+c)
    }
    await p.press('#sort-check','Enter')
    await p.fill('#sort-count-0','4');await p.fill('#sort-count-1','3')
    await p.tap('#sort-check');await p.waitForSelector('#sort-next')
   }else if(g.id==='namegrid'){
    for(let i=0;i<5&&await p.locator('#graph-intro-next').isVisible();i++)await p.tap('#graph-intro-next')
    for(const c of [0,2])for(let i=0;i<(c===0?6:3);i++)await p.tap('#graph-cell-'+c+'-'+i)
    await p.reload()
    await p.tap('#graph-check');await p.waitForSelector('#graph-next')
   }else if(g.id==='bargap'){
    await p.fill('#ns-value','6');await p.press('#ns-value','Enter');await p.waitForSelector('#ns-next')
   }else{
    await p.tap('#g4next-trace');await p.press('#g4next-trace','Enter')
    await p.tap('#g4next-trace');await p.tap('#g4next-next')
    const interval=p.locator('#g4next-visual [data-g4-interval="1"]')
    await interval.tap()
    await p.reload()
    assert.equal(await interval.getAttribute('aria-pressed'),'true')
    await p.tap('#g4next-check');await p.waitForSelector('#g4next-option-1')
    await p.tap('#g4next-option-1');await p.tap('#g4next-check')
    await p.fill('#g4next-value','2');await p.press('#g4next-value','Enter');await p.waitForSelector('#g4next-next')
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
