// Follow a single record through each representation. All examples are
// demonstrations. A playback event never counts as a learner response.
const pieces33=n=>['ぜろこ','いっこ','にこ','さんこ','よんこ','ごこ','ろっこ','ななこ','はっこ'][n]
function fruitrowStory(values,mark){
 const out=[],n=values.filter(v=>!v).length
 function add(k,t,s){
  let g='',counts=[0,0]
  const x=i=>58+i*71,slot=i=>152+54*i,y=v=>mark?134:107+52*v
  for(let r=0;r<(mark?1:2);r++){
   g+=word(65,y(r)+8,r?'ようなし':'りんご',21)+line(120,y(r)-23,120,y(r)+23,sea,4)
   g+=many(4,j=>box(slot(j)-24,y(r)-23,48,46,'#f5fafb','#98adb4',6))
  }
  values.forEach((v,i)=>{
   const j=counts[v]++,moved=k>=2||k===1&&i===0
   const art=fruit(i,v?'pear':'apple',.82)
   if(mark){
    g+=at('fruit'+i,x(i),30,art)
    if(!v&&k>0)g+=at('item'+i,k>=2?slot(j):x(i),k>=2?y(0):71,bead29(0,0,13,sun))
   }else g+=at('item'+i,moved?slot(j):x(i),moved?y(v):33,art)
  })
  if(k===3){
   g+=box(126,y(0)-25,n*54-2,50,'none',red29,6)
   g+=many(n,i=>word(slot(i),y(0)-32,i+1,20))+word(201,218,'りんごは '+n+'こ',24)
  }else g+=word(201,216,mark?'りんご 1こに ● 1つ':'ひとますに 1こ',21)
  out.push(frame(t,g,s))
 }
 add(0,'りんごと ようなしが あるよ。','りんごと ようなしが あるよ。りんごを かぞえるよ。')
 if(mark){
  add(1,'りんごに だけ しるしを つけるよ。','りんごの したにだけ、しるしを つけるよ。')
  add(2,'しるしを ひだりから ならべるよ。','しるしを ひだりから、ひとつずつ ならべるよ。')
 }else{
  const first=values[0]?'ようなし':'りんご'
  add(1,'はじめの '+first+'を '+(values[0]?'した':'うえ')+'の れつへ。','はじめの '+first+'を、'+(values[0]?'した':'うえ')+'の れつへ。')
  add(2,'おなじ なかまは おなじ れつへ。','おなじ なかまは、おなじ れつに、つめて おくよ。')
 }
 add(3,'りんごの れつを かぞえたよ。',(n===3?'いち、に、さん。':'いち、に。')+'りんごは、'+pieces33(n)+'。')
 return out
}

function namegridStory([swap,count],back){
 const ns=[count,2],out=[]
 function add(k,t,s){
  const col=i=>225+93*(swap?1-i:i),ry=i=>80+65*i
  const focus=k===1?0:k===2?1:-1
  let g=word(76,28,'ひょう',21)+word(276,28,'グラフ',21)
  for(let i=0;i<2;i++){
   const active=focus===i,c=i?mint28:sun,name=i?'しかく':'まる'
   const lit=active?'#fff2c9':'white',n=ns[i],x=col(i)
   const onGrid=back||k>i,onTable=!back||k>i
   g+=box(6,ry(i)-27,150,54,lit,active?red29:ink,4)+word(46,ry(i)+7,name,20)
   g+=line(85,ry(i)-27,85,ry(i)+27,ink,2)
   g+=word(121,ry(i)+8,onTable?n+'こ':'□',23)
   g+=box(x-42,143,84,36,lit,active?red29:ink,3)+word(x,168,name,20)
   for(let j=0;j<3;j++){
    g+=box(x-42,109-34*j,84,34,'white',ink,0)
    if(onGrid&&j<n)g+=at('token'+i+j,x,126-34*j,i?box(-12,-12,24,24,c,ink,1):bead29(0,0,13,c))
    if(back&&active&&j<n)g+=word(x+28,133-34*j,j+1,18,sea)
   }
   if(active){
    const end=back?121:x
    g+=line(end,199,end,182,red29,3,trace23('copy'+i))+line(end-7,190,end,182,red29,3)+line(end+7,190,end,182,red29,3)
    if(!n)g+=line(x-41,142,x+41,142,red29,5)
   }
  }
  g+=word(196,221,k===3?'まる '+count+'こ　しかく 2こ':k===0?'1ますに 1こ':k===1?(count?'まるは '+(swap?'右':'左'):'まるは 0こ'):'しかくは '+(swap?'左':'右'),21)
  out.push(frame(t,g,s))
 }
 add(0,back?'グラフから ひょうへ。':'ひょうから グラフへ。',(back?'ぐらふから ひょうへ。':'ひょうから ぐらふへ。')+'ひとますに、いっこです。')
 add(1,count?(back?'まるの れつを 数えて 3こ。':'まるの れつに 下から 3こ。'):'まるは 0こ。れつは からです。','まるは '+(swap?'みぎ。':'ひだり。')+(count?(back?'かぞえると さんこ。':'したから さんこ おきます。'):'ぜろこ。なにも おきません。'))
 add(2,back?'しかくは 2こ。ひょうに 書きます。':'しかくの れつに 下から 2こ。','しかくは '+(swap?'ひだり。':'みぎ。')+(back?'にこと かきます。':'したから にこ おきます。'))
 add(3,'おなじ 名前で 数も ぴったり。','おなじ なまえで みると、かずも ぴったりです。')
 return out
}

