// Every tray is a row. Keep the roles explicit even when the products agree.
const value34=n=>num31(n)||({12:'じゅうに',16:'じゅうろく',18:'じゅうはち',20:'にじゅう',24:'にじゅうよん',40:'よんじゅう',60:'ろくじゅう',80:'はちじゅう',160:'ひゃくろくじゅう'})[n]
const ko34=n=>n<=8?pieces33(n):value34(n)+'こ'
const set34=n=>value34(n)+'くみ'
function readtrayStory([a,b],sum){
 const out=[],total=a*b
 function add(k,t,s){
  let g=word(200,31,'×',27)
  for(const [i,n] of [a,b].entries()){
   const hot=k===i+1,x=i?250:150
   g+=box(x-23,4,46,36,hot?sun:'white',hot?red29:ink,6)+word(x,31,n,25)
  }
  const shown=k===0?0:k===1?1:b
  if(!shown){
   // Read the two factors separately, before filling all the trays.
   g+=line(150,41,97,66,ink,2)+line(250,41,301,66,ink,2)
   g+=word(97,89,'1組に '+a+'こ',22)+word(301,89,b+'組',22)
   if(sum){
    g+=box(67,107,60,57,mint28,ink,5)+word(97,130,a,23)+many(a,j=>bead29(97+14*(j-(a-1)/2),149,5,sea))
    g+=many(b,i=>box(301+(i-(b-1)/2)*48-15,116,30,38,'white',ink,4)+(i?word(301+(i-b/2)*48,142,'+',18):''))
   }else{
    g+=box(22,113,150,44,'#fff2ca',ink,10)+many(a,j=>bead29(97+35*(j-(a-1)/2),135,12,sky29))
    g+=many(b,i=>box(246,100+23*i,110,19,'#edf7fa',ink,6))
   }
  }else if(sum){
   g+=word(200,73,k===1?'はじめの 1組':a+'を '+b+'回',21)
   for(let i=0;i<shown;i++){
    const x=200+88*(i-(b-1)/2)
    g+=at('term'+i,x,124,box(-31,-34,62,68,mint28,ink,6)+word(0,1,a,24)+many(a,j=>bead29(15*(j-(a-1)/2),19,6,sea)))
    if(i)g+=word(x-44,132,'＋',21)
   }
  }else{
   for(let i=0;i<shown;i++){
    const y=64+i*34
    g+=at('tray'+i,198,y,box(-a*20,-16,a*40,32,i===0&&k<3?'#fff2ca':'#edf7fa',ink,10)+many(a,j=>bead29(38*(j-(a-1)/2),0,12,sky29)))
    g+=word(82,y+7,i+1,20)
   }
  }
  g+=word(200,217,k===0?'一つ分　×　いくつ分':k===1?'1組は '+a+'こ':k===2?a+'こずつ '+b+'組':a+' × '+b+' ＝ '+total,24)
  out.push(frame(t,g,s))
 }
 add(0,'左は 1組の 中。右は 組の 数。',value34(a)+' かける '+value34(b)+'。ひだりは ひとくみの なか。みぎは くみの かず。')
 add(1,'まず '+a+'こで 1組。','まず、'+ko34(a)+'で、ひとくみ。')
 add(2,sum?a+'を '+b+'回 ならべて 足します。':'同じ 組を 合わせて '+b+'組。',sum?value34(a)+'を、'+value34(b)+'かい ならべて、たします。':'おなじ くみを、あわせて '+set34(b)+'に します。')
 add(3,a+'こずつ '+b+'組。全部で '+total+'こ。',ko34(a)+'ずつ '+set34(b)+'。ぜんぶで、'+ko34(total)+'です。')
 return out
}

