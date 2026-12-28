// A mark follows the chosen ball. The answer counts only the balls
// still in the box. With crossing out, the original six places stay put.
const read37=n=>num31(n)||({11:'じゅういち',12:'じゅうに',30:'さんじゅう',33:'さんじゅうさん',50:'ごじゅう',53:'ごじゅうさん',73:'ななじゅうさん'})[n]
function takeoutStory([a,b],cross){
 const rest=a-b,out=[]
 for(let k=0;k<5;k++){
  let g=word(200,26,['はじめ','とる たまに しるし',cross?'せんで けす':'そとへ だす',rest?'のこりに まる':cross?'ぜんぶ けした':'からっぽ','のこった かず'][k],22)
  const y=cross?101:76
  g+=box(33,y-31,334,62,'#edf6fc',ink,10)
  if(!cross&&k>=2)g+=word(55,155,'そと',20)
  for(let i=0;i<a;i++){
   const gone=i>=rest&&k>=2,selected=i>=rest&&k>=1,x=65+i*54
   const outside=!cross&&gone
   const cx=outside?344-(a-1-i)*47:x,cy=outside?149:y
   let face=bead29(0,0,17,gone?'#ecedef':selected?sun:sky29)
   if(selected&&k===1)face+=box(-22,-22,44,44,'none',navy,8,'stroke-dasharray="4 3"')
   if(gone&&cross)face+=line(-18,18,18,-18,ink,4)
   if(!gone&&k>=3)face+=bead29(0,0,24,'none')+word(0,7,i+1,21)
   g+=at('ball37-'+i,cx,cy,face)
  }
  if(!rest&&k>=3)g+=word(200,cross?167:85,'0こ',24)
  g+=word(200,213,[a+'こ',b+'こ とる',a+' − '+b,'のこり '+rest+'こ',a+' − '+b+' ＝ '+rest][k],24)
  const t=['はこに '+a+'こ。',b+'こ とります。',cross?'とった たまに せんを ひきます。':'とった たまは はこの そと。',rest?(cross?'せんの ない たまを かぞえます。':'はこの なかだけ かぞえます。'):'みんな とると 0こ。','のこりは '+rest+'こです。'][k]
  const s=['はこに '+ko34(a)+'。',ko34(b)+' とります。',cross?'とったたまに、せんをひきます。':'とったたまは、箱の外。',rest?(cross?t:'箱の中だけかぞえます。'):'みんな とると ぜろこ。',read37(a)+' ひく '+read37(b)+'。のこりは、'+ko34(rest)+'です。'][k]
  out.push(frame(t,g,s))
 }
 return out
}

// nara: keep neighbouring numbers one apart even when skipping stones.
function stepmarkStory([start,stride],axis){
 const out=[],dir=Math.sign(stride),size=Math.abs(stride),side=dir<0?'ひだり':'みぎ'
 const x=n=>38+(n-7)*54
 for(let k=0;k<5;k++){
  const moves=Math.max(0,Math.min(2,k-1)),now=start+moves*stride
  let g=word(200,28,['はじめの ばしょ',side+'へ '+size+'ずつ','1かいめ','2かいめ','ついた かず'][k],22)
  if(axis)g+=line(22,139,378,139)+line(x(now),111,x(now),132,navy,3)
  for(let i=7;i<=13;i++){
   g+=axis?line(x(i),129,x(i),150):box(x(i)-23,113,46,53,'#e7f2f8',ink,16)
   g+=word(x(i),axis?178:147,i,21)
  }
  if(k>0)g+=line(x(start),96,x(start),axis?133:112,navy,3)
  for(let i=0;i<moves;i++){
   const from=x(start+i*stride),to=from+54*stride
   g+='<path d="M'+from+' 92 Q '+(from+to)/2+' 35 '+to+' 92 l '+(-dir*12)+' -4 M'+to+' 92 l '+(-dir*2)+' -13" fill="none" stroke="'+sea+'" stroke-width="3"/>'
  }
  g+=at('foot37',x(now),104,bead29(0,0,12,sun))
  const n1=start+stride,arrow=dir>0?' → ':' ← '
  g+=word(200,215,k<2?start+'から　0かい':(dir>0?[start,n1,...(moves===2?[now]:[])]:[...(moves===2?[now]:[]),n1,start]).join(arrow),23)
  const t=[start+'から はじめます。','まだ 0かい。',now+'に ついて 1かい。','もう 1かい、'+side+'へ。','2かいで '+now+'に つきました。'][k]
  const s=[read37(start)+'から はじめます。','まだ ぜろかい。'+side+'へ '+(size===2?'ふたつ':'ひとつ')+'ずつ。',read37(now)+'に ついて いっかい。','もう いっかい、'+side+'へ。','にかいで '+read37(now)+'に つきました。'][k]
  out.push(frame(t,g,s))
 }
 return out
}