function bargapStory([b],books){
 const out=[],low=Math.min(4,b),high=Math.max(4,b),gap=high-low,total=4+b
 const x=i=>132+133*i,y=v=>157-v*20
 function add(k,t,s){
  let g=(books?'':word(60,23,'冊',19))+line(68,157,337,157)
  if(!books)g+=many(4,i=>word(45,y(2*i)+7,2*i,21)+line(66,y(2*i),337,y(2*i),'#7593a1',1))
  for(const [i,n] of [4,b].entries()){
   const c=i?mint28:sky29
   g+=word(x(i),185,(i?'Ｂ':'Ａ')+(k?' '+n+'冊':''),21)
   if(books){
    for(let j=0;j<n;j++){
     const hot=k===2&&j>=low
     g+=at('book'+i+'-'+j,x(i),y(j)-10,box(-35,-9,70,18,hot?sun:c,ink,3)+line(-23,-8,-23,8,ink,2))
    }
   }else{
    g+=box(x(i)-33,y(n),66,20*n,c,ink,0)
    if(k===2&&n>low)g+=box(x(i)-33,y(n),66,20*gap,sun,red29,0)
   }
   if(k===1&&!books)g+=line(x(i),y(n),67,y(n),red29,3,trace23('scan'+i))
  }
  if(books&&k===1)g+=many(4+b,j=>word(x(j<4?0:1),y(j<4?j:j-4)-3,j<4?j+1:j-3,17))
  if(k===2){
   g+=line(92,y(low),305,y(low),red29,3,trace23('pairline'))
   if(books)g+=many(low,j=>line(169,y(j)-10,228,y(j)-10,sea,2,trace23('pair'+j)))
   if(gap&&!books)g+=word(x(b>4?1:0),y(high)+27,'2冊',20)
  }
  if(k===3)g+=box(83,28,231,163,'none',red29,8,'stroke-dasharray="8 4"')
  g+=word(199,217,k===3?'合計　4 ＋ '+b+' ＝ '+total+'冊':k===2?'差　'+high+' − '+low+' ＝ '+gap+'冊':books?'1さつずつ 重ねた 本':'1目もり 2冊',22)
  out.push(frame(t,g,s))
 }
 const books33=['ぜろさつ','','にさつ','','よんさつ','','ろくさつ','','はっさつ','','じゅっさつ']
 add(0,'2組が 借りた 本です。','ふたくみが かりた ほんです。'+(books?'いっさつずつ かさねました。':'ひとめもりは にさつです。'))
 add(1,books?'下から 1さつずつ 数えます。':'棒の 上から 左へ たどります。','えーは よんさつ。びーは '+books33[b]+'です。')
 add(2,gap?'上に 出た 分が ちがいです。':'同じ 高さ。ちがいは 0冊。',(books?'いっさつずつ くみにします。':'ひくい ほうの たかさに せんを ひきます。')+(gap?'うえに でた ぶんは にさつ。':'おなじ たかさ。ちがいは ぜろさつ。'))
 add(3,'合計は 両方を 全部 合わせます。','ごうけいは、りょうほう あわせて '+books33[total]+'です。')
 return out
}

