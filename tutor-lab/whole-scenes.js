// A fixed 1 m ruler. The ribbon translates as one object. In the
// alternative view it stays put and the jumps start at its left end.
function ribbonMeasure([start,n],walk){
 const frames=[],first=start===0,w=66,x=35
 const art=k=>{
  const left=x+w*(walk||k===0?start:0)
  const ribbon=at('strip',left,34,word(n*w/2,-11,'リボン',21)+box(0,0,n*w,32,lemon,ink,1)+line(0,33,0,57,callout,3)+line(n*w,33,n*w,57,callout,3))
  let s=ribbon
  s+=line(x,97,x+w*5,97)+many(6,i=>line(x+i*w,90,x+i*w,110))
  s+=word(x,134,'0',21)+word(345,134,'1 m',21)
  if(k===0&&first)s+=word(200,187,'1 m を 5等分',26)
  if(k===1)s+=point(left,89)+word(200,191,walk?'左はしから':'0に そろえる',25)
  if(k>=2)for(let i=0;i<n;i++){
   const p=left+i*w
   const cell=walk?'<path d="M'+p+' 97 q33 -48 66 0" fill="none" stroke="'+sea+'" stroke-width="5"/>':box(p,34,w,32,mint,ink,0)
   const piece=cell+word(p+w/2,59,i+1,21)
   s+=k===2?revealAt(350*i,piece):piece
  }
  if(k===2)s+=unitFraction(138,185,1,5)+word(226,193,'m が '+n+'こ',24)
  if(k===3)s+=unitFraction(179,185,n,5)+word(227,194,'m',26)
  return s
 }
 frames.push(frame(first?'1 mを 同じ 長さに 5つに 分けるよ。':n===2?'同じ リボンを 右へ ずらしたよ。':'今度は 少し 長い リボンだよ。',art(0),first?'いちメートルを おなじ ながさに いつつに わけるよ。':n===2?'おなじ リボンを みぎへ ずらしたよ。':'こんどは すこし ながい リボンだよ。'))
 const aim=walk?'左はしから 右はしまで 進むよ。':first?'左はしを 0に そろえたよ。':'長さを かえずに 0に もどすよ。'
 frames.push(frame(aim,art(1),walk?'ひだりはしから みぎはしまで すすむよ。':first?'ひだりはしを ぜろに そろえたよ。':'ながさを かえずに ぜろに もどすよ。'))
 frames.push(moving('5分の1 mが '+n+'こ。',art(2),'ごぶんのいちメートルが '+(n===2?'にこ':'さんこ')+'。'))
 frames.push(frame((start&&n===2?'ずらしても ':'長さは ')+'5分の'+n+' m。',art(3),(start&&n===2?'ずらしても ':'ながさは ')+fracVoice(n,5)+'メートル。'))
 return frames
}

