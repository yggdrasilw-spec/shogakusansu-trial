// Fraction anchors. A guide stays at the same physical coordinate until
// an explicitly labelled change of reference or a magnified interval.
const mint20='#95e0d1',paper20='#fff4ce'
const guide20=(x,y,v)=>line(x,y,x,v,callout,3,'stroke-dasharray="5 5"')
const qty20=(x,y,n,d,unit)=>unitFraction(x,y,n,d,22)+word(x+38,y+8,unit,22)
function faircutStory(d,chocolate){
 const out=[],size=324/d,how=['','','ふたつ','みっつ','よっつ'][d]
 const add=(t,art,v)=>out.push(moving(t,art,v))
 if(chocolate){
  // Rows are rounds of distribution. Each square moves with its own tray.
  const per=12/d
  function deal(round){
   let art=many(d,j=>box(200+(j-d/2)*88+4,85,80,101,'#f2faf8',sea,9))
   art+=many(12,i=>{
    const j=i%d,r=Math.floor(i/d),given=r<round
    const x=given?200+(j-(d-1)/2)*88-26+27*(r%2):44+26*i
    const y=given?96+27*Math.floor(r/2):27
    return at('bite'+i,x,y,box(0,0,24,24,'#985633','#643218',4)+line(5,5,18,5,'#ffe3bd',2))
   })
   return art
  }
  add('チョコ 1まいを '+d+'人で わけるよ。',deal(0),'ちょこ いちまいを '+['','','ふたり','さんにん','よにん'][d]+'で わけるよ。')
  add('おさらに 1こずつ。',deal(1),'おさらに いっこずつ。')
  add('もう 1こずつ。',deal(2),'もう いっこずつ。')
  add('のこりも くばると、みんな '+per+'こずつ。',deal(per),'のこりも くばると、みんな '+ko19(per)+'ずつ。')
  add('ひとりぶんは 1まいの '+name19(1,d)+'。',deal(per)+revealAt(180,unitFraction(200-(d-1)*44,35,1,d,23)+word(200-(d-1)*44+42,42,'まい',19)+line(200-(d-1)*44,65,200-(d-1)*44,82,callout,4)),'ひとりぶんわ いちまいの '+voice19(1,d)+'。')
  return out
 }
 // Compare left-aligned edges in separate rows so no unequal piece is hidden.
 function strips(bad,aligned){
  let x=38
  return many(d,j=>{
   const w=size+(bad?(j===0?-26:j===1?26:0):0)
   const piece=at((bad?'rough':'fair')+j,aligned?38:x,aligned?31+j*34:74,
    box(0,0,w,32,j===0?sun:paper20,ink,1))
   x+=w
   return piece
  })+(aligned?revealAt(790,guide20(38+size-(bad?26:0),20,40+d*34)):'')
 }
 add('かみを '+d+'つに きったよ。',strips(true,false),'かみを '+how+'に きったよ。')
 add('ひだりを そろえると、はみだすね。',strips(true,true),'ひだりを そろえると、はみだすね。')
 add('こんどは おなじ はばで '+d+'つ。',strips(false,false),'こんどわ おなじ はばで '+how+'。')
 add('こっちは みぎの はしも ぴったり。',strips(false,true),'こっちわ みぎの はしも ぴったり。')
 add('おなじ 大きさに わけた 一つが '+name19(1,d)+'。',strips(false,false)+revealAt(800,point(38+size/2,69)+unitFraction(38+size/2,154,1,d,28)),'おなじ おおきさに わけた ひとつが '+voice19(1,d)+'。')
 return out
}
// app-99 tape and nline. Keep only two scales and mark the centre on both.
function halfmarkStory([n,d,p,q],axis){
 if(p)return beyondHalf20(n,d,p,q,axis)
 const out=[],h=d/2,w=312/d,x=i=>44+i*w,rel=n<h?'＜':n===h?'＝':'＞'
 const tag=rel==='＝'?'ぴったり 半分':n<h?'半分より 短い':'半分より 長い'
 const speak=n===h?'ぴったり はんぶん':n<h?'はんぶんより みじかい':'はんぶんより ながい'
 const marks=(y,count)=>line(44,y,356,y)+many(count+1,i=>line(44+312*i/count,y-9,44+312*i/count,y+9))
 function board(k){
  const result=k>=3
  let art=unitFraction(200,29,1,2,21)
  if(axis){
   art+=marks(78,2)+word(44,56,0,20)+word(356,56,1,20)+at('middle',200,78,ball(7))
   if(k>0)art+=marks(130,d)+guide20(200,87,144)+(k===1?many(h,i=>revealAt(160*i,word(x(i+.5),116,i+1,18,sea))):'')
   if(k>=2)art+=revealAt(150,at('end',x(n),130,ball(8,sun)))
  }else{
   art+=box(44,63,312,25,'white',ink,1)+box(44,63,156,25,paper20,ink,1)
   if(k>0)art+=many(d,j=>box(x(j),111,w,30,k>1&&j<n?mint20:'white',ink,1))
   if(k>=2)art+=revealAt(190,line(x(n),107,x(n),146,sea,5))
   art+=guide20(200,55,150)
  }
  if(k===1)art+=revealAt(520,unitFraction(200,183,h,d))
  if(k===2)art+=unitFraction(x(n),183,n,d)
  if(result)art+=revealAt(200,(n===h?unitFraction(141,184,n,d)+word(200,192,'＝',25)+unitFraction(259,184,1,2):unitFraction(75,184,n,d)+word(134,192,rel,26)+unitFraction(193,184,h,d)+word(246,192,'＝',25)+unitFraction(303,184,1,2)))
  return art
 }
 function add(k,t,v){out.push(moving(t,board(k),v))}
 add(0,axis?'0と 1の 真ん中が 半分。':'リボンを 半分に した しるしだよ。',axis?'ぜろと いちの まんなかが はんぶん。':'りぼんを はんぶんに した しるしだよ。')
 add(1,'同じ 長さを '+d+'等分。半分は '+name19(h,d)+'。','おなじ ながさを '+read19(d)+'とうぶん。はんぶんわ '+voice19(h,d)+'。')
 add(2,axis?'0から '+n+'目もり 進んだ 点だよ。':'左から '+n+'切れ。色の はしを 見てね。',axis?'ぜろから '+read19(n)+'めもり すすんだ てんだよ。':'ひだりから '+read19(n)+'きれ。いろの はしを みてね。')
 if(axis&&n!==h)add(3,name19(n,d)+'は 半分より '+(n<h?'左だね。':'右だね。'),voice19(n,d)+'わ はんぶんより '+(n<h?'ひだりだね。':'みぎだね。'))
 else add(3,name19(n,d)+'は '+tag+'ね。',voice19(n,d)+'わ '+speak+'ね。')
 return out
}

