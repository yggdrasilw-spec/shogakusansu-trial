// Integer tenths are the common unit. Labels change only after the model is shown.
const tenth45=n=>String(n/10)
const orange45='#923c0b',aqua45='#b2eee3',gold45='#ffe4a3'
const film45=(lines,paint)=>lines.map((t,k)=>frame(t,paint(k),t
 .replaceAll('左は 空です','ひだりは、からです').replaceAll('着いた 数','ついた かず').replaceAll('8こ','はっこ').replaceAll('1組','ひとくみ')
 .replaceAll('1人分','ひとりぶん').replaceAll('2人','ふたり').replaceAll('3人','さんにん')
 .replaceAll('1本','いっぽん').replaceAll('3本','さんぼん').replaceAll('2本','にほん').replaceAll('1こ','いっこ').replaceAll('10こ','じゅっこ').replaceAll('6こ','ろっこ')
 .replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ')
 .replace(/\d+(?:\.\d)?/g,x=>x.split('.').map(n=>+n===0?'れい':+n===4?'よん':+n===7?'なな':num44(+n)).join('てん'))
 .replaceAll('L','リットル').replaceAll('＋','たす').replaceAll('−','ひく')
 .replaceAll('×','かける').replaceAll('÷','わる').replaceAll('＝','、は、')
 .replaceAll('組','くみ').replaceAll('玉','たま')))
