// Top view of compass-model's fixed needle and radius. The moving point and
// its stroke must have the same progress, including the wheel's floor trace.
function ring24(x,y,r,c=ink){
 return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="none" stroke="'+c+'" stroke-width="3"/>'
}
const sweep24='pathLength="1" data-sweep="true"'
function animateSweep24(film,animations,amount){
 for(const path of film.querySelectorAll('[data-sweep]'))animations.push(path.animate(
  [{strokeDasharray:'1 1',strokeDashoffset:amount},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:970,easing:'ease-in-out'}))
}
function needleturnStory([r,a],split){
 const R=r*26,x=112,y=96,out=[],cm=n=>read19(n)+'せんちめーとる'
 const rod=(color)=>line(0,0,R,0,color,7)+many(2,i=>line(i*R,-7,i*R,7,color,3))
 const p=ray22(x,y,R,a).join(' '),q=ray22(x,y,R,a+180).join(' ')
 const arc=' A'+R+' '+R+' 0 0 1 '
 const rim='<path d="M'+p+arc+q+arc+p+'" fill="none" stroke="'+ink+'" stroke-width="3" '+sweep24+'/>'
 function add(k,t,v){
  let art=k||split?rim:''
  if(!split&&k<2){
   art+=pose22('tool',x,y,a+k*360,line(0,0,R/2,-17,navy,7)+line(R/2,-17,R,0,sea,7)+dot22(R/2,-17,8,navy)+dot22(R,0,7,callout))+
    word(37,77,'はり',21)+line(x-7,y-3,58,77,ink,1.6)+word(292,131,'ひらき '+r+'cm',21,navy)
   if(k===0)art+=word(292,72,'えんぴつ',21,callout)+line(...ray22(x,y,R,a),241,66,callout,2)
  }else{
   const move=split&&k>=2
   if(move)art+=group23(x,y,a,line(-R,0,R,0,ink,2,dash23))
   art+=pose22('first',move?258:x,move?64:y,move?0:a,rod(sea))
   if(split||k>=3)art+=pose22('second',move?258:x,move?134:y,move?0:a+(split||k>=4?180:0),rod(split&&!k?sea:callout))
   if(move){
    art+=many(2,i=>word(258+R/2,49+70*i,r+'cm',21,i?callout:sea))
   }else if(split){
    art+=word(299,90,'直径',23)+word(299,123,2*r+'cm',26)
   }else{
    art+=word(297,78,'半径 '+r+'cm',22,sea)
    if(k>=4)art+=word(297,131,'半径 '+r+'cm',22,callout)
   }
  }
  art+=dot22(x,y,7,ink)+dot22(x,y,3,'white')
  if(split&&k===3)art+=word(200,212,'半径　'+2*r+' ÷ 2 ＝ '+r+' cm',24)
  else if(!split&&k===5)art+=word(200,212,'直径　'+r+' ＋ '+r+' ＝ '+2*r+' cm',24)
  else art+=word(x,209,'中心',21)+line(x,187,x,y+11,ink,1.6,dash23)
  out.push({...frame(t,art,v),sweep:!split&&k===1?1:0})
 }
 if(split){
  add(0,'はしから 中心を 通って、反対の はしまで。','はしから ちゅうしんを とおって、はんたいの はしまで。')
  add(1,'直径を 中心で ふたつに 分けるよ。','ちょっけいを ちゅうしんで ふたつに わけるよ。')
  add(2,'はしを そろえると、同じ 長さ。','はしを そろえると、おなじ ながさ。')
  add(3,'半径は 直径の 半分。'+r+'cm。','はんけいは ちょっけいの はんぶん。'+cm(r)+'。')
 }else{
  if(!a)add(0,'コンパスの はりを 中心に とめるよ。','コンパスの はりを ちゅうしんに とめるよ。')
  else if(r===2)add(0,'ひらきは 同じ。ななめから。','ひらきは おなじ。ななめから。')
  else add(0,'ひらきを 3cmに 広げたよ。','ひらきを さんせんちめーとるに ひろげたよ。')
  add(1,'ひらきを 変えずに くるり。','ひらきを かえずに くるり。')
  add(2,'中心から 円の はしまでが 半径。','ちゅうしんから えんの はしまでが はんけい。')
  add(3,'同じ 長さの 棒を 重ねて…','おなじ ながさの ぼうを かさねて、')
  add(4,'中心で 半回転。まっすぐ つながったね。','ちゅうしんで はんかいてん。まっすぐ つながったね。')
  add(5,'半径 2本分が 直径。'+2*r+'cm。','はんけい にほんぶんが ちょっけい。'+cm(2*r)+'。')
 }
 return out
}
// The 12 positions have the same origin and winding as the practice tool.
// The angles shown are at the centre, never the polygon's interior angles.
function equalturnStory([n],ticks){
 const out=[],angle=360/n,gap=12/n,x=120,y=99,R=83
 const [name,sound,deg]=({4:['正方形','せいほうけい','きゅうじゅうど'],6:['正六角形','せいろっかくけい','ろくじゅうど'],3:['正三角形','せいさんかくけい','ひゃくにじゅうど']})[n]
 const mark=i=>ray22(x,y,R,i*30-90)
 function add(k,t,v){
  const joined=k===4
  let art=ring24(x,y,R)+dot22(x,y)
  if(ticks)art+=many(12,i=>dot22(...mark(i),4,ink))
  if(k>=1){
   if(ticks){
    art+=many(gap,i=>sector22(x,y,R,-90+i*30,30,palette22[i%2]))
    if(k<=2)art+=many(gap,i=>word(...ray22(x,y,55,-75+i*30).map((z,j)=>z+j*6),i+1,19))
   }else art+=sector22(x,y,R,-90,angle,palette22[0])
   if(!ticks&&k===2)art+=many(n,i=>sector22(302+(i-(n-1)/2)*27,164,20,-90-angle/2,angle,palette22[i%2]))+word(302,194,n+'まい',21,sea)
   if(!ticks&&(k===2||k===3)){
    art+=many(n-1,i=>pose22('fan'+i,x,y,k===2?0:angle*(i+1),sector22(0,0,R,-90,angle,k===2?'none':palette22[(i+1)%2])))
   }
   if(ticks&&k>=2&&!joined){
    const repeat=k===2?2:n
    for(let i=1;i<repeat;i++){
     art+=many(gap,j=>sector22(x,y,R,-90+i*angle+j*30,30,i%2?'#c4dcff':'#c1f3e7'))
     art+=line(x,y,...mark(i*gap),ink,4)
    }
   }
   if(joined)art=ring24(x,y,R)+poly23(Array.from({length:n},(_,i)=>mark(i*gap)),'#cbf4ef',sea,5).replace('<polygon','<polygon '+trace23('joinRim'))+
    line(x,y,...mark(0),ink,2,dash23)+line(x,y,...mark(gap),ink,2,dash23)+dot22(x,y)
  }
  art+=dot22(x,y)+many(k>=3?n:ticks&&k===2?3:k?2:1,i=>dot22(...mark(i*gap),6,callout))
  if(k===0)art+=word(304,94,ticks?'12の 間':'1周',23)+word(304,130,'360°',27)
  else if(joined)art+=word(302,95,name,24,sea)+word(302,130,'辺が '+n+'本',21)
  else art+=word(302,80,ticks?gap+'目もりずつ':'中心の 角',20)+word(302,122,angle+'°',29,navy)
  if(k>=3)art+=word(200,215,ticks?'30° × '+gap+' ＝ '+angle+'°':'360° ÷ '+n+' ＝ '+angle+'°',22)
  out.push(frame(t,art,v))
 }
 if(ticks){
  add(0,'時計と 同じ 12の 間。ひとつが 30°。','とけいと おなじ じゅうにの あいだ。ひとつが さんじゅうど。')
  add(1,'上の 点から '+gap+'目もりで '+angle+'°。','うえの てんから '+read19(gap)+'めもりで '+deg+'。')
 }else{
  add(0,'上の 点から 円を '+n+'等分するよ。','うえの てんから えんを '+({4:'よん',3:'さん',6:'ろく'})[n]+'とうぶんするよ。')
  add(1,'中心で 1周を '+n+'つに 分けると '+angle+'°。','ちゅうしんで いっしゅうを '+({4:'よっつ',6:'むっつ',3:'みっつ'})[n]+'に わけると '+deg+'。')
 }
 if(ticks){
  add(2,'また '+gap+'目もり 進んで 印。','また '+read19(gap)+'めもり すすんで しるし。')
  add(3,'同じ 間ずつで 上に もどったよ。','おなじ あいだずつで うえに もどったよ。')
 }else{
  add(2,'同じ 形の 紙を '+n+'まい 重ねるよ。','おなじ かたちの かみを '+read19(n)+'まい かさねるよ。')
  add(3,'中心で 回すと ぴったり 1周。','ちゅうしんで まわすと ぴったり いっしゅう。')
 }
 add(4,'となりの 印を 結ぶと '+name+'。','となりの しるしを むすぶと '+sound+'。')
 return out
}
// Match roll in grade-five-geometry: no slipping, marker at the bottom
// initially. The drawing uses pi. Only the school calculation rounds it.
function rollrimStory([d],thread){
 const out=[],D=d*11,R=D/2,L=Math.PI*D,x=54,y=119
 const result=314*d/100
 const voice=({5:'じゅうごてんなな',6:'ジュウハチテンハチヨン',8:'にじゅうごてんいちに'})[d]
 const rod=line(0,0,D,0,navy,6)+many(2,i=>line(i*D,-7,i*D,7,navy,3))
 function add(k,t,v){
  const f=thread?0:k===0?0:k===1?.25:1
  const done=thread?k>=1:k>=2
  const cx=x+L*f,cy=y-R
  let art=line(18,y,382,y,ink,2)
  if(!thread||k===0){
   art+=pose22('rim',cx,cy,f*360,ring24(0,0,R,thread?sea:ink)+line(0,0,0,R,callout,4)+
    line(-R,0,R,0,navy,5)+dot22(0,0)+dot22(0,R,7,callout))
   if(k===0)art+=word(248,65,'直径 '+d+'cm',24,navy)+word(248,97,thread?'糸は ひと回り':'下に 印',20,thread?sea:callout)
  }
  if(!thread&&k===1)art+=word(275,66,'4分の1 回転',22)
  if(thread&&k>=1)art+=word(x+L/2,97,'円周',23,sea)
  if(!thread&&k===2)art+=word(x+L/2,98,'円周',23,sea)
  if(k)art+=line(x,y,x+L*(thread?1:f),y,sea,5,sweep24)+dot22(x,y,6,callout)
  if(done){
   art+=dot22(x+L,y,6,callout)
   const count=thread?Math.min(3,k):k>=3?3:0
   if(thread||k>=3){
    for(let i=0;i<count;i++){
     art+=pose22('measure'+i,x+i*D,150,0,rod)+word(x+(i+.5)*D,181,d+'cm',19,navy)
    }
    if(thread&&count<3)art+=pose22('measure'+count,x+(count-1)*D,150,0,rod)
    if(count===3)art+=word(x+3*D+44,157,'差',20,callout)+line(x+L+3,150,x+3*D+29,150,callout,1.5)+line(x+3*D,y+1,x+3*D,151,ink,1.6,dash23)+
     line(x+3*D,150,x+L,150,callout,6)+line(x+L,y+4,x+L,151,callout,2)
   }
   if(k===4)art+=word(200,212,'円周率　約 3.14',24)
   if(k===5)art+=word(200,212,d+' × 3.14 ＝ '+result+' cm',24)
  }
  out.push({...frame(t,art,v),sweep:thread?k===1?1:0:k===1?1:k===2?.75:0})
 }
 const cm=read19(d)+'せんちめーとる'
 if(thread){
  add(0,'円の まわりに 糸を ひと巻き。','えんの まわりに いとを ひとまき。')
  add(1,'糸を のばすよ。下に 直径を 1本。','いとを のばすよ。したに ちょっけいを いっぽん。')
  add(2,'もう 1本。まだ とどかない。','もう いっぽん。まだ とどかない。')
  add(3,'3本でも、糸が 少し あまるね。','さんぼんでも、いとが すこし あまるね。')
 }else{
  add(0,'直径 '+d+'cmの 車輪。下に 印を つけたよ。','ちょっけい '+cm+'の しゃりん。したに しるしを つけたよ。')
  add(1,'すべらずに ごろり。印は 左へ。','すべらずに ごろり。しるしは ひだりへ。')
  add(2,'印が 下に もどった。進んだ 長さが 円周。','しるしが したに もどった。すすんだ ながさが えんしゅう。')
  add(3,'直径を 3本 ならべても、少し 足りない。','ちょっけいを さんぼん ならべても、すこし たりない。')
 }
 add(4,'円周は 直径の 約 3.14倍。','えんしゅうは ちょっけいの やく さんてんいちよんばい。')
 add(5,'直径に 3.14を かけると、約 '+result+'cm。','ちょっけいに さんてんいちよんを かけると、やく '+voice+'せんちめーとる。')
 return out
}
// Keep the original at left. Transport whole congruent copies, not
// individual cubes, to isolate a change in just one dimension.
function morelayersStory([a,d,h,m],side){
 const out=[],V=a*d*h,w=side?30:Math.min(36,142/(h*m*.8+d*.48+a*.36))
 const sets=[['#bae7ff','#438ac1','#80bceb'],['#ffdf9f','#de9033','#ffc46c'],['#ccf7ec','#49b79c','#7cdcc7']]
 function pile(i){
  let s=''
  for(let y=0;y<h;y++)for(let z=d-1;z>=0;z--)for(let x=0;x<a;x++)
   s+=block23(x,z,y,w,sets[Math.max(0,i)]).replace('data-piece="cube','data-piece="cube'+i+'-')
  return s
 }
 function add(n,t,v,finish=false){
  const wide=a*(side?m:1),high=h*(side?1:m)
  const dx=(a*.8+d*.6)*w/2,base=86+(.8*high+.48*d-.36*wide)*w/2
  const x0=83-dx,x1=283-(wide*.8+d*.6)*w/2
  let art=group23(x0,base,0,pile(-1))
  for(let i=0;i<n;i++){
   const x=x1+(side?.8*w*a*i:0),y=base+(side?.36*w*a*i:-.8*w*h*i)
   art+=pose22('group'+i,x,y,0,pile(i))
  }
  // An empty origin lets one animation carry the incoming rigid set.
  if(n<m)art+=pose22('group'+n,n&&side?x1+.8*w*a*n+20:x0,n&&side?base-18:base,0,'')
  art+=word(83,181,V+' cm³',22,navy)
  if(n)art+=word(283,181,n*V+' cm³',22)
  art+=word(200,213,finish?V+' × '+m+' ＝ '+m*V+' cm³':side?'高さは '+h+'cmの まま':'底面積は '+a*d+'cm²の まま',23)
  out.push(frame(t,art,v))
 }
 add(0,'1cm³の 積み木 4こで 作った 箱だよ。','いちりっぽうせんちめーとるの つみき よんこで つくった はこだよ。')
 add(1,'右に 同じ 箱を ひとつ。','みぎに おなじ はこを ひとつ。')
 if(side)add(2,'横に ぴったり。底面積が 2倍。','よこに ぴったり。ていめんせきが にばい。')
 else add(2,'上に ぴったり。高さが 2倍。','うえに ぴったり。たかさが にばい。')
 if(m===3)add(3,side?'もう ひとつ 横へ。底面積が 3倍。':'もう ひとつ 上へ。高さが 3倍。',side?'もうひとつ よこへ。ていめんせきが さんばい。':'もうひとつ うえへ。たかさが さんばい。')
 add(m,'もとの 箱 '+m+'こ分。体積も '+m+'倍。','もとの ハコ '+(m===2?'にこぶん。たいせきも にばい。':'さんこぶん。たいせきも さんばい。'),true)
 return out
}
