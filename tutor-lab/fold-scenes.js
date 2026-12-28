// One face is fixed. Each moving face is a unit square projected using
// three corners, as in HakoNetGeometry.folded and hako-net's polygon3d.
// Face 5 is hinged to the FRONT wall; it must travel with that wall.
function net25(k){
 const angle=Math.min(1,k)*Math.PI/2,flap=Math.max(0,k-1)*Math.PI/2
 const s=Math.sin(angle),c=Math.cos(angle)
 return [
  (u,v)=>[-u*c,v,u*s], (u,v)=>[1+u*c,v,u*s],
  (u,v)=>[u,-v*c,v*s], (u,v)=>[u,1+v*c,v*s],
  (u,v)=>[u,v,0], (u,v)=>[u,1+c+v*Math.cos(angle+flap),s+v*Math.sin(angle+flap)]
 ]
}
function matrix25(map){
 const [a,b]=map(0,0),[x,y]=map(1,0),[u,v]=map(0,1)
 return 'matrix('+[x-a,y-b,u-a,v-b,a,b].join(',')+')'
}
function foldMatrix25(k,i){
 const face=net25(k)[i]
 return matrix25((u,v)=>{
  const [x,y,z]=face(u,v)
  return [197+57*(x-.5)-36*(y-.5),103+17*(x-.5)+32*(y-.5)-49*z]
 })
}
function animateFold25(film,animations,end,from){
 const start=from.get('foldProgress')?.[0]
 if(start===undefined||start===end)return
 for(const face of film.querySelectorAll('[data-hinge]')){
  // Sample all faces at the same angle. CSS matrix decomposition between
  // samples would pull hinges apart as a face passes edge-on.
  const frames=Array.from({length:65},(_,j)=>({transform:foldMatrix25(start+(end-start)*j/64,+face.dataset.hinge),easing:'steps(1,end)'}))
  animations.push(face.animate(frames,{duration:1050,easing:'ease-in-out'}))
 }
}
function foldpairStory([pair],profile){
 const out=[],names=['左と 右','奥と 手前','底と ふた']
 const talk=['ひだりと みぎ','おくと てまえ','そこと ふた']
 function add(k,t,v){
  const pos=Math.min(2,k),focus=pair*2
  let art=at('foldProgress',pos,0,'')
  for(const i of [4,2,0,1,3,5]){
   const flag=i===focus||i===focus+1
   art+='<g data-hinge="'+i+'" transform="'+foldMatrix25(pos,i)+'"><rect width="1" height="1" stroke="'+ink+'" stroke-width=".033" fill="'+(flag?palette22[i%2]:'#e1eef7')+'" fill-opacity="'+(flag?.86:.33)+'"/>'+(flag?'<circle cx=".5" cy=".5" r=".13" fill="'+ink+'"/>':'')+'</g>'
  }
  const marks=[0,1].map(j=>{
   const [x,y,z]=net25(pos)[focus+j](.5,.5)
   return [197+57*(x-.5)-36*(y-.5),103+17*(x-.5)+32*(y-.5)-49*z]
  })
  if(!profile||k<3){
   if(k>=3)art+=line(...marks[0],...marks[1],ink,3,dash23)
   if(k===3)art+=many(2,j=>dot22(...marks[j],8,ink)+dot22(...marks[j],5,palette22[j]))
   art+=word(331,167,names[pair],20)
   if(k===0)art+=word(283,68,'底',20)+line(268,66,210,99,ink,1.6)
  }else{
   // Looking along an edge reduces the two highlighted faces to two lines.
   const vert=pair<2
   art=group23(-78,18,0,art)+box(246,60,100,100,'#f1f8fd',ink,0)
   if(k>=4)art+=vert?line(246,110,346,110,ink,3,dash23):line(296,60,296,160,ink,3,dash23)
   art+=many(2,j=>{
    const q=vert?j:1-j
    const coords=vert?[246+q*100,60,246+q*100,160]:[246,60+q*100,346,60+q*100]
    return line(...coords,j?callout:sea,9)+dot22((coords[0]+coords[2])/2,(coords[1]+coords[3])/2,6,ink)
   })+word(296,38,pair===1?'左から':'前から',20)+word(118,179,names[pair],20)
  }
  if((k>=3&&!profile)||k===4)art+=word(200,214,'向かい合う 2面',23)
  out.push({...frame(t,art,v),fold25:k===1||k===2?pos:0})
 }
 add(0,names[pair]+'に なる 面に 印。',talk[pair]+'に なる めんに しるし。')
 add(1,'底は そのまま。まわりを 起こすよ。','そこは そのまま。まわりを おこすよ。')
 add(2,'手前の 先を 折って ふたを しめるよ。','てまえの さきを おって ふたを しめるよ。')
 if(profile)add(3,'まっすぐ 見ると、面が 線に 見える。','まっすぐ みると、めんが せんに みえる。')
 add(profile?4:3,'向かい合う 面には、同じ 辺が ないね。','むかいあう めんには、おなじ へんが ないね。')
 return out
}
// grade6-geometry-app sectorFigure: the chord half-width is R sin(pi/n),
// so the rise is R cos(pi/n), never R for a finite number of pieces.
function fanstripStory([r,n],squares){
 const out=[],R=69,sound={3:'にじゅうハチてんにろく',8:'ニヒャクテンキュウロク',10:'さんびゃくじゅうよん'}
 function add(k,t,v){
  const m=k<3?n:k===3?32:64,half=R*Math.sin(Math.PI/m),rise=R*Math.cos(Math.PI/m)
  const x=200-(m+1)*half/2,y=128
  let art=''
  if(k<2){
   art=word(310,87,'半径',22)+word(310,122,r+'cm',25,navy)
  }
  if(!k)art+=dot22(129,98,R,'#e2f3ee')+ring24(129,98,R)
  else art+=many(m,i=>{
   const step=360/m, j=i%2?m-1-(i-1)/2:i/2
   const a=k===1?(j+.5)*step-90:i%2?180:0
   const arc='<path d="M'+(-half)+' '+(-rise)+' A'+R+' '+R+' 0 0 1 '+half+' '+(-rise)+'" stroke="'+(i%2?callout:sea)+'" stroke-width="4" fill="none"/>'
   return pose22('slice'+m+'-'+i,k===1?129:x+half*(i+1),k===1?98:i%2?y-rise:y,a,
    sector22(0,0,R,-90-step/2,step,i%2?'#ffdda1':'#ade9dd').replace('stroke-width="2"','stroke-width="'+(m>16?.6:1.4)+'"')+arc)
  })
  if(k<2)art+=line(129,98,198,98,navy,5)+dot22(129,98)+word(129,204,k?n+'まい':'円の 紙',21)
  else if(k<4)art+=word(200,178,m+'まい',23)
  else if(squares){
   art+=many(3,i=>box(x+i*R,y-R,R,R,'#ffffffa8',navy,0)+word(x+(i+.5)*R,104,i+1,22,navy))
   art+=line(x+R*3,y+11,x+R*Math.PI,y+11,callout,5)+word(200,175,k===4?'半径の 正方形':'半径の 正方形　約 3.14まい',21)
  }else{
   art+=word(200,35,'円周の 半分',21,sea)+line(x,46,x+m*half,46,sea,3)+
    line(x-10,y-R,x-10,y,navy,3)+word(40,102,'半径',21,navy)
   art+=word(200,171,k===4?'直径の 半分は 半径':k===5?'横は 半径 × 円周率':'半径 × 半径 × 円周率',22)
  }

  if(k===6)art+=word(200,211,r+' × '+r+' × 3.14 ＝ '+(314*r*r/100)+' cm²',22)
  out.push(frame(t,art,v))
 }
 add(0,'半径 '+r+'cm。紙の 広さを 見よう。','はんけい '+read19(r)+'せんちめーとる。かみの ひろさを みよう。')
 add(1,'中心から 切ると、同じ 形の 扇形。','ちゅうしんから きると、おなじ かたちの おうぎがた。')
 add(2,'上下 交互に。広さは 変わらないよ。','じょうげ こうごに。ひろさは かわらないよ。')
 add(3,'もっと 細く 切ると、長方形に 近づく。','もっと ほそく きると、ちょうほうけいに ちかづく。')
 if(squares){
  add(4,'半径を 1辺に した 正方形を ならべる。','はんけいを いっぺんに した せいほうけいを ならべる。')
  add(5,'3まいと 少し。約 3.14まい分。','さんまいと すこし。やく さんてんいちよんまいぶん。')
 }else{
  add(4,'上の ふちは 円周の 半分。たては 半径に 近づく。','うえの ふちは えんしゅうの はんぶん。たては はんけいに ちかづく。')
  add(5,'円周は 直径 × 円周率。半分なら 半径 × 円周率。','えんしゅうは ちょっけい かける えんしゅうりつ。はんぶんなら はんけい かける えんしゅうりつ。')
 }
 add(6,'半径 × 半径 × 3.14で 計算。','はんけい かける はんけい かける さんてんいちよんで、'+sound[r]+'ヘイホウせんちめーとる。')
 return out
}

