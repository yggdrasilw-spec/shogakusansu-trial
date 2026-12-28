// Examples are restricted to the reviewed integer pairs in lecture-data.js.
const paperPlace=['一','十','百','千']
const paperTint=[pencilPink,'#fff5cd','#dff2fc','#eae4ff']
const paperX=i=>369-40*i
const paperDigit=(n,i)=>Math.floor(n/10**i)%10
function columnFrame(text,art,extra={}){
 // Speak the value of a numeral, separately from its written column label.
 const digits='ゼロ いち に さん よん ご ろく なな ハチ きゅう'.split(' ')
 const say=n=>{
  if(n===1000)return 'せん'
  if(n<10)return digits[n]
  const h=Math.floor(n/100),t=Math.floor(n/10)%10
  return ['','ひゃく','にひゃく','さんびゃく','よんひゃく','ごひゃく','ろっぴゃく','ななひゃく','はっぴゃく'][h]+
   (t?(t===1?'':digits[t])+'じゅう':'')+(n%10?digits[n%10]:'')
 }
 const speech=text.replace(/答えは/g,'こたえわ、').replace(/位に /g,'位に、').replace(/(\d+)こずつ/g,'$1こずつ、').replace(/一の位/g,'いちのくらい').replace(/十の位/g,'じゅうのくらい')
  .replace(/百の位/g,'ひゃくのくらい').replace(/千の位/g,'せんのくらい')
  .replace(/12組/g,'じゅうにくみ').replace(/13組/g,'じゅうさんくみ').replace(/14組/g,'じゅうよんくみ').replace(/10本/g,'じゅっぽん').replace(/3本/g,'さんぼん').replace(/1本/g,'いっぽん').replace(/1つ/g,'ひとつ')
  .replace(/11こ/g,'じゅういっこ').replace(/10こ/g,'じゅっこ').replace(/1こ/g,'いっこ').replace(/10組/g,'じゅっくみ')
  .replace(/1組/g,'ひとくみ').replace(/2組/g,'ふたくみ').replace(/3組/g,'さんくみ')
  .replace(/4組/g,'よんくみ').replace(/1段/g,'いちだん').replace(/2段目は/g,'にだんめわ、').replace(/2段/g,'にだん')
  .replace(/(\d+)は、?/g,'$1わ、').replace(/(\d+)円/g,(_,n)=>say(+n)+'えん')
  .replace(/(\d+)本/g,(_,n)=>say(+n)+(+n%10===3?'ぼん':[0,6].includes(+n%10)?'ぽん':'ほん'))
  .replace(/\d+/g,n=>say(+n)).replace(/＋/g,'たす').replace(/−/g,'ひく')
  .replace(/×/g,'かける').replace(/＝/g,'わ、').replace(/束/g,'たば')
 return {...frame(text,art,speech),...extra}
}
function accountPaper(a,b,minus,memo,result,focus){
 const len=String(a).length
 let s=line(211,141,390,141)
 for(let i=0;i<len;i++){
  const x=paperX(i)
  s+=box(x-19,4,38,i===3?98:133,paperTint[i],'white',3)+word(x,26,paperPlace[i],19)
  if(i<3)s+=word(x,130,paperDigit(b,i),30)
  s+=word(x,94,paperDigit(a,i),30)
  if(memo[i]!=null){
   if(minus)s+=line(x-12,95,x+11,70,callout,3)
   s+=word(x,57,memo[i],23,callout)
  }
  if(result[i]!=null&&(i<len-1||result[i]))s+=word(x,173,result[i],30,sea)
  if(i===focus)s+=pencilHalo(x-19,33,38,i===3?69:103)
 }
 return s+word(paperX(2)-39,130,minus?'−':'＋',27)
}
// Denominations on the left stay in their own labelled row. Each exchange
// uses exactly ten positions and a single target. No reordering of bystanders.
function pocket(i,j,len){
 return [56+(j%6)*25,(len===4?22:34)+(len-i-1)*(len===4?43:55)+Math.floor(j/6)*20]
}
function counter(i){
 if(i===3)return box(-8,-6,17,16,'#b7a8eb',ink,1)+'<path d="M-8 -6l5 -5h17l-5 5Z M9 -6l5 -5V5L9 10Z" fill="#d1c6f6" stroke="#12394b"/>'
 if(!i)return ball(7,sea)
 if(i===1)return box(-10,-6,20,12,pencilGold,ink,1)+many(4,j=>line(-6+j*4,-6,-6+j*4,6,ink,1))+line(-10,0,10,0,ink,1)
 return box(-9,-9,18,18,i===2?'#add5fa':'#b7a8eb',ink,2)+many(9,k=>{
  const p=1.8*(k-4),width=k===4?.85:.38
  return line(-9,p,9,p,navy,width)+line(p,-9,p,9,navy,width)
 })
}
function countRows(counts,cash,active,preview,minus){
 const len=counts.length
 if(cash)return many(len,i=>{
  const y=pocket(i,0,len)[1]+7
  const n=counts[i],value=10**i
  const mark=preview&&i===active
  const label=value+'円×'+n
  return box(4,y-18,194,39,paperTint[i],i===active?callout:'white',6)+
   word(50,y+8,label,i>=2?17:19)+word(105,y+8,'＝',15)+word(155,y+8,n*value+'円',n*value>=1000?18:20,mark?callout:ink)
 })
 return many(len,i=>{
  const y=pocket(i,0,len)[1]
  let s=box(3,y-12,190,42,paperTint[i],active===i?callout:'white',4)
  s+=word(24,y+14,paperPlace[i],21)
  if(!counts[i])s+=word(101,y+16,0,22,navy)
  s+=many(counts[i],j=>{
   const [x,v]=pocket(i,j,len)
   return at('chip'+i+'-'+j,x,v,counter(i))
  })
  if(preview&&i===active){
   if(minus){
    const [x,v]=pocket(i,counts[i]-1,len)
    s+=pencilHalo(x-12,v-11,24,22)
   }else{
    // Rows of six. Ten are bundled from the right; leave the first one if there are eleven.
    const spare=counts[i]-10
    s+=pencilHalo(44+25*spare,y-10,(6-spare)*25,20)+pencilHalo(44,y+10,(4+spare)*25,20)
   }
  }
  return s
 })
}
function animateExchange(film,animations,{from,to,before,after,cash}){
 const svg=film.querySelector('#filmBoard'),gather=from<to
 const pos=(i,j)=>pocket(i,j,before.length)
 const single=gather?pos(to,before[to]):pos(from,after[from])
 const move=(el,keys)=>animations.push(el.animate(keys,{duration:810,easing:'ease-in-out'}))
 if(cash){
  const arrow=document.createElementNS('http://www.w3.org/2000/svg','g')
  const dy=pos(to,0)[1]-pos(from,0)[1]
  arrow.innerHTML=word(207,pos(from,0)[1]+16,gather?'↑':'↓',25,callout)
  arrow.style.opacity=0
  svg.append(arrow)
  move(arrow,[0,.3,.7,1].map(t=>({transform:'translate(0px,'+(dy*t)+'px)',opacity:t===0||t===1?0:1})))
  return
 }
 if(gather){
  const chip=svg.querySelector('[data-piece="chip'+to+'-'+before[to]+'"]')
  move(chip,[{opacity:0},{opacity:0,offset:.7},{opacity:1}])
 }
 for(let j=0;j<10;j++){
  const index=j+(gather?after[from]:before[to])
  const xy=pos(gather?from:to,index)
  const chip=document.createElementNS('http://www.w3.org/2000/svg','g')
  chip.style.opacity=0
  chip.innerHTML=counter(gather?from:to)
  svg.append(chip)
  const path=[{transform:'translate('+xy[0]+'px,'+xy[1]+'px)',opacity:1},
   {transform:'translate('+single[0]+'px,'+single[1]+'px)',opacity:0}]
  move(chip,gather?path:path.reverse())
  if(!gather)move(svg.querySelector('[data-piece="chip'+to+'-'+index+'"]'),[{opacity:0},{opacity:0,offset:.8},{opacity:1}])
 }
}
function exchangeStory([a,b],cash,minus){
 const op=minus?'−':'＋',plan=paperPlan({a,b,op}),len=String(a).length
 const out=[],memo=[],result=[]
 let counts=Array.from({length:len},(_,i)=>paperDigit(a,i)+(minus?0:paperDigit(b,i)))
 const unit=i=>String(10**i)+(cash?'円':'')
 const push=(text,detail,i,preview=false,extra={})=>{
  const art=countRows(counts,cash,i,preview,minus)+accountPaper(a,b,minus,memo,result,i)
  out.push(columnFrame(text,art+word(200,216,detail,25),extra))
 }
 push(minus?(cash?'お金で 見るよ。上の 数だけ 並べたよ。':'上の 数を 並べたよ。右の 一の位から。'):
  (cash?'同じ お金を あつめたよ。':'同じ 位どうし、あわせて 並べたよ。'),a+' '+op+' '+b,0)
 if(minus)push(a%10+'から 7は ひけないね。十の位は 0。',a===1000?'百の位も 0':'百の位に 3',1)
 for(const step of plan){
  if(step.type==='exchange'){
   const {from,to,after}=step
   if(minus){
    push(cash?unit(from)+'を くずすよ。':unit(from)+'を 1つ ほどくよ。',unit(from)+' → '+unit(to)+' が 10こ',from,true)
    memo[from]=after[from];memo[to]=after[to]
   }else{
    const sum=counts[from]
    push(from===0?'一の位に '+sum+'こ。10こを まとめるよ。':'十の位は 4と 5と、さっきの 1で 10。',from?'4 ＋ 5 ＋ 1 ＝ 10':'6 ＋ '+b%10+' ＝ '+sum,from,true)
    memo[to]=1
   }
   counts=after.slice()
   const desc=minus?(from===len-1?unit(to)+'が 10こに なったよ。':paperPlace[from]+'の位は 1つ わたして 9。'):
    paperPlace[to]+'の位の 小さい 1は、'+unit(to)+'だよ。'
   push(desc,minus?unit(from)+' ＝ '+unit(to)+' × 10':unit(from)+' × 10 ＝ '+unit(to),to,false,{exchange:{...step,cash}})
  }
  if(step.type!=='digit')continue
  const {place:i,answer:n}=step
  if(i===3)continue
  const start=counts[i],sub=paperDigit(b,i)
  result[i]=n
  if(minus)counts[i]=n
  let eq=minus?start+' − '+sub+' ＝ '+n:paperDigit(a,i)+' ＋ '+sub+(memo[i]?' ＋ 1':'')+' ＝ '+n
  if(!minus&&memo[i+1])eq='のこり '+n
  push(minus?paperPlace[i]+'の位は '+eq+'。':paperPlace[i]+'の位に '+n+'を 書くよ。',eq,i)
 }
 const ans=minus?a-b:a+b
 push('答えは '+ans+'。',a+' '+op+' '+b+' ＝ '+ans,-1)
 return out
}