// The same ten-cell strip as tenpacks. Currency uses the existing coin sprites.
// Only tens may cross the boundary. The units stay in their own compartment.
function takepacksStory([a,d],coins){
 const out=[],add=d>0,t=Math.floor(a/10),ones=a%10,total=a+d,sign=add?'＋':'−'
 const thing=coins?'えん':'こ',unit=coins?'まい':'ほん'
 const coin=n=>'<image x="-19" y="-19" width="38" height="38" href="data:image/png;base64,'+filmDecimal.coins[n]+'"/>'
 for(let k=0;k<5;k++){
  const moved=k>=2,ten=t+(moved?d/10:0)
  let g=word(200,25,[a+thing+'から',coins?'10えんだま 2まいで 20えん':'10の ぼう 2ほんで 20こ',add?'2'+unit+' いれる':'2'+unit+' だす','十の くらい','一の くらいは そのまま'][k],21)
  g+=box(16,38,368,80,'#f4f9ff',ink)+line(308,38,308,118,ink,2)
  for(let i=0;i<t+(add?2:0);i++){
   const chosen=i>=(add?t:t-2),outside=chosen&&(add?!moved:moved)
   const rod=box(-11,-34,22,68,mint28,ink,1)+many(9,j=>line(-11,(j-4)*6.8,11,(j-4)*6.8,j===4?navy:ink,j===4?2.6:1))
   const face=(coins?coin(10):rod)+(chosen&&k===1?box(-19,coins?-23:-37,38,coins?46:74,'none',navy,5,'stroke-dasharray="4 3"'):'')
   const pos=42+40*i
   g+=at('ten37-'+i,pos,outside?158:78,face)
  }
  for(let i=0;i<ones;i++)g+=at('one37-'+i,329+34*(i%2),61+34*Math.floor(i/2),coins?'<g transform="scale(.77)">'+coin(1)+'</g>':box(-10,-10,20,20,mint28,ink,1))
  if(!ones)g+=word(346,85,'0',25)
  if(add?!moved:moved)g+=word(add?170:283,165,add?'たす':'ひく',20)
  if(k===3)g+=word(add?200:70,165,'十は '+ten,20)
  if(k===4)g+=box(312,41,69,74,'none',navy,6,'stroke-dasharray="4 3"')
  const eq=[a+thing,'20'+thing, a+' '+sign+' 20','十が　'+t+' '+sign+' 2 ＝ '+ten,a+' '+sign+' 20 ＝ '+total][k]
  g+=word(200,222,eq,23)
  const t1=[a+thing+' あります。','20は 十が ふたつ。',add?'十を ふたつ たします。':'十を ふたつ ひきます。','十は '+ten+'つ。','一は '+ones+'の まま。'+total+thing+'です。'][k]
  const amount=n=>read37(n)+(coins?'えん':'こ')
  const s=[amount(a)+' あります。','にじゅうは、じゅうが ふたつ。',t1,'じゅうは '+(ten===3?'みっつ':'ななつ')+'。','一の 位は、'+read37(ones)+'の まま。'+amount(total)+'です。'][k]
  out.push(frame(t1,g,s))
 }
 return out
}

// One continuous length. The top arc stays fixed, and the known piece
// drops straight down without changing the positions of the two ends.
function clothpartStory([total,known,leftBlank],marks){
 const out=[],rest=total-known,u=28,x=32,w=total*u
 const left=leftBlank?rest:known
 for(let k=0;k<6;k++){
  const away=k===3||k===4
  let g=arc35(x,w,71,false,'全体 '+total+' cm')
  const question=leftBlank?'□ ＋ '+known:known+' ＋ □'
  for(const [i,n] of [left,total-left].entries()){
   const blank=i===(leftBlank?0:1),origin=x+(i?left*u:0),y=away&&!blank?156:99
   let art=box(0,-22,n*u,44,k===0?'#eef7fc':blank?sky29:sun,ink,1)
   if(marks){
    const count=blank?k===4:away
    g+=many(n,j=>at('segment37-'+(i?left+j:j),origin+j*u,y,box(0,-22,u,44,k===0?'#eef7fc':blank?sky29:sun,ink,1)+(count?word(u/2,7,j+1,19):'')))
    art=''
   }
   if(k>0&&(!marks||!away))art+=word(n*u/2,marks?54:11,(blank&&k<4?'□':n)+' cm',21)
   g+=at('cloth37-'+i,origin,y,art)
  }
  if(k===0&&!marks)g+=word(200,164,'2つの 部分',22)
  if(marks&&k===4)g+=word(x+(leftBlank?rest*u/2:(known+rest/2)*u),161,rest+' cm',20)
  if(away&&(!marks||k===3))g+=word(x+(leftBlank?rest*u/2:(known+rest/2)*u),161,marks?'□ cm':'のこり',20)
  if(marks&&k===0)g+=word(200,161,'1ますは 1 cm',20)
  const eq=[marks?'':'はしから はしまで',leftBlank?'左が □':'右が □',question+' ＝ '+total,total+' − '+known,total+' − '+known+' ＝ '+rest,left+' ＋ '+(total-left)+' ＝ '+total][k]
  if(eq)g+=word(200,212,eq,24)
  const t=['両方で '+total+'cm。','分かるのは '+known+'cm。','図の 左から 式に します。',known+'cmの 方を はずします。','のこりの '+rest+'cmが □です。','もどすと '+total+'cm。'][k]
  const cm=n=>read37(n)+'せんちめえとる'
  const s=[marks?'ひとますは いっせんちめえとる。ぜんぶで じゅうにせんちめえとる。':'りょうほうで '+cm(total)+'。','わかるのは '+cm(known)+'。',(leftBlank?'しかく たす、'+(known===8?'八':read37(known)):read37(known)+' たす しかく')+'。あわせて じゅうに。',cm(known)+'の ほうを はずします。','のこりの '+cm(rest)+'が しかくです。','もどすと '+cm(total)+'。'][k]
  out.push(frame(t,g,s))
 }
 return out
}
