const root=document.querySelector('#root'), statusText=document.querySelector('#status')
const key='sansu.scenes.v1'
let saved=true, store={seen:{carry:[],division:[],fraction:[]},events:[],current:null,last:{}}
function validResume(t,seen){
 if(!t)return true
 if(!Object.hasOwn(sets,t.id)||!phases.includes(t.phase)||!Number.isInteger(t.step)||t.step<0||
   !Array.isArray(t.chosen)||!t.chosen.every(i=>Number.isInteger(i)&&i>=0&&i<6)||
   !Array.isArray(t.input)||t.input.length!==2||typeof t.assisted!=='boolean')return false
 if(['solo','result','help'].includes(t.phase))return Number.isInteger(t.row)&&seen[t.id].includes(t.row)&&
   (!['result'].includes(t.phase)||typeof t.outcome==='string')
 return t.step<=(t.phase==='base'?1:({carry:2,division:t.phase==='demo'?9:7,fraction:3})[t.id])
}
try{
 const raw=localStorage.getItem(key)
 if(raw){
  const data=JSON.parse(raw)
  if(!goals.every(g=>Array.isArray(data.seen[g.id])&&data.seen[g.id].every(i=>Number.isInteger(i)&&sets[g.id].pool[i]))||
    !Array.isArray(data.events)||data.events.some(e=>!e||!Object.hasOwn(sets,e.id))||!data.last||typeof data.last!=='object'||!validResume(data.current,data.seen))throw Error()
  store=data
 }
}catch{saved=false}
let s=store.current, home=true
const goal=()=>registry.get(s.id)
const escapeText=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const localPreview=['localhost','127.0.0.1'].includes(location.hostname)&&location.pathname.startsWith('/tutor-lab/')
const labels={path:'れんしゅう',demo:'みほん',guide:'うごかす',solo:'ひとりで',base:'もとに もどる',help:'ひとやすみ',result:'たしかめ',exhausted:'ふりかえり'}
function save(){
 if(!saved)return
 try{localStorage.setItem(key,JSON.stringify({...store,current:s?{...s,input:['','']}:null}))}catch{saved=false}
}
function sceneId(){
 if(s.phase==='base')return goal().prerequisite.topic
 if(s.id!=='division')return goal().topic
 const row=goal().pool[s.row]
 const group=row?row[2]==='group':s.step>goal()[s.phase==='demo'?'demo':'guide'][1]
 return group?'b-group':'b-share'
}
function record(type,info=''){
 store.events.push({id:s.id,scene:sceneId(),assisted:s.phase==='solo'?s.assisted:true,phase:s.phase,row:s.row,step:s.step,type,info,delayed:!!s.delayed})
 store.events=store.events.slice(-120)
 store.last[s.id]=Date.now()
}
function stage(phase){
 Object.assign(s,{phase,step:0,chosen:[],assisted:false,note:'',input:['',''],role:'',row:null,delayed:false})
 if(phase!=='solo')record(labels[phase])
}
function solo(delayed=false,prefer){
 const i=nextRow(s.id,seenFor(s.id),prefer,s.branch?s.outcome:'')
 if(i===null){stage('exhausted');return}
 const contrast=s.branch
 stage('solo')
 s.row=i;s.contrast=contrast;s.branch=false;s.delayed=delayed
 store.seen[s.id].push(i)
 record(delayed?'後日 · 出題':contrast?'対照 · 出題':'別問 · 出題')
}
function seenFor(id){return typeof availableSeen==='function'?availableSeen(id):store.seen[id]}
function again(id){
 if(typeof jobFor==='function'&&!store.passedPaths?.[id])return false
 const last=store.last[id]
 return saved&&Number.isFinite(last)&&Date.now()-last>=48*3600000&&
  store.events.some(e=>e.id===id&&e.type==='自力で正答')&&nextRow(id,seenFor(id))!==null
}
function contents(){
 const resume=s?`<section class="resume"><small>この前の つづき</small>${next(escapeText(goal().title)+' に もどる','resume')}</section>`:''
 return `<section class="intro"><small>個別レッスン　試作版</small><h1 tabindex="-1">いっしょに やってみよう</h1><p>みほんを みて、うごかして、${typeof launchPath==='function'?'くりかえし れんしゅう。さいごに ':''}ひとりで ためす。</p></section>${resume}<div class="menu">${goals.map(g=>{
  const art={carry:'<div class="tiny">'+range(10).map(i=>i<8?dot('a'+i):'<i></i>').join('')+'</div>',
   division:'<div class="tiny pairs">'+range(3).map(i=>'<b>'+dot(i)+dot(i+3)+'</b>').join('')+'</div>',
   fraction:band(1,2)+band(1,3,true)}[g.id]
  return button('open-'+g.id,`<div class="icon" aria-hidden="true">${art}</div><div>${sets[g.id].title}<small>${sets[g.id].sub}</small></div><span>›</span>`,'lesson')+(typeof pathMenu==='function'&&!(s?.id===g.id&&s.phase==='path')?pathMenu(g.id):'')+(again(g.id)?button('later-'+g.id,'後日の 確認　'+sets[g.id].title,'plain'):'')
 }).join('')}</div>${localPreview?'<a href="../">算数ステップに もどる</a>':''}`
}
function input(i,label){return `<input id="num${i}" aria-label="${label}" inputmode="numeric" autocomplete="off" maxlength="6" value="${escapeText(s.input[i])}">`}
function question(){
 const p=model(s.id,goal().pool[s.row])
 let title, task, fields=input(0,'答え')
 if(s.id==='carry'){title=p.a+' ＋ '+p.b+' ＝ □';task='□に はいる かずは？'}
 if(s.id==='division'){
  title=total(p)+'この 玉'
  task=p.mode==='share'?`${p.d}人に 同じ数ずつ 配ります。1人分は いくつ？`:`${p.d}こずつ まとめます。組は いくつ？`
  fields=`<fieldset><legend>何を 数えた？</legend>${['share','group'].map(r=>button('role-'+r,roles[r],'option',`aria-pressed="${s.role===r}"`)).join('')}</fieldset>${fields} ${s.role==='share'?'こ':s.role==='group'?'組':''}`
 }
 if(s.id==='fraction'){
  title=frac(p.a,p.b)+' ＋ '+frac(p.c,p.d)
  task='答えを 分数で 書こう。約分しても いいよ。'
  fields=`<div class="frac entry">${input(0,'分子')}${input(1,'分母')}</div>`
 }
 return wrap(title,task,`${s.assisted?aid(p):''}<form id="answer">${fields}</form>`,'<button class="primary" form="answer" type="submit">たしかめる</button>')
}
function follow(){
 const g=goal(), more=nextRow(s.id,seenFor(s.id))!==null
 if(s.phase==='exhausted')return wrap('ここまで','この レッスンの あたらしい もんだいは おわりです。','',next('もくじへ','home'))
 if(s.phase==='result'&&s.outcome==='correct'){
  const text={carry:'この たしざんの こたえを だせたね。',division:'何を 数えるかと 数が あっているよ。',fraction:'この式の 和を 分数で 表せました。'}
  return wrap('○　せいかい',text[s.id],`<p>${s.assisted?'ヒントを つかって とけたよ。':saved?'この 1もんを ひとりで とけたよ。':'この 1もんの こたえが あったよ。'}</p>`,more?next('べつの もんだいへ','more'):next('もくじへ','home'))
 }
 const held=s.phase==='help', probe=!held&&!s.contrast&&!s.assisted&&more
 return wrap(held?'いったん おやすみ':'もう ひといき',
  held?'まちがいには しないよ。':'この こたえは ちがうよ。'+(probe?'べつの もんだいで ためそう。':g.labels[s.outcome]||'みほんで たしかめよう。'),
  `<div class="support">${!held&&!s.assisted?button('hint','この もんだいの ヒント','plain'):''}${button('base',g.base+'　›','option')}${probe?button('demo','みほんを みる','plain'):''}</div>`,
  probe?next('べつの もんだいへ','contrast'):next('みほんから やってみる','demo'))
}
function lesson(){
 const g=goal(), phase=s.phase, soloQ=phase==='solo', demo=phase==='demo', guided=phase==='guide'
 const v=phase==='path'&&typeof pathView==='function'?pathView():soloQ?question():demo||guided||phase==='base'?g.render():follow()
 const now=demo?0:guided||phase==='base'||phase==='path'||s.assisted?1:2
 const speech=localVoice()
 const hints=soloQ?button('readHold','よむのが むずかしい')+button('inputHold','入力で こまった')+(s.assisted?button('demo','みほん'):button('hint','ヒント')):
  (guided||demo||phase==='base')?(s.step||s.chosen.length?button('undo','ひとつ もどす'):'')+
  (demo?(typeof launchPath==='function'?'':button('skip','さきに といてみる')):guided?button('demo','みほん')+button('base',g.base):s.step?'':button('return','もとに もどる')):
  (phase==='result'&&s.outcome==='correct'&&localPreview?`<a href="../?topic=${s.id==='division'&&g.pool[s.row][2]==='group'?'b-group':g.topic}">つづけて 練習する</a>`:'')
 return `<div class="trail" aria-label="レッスンの流れ">${['みほん','うごかす','ひとりで'].map((l,i)=>`<span ${i===now?'aria-current="step"':''}>${i+1}　${l}</span>`).join('')}</div>
 <section class="paper"><div class="eyebrow"><span>${phase==='base'?g.base:soloQ?(s.assisted?'ヒントと いっしょに':s.delayed?'後日の たしかめ':'べつの もんだい'):g.title}</span>${speech?button('listen','きく','listen'):''}</div>
 <h1 tabindex="-1">${v.title}</h1><p id="task">${v.task}</p>
 <div class="board">${v.board}</div><p id="note" role="status">${escapeText(s.note)}</p>
 ${guided&&v.buttons.includes('data-act="practice"')?'<p>'+reasons[s.id]+'</p>':''}<div class="actions">${v.buttons}</div></section><div class="tools">${hints}</div>`
}
function localVoice(){
 try{return window.speechSynthesis?.getVoices().find(v=>v.localService&&/^ja\b/i.test(v.lang))}catch{return null}
}
let speaking=false
function stop(){try{if(speaking)window.speechSynthesis?.cancel()}catch{} speaking=false}
function listen(){
 try{
  const h=root.querySelector('h1').cloneNode(true)
  for(const f of h.querySelectorAll('.frac'))f.replaceWith(f.getAttribute('aria-label'))
  const u=new SpeechSynthesisUtterance((h.textContent+'。'+document.querySelector('#task').innerText).replaceAll('＋','たす').replaceAll('÷','わる').replaceAll('＝','は').replaceAll('□','しかく'))
  u.voice=localVoice()
  if(!u.voice)return
  u.rate=.86;u.lang='ja-JP';speaking=true;speechSynthesis.speak(u)
 }catch{}
}
function positions(){return new Map([...root.querySelectorAll('.board [data-token]')].map(n=>[n.dataset.token,n.getBoundingClientRect()]))}
function paint(focus='',motion=false,order=null){
 const previous=motion?positions():null
 if(order){
  const before=new Map(previous)
  order.ids.forEach((id,i)=>previous.set(String(order.offset+i),before.get(String(id))))
 }
 save()
 document.querySelector('#home').hidden=home
 document.querySelector('#history').open=false
 root.innerHTML=home?contents():lesson()
 statusText.textContent=saved?'このブラウザーに きろくします。':'きろくは この画面だけです。新しい問題かは 確認できません。'
 document.querySelector('#entries').innerHTML='<p>この試作だけの直近の記録です。習得や原因を判定しません。入力した数字は保存しません。</p>'+
 store.events.slice(-30).reverse().map(e=>`<p>${escapeText(e.scene||e.id)}　${escapeText(labels[e.phase])} ${e.row!=null?'#'+escapeText(e.row+1):''}　${escapeText(e.type)} ${escapeText(e.info)}</p>`).join('')
 const target=(focus&&[...root.querySelectorAll('[data-act]')].find(b=>b.dataset.act===focus))||
  (focus==='input'&&document.querySelector('#num0'))||(focus==='second'&&document.querySelector('#num1'))||root.querySelector('h1')
 target?.focus({preventScroll:true})
 if(target&&(target.getBoundingClientRect().top<0||target.getBoundingClientRect().bottom>innerHeight))target.scrollIntoView({block:'center'})
 if(previous&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  for(const token of root.querySelectorAll('.board [data-token]')){
   const from=previous.get(token.dataset.token),to=token.getBoundingClientRect()
   if(from&&token.animate)token.animate([{transform:`translate(${from.left-to.left}px,${from.top-to.top}px)`},{transform:'none'}],{duration:500,easing:'ease-out'})
  }
 }
}

