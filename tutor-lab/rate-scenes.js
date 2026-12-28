// per-box model: retain the identity of each apple, including replays.
// The columns in the second view partition the same whole into equal parts.
const by27=['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう','じゅう','じゅういち','じゅうに']
const count27=n=>n===1?'いっこ':n===6?'ろっこ':n===8?'はっこ':by27[n]+'こ'
const boxName27=n=>n===2?'ふたはこ':'ヨンハコ'
function perboxStory([total,boxes],strip){
 const each=total/boxes, out=[]
 const left=200-boxes*43
 function add(k,t,v){
  let art=word(200,24,'りんご '+total+'こ　'+boxes+'箱',23)
  const focus=k>each
  if(strip){
   const pitch=26, start=200-total*pitch/2
   art+=many(total,i=>box(start+pitch*i,47,pitch,41,'#ffe9de',ink,0))

   if(k){
    art+=many(boxes+1,i=>line(start+i*each*pitch,40,start+i*each*pitch,96,sea,4,trace23('cut'+i)))
    art+=many(boxes,i=>word(start+(i+.5)*each*pitch,119,'1箱',19,sea))
   }
   if(k>=2){
    art+=at('sample',k===2?start:200-each*pitch/2,k===2?47:132,
     box(0,0,each*pitch,41,'#fff7e9',colors26[1],0))
   }
   art+=many(total,i=>{
    const move=k>=3&&i<each
    return at('fruit'+i,(move?200-each*pitch/2:start)+pitch*(i+.5),move?153:68,fruit(i,'apple',.51))
   })
  }else{
   art+=many(boxes,i=>box(left+i*86+3,100,80,71,focus&&!i?'#ffe7bb':'#f1f8f7',focus&&!i?colors26[1]:sea,6))
   art+=many(total,i=>{
    const round=Math.floor(i/boxes),col=i%boxes,placed=round<k
    const x=placed?left+43+86*col+(round-(each-1)/2)*24:200+(i-(total-1)/2)*28
    return at('fruit'+i,x,placed?137:63,fruit(i,'apple',.53))
   })
   if(focus)art+=point(left+43,97)+word(200,60,'1箱に '+each+'こ',23,colors26[1])
  }
  if(k===(strip?4:each+2))art+=word(200,210,total+' ÷ '+boxes+' ＝ '+each+'（こ）',25)
  out.push(frame(t,art,v))
 }
 add(0,total+'こを '+boxes+'箱に 分けるよ。',count27(total)+'を '+boxName27(boxes)+'に わけるよ。')
 if(strip){
  add(1,'箱の 数に 合わせて 等しく 切る。','ハコの かずに あわせて ひとしく きる。')
  add(2,'この ひと区切りが 1箱分。','この ひとくぎりが ヒトハコぶん。')
  add(3,'1箱分を 取り出すと '+each+'こ。','ヒトハコぶんを とりだすと '+count27(each)+'。')
 }else{
  for(let i=1;i<=each;i++)add(i,i===1?'どの 箱にも 1こずつ。':i<each?'もう 1こずつ。':'全部 配ったよ。',i===1?'どの はこにも いっこずつ。':i<each?'もう いっこずつ。':'ぜんぶ くばったよ。')
  add(each+1,'1箱だけ 見ると '+each+'こ。','ヒトハコだけ みると '+count27(each)+'。')
 }
 add(strip?4:each+2,'全部の 数を 箱の 数で わるよ。',by27[total]+' わる '+by27[boxes]+'で、ヒトハコ あたり '+count27(each)+'。')
 // Carry the same grouping into the square-metre practice.
 const tile=58,first=200-boxes*tile/2
 out.push(frame('次は 1箱の かわりに 1ます。',word(200,27,'1ます ＝ 1m²',22)+
   many(boxes,i=>box(first+i*tile,55,tile,tile,i?'#eff7fa':'#ffe7bb',ink,0)+many(each,j=>{
    const x=first+(i+.5)*tile+(j-(each-1)/2)*16
    return dot22(x,76,6,navy)+box(x-5,85,10,16,navy,navy,3)
   }))+word(200,151,total+'人を '+boxes+'ますに',23)+
   word(200,195,'1m² あたり '+each+'人',24,sea),'つぎわ、ヒトハコの かわりに ひとます。イチヘイホウメートル あたり '+(each===2?'ふたり':'さんにん')+'。'))
 return out
}
// VisualPen and commonAreaPen: same tile size on both sides, then compare
// a single tile or an equal area. A copy is marked as such.
function bunny27(){
 return '<g fill="white" stroke="#344568" stroke-width="1.7"><path d="M-7 -2 Q-14 -16 -8 -16 Q-5 -16 -2 -5 H2 Q5 -16 8 -16 Q14 -16 7 -2 C19 13 -19 13 -7 -2Z"/></g>'+
 dot22(-4,1,1.6)+dot22(4,1,1.6)+dot22(0,4,1.4,'#b34f3b')
}
const suffix27=n=>n===3?'びき':[6,8,16].includes(n)?'ぴき':'ひき'
const rabbits27=n=>({2:'にひき',3:'さんびき',4:'よんひき',6:'ろっぴき',8:'はっぴき',12:'じゅうにひき',16:'じゅうろっぴき'})[n]
function yardrateStory([a,A,b,B],copy){
 const out=[],winner=B>A?'右':B<A?'左':'同じ'
 function add(k,t,v){
  let art=''
  for(const side of [0,1]){
   const x=side?290:110,per=side?B:A,tiles=side?b:a
   const doubled=copy&&side&&k>=2,solo=!copy&&k>=3
   const cells=doubled?a:tiles, count=cells*per
   const color=side?colors26[1]:sea
   const cx=i=>x+(i%2-.5)*63,cy=i=>tiles===2&&!doubled?103:71+Math.floor(i/2)*64
   if(copy&&k===1&&side){
    for(let j=0;j<tiles;j++){
     art+=at('tile1'+(j+tiles),cx(j),cy(j),'')
     for(let z=0;z<per;z++)art+=at('hare1'+(per*(j+tiles)+z),cx(j)+(z%2-.5)*28,cy(j)+(Math.floor(z/2)-.5)*29+3,'')
    }
   }
   const base=side?'右':'左'
   art+=word(x,26,base+'　'+(solo?per:count)+suffix27(solo?per:count),21,color)
   if(!k)art+=box(x-63,cy(0)-32,126,32*tiles,side?'#fff3dc':'#dcf6ef',color,3)
   else art+=many(solo?1:cells,i=>at('tile'+side+i,solo?x:cx(i),solo?104:cy(i),box(-31.5,-32,63,64,side?'#fff3dc':'#dcf6ef',color,0,i>=tiles?dash23:'')))
   for(let i=0;i<(solo?per:count);i++){
    const cell=Math.floor(i/per),slot=i%per
    const px=(solo?x:cx(cell))+(slot%2-.5)*28
    const py=(solo?104:cy(cell))+(Math.floor(slot/2)-.5)*29+3
    const moving=side===0&&i===per*2-1
    art+=at('hare'+side+i,!k&&moving?cx(0)+14:px,!k&&moving?cy(0)+17:py,bunny27())
   }
   if(k===2&&!copy)art+=box(cx(0)-33,cy(0)-33,66,66,'none',ink,0,dash23)
   if(solo)art+=word(x,164,'1ます',19,color)
   if(doubled)art+=word(x,187,'点線は 写し',16,color)
  }
  if(copy&&k>=3)art+=word(110,190,'4ます',18,sea)
  if(k===4)art+=word(200,216,winner==='同じ'?'こみぐあいは 同じ':winner+'の ほうが こんでいる',22)
  else if(k<2)art+=word(200,206,k?'1ますの 広さは 同じ':'うさぎの 小屋',21)
  out.push(frame(t,art,v))
 }
 add(0,'左は 12ひき。右は '+b*B+suffix27(b*B)+'。','ひだりは じゅうにひき。みぎわ、'+rabbits27(b*B)+'。')
 add(1,'同じ 広さに 区切って ならすよ。','おなじ ひろさに くぎって ならすよ。')
 if(copy){
  add(2,'右の 小屋を もう 1つ 写すよ。','みぎの こやを もう ひとつ うつすよ。')
  add(3,'4ますずつで、12ひきと '+a*B+suffix27(a*B)+'。','よんますずつで、じゅうにひきと '+rabbits27(a*B)+'。')
 }else{
  add(2,'左は 4ます、右は 2ます。','ひだりは よんます、みぎは にます。')
  add(3,'1ますなら、3びきと '+B+suffix27(B)+'。','ひとますなら、さんびきと '+rabbits27(B)+'。')
 }
 add(4,B===A?'1ますの 数は 同じだね。':winner+'は 1ますに 多く いるよ。',B===A?'ひとますの かずわ おなじだね。':(B>A?'みぎ':'ひだり')+'わ ひとますに おおく いるよ。')
 return out
}