// The original table leaves the units cell blank in the second row.
// The full value (including its zero) is spoken and shown outside the paper.
function productPaper(a,b,k,combine){
 const t=Math.floor(b/10),v=b%10,first=a*v,raw=a*t
 const showSecond=combine||k>=4,showFirst=combine||k>=1
 const sum=combine&&k>=2,writing=combine?k-1:0
 const carry=paperDigit(first,1)+raw%10>=10
 let s=many(3,i=>box(paperX(i)-19,3,38,187,paperTint[i],'white',3)+word(paperX(i),24,paperPlace[i],19))
 const row=(value,j,y,color,skip=0)=>{
  const digits=String(value)
  const start=rowStart(3,digits,j)
  return many(digits.length,l=>2-start-l<skip?'':word(paperX(2-start-l),y,digits[l],26,color))
 }
 s+=row(a,0,52,ink)+row(b,0,82,ink)+word(285,82,'×',24)+line(258,88,389,88)
 if(showFirst)s+=row(first,0,117,navy)
 if(showSecond)s+=!combine&&k===4?word(paperX(1),147,raw%10,26,sea):row(raw,1,147,sea)
 if(!combine&&k===6)s+=word(paperX(0),147,0,26,callout)
 if(!combine){
  const tens=k>=2
  s+=pencilHalo(paperX(tens?1:0)-17,57,34,28)
  if(k===2||k===3)s+=pencilHalo(311,122,36,30)
  if(k>=3&&k<6)s+=line(357,146,381,146,callout,2,'stroke-dasharray="3 5"')
  if(k===2)s+='<path d="M338 60 L353 50 l-7 1 m7-1 v7" stroke="'+callout+'" stroke-width="3" fill="none"/>'
 }else{
  if(k<2)s+=pencilHalo(265,k?121:91,123,30)
  if(sum){
   s+=word(235,144,'＋',24)+line(253,154,390,154)
   const count=Math.min(writing,3)
   s+=many(count,i=>word(paperX(i),183,paperDigit(a*b,i),27,sea))
   if(k<5)s+=pencilHalo(paperX(count-1)-18,92,36,59)
   if(carry&&k>=3)s+=word(286,111,1,18,callout)
  }
 }
 return s
}
function tensrowArt(t,k,places){
 if(places){
  const pieces=k>=2?12*t:24
  const value=k===0?12:pieces
  const shift=k>=3
  let s=word(116,28,k===0?'かけられる数':k===1?'1段目':k===2?'束の 本数':'2段目',22)
  s+=many(3,i=>box(151-i*66,47,62,91,paperTint[i],ink,4)+word(182-i*66,76,paperPlace[i],21))
  s+=many(2,i=>at((k<=1?'value'+k:'scale')+i,182-(i+(shift?1:0))*66,120,word(0,0,paperDigit(value,i),30,sea)))
  if(shift)s+=at('unitZero',182,120,word(0,0,0,28,callout))
  if(k===2)s+=word(116,174,'12 × '+t+' ＝ '+pieces+'本',22)
  if(k===3||k===4)s+=word(116,174,pieces+' × 10 ＝ '+pieces*10,23)
  return s
 }
 // One twelve-dot strip per group. Bind ten strips into a panel
 // of twelve rods. Each rod contains the same ten unit cells.
 let s=word(116,24,k<2?'12こずつ 2組':'12こずつ '+(10*t)+'組',21)
 const bundles=k>=2
 s+=many(bundles?t:2,j=>{
  const y=36+j*(bundles?49:70)
  const start=16
  return box(start-5,y-3,211,bundles?44:53,'white',sea,4)+many(12,i=>{
   const x=start+i*17
   return bundles?at('rod'+j+'-'+i,x,y,box(0,0,13,38,pencilGold,ink,1)+many(9,h=>line(0,3.8*(h+1),13,3.8*(h+1),ink,.75))):
    at('piece'+j+'-'+i,x+6,y+22,ball(7,navy))
  })
 })
 return s
}
function joinedArt(v,k,places){
 const first=v*23
 if(places){
  const x=i=>181-i*66
  let s=word(110,27,'位を そろえる',21)
  for(let i=0;i<3;i++){
   s+=box(x(i)-31,42,62,102,paperTint[i],i===k-2?callout:ink,4)
   if(i<2)s+=word(x(i),77,paperDigit(first,i)*10**i,22,navy)
   if(k>=1)s+=word(x(i),123,paperDigit(230,i)*10**i,22,sea)
   if(k>=2+i)s+=word(x(i),178,paperDigit(first+230,i)*10**i,22)
   if(i===2&&k>=3&&v===4)s+=word(x(i),77,'＋100',19,callout)
  }
  return s+line(16,149,212,149)
 }
 let s=word(115,23,'横に 23こ',22)
 // One row per group, split at ten rows. Each mark represents one unit.
 s+=many(10+v,j=>at('row'+j,18,34+j*10+(j>=10&&k<2?8:0),many(23,i=>box(i*8.6,0,7,8,
  j<10?(k?'#65cbbc':'#e6edef'):'#6b9fe1','none',1))))
 s+=pencilHalo(13,k===0?140:31,206,k===0?v*10+5:k===1?105:106+v*10)
 return s
}
function productStory([a,b],alt,combine){
 const v=b%10,t=Math.floor(b/10),first=a*v,shifted=a*t*10
 const out=[]
 const push=(k,text,eq)=>{
  const art=(combine?joinedArt(v,k,alt):tensrowArt(t,k,alt))+productPaper(a,b,k,combine)
  out.push(columnFrame(text,art+word(200,218,eq,25)))
 }
 if(!combine){
  push(0,'一の位の 2は、12こずつ 2組。','12 × '+b)
  push(1,'12 × 2は 24。1段目だよ。','12 × 2 ＝ 24')
  push(2,'十の位の '+t+'は '+10*t+'。10組ずつ まとめるよ。','12 × '+10*t)
  push(3,'十の束は ぜんぶで '+12*t+'本。','12 × '+t+' ＝ '+12*t+'本')
  push(4,'十の位に '+(12*t%10)+'を 書くよ。','十の束が '+(12*t)+'本')
  push(5,'百の位に '+t+'。一の位は あけるよ。','12 × '+(10*t)+' ＝ '+shifted)
  push(6,'空いた ところは 0。2段目は '+shifted+'。','12 × '+(10*t)+' ＝ '+shifted)
 }else{
  const tens=Math.floor(first/10)
  push(0,'23こずつ '+b+'組。まず '+v+'組の 分。','23 × '+v+' ＝ '+first)
  push(1,'のこりの 10組も あわせるよ。','23 × 10 ＝ 230')
  push(2,'一の位は '+first%10+'。下の 空いた ところは 0。',first%10+' ＋ 0 ＝ '+first%10)
  push(3,tens===9?'十の束が 12本。2を 書いて 百の位に 1。':'十の位は '+tens+' ＋ 3。',tens===9&&alt?'90 ＋ 30 ＝ 100 ＋ 20':tens+' ＋ 3 ＝ '+(tens+3))
  push(4,tens===9?'百の位は 2と くり上げた 1。':'百の位は 2。',tens===9?'2 ＋ 1 ＝ 3':'百が 2こ')
  push(5,'2段を 足すと、ぜんぶで '+a*b+'こ。',first+' ＋ 230 ＝ '+a*b)
 }
 return out
}
