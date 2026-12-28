// The vertical coordinate is a quantity in the bar charts, a stack index
// in the dot plots. Never turn a missing observation into a mark at zero.
const people32=n=>n===20?'にじゅうにん':people31(n)
function tickgapStory([top,gaps],split){
 const unit=top/gaps,b=173,h=140/gaps,y=i=>b-i*h
 const out=[]
 function add(k,title,say){
  let g=line(90,b,90,y(gaps))+word(25,28,'人',19)
  for(let i=0;i<=gaps;i++){
   if(i===0||i===gaps||k===3)g+=word(60,y(i)+7,i*unit,21)
   g+=line(83,y(i),231,y(i),ink,2)
  }
  for(let i=0;i<gaps;i++){
   const cy=y(i+.5)
   if(split){
    for(let j=0;j<unit;j++){
     const placed=k>=2||k===1&&i===0
     g+=at('child'+(unit*i+j),placed?108+24*j:268+24*j,cy,bead29(0,0,9,i===0&&k?sun:sky29))
    }
   }else if(k>0&&(k!==1||i===0)){
    g+=box(99,y(i+1)+2,120,h-4,i?mint28:sun,ink,2)
    g+=word(159,cy+7,k===3?unit+'人':(i+1)+'つ目',19)
   }
  }
  if(split)g+=word(310,208,k<2?'● は 1人':unit+'人ずつ',21)
  else g+=word(309,k===1||k===3?y(.5)+7:110,k===0?'0 から '+top:k===1?'この 間':k===2?'間は '+gaps+'つ':'1目もり',21)
  g+=word(135,211,k===3?top+' ÷ '+gaps+' ＝ '+unit+'人':k===2?'同じ 幅が '+gaps+'つ':k===1?'まず ひとつ':'目もりの 拡大',21)
  out.push(frame(title,g,say))
 }
 add(0,'0人から '+top+'人まで。', 'ぜろにんから、'+people32(top)+'まで。'+(split?'たま ひとつが、ひとりです。':'たての めもりを みます。'))
 if(split){
  add(1,'下の ひと区切りに '+unit+'人。','したの ひとくぎりに、'+people32(unit)+'を いれます。')
  add(2,'残りも 同じ 人数ずつ。','のこりも おなじ にんずうずつ、わけます。')
 }else{
  add(1,'線と 線の 間が 1目もり。','せんと せんの あいだが、ひとめもり。')
  add(2,'下から 数えると '+gaps+'目もり。',gaps===4?'したから、ひとつ、ふたつ、みっつ、よっつ。':'したから、ひとつ、ふたつ、みっつ、よっつ、いつつ。')
 }
 add(3,'1目もりは '+unit+'人。',people32(top)+'を、'+num31(gaps)+'とうぶん。ひとめもりは、'+people32(unit)+'です。')
 return out
}

