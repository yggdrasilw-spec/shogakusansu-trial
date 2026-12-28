// Same 1 in every example. Reuse the fixed unit and step count of unitTrack.
// Integer cases isolate the whole part, then change only the unit fraction.
function integerStory([whole,d],axis){
 const n=whole*d,first=whole===1,parts=d===2?'ふたつ':'みっつ'
 const board=(cut,count=false)=>unitTrack(n,d,2,axis,cut,count,cut?0:whole,whole)
 const result=word(128,190,whole,31)+word(188,190,'＝',31)+unitFraction(252,179,n,d)
 const one=axis?'0から 1までを':'1まいを'
 const out=[frame(first?(axis?'0から 1まで 進むよ。':'この 板 1まいが 1だよ。'):
  d===2?(axis?'今度は 2まで 進むよ。':'同じ 板を 2まいに したよ。'):'同じ 2を べつの 分数に するよ。',
  board(false)+word(200,191,whole,32))]
 out.push(moving((whole===2?(axis?'1ずつ ':'1まいずつ '):one+' ')+d+'等分するよ。',
  board(true)+revealAt(250,unitFraction(154,180,1,d)+word(235,188,'ずつ',27)),
  (whole===2?(axis?'いちずつ':'いちまいずつ'):(axis?'ぜろから いちまでを':'いちまいを'))+' おなじ おおきさに '+parts+'に わけるよ。'))
 out.push(moving(d+'分の1が '+n+'こ。',board(true,'animate')+revealAt(n*205,word(200,187,whole===1?n+'こ':d+' ＋ '+d+' ＝ '+n,29)),
  fracVoice(1,d)+'が '+(n===6?'ろっこ':sayDigit[n]+'こ')+'。'))
 out.push(frame(whole+'は '+d+'分の'+n+'。',board(true,true)+result,sayDigit[whole]+'は '+fracVoice(n,d)+'。'))
 return out
}

// Group pairs in the entire rectangle, not only the painted part.
// The alternate view groups vertically, keeping exactly the same painted area.
function reductionStory([n,d],columns){
 const first=n===2,steps=[],x=40,w=320,size=n===3?3:2
 const picture=(a,b,groups=false,clean=false)=>{
  const vertical=columns&&b===d,cols=vertical?b/size:b,unit=w/cols
  let s=box(x,35,w,76,'white',ink,0)+box(x,35,w*a/b,76,mint,ink,0)
  if(!clean){
   s+=many(cols-1,i=>line(x+(i+1)*unit,35,x+(i+1)*unit,111,ink,2))
   if(vertical)s+=many(size-1,i=>line(x,35+76*(i+1)/size,x+w,35+76*(i+1)/size,ink,2))
  }
  if(groups||clean)s+=many(b/size,i=>{
   const cw=w*size/b,px=x+i*cw
   const edge=box(px+2,33,cw-4,80,'none',i<a/size?sea:ink,6)
   const label=word(px+cw/2,24,i+1,22)
   return groups?revealAt(260*i,edge+label):edge+label
  })
  return s
 }
 let a=n,b=d
 do{
  const start=a===n
  if(start)steps.push(frame(first?'色の ついた ところは 6分の2。':'今度は '+d+'分の'+n+'。',picture(a,b)+unitFraction(200,179,a,b)))
  const pair=(columns?'たてに ':'となりの ')+size+'こで 1組。'
  steps.push(moving(start?pair:'次は となりの 2こで 1組。',picture(a,b,true)+unitFraction(200,179,a,b),
   start?(columns?'たてに':'となりの')+(size===3?' さんこで ひとくみ。':' にこで ひとくみ。'):'つぎは となりの にこで ひとくみ。'))
  const g=a/size,h=b/size
  const art=picture(a,b,false,true)
  steps.push(frame('全部で '+h+'組。色は '+g+'組。',art+word(107,164,a+' ÷ '+size+' ＝ '+g,24,callout)+word(107,206,b+' ÷ '+size+' ＝ '+h,24,navy)+unitFraction(289,178,g,h),
   'ぜんぶで '+(h===2?'ふた':sayDigit[h])+'くみ。いろわ '+(g===1?'ひと':'ふた')+'くみ。'))
  a=g;b=h
 }while(a%size===0&&b%size===0)
 const end=picture(a*size,b*size,false,true)+fracSign(200,178,n,d,'＝',a,b)
 steps.push(frame(first?'分子と 分母を 同じ 数で わっても、広さは 同じ。':d===8?'2回 まとめて 2分の1。':'約分して '+b+'分の'+a+'。',end,
  first?'ぶんしと ぶんぼを おなじ かずで わっても、ひろさは おなじ。':d===8?'にかい まとめて にぶんのいち。':'やくぶんして '+fracVoice(a,b)+'。'))
 return steps
}