function turntrayStory([a,b],rotate){
 const out=[],p=36,w=p*a,h=p*b
 function add(k,t,s){
  const changed=k>=2,turn=changed&&rotate
  let art=box(-w/2,-h/2,w,h,'#f1f8fb',ink,7)
  if(k===1||(changed&&!rotate)){
   const vertical=changed&&!rotate
   art+=vertical?many(a,i=>box(-w/2+p*i+1,-h/2+1,p-2,h-2,'#d6f5e9',sea,10)):
    many(b,i=>box(-w/2+1,-h/2+p*i+1,w-2,p-2,'#fff0cb','#a36612',10))
  }
  art+=many(b,i=>many(a,j=>bead29(-w/2+p*(j+.5),-h/2+p*(i+.5),13,i+j?sky29:sun)))
  if(turn)art+=many(a,i=>box(-w/2+1+p*i,-h/2+1,p-2,h-2,'none',sea,10,'style="stroke-width:3"'))
  let g=pose22('pegboard',200,107,turn?90:0,art)
  if(k===1||changed){
   const count=changed?a:b
   g+=many(count,i=>changed&&!turn?word(200-w/2+p*(i+.5),107+h/2+24,i+1,20,sea):word(200-(turn?h:w)/2-22,114-count*p/2+p*(i+.5),i+1,20))
  }
  g+=word(200,26,k===0?'同じ おはじき':changed?(rotate?'板を 回した あと':'たてに 見る'):'横に 見る',21)
  g+=word(200,218,k===0?'目じるしは オレンジ':k===1?a+'こずつ '+b+'組':k===2?b+'こずつ '+a+'組':a+' × '+b+' ＝ '+b+' × '+a+' ＝ '+a*b,23)
  out.push(frame(t,g,s))
 }
 add(0,'左上の 玉に 色を つけます。','ひだりうえの たまに いろを つけます。')
 add(1,'横の ひとならびが 1組。','よこの ひとならびは、'+ko34(a)+'。それが '+set34(b)+'です。')
 add(2,rotate?'板ごと 右に 回します。':'たての ひとならびを 1組に。',(rotate?'いたごと みぎに まわすと、':'たてに みると、')+ko34(b)+'ずつ '+set34(a)+'です。')
 add(3,'玉は ふえても へっても いません。','たまの かずは、'+(a*b===6?'ろっこ':'きゅうこ')+'の ままです。')
 return out
}

function cuttrayStory([a,b,cut],paper){
 const out=[],right=a-cut,l=cut*b,r=right*b
 const left=86,step=38,breakX=left+step*cut
 function add(k,t,s){
  const apart=!paper&&k>=2,dx=apart?37:0
  let g=word(200,24,k===0?a+'こずつ '+b+'列':cut+'こ と '+right+'こ に 分ける',21)
  const top=34
  for(let i=0;i<b;i++){
   const y=top+15+31*i
   g+=word(35,y+7,i+1,20)
   for(let j=0;j<a;j++){
    const second=j>=cut,x=left+step*(j+.5)+(second?dx:-dx)
    g+=at('piece'+i+'_'+j,x,y,box(-18,-15,36,30,'white','#a3b8bd',1)+bead29(0,0,11,!k?sky29:second?mint28:sun))
   }
  }
  if(k===1)g+=line(breakX,32,breakX,top+31*b,red29,4,trace23('divide'))
  if(paper&&(k===2||k===3)){
   // The same sheet can extend beyond the shorter side.
   const w=step*Math.max(right,cut),x=k===2?breakX:left
   g+=at('cover',x,top,box(0,0,w,b*31,'#f1f4f6',ink,4)+word(w/2,b*15+7,'紙',21))
  }
  if(k===2||k===3){
   const second=k===3,x=second?breakX+dx:left-dx
   g+=box(x,top-1,(second?right:cut)*step,b*31+1,'none',red29,3,'style="stroke-width:3"')
   g+=word(200,190,(second?'右　':'左　')+(second?right:cut)+' × '+b+' ＝ '+(second?r:l),23)
  }
  if(k===4)g+=word(200,185,cut+' × '+b+' ＋ '+right+' × '+b,22)
  g+=word(200,217,k===4?l+' ＋ '+r+' ＝ '+(l+r):k<2?a+' × '+b:'どちらも '+b+'列',22)
  out.push(frame(t,g,s))
 }
 add(0,'横に '+a+'こずつ 並んでいます。','よこに ろっこずつ、'+num31(b)+'れつです。')
 add(1,'どの 列も 左から '+cut+'こで 区切ります。','どの れつも ひだりから、'+ko34(cut)+'で くぎります。')
 add(2,paper?'右を かくすと 左が 見えます。':'切りはなして 左を 見ます。',(paper?'みぎを かくします。':'きりはなします。')+'ひだりは '+ko34(cut)+'ずつ '+num31(b)+'れつ。'+ko34(l)+'です。')
 add(3,paper?'紙を 左へ。右にも 同じ 数の 列。':'右も 全部の 列を 数えます。',(paper?'かみを ひだりへ。':'')+'みぎも、'+ko34(right)+'ずつ '+num31(b)+'れつ。'+ko34(r)+'です。')
 add(4,'左右を 合わせると もとの 数。',ko34(l)+'と '+ko34(r)+'を あわせると、'+ko34(l+r)+'です。')
 return out
}

