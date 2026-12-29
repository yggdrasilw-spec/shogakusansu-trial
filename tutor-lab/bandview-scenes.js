// The same horizontal guide reads a height in a bar chart.
// In a percentage band, two positions determine the width instead.
const tell53=(s,art)=>({...frame(s,art,s.replaceAll('4だん','よんだん').replaceAll('1人','ひとり').replaceAll('1本','いっぽん')
 .replaceAll('1目もり','ひとめもり').replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ')
 .replaceAll('帯は','オビワ').replaceAll('帯','オビ').replaceAll('％','パーセント').replaceAll('4つ','よっつ').replaceAll('次は','ツギワ').replaceAll('区切りは','クギリワ').replaceAll('はばは','ハバワ').replaceAll('とりは','トリワ').replaceAll('ねこは','ネコワ')
 .replaceAll('右は','ミギワ').replaceAll('左は','ヒダリワ').replaceAll('玉','たま').replaceAll('はば','ハバ')
 .replaceAll('20人','にじゅうにん').replaceAll('10人','じゅうにん').replaceAll('0人','れいにん').replaceAll('2人','ふたり').replace(/\d+/g,n=>number51(+n))),reveal48:true})
const bandX53=p=>40+3.2*p
const colors53=[shade47,gold45,aqua45],shapes53=['●','◆','▲'],sounds53=['丸','ひし形','三角']
function bartopStory([u,a,b,c,j],alt){
 const heights=[a,b,c],h=heights[j],value=u*h,target=['ねこ','いぬ','とり'][j],x=i=>120+i*99,y=i=>158-i*30
 const lines=['すきな 動物です。1目もりは '+u+'人です。',target+'の 名前を 見ます。',
  h?(alt?'ぼうを 横の 線で 区切ります。':'名前から 上へ。ぼうの 先で 止まります。'):'ぼうが のびて いません。0の 線に 注目です。',
  h?(alt?'1だんに '+u+'人ずつ。'+h+'だん あります。':'左へ まっすぐ たどります。'):alt?'いぬには 4だん。ねこには 1だんも ありません。':'名前の 上は、0の 位置です。',
  target+'を えらんだのは '+value+'人です。']
 return lines.map((s,k)=>{
  let art=word(218,24,'すきな 動物',21)+word(30,21,'人',18)+line(59,y(0),59,y(4),ink,3)
  for(let i=0;i<=4;i++){
   art+=line(55,y(i),370,y(i),ink,1.5)+word(32,y(i)+7,i*u,20)
  }
  for(let i=0;i<3;i++){
   const n=heights[i],on=i===j&&k>0
   if(n)art+=box(x(i)-41,y(n),82,30*n,on?gold45:shade47,ink,0)
   if((on||(!h&&i===1))&&alt&&k>=2)art+=many(n,r=>line(x(i)-41,y(r),x(i)+41,y(r),ink,2)+
    (k>=3?step48(r,many(u,t=>dot22(x(i)+(t-(u-1)/2)*15,y(r+.5),6,navy))):''))
   if(on)art+=box(x(i)-32,162,64,30,gold45,ink,4)
   art+=word(x(i),184,['ねこ','いぬ','とり'][i],21)
  }
  if(!k)art+=line(65,y(1),65,y(0),orange45,6)
  if(k>=2){
   if(!alt&&h)art+=line(x(j),155,x(j),y(h),navy,4,trace23('up53'))
   art+=line(x(j)-41,y(h),x(j)+41,y(h),orange45,5)
   if(k>=3&&!alt)art+=line(x(j),y(h),51,y(h),orange45,4,trace23('left53'))
  }
  return tell53(s,art+result51(k===4?target+'　'+value+'人':k===3&&alt?(h?u+' × '+h+' ＝ '+value:'ねこは 0だん'):k===3?'左の 数':k===2?h?'ここが 先':'0の 線':k===1?target+'の ぼう':'1目もり　'+u+'人'))
 })
}
function bandallStory([n,p],alt){
 const pct=p*100/n
 const lines=alt?['上の 帯は、全員の '+n+'人分です。','全員を 100％と します。','下に '+p+'人分を 左から 並べます。',
  pct===50?'全員の 半分。50％です。':'全員を 4つに 分けた 1つ分。25％です。','上の 帯 1本は '+n+'人分です。']:
  ['玉 1つが 1人です。','全員で '+n+'人。これが 全体です。','このうち '+p+'人に 印を つけます。','印の ある 人も ない 人も、みんな 入れます。',
   '帯 1本で '+n+'人。これが 100％です。']
 return lines.map((s,k)=>{
  let art=''
  if(alt){
   art=word(200,32,'全員　'+n+'人',24)+box(40,46,320,43,shade47,ink,1)
   if(k>=1&&k<3)art+=word(200,75,'100％',22)
   if(k>=3)art+=many(100/pct,i=>word(bandX53((i+.5)*pct),75,pct+'％',20))
   if(k>=2)art+=at('partial53',40,132,box(0,0,pct*3.2,42,gold45,ink,1)+word(pct*1.6,28,p+'人',21))
   if(k>=3)art+=many(100/pct-1,i=>line(bandX53(pct*(i+1)),46,bandX53(pct*(i+1)),132,ink,2,dash23))+
     word(bandX53(pct/2),119,pct+'％',21,sea)
  }else{
   const wide=320/n
   art=word(200,28,k?'全員　'+n+'人':'玉 1つで 1人',22)+
    (k>=3?box(40,113,pct*3.2,46,gold45,ink,1)+box(bandX53(pct),113,320-pct*3.2,46,shade47,ink,1):'')
   art+=many(n,i=>{
    const marked=k>=2&&i<p,tx=k>=3?40+wide*(i+.5):56+32*(i%10),ty=k>=3?136:65+Math.floor(i/10)*34
    return at('person53-'+i,tx,ty,dot22(0,0,k>=3?7:12,marked?navy:'white')+
     (!marked?'<circle cx="0" cy="0" r="'+(k>=3?6:11)+'" fill="none" stroke="'+navy+'" stroke-width="2"/>':''))
   })
   if(k>=3)art+=word(200,90,p+'人 と '+(n-p)+'人',23)
  }
  return tell53(s,art+result51(k===4?'100％ は '+n+'人':k===3?alt?'部分は '+pct+'％':'全員で 1本':k===2?'そのうち '+p+'人':k===1?'全体を 決める':'全員'))
 })
}
const track53=y=>box(40,y,320,40,'white',ink,1)+many(21,i=>line(bandX53(i*5),y+40,bandX53(i*5),y+(i%2?46:51),ink,1.5))
const strip53=(i,start,len,y)=>at('strip53-'+i,bandX53(start),y,
 box(0,0,len*3.2,40,colors53[i],ink,0)+word(len*1.6,28,shapes53[i],22))
