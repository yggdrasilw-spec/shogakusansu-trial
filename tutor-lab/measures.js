const waterBlue='#69c9f0'
const vessel=(x,y,w,h,depth,flow='')=>{
 const level=depth>0?box(0,-depth,w,depth,waterBlue,'none',0)+line(0,-depth,w,-depth,navy,2):''
 const water=flow?.cup?`<g data-cup-delay="${flow.delay}">${level}</g>`:typeof flow==='object'?`<g data-rise="${flow.from}" data-steps="${flow.by}">${level}</g>`:flow?`<g data-flow="${flow}" style="transform:scaleY(${flow==='out'?0:1})">${level}</g>`:level
 return `<g transform="translate(${x-w/2} ${y})">${water}<path d="M0 ${-h}V0H${w}V${-h}" stroke="${ink}" fill="none" stroke-width="3" stroke-linecap="round"/></g>`
}
// A frame always has a complete static endpoint. Playback adds just the
// transition. The changing depths use one volume fraction on both sides.
const afterMotion=(delay,svg)=>delay?'<g data-end-label="'+delay+'">'+svg+'</g>':svg
function animateTransfer(root,animations){
 for(const el of root.querySelectorAll('[data-end-label]')){
  animations.push(el.animate([{opacity:0},{opacity:1}],{delay:Number(el.dataset.endLabel),duration:120,fill:'backwards'}))
 }
 const options={duration:1380,easing:'ease-in-out'}
 for(const el of root.querySelectorAll('[data-flow]')){
  const out=el.dataset.flow==='out'
  animations.push(el.animate([{transform:out?'scaleY(1)':'scaleY(0)'},{transform:out?'scaleY(0)':'scaleY(1)'}],options))
 }
 for(const el of root.querySelectorAll('[data-cup-delay]')){
  animations.push(el.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{delay:Number(el.dataset.cupDelay),duration:175,fill:'backwards'}))
 }
 for(const el of root.querySelectorAll('[data-rise]')){
  const steps=Number(el.dataset.steps)
  animations.push(el.animate([{transform:'scaleY('+Number(el.dataset.rise)+')'},{transform:'scaleY(1)'}],{duration:steps>1?1600:760,easing:'steps('+steps+',end)'}))
 }
 for(const el of root.querySelectorAll('[data-stream]'))animations.push(el.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.87},{opacity:0}],options))
}
function transferWater(q,small){
 const {shapes,common,height,more}=vesselMath
 const result=more(q),first=q[0]===1
 const conclusion=result==='same'?'おなじ かさ':result==='0'?'あ が おおい':'い が おおい'
 const out=[]
 const tag=(i,x,y)=>word(x,y,i?'い':'あ',22)
 const setup=k=>{
  let art=''
  for(const [i,v] of q.entries()){
   const x=i?294:106,shape=shapes[i],h=height(v,shape.width)
   const active=i===k-1,full=i>=k
   if(!k){
    art+=tag(i,x-76,119)+vessel(x,197,shape.width*1.86,shape.wall*1.58,h*1.58)
    continue
   }
   art+=tag(i,x-76,90)+vessel(x,120,shape.width*1.7,shape.wall,active||full?h:0,active?'out':'')
   art+=box(x-6,121,12,10,ink,ink,2)
   if(active)art+=line(x,133,x,211,waterBlue,7,'data-stream="1" opacity="0"')
   art+=vessel(x,214,common.width*1.7,common.wall,full?0:height(v,common.width),active?'in':'')
  }
  if(!k)art+=line(47,197-height(q[0],shapes[0].width)*1.58,363,197-height(q[0],shapes[0].width)*1.58,'#ad4305',2,'stroke-dasharray="6 6"')
  return art
 }
 out.push(frame(first?'あ は ほそくて、い は ふといね。':q[0]===2?'あ の 水を ふやしたよ。':'あ に もう 1ぱい たしたよ。',setup(0)))
 if(first)out.push(frame(small?'おなじ 小さな コップで なんばいぶんか みるよ。':'あ の 水が たかいね。おなじ いれものに うつすよ。',setup(0)+point(106,174)))
 if(!small){
  if(first)out.push(frame('下に おなじ コップを おいたよ。',setup(-1)))
  for(let i=0;i<2;i++)out.push({...frame(first?['あ の 水を したへ。','い も ぜんぶ うつすよ。'][i]:['あ を うつすよ。','い の 水も。'][i],setup(i+1)),transfer:true})
 }else{
  for(let j=0;j<2;j++){
   let display=''
   q.forEach((v,i)=>{
    const x=i?294:106
    display+=tag(i,x,32)
    if(i<=j){
     for(let t=0;t<v;t++)display+=at('cup'+i+t,x+(t-(v-1)/2)*50,150,vessel(0,0,40,55,42))
     display+=word(x,192,['','1ぱい','2はい','3ばい'][v],24)
    }else display+=vessel(x,150,shapes[i].width*1.7,shapes[i].wall,height(v,shapes[i].width))
   })
   out.push(frame((j?'い':'あ')+' は '+['','1ぱい','2はい','3ばい'][q[j]]+'。',display))
  }
 }
 let final=word(200,214,conclusion,26)
 if(small){
  q.forEach((v,i)=>{
   final+=tag(i,44,62+i*82)
   for(let t=0;t<v;t++)final+=at('cup'+i+t,112+t*78,78+i*82,vessel(0,0,40,55,42))
  })
 }else{
  // Same enlargement for both receivers.
  const y=175,s=1.86
  q.forEach((v,i)=>{
   const x=i?294:106
   final+=tag(i,x,38)+vessel(x,y,common.width*s,common.wall*s,height(v,common.width)*s)
  })
  final+=line(34,y-height(q[1],common.width)*s,366,y-height(q[1],common.width)*s,'#983b04',2,'stroke-dasharray="6 5"')
 }
 const reason=small?'コップを ならべると、':result==='same'?'水の たかさが そろった。':first?'あ の 水が たかくても、':'おなじ いれものだと、'
 out.push(frame(reason+conclusion+'ね。',final))
 return out
}