function assess(){
 if(home||s.phase!=='solo')return
 stop()
 const [a,b]=s.input
 const verdict=evaluate(s.id,goal().pool[s.row],s.id==='fraction'?a.trim()+'/'+b.trim():a,s.role)
 if(verdict==='invalid'){
  s.note=s.id==='fraction'?'上と下に 数字を 書こう。下は 0に できません。':s.id==='division'&&!s.role?'何を 数えたか えらんでね。':'かずを すうじで いれてね。'
  record('入力未完了')
  paint(s.id==='division'&&!s.role?'role-share':s.id==='fraction'&&a?'second':'input')
  return
 }
 s.outcome=verdict
 record(verdict==='correct'?s.assisted?'支援つき正答':saved?'自力で正答':'正答・新規性不明':'不一致',verdict)
 s.phase='result';s.input=['',''];s.note=''
 paint()
}
function action(name){
 stop()
 if(name==='listen'){listen();return}
 if(name==='home'||name==='resume'){home=name==='home';if(!home)record('再開');paint();return}
 const [cmd,arg]=name.split('-'), n=Number(arg)
 if(cmd==='later'&&again(arg)){s=fresh(arg);home=false;solo(true);paint();return}
 if(cmd==='continue'&&typeof launchPath==='function'){s=fresh(arg);home=false;launchPath();return}
 if(cmd==='open'){
  s=fresh(arg);home=false
  record('見本を開いた')
  paint();return
 }
 if(!s||home)return
 if(typeof pathAction==='function'&&pathAction(cmd))return
 let focus='',move=false,tokenOrder=null
 s.note=''
 if(cmd==='demo'||cmd==='guide'||cmd==='base'){
  stage(cmd)
 }else if(cmd==='return'){
  stage('guide')
 }else if(cmd==='hint'){
  s.assisted=true;s.phase='solo'
  record('数学支援を表示')
 }else if(['readHold','inputHold'].includes(cmd)){
  record(cmd==='readHold'?'読み保留':'入力保留')
  s.input=['',''];s.phase='help'
 }else if(['solo','more','contrast','skip'].includes(cmd)){
  const oldMode=goal().pool[s.row]?.[2]
  s.branch=cmd==='contrast'
  solo(false,cmd==='contrast'&&s.outcome==='divisorAsAnswer'?oldMode:oldMode==='share'?'group':oldMode==='group'?'share':undefined)
 }else if(cmd==='role'){
  s.role=arg;focus=name
 }else if(cmd==='undo'){
  if(s.chosen.length)s.chosen.pop()
  else if(s.step===3&&s.id==='fraction'&&s.phase==='guide')s.step=1
  else s.step=Math.max(0,s.step-1)
  record('取り消し')
 }else if(cmd==='pick'){
  if(s.chosen.includes(n))s.chosen=s.chosen.filter(i=>i!==n)
  else s.chosen.push(n)
  record('選択中',s.chosen.length+'こ')
  focus=name
 }else if(cmd==='plate'){
  if(s.chosen.includes(n))s.note='ここは 配ったよ。まだの 人を おそう。'
  else{
   s.chosen.push(n);move=true
   if(s.chosen.length===goal().guide[0]){
    const offset=s.step*goal().guide[0]
    tokenOrder={offset,ids:range(s.chosen.length).map(i=>offset+s.chosen.indexOf(i))}
    s.chosen=[];s.step++
   }
   record('1こ配る',n+1+'人目')
  }
  focus=name
 }else if(cmd==='gap'||cmd==='even'||cmd==='split'){
  const ok=cmd==='gap'?n===4:cmd==='even'?n===1:
   check({control:'frac-split',model:{factor:2}},act({},'split-'+n,{}))
  if(ok)s.step++
  else s.note=cmd==='gap'?'からの ますを 1つずつ かぞえよう。':cmd==='even'?'玉を 1こずつ 見くらべよう。':'上の1区切りに 下の小片が 何こ 入るかな？'
  record(ok?'操作できた':'支援中・再試行',name)
 }else if(cmd==='fill'||cmd==='pack'){
  const count=cmd==='fill'?parts(goal().guide).gap:goal().guide[0]
  if(s.chosen.length===count){
   const offset=cmd==='fill'?0:(s.step-goal().guide[1]-1)*count
   const all=range(cmd==='fill'?goal().guide[1]:goal().guide[0]*goal().guide[1]).slice(offset)
   tokenOrder={offset,ids:[...s.chosen,...all.filter(i=>!s.chosen.includes(i))]}
   s.chosen=[];s.step++;move=true
   record(cmd==='fill'?'10をつくった':'組をつくった')
  }else{
   s.note=s.chosen.length<count?'もう すこし えらぼう。':'おおいよ。もういちど おすと はずせるよ。'
   record('支援中・個数を調整')
  }
 }else if(cmd==='step'||cmd==='join'){
  s.step=cmd==='join'?3:s.step+1
  move=s.phase==='demo'&&!(s.id==='division'&&s.step===goal().demo[1]+1)
  record(s.phase==='demo'?'見本を進めた':'一緒に確認',cmd)
 }
 paint(focus,move,tokenOrder)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]')
 if(!b||!b.isConnected)return
 action(b.dataset.act)
})
root.addEventListener('input',e=>{if(s?.phase==='solo'&&e.target.matches('input'))s.input[+e.target.id.slice(-1)]=e.target.value})
root.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.matches('input')&&(e.isComposing||e.keyCode===229))e.preventDefault()
})
root.addEventListener('submit',e=>{e.preventDefault();assess()})
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{
 const head=root.querySelector('.eyebrow')
 if(head&&!head.querySelector('button')&&localVoice())head.insertAdjacentHTML('beforeend',button('listen','きく','listen'))
})
window.addEventListener('pagehide',stop)
if(typeof acceptPath==='function')acceptPath()
paint()
