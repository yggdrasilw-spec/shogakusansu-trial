const assert=require('node:assert/strict'), path=require('node:path')
const exercise=process.env.LECTURE_PRACTICE_ROOT||path.resolve(__dirname,'../../sansu-lecture-17-practice')
const prep=require(path.join(exercise,'prep-data.js')),column=require(path.join(exercise,'column-data.js'))
const multiply=require(path.join(exercise,'written-multiply-data.js')),division=require(path.join(exercise,'grade-four-division.js'))
const routes=require(path.join(exercise,'db-links.js')).exerciseSteps
const {chromium}=require('playwright'),server=require('./preview.cjs')()
const shows=require('./lecture-data.js').filter(s=>['addpen','subpen','mulpen','divpen','midzero','trydigit','putback','restunit','chainadd','pastzero','tensrow','addrows','hundredths','pointsum','growten','splitten'].includes(s.id))
assert.equal(shows.length,16)
// Compare with the real practice engines without loading any learner state.
function expected(id,value){
 if(id==='hundredths')return {answer:'0.0'+value}
 if(id==='pointsum')return {answer:'0.'+(20+value/10)}
 if(id==='growten'||id==='splitten'){
  const ref=require(path.join(exercise,'grade-five-decimal-structure-data.js'))
  return {answer:ref.valueAt(value,id==='growten'?1:-1)}
 }
 const [a,b]=value
 if(id==='chainadd'||id==='pastzero'){
  const written=require(path.join(exercise,'written-data.js'))
  const p={a,b,op:id==='chainadd'?'＋':'−'}
  return {answer:written.sum(p),rows:written.plan(p).filter(x=>x.type==='exchange')}
 }
 if(id==='tensrow'||id==='addrows'){
  const steps=multiply.phases('sum',{a,b})
  return {answer:steps.at(-1).answer,parts:steps.filter(x=>x.type==='line').map(x=>x.answer)}
 }
 if(['midzero','trydigit','putback','restunit'].includes(id)){
  const {quotient,remainder,rounds}=division.calculate(a,b)
  assert.equal(quotient*b+remainder,a)
  assert(remainder>=0&&remainder<b)
  if(id==='midzero')assert.equal(rounds[1].q,0)
  if(id==='trydigit')assert([0,1].includes(Math.floor(a/20)-quotient))
  if(id==='putback')assert.equal(quotient,3)
  if(id==='restunit')assert.equal(remainder,(a/(b/3)%3)*(b/3))
  return {quotient,remainder,rounds}
 }
 if(id==='divpen'){
  const {quotient,remainder,rounds}=division.calculate(a,b)
  assert.equal(rounds.length,2)
  assert.equal(rounds[1].partial,(Math.floor(a/10)%b)*10+a%10)
  assert.equal(quotient*b+remainder,a)
  assert(remainder>=0&&remainder<b)
  return {answer:quotient,remainder,rounds}
 }
 if(id==='subpen'){
  const m=column.analyze(a,b,'−')
  assert.equal(m.result,a-b)
  const val=x=>100*x[0]+10*x[1]+x[2]
  assert.equal(m.transitions.length,1)
  assert.equal(val(m.transitions[0].after),a)
  return {answer:m.result,after:m.transitions[0].after}
 }
 if(id==='addpen'){
  const m=prep.problem([a,b])
  assert.equal(m.answer,a+b)
  return {answer:m.answer,carry:m.carry,loose:m.loose}
 }
 const steps=multiply.phases('digits',{a,b})
 const col=i=>steps.find(s=>s.type==='digit'&&s.place===i)
 assert.equal(col(0).answer+10*col(1).answer,a*b)
 return {answer:a*b,loose:col(0).amount,carry:col(1).carry}
}
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const root='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({viewport:{width:320,height:720},hasTouch:true})
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 for(const g of shows){
  assert(routes.some(([r,,...topics])=>r===g.route&&topics.includes(g.topic)))
  await p.goto(root+'?qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  const stats=await p.evaluate(async({id,results,clips})=>{
   const show=lecture.shows.find(s=>s.id===id)
   const board=()=>document.querySelector('#filmBoard')
   const button=k=>document.querySelector('[data-movie="'+k+'"]'),hit=k=>button(k).click()
   if(button('voice').getAttribute('aria-pressed')==='true')hit('voice')
   let frames=0,changes=0
   const voices=new Set()
   const check=(ok,label)=>{if(!ok)throw Error(id+' '+label)}
   const test=(f,j,alt,k,total,dir)=>{
    const label=[alt,j,k,dir].join('-'),m=results[j]
    check(document.querySelector('#filmCaption').textContent===f.caption,label+' caption')
    check(document.documentElement.scrollWidth<=innerWidth,'width')
    const motion=board().getAnimations({subtree:true})
    if(dir)changes++
    for(let t=0;t<=10;t++){
     for(const a of motion){a.pause();a.currentTime=t*a.effect.getTiming().duration/10}
     const bounds=board().getBoundingClientRect()
     for(const x of board().querySelectorAll('text, [data-piece] rect')){
      const q=x.getBoundingClientRect()
      check(q.left>=bounds.left-1&&q.right<=bounds.right+1&&q.top>=bounds.top-1&&q.bottom<=bounds.bottom+1,label+' clip '+x.outerHTML)
     }
     const drop=board().querySelector('[data-piece="downDigit"]')
     if(drop)check(new DOMMatrix(getComputedStyle(drop).transform).e===372,'drop left its column')
     if(t===10||t===0){
      const txt=[...board().querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      if(t===10)for(const r of txt)for(const s of txt)if(r!==s)
       check(r.right<=s.left||s.right<=r.left||r.bottom<=s.top||s.bottom<=r.top,label+' labels')
     }
    }
    if(dir<0)return
    frames++
    voices.add(clips[f.spoken])
    const input=show.examples[j]
    if(['hundredths','pointsum','growten','splitten'].includes(id)){
     const art=board().textContent
     if(k===total-1)check(art.includes(m.answer),label+' result')
     if(id==='hundredths'){
      if(alt&&k===3)check(board().querySelector('[data-piece="marker18"]').transform.baseVal[0].matrix.e===25+input*35,label+' tick')
     }else if(id==='pointsum'){
      if(alt&&k>=1)check(board().querySelectorAll('[data-piece^="small"]').length===20+input/10,label+' cells')
      if(!alt&&k===total-1)check([...board().querySelectorAll('[data-piece^="dot"]')].every(el=>el.transform.baseVal[0].matrix.e===264),'align')
     }else{
      const distance=id==='growten'?1:-1
      if(j===3&&k<4)check(board().querySelectorAll('[data-piece] use').length===(k===1||k===2?30:3),'coin count')
      if(j!==3&&(k===1||k===total-1))check(board().querySelectorAll('[data-piece^="cut"]').length===10,'ten ribbons')
      if(k===5&&dir===1)check(motion.length>0,'motion')
      if(k===6){
       const pos=q=>q.transform.baseVal[0].matrix.e
       if(alt){
        const mark=pos(board().querySelector('[data-piece="redPoint"]'))
        check(mark===200+(j===3?39.5:0)+distance*39.5,'point marker')
       }else{
        const bottom=[...board().querySelectorAll('text')].filter(x=>x.getAttribute('y')==='147'||x.parentNode.dataset.piece?.startsWith('slide'))
        const columns=['','','']
        for(const e of bottom){
         const i=(j===3?[117,207,297]:[117,231,321]).indexOf(e.hasAttribute('x')&&Number(e.getAttribute('x'))||pos(e.parentNode))
         check(i>=0&&columns[i]==='','place collision')
         columns[i]=e.textContent
        }
        check((j===3?columns.join(''):columns[0]+'.'+columns.slice(1).join(''))===m.answer,label+' value')
       }
      }
     }
     return
    }
    const [a,b]=input
    const at=(x,y)=>board().querySelector('text[x="'+x+'"][y="'+y+'"]')?.textContent
    const count=name=>board().querySelectorAll('[data-piece^="'+name+'"]').length
    if(id==='chainadd'||id==='pastzero'){
     if(f.exchange){
      const {from,to,after}=f.exchange
      const goal=m.rows.find(x=>x.from===from)
      check(goal.to===to&&goal.after.join()===after.join(),'agreement with practice')
      check(at(369-40*to,57)==(from<to?1:after[to]),label+' exchange note')
      if(!alt)after.forEach((n,i)=>check(count('chip'+i+'-')===n,label+' inventory'))
      if(dir===1)check(motion.length>=(alt?1:10),'motion')
     }
     if(k===total-1){
      check([289,329,369].map(x=>at(x,173)).join('')==m.answer,label+' result')
      if(!alt)check([0,1,2,3].reduce((sum,i)=>sum+count('chip'+i+'-')*10**i,0)===m.answer,label+' remaining')
     }
    }else if(id==='tensrow'||id==='addrows'){
     const [u,tens]=m.parts
     if(k||id==='addrows')check(at(329,117)+at(369,117)==u,label+' first')
     if(id==='tensrow'){
      if(k===4)check(at(329,147)==Math.floor(tens/10)%10&&!at(289,147),'start at tens')
      if(k>=5)check(at(289,147)+at(329,147)==tens/10,label+' second')
      check(k===6?at(369,147)==='0':at(369,147)==null,label+' empty vs explicit zero')
      if(!alt)check(k<2?count('piece')===u:count('rod')*10===tens,label+' bundles')
     }else{
      check(at(289,147)+at(329,147)==tens/10,'shift')
      if(!alt)check(board().querySelectorAll('[data-piece^="row"] rect').length===m.answer,'cells')
      if(k>=4)check([289,329,369].map(x=>at(x,183)).join('')==m.answer,'total')
     }
    }else if(id==='midzero'){
     if(!alt)check(count('hundred')*100+count('one')===a,'conservation')
     if(k>=3)check(at(318,32)==='0','missing zero')
     if(k>=5)check(Number(at(266,32)+at(318,32)+at(370,32))===m.quotient,'quotient')
     if(k===6)check(at(370,203)==='0','remainder')
    }else if(id==='trydigit'){
     const small=alt&&a===72
     const trial=small?2:Math.floor(a/20)
     if(k===2)check(at(363,38)==trial && at(320,124)+at(363,124)==trial*b,'trial')
     if(f.tool?.erase)check(!f.art.includes('data-new')&&trial!==m.quotient&&dir&&motion.length>=4,'erase')
     if(k===total-1){
      check(at(363,38)==m.quotient&&at(320,124)+at(363,124)==m.quotient*b,'replacement')
      check(at(363-(m.remainder>9?21:0),169)==m.remainder,'remainder')
     }
    }else if(id==='putback'){
     if(!alt)check(count('bead')===a,'conservation')
     if(k===total-1)check(at(200,213)===b+' × 3 ＋ '+m.remainder+' ＝ '+a,'restored')
    }else if(id==='restunit'){
     if(!alt)check(count('unit')*b/3===a,'conservation')
     if(k===total-1)check(at(200,210)===a+' ÷ '+b+' ＝ 2 あまり '+m.remainder,'remainder units')
    }else if(id==='divpen'){
     if(!alt)check(count('share')===a,'conservation')
     const [first,last]=m.rounds
     if(k>=1)check(at(331,32)==first.q,'first quotient')
     if(k>=2)check(at(331,96)==first.product,'first product')
     if(k>=3)check(at(331,129)==first.remainder,'remaining tens')
     if(k>=5)check(board().querySelector('[data-piece=downDigit]').textContent==a%10,'drop')
     if(k>=6)check(at(372,32)==last.q,'last quotient')
     if(k>=7)check(at(331,159)+at(372,159)==last.product,'last product')
     if(k>=8)check(at(372,195)==m.remainder,'last remainder')
    }else{
     if(id==='subpen'){
      if(k>=2)check(at(a>=100?321:365,53)==m.after[a>=100?1:2],'borrow')
      if(alt&&k===total-1)check(at(56,86)==(a>=100?0:20),'stale card')
     }else{
      if(!alt)check(count('rod')+count('unit')===m.answer,label+' sum '+count('rod')+' '+count('unit')+' expected '+m.answer+' sample '+board().innerHTML.slice(-260))
      if(k>=2)check((at(321,53)||0)==m.carry,'carry note')
      if(k===1)check(f.art.includes('＝ '+m.loose+'<'),'ones computation')
     }
     if(k===total-1)check(at(321,166)+at(365,166)==m.answer,'wrong paper result')
    }
   }
   for(const alt of [false,true]){
    for(let j=0;j<show.examples.length;j++){
     const seq=lecture.sequence(show,j,alt)
     test(seq[0],j,alt,0,seq.length,0)
     for(let k=1;k<seq.length;k++){hit('next');test(seq[k],j,alt,k,seq.length,1)}
     for(let k=seq.length-2;k>=0;k--){hit('prev');test(seq[k],j,alt,k,seq.length,-1)}
     hit('change')
    }
    hit('next');hit('variant')
    check(!board().getAnimations({subtree:true}).length,'stale animation')
   }
   return {frames,changes,voice:[...voices]}
  },{id:g.id,results:g.examples.map(v=>expected(g.id,v)),clips:require('./lecture-lines.json')})
  // Read the exact local Pages files. The production CSP restricts fetch.
  const media=stats.voice.map(key=>require('node:fs').readFileSync(path.join(__dirname,'../docs/tutor-lab/voice/'+key+'.mp3'),'base64'))
  await p.evaluate(async clips=>{
   const ctx=new OfflineAudioContext(1,1,24000)
   for(const data of clips){
    const sound=await ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer)
    if(sound.duration<.3||!sound.getChannelData(0).some(x=>Math.abs(x)>.1))throw Error('silent or short voice')
   }
  },media)
  console.log(g.id,stats.frames,stats.changes,media.length)
  await p.goto(root+'?from=checkup#watch/'+g.id+'/other')
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
 }
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