// raceTrack uses distance / time on one common course. Keep the
// camera fixed between examples, with the centre tick as the position.
const seconds27=n=>by27[n]+'びょう',metres27=n=>by27[n]+'めーとる'
function car27(i){
 const c=[colors26[1],navy][i]
 return box(-18,-13,36,23,c,ink,5)+word(0,5,i?'B':'A',18,'white')+
 dot22(-10,11,4)+dot22(10,11,4)+line(0,11,0,18,c,3)
}
function pacecarStory([da,ta,db,tb],race){
 const out=[],sa=da/ta,sb=db/tb
 function add(k,t,v){
  let art=''
  const elapsed=race?Math.min(2,k):Number(k>=2)
  for(const [i,d,time] of [[0,da,ta],[1,db,tb]]){
   const rate=d/time, y=76+i*86, x=39, color=i?navy:colors26[1]
   const progress=elapsed*rate*26
   const upper=k===0||(!race&&k===1)
   art+=word(200,y-49,upper?(i?'B':'A')+'　'+time+'秒で '+d+'m':race?(i?'B':'A')+'　'+elapsed+'秒で '+elapsed*rate+'m':d+' ÷ '+time+' ＝ '+rate+'（m）',21,color)
   art+=line(x,y,x+312,y,'#b4c3d4',3)+many(13,j=>line(x+26*j,y-5,x+26*j,y+5,ink,1.5))
   if(upper){
    art+=line(x,y,x+26*d,y,color,6)
    if(k===1)art+=many(time+1,j=>line(x+26*j*rate,y-12,x+26*j*rate,y+8,ink,3,trace23('sec'+i+'-'+j)))
    art+=word(x+26*d,y-18,d+'m',18,color)
   }else{
    art+=line(x,y,x+26*d,y,'#c3d3dd',5)
    art+=line(x,y,x+progress,y,color,6,'pathLength="1" data-drive="'+i+'"')
    if(elapsed===2)art+=line(x+26*rate,y-11,x+26*rate,y+7,ink,3)
   }
   art+=at('car'+i,x+progress,y-18,car27(i))
  }
  const verdict=sa===sb?'同じ 速さ':(sa>sb?'A':'B')+'の ほうが 速い'
  art+=word(200,211,k===3?verdict:k===0?'1目もりは 1m':!race&&k===1?'1区切りが 1秒分':elapsed+'秒後',22)
  out.push(frame(t,art,v))
 }
 add(0,'どちらも 途中で 速さを 変えないよ。','どちらの くるまも、とちゅうで はやさを かえないよ。')
 if(race){
  add(1,'同じ スタートから 1秒。','おなじ すたーとから いちびょう。')
  add(2,'もう 1秒。ここで いっしょに 止める。','もう いちびょう。ここで いっしょに とめる。')
 }else{
  add(1,'道のりを 秒の 数で 分けるよ。','みちのりを びょうの かずで わけるよ。')
  add(2,'1秒分だけ 進めるよ。','いちびょうぶんだけ すすめるよ。')
 }
 add(3,sa===sb?'同じ 時間で 同じ 道のりだね。':(sa>sb?'A':'B')+'が 同じ 時間に 遠くまで 進む。',sa===sb?'おなじ じかんで おなじ みちのりだね。':(sa>sb?'エー':'ビー')+'が おなじ じかんに とおくまで すすむ。')
 return out
}
// Like travelScene, count whole intervals. Keep seconds and metres on
// aligned scales. The alternative checks the time by multiplication.
function triptimeStory([d,v],axes){
 const out=[],time=d/v,pitch=25*v,x=47
 function add(k,t,s){
  const j=Math.min(time,k),end=x+pitch*j
  let art=word(200,26,'秒速 '+v+'m　　道のり '+d+'m',22)
  if(axes){
   for(const [i,y] of [[0,91],[1,142]]){
    const color=i?navy:sea
    art+=word(20,y+6,i?'秒':'m',18,color)+line(x,y,x+25*d,y,ink,2)
    art+=many(j+1,l=>line(x+l*pitch,y-7,x+l*pitch,y+7,color,3)+word(x+l*pitch,y+(i?33:-15),i?l:v*l,23,color))
    if(j<time)art+=word(x+d*25,76,d,23,sea)
   }
   art+=many(j+1,i=>line(x+i*pitch,100,x+i*pitch,133,ink,2,dash23))
   art+=at('mark',end,117,dot22(0,0,6,sun))
  }else{
   art+=line(x,113,x+25*d,113,ink,3)+many(d+1,i=>line(x+25*i,106,x+25*i,119,ink,2))
   art+=many(j,i=>box(x+i*pitch,125,pitch,35,i%2?palette22[2]:palette22[0],ink,0)+word(x+(i+.5)*pitch,150,'1秒',19))
   art+=word(x+25*d,62,'ゴール',19)+line(x+25*d,70,x+25*d,112,colors26[1],3)+at('car0',end,95,car27(0))
  }
  art+=word(200,211,k>time?(axes?v+' × '+time+' ＝ '+d+'（m）':d+' ÷ '+v+' ＝ '+time+'（秒）'):j?j+'秒で '+j*v+'m':'1秒で '+v+'m',24)
  out.push(frame(t,art,s))
 }
 add(0,'1秒で '+v+'mずつ 進むよ。','いちびょうで '+metres27(v)+'ずつ すすむよ。')
 for(let i=1;i<=time;i++)add(i,i+'秒で '+i*v+'m。'+(i===time?'ついたね。':''),seconds27(i)+'で '+metres27(i*v)+'。'+(i===time?'ついたね。':''))
 add(time+1,axes?time+'秒分で '+d+'mに もどるね。':v+'mが '+time+'こ分。'+time+'秒だね。',axes?seconds27(time)+'ぶんで '+metres27(d)+'に もどるね。':metres27(v)+'が '+count27(time)+'ぶん。'+seconds27(time)+'だね。')
 return out
}

// Keep distance and the centre marker together at constant speed.
// The narration and the learner may pause between seconds.
function drive27(el,from,to,list){
 const x=from[0],end=to[0],y=to[1]
 list.push(el.animate([x,end].map(value=>({transform:'translate('+value+'px,'+y+'px)'})),{duration:1000,easing:'linear'}))
 const trail=el.ownerSVGElement.querySelector('[data-drive="'+el.dataset.piece.slice(-1)+'"]')
 if(trail){
  const fraction=(x-39)/(end-39)
  const start=Number.isFinite(fraction)?Math.min(1,fraction):0
  list.push(trail.animate([{strokeDasharray:'1 1',strokeDashoffset:1-start},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:1000,easing:'linear'}))
 }
}
