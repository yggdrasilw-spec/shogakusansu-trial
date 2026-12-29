// Quantities stay integral, including the hundredths on the abacus.
// Halting playback cancels the stagger; the SVG still shows the complete state.
const step48=(i,art)=>'<g data-delay48="'+i+'">'+art+'</g>'
function reveal48(root,list){
 for(const el of root.querySelectorAll('[data-delay48]')){
  list.push(el.animate([{opacity:0},{opacity:1}],{delay:105*Number(el.dataset.delay48),duration:210,fill:'backwards'}))
 }
}
const say48=(t,drawing,speech)=>({...frame(t,drawing,speech||t
 .replaceAll('12こ','じゅうにこ').replaceAll('10たば','じゅったば').replaceAll('1たば','ひとたば')
 .replaceAll('28','にじゅうハチ').replaceAll('8','ハチ').replaceAll('4箱','ヨンハコ').replaceAll('箱','ハコ')
 .replaceAll('5は','ごワ').replaceAll('千万','せんまん').replaceAll('一の 位','いちの くらい').replaceAll('十の 位','じゅうの くらい').replaceAll('万の 右','まんの みぎ').replaceAll('1兆','いっちょう').replaceAll('2兆','にちょう').replaceAll('1億','いちおく').replaceAll('3億','さんおく')
 .replaceAll('1万','いちまん').replaceAll('3万','さんまん')
 .replaceAll('1こ','いっこ').replaceAll('2こ','にこ').replaceAll('3こ','さんこ')
 .replaceAll('3まい','さんまい').replaceAll('2つ','ふたつ').replaceAll('1列','いちれつ').replaceAll('1つ','ひとつ').replaceAll('1組','ひとくみ').replaceAll('2組','ふたくみ')
 .replaceAll('玉','たま').replaceAll('札','ふだ').replaceAll('位','くらい')
 .replaceAll('0.01','れいてんれいいち').replaceAll('0.1','れいてんいち')
 .replaceAll('0.07','れいてんれいなな').replaceAll('1.07','いってんれいなな').replaceAll('0.7','れいてんなな')
 .replaceAll('12000','いちまんにせん').replaceAll('2000','にせん').replaceAll('10000','いちまん').replaceAll('1000','せん').replaceAll('2500','にせんごひゃく')
 .replaceAll('9000','きゅうせん').replaceAll('400','よんひゃく')
 .replaceAll('40','よんじゅう').replaceAll('100','ひゃく').replaceAll('70','ななじゅう')
 .replace(/\d+/g,v=>+v?num44(+v):'れい')),reveal48:true})
