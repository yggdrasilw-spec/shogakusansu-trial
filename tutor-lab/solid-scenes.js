// BoxViewer.draw groups the four parallel straws of each axis.
// The oblique depth vector has unit length so every extracted straw
// retains its drawn length, including the third example (a cube).
const colors26=['#08796b','#a94a00','#22599b']
function rods26([w,h,d]){
 const vertices=[[0,0],[w,0],[w,h],[0,h]]
 vertices.push(...vertices.map(([x,y])=>[x+.8*d,y-.6*d]))
 return [[0,1],[3,2],[4,5],[7,6],[0,3],[1,2],[4,7],[5,6],[0,4],[1,5],[2,6],[3,7]].map(([a,b],i)=>{
  const [x,y]=vertices[a],[u,v]=vertices[b]
  return {x:(x+u)/2,y:(y+v)/2,len:Math.hypot(u-x,v-y),angle:Math.atan2(v-y,u-x)*180/Math.PI,
   axis:i>>2,level:[0,2,0,2,1,1,1,1,0,0,2,2][i]}
 })
}
function strawboxStory(dims,rims){
 const rods=rods26(dims),out=[],same=dims.filter(x=>x===dims[0]).length*4
 const [w,h,d]=dims
 function add(k,t,v){
  let art='',rest=''
  rods.forEach(({x,y,len,axis,angle,level},i)=>{
   const batch=rims?level:axis
   const row=rods.slice(0,i).filter(s=>(rims?s.level:s.axis)===batch).length
   const a=x+109-(w+.8*d)/2,b=y+95-(h-.6*d)/2
   const moved=k>batch,focus=k===batch+1||k===4||!k
   const color=focus?colors26[batch]:'#7493a5'
   if(moved)rest+=line(a-Math.cos(angle*Math.PI/180)*len/2,b-Math.sin(angle*Math.PI/180)*len/2,a+Math.cos(angle*Math.PI/180)*len/2,b+Math.sin(angle*Math.PI/180)*len/2,'#bdcdd4',2,dash23)
   art+=pose22('rod'+i,moved?242+len/2:a,moved?27+batch*57+row*10:b,moved?0:angle,line(-len/2,0,len/2,0,color,6))
  })
  if(!k)art+=word(299,86,'ストローで',22)+word(299,120,'作った 箱',22)
  for(let j=0;j<Math.min(k,3);j++)art+=word(213,50+57*j,'4本',18,colors26[j])
  if(k>=3)art+=word(200,211,k===4&&!rims?'いちばん 長い 辺　'+same+'本':'4 ＋ 4 ＋ 4 ＝ 12本',23)
  if(k===4&&!rims)art+=line(242+w+3,17,242+w+3,180,ink,2,dash23)
  out.push(frame(t,rest+art,v))
 }
 add(0,rims?'上と 下の わくを 見てね。':'同じ 向きの 棒を 取り出すよ。',rims?'うえと したの わくを みてね。':'おなじ むきの ぼうを とりだすよ。')
 add(1,rims?'上の わくに 4本。':'横の 棒は 奥にも あるね。',rims?'うえの わくに よんほん。':'よこの ぼうは おくにも あるね。')
 add(2,rims?'四すみの 柱も 4本。':'たての 棒も 4本。',rims?'よすみの はしらも よんほん。':'たての ぼうも よんほん。')
 add(3,rims?'下の わくも 4本。全部で 12本。':'奥へ のびる 4本で、全部で 12本。',rims?'したの わくも よんほん。ぜんぶで じゅうにほん。':'おくへ のびる よんほんで、ぜんぶで じゅうにほん。')
 if(!rims)add(4,same===12?'立方体は 12本とも 同じ 長さ。':'右の 線に とどくのは '+same+'本。',same===12?'りっぽうたいわ じゅうにほんとも おなじ ながさ。':'みぎの せんに とどくのわ、'+(same===4?'よんほん。':'はっぽん。'))
 return out
}
// grade-four-solids.js edgesTask has three distinct relations, including
// the contained edge. In the front view the bottom face is seen edge-on.
function edgegapStory([mode],front){
 const out=[],w=162,h=100,x=90,y=155,dx=front?0:58,dy=front?0:43.5
 const ends=[[[0,-h],[w,-h]],[[w,-h],[w,0]],[[0,0],[w,0]]][mode]
 const relation=['面と 平行','面に 垂直','面の 上'][mode]
 function add(k,t,v){
  let art=front?line(x,y,x+w,y,sea,9):poly23([[x,y],[x+w,y],[x+w+dx,y-dy],[x+dx,y-dy]],palette22[0],sea,4)
  for(const rod of rods26([w,h,dx/.8])){
   const {x:a,y:b,len,angle}=rod
   if(!len||b===h)continue
   art+=group23(a+x,b+y-h,angle,line(-len/2,0,len/2,0,'#7794a6',2))
  }
  art+=word(325,167,'底の 面',20,sea)+line(286,158,x+w+4,y-1,sea,2)
  if(k){
   const [[a,b],[c,d]]=ends
   art+=line(x+a,y+b,x+c,y+d,colors26[1],7,trace23('edge'))
   for(const [i,[u,z]] of ends.entries()){
    if(k>=2&&z&&!mode)art+=line(x+u,y+z,x+u,y,navy,3,dash23)
    art+=at('tip'+i,x+u,y+(k>=2&&!mode?0:z),dot22(0,0,7,ink)+dot22(0,0,4,sun))
   }
   if(k>=2){
    if(!mode){
     for(const u of [x,x+w])art+=line(u-6,y-h/2,u+6,y-h/2,navy,3)
     art+=box(x+29,70,104,30,'white','white',4)+word(x+w/2,93,'同じ 高さ',21,navy)
    }
    if(mode===1)art+=line(x+w-20,y,x+w-20,y-20,ink,3)+line(x+w-20,y-20,x+w,y-20,ink,3)
    if(mode===2)art+=line(x+5,y,x+w-5,y,sun,3,trace23('contact'))
   }
  }
  art+=word(200,211,k===3?relation:front?'前から':'箱の 底',23)
  out.push(frame(t,art,v))
 }
 add(0,front?'前から 見ると、底は 線に 見える。':'緑の ところが 箱の 底だよ。',front?'まえから みると、そこは せんに みえる。':'みどりの ところが、ハコの そこだよ。')
 add(1,['上の 辺に 印を つけるよ。','今度は たての 辺。','下の 辺を 見てね。'][mode],['うえの へんに しるしを つけるよ。','こんどは たての へん。','したの へんを みてね。'][mode])
 add(2,['両はしから 底まで 同じ 高さ。','下の はしで 直角に 立っている。','はしから はしまで 底に つくね。'][mode],['りょうはしから そこまで おなじ たかさ。','したの はしで ちょっかくに たっている。','はしから はしまで そこに つくね。'][mode])
 add(3,['ずっと 離れている。面と 平行。','底の 面に まっすぐ。垂直だね。','この 辺は、底の 面の 一部だよ。'][mode],['ずっと はなれている。めんと、ヘイコウ。','そこの めんに まっすぐ。すいちょくだね。','この へんは、そこの めんの いちぶだよ。'][mode])
 return out
}
// The front faces are projected from regular polygons with a horizontal
// side. The net uses the same vertices, without the height foreshortening.
function ring26(n,r){
 return Array.from({length:n},(_,j)=>ray22(0,0,r,90-180/n+360*j/n))
}
const shape26=n=>({3:'三角',4:'四角',5:'五角',0:'円'})[n]
const say26=n=>({3:'さんかく',4:'しかく',5:'ごかく',0:'えん'})[n]
function cap26(n,r,color){
 return n?poly23(ring26(n,r),color):dot22(0,0,r+2,ink)+dot22(0,0,r,color)
}
function pillar26(n,r,h,pointed=false){
 const top=-h/2,base=h/2
 const cap=(y,c)=>'<g transform="translate(0 '+y+') scale(1 .38)">'+cap26(n,r,c)+'</g>'
 let art=cap(base,palette22[0])
 if(n){
  const pts=ring26(n,r).map(([x,y])=>[x,y*.38+base])
  pts.forEach(([x,y],i)=>{
   const [u,v]=pts[(i+1)%n]
   if(x>u)art+=poly23([[x,y],[u,v],...(pointed?[[0,top]]:[[u,v-h],[x,y-h]])],i%2?'#c1dbfb':palette22[2])
  })
 }else{
  art+='<path d="M '+(-r)+' '+base+' a '+r+' '+(.38*r)+' 0 0 0 '+(2*r)+' 0 L '+(pointed?'0 '+top:r+' '+top+' H '+(-r))+' Z" fill="'+palette22[2]+'" stroke="'+ink+'" stroke-width="2"/>'
 }
 if(!pointed)art+=cap(top,palette22[1])
 // Show the hidden base through the model. In particular the back
 // vertex of a triangular pyramid must not disappear behind its face.
 if(n){
  const pp=ring26(n,r).map(([x,y])=>[x,y*.38+base])
  pp.forEach(([x,y],i)=>{
   const [u,v]=pp[(i+1)%n]
   if(x<u)art+=line(x,y,u,v,sea,2,dash23)
   if(y<base-.01&&Math.abs(x)<Math.max(...pp.map(p=>p[0]))-.1)art+=line(x,y,pointed?0:x,pointed?top:y-h,ink,1.8,dash23)
  })
 }else art+='<path d="M '+(-r)+' '+base+' a '+r+' '+(.38*r)+' 0 0 1 '+(2*r)+' 0" fill="none" stroke="'+sea+'" stroke-width="2" '+dash23+'/>'
 return art
}
function twocapsStory([n],contrast){
 const out=[],name=shape26(n),r=53,h=88
 function add(k,t,v){
  const angle=!contrast&&k>=1?90:0
  const y=99,x=contrast?99:135
  let art=pose22('solid',x,y,angle,pillar26(n,r,h)+dot22(0,h/2,7,ink)+dot22(0,h/2,4,palette22[0])+dot22(0,-h/2,7,ink)+dot22(0,-h/2,4,palette22[1]))
  if(contrast){
   art+=group23(295,y,0,pillar26(n,r,h,true))
   if(k===0)art+=word(200,209,'下は 同じ '+(n?name+'形':name),22)
   if(k===1)art+=point(295,50)+point26(x,46)+word(295,205,'点',22)+word(x,205,'面',22)
   if(k>=2)art+=word(295,206,'柱では ない',20)+word(x,206,k===2?'底面が 2つ':name+'柱',23,sea)
  }else{
   if(k===0)art+=word(295,95,'上と 下',23)
   if(k>=1){
    art+=word(303,102,'両はし',21)
    if(k>=2)art=art.replace(word(303,102,'両はし',21),'')+
     [0,1].map(i=>at('slice'+i,315,55+i*88,cap26(n,35,palette22[i]))).join('')
    else art+=many(2,i=>at('slice'+i,x+(2*i-1)*h/2,y,dot22(0,0,4,palette22[i])))
   }
   if(k===3)art+=word(x,208,n?'まわりは 長方形':'まわりは 曲面',21)
   if(k===4)art+=word(x,208,name+'柱',25,sea)
  }
  out.push(frame(t,art,v))
 }
 if(contrast){
  add(0,'下の 形も 大きさも 同じ。','したの かたちも おおきさも おなじ。')
  add(1,'上を 見ると、右は とがっている。','うえを みると、みぎは とがっている。')
  add(2,'左は 上にも 同じ 面が あるね。','ひだりは うえにも おなじ めんが あるね。')
  add(3,'まっすぐ つないだ 左が '+name+'柱。','まっすぐ つないだ ひだりが '+say26(n)+'ちゅう。')
 }else{
  add(0,'上と 下の 面を 見てね。','うえと したの めんを みてね。')
  add(1,'ねかせても、左右の 面が 底面。','ねかせても、さゆうの めんが ていめん。')
  add(2,'両はしを 正面から。ぴったり 同じ。','りょうはしを しょうめんから。ぴったり おなじ。')
  add(3,n?'間は 長方形で つながる。':'間は ぐるっと 曲がった 面。',n?'あいだわ、ちょうほうけいで つながる。':'あいだは ぐるっと まがった めん。')
  add(4,'底面が '+(n?name+'形':name)+'だから '+name+'柱。','ていめんが '+say26(n)+(n?'けい':'')+'だから '+say26(n)+'ちゅう。')
 }
 return out
}
function point26(x,y){return group23(x,y,0,'<path d="M-9 -13 L0 0 L9 -13 M0 -13 V-26" stroke="#aa460e" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')}
// Adapt grade-five-solid.js netView. Each side strip has exactly the
// same width as the corresponding edge. Both caps point away from it.
function wrapwallsStory([n],fromBand){
 const out=[],w=44,h=55,r=w/(2*Math.sin(Math.PI/n)),off=r*Math.cos(Math.PI/n)
 const start=200-n*w/2,y=68,c=start+w*(Math.floor(n/2)+.5)
 const pts=ring26(n,r),label=shape26(n)+'柱'
 function add(k,t,v){
  let art=''
  if(k===0){
   art=group23(113,99,0,pillar26(n,57,90))+word(283,90,label,25)
   if(!fromBand)art+=at('top',113,54,dot22(0,0,6,ink))
  }else{
   const spread=fromBand||k>=3
   if(!spread)art+=at('top',200,92,cap26(n,r,palette22[1]))
   if(spread)art+=many(n,i=>box(start+i*w,y,w,h,palette22[2],ink,0,'data-wall="'+i+'"'))
   pts.forEach(([x,z],i)=>{
    const [u,v]=pts[(i+1)%n]
    const a=Math.atan2(v-z,u-x)*180/Math.PI
    const color=colors26[i%3]
    if(!fromBand&&k>=2){
     art+=pose22('seg'+i,spread?start+w*(i+.5):200+(x+u)/2,spread?y:92+(z+v)/2,spread?0:a,line(-w/2,0,w/2,0,color,5))
    }
    if(k>=2){
     const mid=spread?[start+w*(i+.5),y+h/2]:[200+(x+u)*(.5+11/off),92+(z+v)*(.5+11/off)]
     art+=at('number'+i,...mid,word(0,7,i+1,20))
    }
   })
   const upper=fromBand?k>=3:k>=4,lower=fromBand?k>=4:k>=5
   const cap=(i,x,b)=>pose22(i?'lower':'top',x,b,i?180:0,cap26(n,r,palette22[1]))
   if(upper)art+=cap(0,c,y-off)
   else if(spread)art+=cap(0,48,52)
   if(lower)art+=cap(1,c,y+h+off)
   else if(spread)art+=cap(1,48,145)
   if(!spread)art+=word(200,207,k===1?'底面':'辺が '+n+'本',23)
   else art+=word(200,218,lower?'底面 2枚 ＋ 側面 '+n+'枚':upper?'上に 1枚':'側面の 帯',21)
  }
  if(fromBand&&k===0)art+=at('bandStart',0,0,'')
  out.push({...frame(t,art,v),openBand:fromBand&&k===1?n:0})
 }
 const num=read19(n)
 add(0,label+'の まわりを 見よう。',say26(n)+'ちゅうの まわりを みよう。')
 if(fromBand){
  add(1,'横を 切って ひらくと 帯になる。','よこを きって ひらくと、おびに なる。')
  add(2,'長方形が '+n+'枚。','ちょうほうけいが '+num+'まい。')
 }else{
  add(1,'上の 底面を 外して みるよ。','うえの ていめんを はずして みるよ。')
  add(2,'辺を ぐるっと 数えるよ。','へんを ぐるっと かぞえるよ。')
  add(3,'辺 1本に 長方形が 1枚ずつ。','へん いっぽんに ちょうほうけいが いちまいずつ。')
 }
 add(fromBand?3:4,'上の はしに 底面を 1枚。','うえの はしに ていめんを いちまい。')
 add(fromBand?4:5,'下も ふさぐよ。底面は 2枚。','したも ふさぐよ。ていめんは にまい。')
 return out
}

