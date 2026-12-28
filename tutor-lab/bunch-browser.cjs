const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(153,157)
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
      if(id==='roweq'){
       check(pieces('unit39-').length===a*b,'units')
       if(k===4)check(txt.endsWith(a+'×'+b+'＝ '+a*b),'expression order')
      }else if(id==='addrow'){
       if(!alt)check(pieces('row39-').filter(g=>tr(g).e===112).length===b+Number(k>=2),'joined rows')
       else check(tr(pieces('hop39')[0]).e===(k>=2?368:32+b*336/(b+1)),'jump')
       if(alt&&k===2){
        const hop=pieces('hop39')[0],anim=motion.find(a=>a.effect.target===hop)
        check(!!anim,'motion')
        anim.currentTime=anim.effect.getComputedTiming().endTime/2
        check(new DOMMatrixReadOnly(getComputedStyle(hop).transform).f<100,'arc')
       }
       if(k===3)check(txt.endsWith(a+' × '+(b+1)+' ＝ '+a*(b+1)),'new product')
      }else if(id==='emptyplate'){
       const objects=pieces('give39-')
       check(objects.length===a&&b>0,'dividend')
       if(k===seq.length-1){
        for(let j=0;j<b;j++)check(objects.filter(o=>Math.abs(tr(o).e-200-(j-(b-1)/2)*124)<56&&tr(o).f===133).length===a/b,'equal')
        check(txt.endsWith(a+' ÷ '+b+' ＝ '+a/b),'quotient')
       }
      }else{
       const pack=pieces('pack39-')
       check(pack.length===a,'quantity')
       const rest=a%b,full=Math.floor(a/b)
       check(pack.filter(o=>tr(o).f===116).length===(k===0?0:k>=3&&c?a:a-rest),'packed')
       if(k===4)check(txt.endsWith((full+Number(!!c&&rest>0))+'はこ'),'boxes')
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
   if(g.id==='roweq'||g.id==='addrow'){
    await p.tap(g.id==='roweq'?'#mul-row-0':'#mul-change')
    await p.tap('#mul-check')
    for(const [i,val] of (g.id==='roweq'?['4','3','12']:['4']).entries())await p.fill('#mul-value-'+i,val)
    await p.press('#mul-check','Enter')
    await p.waitForSelector('#mul-next')
   }else if(g.id==='emptyplate'){
    await p.fill('#dv-value','0');await p.press('#dv-value','Enter')
    await p.waitForSelector('#dv-next')
   }else{
    for(const n of ['5','3','5']){
     await p.fill('#rl-value',n);await p.press('#rl-value','Enter')
    }
    await p.waitForSelector('#rl-next')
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