function barcapStory([unit,value],tiles){
 const n=value/unit,b=161,y=i=>b-32*i,out=[]
 function add(k,title,say){
  let g=word(189,23,'（人）',19)+line(157,b,157,y(4))
  for(let i=0;i<=4;i++){
   const hot=k>=1&&i===(tiles&&k===1&&n?1:n)
   if(hot)g+=box(97,y(i)-14,53,28,sun,ink,5)
   g+=word(124,y(i)+7,i*unit,20)+line(151,y(i),385,y(i),i?'#8ea6b5':ink,i?1:3)
  }
  g+=word(46,29,'人数',21)+box(5,42,81,82,'white',ink,3)+box(5,83,81,41,sun,ink,2)
  g+=word(45,71,'Ａ 4人',20)+word(45,111,'Ｂ '+value+'人',20)
  g+=word(216,187,'Ａ',21)+word(323,187,'Ｂ',21)+box(188,y(4/unit),56,128/unit,sky29,ink,0)
  if(tiles){
   if(k===1||k===2)g+=many(k===1?Math.min(1,n):n,i=>at('block'+i,323,y(i+.5),
    box(-28,-15,56,30,sun,ink,1)+word(0,7,unit+'人',19)))
   if(k===3&&n)g+=box(295,y(n),56,n*32,sun,ink,0)
  }else{
   if(k>=1&&k<3)g+=at('sight',k===1?157:323,y(n),bead29(0,0,7,red29))
   if(k>=2)g+=line(157,y(n),351,y(n),red29,3,trace23('top32'))
   if(k>=3&&n)g+=box(295,y(n),56,n*32,sun,ink,0,'data-rise="yes"')
  }
  if(!n&&k>=2)g+=line(295,b,351,b,red29,6)
  g+=word(205,218,k===3?'Ｂ は '+value+'人':k===2?(n? n+'目もり 分':'0 の 線'):'1目もり '+unit+'人',22)
  out.push(frame(title,g,say))
 }
 add(0,'表の Ｂ は '+value+'人。','ひょうの びーは、'+people32(value)+'。ひとめもりは、'+people32(unit)+'です。')
 if(!n){
  add(1,tiles?'積む ものは ありません。':'0は 下の 線。',tiles?'つむものは ありません。':'ぜろは、したの せん。')
  add(2,'Ｂ の 下の 線に 注目。','びーの したの せんを みます。')
  add(3,'0人。棒は 立ちません。','ぜろにん。ぼうは、たちません。')
 }else{
  add(1,tiles?unit+'人で 1段。':'たての 8を 見つけます。',tiles?people32(unit)+'で、いちだん。':'たての はちを みつけます。')
  add(2,tiles?'下から '+n+'段で 8人。':'横へ まっすぐ。ここが 棒の 上。',tiles?'したから、'+num31(n)+'だんで、はちにん。':'よこへ まっすぐ。ここが ぼうの うえ。')
  add(3,tiles?'ひとつの 棒に します。':'0から 印まで のばします。',tiles?'ひとつの ぼうに します。':'ぜろから しるしまで のばします。')
 }
 return out
}
function dotstackStory(values,table){
 const x=v=>42+63*(v-1),n=values.filter(v=>v===3).length,out=[]
 function add(k,title,say){
  const px=i=>42+63*i
  let g=word(353,30,'冊',20)+line(18,151,321,151)+word(353,177,'冊',20)
  if(k>=2)g+=box(x(3)-24,72,48,112,'#fff4d5',red29,5,'stroke-dasharray="5 4"')
  if(table&&k<2)g+=word(352,62,'人',19)
  const seen={}
  for(let i=0;i<5;i++){
   const v=values[i],match=v===3,rank=seen[v]=(seen[v]||0)+1
   g+=line(x(i+1),151,x(i+1),156)+word(x(i+1),178,i+1,21)
   g+=note31(i,px(i),23,v,(table?k>=1:k>=2)&&match)
   const placed=table?k>=2:k>=2||k===1&&i===0
   const active=(table?k>=1:k>=2)&&match
   g+=at('reader'+i,placed?x(v):px(i),placed?161-26*rank:55,bead29(0,0,11,active?sun:sky29))
   if(table&&k<2)g+=box(px(i)-25,4,50,68,'none',k&&match?red29:'#89adba',5)
   if(table&&k===1&&match)g+=word(px(i),98,'✓',24,sea)
  }
  if(k===3&&n)g+=many(n,i=>word(x(3),142-26*i,i+1,18))
  g+=word(194,215,k===3?'3冊の 人は '+n+'人':k===2?'3冊の 列':'● ひとつで 1人',22)
  out.push(frame(title,g,say))
 }
 add(0,'5人が 読んだ 本の 数です。','ごにんが よんだ ほんの かずです。てん ひとつが、ひとり。')
 if(table){
  add(1,n?'表の 3冊に 印を つけます。':'表には 3冊の 人が いません。',n?'ひょうの さんさつに しるしを つけます。':'ひょうには さんさつの ひとが いません。')
  add(2,'点を それぞれの 冊数の 上へ。','てんを それぞれの さっすうの うえへ。')
 }else{
  add(1,'1冊の 人の 点を 1の 上へ。','いっさつの ひとの てんを、いちの うえへ。')
  add(2,'同じ 冊数は 縦に 積みます。','おなじ さっすうは、たてに つみます。よこの さんを みます。')
 }
 add(3,n?'3の 上の 点が '+n+'こ。':'3の 上は 空いています。',(n?'さんの うえの てんを かぞえると、':'さんの うえは あいています。')+'さんさつの ひとは、'+people31(n)+'です。')
 return out
}

