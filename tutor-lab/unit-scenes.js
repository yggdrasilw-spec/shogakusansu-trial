// Reuse showTenths (review-decimal-data.js) and the ten-level fill from
// shousu_sekai.html. Keep the number of units integral up to formatting.
const showTenths=n=>Math.floor(n/10)+"."+n%10
const decimalName=n=>n===10?'1':showTenths(n)
const sayDigit=['ぜろ','いち','に','さん','よん','ご','ろく','なな','はち','きゅう','じゅう']
const sayDecimal=n=>n===10?'いち':'れいてん'+sayDigit[n]
const callout='#98430b'
function revealAt(ms,art){
 return '<g data-end-label="'+ms+'">'+art+'</g>'
}
const moving=(caption,art,spoken)=>({...frame(caption,art,spoken),transfer:true})
function measuredTank(n,left,right,rising=false,ticks=true){
 const tankH=140,wh=(tankH/10)*n,x=200,y=171,h=y-wh
 let art=vessel(x,y,100,tankH+7,wh,rising?{from:0,by:n}:'')
 if(ticks)art+=many(10,i=>line(150,y-14*(i+1),i===9?250:166,y-14*(i+1),ink,2))
 const reading=(left?line(122,h,148,h,sea,3)+word(77,h+7,left,22,sea):'')+
   (right?line(252,h,270,h,callout,3)+word(330,h+7,right,21,callout):'')
 return art+(rising?afterMotion(n>1?1600:760,reading):reading)
}
function milliStory(n,cups){
 const total=100*n,[l,dl]=mlDigits(total),d=10*l+dl,first=n===1
 const ml=total+' mL',unit=d+' dL'
 const sayMl=({1:'ひゃく',5:'ごひゃく',10:'せん'})[n]+'ミリリットル'
 const sayDl=sayDigit[d]+'デシリットル'
 const image=(both,fill=false)=>{
  if(!cups){
   // The tick interval stays visible while we read each 100 mL group.
   const layers=both?many(n-1,i=>line(152,171-14*(i+1),248,171-14*(i+1),navy,1.6,'stroke-dasharray="4 3"')):''
   return measuredTank(n,unit,both?ml:'',fill)+layers
  }
  let art=word(200,23,both?'1ぱい ＝ 100 mL':'1ぱい ＝ 1 dL',22)
  for(let i=0;i<n;i++)art+=vessel(first?200:60+i%5*70,(n===10?93:125)+78*Math.floor(i/5),50,60,54,fill?{cup:true,delay:i*145}:'')
  return art
 }
 const out=[]
 if(first)out.push(frame(cups?'この コップに 1 dL。':'水は ひと目もり。1 dLだよ。',image(false)+word(200,215,unit,26),'この みずは、いちデシリットルだよ。'))
 else out.push(moving(cups?n===5?'同じ コップで 5はい。':'5はいずつで 10ぱい。':n+' dLまで 水を 入れたよ。',image(false,true)+afterMotion(1650,word(200,215,unit,26)),cups?n===5?'おなじ コップで ごはい。':'ごはいずつで じゅっぱい。':sayDl+'まで みずを いれたよ。'))
 if(first)out.push(moving('水は そのまま。100 mLとも よむよ。',image(true)+revealAt(450,word(200,215,ml,26)),'みずは そのまま。ひゃくミリリットルとも よむよ。'))
 const result=unit+' ＝ '+ml
 const note=first?'1 dLと 100 mL。水の かさは 同じ。':n===5?'100 mLが 5つで 500 mL。':'100 mLが 10こで 1000 mL。'
 out.push(moving(note,image(true)+revealAt(520,word(200,215,result,24)),first?sayDl+'と、'+sayMl+'。みずの かさは おなじ。':'ひゃくミリリットルが '+(n===5?'いつつ':'じゅっこ')+'で、'+sayMl+'。'))
 if(l)out.push(frame('10 dLは 1 L。だから 1 Lは 1000 mL。',image(true)+word(200,215,'1 L ＝ 1000 mL',26),'じゅうデシリットルは いちリットル。だから いちリットルは せんミリリットル。'))
 return out
}
function fullLength(y,label){
 return line(30,y,370,y)+line(30,y-6,30,y+6)+line(370,y-6,370,y+6)+box(151,y-15,98,30,'white','none')+word(200,y+7,label,22)
}
function ribbon(n,d,y,h,walk=false){
 let art=box(30,y,340,h,'white',ink,0)
 for(let i=0;i<n;i++){
  const fill=box(30+340*i/d,y,340/d,h,'#7ed9c5',ink,0)
  art+=walk?revealAt(150*i,fill):fill
 }
 return art+many(d-1,i=>line(30+340*(i+1)/d,y,30+340*(i+1)/d,y+h))
}
function decimalStory(n,tape){
 const unit=tape?'m':'L',whole='1 '+unit,first=n===1
 const amount=decimalName(n)+' '+unit
 const voice=tape?'メートル':'リットル'
 const out=[]
 const art=(count,fill=false,read=false)=>tape?
   fullLength(38,whole)+ribbon(count,10,71,53,fill)+
   (count?afterMotion(fill?count*150:0,line(30,141,30+count*34,141,sea,5)+word(200,173,read?amount:'0.1 m が '+count+'こ',23,sea)):''):
   (count===1&&first?
    measuredTank(1,'','')+box(152,31,96,124,'#e6f7ff','none',0)+box(151,157,98,14,'none',callout,0)+
     afterMotion(fill?380:0,word(82,164,'1 dL',22,sea)+line(116,157,148,157,sea,3)+
     line(252,157,270,157,callout,3)+word(329,164,'0.1 L',21,callout)):
    measuredTank(count,count?count+' dL':'',read?amount:'',fill))+
   (count<10?word(299,38,'1 L',22):'')+many(9,i=>line(152,45+14*i,248,45+14*i,navy,1.4,'stroke-dasharray="3 4"'))
 if(first){
  out.push(frame(tape?'この テープは 1 m。':'この 水は 1 L。',tape?fullLength(38,whole)+ribbon(0,1,71,53):measuredTank(10,'','1 L',false,false),tape?'この テープは いちメートル。':'この みずは いちリットル。'))
  const divided=tape?art(0):measuredTank(10,'','1 L')+many(9,i=>line(152,45+14*i,248,45+14*i,navy,1.6))
  out.push(frame('同じ 大きさに 10こに 分けるよ。',divided+word(200,213,'10等分',24),'おなじ おおきさに じゅっこに わけるよ。'))
 }
 const msg=first?'この 一つ分が 0.1 '+unit+'。':'0.1 '+unit+'を '+n+'こ 集めるよ。'
 out.push(moving(msg,art(n,true,first),first?'この ひとつぶんが れいてんいち'+voice+'。':'れいてんいち'+voice+'を '+(n===4?'よんこ':'じゅっこ')+' あつめるよ。'))
 if(tape&&first)return out
 const result=tape?n===10?'もとの 1 mに もどったね。':'4こ分の 長さは 0.4 m。':n+' dLと '+amount+'は 同じ かさ。'
 out.push(frame(result,art(n,false,true)+word(200,213,tape?(n+'こ分 ＝ '+amount):n+' dL ＝ '+amount,24),tape?n===10?'もとの いちメートルに もどったね。':'よんこぶんの ながさは れいてんよんメートル。':sayDigit[n]+'デシリットルと、'+sayDecimal(n)+voice+'は おなじ かさ。'))
 return out
}

