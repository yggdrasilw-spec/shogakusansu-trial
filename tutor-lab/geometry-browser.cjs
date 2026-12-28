const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(85,89)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(15000)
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
     for(let k=0;k<seq.length;k++){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===seq[k].caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true})
      const bounds=svg.getBoundingClientRect()
      const nodes=[...svg.querySelectorAll('rect,path,text,circle,polygon')]
      for(let t=0;t<=10;t++){
       for(const a of motion){a.pause();a.currentTime=t*a.effect.getComputedTiming().endTime/10}
       for(const el of nodes){
        const r=el.getBoundingClientRect()
        check(r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1,key+' outside '+el.outerHTML)
       }
       for(const el of svg.querySelectorAll('[data-turn]')){
        const tr=getComputedStyle(el).transform
        const m=tr==='none'?new DOMMatrix():new DOMMatrix(tr)
        check(Math.abs(m.a*m.d-m.b*m.c-1)<.001,'deformed '+key)
       }
      }
      const [a,b,c]=v
      const get=name=>svg.querySelector('[data-piece="'+name+'"]')
      const txt=svg.textContent
      if(id==='sidestick'){
       for(const [i,len] of v.entries()){
        const stick=get('stick'+i)
        check(Math.abs(stick.firstChild.getTotalLength()-len*27)<.01,'length')
        if((alt&&k>0)||(!alt&&k===i+1))check(stick.transform.baseVal[0].matrix.e===78&&+stick.dataset.turn===0,'zero position')
       }
       if(k===seq.length-1)check(seq[k].caption.includes(['','正三角形','二等辺三角形','ちがう'][new Set(v).size]),'class')
      }
      if(id==='fanopen'&&k===seq.length-1){
       check(txt.includes(a===b?'＝':a>b?'＞':'＜'),'size')
       if(alt)check(-get('arm0').dataset.turn===a&&-get('arm1').dataset.turn===b,'angle')
       else check(get('fan0').getAttribute('transform')===get('fan1').getAttribute('transform'),'overlay')
      }
      if(id==='zeroray'&&k===seq.length-1){
       check(txt.includes(a+'°'),'reading')
       if(!alt){
        check(get('dial').getAttribute('transform')==='translate(200 178)','centre')
        const path=svg.querySelector('[data-trace]')
        check(Math.abs(path.getTotalLength()-146*Math.PI*a/180)<.1,'arc')
        check(Math.abs(path.getPointAtLength(0).x-(b?54:346))<.1,'starting side')
       }
      }
      if(id==='straightcorners'&&k===seq.length-1){
       const angles=[a,b,180-a-b]
       const pieces=angles.map((_,i)=>get('corner'+i))
       const origin=pieces.map(g=>g.getAttribute('transform').split(' rotate')[0])
       check(new Set(origin).size===1,'vertices')
       const ranges=angles.map((v,i)=>{
        const orientation=[-a,-180,b][i]+Number(pieces[i].dataset.turn)
        const start=alt?(orientation+360)%360:orientation
        return [start,start+v]
       }).sort((x,y)=>x[0]-y[0])
       check(ranges[0][0]===(alt?0:-180)&&ranges[2][1]===(alt?180:0)&&ranges[0][1]===ranges[1][0]&&ranges[1][1]===ranges[2][0],'straight angle')
       check(txt.includes('＝ '+angles[2]+'°'),'remainder')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  async function finish(){
   for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
   await p.waitForSelector('#follow')
  }
  await finish()
  await p.locator('#follow a[href*="lecture="]').tap()
  await p.waitForSelector('.lesson-panel')
  if(g.id==='sidestick'){
   for(const text of ['ア 6 cm','イ 4 cm','ウ 4 cm'])await p.getByText(text,{exact:true}).first().waitFor()
   await p.locator('#tri-mark-0').tap()
   await p.locator('.tri-bars i').first().waitFor()
   await p.locator('#tri-choice-iso').press('Enter')
  }else if(g.id==='fanopen'){
   await p.locator('#tri-overlap').tap()
   await p.locator('.tri-overlay').first().waitFor()
  }else if(g.id==='zeroray'){
   await p.locator('#g4next-trace').tap()
   await p.locator('#g4next-trace').waitFor()
  }else{
   await p.locator('#g5-value').fill('97')
   await p.locator('#g5-value').press('Enter')
   await p.waitForSelector('#g5-next')
  }
  await p.locator('a[href*="return=practice"]').tap()
  await p.waitForSelector('#follow')
  assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + first operation + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