function dotspanStory(values,align){
 const rows=[[2,4,4,4,6],values],span=values[4]-values[0],out=[]
 const answer=span<4?'Ｂの 方が せまい':span>4?'Ｂの 方が 広い':'範囲は 同じ'
 function add(k,title,say){
  let g=''
  rows.forEach((row,j)=>{
   const b=57+j*91,x=v=>62+(v-1)*43,lo=row[0],hi=row[4],len=hi-lo
   const lift=align&&k>=2
   if(lift){
    const y=j?141:64
    g+=word(24,y+6,j?'Ｂ':'Ａ',23)+word(185,y-20,lo+'冊 から '+hi+'冊まで',20)
    g+=at('range'+j,62,y,box(0,0,43*len,17,j?sun:mint28,ink,1)+many(len-1,i=>line((i+1)*43,0,(i+1)*43,17,ink,1)))
    g+=word(355,y+16,len+'冊',21)
    if(j)g+=line(62,48,62,173,ink,2,'stroke-dasharray="5 4"')
    return
   }
   g+=word(21,b-11,j?'Ｂ':'Ａ',23)+line(48,b,334,b)+word(370,b+19,'冊',18)
   g+=many(7,i=>line(x(i+1),b,x(i+1),b+4)+word(x(i+1),b+23,i+1,18))
   const ranks={}
   row.forEach((v,i)=>{
    const y=b-10-(ranks[v]||0)*16
    ranks[v]=(ranks[v]||0)+1
    g+=bead29(x(v),y,7.4,k>0&&(v===lo||v===hi)?sun:sky29)
   })
   const start=x(lo),w=43*len
   if(k>=1){
    const a=b+28
    if(align||k>=2)g+=many(2,i=>line(x(i?hi:lo),b+24,x(i?hi:lo),b+36,red29,3))
    if(align)g+=at('range'+j,start,a,box(0,0,w,9,j?sun:mint28,ink,1)+many(len-1,i=>line((i+1)*43,0,(i+1)*43,9,ink,1)))
    else if(k>=2)g+=line(x(lo),a,x(hi),a,red29,3,trace23('width'+j))+many(len+1,i=>line(x(lo+i),a-3,x(lo+i),a+5,red29,2))
    if(k>=2)g+=word(349,b-27,len+'冊',20)
   }
  })
  g+=word(200,216,k===3?answer:k===2?(align?'左を そろえる':'Ｂ  '+values[4]+' − '+values[0]+' ＝ '+span+'冊'):k===1?'最小から 最大まで':'読んだ 本の 数',22)
  out.push(frame(title,g,say))
 }
 add(0,'どちらも 5人。目もりも 同じ。','どちらも ごにん。ほんの さっすうを、おなじ めもりで くらべます。')
 add(1,align?'両はしに 合う 帯を つくります。':'左右の 端の 点に 注目。',align?'りょうはしの てんに あう、おびを つくります。':'ひだりの はしが さいしょう。みぎの はしが さいだい。')
 const books={1:'いっさつ',2:'にさつ',3:'さんさつ',4:'よんさつ',5:'ごさつ',6:'ろくさつ',7:'ななさつ'}
 add(2,align?'帯を 左に よせて 長さを 比べます。':'最大から 最小を 引くと 範囲です。',align?'おびを ひだりに よせて、ながさを くらべます。':'はんいは、さいだい ひく さいしょう。えーは ろく ひく にで よんさつ。びーは '+num31(values[4])+' ひく '+num31(values[0])+'で '+books[span]+'。')
 add(3,span===4?'点の 並びは 違っても 同じ 範囲。':'Ａは 4冊、Ｂは '+span+'冊の 幅。','えーは よんさつ、びーは '+books[span]+'の はば。'+(span===4?'ならびは ちがっても、おなじ はんいです。':span<4?'びーの ほうが せまい。':'びーの ほうが ひろい。'))
 return out
}
