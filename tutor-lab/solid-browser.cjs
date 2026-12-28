const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(101,105)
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
        if(el.tagName==='circle'){
         const c=el.getScreenCTM(),x=el.cx.baseVal.value,y=el.cy.baseVal.value
         const p=new DOMPoint(x,y).matrixTransform(c),radius=el.r.baseVal.value*Math.hypot(c.a,c.b)
         check(p.x-radius>=bounds.left-1&&p.x+radius<=bounds.right+1&&p.y-radius>=bounds.top-1&&p.y+radius<=bounds.bottom+1,key+' circle')
         continue
        }
        const r=el.getBoundingClientRect()
        check(r.left>=bounds.left-1&&r.right<=bounds.right+1&&r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1,key+' outside '+el.outerHTML)
       }

       if(id==='wrapwalls'&&alt&&k===1){
        const walls=Array.from(svg.querySelectorAll('[data-wall]')).sort((a,b)=>a.dataset.wall-b.dataset.wall)
        check(walls.length===v[0]&&motion.length>=v[0],'opening strip')
        const pt=(r,side,h)=>new DOMPoint(r.x.baseVal.value+44*side,68+55*h).matrixTransform(r.getCTM())
        walls.forEach((panel,i)=>{
         for(const h of [0,1]){
          const a=pt(panel,0,h),b=pt(walls[(i+v[0]-1)%v[0]],1,h)
          if(i||!t)check(Math.hypot(a.x-b.x,a.y-b.y)<.03,'shared crease '+key+' '+t)
          if(t===10)check(Math.abs(pt(panel,1,h).x-a.x-44*svg.getCTM().a)<.03,'panel width')
         }
        })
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



      if(id==='strawbox'){
       const bars=[...svg.querySelectorAll('[data-piece^=rod] path')]
       check(bars.length===12,'12 rods')
       bars.forEach((p,i)=>check(Math.abs(p.getTotalLength()-v[i>>2])<.01,'straw length'))
       if(!alt&&k===4)check(txt.includes(v.filter(x=>x===a).length*4+'本'),'matching lengths')
       if(k===3)check(txt.includes('12本'),'sum')
      }
      if(id==='edgegap'&&k===3){
       const edge=svg.querySelector('[data-trace=edge]')
       const ends=[0,edge.getTotalLength()].map(s=>155-edge.getPointAtLength(s).y)
       check(ends.join(',')===['100,100','100,0','0,0'][a],'end heights')
       check(txt.includes(['平行','垂直','面の 上'][a]),'relation')
      }
      if(id==='twocaps'){
       if(k===seq.length-1)check(txt.includes(({0:'円',3:'三角',5:'五角'})[a]+'柱'),'name')
       if(!alt&&k>=2)check(get('slice0').innerHTML.replace(/#[a-f0-9]+/gi,'')===get('slice1').innerHTML.replace(/#[a-f0-9]+/gi,''),'matching bases')
      }
      if(id==='wrapwalls'&&k===seq.length-1){
       check(svg.querySelectorAll('[data-wall]').length===a,'side count')
       for(const [name,y] of [['top',68],['lower',123]]){
        const pts=[...get(name).querySelector('polygon').points]
        check(pts.length===a,'cap')
        pts.forEach((p,i)=>check(Math.abs(Math.hypot(p.x-pts[(i+1)%a].x,p.y-pts[(i+1)%a].y)-44)<.01,'match wall'))
        const tr=get(name).transform.baseVal.consolidate().matrix
        check(pts.filter(p=>Math.abs(p.matrixTransform(tr).y-y)<.02).length===2,'hinge')
       }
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



  if(g.id==='strawbox'||g.id==='edgegap'){
   await p.locator('#g4next-rotate').tap()
   await p.locator('#g4next-trace').press('Enter')
   await p.waitForFunction(()=>!document.querySelector('#g4next-trace:enabled'))
  }else if(g.id==='twocaps'){
   await p.locator('#g5-hint').tap()
   await p.locator('#g5-check-choice-0').press('Enter')
  }else{
   await p.locator('#g5-solid-edge-top-0').tap()
   await p.locator('#g5-solid-edge-bottom-0').press('Enter')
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
