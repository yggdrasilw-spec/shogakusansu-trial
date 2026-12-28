// Construction with two set squares. The guide stays fixed while the blue
// triangle translates. Rotate the entire construction, never just the ruler.
const poly23=(ps,color='#f1f6fa',stroke=ink,w=2)=>'<polygon points="'+ps.map(p=>p.join(',')).join(' ')+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linejoin="round"/>'
const dash23='stroke-dasharray="6 5"'
const trace23=id=>'pathLength="1" data-trace="'+id+'"'
const group23=(x,y,a,art)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+art+'</g>'
function slideguideStory([angle,drift],width){
 const out=[],y=x=>31+drift*(x+100)/200
 function add(k,t,v){
  const base=line(-135,-40,135,-40,sea,5)
  let art=base+(!width&&!drift&&k===4?dot22(40,y(40),6,callout):'')
  if(width||drift||k===4)art+=line(-135,y(-135),135,y(135),callout,4)
  if(width){
   const gap=(x,key)=>at(key,x,-40,
    line(0,0,0,71,navy,5)+line(-7,0,7,0,ink,3)+line(-7,71,7,71,ink,3)+
    line(0,12,12,12)+line(12,12,12,0))
   if(k>=2)art+=gap(-100,'left')
   if(k>=1)art+=gap(k>=2?100:-100,'right')
   if(k>=3&&drift)art+=line(100,31,100,y(100),callout,5,dash23)
  }else if(k<4){
   if(k>0)art+=poly23([[-53,-54],[-53,85],[-120,85]],'#e7defc','#7354aa')+
    line(-53,-54,-53,85,'#7354aa',4)
   art+=at('blueRule',-53,k<2?-40:31,
    poly23([[0,0],[109,0],[0,51]],'#bde5ff',navy)+
    poly23([[20,9],[68,9],[20,32]],'white',navy,1)+
    many(9,i=>line(8+10*i,0,8+10*i,5,navy,1.5))+
    line(0,12,12,12)+line(12,12,12,0))
   if(k===3)art+=line(-53,31,56,31,callout,5,trace23('newLine'))
   if(!drift)art+=dot22(40,y(40),5,callout)+word(40,y(40)-12,"P",20,callout)
  }
  if(!width&&drift&&k>=2)art+=line(-100,31,126,31,navy,2,dash23)
  out.push(frame(t,group23(200,99,angle,art),v))
 }
 if(width){
  add(0,'2本の 線の 間を 見よう。','にほんの せんの あいだを みよう。')
  add(1,'直角に はかった はばを 写す。','ちょっかくに はかった はばを うつす。')
  add(2,'そのまま 右へ すべらせる。','そのまま みぎへ すべらせる。')
  add(3,drift?'右は すきまが あく。平行では ない。':'右も ぴったり。同じ はばで 平行。',drift?'みぎは すきまが あく。へいこうでは ない。':'みぎも ぴったり。おなじ はばで、ヘイコウ。')
 }else{
  add(0,'青い 定規の 辺を 線に 合わせる。','あおい じょうぎの へんを せんに あわせる。')
  add(1,'左に もう 1まい。当てて おさえる。','ひだりに もういちまい。あてて おさえる。')
  add(2,drift?'青を すべらせると 線と ずれる。':'青だけを 点Pまで すべらせる。',drift?'あおを すべらせると せんと ずれる。':'あおだけを てんぴーまで すべらせる。')
  if(!drift)add(3,'定規の 辺に そって 線を 引く。','じょうぎの へんに そって せんを ひく。')
  add(4,drift?'向きが ちがう。平行では ない。':'向きが 同じ。2本は 平行。',drift?'むきが ちがう。へいこうでは ない。':'むきが おなじ。にほんは、ヘイコウ。')
 }
 return out
}
// Copy the two pairs independently. Equal direction does not require equal length.
function sidepairsStory([left,right,lift],separate){
 const p=[[99,161],[271,161],[271+right,55+lift],[99+left,55]]
 const pairs=[[[0,1],[3,2]],[[0,3],[1,2]]],out=[]
 const parallel=[lift===0,left*(106-lift)===right*106],total=parallel.filter(Boolean).length
 const info=[['平行な 組は ない。','へいこうな くみは ない。'],['平行は 1組。台形。','へいこうは ひとくみ。だいけい。'],['平行は 2組。平行四辺形。','へいこうは ふたくみ。へいこうしへんけい。']][total]
 const add=(k,t,v)=>{
  let art=separate&&[2,4].includes(k)?'':poly23(p),final=k===5
  pairs.forEach((pair,i)=>{
   const active=k===1+2*i||k===2+2*i
   if(!active&&!final)return
   pair.forEach(([a,b],j)=>{
    const [x,y]=p[a],[u,z]=p[b],dx=u-x,dy=z-y
    const c=i?callout:sea
    if(final){
     if(parallel[i]){
      art+=line(x,y,u,z,c,5)
      art+=group23((u+x)/2,(z+y)/2,Math.atan2(dy,dx)*180/Math.PI,many(i+1,n=>line(n*10-7,-9,n*10+1,0,c,3)+line(n*10+1,0,n*10-7,9,c,3)))
     }
     return
    }
    if(!separate||k===1+2*i)art+=line(x,y,u,z,c,4,dash23)
    const move=k===2+2*i
    const dest=separate?(i?[135+j*108,152]:[107,66+j*66]):p[pair[0][0]]
    art+=at('edge'+i+j,move?dest[0]:x,move?dest[1]:y,
      line(0,0,dx,dy,j?navy:sun,j?4:10)+dot22(0,0,j?4:7))
   })
  })

  if([2,4].includes(k))art+=word(200,210,parallel[k/2-1]?'平行':'平行では ない',23)
  if(final)art+=word(200,210,total+'組',23)
  out.push(frame(t,art,v))
 }
 add(0,'向かい合う 辺を 2組 調べるよ。','むかいあう へんを ふたくみ しらべるよ。')
 for(let i=0;i<2;i++){
  add(1+2*i,i?'つぎは 左と 右の 辺。':'まず 上と 下の 辺。',i?'つぎは ひだりと みぎの へん。':'まず うえと したの へん。')
  add(2+2*i,separate?(parallel[i]?'はなしても 向きは 同じ。':'ならべると 向きが ちがう。'):parallel[i]?(i||right===left?'回さずに 重なる。':'短くても 線に 重なる。'):'はしを 合わせても ずれる。',separate?(parallel[i]?'ハナシテモ むきは おなじ。':'ならべると むきが ちがう。'):parallel[i]?(i||right===left?'まわさずに かさなる。':'みじかくても せんに かさなる。'):'はしを あわせても ずれる。')
 }
 add(5,...info)
 return out
}