function dayriseStory([v],boxes){
 const out=[],delta=v-4,n=Math.abs(delta),dir=delta>0?'ふえた':delta<0?'へった':'同じ'
 const read=delta>0?'にこ ふえました。':delta<0?'にこ へりました。':'よんこの まま。さは ぜろこです。'
 function add(k,t,s){
  const y=i=>154-i*16,x=i=>boxes?110+i*172:98+112*i
  let g=''
  if(boxes){
   for(const [j,count] of [4,v].entries()){
    g+=word(x(j),184,(j?'火':'月')+' '+count+'こ',22)
    g+=many(count,i=>at('parcel'+j+i,x(j)+(i%2?22:-22),135-Math.floor(i/2)*38,
     box(-20,-18,40,36,k>=2&&i>=Math.min(v,4)?sun:'#f6e2b4',ink,2)+box(-4,-18,8,14,'white',ink,0)))
   }
   if(k>=1)g+=many(Math.min(4,v)/2,i=>line(156,135-i*38,236,135-i*38,sea,3,trace23('matchrow'+i)))
   if(k>=2&&n)g+=box(x(delta>0?1:0)-47,135-(Math.max(v,4)/2-1)*38-21,94,42,'none',red29,4)
   g+=word(200,27,k===0?'とどいた 箱':k===1?'同じ 分を 組に':'組に ならない 分　'+n+'こ',22)
  }else{
   g+=word(107,21,'（こ）',19)+line(60,26,60,154)
   g+=many(5,i=>word(39,y(2*i)+7,2*i,20)+line(56,y(2*i),365,y(2*i),'#95abb5',1))
   const rows=[4,v,8]
   g+=many(2,i=>line(x(i),y(rows[i]),x(i+1),y(rows[i+1]),i?'#91a0ad':ink,4))
   if(k>0){
    g+=line(x(0),y(4),x(1),y(4),navy,5,trace23('day'))
    g+=line(146,y(4)-7,155,y(4),navy,4)+line(146,y(4)+7,155,y(4),navy,4)
   }
   if(k>=2&&n){
    const a=y(4),z=y(v)
    g+=line(x(1),a,x(1),z,red29,5,trace23('rise'))
    g+=word(254,delta>0?a-6:a+27,'2こ',21,red29)
   }
   rows.forEach((val,j)=>{
    g+=bead29(x(j),y(val),8,j===2?'#ddd':sun)
    g+=word(x(j),184,['月','火','水'][j]+(j<2&&k>=2?' '+val+'こ':''),20,j===2?'#637484':ink)
   })
   if(k<3)g+=at('follow',x(k?1:0),y(k===2?v:4),'<circle r="13" stroke="'+red29+'" stroke-width="3" fill="none"/>')
  }
  g+=word(202,218,k===3?(Math.max(4,v)+' − '+Math.min(4,v)+' ＝ '+n+'こ'):k===2?dir:k===1?(boxes?'月と 火を 比べる':'右へ 1日'):'月よう日 から 火よう日',22)
  out.push(frame(t,g,s))
 }
 add(0,'月曜と 火曜の 箱を 比べます。','げつようびと かようびに とどいた はこを、くらべます。')
 add(1,boxes?'同じ 数の 箱を つなぎます。':'月曜の 高さの まま 右へ 1日。',boxes?'おなじ かずの はこを つなぎます。':'げつようびの たかさの まま、みぎへ いちにち。')
 add(2,boxes?(n?'残った 箱は '+(delta>0?'火':'月')+'曜の 2こ。':'どちらも 残りません。'):n?'火曜の 点まで '+(delta>0?'上':'下')+'に 1目もり。':'火曜の 点も 同じ 高さ。','げつようびは よんこ。かようびは '+pieces33(v)+'。'+(boxes?'':n?(delta>0?'うえ':'した')+'に ひとめもり。':'おなじ たかさ。'))
 add(3,n?'月曜から 火曜に 2こ '+dir+'。':'4この まま。差は 0こ。',read)
 return out
}
