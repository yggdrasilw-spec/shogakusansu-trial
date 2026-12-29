// The outline changes size. Each small grid square stays the same size.
// For map scales, each column is one matched interval, not a physical ruler.
const number51=n=>n===0?'れい':n%1?number51(Math.floor(n))+'てんご':
 n>=10000?number51(Math.floor(n/10000))+'まん'+(n%10000?number51(n%10000):''):n>=1000?(n===3000?'さんぜん':(n===1000?'':num44(n/1000))+'せん'):num44(n)
const tell51=(s,art)=>({...frame(s,art,s.replaceAll('1対','いちたい').replaceAll('道は','みちワ').replaceAll('図では','ずでワ').replaceAll('帯は','おびワ').replaceAll('半分は','はんぶんワ').replaceAll('倍は','ばいワ').replaceAll('たては','たてワ').replaceAll('実際は','じっさいワ').replaceAll('2つ','ふたつ').replaceAll('3つ','みっつ').replaceAll('縮尺','しゅくしゃく').replaceAll('横は','よこワ')
 .replaceAll('元は','もとワ').replaceAll('半分','はんぶん').replaceAll('辺','へん').replaceAll('図は','ずワ')
 .replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('1組','ひとくみ')
 .replaceAll('cm','センチメートル').replaceAll('km','キロメートル').replaceAll('m','メートル')
 .replace(/\d+(?:\.5)?/g,n=>number51(+n))),reveal48:true})
