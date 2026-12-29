// Three labelled columns. A row is an interval, not a grid line.
// Keep values in their original units until the final SVG transform.
const x49=i=>99+110*i,y49=i=>163-29*i,days49=['月','火','水']
const count49=['れいこ','いっこ','にこ','さんこ','よんこ','ごこ','ろっこ','ななこ','はっこ','きゅうこ']
const day49=['げつようび','かようび','すいようび']
const say49=(s,art)=>({...frame(s,art,s
 .replace(/([月火水])よう日/g,(_,a)=>day49[days49.indexOf(a)])
 .replaceAll('丸は','まるワ').replaceAll('組に','くみに').replaceAll('1組は','いちくみワ').replaceAll('2組は','にくみワ')
 .replaceAll('その 上の 数','その うえの かず').replaceAll('高さは','たかさワ').replaceAll('回数分','かいすうぶん')
 .replace(/(\d)こ/g,(_,a)=>count49[a]).replaceAll('1組','いちくみ').replaceAll('2組','にくみ')
 .replaceAll('1目もり','ひとめもり').replaceAll('3目もり','さんめもり')
 .replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ').replaceAll('3つ','みっつ')
 .replaceAll('1回','いっかい').replaceAll('2回','にかい').replaceAll('0回','れいかい')
 .replaceAll('表','ひょう').replaceAll('下から','したから').replaceAll('左へ','ひだりへ')
 .replace(/\d/g,n=>+n?num44(+n):'れい')),reveal48:true})
const ring49=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="12" stroke="'+orange45+'" stroke-width="3" fill="none"/>'
const marker49=(x,y,triangle=false)=>triangle?'<polygon points="'+x+','+(y-13)+' '+(x-13)+','+(y+10)+' '+(x+13)+','+(y+10)+'" fill="white" stroke="'+orange45+'" stroke-width="3"/>':dot22(x,y,6,navy)
const pair49=(i,n,t,triangle=false)=>at((triangle?'tri49-':'pt49-')+i,x49(i),y49(n/t),marker49(0,0,triangle))
function chart49(t,focus,tag,cards=false){
 const days=cards?['0回','1回','2回']:days49
 return word(94,22,cards?'カード（まい）':'ボール（こ）',19)+tag+
  (focus>=0?box(x49(focus)-18,39,36,161,'#fff4ce','none',5):'')+
  many(5,i=>word(28,y49(i)+6,t*i,19)+line(46,y49(i),356,y49(i),i?'#9ab2c2':ink,i?1.5:3))+
  line(46,45,46,163)+many(3,i=>line(x49(i),45,x49(i),163,'#9ab2c2',1.5)+word(x49(i),193,days[i],20,i===focus?orange45:ink))
}
function trend49(v,t,triangle=false){
 return many(v.length-1,i=>line(x49(i),y49(v[i]/t),x49(i+1),y49(v[i+1]/t),triangle?orange45:navy,3,triangle?dash23:''))+
  many(v.length,i=>pair49(i,v[i],t,triangle))
}
const guide49=(day,height,up=false)=>line(x49(day),163,x49(day),y49(height),sea,5,trace23('up49'))+
 (up?'':line(x49(day),y49(height),46,y49(height),sea,4,trace23('left49')))
