const {chromium}=require("playwright"),server=require('./preview.cjs')()
;(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await chromium.launch({channel:'chrome'});try{const p=await b.newPage({viewport:{width:320,height:700}});await p.route('https://**',r=>r.abort());await p.goto('http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/#watch/boxstory');await p.waitForSelector('#filmCaption');console.log(await p.evaluate(()=>{const hit=k=>document.querySelector('[data-movie="'+k+'"]').click();if(document.querySelector('[data-movie="voice"]').getAttribute("aria-pressed")==="true")hit('voice');let joins=0
for(let mode=0;mode<2;mode++){
 for(let j=0;j<3;j++){
  for(const key of ['next','next','next','next','prev','prev','prev','prev']){
   hit(key)
   const s=document.querySelector('#filmBoard'),lbl=s.querySelector('[data-after-join]'),animations=s.getAnimations({subtree:true})
   if(!lbl||!animations.some(a=>a.effect.target.matches('[data-piece]')))continue
   joins++
   for(const t of [0,145,375,620,769,910]){
    for(const a of animations){a.pause();a.currentTime=t}
    if(+getComputedStyle(lbl).opacity!==(t<770?0:1))throw Error('join '+j+' '+key+' '+t)
   }
  }
  hit('change')
 }
 hit('variant')
}
if(joins!==14)throw Error('expected 14 joins, got '+joins)
return {joins}}))}finally{await b.close();server.close()}})()