// Project a connected regular ring of rectangular panels. Only folds
// rotate; adjacent endpoints share the same world coordinate at all times.
// A short initial pause allows the change of viewpoint after removing caps.
function wallMatrices26(n,f){
 const step=(1-f)*2*Math.PI/n
 const p=[[0,0]]
 for(let i=0;i<n;i++){
  const angle=(i-(n-1)/2)*step
  p.push([p[i][0]+44*Math.cos(angle),p[i][1]+44*Math.sin(angle)])
 }
 const xs=p.map(v=>v[0]),ys=p.map(v=>v[1])
 const x0=200-(Math.max(...xs)+Math.min(...xs))/2
 const y0=68-.38*(Math.max(...ys)+Math.min(...ys))/2
 return p.slice(1).map(([x,y],i)=>matrix25((u,v)=>[
  x0+p[i][0]+(x-p[i][0])*u,
  y0-.38*(p[i][1]+(y-p[i][1])*u)+55*v
 ]))
}
function openBand26(film,list,n){
 const frames=Array.from({length:65},(_,i)=>wallMatrices26(n,i/64))
 const panels=[...film.querySelectorAll('[data-wall]')]
 // Recede from the front wall to the cut at the rear.
 for(const p of panels.sort((a,b)=>Math.abs(b.dataset.wall-(n-1)/2)-Math.abs(a.dataset.wall-(n-1)/2))){
  const j=+p.dataset.wall, start=200-n*22+44*j
  p.parentNode.insertBefore(p,film.querySelector('[data-piece="top"]'))
  const keyframes=frames.map(ms=>{
   const m=new DOMMatrix(ms[j]).scale(1/44,1/55).translate(-start,-68)
   return {transform:m.toString(),easing:'steps(1,end)'}
  })
  list.push(p.animate(keyframes,{duration:1580,easing:'ease-in-out'}))
 }
}