// Half-turn about a shared edge. In the second view the two right triangles
// turn separately about their own hypotenuses, filling a rectangle.
function tilehalfStory([b,h,s],split){
 const w=19*b,H=19*h,D=19*s,x=200-(w+(split?0:D))/2,y=106+H/2
 const A=[x,y],B=[x+w,y],C=[x+D,y-H],F=[x+D,y],out=[]
 const area=b*h/2
 const sayArea=n=>n===18?'じゅうハチ':read19(n)
 function add(k,t,v){
  const unit=k>0
  const parts=split&&D&&k>0?[[A,F,C],[B,F,C]]:[[A,B,C]]
  let art=parts.map((p,i)=>poly23(p,palette22[2*i])).join('')
  if(k===1||k===4){
   art+=line(...C,...F,callout,3,dash23)+line(F[0],y-12,F[0]+12,y-12)+line(F[0]+12,y-12,F[0]+12,y)
  }
  if(k>=2){
   const turn=k>=3
   parts.forEach((p,i)=>{
    const [a,c]=split?[p[0],C]:[B,C]
    const mx=(a[0]+c[0])/2,my=(a[1]+c[1])/2
    art+=pose22('twin'+i,mx,my,turn?(i?-180:180):0,
     poly23(p.map(([u,z])=>[u-mx,z-my]),turn?palette22[1]:'none',callout,turn?2:4)+dot22(0,0,4,ink))
   })
  }
  if(unit&&k!==3)art+=word(x+w/2,y+26,b+'cm',20)+
   line(x-16,y-H,x-16,y,callout,2)+many(2,i=>line(x-22,y-i*H,x-10,y-i*H,callout,2))+
   word(x-48,109,h+'cm',20,callout)
  if(k===4)art+=word(200,213,b+' × '+h+' ＝ '+b*h+' cm²',24)
  if(k===5)art+=word(200,213,b*h+' ÷ 2 ＝ '+area+' cm²',25)
  out.push(frame(t,art,v))
 }
 if(s===3)add(0,'紙の 三角形。下の 辺を 底辺に。','かみの さんかくけい。したの へんを ていへんに。')
 else if(h===4)add(0,'上の 点が 左へ。高さは 同じ。','うえの てんが ひだりへ。たかさは おなじ。')
 else add(0,'底辺は 同じ。高さを 低くしたよ。','ていへんは おなじ。たかさを ひくくしたよ。')
 add(1,split&&s?'高さで 切ると 直角三角形が 2つ。':'高さは 底辺から まっすぐ 直角に。',split&&s?'たかさで きると ちょっかくさんかくけいが ふたつ。':'たかさは ていへんから まっすぐ ちょっかくに。')
 add(2,'上に 同じ 紙を もう 1まい。','うえに おなじ かみを もういちまい。')
 add(3,split&&s?'上の 紙も 切って、左右に 半回転。':'黒い 点を 中心に 半回転。',split&&s?'うえの かみも きって、さゆうに はんかいてん。':'くろい てんを ちゅうしんに はんかいてん。')
 add(4,(split||!s?'長方形':'平行四辺形')+'に なった。底辺 × 高さ。',(split||!s?'ちょうほうけい':'へいこうしへんけい')+'に なった。'+read19(b)+'かける'+read19(h)+'は'+sayArea(b*h)+'。')
 add(5,'もとの 1まいは 半分。'+area+'cm²。','もとの いちまいは はんぶん。'+read19(area)+'ヘイホウセンチメートル。')
 return out
}
// Fixed orthographic camera, adapted from taiseki_koushiki. Draw each
// level back to front, so the second row is really behind the first.
function block23(x,z,y,w,colors){
 const project=(a,d,h)=>[w*(.8*a+.6*d),w*(.36*a-.48*d-.8*h)]
 const face=(p,i)=>poly23(p.map(q=>project(...q)),colors[i],ink,1.6)
 const art=face([[0,0,1],[1,0,1],[1,1,1],[0,1,1]],0)+
  face([[1,0,0],[1,1,0],[1,1,1],[1,0,1]],1)+
  face([[0,0,0],[1,0,0],[1,0,1],[0,0,1]],2)
 return at('cube'+x+z+y,...project(x,z,y),art)
}
function buildboxStory([a,d,h],columns){
 const out=[],n=a*d,total=n*h,w=34
 const sets=[['#bae7ff','#438ac1','#80bceb'],['#ffdf9f','#de9033','#ffc46c'],['#ccf7ec','#49b79c','#7cdcc7']]
 const count=n=>({1:'いっこ',4:'よんこ',6:'ろっこ',8:'はっこ',10:'じゅっこ',12:'じゅうにこ'}[n]||read19(n)+'こ')
 const levels=n=>['','いちだん','にだん','さんだん'][n]
 function add(nx,nz,ny,t,v,formula=''){
  const ox=200-(a*.8+d*.6)*w/2,oy=94+(.8*h+.48*d-.36*a)*w/2
  let pile=''
  for(let y=0;y<ny;y++)for(let z=nz-1;z>=0;z--)for(let x=0;x<nx;x++)
   pile+=block23(x,z,y,w,sets[columns?z:y])
  let art=group23(ox,oy,0,pile)
  if(nx===a&&ny===h&&nz===d&&formula.includes('cm³')){
   art+=word(55,86,'高さ',19)+word(55,112,h+'cm',21)+line(85,105,ox-6,oy-.4*h*w,ink,1.5)
   art+=word(344,64,'奥',19)+word(344,90,d+'cm',21)+line(313,88,ox+(.8*a+.3*d)*w+7,oy+(.36*a-.24*d-.8*h)*w-4,ink,1.5)
   art+=word(133,180,'横 '+a+'cm',20)
  }
  if(formula)art+=word(200,214,formula,24)
  out.push(frame(t,art,v))
 }
 add(1,1,1,'1辺が 1cmの 積み木。','いっぺんが いっせんちめーとるの つみき。','1 cm³')
 if(columns){
  add(1,1,h,'まず '+h+'段の 柱を 作る。','まず '+levels(h)+'の はしらを つくる。')
  add(a,1,h,'横に '+a+'本。手前の 1列だよ。','よこに '+(a===3?'さんぼん':'よんほん')+'。てまえの いちれつだよ。',h+' × '+a+' ＝ '+a*h+'こ')
  for(let z=2;z<=d;z++)add(a,z,h,'奥も '+a*h+'こずつ。これで '+z+'列。','おくも '+count(a*h)+'ずつ。これで '+read19(z)+'れつ。',a*h+' × '+z+' ＝ '+a*h*z+'こ')
 }else{
  add(a,1,1,'横に '+a+'こ ならべる。','よこに '+count(a)+' ならべる。')
  add(a,d,1,d===3?'手前は 同じ。奥まで 3列。':'奥まで 2列。これで 1段。',d===3?'てまえは おなじ。おくまで さんれつ。':'おくまでにれつ。これでいちだん。',a+' × '+d+' ＝ '+n+'こ')
  for(let y=2;y<=h;y++)add(a,d,y,'同じ '+n+'こを 重ねて '+y+'段。','おなじ '+count(n)+'を かさねて '+levels(y)+'。',n+' × '+y+' ＝ '+n*y+'こ')
 }
 add(a,d,h,'見えない 積み木も 入れて '+total+'こ。','みえない つみきも いれて '+count(total)+'。'+(total===18?'じゅうハチ':read19(total))+'りっぽうせんちめーとる。',(columns?h+' × '+a+' × '+d:a+' × '+d+' × '+h)+' ＝ '+total+' cm³')
 return out
}
