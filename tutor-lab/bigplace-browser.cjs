const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(190,195)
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

      const [a,b,c]=v,txt=svg.textContent
      const all=q=>[...svg.querySelectorAll(q)]
      const parts=prefix=>all('[data-piece^="'+prefix+'-"]')
      if(id==='manroom'&&k===4){
       const digits=all('text').filter(x=>/^[0-9]$/.test(x.textContent)).sort((x,y)=>x.getBoundingClientRect().x-y.getBoundingClientRect().x)
       check(digits.map(x=>x.textContent).join('')===String(30000+a)&&txt.endsWith(30000+a),'positions')
      }
      if(id==='okutrade'){
       const exchange=a>=10&&k>=(alt?2:3)
       check(parts('oku48').length+(exchange?10:0)===(alt&&!k?1:a),'bills')
       if(k===4)check(txt.endsWith(alt?'1万 × '+a*1000:['九千万','一億','一億二千万'][j]),'read value')
      }
      if(id==='chopack'&&k===4){
       check(parts(alt?'unpack48':'row48').length===a,'sets')
       if(!alt)check(all('text').filter(e=>e.textContent==='2500').length*2500+all('text').filter(e=>e.textContent==='1億').length===10000*a+b,'packs')
       check(txt.endsWith(alt?'1億が '+(a*10000+b)+'こ':a+'兆'+(b?'3億':'')),'trillions')
      }
      if(id.startsWith('beam')&&!alt){
       const visible=v.map((_,i)=>parts('bead48-'+i).reduce((n,e)=>n+Number(e.querySelector('[data-on48="1"]')?.dataset.weight48||0),0))
       const expected=id==='beamfive'?[k>=3?a:0,k>=2?b:k?3:0]:[k===4?a:0,...[b,c].map(n=>k>=3?n:k===2&&n?5:0)]
       check(visible.join()===expected.join(),'beads '+visible)
      }
      if(id==='beamdecimal'&&alt&&k>=1){
       const cells=all('rect[width="16"]')
       check(cells.length===100&&cells.filter(e=>e.getAttribute('fill')!=='white').length===(k>=3?10*b+c:k===2?(b?10:1):0),'hundredths')
      }
      if(id==='beamdecimal'&&k===4)check(txt.endsWith((a*100+b*10+c)/100),'decimal')
      if(id==='beamfive'&&alt&&k===4)check(parts('bundle48').length*10+all('circle').length===10*a+b,'dots')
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
   if(process.env.BIG48_SHOTS)await p.screenshot({path:process.env.BIG48_SHOTS+'/exercise48-'+index+'.png'})
   const steps=[['ns-option-1','ns-choice-check'],['ns-mark-next'],['g4next-trace'],['sb-bead-0-4'],['sb-bead-1-5']][index]
   const before=await p.innerHTML('#app')
   for(const step of steps)await p.tap('#'+step)
   assert.notEqual(await p.innerHTML('#app'),before)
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