function plotdayStory([d,n],alt){
 const day=days49[d]+'よう日',x=x49(d),y=y49(n/2),v=[4,6,d===1?2:n]
 const lines=alt?['ボールを 2こずつ わくに 入れます。',day+'の たての 線を 見ます。',
 n?'6こは 2こずつ 3つの 組です。':'0こなら、何も つみません。',
 n?'3つ つんだ てっぺんが 6こです。':'0この 高さは 下の 線です。',n?'玉を はずして、点を のこします。':'下の 線に 点を のこします。']:
 ['表を 見ます。'+day+'は '+n+'こです。', '下の '+day+'から 上に たどります。',
 '左の '+n+'から 右へ 線を 引きます。','線の 出会う ところに 点を 打ちます。',
 n?day+'の '+n+'こを 点で しめしました。':'0こでも、水よう日の 点を 打ちます。']
 return lines.map((s,k)=>{
  const top=word(283,22,days49[d]+'　'+n+'こ',21,orange45)
  if(!alt&&!k)return say49(s,word(200,32,'ボールの 数',23)+
   many(3,i=>box(x49(i)-53,54,106,117,i===d?gold45:'white',ink,3)+line(x49(i)-52,108,x49(i)+52,108)+word(x49(i),89,days49[i],23)+word(x49(i),148,v[i]+'こ',24)))
  const group=(i,cx,cy)=>at('basket49-'+i,cx,cy,box(-32,-14,64,28,aqua45,sea,3)+dot22(-13,0,10,sea)+dot22(13,0,10,sea))
  if(alt&&!k)return say49(s,word(200,50,'ボール 2こ',23)+group(0,200,107)+word(200,181,'1目もり',22,sea))
  let art=chart49(2,k?d:-1,top)
  if(alt&&k<4)art+=k===1?'':many(n/2,i=>step48(k===2?3*i:0,group(i,x,148.5-29*i)))
  if(!alt&&k<4)art+=line(x,163,x,45,sea,4,trace23('vertical49'))+(k>=2?line(46,y,356,y,orange45,4,trace23('level49')):'')
  if(k>=3)art+=pair49(d,n,2)+ring49(x,y)
  return say49(s,art)
 })
}
function tickreadStory([t],alt){
 const value=3*t,v=[t,value,2*t],y=y49(3)
 const lines=alt?['ひとわくに '+t+'こ 入れます。','火よう日は 下から 3目もりです。',
 'わくを 3つ ならべます。',t+'こずつ 3つで、'+value+'こです。','点の 高さも '+value+'こです。']:
 ['左の 0と、その 上の 数を 見ます。','1目もりは '+t+'こです。',
 '火よう日の 上の 点を 見つけます。','点から まっすぐ 左へ たどります。','火よう日は '+value+'こです。']
 return lines.map((s,k)=>{
  const top=word(285,22,k===4?'火　'+value+'こ':!k&&!alt?'0の すぐ 上':'1目もり '+t+'こ',19,sea)
  if(alt&&k<4){
   const group=i=>at('packet49-'+i,195,158-49*i,box(-67,-22,134,44,aqua45,sea,5)+many(t,j=>dot22(39*(j-(t-1)/2),0,14,sea)))
   return say49(s,word(200,28,k?'火よう日　3目もり':'1目もり　'+t+'こ',22)+
    many(3,i=>i===0||k>=2?step48(k===2?i*3:0,group(i)):k?box(128,136-49*i,134,44,'none',navy,5,dash23):'')+
    (k===3?word(200,213,t+' × 3 ＝ '+value+'（こ）',22):''))
  }
  let art=chart49(t,k>=2?1:-1,top)
  if(k<2)art+=box(10,121,35,55,'none',orange45,6)+line(54,163,54,134,orange45,5,trace23('tick49'))
  else art+=guide49(1,3,k===2)+ring49(x49(1),y)+(k>=3?box(10,y-12,35,25,'none',orange45,5):'')
  return say49(s,art+trend49(v,t))
 })
}

