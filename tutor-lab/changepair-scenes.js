// Pair a row with its figure. Lengths are in squares until marked cm.
const say50=(t,art)=>({...frame(t,art,t
 .replaceAll('外まわり','そとまわり').replaceAll('一辺','いっぺん').replaceAll('辺','へん')
 .replaceAll('たては','たてワ').replaceAll('横は','よこワ').replaceAll('下は','したワ')
 .replaceAll('表','ひょう').replaceAll('行','ぎょう').replaceAll('列','れつ').replaceAll('横','よこ')
 .replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('3本','さんぼん').replaceAll('4本','よんほん')
 .replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ').replaceAll('2回','にかい')
 .replaceAll('1組','ひとくみ').replaceAll('□','しかく').replace(/(?<!\d)8cm/g,'ハッセンチメートル').replaceAll('cm','センチメートル')
 .replace(/\d+/g,n=>num44(+n))),reveal48:true})
const cell50=(x,y,w,h,v,active=false)=>box(x-w/2,y-h/2,w,h,active?gold45:'white',ink,1)+word(x,y+7,v,21)
const foot50=t=>word(200,216,t,22,sea)
const squares50=(name,x,y,size,r,c,fill)=>many(r,i=>many(c,j=>at(name+'-'+i+'-'+j,x+j*size,y+i*size,box(0,0,size,size,fill,'#537583',0))))
function rectpairStory([h],alt){
 const w=6-h
 const lines=alt?['今度は たての 数が 上に あります。','上の '+h+'を 見つけます。',
 'そのまま 下へ たどります。','同じ 列の 下は '+w+'です。','たて '+h+'マス、横 '+w+'マスの 組です。']:
 ['たてと 横を 合わせて 6マスです。','左を なぞると、たては '+h+'マスです。',
 '下を なぞると、横は '+w+'マスです。','たてと 横を 同じ 行に 書きます。','たて '+h+'マス、横 '+w+'マスで ひと組です。']
 return lines.map((s,k)=>{
  const x=115+70*h
  if(alt)return say50(s,word(200,27,'長方形（マス）',22)+cell50(78,86,90,52,'たて')+cell50(78,138,90,52,'横')+
   many(3,i=>cell50(185+i*70,86,70,52,i+1,k>0&&i+1===h)+cell50(185+i*70,138,70,52,5-i,k>=3&&i+1===h))+
   (k>=2?line(x+21,84,x+21,141,navy,4,trace23('down50')):'')+
   (k>=3?box(x-34,57,68,110,'none',sea,5,'style="stroke-width:4"'):'')+
   foot50(k>=3?'たて '+h+'　横 '+w:k===1?'たて '+h:k===2?'下へ':'上から 読む'))
  const y=142-32*h
  return say50(s,squares50('pair50',55,y,32,h,w,aqua45)+
   (k>=1?line(53,y,53,142,navy,5,trace23('h50'))+word(28,y+16*h+7,h,21,navy):'')+
   (k>=2?line(55,144,55+32*w,144,orange45,5,trace23('w50'))+word(55+16*w,172,w,22,orange45):'')+
   cell50(271,39,76,38,'たて')+cell50(347,39,76,38,'横')+
   many(3,i=>cell50(271,77+38*i,76,38,i+1,k>=1&&i+1===h)+cell50(347,77+38*i,76,38,i+1===h&&k<3?'':5-i,k>=3&&i+1===h))+
   (k>=3?box(230,55+(h-1)*38,158,44,'none',sea,4,'style="stroke-width:4"'):'')+
   foot50(k>=3?h+' ＋ '+w+' ＝ 6':k===0?'長方形':'たて '+h+(k>=2?'　横 '+w:'')))
 })
}
function sidemoveStory([w],alt){
 const result=w===3?'1マス へる':w===4?'変わらない':'1マス ふえる'
 const lines=alt?['横の 長さだけを 取り出します。','前は 4マスです。','左を そろえて、あとを ならべます。',
  w===4?'右の はしも ぴったりです。':w===3?'前の ほうが 1マス 長いです。':'あとの ほうが 1マス 長いです。',
  '横は '+result+'と わかります。']:
  ['前は たて 2マス、横 4マスです。','たてを 3マスに した 長方形です。','下の 辺を くらべます。',
   '横は 4マスから '+w+'マスです。',w===3?'合わせて 6マスの ままなら、横は 1マス へります。':
   w===4?'横を 同じに すると、合わせて 7マスです。':'横も 1マス のばすと、合わせて 8マスです。']
 return lines.map((s,k)=>{
  const footer=k===4?'横は '+result:k===3?'横　4 → '+w+' マス':k?'たて　2 → 3 マス':'たて 2　横 4'
  if(alt)return say50(s,word(45,78,'前',22)+squares50('oldbar50',90,48,46,1,4,shade47)+
   (k>=1?word(182,38,'4マス',20,navy):'')+
   (k>=2?word(45,154,'あと',19)+squares50('newbar50',90,124,46,1,w,aqua45)+line(88,42,88,176,ink,3):'')+
   (k>=3?line(274,38,274,177,navy,3,dash23)+(w===4?'':box(w===3?228:274,w===3?48:124,46,46,gold45,orange45,0))+
   word(90+23*w,191,w+'マス',19,sea):'')+foot50(k===0?'横の 長さ':k===1?'前の 長さ':k===2?'左を そろえる':footer))
  return say50(s,word(99,28,'前',22)+squares50('old50',45,81,30,2,4,shade47)+word(25,117,2,20)+word(105,172,4,21)+
   (k?word(293,28,'あと',22)+squares50('new50',215,51,30,3,w,aqua45)+word(195,103,3,20):'')+
   (k>=2?line(45,143,165,143,navy,5,trace23('before50'))+line(215,143,215+w*30,143,sea,5,trace23('after50')):'')+
   (k>=3?word(215+15*w,172,w,21):'')+foot50(footer))
 })
}
// Only unit segments on the boundary count. Draw shared seams once, in grey.
function strip50(n,size,x,y,paint,added=false){
 return squares50('strip50',x,y,size,1,n-Number(added),'#eef5fa')+
  many(n,i=>many(2,j=>paint(i,j,x+size*i,y+size*j,x+size*(i+1),y+size*j)))+
  many(2,i=>paint(i,2+i,x+size*n*i,y,x+size*n*i,y+size))
}
const edge50=(id,x,y,u,v,color)=>'<g data-out50="'+id+'">'+line(x,y,u,v,color,6,trace23(id))+'</g>'
function outerjoinStory([n],alt){
 const before=2*n+2,after=before+2
 const lines=alt?['外の 辺を 棒に して ならべます。','右はしの 1本が 中に 入ります。',
  'その 1本を はずします。','新しく 外に 出る 3本を 足します。','1本へって 3本ふえ、差は 2本です。']:
  ['一辺が 1cmの 正方形です。','右の 辺に もう 1まい つなぎます。','つないだ 辺は 中に 入り、外から 1本 へります。',
  '上と 右と 下に、3本 ふえます。','外まわりは '+before+'cmから '+after+'cm。2cm ふえます。']
 return lines.map((s,k)=>{
  const size=59,x=200-size*(n+1)/2
  if(alt){
   const amount=k<2?before:k===2?before-1:after
   return say50(s,word(200,37,'外の 辺　1本 1cm',22)+many(amount,i=>step48(i>=before-1&&k===3?3*(i-before+1):0,
    at((i>=before-1&&k>=3?'extra50-':'rod50-')+i,34+37*i,104,box(-10,-40,20,80,i===before-1&&k===1?gold45:i>=before-1&&k>=3?aqua45:shade47,ink,6))))+
    word(200,177,amount+'本',22)+foot50(k===4?before+' − 1 ＋ 3 ＝ '+after:k===1?'この 1本':k===2?'1本 はずす':k===3?'3本 足す':'はじめ'))
  }
  const count=k>=2?n+1:n
  const art=strip50(count,size,x,81,(i,j,a,b,c,d)=>{
   const fresh=(j<2&&i===n)||j===3&&count>n
   if(fresh&&k<3)return ''
   return edge50('join50-'+j+'-'+(j===3?count:i),a,b,c,d,fresh?sea:j===3&&k===1?orange45:navy)
  },k>=2)
  return say50(s,word(200,31,k===0?n+'まい　1辺 1cm':k===1?'ここに つなぐ':k===2?'中の 辺は 数えない':k===3?'外に 3本':'外の 辺だけ',21)+
   (k?at('tile50',x+n*size+(k===1?35:0),81,box(0,0,size,size,gold45,ink,0)):'')+art+
   (k===2?line(x+n*size,81,x+n*size,140,orange45,4,dash23):'')+
   foot50(k===4?before+'cm → '+after+'cm':k===2?'− 1本':k===3?'＋ 3本':k===1?'右に 1まい':before+'cm'))
 })
}