const unit45=(i,x,y,orange=false)=>at('tile45-'+i,x,y,box(-12,-14,24,28,orange?gold45:aqua45,orange?orange45:sea,3))
function rail45(n,start,end,mark,mode){
 const dx=336/n,X=i=>32+i*dx
 return line(32,130,368,130)+many(n+1,i=>{
  const big=i%10===0
  return line(X(i),big?114:123,X(i),big?144:137,big?ink:sea,big?3:2)+
   (big?word(X(i),169,tenth45(i),21):'')
 })+(start===end?'':line(X(start),130,X(end),130,sea,6))+
 (mark==null?'':at('tip45',X(mark),118,'<path d="M-9 -11 H9 L0 0Z" fill="'+orange45+'"/>')+word(X(mark),66,tenth45(mark),21,orange45))+
 (mode||'')
}
function pourleftStory([n],alt){
 const a=Math.floor(n/10),r=n%10,m=tenth45(n),u=tenth45(r)
 const sum=a?a+'L ＋ '+u+'L ＝ '+m+'L':m+'L'
 if(alt)return film45(['0から 右へ 進みます。','長い 目もりは 1ずつです。',
  a?'まず '+a+'まで 進みます。':'1より 小さいので、0からです。',
  'そこから 0.1ずつ '+r+'こ 進みます。','着いた 数は '+m+'です。'],k=>{
   const mark=k<2?0:k===2?10*a:n
   return word(200,31,k<2?'0 から 2 まで':'小さい ひと目もりは 0.1',22)+
    rail45(20,0,mark,mark)+word(200,210,k===4?m:k===2?a+'から':k===3?a+' ＋ '+u:'1を 10等分',25,sea)
 })
 return film45(['同じ 1Lますに 水を 入れました。',a?'左は ちょうど 1L。右の 分も はかります。':'左は 空です。右の 分を はかります。',
  '右の ますに 目もりを つけます。ひと目もりは 0.1L。','下から '+r+'目もりで '+u+'Lです。',
  a?'1Lと '+u+'Lを 合わせて '+m+'Lです。':'1Lに とどかないので、0から 書いて '+m+'Lです。'],k=>{
   const vessel=(x,v,right)=>box(x,46,110,110,'#f4fbff',navy,1)+
    (v?box(x+2,156-v*11,106,v*11-1,'#6bc6eb','none',0):'')+
    (right&&k>=2?many(9,i=>line(x+1,145-i*11,x+109,145-i*11,navy,i===4?2:1,'stroke-dasharray="5 4"')):'')+
    word(x+55,33,'1L',21,navy)+
    (right&&k>=2?at('read45',x+114,156-(k>=3?v:0)*11,'<path d="M0 0L17 -7V7Z" fill="'+orange45+'"/>'):'')
   return vessel(55,a*10,false)+vessel(217,r,true)+
    (k===1||k===2?halo(64,166,92,44)+word(110,197,a+'L',24,sea):'')+
    (k===2?word(274,197,'1目もり 0.1L',20,navy):k===3?word(272,197,r+'こで '+u+'L',21,orange45):'')+
    (k===4?word(200,204,sum,24,sea):'')
 })
}
function tenthexStory([a,b],alt){
 const add=b>0,t=a+b,c=Math.abs(b),op=add?'＋':'−',m=tenth45
 const eq=m(a)+' '+op+' '+m(c),answer=eq+' ＝ '+m(t)
 if(alt)return film45([m(a)+'から 始めます。','ひと目もりは 0.1です。',
  m(c)+(add?'を たすので 右へ。':'を ひくので 左へ。'),
  c+'目もり 動くと '+m(t)+'です。',answer+'です。'],k=>{
   const x=i=>32+21*i,sign=add?1:-1
   return word(200,32,eq,24)+rail45(16,0,a,k>=3?t:a,k>=2?
    line(x(a),95,x(t),95,orange45,3)+line(x(t),95,x(t)-9*sign,88,orange45,3)+line(x(t),95,x(t)-9*sign,102,orange45,3):'')+
    word(200,210,k===4?answer:k>=2?(add?'右へ ':'左へ ')+c+'目もり':'1目もりは 0.1',24,sea)
 })
 return film45([eq+'。1まいは 0.1です。',
  add?m(a)+'は '+a+'まい。'+m(c)+'は '+c+'まい。':'1を 0.1の 10まいに 分けます。',
  add?'下の カードを 上に うつします。':'右の はしから '+c+'まい 取ります。',
  add?'10まいで 1。'+(t===10?'はんぱは ありません。':'あと '+(t-10)+'まいです。'):'のこりは '+t+'まい。0.1が '+t+'こです。',
  answer+'です。'],k=>{
   const x=i=>39+29*i
   let art=word(200,29,k?eq:'1まい 0.1',24)+box(23,57,293,42,'white',navy,5)
   if(!add&&k===0)art+=box(26,63,286,30,aqua45,sea,3)+word(169,86,'1',22)+many(a-10,i=>unit45(i+10,x(i+10),78))
   else art+=many(add?t:a,i=>{
    const extra=add?i>=a:i>=t
    if(add&&extra&&k<2)return unit45(i,x(i),134,true)
    if(!add&&extra&&k>=2)return unit45(i,x(i),135,true)
    return unit45(i,x(i),78,extra&&k>=1)
   })
   if(add&&k===3)art+=word(200,175,'10まい ＝ 1',22,sea)
   if(!add&&k>=2)art+=word(122,142,'取った 分 →',19,orange45)
   return art+word(200,211,k===4?answer:k===0?eq:k<3?(add?a+'まい ＋ '+c+'まい':a+'まい − '+c+'まい'):add?'1 と '+m(t-10):t+'まい ＝ '+m(t),23,sea)
 })
}
// One contribution per row in the group view. In the other view the
// whole length is measured from one end, without moving the zero.
function packs45([size,d],alt,divide){
 const n=size*d,a=tenth45(size),t=tenth45(n)
 const eq=divide?t+' ÷ '+d:a+' × '+d,ans=eq+' ＝ '+(divide?a:t)
 const who=divide?d+'人':d+'組'
 if(alt)return film45(divide?['長さ '+t+'メートルの リボンです。',d+'人で 同じ 長さに 分けます。',
  '0.1メートルが '+n+'こ。'+n+' ÷ '+d+' ＝ '+size+'です。',
  '1人分は '+size+'目もり。'+a+'メートルです。',ans+'です。']:
 ['リボン 1本は '+a+'メートルです。','同じ 長さを もう 1本 つなぎます。',
  'これで '+d+'本分です。','0.1メートルが '+size+' × '+d+'で '+n+'こです。',ans+'です。'],k=>{
   const x=i=>32+28*i,groups=divide||k>=2?d:k+1
   return word(200,31,k===0?(divide?'全部 '+t+'m':'1本 '+a+'m'):eq,24)+
    many(divide&&k<2?1:groups,j=>at('strip45-'+j,x(j*size),68,box(0,0,28*(divide&&k<2?n:size),42,j%2?gold45:aqua45,ink,1)))+
    many(Math.max(10,n)+1,i=>line(x(i),112,x(i),i%10?122:131,i%10?sea:ink,2))+
    (divide&&k>=2?many(d-1,i=>line(x(size*(i+1)),54,x(size*(i+1)),129,orange45,3)):'')+
    (divide&&k===3?halo(29,62,28*size+6,52)+word(x(size/2),96,a+'m',21,orange45):'')+
    line(x(0),113,x(Math.max(10,n)),113,ink,2)+word(32,154,'0',18)+word(x(10),154,'1m',18)+word(200,175,'1目もりは 0.1m',18,navy)+
    word(200,204,k===4?ans:k===3?(divide?'1人分 '+a+'m':'合わせて '+t+'m'):k===2?(divide?n+'目もり':d+'本分'):divide?'同じ 長さに':k===1?'2本分':'1本 '+a+'m',24,sea)
 })
 return film45(divide?[t+'を '+who+'で 同じ 数に 分けます。',
   t+'は 0.1が '+n+'こです。','1人に 1こずつ 配ります。','1人分は 0.1が '+size+'こ。'+a+'です。',ans+'です。']:
  [a+'が '+d+'組です。','1組は 0.1が '+size+'こです。',
   '同じ 組を '+d+'組 ならべます。',size+'こが '+d+'組で '+n+'こです。',ans+'です。'],k=>{
   let art=word(200,24,k===0?eq:divide?'玉 1こは 0.1':'1まいは 0.1',22)
   if(divide){
    const center=i=>200+(i-(d-1)/2)*116
    art+=many(d,i=>word(center(i),167,i+1+'人目',19,navy)+box(center(i)-52,71,104,72,i===0&&k>=3?gold45:'white',navy))
    art+=many(n,i=>{const j=i%d,r=Math.floor(i/d),sent=k>=3||k===2&&r===0
     return at('bean45-'+i,sent?center(j)+(r%3-1)*29:200+(i-(n-1)/2)*28,sent?120-Math.floor(r/3)*29:50,ball(10))})
   }else{
    const count=k<2?1:d
    art+=many(count,i=>word(77,62+i*36,i+1+'組め',18,navy)+many(size,j=>unit45(i*size+j,146+j*34,55+i*36,i%2)))
   }
   return art+word(200,209,k===4?ans:k===3?(divide?'1人分 '+a:'0.1が '+n+'こで '+t):k===0?who:k===1?(divide?n:size)+'こ':divide?'1こずつ 配る':size+'こ × '+d+'組',23,sea)
 })
}