// Preserve the original cuts of both strips. Compare first positive multiples
// (tsubun, scene 4) or see how many equal subdivisions fit each old piece.
function sameWidth(y,n,d,den,colour,animate=false,count=false){
 const x=84,w=288,m=den/d,k=n*m
 let s=box(x,y-20,w,40,'white',ink,0)+box(x,y-20,w*n/d,40,colour,ink,0)
 for(let i=1;i<den;i++){
  const p=x+i*w/den
  const mark=line(p,y-20,p,y+20,ink,2)
  s+=animate&&i%m?revealAt(i*85,mark):mark
 }
 const labels=(count?many(k,i=>word(x+(i+.5)*w/den,y+8,i+1,21)):'')+unitFraction(38,y,k,den,23)
 return s+(animate?revealAt(den*85,labels):labels)
}
function commonStory([n,d,p,e],multiples){
 let L=d
 while(L%e)L+=d
 const a=L/d,b=L/e,first=e===3,steps=[]
 const pair=(up,low,live=0)=>sameWidth(45,n,d,up,mint,live===1,up!==d)+sameWidth(126,p,e,low,lemon,live===2,low!==e)
 const bars=pair(d,e)
 const result=pair(L,L)
 if(multiples){
  const row=(y,v,selected)=>word(68,y+8,v+'の 倍数',22)+many(L/v+1,i=>{
   const value=v*(i+1),cx=162+i*60
   const s=(value===L&&selected?halo(cx-24,y-22,48,44):'')+word(cx,y+9,value,26)
   return selected?s:revealAt(250*i,s)
  })
  steps.push(frame('分母の '+d+'と '+e+'を 見るよ。',bars+word(200,203,d+' と '+e,30,navy)))
  steps.push(moving('小さい 順に 倍数を ならべるよ。',row(52,d,false)+row(126,e,false)))
  steps.push(frame('はじめて 同じに なるのは '+L+'。',row(52,d,true)+row(126,e,true)+word(200,202,'分母を '+L+'に',26),'はじめて おなじに なるのは '+(L===12?'じゅうに':sayDigit[L])+'。'))
 }else{
  steps.push(frame(first?'同じ 長さを 半分と 3等分に したよ。':'分け方の ちがう 2本の 帯だよ。',bars,first?'おなじ ながさを はんぶんと さんとうぶんに したよ。':'わけかたの ちがう にほんの おびだよ。'))
  // Keep the new cuts visible before naming either part of the fraction.
  const scale=(num,den,f)=>unitFraction(75,191,num,den,23)+word(126,199,'＝',25)
   +word(201,184,num+' × '+f,22,callout)+line(164,191,238,191)+word(201,216,den+' × '+f,22,navy)
   +word(269,199,'＝',25)+unitFraction(322,191,num*f,den*f,23)
  const split=(v,c)=>v+'は どの 1切れも '+c+'等分。'
  steps.push(moving(split('上',a),pair(L,e,1)+revealAt(1150,scale(n,d,a)),
   'うえは どの ひときれも '+(a===3?'みっつ':'ふたつ')+'に わけるよ。'))
  steps.push(moving(b===1?'下は もう 同じ はば。':split('下',b),pair(L,L,2)+revealAt(1150,b===1?word(200,202,'そのまま 4等分',28):scale(p,e,b)),
   b===1?'したは もう おなじ はば。':'したは どの ひときれも ふたつに わけるよ。'))
 }
 steps.push(frame(first?'同じ はばに そろえるのが 通分だよ。':'分母が '+L+'に そろったよ。',result+word(200,201,first?'通分':'ひと切れの はばは 同じ',25),
  first?'おなじ はばに そろえるのが つうぶんだよ。':'ぶんぼが '+(L===12?'じゅうに':sayDigit[L])+'に そろったよ。'))
 return steps
}

// A fixed reference. Change the lower amount only. On the alternate line,
// the orange path starts at zero and can end before, at or after the marker.
function orderStory([n,d,p,e],axis){
 const steps=[],op=p===1?'＞':p===2?'＝':'＜',cut=180
 const graphic=(converted,animate=false)=>{
  if(!axis)return sameWidth(45,n,d,converted?e:d,mint,animate,converted)+sameWidth(126,p,e,e,lemon,false,true)+line(cut,20,cut,150,sea,3,'stroke-dasharray="5 5"')
  const x=50,y=104,w=300
  let s=line(x,y,x+w,y)+many(7,i=>line(x+i*50,y-8,x+i*50,y+10))
  s+=word(x,y+35,0,22)+word(x+w,y+35,1,22)
  s+=unitFraction(150,36,converted?2:1,converted?6:3,22)+line(150,66,150,95,sea,4)+at('mark',150,y,ball(7,sea))
  if(!converted)s+=line(x,149,x+50,149,callout,5)+unitFraction(x+25,189,1,6,22)
  if(converted)s+=many(p,i=>{
   const path='<path d="M'+(x+i*50)+' 104 q25 50 50 0" fill="none" stroke="'+callout+'" stroke-width="4"/>'
   return animate?revealAt(i*350,path):path
  })+(animate?revealAt(p*350,line(x+p*50,108,x+p*50,135,callout,4)+unitFraction(x+p*50,169,p,e,22)):line(x+p*50,108,x+p*50,130,callout,4)+word(x+p*50,153,p+'歩',21))
  return s
 }
 const start=axis?'1歩は 6分の1。上の しるしは 3分の1。':p===1?'同じ 長さの 帯を 使うよ。':'上の 帯は 3分の1の まま。'
 steps.push(frame(start,graphic(false),axis?'いっぽは ろくぶんのいち。うえの しるしは さんぶんのいち。':start))
 steps.push(moving(axis?'0から '+p+'歩。':'上の 3分の1は 6分の2。',graphic(true,true),axis?'ぜろから '+['','いっぽ','ニホ','さんぽ'][p]+'。':'うえの さんぶんのいちは ろくぶんのに。'))
 const relation=p===1?'より 大きい':p===2?'と 同じ':'より 小さい'
 const cap='3分の1は 6分の'+p+relation+'。'
 steps.push(frame(cap,graphic(true)+fracSign(axis?283:200,191,n,d,op,p,e)))
 return steps
}