// app-87 nl and ld. A remainder keeps its unit until the next exchange.
function decimalmarkStory([a,b],share){
 if(a>b)return pastOne20(a,b,share)
 const out=[],ten=Math.floor(a*10/b),left=a*10%b,hun=left*10/b,answer=String(a/b)
 const say='れいてん'+sayDigit[ten]+(hun?sayDigit[hun]:'')
 const add=(t,s,v)=>out.push(moving(t,s,v))
 const finish=unitFraction(97,194,a,b,23)+word(251,202,'＝ '+a+' ÷ '+b+' ＝ '+answer,25)
 if(share){
  const people=['','','ふたり','さんにん','よにん','ごにん'][b]
  const cups=(r=0,fine=false)=>{
   const n=fine?left*10:a*10
   let s=word(200,23,(fine?'のこりを 拡大　0.01':'0.1')+'m が '+n+'こ',21)
   s+=many(b,j=>box(200+(j-b/2)*74+2,88,70,55,'#edf8f4',sea,6))
   return s+many(n,i=>{
    const row=Math.floor(i/b),col=i%b,placed=row<r
    const x=placed?200+(col-b/2)*74+6+16*(row%4):200-8*Math.min(n,20)+16*(i%20)
    const y=placed?96+22*Math.floor(row/4):32+22*Math.floor(i/20)
    return at((fine?'fine':'tenth')+i,x,y,box(0,0,14,18,fine?sun:mint20,ink,2))
   })
  }
  add(a+'mを '+b+'人で 同じ 長さに 分けるよ。',many(a,j=>box(47,20+j*39,306,27,mint20,ink,1)+word(200,41+j*39,'1 m',20))+word(200,180,a+' ÷ '+b,27),read19(a)+'めーとるを '+people+'で おなじ ながさに わけるよ。')
  add('どの 1mも 10こに 切るよ。',cups(),'どの いちめーとるも じゅっこに きるよ。')
  add('1人に 0.'+ten+'m。'+(left?'あと 0.'+left+'m あるよ。':'全部 配れたね。'),cups(ten)+revealAt(790,word(200,188,a*10+' ÷ '+b+' ＝ '+ten+(left?' あまり '+left:''),23)),'ひとりに れいてん'+sayDigit[ten]+'めーとる。'+(left?'あと れいてん'+sayDigit[left]+'めーとる あるよ。':'ぜんぶ くばれたね。'))
  if(left){
   add('残った 0.2mを 0.01mずつに 切るよ。',cups(0,true)+word(200,190,'0.2 m ＝ 0.01 m × 20',23),'のこった れいてんにめーとるを れいてんぜろいちめーとるずつに きるよ。')
   add('あと 1人に 5こずつ。0.05mだね。',cups(hun,true)+revealAt(800,word(200,187,'20 ÷ 4 ＝ 5',25)),'あと ひとりに ごこずつ。れいてんぜろごめーとるだね。')
  }
  add('1人分は '+answer+'m。',word(200,39,'1人分',22)+box(37,64,326,64,'#edf8f4',sea)+word(200,105,left?'0.2 ＋ 0.05 ＝ 0.25 m':'0.1 m × '+ten+' ＝ '+answer+' m',23)+finish,'ひとりぶんわ '+say+'めーとる。')
 }else{
  const x=40+320*a/b
  const tape=word(200,24,'1 m',21)+many(b,i=>box(40+i*320/b,35,320/b,32,i<a?mint20:'white',ink,1))
  const rule=(y,px)=>line(40,y,360,y)+many(11,j=>line(40+32*j,y-8,40+32*j,y+8))+
    line(px,y-12,px,y+11,callout,5)
  const marks=tape+guide20(x,67,105)+rule(104,x)+word(40,137,0,20)+word(360,137,1,20)
  add('1mの '+name19(a,b)+'に 色を つけたよ。',tape+qty20(x,123,a,b,'m'),'いちめーとるの '+voice19(a,b)+'に いろを つけたよ。')
  add(left?'0.1mずつでは、目もりの 間だね。':'0.1mずつ 数えると '+ten+'こ。',marks+many(ten,i=>revealAt(i*138,word(56+i*32,92,i+1,18,navy))),left?'れいてんいちめーとるずつでわ、めもりの あいだだね。':'れいてんいちめーとるずつ かぞえると '+ko19(ten)+'。')
  const zoom=tape+line(x,77,200,120,callout,2,'stroke-dasharray="5 5"')+line(x-16,77,40,111,navy,2)+line(x+16,77,360,111,navy,2)+line(x-16,77,x+16,77,navy,5)+rule(120,200)+word(40,171,'0.2',20)+word(360,171,'0.3',20)
  if(left){
   add('0.2mから 0.3mまでを 大きく 見るよ。',zoom,'れいてんにめーとるから れいてんさんめーとるまでを おおきく みるよ。')
   add('0.2mから 0.01mずつ 5つ。',zoom+many(5,i=>revealAt(i*150,word(56+i*32,148,i+1,17,navy)))+word(200,197,'0.2 ＋ 0.05',24),'れいてんにめーとるから れいてんぜろいちめーとるずつ いつつ。')
  }
  add('色の はしは '+answer+'m。長さは 同じだよ。',(left?zoom:marks)+word(left?200:x,155,answer,21,callout)+finish,'いろの はしわ '+say+'めーとる。ながさわ おなじだよ。')
 }
 return out
}