// Same partition for the whole and the partial piece. Adapted from the
// rows and line of GradeFourFractionModel. No auto-rescaling at 1.
function unitTrack(n,d,limit,axis,cut,count,whole=0,shown=limit){
 const unit=336/limit,w=unit/d,x=32,y=94
 let s=''
 if(axis){
  s+=line(x,y,368,y)
  for(let i=0;i<=limit*d;i++){
   const p=x+i*w,major=i%d===0
   if(major||i<=shown*d&&(cut||i>whole*d))s+=line(p,major?y-17:y-8,p,y+8,ink,major?3:2)
   if(major)s+=word(p,y+35,i/d,23)
  }
 }else{
  for(let j=0;j<shown;j++){
   const p=x+j*unit
   s+=box(p,52,unit,59,j<whole&&!cut?mint:'white',ink,0)
   if(cut||j>=whole)s+=many(d-1,i=>line(p+w*(i+1),52,p+w*(i+1),111,ink,2))
   if(j<whole&&!cut)s+=word(p+unit/2,91,1,28)
  }
  s+=word(x+unit/2,29,'1まい',22)+line(x,36,x+unit,36,ink,2)+line(x,31,x,41)+line(x+unit,31,x+unit,41)
 }
 if(axis&&!cut&&whole)s+=many(whole,i=>line(x+i*unit,91,x+(i+1)*unit,91,sea,7))
 for(let i=!cut?whole*d:0;i<n;i++){
  const p=x+i*w,base=i<(whole||1)*d
  const cell=axis?'<path d="M'+p+' 94 q'+w/2+' -56 '+w+' 0" fill="none" stroke="'+(base?sea:callout)+'" stroke-width="4"/>':
   box(p,52,w,59,base?mint:lemon,ink,0)
  const label=count?word(p+w/2,axis?54:89,i+1,22):''
  s+=count==='animate'?(whole?cell+revealAt(i*205,label):revealAt(i*205,cell+label)):cell+label
 }
 if(!axis)s+=many(shown-1,i=>line(x+unit*(i+1),46,x+unit*(i+1),118,ink,4))
 if(axis){const dot=at('tip'+n,x+n*w,y,ball(7,sea));s+=count==='animate'&&!whole?revealAt(n*205,dot):dot}
 return s
}
function fractionBoundary(n,axis){
 const first=n===3,exact=n===4,small=n<4,out=[]
 const graphic=count=>unitTrack(n,4,2,axis,true,count)
 if(first){
  out.push(frame(axis?'0から 1までを 4等分するよ。':'板チョコ 1まいを 4等分するよ。',unitTrack(1,4,2,axis,true,false)+unitFraction(172,183,1,4)+word(228,192,axis?'ずつ':'まい',22),axis?'ぜろから いちまでを よんとうぶんするよ。':'いたチョコ いちまいを よんとうぶんするよ。'))
 }
 const f=unitFraction(92,184,n,4)
 out.push(moving('4分の1が '+n+'こ。',graphic('animate')+revealAt(205*n,f+word(213,193,'1こ分は',22)+unitFraction(298,184,1,4)),'よんぶんのいちが '+sayDigit[n]+'こ。'))
 if(first)out.push(frame('上の 3が 分子。下の 4が 分母。',graphic(true)+unitFraction(121,182,n,4)+word(242,173,'分子　3こ分',21,callout)+word(242,211,'分母　4等分',21,navy),'うえの さんが ぶんし。したの よんが ぶんぼ。'))
 const how=small?'まだ 1に とどかないね。':exact?'4分の4は ちょうど 1。':'一つ分だけ 1を こえたね。'
 const eq=f+word(157,195,small?'＜':exact?'＝':'＞',30)+word(209,194,1,27)
 out.push(frame(how,graphic(true)+eq+(axis?line(200,25,200,82,callout,3,'stroke-dasharray="6 4"')+line(187,135,213,135,callout,3):line(200,42,200,123,callout,4)),small?'まだ いちに とどかないね。':exact?'よんぶんのよんは ちょうど いち。':'ひとつぶんだけ いちを こえたね。'))
 const rule=small?'分子が 分母より 小さいと 真分数。':exact?'分子と 分母が 同じでも 仮分数だよ。':'分子が 分母より 大きいときも 仮分数。'
 const voice=small?'ぶんしが ぶんぼより ちいさいと しんぶんすう。':exact?'ぶんしと ぶんぼが おなじでも かぶんすうだよ。':'ぶんしが ぶんぼより おおきいときも かぶんすう。'
 out.push(frame(rule,graphic(true)+eq+word(309,193,small?'真分数':'仮分数',25,navy),voice))
 // The practice also names mixed numbers. Keep the quantity fixed as
 // the representation changes, then unpack the whole in the next lesson.
 if(n>4){
  const both=unitFraction(125,185,n,4)+word(187,195,'＝',28)+word(235,196,1,30)+unitFraction(271,185,1,4)
  out.push(frame('1と 4分の1。こう 書くと 帯分数だよ。',graphic(true)+both+
   word(58,193,'仮分数',21,navy)+word(344,193,'帯分数',21,navy),'いちと よんぶんのいち。こう かくと たいぶんすうだよ。'))
 }
 return out
}
function unpackThirds([whole,rest],axis){
 const n=whole*3+rest,first=rest===1
 const fig=(cut,count)=>unitTrack(n,3,3,axis,cut,count,whole)
 const original=word(93,197,whole,32)+unitFraction(133,185,rest,3)
 const desc=whole+'と 3分の'+rest
 const frames=[frame(first?'1と 3分の1。はしの 3分の1に 注目。':'今度は '+desc+'。',fig(false,false)+point(32+(whole*3+.5)*336/9,axis?61:46)+original+word(237,193,'帯分数',24),first?'いちと さんぶんのいち。はしの さんぶんのいちに ちゅうもく。':'こんどわ '+sayDigit[whole]+'と '+fracVoice(rest,3)+'。')]
 if(first)frames.push(frame('1と 分数を ならべた 帯分数だよ。',fig(false,false)+original+line(77,211,108,211,sea,4)+line(119,221,148,221,callout,4)+word(237,193,'帯分数',24),'いちと ぶんすうを ならべた たいぶんすうだよ。'))
 const msg=whole===1?'1の 中にも 3分の1が 3こ。':'1が 2つで 3分の1が 6こ。'
 frames.push(moving(msg,fig(true,false)+revealAt(180,box(28,axis?56:48,112*whole+8,axis?45:67,'none',sea,4,'stroke-dasharray="6 3"'))+revealAt(360,word(122,194,whole,26)+word(179,194,'＝',26)+unitFraction(234,185,3*whole,3)),whole===1?'いちの なかにも さんぶんのいちが さんこ。':'いちが ふたつで さんぶんのいちが ろっこ。'))
 frames.push(moving('はしの '+rest+'こも 合わせて '+n+'こ。',fig(true,'animate')+revealAt(205*n,word(200,194,whole*3+' ＋ '+rest+' ＝ '+n,27)),'はしの '+(rest===1?'いっこ':'にこ')+'も あわせて '+(n===8?'はっこ':sayDigit[n]+'こ')+'。'))
 frames.push(frame('仮分数で 書くと 3分の'+n+'。',fig(true,true)+original+word(193,195,'＝',29)+unitFraction(255,185,n,3)+word(332,194,'仮分数',21,navy),'かぶんすうで かくと '+fracVoice(n,3)+'。'))
 return frames
}

