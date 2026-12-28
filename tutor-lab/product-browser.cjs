const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(133,137)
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
      const [a,b,cut]=v
      if(id==='readtray'){
       const m=k===0?0:k===1?1:b
       check(svg.querySelectorAll('circle').length===(m||1)*a,'tray size')
       check(svg.querySelectorAll('[data-piece]').length===m,'group count')
       if(k===3)check(txt.endsWith(a+' × '+b+' ＝ '+a*b),'total')
      }
      if(id==='turntray'){
       check(svg.querySelectorAll('circle').length===a*b,'array conservation')
       check(+svg.querySelector('[data-turn]').dataset.turn===(alt&&k>=2?90:0),'board turn')
       if(k===3)check(txt.endsWith(a+' × '+b+' ＝ '+b+' × '+a+' ＝ '+a*b),'commutation')
      }
      if(id==='cuttray'){
       check(svg.querySelectorAll('[data-piece^=piece]').length===a*b,'no lost pieces')
       if(k===2||k===3){
        const n=k===2?cut:a-cut
        check(txt.includes(n+' × '+b+' ＝ '+n*b),'partial product')
        if(alt){
         const mask=svg.querySelector('[data-piece=cover] rect').getBoundingClientRect()
         const hidden=[...svg.querySelectorAll('circle')].filter(el=>{
          const r=el.getBoundingClientRect()
          return r.left>=mask.left&&r.right<=mask.right&&r.top>=mask.top&&r.bottom<=mask.bottom
         })
         check(hidden.length===(a-n)*b,'masked count')
        }
       }
       if(k===4)check(txt.endsWith(cut*b+' ＋ '+(a-cut)*b+' ＝ '+a*b),'distributed sum')
      }
      if(id==='tenpacks'){
       const packs=svg.querySelectorAll('[data-piece^=pack]')
       check(packs.length===a*(k===0?1:b),'ten packs')
       check([...packs].every(el=>alt?el.textContent==='10':el.querySelectorAll('path').length===9),'ten units each')
       if(alt&&k>=2){
        const [title,formula]=[...svg.children].filter(el=>el.tagName==='text')
        for(const pack of packs){
         const r=pack.getBoundingClientRect()
         check(r.top>title.getBoundingClientRect().bottom&&r.bottom<formula.getBoundingClientRect().top,'clearance')
        }
       }
       if(k===3)check(txt.endsWith(a*10+' × '+b+' ＝ '+a*b*10),'units')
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
   const tap=name=>p.tap('#mul-'+name)
   if(g.id==='readtray'){
    for(let i=0;i<5;i++)await tap('size-more')
    for(let i=0;i<3;i++)await tap('count-more')
   }else if(g.id==='cuttray'){
    await tap('split-5');await p.reload()
   }else await tap('change')
   await p.press('#mul-check','Enter')
   for(const [i,n] of ({readtray:[15],turntray:[3,7,21],cuttray:[15,12,27],tenpacks:[12,120]})[g.id].entries())await p.fill('#mul-value-'+i,String(n))
   await tap('check')
   await p.waitForSelector('#mul-next')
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
