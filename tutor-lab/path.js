// A same-tab practice request. No student identifier or answer in the URL.
const itineraries={
 carry:['carry/1','carry/2','carry/3'],
 division:['division/1','division/2','division/5','division/3','division/4'],
 fraction:['fraction-add-subtract/1','strip/align','strip/collect','strip/pair']
}
const reasons={
 carry:'10の あきを みつけて、ブロックで くりかえそう。',
 division:'まずは 1人ずつ 配ろう。それから 組を つくって くらべよう。',
 fraction:'同じ長さの まま、1切れの 幅を そろえる 練習を しよう。'
}
const jobKey=id=>'sansu.step.practice.v2:'+id
function jobFor(id){
 try{
  const v=JSON.parse(localStorage.getItem(jobKey(id)))
  if(v&&v.id===id&&/^[a-f0-9]{32}$/.test(v.ticket)&&JSON.stringify(v.routes)===JSON.stringify(itineraries[id])&&Array.isArray(v.rounds)&&Number.isInteger(v.at)&&v.at>=0&&v.at<=v.routes.length)return v
 }catch{}
}
function finishedJob(job){
 return job.at===job.routes.length&&job.routes.every(route=>job.rounds.some(r=>{
  if(r.route!==route||!r.ready)return false
  if(!r.progress)return r.rows.length>=3&&r.rows.filter(x=>x.clean).length>=2
  // Practice can span sets. Rehearsals can unblock practice, never certify a new answer.
  if(!['strip/align','strip/collect','strip/pair','carry/1','carry/2'].includes(route)||
    !Array.isArray(r.progress)||!r.progress.every(x=>x&&typeof x.item==='string'&&typeof x.firstClean==='boolean'))return false
  if(new Set(r.progress.map(x=>x.item)).size<2)return false
  return route==='strip/align'?[2,3].every(n=>r.progress.some(x=>x.op===n)):r.progress.every(x=>x.op===route)
 }))
}
function launchPath(restart=false,lectureContext){
 const id=s.id,existing=jobFor(id)
 const pending=existing&&['paused','active'].includes(existing.status)
 const job=!restart&&pending?existing:{
  id,ticket:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),
  routes:itineraries[id],tried:existing?.tried||[],at:0,revision:0,rounds:[],work:null
 }
 const returned=history.state?.practiceLecture
 if(lectureContext)job.lectureContext=lectureContext
 else if(s.phase==='path'&&returned?.id===id)job.lectureContext={view:returned.view,fromCheckup:returned.fromCheckup}
 job.status='active'
 job.revision++
 if(s.phase!=='path')stage('path')
 s.ticket=job.ticket
 save()
 try{
  if(!saved)throw Error()
  localStorage.setItem(jobKey(id),JSON.stringify(job))
 }catch{
  s.note='保存が できません。みほんは この画面で くりかえせます。'
  paint();return
 }
 const u=new URL('/sansu-hitotsuzutsu/',location.origin)
 u.searchParams.set('stepLesson',id)
 u.searchParams.set('ticket',job.ticket)
 u.hash=job.routes[job.at]
 location.replace(u)
}
function acceptPath(){
 const search=new URLSearchParams(location.search)
 const id=search.get('lesson')
 if(!knownId(id))return
 const job=jobFor(id)
 history.replaceState(null,'',location.pathname)
 if(!job||job.ticket!==search.get('ticket'))return
 const context=job.lectureContext
 if(context&&(context.view==='main'||context.view==='other')){
  history.replaceState({practiceLecture:{id,view:context.view,fromCheckup:context.fromCheckup===true}},'',location.pathname)
 }
 s=fresh(id)
 home=false
 if(job.status==='demo'){record('見本に戻った');return}
 stage('path')
 s.ticket=job.ticket
 if(job.status==='ready'&&finishedJob(job)){
  store.passedPaths??={}
  store.passedPaths[id]=job.ticket
  for(const r of job.rounds){
   const clean=r.rows.filter(x=>x.clean).length
   const mode=r.repeated?'再練習':r.extra!=null?'類題':'練習'
   const scene=r.route==='make-ten/1'?'a-complement':r.route==='division/5'?'b-share / b-group':['division/2','division/4'].includes(r.route)?'b-group':goal().topic
   record(mode,r.route+'　手助けなし '+clean+' / '+r.rows.length)
   Object.assign(store.events.at(-1),{scene,practice:r})
  }
  job.status='returned'
  try{localStorage.setItem(jobKey(id),JSON.stringify(job))}catch{saved=false}
 }
}
function pathReturnLinks(){
 const context=history.state?.practiceLecture
 if(context?.id!==s.id||!knownId(context.id)||!['main','other'].includes(context.view))return ''
 const from=context.fromCheckup===true?'&amp;from=checkup':''
 return `<div class="actions"><a href="?return=practice${from}&amp;view=${context.view}#watch/${context.id}">おはなしに もどる</a>${
  from?'<a href="../checkup/">総チェックの 結果に もどる</a>':''
 }</div>`
}
function knownId(id){return Object.hasOwn(itineraries,id)}
function pathView(){
 const j=jobFor(s.id)
 if(j&&j.status==='returned'&&finishedJob(j)){
  return wrap('れんしゅう おしまい','つぎは、図を とじて 1もん ためそう。',
    `<p>${j.routes.length}つの れんしゅうを したよ。</p>`,
    next('ひとりで ためす','checkpath')+button('restartpath','もういちど れんしゅう','plain'))
 }
 return wrap('ひとやすみ',reasons[s.id],j?`<p>${j.detour?'10を つくる おさらい':'れんしゅう　'+(j.at+1)+' / '+j.routes.length}</p>`:'',
  next('つづきから','practice')+button('demo','みほんを みる','plain'))
}
function pathAction(cmd){
 if(cmd==='practice'||cmd==='restartpath'){launchPath(cmd==='restartpath');return true}
 if(cmd==='checkpath'){
  const job=jobFor(s.id)
  if(job&&job.status==='returned'&&finishedJob(job)&&store.passedPaths?.[s.id]===job.ticket)solo()
  else stage('demo')
  paint();return true
 }
 return false
}
function pathMenu(id){
 const j=jobFor(id)
 if(!j||!['paused','active'].includes(j.status))return ''
 return button('continue-'+id,`${sets[id].title}　${j.at+1} / ${j.routes.length} から つづける`,'option')
}
// The worked and practice stages include some numerically identical checks.
// Keep the original indices and evidence, exclude those from new selection.
sets.carry.pool.push([7,7],[7,8],[4,7])
const reserved={carry:[0,1,3,6,7],division:[1],fraction:[]}
function availableSeen(id){return [...store.seen[id],...reserved[id]]}
// Called after the existing record has been restored.
