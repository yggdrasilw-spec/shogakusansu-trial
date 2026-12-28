const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(89,93)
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

      if(id==='slideguide'){
       if(!alt&&k===2)check(get('blueRule').transform.baseVal[0].matrix.f===31,key+' slide')
       if(alt&&k===2)check(get('right').transform.baseVal[0].matrix.e===100,key+' width')
       if(k===seq.length-1)check(seq[k].caption.includes('では')===Boolean(b),'parallel')
      }
      if(id==='sidepairs'&&k===seq.length-1){
       // Cross products of directed opposite sides, from measured vertices.
       const P=svg.querySelector('polygon').points
       const delta=(i,j)=>[P[i].x-P[j].x,P[i].y-P[j].y]
       const same=([x,y],[u,v])=>x*v===u*y
       const n=Number(same(delta(0,1),delta(2,3)))+Number(same(delta(1,2),delta(3,0)))
       check(txt===n+'組'&&[1,2,0][j]===n,'pair count')
      }
      if(id==='tilehalf'&&k>=3){
       const points=el=>Array.from(el.points,p=>p.matrixTransform(svg.getCTM().inverse().multiply(el.getCTM())))
       const ps=[...svg.querySelectorAll('polygon')].map(points)
       const areas=ps.map(([a,b,c])=>Math.abs((a.x-c.x)*(b.y-c.y)-(a.y-c.y)*(b.x-c.x))/2/361)
       check(Math.abs(areas.reduce((x,y)=>x+y)-a*b)<.001,'double area '+key)
       const xs=ps.flat().map(p=>p.x)
       check(Math.abs(Math.max(...xs)-Math.min(...xs)-(alt?a:a+c)*19)<.01,'width')
       check(areas.length===(alt?4:2),'cut count')
       if(k===5)check(txt.includes('＝ '+a*b/2+' cm²'),'area')
      }
      if(id==='buildbox'){
       const cubes=svg.querySelectorAll('[data-piece^=cube]')
       const expected=alt?[1,c,a*c,2*a*c,3*a*c]:[1,a,a*b,2*a*b,3*a*b]
       check(cubes.length===(k===seq.length-1?a*b*c:expected[k]),'layer count '+key)
       if(k===seq.length-1)check(txt.includes('＝ '+a*b*c+' cm³'),'volume')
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

  if(g.id==='slideguide'){
   await p.locator('#g4-option-0').tap()
   await p.locator('#g4-option-0[aria-pressed=true]').waitFor()
  }else if(g.id==='sidepairs'){
   await p.locator('#g4-tool').press('Enter')
   await p.locator('#g4-tool[aria-pressed=true]').waitFor()
  }else if(g.id==='tilehalf'){
   await p.locator('[data-geometry=double]').tap()
   await p.getByText('2枚目を はずす',{exact:true}).waitFor()
  }else{
   await p.locator('[data-geometry=layer-add]').press('Enter')
   await p.getByText(/重ねた 段 2段/).first().waitFor()
   await p.locator('[data-geometry=layer-back]').tap()
   await p.getByText(/重ねた 段 1段/).first().waitFor()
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