function litreMeasure(n,strip){
 const out=[]
 const picture=(qty,done=false,prev=qty)=>{
  const delay=qty===prev?0:strip?(qty-prev)*195:qty-prev>1?1600:760
  const [litres,left]=litreParts(qty)
  const unitText=litres?'1 L'+(left?' '+left+' dL':''):qty+' dL'
  let art=''
  if(strip){
   const origin=27
   for(let i=0;i<12;i++){
    const extra=i>=10,x=origin+(i%5)*53+(extra?275:0),y=i<5?80:i<10?139:110
    if(!extra||i<qty)art+=at('dipper'+i,x,y,vessel(0,0,36,43,i<qty?37:0,i>=prev&&i<qty?{cup:true,delay:(i-prev)*195}:''))
   }
   art+=box(3,25,260,128,'none',sea,14)+afterMotion(delay,word(133,179,qty<10?'あと '+(10-qty)+(qty===9?'ぱい':'はい'):'10ぱい ＝ 1 L',20,sea))
   if(qty>10)art+=afterMotion(delay,word(331,142,(qty-10)+'はい',22))
  }else{
   for(let i=0;i<(qty>10?2:1);i++){
    const x=qty>10?95+200*i:194
    const level=i?qty-10:Math.min(10,qty)
    const start=Math.min(level,Math.max(0,prev-10*i))
    let jar=vessel(0,0,108,150,level*14,start<level?{from:start/level,by:level-start}:'')
    for(let j=1;j<=10;j++){
     jar+=line(-53,-j*14,-53+(j%5?15:106),-j*14,ink,j%5?2:1.5)
     if(j===10||j===5)jar+=word(-78,6-j*14,j,18)
    }
    if(level!==10)jar+=afterMotion(delay,word(78,6-14*level,level,21,navy))
    art+=at('jar'+i,x,178,jar)
   }
   art+=word(200,20,'ひと目もり　1 dL',19)
  }
  return art+afterMotion(delay,word(200,217,done&&litres?qty+' dL ＝ '+unitText:qty+' dL',25))
 }
 if(n===9){
  out.push(frame('この 1ぱいが 1 dL。',vessel(200,152,90,104,96)+word(200,202,'1 dL',28),'この いっぱいが いちデシリットル。'))
  out.push({...frame(strip?'おなじ コップを 10こ ならべるよ。':'1ぱいで、ひと目もり ふえるよ。',picture(1,false,0),strip?'おなじ コップを じゅっこ ならべるよ。':'いっぱいで、ひとめもり ふえるよ。'),transfer:true})
  out.push({...frame('9はいで 9 dL。あと 1ぱいで 10ぱい。',picture(9,false,1),'きゅうはいで きゅうデシリットル。あと いっぱいで じゅっぱい。'),transfer:true})
 }else if(n===10){
  out.push(frame('9 dLに もう 1ぱい。',picture(9),'きゅうデシリットルに もう いっぱい。'))
  out.push({...frame('10ぱいで ぴったり。',picture(10,false,9),'じゅっぱいで ぴったり。'),transfer:true})
  out.push(frame('10 dLを 1 L とも よぶよ。',picture(10,true),'じゅうデシリットルを いちリットルとも よぶよ。'))
 }else{
  out.push(frame('10 dLで 1 L。',picture(10,true),'じゅうデシリットルで いちリットル。'))
  out.push({...frame('さらに 2はい。',picture(n,false,10)),transfer:true})
  out.push(frame('10 dLと 2 dLで、1 L 2 dL。',picture(n,true),'じゅうデシリットルと にデシリットルで、いちリットル にデシリットル。'))
 }
 return out
}