function twinlinesStory([b],alt){
 const a=6,delta=Math.abs(a-b),high=b>a?'2組':'1組',h=Math.max(a,b)
 const conclusion=delta?high+'が '+delta+'こ 多いです。':'同じ 6こ。差は 0こです。'
 const lines=alt?['火よう日の ボールだけを ならべます。','1組は 6こです。','2組は '+b+'こです。',
  delta?'左から 1こずつ 組に すると、'+delta+'こ あまります。':'1こずつ 組に すると、あまりは ありません。',conclusion]:
  ['丸は 1組、三角は 2組です。','火よう日の 上だけを 見ます。','丸の 高さは 6こです。',
   b===a?'三角も 6こ。丸と かさなります。':'三角の 高さは '+b+'こです。',conclusion]
 return lines.map((s,k)=>{
  const answer=delta?high+'が '+delta+'こ 多い':'差は 0こ'
  if(alt){
   const row=(n,i)=>word(43,83+60*i,(i+1)+'組',21)+many(n,j=>step48(k===i+1?j:0,at('ball49-'+i+'-'+j,92+37*j,76+60*i,
    dot22(0,0,14,i?orange45:navy))))
   return say49(s,word(200,32,'火よう日の ボール',23)+
    (k>=3?many(Math.min(a,b),i=>step48(i,box(76+37*i,55,32,104,shade47,navy,12)))+
    (delta?box(74+37*Math.min(a,b),h===a?55:115,37*delta,42,gold45,orange45,7):''):'')+
    (k>=1?row(a,0):'')+(k>=2?row(b,1):'')+
    (!k?word(200,102,'丸の 1組 と 三角の 2組',21)+marker49(129,141)+marker49(271,141,true):word(200,206,k===4?answer:k===3?'のこり '+delta+'こ':k===2?'2組　'+b+'こ':'1組　6こ',22,sea)))
  }
  const top=marker49(181,15)+word(213,22,'1組',19)+marker49(275,15,true)+word(307,22,'2組',19)
  const parts=chart49(2,k?1:-1,top)+
   (k>=2?line(46,y49(3),209,y49(3),navy,3,trace23('classA')):'')+
   (k>=3?line(46,y49(b/2),209,y49(b/2),orange45,3,trace23('classB')):'')+
   trend49([8,b,2],2,true)+trend49([2,a,8],2)
  const diff=k===4&&delta?line(228,y49(3),228,y49(b/2),ink,4,trace23('diff49'))+
    many(2,i=>line(221,y49(i?3:b/2),235,y49(i?3:b/2),ink,3)):''
  return say49(s,parts+diff+(k>=2?box(191,y49(k===2?3:b/2)-16,36,30,'none',sea,5):'')+
   (k>=2?word(200,220,k===4?answer:k===2?'1組　6こ':'2組　'+b+'こ',20,sea):''))
 })
}
function startstepStory([base,add],alt){
 const y=i=>163-21*i,x=i=>95+108*i
 const values=[base,base+add,base+2*add],total=values[2]
 const lines=alt?['0回の 点は '+base+'まいです。','右へ 1回分、上へ '+add+'まい分 進みます。',
  'もう 1回で、また '+add+'まい ふえます。','はじめの '+base+'まいに、'+add+'まいを 回数分 たします。',
  '2回なら '+total+'まい。点と 同じです。']:
  ['はじめに カードが '+base+'まい あります。','1回に '+add+'まい 入れます。','2回目も '+add+'まい 入れます。',
  base?'はじめの 2まいは、1回だけ 数えます。':'はじめは 0まい。入れた 分だけです。','2回 入れると、ぜんぶで '+total+'まいです。']
 return lines.map((s,k)=>{
  const last=Math.min(k,2)
  const footer=k===4?base+' ＋ '+add+' × 2 ＝ '+total+'（まい）':k===3?base+' ＋ '+add+' × 回数':last+'回　'+values[last]+'まい'
  let art=''
  if(alt){
   art=word(200,22,'カード（まい）',20)+line(50,y(0),50,y(6))+line(50,y(0),358,y(0))+
    many(7,i=>word(28,y(i)+6,i,18)+line(51,y(i),358,y(i),'#a3b9c4',1))+
    many(3,i=>word(x(i),186,i+'回',18)+line(x(i),y(0),x(i),y(6),'#a3b9c4',1))+
    many(last,i=>{
     const u=x(i),w=x(i+1),from=y(values[i]),to=y(values[i+1])
     return line(u,from,w,to,navy,3)+(k<3?
      line(u,from,w,from,sea,4,trace23('across49-'+i))+step48(i===last-1?6:0,line(w,from,w,to,orange45,5)):'')
    })+many(last+1,i=>at('record49-'+i,x(i),y(values[i]),marker49(0,0)))+
    (k===3?ring49(x(0),y(base)):k===4?ring49(x(2),y(total)):'')
  }else{
   art=many(3,i=>{
    const n=i?add:base,fill=i?gold45:aqua45
    return word(x(i),31,i?i+'回目':'はじめ',21)+box(x(i)-49,46,98,125,i<=last?'#fffdf6':'#f3f7f9',i===last?orange45:ink,7)+
     (i<=last?(n?many(n,j=>step48(i===k?j*3:0,at('card49-'+i+'-'+j,x(i),134-j*52,box(-33,-21,66,42,fill,ink,4)+dot22(0,0,7,ink)))):word(x(i),115,'0まい',21)):'')
   })+(k===3?box(x(0)-54,40,108,138,'none',sea,10,'style="stroke-width:4"'):'')
  }
  return say49(s,art+word(200,218,footer,22,sea))
 })
}