// app-87 tp. Preserve each strip's width (or each glass's capacity)
// when the first recipient's portion is moved onto the unit template.
function threewaysStory([a,b],water){
 const out=[],unit=water?'L':'m',u=water?'りっとる':'めーとる'
 const add=(t,s,v)=>out.push(moving(t,s,v))
 const faq=name19(a,b),say=voice19(a,b)
 const person=['','','','さんにん','よにん'][b]
 const symbol=j=>(water?box(0,0,45,31,j?'#d7ecff':'#77cfef',navy,1):box(0,0,66,32,j?'#fff5d6':mint20,ink,1))+
    (!j?line(10,16,water?35:56,16,sea,4):'')
 function show(k){
  let art=word(200,24,k===2?'しるしの 分を 集める':a+unit+' を '+b+'人で 分ける',21)
  for(let i=0;i<a;i++){
   const x=water?200+(i-(a-1)/2)*110:200-b*33
   const y=water?46:43+i*38
   if(!k){
    art+=water?box(x-22.5,y,45,b*31,'#c7edff',navy,5)+word(x,y+19,1+unit,18):box(x,y,66*b,32,paper20,ink,1)+word(200,y+23,1+unit,21)
   }else for(let j=0;j<b;j++){
    const px=water?x-22.5:x+66*j,py=water?y+31*j:y
    art+=at('share'+i+'-'+j,k===2&&!j?200+(i-a/2)*(water?45:66):px,k===2&&!j?184:py,symbol(j))
   }
  }
  return art
 }
 add(a+unit+'を '+b+'人で 同じ 量ずつに 分けるよ。',show(0),read19(a)+u+'を '+person+'で おなじ りょうずつに わけるよ。')
 add('1'+unit+'ずつ '+b+'等分。'+(water?'一番上が':'一番左が')+' 1人目の 分。',show(1),'いち'+u+'ずつ '+read19(b)+'とうぶん。'+(water?'いちばんうえが':'いちばんひだりが')+' ひとりめの ぶん。')
 add('1人分は '+name19(1,b)+unit+' が '+a+'つ。',show(2),'ひとりぶんわ '+voice19(1,b)+u+'が '+['','ひとつ','ふたつ','みっつ'][a]+'。')
 const step=water?45:66,x=200-step*b/2
 const collected=word(200,27,'ここまでが 1'+unit,21)+line(x,39,x+step*b,39)+many(b,j=>box(x+j*step,54,step,33,'#fff',ink,1))+many(a,i=>at('share'+i+'-0',x+i*step,54,symbol(0)))
 add('1人分の '+(water?'水':'長さ')+'は '+faq+unit+'。',collected+revealAt(800,word(142,158,a+unit+' ÷ '+b+' ＝',25)+qty20(239,150,a,b,unit)),'ひとりぶんの '+(water?'みず':'ながさ')+'わ '+say+u+'。')
 if(water){
  // Same height and depth, b times as wide. Compare a narrow 1 L
  // vessel with b identical vessels joined side by side.
  const tank=(x,count,filled)=>{
   const w=57*count
   return word(x+w/2,26,count+' L',20)+box(x,42,w,b*28,'white',ink,0)+
    (filled?box(x,42+(b-a)*28,w,a*28,'#94d8f5','none',0):'')+
    many(b-1,j=>line(x,70+j*28,x+w,70+j*28,navy,1.5))+
    many(count-1,i=>line(x+(i+1)*57,42,x+(i+1)*57,42+b*28,navy,2,'stroke-dasharray="4 3"'))+
    box(x,42,w,b*28,'none',ink,0)
  }
  const pair=filled=>tank(34,1,true)+tank(136,b,filled)+qty20(47,191,a,b,'L')
  add('同じ 容器を 横に '+b+'つ つなげると '+b+'L。',pair(false),'おなじ ようきを よこに '+(b===3?'みっつ':'よっつ')+' つなげると '+read19(b)+'りっとる。')
  const guide=guideHeight=>line(25,guideHeight,136+b*57+8,guideHeight,callout,3,'stroke-dasharray="6 4"')
  const filled=pair(true)+guide(42+(b-a)*28)
  add('同じ 高さまで 入れると、右は '+a+'L。',filled+revealAt(420,word(136+b*28.5,196,a+' L',24)),'おなじ たかさまで いれると、みぎわ '+read19(a)+'りっとる。')
  add('水の 量は ちがっても、どちらも 満水の '+faq+'。',filled+revealAt(250,word(179,197,a+'L ÷ '+b+'L ＝',21)+unitFraction(284,190,a,b,22)),'みずの りょうわ ちがっても、どちらも まんすいの '+say+'。')
  return out
 }
 const total=word(200,26,'こんどは '+b+unit+' が もと',22)+many(b,j=>{
  const x=200+(j-b/2)*78
  return box(x,48,78,55,j<a?mint20:'#fff',ink,0)+word(x+37,83,1+unit,20)
 })+line(200-39*b,118,200-39*b+78*a,118,sea,5)+word(200-39*(b-a),144,a+unit,20,sea)
 add('こんどは '+b+unit+'全体を 1と 見るよ。',total,'こんどわ '+read19(b)+u+'ぜんたいを いちと みるよ。')
 add(a+unit+'は '+b+unit+'の '+faq+'倍。割合に '+unit+'は つかないよ。',total+revealAt(230,word(120,197,a+unit+' ÷ '+b+unit+' ＝',23)+unitFraction(233,188,a,b,22)+word(270,197,'倍',22)),read19(a)+u+'わ '+read19(b)+u+'の '+say+'ばい。わりあいに '+u+'わ つかないよ。')
 return out
}