function dayMean(values,divide){
 const {sum,avg,n}=readingMean(values),missing=n===2,zero=values[1]===0
 const title=missing?'火曜は 記録なし':zero?'火曜は 0ページ':'読んだ ページ数'
 const note=missing?'火曜は 記録なし。記録のある 2日で くらべるよ。':zero?'0も 記録だよ。3日分だね。':'1まいが 1ページ。3日分を ならすよ。'
 const days=['月','火','水'],cx=i=>76+124*i
 const blocks=values.flatMap((q,i)=>Array.from({length:q||0},(_,j)=>({i,j})))
 const destinations=values.flatMap((q,i)=>q===null?[]:Array.from({length:Math.max(0,avg-q)},(_,j)=>({i,j:q+j})))
 // Take one top page at a time. Kept blocks never jump between days.
 const movers=blocks.filter(b=>b.j>=avg).reverse()
 if(values[1]!==2)destinations.reverse()
 const render=(moved,pile=false,final=false)=>{
  const flat=moved===movers.length
  let art=word(200,24,pile?'記録のある '+n+'日分':flat?'同じ数に ならすと':moved?'ならしている ところ':title,22)
  for(let i=0;i<3;i++){
   const x=cx(i),q=values[i]
   if(q===null){
    art+=box(x-44,53,88,106,'#f3f4f5','#84939b',6,'stroke-dasharray="4 5"')+word(x,101,'記録',19)+word(x,125,'なし',19)
   }else if(pile){
    art+=box(x-44,49,88,66,'#e6f6f3',sea)+word(x,91,q,29)
   }else{
    art+=line(x-42,159,x+42,159)
    if(!moved&&q===0)art+=word(x,144,0,24)
    if(q||moved){
     const length=q+destinations.slice(0,moved).filter(b=>b.i===i).length-movers.slice(0,moved).filter(b=>b.i===i).length
     art+=afterMotion(moved?770:0,word(x,153-length*13,length,21))
    }
   }
   art+=word(x,pile&&q!==null?140:184,days[i],18)
  }
  if(pile){
   if(!missing)art+=word(138,91,'＋')+word(262,91,'＋')
   art+=word(200,217,values.filter(q=>q!==null).join(' ＋ ')+' ＝ '+sum,24)
  }else{
   for(const b of blocks){
    const step=movers.indexOf(b),p=step>=0&&step<moved?destinations[step]:b
    art+=at('page'+b.i+'-'+b.j,cx(p.i),151-p.j*13,box(-33,-5,66,10,step>=0?'#ffc456':'#81d1be',step>=0?'#a14d00':sea,2))
   }
   if(flat)for(const [x1,x2] of missing?[[24,145],[255,376]]:[[24,376]])art+=line(x1,159-avg*13,x2,159-avg*13,navy,2,'stroke-dasharray="5 4"')
   art+=afterMotion(flat?770:0,word(200,217,final?sum+' ÷ '+n+' ＝ '+avg:flat?'1日あたり '+avg+'ページ':'合計 '+sum+'ページ',23))
  }
  return art
 }
 const out=[frame(note,render(0))]
 if(divide){
  out.push(frame('合計は '+sum+'ページ。',render(0,true)))
  out.push(frame(n+'日分に 同じ数ずつ 分けるよ。',render(movers.length)))
 }else{
  const first=values[1]===2
  const steps=first?[1,2]:[movers.length]
  for(const count of steps){
   const msg=first?(count===1?'月から 火へ、1ページ分 うつすよ。':'もう 1つ。どの日も 4ページ。'):
    missing?'月から 水へ 2ページ分。2日で ならすよ。':'月から 火へ 4ページ分。0の日にも 分けるよ。'
   out.push({...frame(msg,render(count)),transfer:true})
  }
 }
 out.push(frame(sum+'ページを '+n+'日で わると、平均は '+avg+'ページ。',render(movers.length,false,true)))
 return out
}