// app-87 g1h separates a share from every whole. Keep the strips at
// their original scale, including when one person's share exceeds 1.
function quotientStory([n,d],water){
 const first=n===1,w=132/d,frac=fracVoice(n,d),frames=[]
 const people=d===2?'ふたり':'よにん'
 const item=water?' L':'まい'
 const scene=n+item+'を '+d+'人で 同じだけ 分けるよ。'
 const amount=water?sayDigit[n]+'リットル':(first?'いちまい':'さんまい')
 const equation=word(135,192,n+' ÷ '+d+' ＝',26)+unitFraction(241,183,n,d)+word(305,192,item,22)
 if(water){
  function jugs(mode){
   const pouring=mode===1,full=mode>0,h=40
   const jug=(x,depth,flow,max)=>vessel(x,145,46,max*h+8,depth,flow)+many(max,j=>line(x-23,145-h*(j+1),x-9,145-h*(j+1),ink,2))
   let s=jug(49,full&&!pouring?0:n*h,pouring?'out':'',3)
   const start=255-30*(d-1)
   for(let i=0;i<d;i++){
    const x=start+60*i
    s+=jug(x,full?h*n/d:0,pouring?'in':'',2)
    if(full)s+=revealAt(pouring?1420:0,many(2*d-1,j=>line(x+14,145-h*(j+1)/d,x+23,145-h*(j+1)/d,ink,1.8)))
   }
   s+=word(109,111,'1 L',20)+line(75,105,88,105,ink,2)
   s+=word(255,26,d+'人',23)+word(255,49,'一人に 一つずつ',20)
   if(full)s+=revealAt(pouring?1450:0,line(start-25,145-h*n/d,start+60*(d-1)+25,145-h*n/d,callout,3,'stroke-dasharray="5 5"'))
   return s
  }
  frames.push(frame(scene,jugs(0)+word(200,194,n+' L',27),amount+'を '+people+'で おなじだけ わけるよ。'))
  frames.push(moving('同じ ますに 同じ 高さまで。',jugs(1)+revealAt(1480,word(200,194,'同じ かさ',24)),'おなじ ますに おなじ たかさまで。'))
  const h=40/d,x=255-30*(d-1)
  const ticks=many(n,i=>revealAt(260*i,box(x-21,145-h*(i+1),42,h,'#ffda87',ink,0)))
  frames.push(moving('一人分は '+d+'分の1 Lが '+n+'こ。',jugs(2)+ticks+unitFraction(150,182,1,d)+word(240,191,'L が '+n+'こ',24),'ひとりぶんは '+fracVoice(1,d)+'リットルが '+(first?'いっこ':'さんこ')+'。'))
  frames.push(frame(n+' ÷ '+d+' は '+d+'分の'+n+'。',jugs(2)+equation, sayDigit[n]+' わる '+sayDigit[d]+'は '+frac+'。'))
  return frames
 }
 function chocolate(k){
  const split=k>0,move=k>=2
  let s=word(76,24,'1まい',21)+line(10,30,142,30,ink,2)+line(10,26,10,34)+line(142,26,142,34)+word(248,24,'一人分',22)
  const y=i=>80+43*(i-(n-1)/2)
  for(let i=0;i<n;i++){
   s+=box(10,y(i),132,30,'#f9ddb7',ink,0)
   if(split){
    s+=many(d-1,j=>line(10+w*(j+1),y(i),10+w*(j+1),y(i)+30,ink,2))
    if(move)s+=box(142-w,y(i),w,30,'white',ink,0,'stroke-dasharray="5 3"')
    s+=at('shareCut'+i,move?182+i*w:142-w,move?80:y(i),box(0,0,w,30,mint,ink,0)+word(w/2,23,i+1,20))
   }
  }
  s+=box(182,80,132,30,'none',navy,0,'stroke-dasharray="4 4"')+line(182,117,314,117,navy,2)+line(182,113,182,121,navy)+line(314,113,314,121,navy)+word(248,144,'1まい分',20)
  return s
 }
 frames.push(frame(scene,chocolate(0)+word(200,195,n+' ÷ '+d,28),amount+'を '+people+'で おなじだけ わけるよ。'))
 frames.push(moving('どの 板も '+d+'等分。一切れは '+d+'分の1まい。',chocolate(1)+revealAt(320,unitFraction(172,186,1,d)+word(229,194,'まい',21)),'どの いたも '+sayDigit[d]+'とうぶん。ひときれは '+fracVoice(1,d)+'まい。'))
 frames.push(frame(first?'一人に 一切れずつ。':'それぞれの 板から 一切れずつ 集めるよ。',chocolate(2)+word(200,194,(n===1?'一切れ':'3切れ'),26),first?'ひとりに ひときれずつ。':'それぞれの いたから ひときれずつ あつめるよ。'))
 if(n===3&&d===2)frames.push(frame('2人で 半分ずつ。3まいから 3切れだね。',chocolate(3)+unitFraction(128,187,n,d)+word(252,177,'集めた 3切れ',21,callout)+word(252,214,'1まいを 2等分',21,navy),'ふたりで はんぶんずつ。さんまいから さんきれだね。'))
 frames.push(frame('一人分は '+d+'分の'+n+'まい。',chocolate(3)+equation,'ひとりぶんは '+frac+'まい。'))
 return frames
}