const result51=t=>word(200,216,t,22,sea)
const mark51=(x,y,square,c)=>square?box(x-6,y-6,12,12,c,c,0):dot22(x,y,7,c)
const part51=(id,x,y,w,h,color,label)=>at(id,x,y,box(0,0,w,h,color,ink,1)+(label?word(w/2,h/2+7,label,19):''))
// Segments stay aligned when the original is divided in two. One full
// unit, or two halves, remains visible even for a reduction.
function multiple51(n,f,k,reverse){
 const half=f%1!==0,unit=half?n/2:n,total=n*f,width=half?78:142
 const blocks=(copies,y,prefix,fill)=>many(copies,i=>step48(i*2,
   part51(prefix+i,92+i*width,y,width,40,fill,unit+'cm')))
 const bottom=k>=2
 return word(200,24,reverse?'元の 長さを 1倍に':'元の 横の 長さ',21)+word(47,76,'元',21)+
  (k===0?part51('one51',92,49,width*(half?2:1),40,shade47,n+'cm'):blocks(half?2:1,49,'base51-',shade47))+
  (bottom?word(47,159,'あと',20)+blocks(f*(half?2:1),132,'after51-',aqua45):'')+
  (k>=1?many(2,i=>line(92+width*(half?2:1),45+83*i,92+width*(half?2:1),94+83*i,navy,3,dash23)):'')+
  (k>=3?word(200,117,f===2?'元の 2本分':f===1.5?'元の 1本と 半分':'元の 半分',20,sea):'')+
  result51(k===4?reverse?total+' ÷ '+n+' ＝ '+f+'倍':n+' × '+f+' ＝ '+total+'（cm）':k===0?'元は '+n+'cm':k===1?(half?'半分は '+unit+'cm':'元の はしに 印'):reverse?'あとは '+total+'cm':f+'倍')
}
function gridzoomStory([w,h,f],alt){
 const a=w*f,b=h*f
 const lines=alt?['横の 辺だけを 帯で 見ます。',f===2?'元の 帯の はしに 印を つけます。':'元を 半分に 分けると、半分は '+w/2+'cmです。',
  f===2?'元の 帯を 2本 ならべます。':f===1.5?'1本に 半分を つなぎます。':'半分だけを 使います。',
  f===2?'同じ 長さが 2本で 2倍です。':f===1.5?'1本と 半分で 1.5倍です。':'元の 半分が 0.5倍です。',
  w+'cmの '+f+'倍は '+a+'cmです。']:
  ['1マスは 1cm。横は '+w+'cm、たては '+h+'cmです。','右の 図は、四角い 印から 始めます。',
   '横は '+w+'の '+f+'倍。右へ '+a+'マスです。','たても '+f+'倍。印から 上へ '+b+'マスです。',
   '点を 結びます。どの 辺も '+f+'倍です。']
 return lines.map((s,k)=>{
  if(alt)return tell51(s,multiple51(w,f,k,false))
  const panel=(x,m,n,old)=>{
   const y=146,r=x+20*m,t=y-20*n,c=old?navy:sea
   return many(9,i=>line(x+20*i,46,x+20*i,y,'#bdcfd6',1))+many(6,j=>line(x,46+20*j,x+160,46+20*j,'#bdcfd6',1))+
    (old||k===4?poly23([[x,y],[r,y],[x,t]],old?shade47:aqua45,c,3):'')+
    (old||k>=2?line(x,y,r,y,c,5,trace23('right51'+x))+word((x+r)/2,173,m+'cm',20,c)+dot22(r,y,5,c):'')+
    (old||k>=3?line(x,y,x,t,orange45,5,trace23('up51'+x))+word(x+23,t-8,n+'cm',19,orange45)+dot22(x,t,5,orange45):'')+
    (old||k?mark51(x,y,true,ink):'')
  }
  return tell51(s,word(100,24,'元',21)+panel(21,w,h,true)+(k?word(295,24,f+'倍',21)+panel(219,a,b,false):'')+
   result51(k===4?'横も たても '+f+'倍':k===3?h+' × '+f+' ＝ '+b:k===2?w+' × '+f+' ＝ '+a:k?'同じ 角から':'1マス 1cm'))
 })
}
function edgezoomStory([a,b,turn],alt){
 const f=b/a
 const lines=alt?['同じ 印の 辺を 横に そろえます。',f===2?'元の '+a+'cmが 1倍です。':'元の 半分は '+a/2+'cmです。',
  '下の 帯は '+b+'cmです。',f===2?'元の 帯が 2本 入ります。':f===1.5?'元の 1本と 半分です。':'元の 半分の 長さです。',
  b+'を '+a+'で わると、'+f+'倍です。']:
 ['元の 辺の 両はしに、丸と 四角を つけます。','あとの 図にも 同じ 印が あります。',
  '丸から 四角までが、対応する 辺です。','あとが 何倍かは、あとの 長さを 元の 長さで わります。',
  b+'を '+a+'で わるので、'+f+'倍です。']
 return lines.map((s,k)=>{
  if(alt)return tell51(s,multiple51(a,f,k,true))
  function figure(old){
   const n=old?a:b,c=old?navy:sea
   const pts=[[0,0],[n*19,0],[0,-n*12]].map(([x,y])=>old?[x,y]:[[x,y],[y,-x],[-x,-y]][turn])
   const move=(i,center)=>center-(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2
   const tx=move(0,old?99:299),ty=move(1,105)
   const points=pts.map(([x,y])=>[tx+x,ty+y])
   const [p,q]=points
   return poly23(points,old?shade47:aqua45,ink,2)+
    (old||k>=2?line(...p,...q,c,6,trace23('edge51'+tx)):'')+
    mark51(...p,false,c)+mark51(...q,true,c)
  }
  return tell51(s,word(99,28,'元　'+a+'cm',22,navy)+figure(true)+
   (k?word(299,28,'あと'+(k>=2?'　'+b+'cm':''),22,sea)+figure(false):'')+
   result51(k===4?b+' ÷ '+a+' ＝ '+f+'倍':k===3?'あと ÷ 元':k===2?'同じ 印を 結ぶ':'丸と 四角'))
 })
}
// Keep equal distances in the map and real rows in the same columns.
// A fractional final interval is drawn only to its actual endpoint.
function mapBands51(n,u,k,back){
 const d=56,x=104
 const row=(real,len,y,split,answer)=>{
  const total=real?len*u+'m':len+'cm'
  return word(51,y+25,real?'実際(m)':'図(cm)',19)+
   (split?many(Math.ceil(len),i=>step48(i*2,part51((real?'land51-':'map51-')+i,x+d*i,y,d*Math.min(1,len-i),36,
    real?aqua45:shade47,i+1<=len?(real?u:1):''))):part51(real?'plainland51':'plainmap51',x,y,len*d,36,real?aqua45:shade47,''))+
   (answer?word(x+d*len/2,y+59,total,20,real?sea:navy):'')
 }
 const shown=k>=2?n:1
 return word(200,24,back?'実際の 道と 図':'地図と 道の 長さ',21)+
  row(false,shown,41,!back||k!==2,!back||k===4)+
  (k?row(true,shown,115,k!==2,back||k===1||k>=4):'')+
  (k>=2?many(2,i=>line(x+d,36+74*i,x+d,81+74*i,ink,2,dash23)):'')+
  (k>=3&&n%1?(!back||k===4?word(x+d*n+42,66,'0.5cm',19,orange45):'')+word(x+d*n+42,141,u/2+'m',20,orange45):'')
}
function mapwalkStory([n,den],alt){
 const u=den/100,m=n*u,cm=n*den,ans=m>=1000?m/1000+'km':m+'m'
 const lines=alt?['図と 実際を、どちらも センチメートルで そろえます。',
  '図の 1cmは、実際の '+den+'cmです。','図が '+n+'cmなら、実際も '+n+'倍です。',
  n+'に '+den+'を かけて、'+cm+'cmです。',m>=1000?'10万cmが 1km。実際は '+ans+'です。':'100cmが 1m。実際は '+ans+'です。']:
 ['縮尺が 1対'+den+'の 地図です。まず 図の 1cmを 見ます。',
  '実際は '+den+'cm。つまり '+u+'mです。','地図の 道を '+n+'cm たどります。',
  n%1?'最後の 半分は '+u/2+'m。'+(Math.floor(n)*u)+'mに 足します。':u+'mずつ '+n+'こ分です。',
  m>=1000?m+'mは '+ans+'です。':'実際の 道は '+ans+'です。']
 return lines.map((s,k)=>{
  const first=cell50(54,61,76,47,'図')+cell50(54,108,76,47,'実際')+cell50(156,61,128,47,'1cm',k===1)+cell50(156,108,128,47,k?den+'cm':'',k===1)
  return tell51(s,(alt?word(200,25,'縮尺　1 ： '+den,21)+first+
    (k>=2?cell50(308,61,150,47,n+'cm',k===2)+cell50(308,108,150,47,k>=3?cm+'cm':'',k>=3):'')+
    (k>=2?word(200,170,n+' × '+den+(k>=3?' ＝ '+cm:''),22):''):mapBands51(n,u,k,false))+
   result51(k===4?(alt?cm+'cm ＝ ':m>=1000?m+'m ＝ ':'実際は ')+ans:alt?(k<2?'同じ 単位で':'実際も '+n+'倍'):k===0?'縮尺　1 ： '+den:k===1?den+'cm ＝ '+u+'m':k===2?'図の '+n+'cm':u+' × '+n+' ＝ '+m+'（m）'))
 })
}
function mapbackStory([known,land,want],alt){
 const u=land/known,n=want/u
 const lines=alt?['上に 図、下に 実際の 長さを 書きます。','上も 下も '+known+'で わります。',
  '図の 1cmは 実際の '+u+'mです。','実際の '+want+'mを '+u+'mで わると、'+n+'倍です。',
  '図も 1cmの '+n+'倍で '+n+'cmです。']:
 ['図の '+known+'cmが 実際の '+land+'mです。',land+'mを '+known+'つに 分けると、1cmで '+u+'mです。',
  '実際の '+want+'mを ならべます。',n%1?u+'mと、その 半分の '+u/2+'mです。':u+'mの 区切りが '+n+'こ あります。',
  '図では '+n+'cmです。']
 return lines.map((s,k)=>{
  const chart=word(200,25,'図と 実際を そろえる',21)+cell50(58,66,81,46,'図')+cell50(58,112,81,46,'実際')+
   many(k<2?1:k===2?2:3,i=>cell50(145+95*i,66,95,46,i===2&&k===3?'':[known,1,n][i]+'cm',i===1||k===4&&i===2)+
    cell50(145+95*i,112,95,46,[land,u,want][i]+'m',i===1||k===3&&i===2))+
   word(200,173,k===1?'どちらも ÷ '+known:k>=3?'どちらも × '+n:k?'1cmに そろえた':'もとの 組',21)
  const art=k<2?mapBands51(known,u,4,false):mapBands51(n,u,k,true)
  return tell51(s,(alt?chart:k===0?word(200,24,'図と 実際',21)+part51('top51',104,41,56*known,36,shade47,known+'cm')+part51('base51',104,115,56*known,36,aqua45,land+'m')+word(48,67,'図',20)+word(48,141,'実際',20):art)+
   result51(k===4?'図は '+n+'cm':k===3?want+' ÷ '+u+' ＝ '+n:k===2?'1cm は '+u+'m':k===1?land+' ÷ '+known+(alt?'':' ＝ '+u):known+'cm と '+land+'m'))
 })
}