const chip48=(x,y,w,t,c=aqua45,size=22)=>box(x-w/2,y-19,w,38,c,ink,5)+word(x,y+8,t,size)
function manroomStory([v],alt){
 const all=30000+v,pos=5-String(v).length,full=String(all)
 const name=['万','千','百','十','一'],x=i=>48+74*i
 const speak='さんまん'+({4:'よん',40:'よんじゅう',400:'よんひゃく'})[v]
 const parts=['3万と '+v+'を 合わせます。','万の 右に 4けた とります。',
  '4は '+name[pos]+'の 位に おきます。','あいた 位に 0を 入れます。',all+'。3万と '+v+'です。']
 const read=['右の はしは 一の 位です。','右から 4けたを かこみます。','わくの 左の 3は、3万です。',
  '右の 4けたは '+v+'です。',all+'。3万と '+v+'です。']
 return (alt?read:parts).map((t,k)=>{
  const slots=many(5,i=>at('place48-'+i,x(i),102,
   ((alt||k>0||!i)?box(-31,-29,62,58,i===0?gold45:shade47,ink,3)+word(0,-46,name[i],21):'')+
   (alt||!i||i!==pos&&k>=3?step48(!alt&&k===3&&full[i]==='0'?i:0,word(0,10,full[i],32,full[i]==='0'?navy:ink)):'')
  ))
  return say48(t,slots+(!alt&&k>=2?at('moving48',x(pos),102,word(0,10,4,32)):'')+
   (k>=1?box(85,66,288,72,'none',sea,5,'style="stroke-width:4"'):'')+
   (alt&&k===0?line(344,141,344,169,orange45,5):'')+
   (alt&&k===1?many(4,i=>step48(i*2,word(x(4-i),165,i+1,20,sea))):'')+
   (k===2?step48(8,line(x(alt?0:pos)-20,119,x(alt?0:pos)+20,119,orange45,4)):'')+
   (k<2&&!alt?(k===0?chip48(251,182,86,v,gold45):(v>4?word(x(pos)-72,188,v+'の',23,sea):'')+box(x(pos)-24,156,48,48,gold45,ink,5)+at('moving48',x(pos),180,word(0,10,4,32))):word(200,206,k===4?all:alt?['一の 位','右から 4つ','3万',full.slice(1)+' → '+v][k]:k===2?name[pos]+'の 位':'0も 書く',25,sea)),
   k===4?speak+'。さんまんと、'+({4:'よん',40:'よんじゅう',400:'よんひゃく'})[v]+'です。':undefined)
 })
}
function okutradeStory([n],alt){
 const trade=n>=10,left=n%10,total=n*1000
 const end=n===9?'九千万':n===10?'一億':'一億二千万'
 const speech=n===9?'きゅうせんまん':n===10?'いちおく':'いちおくにせんまん'
 const lines=alt?['千万は 1万の 札が 1000まいです。','1000まいの たばが '+n+'こです。',
  trade?'10たばで 10000まい。これで 1億です。':'9たばは 9000まい。10000まいまで あと 1たばです。',
  left===2?'のこりは 2たば。2000まいです。':trade?'10000まい ちょうどです。':'9000まいの まま 数えます。',
  end+'は、1万が '+total+'こです。']:
  ['千万の 札が '+n+'まい あります。','10まい あれば、1億に かえます。',
   trade?'10まいを ひとまとめに します。':'あと 1まい 足りないので、まだ かえません。',
   trade?(left?'1億に かえて、2まい のこります。':'1億に かえて、のこりは ありません。'):'千万の 札を 9まい のこします。',
   'ぜんぶで '+end+'です。']
 return lines.map((t,k)=>{
  const swap=trade&&k>=(alt?2:3)
  const count=alt&&k===0?1:n
  const group=!alt&&k===2
  const card=i=>{
   const x=69+i%5*65,y=i<5?66:i<10?112:161
   return at('oku48-'+i,x,y,step48(k===1&&alt?i:0,chip48(0,0,59,alt?'1000':'千万',i>=10?gold45:group&&trade?shade47:aqua45,19)))
  }
  const title=alt?'1万の 札を 数える':k?'10まいで 1億':'千万の 札'
  return say48(t,word(200,26,title,21)+
   (swap?chip48(199,89,233,alt?'10000まい ＝ 1億':'1億',shade47,24):
    many(Math.min(count,10),card)+(k>0?box(34,40,331,98,'none',group?orange45:sea,7,'style="stroke-width:3"'):'')+
    (n===9&&k>0?box(300,93,59,38,group?gold45:'none',orange45,4,dash23):''))+
   many(Math.max(0,count-10),i=>card(i+10))+
   word(200,215,k===4?(alt?'1万 × '+total:end):alt?(k===0?'千万 ＝ 1万 × 1000':k===1?'1000まい × '+n:swap&&left?'10000 ＋ 2000':total+'まい'):k<2?n+'まい':!trade?'あと 1まい':k===2?'わくの 中の 10まい':'のこり '+left+'まい',22,sea),
   k===4?(alt?speech+'は、いちまんが '+({9:'きゅうせんこ',10:'いちまんこ',12:'いちまんにせんこ'})[n]+'です。':'ぜんぶで '+speech+'です。'):undefined)
 })
}
function chopackStory([big,rest],alt){
 const name=big+'兆'+(rest?'3億':''),total=10000*big+rest,answer='1億が '+total+'こ'
 const lines=alt?[name+'を、1億の 札で 数えます。','1兆を ほどくと、1億が 10000こです。',
  big===2?'2兆なら 10000こが 2組です。':'1兆の ぶんは 10000こです。',
  rest?'のこりの 3億も たします。':'のこりの 億は ありません。',answer+'です。']:
  ['1億の 札を 2500まいずつ 箱に 入れます。','4箱で 10000まいに なります。',
   '1億が 10000こで 1兆です。',big===2?'同じ 4箱を もう 1組。これで 2兆です。':rest?'この ほかに、1億の 札が 3まいです。':'4箱で 1兆 ちょうどです。',
   (big===2?'あと 3億を たして、':'ぜんぶで ')+name+'です。']
 return lines.map((t,k)=>{
  const rows=k>=3?big:1
  const art=alt?word(200,29,name,25)+many(k>=2?big:1,i=>at('unpack48-'+i,200,73+i*47,chip48(0,0,253,k?'1兆 → 10000こ':big+'兆の ぶん',shade47,22)))+
   (k>=3?word(200,167,(big*10000)+' ＋ '+rest,23):''):
   word(200,25,'1億の 札',21)+many(rows,r=>at('row48-'+r,0,58+r*52,
    many(k<1?1:4,i=>step48(k===1?i*2:0,chip48(42+i*78,0,72,2500,aqua45,19)))+
    (k>=2?box(3,-23,312,46,'none',sea,6)+word(355,8,'1兆',22,sea):'')))+
   (rest&&k>=(big===2?4:3)?many(3,i=>chip48(119+i*81,158,74,'1億',gold45)):'')
  return say48(t,art+word(200,213,k===4?(alt?answer:name):alt?'1億の 札':k===0?'1箱 2500まい':k===1?'2500 × 4 ＝ 10000':'4箱で 1兆',23,sea),
   alt&&k===4?'いちおくが '+(big===1?'いちまん':'にまん')+(rest?'さんこ':'こ')+'です。':undefined)
 })
}