// Both ends are beyond half. Match the spaces before counting them.
function beyondHalf20(n,d,p,q,axis){
 const out=[],x=i=>84+i*36
 const row=(y,a,b)=>{
  const m=b,len=288*a/b
  let art=unitFraction(42,y,a,b,21)
  if(axis)art+=line(x(0),y,x(q),y)+many(m+1,j=>line(x(0)+288*j/m,y-9,x(0)+288*j/m,y+9,ink,2))+
     at('mark'+y,x(0)+len,y,ball(8,sun))
  else art+=box(x(0),y-15,288,30,'white',ink,1)+box(x(0),y-15,len,30,y===68?mint20:paper20,ink,1)+
     many(m-1,j=>line(x(0)+288*(j+1)/m,y-15,x(0)+288*(j+1)/m,y+15,ink,2))
  return art
 }
 for(let k=0;k<4;k++){
  const m=n*q/d
  let s=word(228,24,'半分',19)+row(68,k>=2?m:n,k>=2?q:d)+row(132,p,q)+guide20(228,30,158)
  if(k===1)s+=many(d,j=>revealAt(150*j,line(x(2*j+1),51,x(2*j+1),85,sea,3,'stroke-dasharray="3 4"')))
  if(k===2)s+=revealAt(150,unitFraction(146,190,n,d)+word(201,197,'＝',24)+unitFraction(256,190,m,q))
  if(k===3)s+=line(x(p),100,x(m),100,callout,5)+guide20(x(p),100,132)+guide20(x(m),68,100)+
    revealAt(300,unitFraction(140,190,m,q)+word(200,197,'＞',25)+unitFraction(260,190,p,q))
  out.push(moving(['どちらも 半分を こえているね。','上の 一つ分を さらに 半分に。','4分の3と 8分の6は 同じ 位置だよ。','同じ 8等分。上が 1目もり 多いね。'][k],s,
   ['どちらも はんぶんを こえているね。','うえの ひとつぶんを さらに はんぶんに。','よんぶんのさんと はちぶんのろくわ おなじ いちだよ。','おなじ はちとうぶん。うえが ひとめもり おおいね。'][k]))
 }
 return out
}
function pastOne20(a,b,share){
 const out=[],add=(t,s,v)=>out.push(moving(t,s,v))
 const tail=unitFraction(65,190,a,b,24)+word(224,199,'＝ 6 ÷ 5 ＝ 1.2',25)
 if(share){
  const row=(k)=>many(5,i=>box(23+i*72,79,65,70,'#f8fafb',ink,5))+
   many(6,i=>i===5&&k>=2?'':at('full'+i,k&&i<5?30+i*72:29+i*57,k&&i<5?87:23,box(0,0,51,29,mint20,ink,1)+word(25,22,'1m',18)))+
   (k>=2?many(5,i=>at('extra'+i,k===2?314+10.2*i:30+72*i,k===2?23:118,box(0,0,10.2,29,sun,ink,1))):'')
  add('6mを 5人で 分けるよ。',row(0),'ろくめーとるを ごにんで わけるよ。')
  add('1人に 1mずつ。あと 1m。',row(1),'ひとりに いちめーとるずつ。あと いちめーとる。')
  add('残りの 1mを 5等分。',row(2)+word(190,192,'1 ÷ 5 ＝ 0.2',24),'のこりの いちめーとるを ごとうぶん。')
  add('0.2mずつ 足して、1人に 1.2m。',row(3)+revealAt(800,tail),'れいてんにめーとるずつ たして ひとりに いってんにめーとる。')
 }else{
  const strip=k=>word(200,28,'1 m',21)+line(47,37,297,37)+many(6,i=>box(47+i*50,50,50,35,i===5?sun:mint20,ink,1))+
   (k?line(47,115,347,115)+many(13,i=>line(47+i*25,105,47+i*25,125,i%10===0?sea:ink,2))+word(47,148,0,20)+word(297,148,1,20)+guide20(297,38,127):'')
  add('5分の1mを 6つ ならべるよ。',strip(0),'ごぶんのいちめーとるを むっつ ならべるよ。')
  add('5つで 1m。あと 1つ あるね。',strip(1),'いつつで いちめーとる。あと ひとつ あるね。')
  add('1mから 0.1mずつ 2つで 1.2m。',strip(1)+line(347,89,347,123,callout,4)+word(347,148,'1.2',20,callout)+tail,'いちめーとるから れいてんいちめーとるずつ ふたつで いってんにめーとる。')
 }
 return out
}
