// Keep the moving input, constant outside amount and result in separate places.
const say52=(s,art,read=s)=>({...frame(s,art,read.replaceAll('箱の 数','ハコノカズ').replaceAll('箱の','ハコノ').replaceAll('箱は','ハコワ').replaceAll('組む','くむ').replaceAll('旗は','ハタワ').replaceAll('札','フダ').replaceAll('印','しるし').replaceAll('xは','エックスワ').replaceAll('aは','エーワ').replaceAll('10こ','じゅっこ').replaceAll('x','エックス').replaceAll('a','エー')
 .replaceAll('件','けん').replaceAll('玉は','たまワ').replaceAll('1箱','ひとはこ').replaceAll('2箱','ふたはこ').replaceAll('3箱','さんはこ')
 .replaceAll('1組','ひとくみ').replaceAll('2組','ふたくみ').replaceAll('3組','さんくみ').replaceAll('6組','ろっくみ')
 .replaceAll('組','くみ').replaceAll('1回','いっかい').replaceAll('2回','にかい').replaceAll('1つ','ひとつ')
 .replaceAll('2つ','ふたつ').replaceAll('旗','ハタ').replaceAll('玉','たま').replaceAll('6通り','ろくとおり')
 .replaceAll('0こ','れいこ').replaceAll('1こ','いっこ').replaceAll('6こ','ろっこ').replaceAll('8こ','はっこ').replace(/\d+/g,n=>number51(+n))),reveal48:true})
const unit52=(k,b,sym)=>k+' × '+sym+' ＋ '+b
const token52=(x,y,name,c=gold45)=>box(x-22,y-23,44,46,c,ink,6)+word(x,y+9,name,27)
function boxes52(k,b,n,outside=true){
 const x=156-(n-1)*34
 return word(148,29,'1箱に '+k+'こ',21)+
  (n?many(n,i=>step48(i*2,at('pack52-'+i,x+i*68,79,
   box(-29,-31,58,62,shade47,navy,5)+many(k,j=>dot22((j%2)*22-11,Math.floor(j/2)*23-11,9,navy))))):
   box(48,48,203,60,'#f6f9fb',ink,6)+word(150,87,'箱なし',23))+
  (outside?line(300,15,300,120,ink,2,dash23)+word(347,29,'外',22)+many(b,i=>at('loose52-'+i,347,80+(i-(b-1)/2)*26,dot22(0,0,10,orange45))):'')
}
function boxletterStory([k,b,n],alt){
 const sym=k===2?'a':'x',sum=k*n+b,form=unit52(k,b,sym)
 const lines=alt?['左に 箱の 数、右に 玉の 合計を 書きます。','箱が 1つなら、外も 合わせて '+(k+b)+'こです。',
  '箱が 1つ ふえるたびに、玉は '+k+'こ ふえます。',sym+'に 入るのは、左の '+n+'です。',
  '右の '+sum+'は、計算した あとの 合計です。']:
  ['1箱に 玉が '+k+'こずつ 入っています。','外にも '+b+'こ あります。','箱は '+n+'こです。ここが 変わります。',
  '箱の 数を '+sym+'と 書きます。','この 図では '+sym+'は '+n+'。全部で '+sum+'こです。']
 return lines.map((s,i)=>{
  if(alt){
   const rows=many(4,j=>cell50(123,32+j*41,140,41,j||'箱の 数',i>=3&&j===n)+
    cell50(272,32+j*41,158,41,!j?'玉の 合計':j<=i||i>=2?j*k+b:'',i===4&&j===n))
   return say52(s,rows+result51(i===4?unit52(k,b,n)+' ＝ '+sum:i===3?sym+' ＝ '+n:i===2?'1箱ごとに ＋ '+k:i===1?k+' ＋ '+b+' ＝ '+(k+b):'箱 → 玉'))
  }
  return say52(s,boxes52(k,b,n,i>=1)+
   (i>=2?word(150,149,'箱の 数　'+n,22,navy)+word(349,149,b+'こ',21,orange45):'')+
   (i>=3?word(200,181,form,24):'')+result51(i===4?unit52(k,b,n)+' ＝ '+sum:i===3?sym+' は 箱の 数':i===2?k+' × '+n+' ＋ '+b:i?'外に '+b+'こ':'箱の 中'))
 })
}
function insertcardStory([k,b,n],alt){
 const sum=k*n+b,expr=unit52(k,b,n)
 const lines=alt?['1箱に '+k+'こ。外に '+b+'こ あります。',n?'箱が '+n+'こ あります。':'箱は ありません。外の 玉は 残ります。',
  '箱の 中だけで '+k*n+'こです。','外の '+b+'こを 1回だけ 足します。','合わせて '+sum+'こです。']:
  ['xは 箱の 数です。','今回は 箱が '+n+'こ。'+n+'の 札を 使います。',
   'xの ところに '+n+'を 入れます。',k+'に '+n+'を かけて '+k*n+'です。','最後に '+b+'を 足して '+sum+'です。']
 return lines.map((s,i)=>{
  if(alt)return say52(s,boxes52(k,b,n)+
   (i>0?word(149,152,i===1?'箱は '+n+'こ':k+' × '+n+' ＝ '+k*n,22,navy):'')+
   (i>=3?word(338,152,'＋ '+b,22,orange45)+line(317,111,360,111,orange45,4,trace23('out52')):'')+
   result51(i===4?expr+' ＝ '+sum:i===3?k*n+' ＋ '+b:i===2?'箱の 中だけ':i?'x ＝ '+n:'箱と 外'))
  const inside=i>=3?box(57,78,164,67,aqua45,sea,7):''
  return say52(s,word(200,29,'箱の 数　x'+(i?' ＝ '+n:''),22)+inside+
   word(103,120,k+' ×',27)+word(273,120,'＋ '+b,27,orange45)+
   (i<2?token52(177,111,'x',shade47):'')+
   (i?at('sub52',177,i===1?185:111,token52(0,0,n)):'')+
   (i>=3?word(140,175,k*n+'こ',23,sea):'')+
   (i===1?'':result51(i===4?k*n+' ＋ '+b+' ＝ '+sum:i===3?k+' × '+n+' ＝ '+k*n:i===2?'札を 入れた 式':'1箱分 × 箱の 数 ＋ 外')))
 })
}