function tenpacksStory([n,b],cards){
 const out=[],total=n*b,a=10*n
 const rods=()=>box(-6,-48,12,96,mint28,ink,0)+many(9,j=>line(-6,(j-4)*9.6,6,(j-4)*9.6,j===4?navy:ink,j===4?2.8:1))
 function add(k,t,s){
  const groups=k===0?1:b
  const spacing=cards?36:18
  let g=word(200,24,k<2?'1箱に '+a+'こ':k===2?'十の 束を 数える':'1束は 10こ',21)
  for(let i=0;i<groups;i++){
   const x=200+(i-(groups-1)/2)*95
   if(k<2)g+=at('case'+i,x,91,box(-44,-56,88,112,'#f2f8fc',ink,5))
   for(let j=0;j<n;j++){
    const idx=i*n+j
    let u=x+(j-(n-1)/2)*spacing,v=91
    if(cards){
     u=x+(j%2-.5)*spacing
     if(n===4)v+=j<2?-22:22
    }
    if(k>=2){
     const per=cards?8:total,order=cards&&n===4?2*i+j%2+(j<2?0:8):idx
     u=200+(order%per-(Math.min(per,total)-1)/2)*(cards?43:21)
     if(cards&&total>8)v=91+(order<8?-24:24)
    }
    const art=cards?box(-17,-19,34,38,i%2?sky29:mint28,ink,3)+word(0,7,'10',20):rods()
    g+=at('pack'+idx,u,v,art)
   }
   if(k<2)g+=word(x,170,n+'束',20)
  }
  if(k===2)g+=word(200,172,n+' × '+b+' ＝ '+total+'束',23)
  if(k===3)g+=word(200,172,total+'束で '+total*10+'こ',22)
  g+=word(200,217,k===0?(cards?'札 1まいで 10こ':'棒 1本で 10こ'):k===1?b+'箱分':k===2?'まだ 束の 数':'全部　'+a+' × '+b+' ＝ '+total*10,22)
  out.push(frame(t,g,s))
 }
 add(0,a+'こは 十の 束が '+n+'つ。',(cards?'ふだ いちまいで じゅっこ。':'ぼう いっぽんで じゅっこ。')+value34(a)+'こは、じゅうの たばが '+(n===2?'ふたつ':'よっつ')+'です。')
 add(1,'同じ 箱が '+b+'箱 あります。','おなじ はこが、'+(b===3?'さんばこ':'よんはこ')+'あります。')
 add(2,'まず 束の 数を かけ算で。',num31(n)+' かける '+num31(b)+' は '+value34(total)+'。これは たばの かずです。')
 add(3,'1束は 10こ。全部の 数へ。','ひとたばは、じゅっこ。ぜんぶで、'+value34(10*total)+'こです。')
 return out
}