// Each step adds a horizontal and vertical unit to the stair path.
// The bottom and left sides also each grow by one unit.
function stairgainStory([n,u],alt){
 const rate=4*u,start=rate*n,end=start+2*rate
 const lines=alt?['毎回 同じ 長さずつ ふえる 階だんです。',
  n+'だんから '+(n+2)+'だんまで、2だん ふえます。','外まわりは '+(2*rate)+'cm ふえます。',
  '同じ 長さに 2つに 分けます。','1だんで '+rate+'cmずつ ふえます。']:
  ['一辺 '+u+'cmの 正方形で 作った 階だんです。','下に 1だん つぎ足します。',
   '左と 下が それぞれ 一辺分 のびます。','階だんの 道にも、たてと 横が 一辺ずつ ふえます。',
   '合わせて 4本分。1だんで '+rate+'cm ふえます。']
 return lines.map((s,k)=>{
  if(alt){
   const head=cell50(80,38,122,40,'だんの 数')+cell50(80,78,122,40,'外（cm）')
   const vals=many(3,i=>cell50(179+76*i,38,76,40,n+i,k===1&&i!==1)+cell50(179+76*i,78,76,40,i===1&&k<4?'':start+rate*i,k===2&&i!==1))
   return say50(s,head+vals+(k>=2?box(62,122,276,46,aqua45,sea,3)+
    (k>=3?line(200,122,200,168,ink,4)+many(2,i=>word(131+138*i,153,k===4?rate+'cm':'同じ',21)):
    word(200,153,2*rate+'cm',22)):'')+
    foot50(k===4?2*rate+' ÷ 2 ＝ '+rate+'（cm）':k===3?'2だん分を 半分に':k===2?end+' − '+start+' ＝ '+(end-start):k?'2だん分':'外まわりを 読む'))
  }
  const size=39,x=141,y=44,m=n+Number(k>0),top=i=>x+i*size,side=i=>y+i*size
  let art=many(m,i=>squares50('stairs50-'+i,x,side(i),size,1,i+1,i===n?gold45:shade47))
  for(let i=0;i<m;i++){
   const fresh=i===n
   const straight=fresh&&k>=2?orange45:navy,stair=fresh&&k>=3?sea:navy
   art+=edge50('left50-'+i,x,side(i),x,side(i+1),straight)+
    edge50('base50-'+i,top(i),side(m),top(i+1),side(m),straight)+
    edge50('across50-'+i,top(i),side(i),top(i+1),side(i),stair)+
    edge50('down50-'+i,top(i+1),side(i),top(i+1),side(i+1),stair)
  }
  return say50(s,word(200,27,m+'だん　1辺 '+u+'cm',21)+art+
   (k>=2?word(87,side(n)+27,'＋1本',20,orange45)+word(top(n)+19,side(m)+22,'＋1本',20,orange45):'')+
   (k>=3?word(323,side(n)+27,'＋2本',20,sea):'')+
   foot50(k===4?u+' × 4 ＝ '+rate+'（cm）':k===3?'左・下と 階だんの 道':k===2?'左に 1本、下に 1本':k?'1だん ふえた':'外まわり '+start+'cm'))
 })
}
function stripruleStory([n,u],alt){
 const r=u*2,sum=n*r+r
 const lines=alt?['正方形の まい数と 外まわりの 表です。','上と 下は、1まいに '+r+'cmです。',
  '外まわりから 上と 下の 分を 引きます。','どれも '+r+'cm のこります。これが 両はしです。',
  n+'まいなら、外まわりは '+sum+'cmです。']:
  ['一辺 '+u+'cmの 正方形を '+n+'まい ならべます。','上と 下は 1まいに 2本。'+r+'cmです。',
  'まい数を □に して、上と 下の 分を かけ算に します。','左と 右の '+r+'cmを 1回だけ 足します。',
  '□に '+n+'を 入れると、'+sum+'cmです。']
 return lines.map((s,k)=>{
  const footer=k===4?n+' × '+r+' ＋ '+r+' ＝ '+sum+'（cm）':k===3?'□ × '+r+' ＋ '+r:k===2?'□ × '+r:k===1?'1まいに '+r+'cm':'1辺 '+u+'cm'
  if(alt){
   const labels=['まい数','外まわり','上と 下','両はし']
   const rows=k===0?2:k<3?3:4
   const table=many(rows,j=>cell50(77,29+40*j,124,40,labels[j])+many(3,i=>
    cell50(179+i*80,29+40*j,80,40,[i+1,(i+2)*r,(i+1)*r,r][j],k===4?i+1===n:k===3?j===3:k===2?j===1||j===2:k&&j===2)))
   return say50(s,table+word(200,188,"長さの 単位は cm",18)+foot50(k===0?'外まわりを 見る':k===1?'上と 下　□ × '+r:k===2?'外まわり − 上下の 分':footer))
  }
  const size=78,x=200-size*n/2
  const art=strip50(n,size,x,70,(i,j,a,b,c,d)=>{
   if(!k||(k===1&&i>0)||(j>1&&k<3))return ''
   return edge50('stripedge50-'+j+'-'+i,a,b,c,d,j>1?orange45:navy)
  })
  return say50(s,word(200,25,k===0?n+'まい':k===1?'1まいの 上と 下':k===2?'上と 下だけ':k===3?'両はしを 足す':'外まわり',22)+
   art+many(k<=1?1:n,i=>word(x+size*(i+.5),58,u+'cm',20,navy)+(k?word(x+size*(i+.5),176,u+'cm',20,navy):''))+
   (k>=3?many(2,i=>word(x-38+i*(size*n+76),111,u+'cm',20,orange45)):'')+
   foot50(footer))
 })
}
