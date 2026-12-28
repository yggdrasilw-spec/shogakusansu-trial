// Exercise the actual Web Animations in Chrome in both directions.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({hasTouch:true,viewport:{width:390,height:844},reducedMotion:'no-preference'})
  await p.route('https://**',r=>r.abort())
  const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
  for(const [id,prefix] of Object.entries({pace:'block',patch:'patch',squareunit:'unit',rectangle:'square'})){
   await p.goto(base+'?test='+id+'#watch/'+id)
   await p.locator('#filmCaption').waitFor()
   const stats=await p.evaluate(({id,prefix})=>{
    const control=a=>document.querySelector('[data-movie="'+a+'"]')
    const act=a=>control(a).click()
    if(control('voice').getAttribute('aria-pressed')==='true')act('voice')
    const board=()=>document.querySelector('#filmBoard')
    let transitions=0,moving=0
    function check(where,expected){
     if(document.querySelector('#filmCaption').textContent!==expected.caption)throw Error(where+' caption')
     const animations=board().getAnimations({subtree:true})
     const nodes=[...board().querySelectorAll('[data-piece]')].filter(g=>g.dataset.piece.startsWith(prefix))
     if(!nodes.length)throw Error(where+' no pieces')
     transitions++
     if(animations.length)moving++
     for(let k=0;k<=10;k++){
      for(const a of animations){a.pause();a.currentTime=k*a.effect.getTiming().duration/10}
      const tiles=[]
      for(const el of nodes){
       const m=new DOMMatrix(getComputedStyle(el).transform),r=el.querySelector('rect')
       const x=m.e,y=m.f,w=+r.getAttribute('width'),h=+r.getAttribute('height')
       const trace=where+' '+k+' '+el.dataset.piece+' '+[x,y,w,h]
       if(!w||!h||x<-.05||x+w>400.05||y<-.05||y+h>228.05||m.a!==1||m.d!==1)throw Error(trace)
       for(const t of tiles)if(Math.min(x+w,t.x+t.w)-Math.max(x,t.x)>.05&&Math.min(y+h,t.y+t.h)-Math.max(y,t.y)>.05)throw Error(trace+' overlaps '+t.name)
       tiles.push({x,y,w,h,name:el.dataset.piece})
      }
     }
    }
    const g=lecture.shows.find(g=>g.id===id)
    for(const other of [false,true]){
     for(let j=0;j<3;j++){
      const seq=lecture.sequence(g,j,other),label=[id,other,j].join('/')+' '
      for(let i=1;i<seq.length;i++){act('next');check(label+'next '+i,seq[i])}
      for(let i=seq.length-2;i>=0;i--){act('prev');check(label+'prev '+i,seq[i])}
      act('change')
     }
     act('next');act('variant')
     if(board().getAnimations({subtree:true}).length||document.querySelector('#filmCaption').textContent!==lecture.sequence(g,0,!other)[0].caption)throw Error(id+' stale variant')
    }
    return {transitions,moving}
   },{id,prefix})
   assert(stats.moving>0)
   console.log(id,stats)
  }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
