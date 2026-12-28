const range=n=>Array.from({length:n},(_,i)=>i)
const button=(a,label,c='',attrs='')=>`<button type="button" data-act="${a}" class="${c}" ${attrs}>${label}</button>`
const next=(label,action='step')=>button(action,label,'primary')
const dot=(i,hot=false)=>`<i aria-hidden="true" data-token="${i}" class="dot ${hot?'sun':''}"></i>`
const wrap=(title,task,board,buttons)=>({title,task,board,buttons})
function marked(i,hot){return `<span class="marked">${dot(i,hot)}<b>✓</b></span>`}
function pick(i,hot){
 const selected=s.chosen.includes(i)
 return button('pick-'+i,dot(i,hot)+(selected?'<span>✓</span>':''),'pick',`aria-pressed="${selected}" aria-label="${i+1}こめ"`)
}
function carryView(){
 const base=s.phase==='base', example=s.phase==='demo'
 const {a,b,gap,rest,total:sum}=parts(base?[6,4]:goal()[example?'demo':'guide'])
 const frame=build({topic:'as-add-transfer',parameters:{a,b}},'lesson').frames[s.step?1:0]
 const tokens=frame.objects, left=tokens.filter(o=>o.x<290), right=tokens.filter(o=>o.x>=290)
 const moves=!example&&!s.step&&!base
 const tray=`<div class="tray ${s.step?'full':''}" role="img" aria-label="わくの なか ${left.length}こ、あき ${10-left.length}こ">${range(10).map(i=>`<b>${left[i]?dot(i<a?'a'+i:i-a,i>=a):''}</b>`).join('')}</div>`
 const loose=base?'':`<div class="loose" aria-label="わくの そと ${right.length}こ">${right.map(o=>{
  const i=+o.id.split('-')[1]
  return moves?pick(i,true):!s.step&&i<gap?marked(i,true):dot(i,true)
 }).join('')}</div>`
 const title=base?'6 ＋ □ ＝ 10':`${a} ＋ ${b}${s.step?` ＝ 10 ＋ ${rest}`:''}${s.step>1?' ＝ '+sum:''}`
 if(base)return wrap(title,s.step?'あきは 4つ。6と 4で 10。':'あきは いくつ？',tray,s.step?next('たしざんに もどる','return'):choices([3,4,5],'gap','こ'))
 const board=tray+loose
 if(!s.step)return wrap(title,example?`わくの あきは ${gap}つ。下から ${gap}こ うつすよ。`:'あきの かずだけ<br>したの たまを おそう。',board,
  example?next(gap+'こ うつす'):next('えらんだ '+s.chosen.length+'こを うつす','fill'))
 if(s.step===1)return wrap(title,`わくに 10こ。そとに ${rest}こ。`,board,next('あわせた かずを みる'))
 return wrap(title,`10と ${rest}で ${sum}。ぜんぶの かずは かわらないよ。`,board,finish())
}
const choices=(ns,key,unit)=>ns.map(n=>button(key+'-'+n,n+unit,'option')).join('')
function divisionView(){
 if(s.phase==='base'){
  const boards=[2,s.step?2:1].map((n,i)=>button('even-'+i,range(n).map(j=>dot(i+'-'+j)).join(''),'dish',`aria-label="${i+1}組め ${n}こ" ${s.step?'disabled':''}`)).join('')
  return wrap('同じ数に そろえる',s.step?'どちらも 2こ。これで 同じ数の 2組。':'どちらに 1こ 足す？ 少ない方を おそう。',`<div class="groups">${boards}</div>`,s.step?next('わり算に もどる','return'):'')
 }
 const demo=s.phase==='demo', [d,q]=goal()[demo?'demo':'guide']
 const share=s.step<=q, round=share?s.step:s.step-q-1
 const p={d,q,mode:share?'share':'group',unit:share?'こ':'組'}
 const {groups,dots}=diagramCounts(p)
 const motion=build({topic:share?'b-share':'b-group',parameters:p},'lesson')
 const frame=motion.frames[round]
 const complete=round===q
 const interactive=!demo&&!complete
 const count=quantities(p)[0].value
 const stock=frame.objects.filter(o=>o.group==null).slice(share?s.chosen.length:0)
 const pile=`<div class="stock" aria-label="のこり ${stock.length}こ">${stock.map(o=>{
  const id=+o.id.slice(4)
  return !share&&interactive?pick(id,false):demo&&id<round*d+d?marked(id,false):dot(id)
 }).join('')||'のこり 0こ'}</div>`
 const plates=frame.groups.map((g,i)=>{
  const ids=frame.objects.filter(o=>o.group===i).map(o=>+o.id.slice(4))
  if(share&&s.chosen.includes(i))ids.push(round*d+s.chosen.indexOf(i))
  const txt=`${g.label}　${ids.length}こ`
  const inner=`<small>${g.label}</small><div>${ids.map(t=>dot(t)).join('')}</div>`
  if(share&&interactive)return button('plate-'+i,inner,'dish',`aria-label="${txt}" aria-pressed="${s.chosen.includes(i)}"`)
  return `<div class="dish ${complete&&(!share||i===0)?'outline':''}" aria-label="${txt}">${inner}</div>`
 }).join('')
 const board=`<strong>${share?d+'人に 同じ数ずつ':d+'こずつで 1組'}</strong>${pile}<div class="groups" style="--cols:${getCompareGroupCols(groups)}">${plates||'<small>ここに 組を つくります</small>'}</div>`
 const title=`${count} ÷ ${d}${complete?' ＝ '+q:''}`
 if(complete)return wrap(title,share?`1人分を 数えると ${dots}こ。`:`組を 数えると ${groups}組。答えの 数は 同じでも、数えた ものが ちがうね。`,board,share?next('同じ式で 組を つくる'):finish())
 if(demo)return wrap(title,share?'人の わくに 1こずつ 配ります。':`今度は ${d}こずつ まとめます。`,board,next(share?'1こずつ 配る':d+'こで 1組 つくる'))
 return wrap(title,share?'人の わくを おして、1こずつ 配ろう。':`上の玉を ${d}こ えらんで 1組に しよう。`,board,share?'':next('えらんだ '+s.chosen.length+'こで 1組 つくる','pack'))
}
function frac(n,d){return `<span class="frac" role="img" aria-label="${d}分の${n}"><b>${n}</b><b>${d}</b></span>`}
function band(n,d,hot=false,extra=0){
 return `<div class="strip" role="img" aria-label="${d}等分のうち ${n+extra}こ分"><div class="ink ${hot?'amber':''}" style="width:${100*n/d}%"></div>${extra?`<div class="ink amber join" style="left:${100*n/d}%;width:${100*extra/d}%"></div>`:''}${range(d-1).map(i=>`<i style="left:${100*(i+1)/d}%"></i>`).join('')}</div>`
}
function fractionView(){
 const demo=s.phase==='demo',base=s.phase==='base'
 if(base)return wrap('1本の 半分',s.step?'色の長さは 同じ。半分は 4分の2 とも書ける。':'半分ずつを さらに 2等分しよう。',band(1,2)+(s.step?band(2,4):''),s.step?next('たし算に もどる','return'):next('区切りを 入れる'))
 const {a,b,c,d,m,answer}=model('fraction',goal()[demo?'demo':'guide'])
 const top=s.step?m:b, bottom=s.step>1?m:d, merged=s.step===3
 const title=frac(a,b)+' ＋ '+frac(c,d)+(merged?' ＝ '+frac(...answer):'')
 const bars=`<small>帯の はしから はしまでが 1</small>${merged?band(a*m/b,m,false,c*m/d):band(a*top/b,top)+band(c*bottom/d,bottom,true)}`
 if(!s.step)return wrap(title,demo?'1切れの 幅が ちがうね。どちらも 10等分して 幅を そろえよう。':'下の小片と 同じ幅にするには、上の 1区切りを 何等分する？',bars,demo?next('上の 各区切りを 5等分'):choices([2,3,4],'split','等分'))
 if(s.step===1&&bottom!==m)return wrap(title,'上の半分は 10分の5。次は 下の1区切りも 同じ幅に。',bars,next('下の 各区切りを 2等分'))
 if(!merged)return wrap(title,`${m}分の1 が、上に ${a*m/b}こ、下に ${c*m/d}こ。`,bars,next('色の部分を つなぐ','join'))
 return wrap(title,`${m}分の1 が ${answer[0]}こ。小片の 大きさは 同じままです。`,bars,finish())
}
function finish(){return s.phase==='demo'?next('じぶんで うごかす','guide'):typeof launchPath==='function'?next('くりかえし れんしゅうへ','practice'):next('べつの もんだいへ','solo')}
for(const g of goals)register(g,({carry:carryView,division:divisionView,fraction:fractionView})[g.id])


// In-problem mathematical scaffolds are deliberately separate from solo evidence.
function aid(p){
 let figure,text
 if(s.id==='carry'){
  figure=`<div class="tray">${range(10).map(i=>`<b>${i<p.a?dot(i):''}</b>`).join('')}</div><div class="loose">${range(p.b).map(i=>dot('b'+i,true)).join('')}</div>`
  text='あきに はいる ぶんを 下から かぞえよう。10と のこりを あわせよう。'
 }else if(s.id==='division'){
  const share=p.mode==='share'
  figure=`<div class="sample">${range(share?p.d:1).map(()=>`<b>${share?'○':range(p.d).map(i=>dot(i)).join('')} </b>`).join('')}</div>`
  text=share?'ひとりに 1こずつ 配ったところ。何回 配れるかな？':'これで 1組。全部で 同じ組が いくつ 作れるかな？'
 }else{
  figure=band(p.a*p.m/p.b,p.m)+band(p.c*p.m/p.d,p.m,true)
  text=`1本を ${p.m}等分したよ。上下の 色のついた 小片を 数えよう。`
 }
 return `<aside class="aid"><strong>ヒント</strong>　${text}${figure}</aside>`
}
