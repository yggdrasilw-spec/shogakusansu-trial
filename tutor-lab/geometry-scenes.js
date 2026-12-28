// Rigid copies of edges and sectors. SVG uses positive clockwise angles.
// Position and orientation must survive pause, rewind and reduced motion.
const palette22=['#8edfd0','#ffc16c','#a6c8fa']
const ray22=(x,y,r,deg)=>[x+r*Math.cos(deg*Math.PI/180),y+r*Math.sin(deg*Math.PI/180)]
function sector22(x,y,r,start,size,fill){
 const a=ray22(x,y,r,start),b=ray22(x,y,r,start+size)
 return '<path d="M'+x+' '+y+' L'+a.join(' ')+' A'+r+' '+r+' 0 0 1 '+b.join(' ')+' Z" fill="'+fill+'" stroke="'+ink+'" stroke-width="2"/>'
}
function pose22(key,x,y,deg,art,pivot){
 return '<g data-piece="'+key+'" data-turn="'+deg+'" '+(pivot?'data-orbit="1" ':'')+'transform="translate('+x+' '+y+') rotate('+deg+')">'+art+'</g>'
}
function animateGeometry22(el,from,to,list){
 const [x,y,t]=from,[u,v,end]=to
 // The half-turn is about the midpoint of a triangle side. Its endpoints swap.
 const orbit=el.hasAttribute('data-orbit')&&Math.abs(end-t)===180
 const path=Array.from({length:33},(_,i)=>{
  const f=i/32,a=(end-t)*Math.PI*f/180
  const dx=(x-u)/2,dy=(y-v)/2
  const xx=orbit?(x+u)/2+dx*Math.cos(a)-dy*Math.sin(a):x+(u-x)*f
  const yy=orbit?(y+v)/2+dy*Math.cos(a)+dx*Math.sin(a):y+(v-y)*f
  return {transform:'translate('+xx+'px,'+yy+'px) rotate('+(t+(end-t)*f)+'deg)'}
 })
 list.push(el.animate(path,{duration:970,easing:'ease-in-out'}))
}
const dot22=(x,y,r=5,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const say22=n=>n>=100?'ひゃく'+(n===100?'':read19(n-100)):read19(n)
const degree22=n=>say22(n)+'ど'
const tri22=pts=>'<polygon points="'+pts.map(p=>p.join(',')).join(' ')+'" fill="#f7fafb" stroke="'+ink+'" stroke-width="2.5"/>'
// monosashi 02c328f: leave a margin before zero. Millimetre, 5 mm and
// centimetre ticks are distinct. One screen unit is consistent within a film.
function rule22(x,y){
 return box(x-13,y,244,45,paper20,ink,3)+many(81,i=>{
  const u=x+2.7*i
  return line(u,y,u,y+(i%10===0?17:i%5?6:11),i%10?navy:ink,i%10?1:2)+
   (i%10?'':word(u,y+38,i/10,19,i?ink:callout))
 })+word(x+274,y+34,'cm',22)
}
function sidestickStory(sides,stack){
 const [a,b,c]=sides,w=27,h=(a*a+c*c-b*b)/(2*a),left=200-a*w/2
 const pts=[[left,151],[left+w*a,151],[left+h*w,151-w*Math.sqrt(c*c-h*h)]]
 const alphabet=['ア','イ','ウ'],colors=[sea,callout,navy],out=[]
 const kind=new Set(sides).size
 const matches=sides.map(v=>sides.filter(n=>v===n).length>1)
 const copy=(i,target)=>{
  let [x,y]=pts[i],[u,v]=pts[(i+1)%3]
  if(u<x){[u,x]=[x,u];[v,y]=[y,v]}
  const theta=Math.atan2(v-y,u-x)*180/Math.PI
  return pose22('stick'+i,target?78:x,target?stack?55+i*55:164:y,target?0:theta,
   line(0,0,sides[i]*w,0,colors[i],7)+dot22(0,0)+dot22(sides[i]*w,0))
 }
 const add=(k,t,v)=>{
  let art=(!stack||!k?tri22(pts):guide20(78,20,206))+
   (!stack?rule22(78,171):'')
  for(let i=0;i<3;i++){
   const take=stack?k>0:k===i+1
   if(take&&!stack)art+=line(...pts[i],...pts[(i+1)%3],colors[i],3,'stroke-dasharray="4 4"')
   art+=copy(i,take)
   const [x,y]=pts[i],[u,d]=pts[(i+1)%3]
   const label=alphabet[i]+(k===4||(!stack&&k&&k>i)?' '+sides[i]+'cm':'')
   if(!stack||!k){
    if(i)art+=word((x+u)/2+(i===1?61:-61),(y+d)/2,label,20,colors[i])
    else art+=word(343,146,label,20,colors[i])+line(x+a*w+3,151,300,141,sea,1.5,'stroke-dasharray="3 4"')
   }
   else art+=word(44,62+i*55,alphabet[i],21,colors[i])+
    (k>1?word(315,63+i*55,sides[i]+'cm',23,colors[i]):'')
   if(k===4&&matches[i]){
    if(stack)art+=line(78+sides[i]*w,41+i*55,78+sides[i]*w,69+i*55,ink,3)
    else art+=pose22('hash'+i,(x+u)/2,(y+d)/2,Math.atan2(d-y,u-x)*180/Math.PI,line(0,-8,0,8,ink,3))
   }
  }
  if(stack&&k===2)art+=many(3,i=>guide20(78+sides[i]*w,35+i*55,74+i*55))
  if(!stack&&k>=1&&k<=3)art+=guide20(78+sides[k-1]*w,159,191)+word(41,170,alphabet[k-1],21)
  out.push(moving(t,art,v))
 }
 add(0,'三角形の 3本の 辺を うつすよ。','さんかくけいの さんぼんの へんを うつすよ。')
 if(stack){
  add(1,'左の はしを そろえる。','ひだりの はしを そろえる。')
  add(2,'右の はしで くらべる。','みぎの はしで くらべる。')
 }else sides.forEach((n,i)=>add(i+1,alphabet[i]+(i?'も':'の 左はしを')+' 0に。'+n+'cm。',['あ','い','う'][i]+(i?'も':'の ひだりはしを')+' ぜろに。'+read19(n)+'せんちめーとる。'))
 if(kind===1)add(4,'3本とも 同じ。正三角形。','さんぼんとも おなじ。せいさんかくけい。')
 else if(kind===2){
  const pair=alphabet.filter((_,i)=>matches[i])
  add(4,pair.join('と')+'が 同じ 長さ。二等辺三角形。',pair.join('と')+'が おなじ ながさ。にとうへんさんかくけい。')
 }else add(4,'3本とも ちがう 長さ。','さんぼんとも ちがう ながさ。')
 return out
}
// showFans and flyFans: compare the opening, never the area of unequal fans.
function fanopenStory([a,b],hinge){
 const out=[],angles=[a,b],names=['ア','イ']
 const add=(k,t,v)=>{
  let art=''
  angles.forEach((angle,i)=>{
   const len=k&&hinge?115:i?151:88,x=i?220:25,y=164,col=i?callout:sea
   const onTop=!hinge&&k>=2,fold=hinge&&k===1
   const deg=fold?0:angle
   art+=word(i?292:108,205,names[i],23,col)
   if(!onTop){
    art+=line(x,y,x+len,y,col,6)+pose22('arm'+i,x,y,-deg,line(0,0,len,0,col,6))+dot22(x,y,7)
   }
   if((!hinge&&k)||(hinge&&k>=2)){
    const radius=68
    art+=at('fan'+i,onTop?144:x,onTop?161:y,
     '<g opacity=".78">'+sector22(0,0,radius,-angle,angle,palette22[i])+'</g>'+
     line(0,0,...ray22(0,0,radius,-angle),col,4))
   }
  })
  if(!hinge&&k>=2){
   art+=line(144,161,283,161,ink,4)+dot22(144,161,6)
   if(a===b)art+=word(200,50,'ア と イ は ぴったり',22)
   else art+=many(2,i=>{
    const p=ray22(144,161,126,-angles[i])
    return line(...ray22(144,161,0,-angles[i]),...ray22(144,161,103,-angles[i]),i?callout:sea,3)+word(p[0],p[1]+7,names[i],21,i?callout:sea)
   })
  }
  if(k===3)art+=word(200,206,a===b?'＝':a>b?'＞':'＜',25)
  out.push(moving(t,art,v))
 }
 add(0,'イの 棒が 長いね。角は 開きで くらべるよ。','いの ぼうが ながいね。かくわ ひらきで くらべるよ。')
 if(hinge){
  add(1,'いったん 閉じて 同じ 長さの 棒に。','いったん とじて おなじ ながさの ぼうに。')
  add(2,'さっきと 同じ ところまで 開く。','さっきと おなじ ところまで ひらく。')
 }else{
  add(1,'つなぎ目の ところの 開きを うつす。','つなぎめの ところの ひらきを うつす。')
  add(2,'頂点と 下の 辺を ぴったり 合わせる。','ちょうてんと したの へんを ぴったり あわせる。')
 }
 const who=a>b?'ア':'イ'
 add(3,a===b?'角の 大きさは 同じ。':who+'の ほうが 大きく 開く。',a===b?'かくの おおきさわ おなじ。':who+'の ほうが おおきく ひらく。')
 return out
}
// Adapted from buildProtractorScale and wireProtractor. Keep 1/5/10-degree
// ticks and the two readings at a ray, but label only anchors at phone width.
function dial22(active,mark=-1){
 const rad=164
 return '<path d="M-172 0 A172 172 0 0 1 172 0 V12 H-172Z" fill="#f2f7ff" fill-opacity=".65" stroke="'+ink+'" stroke-width="2"/>'+
  many(181,i=>line(...ray22(0,0,rad,-i),...ray22(0,0,rad-(i%10===0?16:i%5?5:10),-i),ink,i%5?1:2))+
  line(-172,0,172,0,ink,2)+many(7,i=>{
   const d=i*30
   return many(2,j=>{
    const [x,y]=ray22(0,0,j?88:133,-d),num=j?180-d:d
    if(mark===74&&d>=90&&d<180)return ''
    const hi=active===j&&(num===0||d===mark)
    return (hi?box(x-20,y-13,40,26,paper20,callout,7):'')+word(x,y+6,num,hi?19:16,active===j?ink:'#526780').replace('<text ','<text stroke="'+(hi?paper20:'#f8fcff')+'" stroke-width="4" paint-order="stroke" ')
   })
  })+line(-10,0,10,0,callout,4)+line(0,-10,0,10,callout,4)
}
function zerorayStory([angle,left],rightAngle){
 const out=[],dir=left?-1:1,base=left?180:0,d=base+dir*angle
 const [x,y]=[200,178],r=angle===74?80:166,side=left?'左':'右',spoken=left?'ひだり':'みぎ'
 const atR=(l,v)=>ray22(x,y,l,-v)
 const arm=line(x,y,...atR(186,base),sea,6)+line(x,y,...atR(r,d),navy,5)+dot22(x,y,6)
 const less=angle<90,diff=Math.abs(angle-90)
 const eq='90° '+(less?'−':'＋')+' '+diff+'° ＝ '+angle+'°'
 const add=(k,t,v)=>{
  let art=arm
  if(rightAngle){
   if(k){
    art=sector22(x,y,77,-Math.max(d,base),angle,mint20)+arm+
     line(x,178,x,21,callout,3,'stroke-dasharray="6 6"')+
     word(x-40,38,'90°',20,callout)
    if(k>1)art+=sector22(x,y,67,-Math.max(d,90),diff,sun)+arm+
     word(...(angle===74?[246,47]:atR(126,(90+d)/2)),diff+'°',20,callout)
    if(k===3)art+=word(200,218,eq,23)
   }
  }else{
   if(k){
    art=line(x,y,...atR(k>=4?166:r,d),navy,5)+line(x,y,...atR(186,base),sea,6)+at('dial',k===1?217:x,k===1?201:y,dial22(k<3?-1:left,k>=4?d:-1))+line(x,y,...atR(69,base),sea,6)+line(x,y,...atR(68,d),navy,5)+dot22(x,y,4,callout)
    if(k===1)art+=dot22(x,y,6,sea)
    if(k>=3)art+=line(...atR(151,base),...atR(186,base),sea,5)
    if(k>=4){
     const [u,w]=atR(166,d)
     art+=(angle===74?line(...atR(82,d),u,w,navy,3,'stroke-dasharray="4 5"'):'')+
      dot22(u,w,5,callout)
     const from=atR(146,base),to=atR(146,d)
     art+='<path data-trace="read" pathLength="1" d="M'+from.join(' ')+' A146 146 0 0 '+left+' '+to.join(' ')+'" stroke="'+sea+'" fill="none" stroke-width="5"/>'
     if(angle===74)art+=box(39,75,119,75,'white',navy,7)+many(11,i=>line(148-i*10,96,148-i*10,i===4?122:i%5?108:114,i===4?callout:ink,i===4?4:2))+word(55,140,80,17)+word(107,140,74,18,callout)+word(143,140,70,17)+line(108,94,u,w,callout,1.6,'stroke-dasharray="3 4"')
    }
   }
   if(k>=3)art+=word(200,220,k===3?side+' の 0° から':angle===74?'70° ＋ 4° ＝ 74°':side+' から '+angle+'°',22)
  }
  out.push(moving(t,art,v))
 }
 add(0,side+'の 辺から はかる。',spoken+'の へんから はかる。')
 if(rightAngle){
  add(1,less?'直角より 小さい。':'直角より 大きい。',less?'ちょっかくより ちいさい。':'ちょっかくより おおきい。')
  add(2,'直角と '+diff+'° ちがう。','ちょっかくと '+degree22(diff)+' ちがう。')
  add(3,'90°から '+diff+'°'+(less?' もどる。':' 進む。'),'きゅうじゅうどから '+degree22(diff)+(less?' もどる。':' すすむ。'))
 }else{
  add(1,'中心の ＋が 頂点から ずれている。','ちゅうしんの ぷらすが ちょうてんから ずれている。')
  add(2,'中心を 頂点に 重ねる。','ちゅうしんを ちょうてんに かさねる。')
  add(3,side+'の 0°は '+(left?'内側':'外側')+'。ここから 読むよ。',spoken+'の ぜろどわ '+(left?'うちがわ':'そとがわ')+'。ここから よむよ。')
  add(4,angle===74?'短い 辺を のばす。70°から 4目もり。':side+'から 数が ふえる 目もりで '+angle+'°。',angle===74?'みじかい へんを のばす。ななじゅうどから よんめもり。':spoken+'から かずが ふえる めもりで '+degree22(angle)+'。')
 }
 return out
}
// triangle_naikaku: keep the true corner angles during gathering. The
// alternate construction swaps endpoints about the midpoint of each side.
function straightcornersStory([a,b],top){
 const out=[],c=180-a-b,rad=Math.PI/180
 const cot=t=>1/Math.tan(t*rad),h=Math.min(102,188/(cot(a)+cot(b)))
 const x=200+(cot(a)-cot(b))*h/2,y=top?55:21
 const pts=[[x-h*cot(a),y+h],[x+h*cot(b),y+h],[x,y]],sizes=[a,b,c],starts=[-a,-180,b]
 const R=Math.min(46,h*.48),cx=top?x:200,cy=top?y:195
 const add=(k,t,v)=>{
  let art=k<4?tri22(pts):''
  if(top&&k>=1)art+=line(28,y,372,y,sea,3,'stroke-dasharray="7 4"')
  if(!top&&k>=1)art+=line(30,cy,370,cy,ink,3)
  for(let i=0;i<3;i++){
   const [u,w]=pts[i]
   const placed=top?i===2||k>=i+2:k>=i+2
   const turn=placed?(top?[180,-180,0]:[0,0,-180])[i]:0
   if(top&&i<2&&k>=1&&k<4)art+=dot22((x+u)/2,(y+w)/2,4,callout)
   art+=pose22('corner'+i,placed?cx:u,placed?cy:w,turn,sector22(0,0,R,starts[i],sizes[i],palette22[i]),top)
  }
  if(k===4)art+=line(30,cy,370,cy,ink,3)+word(200,top?159:62,'一直線 ＝ 180°',25)
  if(k===5){
   art+=line(30,cy,370,cy,ink,3)+word(200,top?203:52,'180° − ('+a+'° ＋ '+b+'°) ＝ '+c+'°',22)
   const mid=top?[180-a/2,b/2,b+c/2]:[-a/2,-180+b/2,b+c/2-180]
   sizes.forEach((s,i)=>{
    const [l,m]=ray22(cx,cy,85,mid[i])
    art+=word(l,m+7,s+'°',21)
   })
  }
  out.push(moving(t,art,v))
 }
 add(0,'三角形の 内側に 角が 3つ。','さんかくけいの うちがわに かくが みっつ。')
 if(top){
  add(1,'上の 頂点に 底辺と 平行な 線を ひく。','うえの ちょうてんに ていへんと へいこうな せんを ひく。')
  add(2,'左の 角を 辺の 真ん中で 半回転。','ひだりの かくを へんの まんなかで はんかいてん。')
  add(3,'右も 半回転。上の 線に そろう。','みぎも はんかいてん。うえの せんに そろう。')
 }else{
  add(1,'下の 線の 真ん中に 集めるよ。','したの せんの まんなかに あつめるよ。')
  add(2,'左の 角を 右向きに おく。','ひだりの かくを みぎむきに おく。')
  add(3,'右の 角は 左向きに。','みぎの かくわ ひだりむきに。')
 }
 add(4,top?'3つの 角で ぴったり 一直線。':'上の 角を 回すと すきまに ぴったり。',top?'みっつの かくで ぴったり いっちょくせん。':'うえの かくを まわすと すきまに ぴったり。')
 add(5,'180°から 2つを ひくと 残りは '+c+'°。','ひゃくはちじゅうどから ふたつを ひくと のこりわ '+degree22(c)+'。')
 return out
}