// Codes are internal flag indices. Reversed flags only share a slot for sets.
const names52='アイウエ'
const pairs52=(n,order)=>Array.from({length:n*n},(_,i)=>[Math.floor(i/n),i%n]).filter(([a,b])=>order?a!==b:a<b).map(a=>a.join(''))
const label52=(p,order)=>names52[p[0]]+(order?'→':'・')+names52[p[1]]
const flag52=(j,x,y)=>at('flag52-'+j,x,y,line(-26,0,-26,52,ink,4)+
 poly23([[-26,0],[27,0],[20,18],[27,36],[-26,36]],[gold45,aqua45,shade47,'#fad1e1'][j])+word(-2,26,names52[j],21))
function table52(n,order,seen,finish,phase=3){
 const size=n===3?43:34,x=n===3?161:156,y=n===3?78:73
 const slot=(a,b)=>order||a<b
 return word(51,36,order?'先 ↓':'片方 ↓',20)+word(227,21,order?'次 →':'相手 →',20)+
  many(n,i=>word(x+i*size,49,names52[i],20)+word(x-46,y+i*size+7,names52[i],20))+
  many(n,a=>many(n,b=>{
   const p=''+a+b,v=seen.filter(q=>q===p).length
   const cx=x+b*size,cy=y+a*size
   return box(cx-size/2,cy-size/2,size,size,!slot(a,b)&&phase>=2||a===b&&phase>0?'#e1e7ec':v>1?gold45:v?aqua45:'white',ink,0)+
    (a===b&&phase>0?word(cx,cy+7,'×',20):!slot(a,b)&&phase>=2?line(cx-12,cy+12,cx+12,cy-12,ink,2):
     v?'<g data-seen52="'+v+'">'+many(v,i=>dot22(cx+(i-(v-1)/2)*15,cy,6,v>1?orange45:navy))+'</g>':
     finish?word(cx,cy+7,'？',22,orange45):'')
  }))
}
function pairflagsStory([n,order],alt){
 const all=pairs52(n,order),total=all.length
 const lines=alt?['たてと 横に 旗の 名前を 書きます。','同じ 旗を 2回 使う ところは ばつです。',
   order?'順番が あるので、逆の 並びも 数えます。':'逆に しても 同じ 組。左下の ますに 斜線を 引きます。',
   '使える ますに 1つずつ 印を 置きます。',order?'順を 決めると 6通りです。':'印を 数えると '+total+'組です。']:
  ['違う 旗を 2まい '+(order?'順に 上げます。':'ひと組に します。'),
   order?'アが 先と、イが 先。これは 別の 順番です。':'アと イは、イと アに しても 同じ 組です。',
   order?'アが 先なら、次は イか ウです。':'アと 組む 旗は '+(n-1)+'まい あります。',
   order?'イが 先、ウが 先も 2通りずつ です。':'アを 外して、残った 旗でも 組を 作ります。',
   order?'2通りずつ 3回で、6通りです。':'同じ 組を 1回ずつ 数えて、'+total+'組です。']
 return lines.map((s,k)=>{
  const visible=k<2?[]:k===2?all.filter(p=>p[0]==='0'):all
  const note=k===4?(order?'2 × 3 ＝ 6通り':n===4?'3 ＋ 2 ＋ 1 ＝ 6組':'2 ＋ 1 ＝ 3組'):
    k===3?'1つずつ 数える':k===2?(alt?order?'逆も 数える':'斜線の ますは 除く':'アから 始める'):k===1?(alt?'同じ 旗は 使わない':order?'別の 並び':'同じ 組'):order?'先と 次を 決める':'順は 決めない'
  if(alt)return say52(s,table52(n,order,k>=3?all:[],false,k)+result51(note))
  const cards=many(n,j=>flag52(j,200+(j-(n-1)/2)*83,13))
  const compare=word(200,132,label52('01',order)+'　と　'+label52('10',order),29)
  const list=visible.map((p,i)=>{
   const x=order?151+i%2*96:104+all.filter(q=>q[0]===p[0]).indexOf(p)*96
   return step48(i,part51('pair52-'+p,x-42,68+Number(p[0])*39,84,34,Number(p[0])===0?gold45:aqua45,label52(p,order)))
  }).join('')
  return say52(s,cards+(k===1?compare:k?list:word(200,135,n+'まいから 2まい',24))+result51(note))
 })
}
function listcheckStory([order,record],alt){
 const raw=record.split(' '),all=pairs52(3,order)
 const canonical=raw.map(p=>order?p:[...p].sort().join(''))
 const missing=all.filter(p=>!canonical.includes(p)),twice=all.filter(p=>canonical.filter(q=>q===p).length>1)
 const report=missing.length&&twice.length?'重なりと ぬけ':missing.length?'ぬけだけ':'重なりだけ'
 const lines=[order?'先と 次を 決めた 記録です。':'順を 決めない 組の 記録です。',
  alt?(order?'逆の 並びは 別の ますを 使います。':'逆の 組は、同じ ますに 印を 置きます。'):
   order?'先の 旗ごとに、置き場所を 2つずつ 作ります。':'アと イ、アと ウ、イと ウの 場所を 作ります。',
  twice.length?(alt?'同じ ますに 印が 2つあります。':'同じ 組の 記録が 2つあります。'):'どの 記録も 重なって いません。',
  missing.length?(order?'ウの 次に イを 上げる 並びが ぬけています。':'アと ウの 組が ぬけています。'):'空いた ところは ありません。',
  twice.length&&missing.length?'3件 あっても、重なりと ぬけが あります。':missing.length?'直すのは ぬけだけです。':'直すのは 重なりだけです。']
 return lines.map((s,k)=>{
  const chips=raw.map((p,i)=>part51('rec52-'+i,200-raw.length*38+i*76,k?5:97,72,35,shade47,label52(p,order))).join('')
  const labels=all.map((p,i)=>{
   const x=order?122+151*(i%2):72+128*i,y=order?50+47*Math.floor(i/2):78
   const values=raw.filter((q,j)=>canonical[j]===p)
   const tall=order?41:93
   return box(x-(order?72:58),y,order?144:116,tall,k>=2&&values.length>1?gold45:'white',ink,3)+
    word(order?x-35:x,y+(order?27:25),label52(p,order),18,sea)+
    (k>=2?values.map((v,j)=>step48(i,at('logged52-'+v,order?x+36:x,y+(order?27:55+28*j),word(0,0,order?'○':label52(v,order),19)))).join(''):'')+
    (k>=3&&!values.length?word(order?x+36:x,y+(order?27:63),'ぬけ',19,orange45):'')
  }).join('')
  const note=k===4?report:k===3?missing.length?'空きが 1つ':'空きは ない':k===2?twice.length?'2つ 重なった':'重なりは ない':k===1?'記録を 分ける':raw.length+'件の 記録'
  const side=raw.map((p,i)=>part51('audit52-'+i,10,48+i*30,72,27,shade47,label52(p,order))).join('')
  const view=alt&&k?side+table52(3,order,k>=2?canonical:[],k>=3):chips+(k?labels:word(200,57,order?'順に 上げる':'ひと組に する',23))
  return say52(s,view+result51(note))
 })
}