// Project only the outside of a packed cube. Each grid stroke is a real
// row boundary; 1 cm divisions on a metre are shown in a separate detail.
function cubeGrid25(x,y,n,depth,height,w){
 const h=w/n,pt=(i,j,k)=>[x+(i+.47*j)*h,y-(.38*j+k)*h]
 const face=(o,u,v,du,dv,fill)=>{
  const p=(i,j)=>pt(...o.map((a,b)=>a+i*u[b]+j*v[b]))
  return poly23([p(0,0),p(du,0),p(du,dv),p(0,dv)],fill)+
   many(Math.max(0,du-1),i=>line(...p(i+1,0),...p(i+1,dv),navy,1))+
   many(Math.max(0,dv-1),i=>line(...p(0,i+1),...p(du,i+1),navy,1))
 }
 const X=[1,0,0],D=[0,1,0],H=[0,0,1]
 return face([0,0,height],X,D,n,depth,'#c3efe6')+face([n,0,0],D,H,depth,height,'#ffd99b')+face([0,0,0],X,H,n,height,'#c8e2ff')
}
function grow25(film,animations){
 for(const el of film.querySelectorAll('[data-grow]')){
  const start=['','0 100% 0 0','96% 0 0 0','99% 0 0 0'][+el.dataset.grow]
  el.style.transformBox='fill-box'
  animations.push(el.animate([{clipPath:'inset('+start+') fill-box'},{clipPath:'inset(0) fill-box'}],{duration:900,easing:'ease-out'}))
 }
}
function cubicstepStory([boxes],small){
 const out=[],times=['','ひとつ','ふたつ','みっつ'][boxes]
 function add(k,t,v){
  const n=10,packed=k>=3,detail=k<4
  const x=detail?24:200-(boxes-1)*61-48
  const w=detail?104:67
  const thin=small?1:.1,depth=k<2?thin:n,height=packed?n:thin
  const fmt=['','1,000,000','2,000,000','3,000,000']
  let art=''
  if(k===0){
   art=cubeGrid25(26,160,1,1,1,98)+word(75,190,'1 m',22,navy)+word(292,93,'1辺 1m',21)+word(292,127,'＝ 100cm',22)
  }else if(detail){
   art+='<g data-grow="'+k+'">'+cubeGrid25(x,166,n,depth,height,w)+'</g>'
   const label=small?['','10こ','10 × 10','100 × 10']:['','100こ','100 × 100','10,000 × 100']
   const count=small?['','1列','100こ','1,000こ']:['','1列','10,000こ','1,000,000こ']
   art+=word(295,85,label[k],21)+word(295,119,count[k],23,navy)
   art+=word(200,210,small?'1辺 10cmの 小箱':'1区切りは 10cm',21)
   if(!small&&k===2)art+=word(102,93,'厚さ 1cm',21)
   if(k===1&&small)art+=word(98,127,'1こは 1cm³',21,navy)
   if(k===1&&!small){
    art+=line(x,164,x,101,ink,1.5,dash23)+line(x+w/10,164,x+138,101,ink,1.5,dash23)
    art+=cubeGrid25(x,99,10,1,1,132)+word(94,58,'10こで 10cm',19)
   }
  }else{
   art+=many(small&&k===4?1:boxes,i=>'<g data-grow="3">'+group23(x+i*122,156,0,cubeGrid25(0,0,10,10,10,w))+'</g>')
   art+=word(200,36,small&&k===4?'小箱は 1箱に 1,000こ':'1箱は 1 m³',21)
   art+=word(200,204,k===4&&small?'1,000 × 1,000 ＝ 1,000,000':boxes+' m³ ＝ '+fmt[boxes]+' cm³',23)
  }
  out.push(frame(t,art,v))
 }
 add(0,'1辺が 1mの 箱。どの 辺も 100cm。','いっぺんが いちめーとるの ハコ。どの へんも ひゃくせんちめーとる。')
 if(small){
  add(1,'10cmの 小箱。1cm³が 横に 10こ。','まず じゅっせんちめーとるの こばこ。いちりっぽうせんちめーとるが よこに じゅっこ。')
  add(2,'奥にも 10列で、1段に 100こ。','おくにも じゅうれつで、いちだんに ひゃっこ。')
  add(3,'10段で、小箱に 1,000こ。','じゅうだんで、こばこに、せんこ。')
  add(4,'小箱も 横、奥、高さに 10こずつ。','こばこも よこ、おく、たかさに じゅっこずつ。せんかけるせんは ひゃくまん。')
 }else{
  add(1,'1cm³を 横に。10こを 10組。','いちりっぽうせんちめーとるを よこに。じゅっこを じゅっくみ。')
  add(2,'奥にも 100列。1段で 1万こ。','おくにも ひゃくれつ。いちだんで いちまんこ。')
  add(3,'高さにも 100段。ぜんぶで 100万こ。','たかさにも ひゃくだん。ぜんぶで ひゃくまんこ。')
 }
 add(5,'1m³の 箱が '+boxes+'こで '+boxes+'00万cm³。','いちりっぽうめーとるの ハコが '+times+'で、'+['','ひゃく','にひゃく','さんびゃく'][boxes]+'まんりっぽうせんちめーとる。')
 return out
}
// A right triangular prism. The second prism is the complementary half
// across the diagonal. Its cross section is a half-turn of the first.
function tripileStory([a,b,h],pair){
 const out=[],S=a*b/2,V=S*h
 const p=(x,y,z)=>[87+36*x+20*y,166-16*y-22*z]
 function slab(z,d,flip){
  const proj=(x,y,k)=>p(flip?a-x:x,flip?b-y:y,k)
  const base=k=>[proj(0,0,k),proj(a,0,k),proj(0,b,k)]
  const B=base(z),T=base(z+d)
  const wall=(i,j,color)=>poly23([B[i],B[j],T[j],T[i]],color)
  return (flip?wall(1,2,'#ffda8f')+wall(2,0,'#d99534'):wall(0,1,'#96c6fd'))+
   poly23(T,flip?'#ffe0ac':'#acf0dd')
 }
 function add(k,t,v){
  let art=''
  const count=k<=0?0:pair?h:Math.min(k,h)
  if(k<=0){
   art=poly23([[119,151],[119,151-42*b],[287,151]],'#acf0dd')+line(119,138,132,138)+line(132,138,132,151)+
    word(203,178,a+'cm',21)+word(78,155-21*b,b+'cm',21,sea)
   if(!pair&&k===0)art+=word(200,213,a+' × '+b+' ÷ 2 ＝ '+S+' cm²',22)
  }else{
   if(pair&&k>=2)art+=pose22('mate',k===2?38:0,k===2?-7:0,0,slab(0,h,true))
   art+=many(count,i=>pose22('level'+i,0,0,0,slab(i,1,false)))
   if(!pair&&count<h)art+=pose22('level'+count,0,-19,0,'')
   art+=line(68,166,68,166-22*count,callout,3)+many(2,i=>line(62,166-i*22*count,74,166-i*22*count,callout,3))+
    word(35,173-11*count,count+'cm',20,callout)
   const eq=pair?['','三角柱','同じ ものが 2つ',a+' × '+b+' × '+h+' ＝ '+2*V+' cm³',2*V+' ÷ 2 ＝ '+V+' cm³']:
    ['','1段は '+S+' cm³',S+' × 2 ＝ '+2*S+' cm³',S+' × 3 ＝ '+3*S+' cm³',S+' × 4 ＝ '+4*S+' cm³']
   art+=word(200,208,eq[k],23)
   if(pair&&k>=3)art+=word(318,133,b+'cm',19)+word(158,184,a+'cm',18)
  }
  out.push(frame(t,art,v))
 }
 if(pair){
  add(0,'底は 直角三角形。','そこは ちょっかくさんかくけい。')
  add(1,'柱の 高さは '+h+'cm。','はしらの たかさは '+read19(h)+'せんちめーとる。')
  add(2,'同じ 三角柱を もう ひとつ。','おなじ さんかくちゅうを もうひとつ。')
  add(3,'合わせると 直方体。','あわせると ちょくほうたい。')
  add(4,'もとの 三角柱は その 半分。','もとの さんかくちゅうは その はんぶん。'+read19(V)+'りっぽうせんちめーとる。')
 }else{
  add(-1,'底の 三角形を 上から 見るよ。','そこの さんかくけいを うえから みるよ。')
  add(0,'三角形の 底面積は '+S+'cm²。','さんかくけいの ていめんせきは '+read19(S)+'ヘイホウせんちめーとる。')
  add(1,'厚さ 1cmの 1段を 作るよ。','あつさ いっせんちめーとるの いちだんを つくるよ。')
  for(let i=2;i<=h;i++)add(i,i===h?'高さ '+h+'cm。底面積 × 高さだね。':'同じ 形を 重ねて '+i+'段。',i===h?'たかさ '+read19(h)+'せんちめーとる。'+read19(V)+'りっぽうせんちめーとる。':'おなじ かたちを かさねて '+read19(i)+'だん。')
 }
 return out
}
