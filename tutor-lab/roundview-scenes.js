// Integer examples only. Keep the reference mark while the estimate moves.
const num44=n=>n<100?read19(n):['','ひゃく','にひゃく','さんびゃく','よんひゃく','ごひゃく','ろっぴゃく','ななひゃく','はっぴゃく','きゅうひゃく'][Math.floor(n/100)]+(n%100?read19(n%100):'')
const film44=(lines,draw)=>lines.map((caption,k)=>frame(caption,draw(k),caption.replaceAll("2つ","ふたつ").replaceAll("10席","じゅっせき").replaceAll("100席","ひゃくせき").replace(/\d+/g,n=>num44(+n))
 .replaceAll('四捨五入','ししゃごにゅう').replaceAll('席','せき').replaceAll('列','れつ').replaceAll('組','くみ').replaceAll('位','くらい').replaceAll('以上','いじょう').replaceAll('未満','みまん').replaceAll('×','かける').replaceAll('＝','は').replaceAll('＋','たす')))
const pointer44=(id,x,y)=>at(id,x,y,'<path d="M-10 -23H10L0 -3Z" fill="'+warm43+'"/>')
function nearstepStory([n,u],alt){
 const a=Math.floor(n/u)*u,b=a+u,m=a+u/2,up=n>=m,result=up?b:a
 const place=u===10?'十':'百',digit=Math.floor(n/(u/10))%10
 const start=n+'を '+place+'の 位まで 四捨五入。'
 if(alt)return film44([start,place+'の 位を わくで かこみます。','すぐ 右の '+digit+'を 見ます。',
  up?'5か それより 大きいので、わくの 数を 1ふやします。':'5より 小さいので、わくの 数は そのまま。','わくの 右を 0にして、'+result+'です。'],k=>{
  const digits=String(n),first=200-(digits.length-1)*48
  return many(digits.length,i=>{
   const x=first+i*96,c=i===1&&k>=2?warm43:i===0&&k?sea:ink
   return word(x,27,['一','十','百'][digits.length-i-1]+'の位',20,c)+
    box(x-43,38,86,60,i===0&&k?cool43:i===1&&k>=2?milk43:'white',c)+word(x,83,digits[i],40,c)+
    (k>=3&&(i===0||k===4)?at('new44-'+i,x,155,word(0,0,String(result)[i],40,i===0?sea:ink)):'')
  })+(k===2?at('read',first+96,101,'<path d="M0 0L-9 21H9Z" fill="'+warm43+'"/>'):'')+
  word(200,208,['四捨五入',place+'の 位まで','右は '+digit,up?'1 ふやす':'そのまま',n+' → '+result][k],24,sea)
 })
 const x=42+(n-a)*316/u
 return film44([n+'は '+a+'と '+b+'の 間です。','まん中は '+m+'です。',n===m?'ちょうど まん中です。':n+'は まん中より '+(up?'右です。':'左です。'),
 n===m?'まん中の ときは 大きい ほうへ。':'近い '+result+'の ほうへ。',place+'の 位まで 四捨五入すると '+result+'です。'],k=>
  word(200,30,n+' の 場所',23)+
  (k>=2?box(up?200:42,99,158,30,cool43,'none',0):'')+line(42,114,358,114)+
  many(11,i=>line(42+i*31.6,105,42+i*31.6,123,i===5&&k?warm43:ink,i%5===0?4:2))+
  word(42,155,a)+word(358,155,b)+(k?word(200,155,m,23,warm43):'')+
  dot43([x,114],warm43,7)+word(x,68,n,25,warm43)+at('number44',k>=3?(up?358:42):x,76,'<path d="M-7 7H7L0 26Z" fill="'+warm43+'"/>')+
  word(200,206,['', 'まん中',n===m?'ぴったり':up?'まん中より 右':'まん中より 左',n===m?'大きい ほうへ':'近い ほうへ',n+' → '+result][k],24,sea))
}
function roundspanStory([n,u,right],alt){
 const lo=n-u/2,hi=n+u/2,edge=right?hi:lo
 const place=u===10?'十':'百',result=n+'に なる 整数'
 if(alt)return film44([place+'の 位まで 四捨五入。'+edge+'の 前と 後も 見ます。',edge-1+'は '+(edge-u/2)+'に なります。',
 edge+'は まん中。大きい '+(edge+u/2)+'に なります。',edge+1+'も '+(edge+u/2)+'に なります。',
 right?n+'に なるのは '+(hi-1)+'まで。':n+'に なるのは '+lo+'から。'],k=>
 word(200,27,result,22)+many(3,i=>{
  const x=75+i*125,to=edge+(i?1:-1)*u/2,yes=to===n
  return box(x-51,44,102,49,k>i&&yes?cool43:'white',i===1?warm43:ink)+word(x,78,edge+i-1,27)+
  (k>i?line(x,99,x,113,yes?sea:ink)+pointer44('down'+i,x,134)+word(x,163,to,26,yes?sea:ink):'')
 })+word(200,208,k===4?(right?hi-1+' まで':lo+' から'):'四捨五入',24,sea))
 return film44([place+'の 位まで 四捨五入して、'+n+'に なる 整数を 見ます。',
 n-u+'と '+n+'の まん中は '+lo+'。'+n+'に なります。',
 n+'と '+(n+u)+'の まん中は '+hi+'。'+(n+u)+'に なります。',
 lo+'は 入ります。'+hi+'は 入りません。',lo+'以上、'+hi+'未満。整数では '+(hi-1)+'までです。'],k=>
 word(200,31,result,23,sea)+
 (k>=3?box(118,88,164,36,cool43,'none',0):'')+line(36,106,364,106)+
 many(5,i=>i%2===0||k>=(i+1)/2?line(36+i*82,96,36+i*82,116)+word(36+i*82,151,n+(i-2)*u/2,22,i===2?sea:ink):'')+
 (k?dot43([118,106],sea,9)+word(118,78,'入る',19,sea):'')+
 (k>=2?'<circle cx="282" cy="106" r="8" fill="white" stroke="'+warm43+'" stroke-width="4"/>'+word(282,78,'入らない',19,warm43):'')+
 (k===1||k===2?at('edge44-'+k,k===1?118:282,106,line(13,-11,62,-11,warm43,3)+'<path d="M57 -19L71 -11L57 -3Z" fill="'+warm43+'"/>'):'')+
 word(200,203,['','まん中は 大きい ほうへ','こちらも 大きい ほうへ',lo+' から '+(hi-1)+' まで',lo+'以上  '+hi+'未満'][k],24,sea))
}
function enoughyenStory([a,b],alt){
 const floor=n=>Math.floor(n/100),count=n=>alt?floor(n):Math.ceil(n/100)
 const explain=n=>n%100===0?n+'円なら ちょうどです。':alt?n%100+'円では もう 1まい 買えません。':n%100+'円 足りないので、もう 100円。'
 const A=count(a)*100,B=count(b)*100
 return film44(alt?['ふたりの お金です。100円の シールを 買います。','左の 人は '+floor(a)*100+'円 使えます。',explain(a),'右の 人は '+B+'円 使えます。','それぞれ 切りすてると、合わせて '+(A+B)+'円 使えます。']:
 ['ふたりの 買い物です。ひとりずつ 100円玉を 用意します。','左は '+a+'円。まず 100円を 1まい。',explain(a),'右は '+b+'円。200円では 足りないので 300円。','それぞれ 切り上げると、合わせて '+(A+B)+'円 用意します。'],k=>
  word(200,25,alt?'持っている お金':'ほしい 物の ねだん',21)+
  [a,b].map((n,i)=>{
   const x=104+i*192,start=i?3:1,ready=k>=(i?3:2),q=ready?count(n):k>=start?floor(n):0
   return box(x-89,37,178,133,k>=start?milk43:'white',k>=start?sea:ink)+word(x,67,n+'円',24)+
   many(q,j=>at('coin44-'+i+'-'+j,x-48+j*48,100,
    '<circle r="22" fill="white" stroke="'+(!alt&&j===floor(n)?warm43:sea)+'" stroke-width="2"/><image x="-21" y="-21" width="42" height="42" href="data:image/png;base64,'+filmDecimal.coins[100]+'"/>'+word(0,7,'100',17,ink)))+
   (q?word(x,153,q*100+'円',24,sea):'')
  }).join('')+word(200,207,k===4?A+' ＋ '+B+' ＝ '+(A+B)+'円':k===3?(alt?b%100+'円 のこる':b%100+'円 足りず もう 1まい'):k===2?(a===A?'ぴったり':alt?'20円は のこす':'もう 1まい'):alt?'100円ずつ 使う':'100円玉で 用意',22,sea))
}
function nearprodStory([a,b],alt){
 const near=n=>Math.round(n/10)*10,A=near(a),B=near(b)
 const result=A+' × '+B+' ＝ '+A*B
 const axis=(n,y,move,key)=>{
  const left=Math.floor(n/10)*10,x=52+29.6*(n-left)
  return line(52,y,348,y)+many(11,i=>line(52+29.6*i,y-7,52+29.6*i,y+6,ink,i%5===0?4:2))+
   many(3,i=>word(52+i*148,y+25,left+5*i,21,i===1?warm43:ink))+
   dot43([x,y],warm43)+word(x,y-22,n,22,warm43)+at(key,move?(near(n)===left?52:348):x,y,'<path d="M-7 -17H7L0 -4Z" fill="'+warm43+'"/>')
 }
 return film44(['横に '+a+'席が '+b+'列。十の 位まで 四捨五入します。',
 a===25?'25は まん中。大きい ほうの 30です。':'横の '+a+'に 近いのは '+A+'です。',
 '列の 数も 四捨五入。'+b+'は およそ '+B+'です。',alt?'2つの がい数を かけます。':'10席ずつ 10列で 100席。'+A*B/100+'組 あります。',
 result+'。およそ '+A*B+'席です。'],k=>{
  if(alt)return axis(a,51,k>=1,'width44')+axis(b,141,k>=2,'rows44')+
   word(200,208,[a+' × '+b,A+' × '+b,A+' × '+B,result,'およそ '+A*B+'席'][k],24,sea)
  const cols=k?A:a,rows=k>=2?B:b,unit=5,x=76,y=35
  return word(x+cols*unit/2,24,cols+'席',21,sea)+word(37,112,rows+'列',21,sea)+
   box(x,y,cols*unit,rows*unit,cool43,sea,0)+
   (k<3?'<defs><pattern id="seats44" patternUnits="userSpaceOnUse" x="'+x+'" y="'+y+'" width="5" height="5"><rect x="1" y="1" width="3" height="3" rx="1" fill="'+ink+'"/></pattern></defs>'+
    box(x,y,cols*unit,rows*unit,'url(#seats44)',sea,0)+
    (k?box(x,y,a*unit,b*unit,'none',warm43,0,'stroke-dasharray="4 3"'):''):
    many(A*B/100,i=>at('pack44-'+i,x+50*(i%(A/10)),y+50*Math.floor(i/(A/10)),box(0,0,50,50,i?cool43:milk43,sea,0)+word(25,32,'100',19))))+
   at('side44',x+cols*unit,y,line(0,0,0,rows*unit,sea,3))+at('bottom44',x,y+rows*unit,line(0,0,cols*unit,0,sea,3))+
   word(311,86,cols+' × '+rows,23)+word(311,124,k===3?'10 × 10':k===4?'＝ '+A*B:k?'点線は 元の席':'',k>=3?23:18,sea)+
   word(311,164,k===4?'およそ '+A*B+'席':k===3?'100席ずつ':k?'四捨五入':'',20,warm43)
 })
}
