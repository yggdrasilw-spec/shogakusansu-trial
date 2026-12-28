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
  for(const id of ['interval','offset','needle','kilo']){
   await p.goto(root+'?check='+id+'#watch/'+id)
   await p.waitForSelector('#filmCaption')
   const data=await p.evaluate(id=>{
    const el=a=>document.querySelector('[data-movie="'+a+'"]'),hit=a=>el(a).click()
    if(el('voice').getAttribute('aria-pressed')==='true')hit('voice')
    const g=lecture.shows.find(s=>s.id===id)
    let total=0,moving=0
    const board=()=>document.getElementById('filmBoard')
    function sample(where,f,j){
     const check=(ok,msg)=>{if(!ok)throw Error(where+' '+msg)}
     check(document.querySelector('#filmCaption').textContent===f.caption,'caption')
     const svg=board(),list=svg.getAnimations({subtree:true})
     total++
     if(list.length)moving++
     const texts=[...svg.querySelectorAll('text')].map(t=>t.getBoundingClientRect())
     for(const a of texts)for(const b of texts)if(a!==b)check(a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom,'overlapping labels')
     for(let k=0;k<=10;k++){
      for(const a of list){a.pause();a.currentTime=k*a.effect.getTiming().duration/10}
      const tape=svg.querySelector('[data-piece=tape]')
      if(tape){
       const m=new DOMMatrix(getComputedStyle(tape).transform)
       check(m.a===1&&m.d===1&&m.f===60&&m.e>=39.99&&m.e<=[120,200,120][j]+.01,'tape moved off scale')
      }
      const needle=svg.querySelector('[data-piece=pointer] g')
      if(needle){
       const t=needle.getCTM(),centre=new DOMPoint().matrixTransform(t),end=new DOMPoint(80,0).matrixTransform(t)
       const degrees=Math.atan2(end.y-centre.y,end.x-centre.x)*180/Math.PI
       check(Math.abs(degrees-[-90,-90,-30][j])<.01,'needle drift')
      }
      const mass=[...svg.querySelectorAll('[data-piece^=mass]')]
      if(mass.length){
       check(mass.length===[10,13,23][j],'mass changed')
       const centres=mass.map(el=>new DOMMatrix(getComputedStyle(el).transform))
       for(const a of centres)for(const b of centres)if(a!==b)check(Math.abs(a.e-b.e)>=19||Math.abs(a.f-b.f)>=30,'weights stacked')
      }
     }
    }
    for(const other of [false,true]){
     for(let j=0;j<3;j++){
      const seq=lecture.sequence(g,j,other),label=[id,other,j].join('/')+' '
      for(let i=1;i<seq.length;i++){hit('next');sample(label+'next '+i,seq[i],j)}
      for(let i=seq.length-2;i>=0;i--){hit('prev');sample(label+'prev '+i,seq[i],j)}
      hit('change')
     }
     hit('next');hit('variant')
     if(board().getAnimations({subtree:true}).length||document.querySelector('#filmCaption').textContent!==lecture.sequence(g,0,!other)[0].caption)throw Error(id+' stale variant')
    }
    return {total,moving}
   },id)
   assert(data.moving>0)
   console.log(id,data)
  }
 }finally{await b.close();srv.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
