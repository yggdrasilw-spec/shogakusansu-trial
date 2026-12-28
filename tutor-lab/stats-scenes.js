// Records stay attached to the same data-piece through a move and its reverse.
const num31=n=>({0:'ぜろ',1:'いち',2:'に',3:'さん',4:'よん',4.5:'よんてんご',5:'ご',6:'ろく',7:'なな',8:'はち',9:'きゅう',10:'じゅう',40:'よんじゅう',60:'ろくじゅう',80:'はちじゅう'})[n]
const people31=n=>['ぜろにん','ひとり','ふたり','さんにん','よにん','ごにん','ろくにん','ななにん','はちにん','きゅうにん','じゅうにん'][n]
const note31=(id,x,y,n,lit=false)=>at('record'+id,x,y,box(-20,-16,40,32,lit?sun:'white',lit?red29:ink,6)+word(0,8,n,23))
function classmarkStory([mark],bars){
 // Equal widths. Keep the left end closed even in the last displayed class.
 const values=[3,7,9,11,mark],counts=[0,0,0],left=65,w=94,bottom=151
 const columns=values.map(v=>Math.floor((v-2)/4)),heights=columns.map(i=>++counts[i])
 const j=columns.at(-1),lo=2+4*j,n=counts[1],x=i=>left+i*w
 const out=[]
 function add(k,t,s){
  const chart=k>=3||(bars&&k>=1)
  const moved=k>=2
  let g=''
  if(chart){
   g+=word(31,33,'人',20)+many(4,i=>word(41,bottom+7-i*34,i,19)+line(left-4,bottom-i*34,x(3),bottom-i*34,'#98b2be',1))
   for(let i=0;i<3;i++){
    const full=bars&&k===1?counts[i]-(i===j?1:0):counts[i]
    if(full)g+=box(x(i),bottom-full*34,w,full*34,i===1?mint28:sky29,ink,0,'data-bar="'+full+'"')
   }
  }
  const target=k>=3?1:j
  if(!chart)g+=many(3,i=>box(x(i)+2,44,w-4,107,i===j?'#fff5dc':'#f6fafb',i===j?red29:ink,4))
  else g+=box(x(target)+2,46,w-4,105,'none',red29,2,'stroke-dasharray="5 5"')
  g+=line(left,bottom,x(3),bottom)+many(4,i=>line(x(i),bottom,x(i),bottom+6)+word(x(i),181,2+i*4,21))
  g+=word(379,180,'分',19)
  if(k<3){
   values.forEach((v,i)=>{
    const active=i===4,put=active?moved:k>=1
    g+=note31(i,put?x(columns[i]+.5):84+i*57,put?bottom+17-heights[i]*34:21,v,active)
   })
   g+=word(200,216,lo+'分以上　'+(lo+4)+'分未満',22,red29)
  }else{
   g+=line(x(2),bottom-34*n,left,bottom-34*n,red29,3,trace23('height'))
   g+=word(200,216,'6分以上 10分未満　'+n+'人',22,sea)
  }
  out.push(frame(t,g,s))
 }
 add(0,'5人の 読書時間。黄色は '+mark+'分。','ごにんの どくしょじかん。きいろは '+({5:'ごふん',6:'ろっぷん',10:'じゅっぷん'})[mark]+'。')
 if(bars){
  add(1,'まず 白い 4人分。1人で 縦に 1目もり。','まず しろい よにんぶん。ひとりで たてに ひとめもり。')
  add(2,'黄色も 入れると、この棒が 1目もり 高くなる。','きいろも いれると、このぼうが ひとめもり たかくなる。')
 }else{
  add(1,'白い 4人分を 分ける。この 組が 階級。','しろい よにんぶんを わける。この くみが かいきゅう。')
  add(2,mark===5?'5分は 2分から 6分の 手前までの 組。':mark+'分 ちょうど。ここから 始まる 組に 入る。',mark===5?'ごふんは にふんから ろっぷんの てまえまでの くみ。':(mark===6?'ろっぷん':'じゅっぷん')+' ちょうど。ここから始まる組に入ります。')

 }
 add(3,'真ん中の 棒の 上を 左へ。'+n+'人。これが 度数。','まんなかの ぼうを ひだりへ たどると '+people31(n)+'。これが どすう。')
 return out
}
function midpairStory(values,dots){
 const out=[],n=values.length,a=[...values].sort((a,b)=>a-b)
 const l=a[Math.floor((n-1)/2)],r=a[Math.floor(n/2)],mid=(l+r)/2
 const x=v=>32+42*(v-2),pos=i=>200+(i-(n-1)/2)*56
 function add(k,t,s){
  let g=word(200,25,n+'人の 記録（分）',21)
  if(dots)g+=line(32,126,326,126)+many(8,i=>line(x(i+2),122,x(i+2),132)+word(x(i+2),155,i+2,21))+word(366,155,'分',20)
  const depth=Math.max(0,Math.min(2,k-1))
  for(let i=0;i<n;i++){
   const v=values[i],rank=a.indexOf(v),outside=rank<depth||rank>=n-depth
   const px=k===0?pos(i):dots?x(v):pos(rank)
   const lit=k>=3&&!outside
   const mark=dots?bead29(0,0,13,lit?sun:mint28)+(k?'':word(0,6,v,19)):box(-23,-21,46,42,lit?sun:'white',lit?red29:ink,6)+word(0,9,v,26)
   g+=at('rank'+i,px,k===0?63:dots?103:137,(outside?'<g opacity=".25">'+mark+'</g>'+line(-13,13,13,-13,ink,3):mark))
  }

  if(k===2||k===3)g+=word(200,202,k===2?'両はしを 1人ずつ':n%2?'1人 残る':'2人 残る',22,blue29)
  if(k===4){
   g+=point(dots?x(mid):200,dots?83:109)
   g+=word(200,195,n%2?'真ん中は 1人':'（'+l+' ＋ '+r+'）÷ 2 ＝ '+mid,22)
   g+=word(200,218,'中央値　'+mid+'分',24,sea)
  }
  out.push(frame(t,g,s))
 }
 add(0,n+'人が 走った 時間。順番は ばらばら。',people31(n)+'が はしった じかん。じゅんばんは ばらばら。')
 add(1,dots?'時間の 目もりに 点を 置く。':'小さい順に カードを 並べる。',dots?'じかんの めもりに てんを おく。':'ちいさいじゅんに かーどを ならべる。')
 add(2,'最短と 最長を 1人ずつ はずす。','さいたんと さいちょうを ひとりずつ はずす。')
 add(3,n%2?'もう 1組 はずすと、真ん中は 1人。':'もう 1組 はずすと、真ん中は 2人。','もう ひとくみ はずすと、まんなかは '+(n%2?'ひとり。':'ふたり。'))
 add(4,n%2?'残った 4分が 中央値。':l+'分と '+r+'分の ちょうど 真ん中。',n%2?'のこった よんぷんが ちゅうおうち。':'ちゅうおうの ふたりの へいきん。ちゅうおうちは '+num31(mid)+'ふん。')
 return out
}
function tallestStory(values,table){
 const out=[],freq=[2,3,4,5].map(v=>values.filter(n=>n===v).length)
 const high=Math.max(...freq),modes=[2,3,4,5].filter((_,i)=>freq[i]===high)
 const place=i=>table?126+72*i:80+80*i
 function add(k,t,s){
  let g=!table&&k>=2?'':word(200,22,'読んだ 冊数　1人に 1まい',20)
  if(!k)g+=many(values.length,i=>note31(i,200+(i-3)*52,52,values[i]))
  if(k){
   if(table)g+=word(48,73,'冊数',20)+word(48,133,'人数',20)
   else g+=line(40,139,360,139)
   for(let i=0;i<4;i++){
    const px=place(i),lit=k>=2&&freq[i]===high
    if(table){
     g+=box(px-36,41,72,52,k===3&&lit?sun:'white',ink,0)+word(px,74,i+2,24)
     g+=box(px-36,93,72,64,lit?mint28:'white',ink,0)
     if(k>=2)g+=word(px,134,freq[i],25,lit?sea:ink)
    }else{
     g+=box(px-28,145,56,30,k===3&&lit?sun:'white',ink,5)+word(px,168,(i+2)+'冊',21)
     if(lit)g+=word(px,130-high*32,high+'人',21,sea)
    }
   }
   if(!table||k===1)values.forEach((v,i)=>{
    const rank=values.slice(0,i).filter(a=>a===v).length
    g+=table?at('record'+i,place(v-2)+(rank-(freq[v-2]-1)/2)*18,125,bead29(0,0,7,sky29)):
     note31(i,place(v-2),121-32*rank,v)
   })
  }
  if(k===3)g+=word(200,212,'最頻値は '+modes.join('冊 と ')+'冊',24,blue29)
  out.push(frame(t,g,s))
 }
 add(0,'7人の 記録。1まいに 1人の 冊数。','ななにんの きろく。いちまいに ひとりの さっすう。')
 add(1,table?'同じ 冊数の ところに、1人 1つの 点。':'同じ 冊数を 上に 積む。',table?'おなじ さっすうの ところに、ひとり ひとつの てん。':'おなじ さっすうを うえに つむ。')
 add(2,'いちばん 多いのは '+high+'人。'+(modes.length>1?'最多が 3か所。':'どの 冊数か 見るよ。'),'いちばん おおいのは '+people31(high)+'。'+(modes.length>1?'さいたが さんかしょ。':'どの さっすうか みるよ。'))
 add(3,'最頻値は いちばん 多く 出た 冊数だよ。','さいひんちは いちばん おおく でた さっすう。'+modes.map(v=>({2:'ニサツ',4:'ヨンサツ',5:'ゴサツ'})[v]).join('と')+'です。')
 return out
}
function pollpairStory([selected],table){
 // The selected count in B alone varies. Normalize both groups to one width
 // or compare equivalent counts per ten, without treating copies as new votes.
 const out=[],pct=selected*10
 const result=selected===6?'同じ':selected<6?'Ａが 高い':'Ｂが 高い'
 function add(k,t,s){
  let g=word(200,22,'図書係を 希望した人',22)
  for(let i=0;i<2;i++){
   const n=i?10:5,yes=i?selected:3,y=65+72*i
   const scaled=k>=1
   const w=scaled&&!table?270/n:27
   g+=word(25,y+6,i?'Ｂ':'Ａ',23)
   if(!scaled)g+=word(358,y+6,n+'人',20)
   if(scaled&&table&&i===0){
    g+=box(182,y-21,134,42,'#fff6dd',red29,3,'stroke-dasharray="4 3"')
    for(let j=0;j<5;j++)g+=at('copy'+j,196+j*27,y,bead29(0,0,10,j<yes?sun:'white'))
   }
   if(scaled&&!table)g+=box(47,y-16,270,32,'white',ink,0)
   for(let j=0;j<n;j++){
    g+=at('vote'+i+'-'+j,47+w*(j+.5),y,scaled&&!table?box(-w/2,-16,w,32,j<yes?sun:'white',ink,0):bead29(0,0,10,j<yes?sun:'white'))
   }
   if(k>=2)g+=word(358,y+6,(i?pct:60)+'%',21,sea)
   g+=word(183,y+36,scaled&&table&&!i?'10人なら 6人':n+'人のうち '+yes+'人',19,ink)
  }
  if(k>=2&&!table)g+=line(209,39,209,82,blue29,3)+line(209,114,209,156,blue29,3)
  g+=word(200,212,k===0?'黄色が 希望した人':k===1?table?'同じ 割合で 10人なら':'どちらの 帯も 全部で 100%':k===2?table?'10人のうち 1人で 10%':'Ａは 1人で 20%　Ｂは 10%':'この 2組での 割合は '+result,22,blue29)
  out.push(frame(t,g,s))
 }
 add(0,'Ａは 5人中 3人。Ｂは 10人中 '+selected+'人。','えーは ごにんちゅう さんにん。びーは じゅうにんちゅう、'+(selected===8?'ハチニン':people31(selected))+'。')
 add(1,table?'Ａの 全部と 希望者を ともに 2倍。':'5人も 10人も 全体を 同じ 長さに。',table?'えーの ぜんぶと きぼうしゃを ともに にばい。':'ごにんも じゅうにんも ぜんたいを おなじ ながさに。')
 add(2,'Ａは 60%。Ｂは '+pct+'%。','えーは ろくじゅっぱーせんと。びーは、'+({4:'ヨン',6:'ロク',8:'ハチ'})[selected]+'ジュッパーセント。')
 add(3,selected===4?'人数は Ｂが 多い。割合は Ａが 高い。':selected===6?'人数が ちがっても、希望した 割合は 同じ。':'この 2組では Ｂの 割合が 高い。',selected===4?'にんずうは びーが おおい。わりあいは えーが たかい。':selected===6?'にんずうが ちがっても、きぼうした わりあいは おなじ。':'この ふたくみでは びーの わりあいが たかい。')
 return out
}
