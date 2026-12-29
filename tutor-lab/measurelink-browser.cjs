const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(161,165)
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
       if(id==='watertrade'&&!alt){
        const cups=[...svg.querySelectorAll('[data-piece^="cup41-"]')].map(e=>e.getBoundingClientRect())
        for(const [j,u] of cups.entries())for(const v of cups.slice(j+1))
         check(Math.abs(u.left-v.left)>=u.width-1||Math.abs(u.top-v.top)>=u.height-1,'overlap')
       }
       for(const el of svg.querySelectorAll('rect,circle,text,path,image')){
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')
      const txt=svg.textContent
      const [a,b,c]=v
      const pieces=key=>[...svg.querySelectorAll('[data-piece^="'+key+'"]')]
      const tr=el=>el.transform.baseVal.getItem(0).matrix
      if(id==='metreeye'){
       const m=Math.round(a/100)
       if(!alt)check(pieces('metre41-').length===(k<2?1:m),'closest')
       else check(Math.abs(tr(pieces('edge41')[0]).e-(35+a*1.1))<.01,'projection')
       if(k===4)check(txt.endsWith('やく '+m+'m'),'estimate')
      }else if(id==='sameedge'){
       if(!alt){
        const rule=pieces('scale')[0]
        check(rule.querySelectorAll('path').length===a*((k||c<0)?10:1)+1,'ticks')
        check(rule.querySelector('rect').width.baseVal.value===350,'fixed width')
       }
       const big=a+(b===10?'cm':'m'),sm=a*b+(b===10?'mm':'cm')
       if(k===4)check(txt.endsWith(c>0?big+' ＝ '+sm:sm+' ＝ '+big),'conversion')
      }else if(id==='roadkm'){
       const n=Math.floor(a/1000),r=a%1000
       if(alt)check(pieces('km41-').length===n&&pieces('loose41').length===Number(r>0),'decompose')
       else check(tr(pieces('traveller41')[0]).e===27+.16*[0,1000,a-r,a,a][k],'distance')
       if(k===4)check(txt.endsWith(a+'m ＝ '+n+'km'+(r?' '+r+'m':'')),'km')
      }else{
       const total=a+b,packed=b<0?k===0:k>=3
       if(!alt){
        const filled=[...svg.querySelectorAll('rect[fill="#69c9f0"]')]
        const sum=filled.reduce((s,t)=>s+t.width.baseVal.value*t.height.baseVal.value,0)
        check(sum===600*(b<0&&k<4?a:total),'conservation')
        check(pieces('cup41-').length===(sum/600-(packed?10:0)),'cups')
        if(b<0&&!k)check(txt.includes('1L と 3dL'),'initial amount')
       }
       if(k===4)check(txt.endsWith('＝ '+(total===10?'1L':total===13?'1L 3dL':'8dL')),'capacity')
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
   const tap=s=>p.tap('#'+s)
   if(g.id==='metreeye'||g.id==='watertrade'){
    const pref=g.id==='metreeye'?'long':'water'
    for(let j=0;j<6;j++){
     const el=p.locator('#'+pref+'-demo,#'+pref+'-begin,#'+pref+'-start')
     if(!await el.count())break
     await el.first().tap()
    }
    if(pref==='long'){
     await tap('long-choice-1');await tap('long-compare');await tap('long-check')
    }else{
     for(const i of [0,0,1,1,1,1,1,1])await tap('water-move-'+i)
     await tap('water-exchange');await tap('water-check')
     await p.fill('#water-value-0','4');await p.fill('#water-value-1','3');await tap('water-check')
    }
    await p.waitForSelector('#'+pref+'-next')
   }else if(g.id==='roadkm'){
    await tap('ml-trade');await p.fill('#ml-value','1000');await p.press('#ml-value','Enter')
    await p.waitForSelector('#ml-next')
   }else{
    for(let i=0;i<6;i++)await tap('g4next-trace')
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
  console.log('PASS',g.id,count,'frames + operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
