// Sample the real moving SVG in both directions before switching examples.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const srv=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,reducedMotion:'no-preference'})
  await p.route('https://**',r=>r.abort())
  const root='http://127.0.0.1:'+srv.address().port+'/shogakusansu-trial/tutor-lab/'
  for(const id of ['parity','multiple','divisor','greatest']){
   await p.goto(root+'?check='+id+'#watch/'+id)
   await p.waitForSelector('#filmCaption')
   const data=await p.evaluate(id=>{
    const el=a=>document.querySelector('[data-movie="'+a+'"]'),hit=a=>el(a).click()
    if(el('voice').getAttribute('aria-pressed')==='true')hit('voice')
    const g=lecture.shows.find(s=>s.id===id)
    let total=0,moving=0
    const board=()=>document.getElementById('filmBoard')
    function sample(where,f,j,other){
     const check=(ok,msg)=>{if(!ok)throw Error(where+' '+msg)}
     check(document.querySelector('#filmCaption').textContent===f.caption,'caption')
     const svg=board(),list=svg.getAnimations({subtree:true})
     total++
     if(list.length)moving++
     const texts=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect())
     for(const a of texts)for(const b of texts)if(a!==b)check(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,'overlapping labels')
     for(let k=0;k<=10;k++){
      for(const a of list){a.pause();a.currentTime=k*a.effect.getTiming().duration/10}
      const positions=prefix=>[...svg.querySelectorAll('[data-piece^="'+prefix+'"]')].map(e=>{
       const m=new DOMMatrix(getComputedStyle(e).transform)
       check(m.a===1&&m.d===1&&m.b===0&&m.c===0,'unit resized')
       return {x:m.e,y:m.f,id:e.dataset.piece}
      })
      for(const [name,r] of [['marble',14],['bead',9],['divBall',11]]){
       const objects=positions(name)
       for(const a of objects){
        check(a.x>=r&&a.x+r<=400&&a.y>=r&&a.y+r<=228,'clipped '+a.id)
        for(const t of objects)if(a!==t)check(Math.hypot(a.x-t.x,a.y-t.y)>=r*2+1,'overlap '+a.id)
       }
      }
      for(const t of positions('integerHop')){
       const step=id==='parity'?87:[87,87,116][j]
       const d=(t.x-26)/step,ratio=d-Math.floor(d)
       check(Math.abs(112-176*ratio*(1-ratio)-t.y)<.3,'jump missed arc')
      }
     }
    }
    for(const other of [false,true]){
     for(let j=0;j<3;j++){
      const seq=lecture.sequence(g,j,other),label=[id,other,j].join('/')+' '
      for(let i=1;i<seq.length;i++){hit('next');sample(label+'next '+i,seq[i],j,other)}
      for(let i=seq.length-2;i>=0;i--){hit('prev');sample(label+'prev '+i,seq[i],j,other)}
      hit('change')
     }
     hit('next');hit('variant')
     if(board().getAnimations({subtree:true}).length||document.querySelector('#filmCaption').textContent!==lecture.sequence(g,0,!other)[0].caption)throw Error(id+' stale variant')
    }
    return {total,moving}
   },id)
   assert(data.moving>0)
   await p.goto(root+'?from=checkup#watch/'+id+'/other')
   await p.waitForSelector('#filmCaption')
   await p.locator('#movie a[href="../checkup/"]').tap()
   await p.waitForSelector('#checkup')
   console.log(id,data)
  }
 }finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