const tick53=(p,y)=>word(bandX53(p),y,p+'％',19)
const step53=(a,b,y)=>line(bandX53(a),y,bandX53(b),y,orange45,4,trace23('run53'))+
 line(bandX53(a),y-7,bandX53(a),y+7,ink,3)+line(bandX53(b),y-7,bandX53(b),y+7,ink,3)
function bandjoinStory([a,b],alt){
 const end=a+b,c=100-end
 const lines=['丸、ひし形、三角の 順に 並べます。','左の 0％から、丸の '+a+'％までです。',
  alt?'次は '+a+'％から、'+b+'％ぶん 進みます。':'ひし形の 帯を、丸の すぐ 右に つけます。',
  '区切りは '+a+'と '+b+'を 足した '+end+'％です。','残りの '+c+'％を つけて、全部で 100％です。']
 return lines.map((s,k)=>{
  const values=[a,b,c],starts=[0,a,end]
  let art=many(3,i=>word(73+126*i,27,shapes53[i]+' '+values[i]+'％',21))+track53(104)+tick53(0,180)+tick53(100,180)
  if(k>0)art+=strip53(0,0,a,104)+tick53(a,180)
  if(alt&&k>=1){
   const from=k===1?0:k===4?end:a,to=k===1?a:k===4?100:end
   art+=step53(from,to,87)+word(bandX53((from+to)/2),69,'＋'+(to-from)+'％',19)
  }
  if((!alt&&k>=1)||k>=2)art+=strip53(1,k>=2?a:0,b,k>=2?104:46)
  if(k>=3)art+=tick53(end,180)+line(bandX53(end),98,bandX53(end),153,ink,3)
  if(k>=4)art+=strip53(2,starts[2],c,104)
  return tell53(s,art+result51(k===4?a+'％＋'+b+'％＋'+c+'％＝100％':k===3?a+'％＋'+b+'％＝'+end+'％':k===2?'続きから '+b+'％ぶん':k===1?'最初は '+a+'％':'左から 右へ'))
 })
}
function bandpartStory([a,b,j],alt){
 const start=[0,a,a+b][j],width=[a,b,100-a-b][j],end=start+width
 const lines=[sounds53[j]+'の ところを 読みます。','左は '+start+'％です。','右は '+end+'％です。',
  alt?(start?'切り取った 帯の 左を 0％に 合わせます。':'左は もう 0％。そのまま 下に 写します。'):
   '右の '+end+'から 左の '+start+'を 引きます。',sounds53[j]+'の はばは '+width+'％です。']
 return lines.map((s,k)=>{
  const y=46
  let art=word(200,27,shapes53[j]+'　'+sounds53[j],22)+track53(y)+many(3,i=>alt&&k===2&&i===j?'':strip53(i,[0,a,a+b][i],[a,b,100-a-b][i],y))
  if(k>=1&&!(alt&&k===3))art+=line(bandX53(start),41,bandX53(start),96,orange45,4)+tick53(start,117)
  if(k>=2&&!(alt&&k===3))art+=line(bandX53(end),41,bandX53(end),96,orange45,4)+tick53(end,117)
  if(alt&&k>=2){
   if(k>=3)art+=track53(128)+tick53(0,198)+tick53(width,198)
   art+=at('lift53',bandX53(k>=3?0:start),k>=3?128:y,box(0,0,width*3.2,40,colors53[j],ink,1)+word(width*1.6,28,shapes53[j],22))
  }else if(k>=3)art+=step53(start,end,144)+word(200,185,end+'％ − '+start+'％ ＝ '+width+'％',22)
  return tell53(s,art+(alt&&k>=3?'':result51(k===4?'はばは '+width+'％':k===3?'両はしの 差':k===2?'終わり':k===1?'はじまり':'同じ 印を 見る')))
 })
}