// Upper bead = five units of this rod. Lower beads touching the beam
// form one continuous group; the unused gap is always below that group.
function rod48(i,x,value,place){
 const bead=(p,active,y)=>at('bead48-'+i+'-'+p,x,y,
  '<g data-on48="'+Number(active)+'" data-weight48="'+(p===5?5:1)+'">'+
  box(-22,-9,44,18,active?(p===5?gold45:aqua45):'#f2f4f7',active?ink:'#909eac',7)+
  (active?word(0,6,p===5?5:1,16):'')+'</g>')
 return word(x,22,place,19,navy)+line(x,33,x,209,ink,3)+
  bead(5,value>=5,value>=5?69:40)+many(4,j=>bead(j+1,j<value%5,98+j*21+(j<value%5?0:38)))+
  box(x-39,79,78,9,ink,ink,0)
}
function beamfiveStory([t,u],alt){
 const five=u>=5,value=10*t+u
 const lines=alt?['下の 玉は 1こで 1です。','3こで 3です。',
  five?'上の 玉は、まる 5こぶんです。':'上の 玉が はなれていたら、5は たしません。',
  t?'十の 位は 2。10の たばが 2つです。':five?'5と 3で 8です。':'下の 3こだけです。','合わせて '+value+'です。']:
  ['まんなかの 太い ぼうが、はりです。','下の 玉を 3こ よせると 3です。',
   five?'上の 玉を よせると、5が ふえます。':'上の 玉は はなれているので、数えません。',
   t?'十の 位に 玉を 2こ よせると、20が ふえます。':'十の 位は 0です。',
   (t?'20と 8で ':five?'5と 3で ':'よった 玉だけで ')+value+'です。']
 return lines.map((s,k)=>{
  const upper=k>=2&&five,lower=k?3:0,ten=k>=3?t:0
  const group=(x,y,n,c)=>many(n,j=>step48(j, dot22(x+27*j,y,10,c)))
  const dots=word(104,25,'十の 位',20)+word(282,25,'一の 位',20)+line(189,34,189,171,navy,2,dash23)+
   (ten?many(2,j=>at('bundle48-'+j,104,67+j*54,chip48(0,0,109,10,shade47))):'')+
   (upper?box(211,45,144,42,'#fff3cf',orange45)+group(229,66,5,orange45):k>=2?word(282,74,'上は 0',20):'')+
   group(229,126,k?3:1,sea)
  const board=rod48(0,82,ten,'十')+rod48(1,175,lower+Number(upper)*5,'一')+
   word(308,22,'一の 位',18,navy)+word(308,59,k<2?'上の 玉':upper?'上は 5':'上は 0',21,orange45)+
   line(219,83,256,83,ink,3)+word(293,91,'はり',20)+word(306,140,k?'下は 3':'下の 玉',21,sea)
  const info=k===4?(t?'20 ＋ 8 ＝ 28':five?'5 ＋ 3 ＝ 8':'3'):k===0?alt?'1こで 1':'':k===1?'3':k===3&&t?'20 ＋ 8':upper?'5 ＋ 3':'3'
  return say48(s,(alt?dots:board)+(alt?word(200,211,info,24):word(308,198,info,22,sea)))
 })
}
function beamdecimalStory([a,b,c],alt){
 const units=b?10:1,digit=b?1:2,amount=(a*100+b*10+c)/100,val=String(amount)
 const lines=alt?['大きな 正方形が 1です。','100ますに 分けると、1ますは 0.01です。',
  b?'たて 1列は 10ますで 0.1です。':'小さな 1ますずつ 数えます。',
  b?'7列で 70ます。0.7です。':'7ますで 0.07です。',a?'まるごと 1も 合わせて、1.07です。':'これで '+val+'です。']:
  ['一の 位の 右に、小数点を つけます。','右へ 1つで 0.1の 位。その 右が 0.01の 位です。',
  (b?'0.1':'0.01')+'の 位に、上の 玉を よせます。','同じ 位に 下の 玉を 2こ。5と 2で 7です。',
  a?'一の 位にも 1こ よせて、1.07です。':b?'0.1が 7こで 0.7です。':'玉を よせない 位は 0。0.01が 7こで 0.07です。']
 return lines.map((s,k)=>{
  const active=k>=3?7:k===2?5:0,whole=k===4?a:0
  const ticks=k>=3?7*units:k===2?units:0
  if(alt){
   const grid=box(212,25,160,160,'white',ink,0)+(k?many(100,j=>{
    const cell=box(212+Math.floor(j/10)*16,25+j%10*16,16,16,j<ticks?aqua45:'white',navy,0)
    return j<ticks?step48(Math.floor(j/units),cell):cell
   }):'')
   return say48(s,grid+(whole?box(26,25,160,160,shade47,ink,0)+word(106,114,1,29):word(103,105,k<2?'全部で 1':ticks+'ます',23))+
    word(200,217,k===4?val:k>=2?units===1?'1ますは 0.01':'1列は 0.1':k?'100ます':'1',23,sea))
  }
  const board=rod48(0,55,whole,'一')+rod48(1,145,digit===1?active:0,k?'0.1':'')+
   rod48(2,235,digit===2?active:0,k?'0.01':'')+dot22(100,84,5,orange45)
  return say48(s,board+(k===0?word(335,99,'小数点',21,orange45)+line(305,109,283,216,orange45,2)+line(283,216,100,216,orange45,2)+line(100,216,100,92,orange45,2):
   word(334,68,k===1?'右へ':'5 ＋ '+(k>=3?2:0),21,navy)+word(334,108,k>=2?'＝ '+active:'',21)+
   word(334,166,k===4?val:k>=2?(b?'0.1':'0.01')+'が':'',23,sea)+word(334,197,k===2||k===3?active+'こ':'',20,sea)))
 })
}