// Stacked labels and a common axis adapted from app-87 F and nl.
// A fraction counts parts of one sheet, including in the circular view.
function unitFraction(x,y,n,d,z=26){
 return word(x,y-7,n,z,callout)+line(x-z*.72,y,x+z*.72,y,ink,3)+word(x,y+z+2,d,z,navy)
}
function shareStory([n,d],round){
 const first=n===1,total=d===4?'よん':'ご',label=d+'分の'+n
 function sheet(split,taken=0,move=false,den=d){
  const art=[]
  if(!round)art.push(box(30,53,340,73,'white',ink,0))
  else art.push('<circle cx="200" cy="75" r="65" fill="white" stroke="'+ink+'" stroke-width="2"/>')
  if(split)for(let i=0;i<den;i++){
   const polar=k=>[200+65*Math.sin(k*2*Math.PI/den),75-65*Math.cos(k*2*Math.PI/den)].join(' ')
   const fill=i<taken?'#ffd178':'white'
   const piece=round?'<path d="M200 75 L'+polar(i)+' A65 65 0 0 1 '+polar(i+1)+' Z" fill="'+fill+'" stroke="'+ink+'" stroke-width="2"/>':
    box(30+340*i/den,53,340/den,73,fill,ink,0)
   art.push(move&&i<taken?revealAt(260*i,piece):piece)
  }
  return art.join('')
 }
 const out=[]
 if(first)out.push(frame('この 紙 1まいが もとの 1。',sheet(false)+word(200,195,'1まい',26),'この かみ いちまいが もとの いち。'))
 const split=first?'同じ 大きさに 4つに 分けるよ。':d===4?'こんども 4等分。':'こんどは 5等分。'
 out.push(frame(split,sheet(true)+word(200,195,d+'等分',26,navy),first?'おなじ おおきさに よっつに わけるよ。':'こんどは '+total+'とうぶん。'))
 const unit=sheet(true,1,true)+word(115,192,'一つ分',23)+unitFraction(217,184,1,d)+word(285,192,'まい',21)
 out.push(moving('一つ分は '+d+'分の1まい。',unit,'ひとつぶんは '+total+'ぶんのいちまい。'))
 if(first)out.push(frame('下の 4は 分けた 数。上の 1は ぬった 数。',sheet(true,1)+unitFraction(109,184,1,d)+word(229,175,'ぬった 数',20,callout)+word(229,211,'分けた 数',20,navy),'したの よんは わけた かず。うえの いちは ぬった かず。'))
 else out.push(moving('3つ分で '+label+'まい。',sheet(true,n,true)+revealAt(800,word(115,192,'3つ分',23)+unitFraction(217,184,n,d)+word(285,192,'まい',21)),'みっつぶんで '+total+'ぶんのさんまい。'))
 if(d===5){
  const beside=(offset,den)=>'<g transform="translate('+offset+' 12) scale(.49)">'+sheet(true,3,false,den)+'</g>'
  out.push(frame('同じ 3つ分でも、一つ分が 小さく なったね。',beside(0,4)+beside(200,5)+unitFraction(98,142,3,4)+unitFraction(298,142,3,5)+word(200,210,'同じ 大きさの 紙',21),'おなじ みっつぶんでも、ひとつぶんが ちいさく なったね。'))
 }
 return out
}
function sameMark(n,tape){
 const x=30+34*n,dec=showTenths(n),frac='10分の'+n,first=n===2
 const track=(k,walk=false)=>{
  const end=30+34*k
  let s=tape?ribbon(k,10,92,42,walk):line(30,113,370,113)+many(11,i=>line(30+34*i,102,30+34*i,124))
  if(!tape)for(let i=0;i<k;i++){
   const path='<path d="M'+(30+i*34)+' 108 q17 -37 34 0" fill="none" stroke="'+sea+'" stroke-width="4"/>'
   s+=walk?revealAt(i*155,path):path
  }
  s+=word(30,163,'0',22)+word(370,163,'1',22)
  const flag=tape?line(end,76,end,140,callout,4):'<circle cx="'+end+'" cy="113" r="8" fill="'+callout+'"/>'
  return s+(walk?revealAt(k*155,flag):flag)
 }
 const out=[]
 if(first)out.push(frame(tape?'1の 帯を 10等分するよ。':'0から 1までを 10等分するよ。',track(0)+word(200,44,'10等分',24),tape?'いちの おびを じゅっとうぶんするよ。':'ぜろから いちまでを じゅっとうぶんするよ。'))
 if(first)out.push(moving('一つ分は 0.1。10分の1 とも 書くよ。',track(1,true)+revealAt(510,word(64,51,'0.1',27,sea))+revealAt(1510,unitFraction(64,192,1,10,24)),'ひとつぶんは れいてんいち。じゅうぶんのいち とも かくよ。'))
 const intro=tape?n+'ます分 ぬるよ。':'0から '+n+'つ分 進むよ。'
 const quantity={2:'ふたつ',5:'いつつ',8:'やっつ'}[n]
 out.push(moving(intro,track(n,true)+word(200,38,tape?'ひとますずつ':'ひと目もりずつ',22),tape?sayDigit[n]+'ますぶん ぬるよ。':'ぜろから '+quantity+'ぶん すすむよ。'))
 const a=word(x,51,dec,27,sea)+line(x,59,x,75,sea,2)
 const b=line(x,142,x,151,callout,2)+unitFraction(x,192,n,10,24)
 const reverse=n===8
 out.push(frame(reverse?'分数で '+frac+'。':first?'0.1が 2つで 0.2。':'小数で '+dec+'。',track(n)+(reverse?b:a),reverse?'ぶんすうで じゅうぶんのはち。':first?'れいてんいちが ふたつで れいてんに。':'しょうすうで '+sayDecimal(n)+'。'))
 const name=tape?'同じ はし':'同じ 点'
 out.push(moving((reverse?dec+'も':frac+'も')+' '+name+'だね。',track(n)+(reverse?b:a)+revealAt(500,reverse?a:b),(reverse?'れいてんハチ':'じゅうぶんの'+sayDigit[n])+'も '+(tape?'おなじ はしだね。':'おなじ てんだね。')))
 return out
}
