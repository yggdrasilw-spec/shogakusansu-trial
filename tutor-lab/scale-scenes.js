// Each spoken line is authored locally, including the units and large numbers.
const scaleWords={0:'ぜろ',1:'いち',2:'に',3:'さん',4:'よん',5:'ご',6:'ろく',7:'なな',10:'じゅう',20:'にじゅう',25:'にじゅうご',30:'さんじゅう',40:'よんじゅう',50:'ごじゅう',60:'ろくじゅう',100:'ひゃく',125:'ひゃくにじゅうご',150:'ひゃくごじゅう',200:'にひゃく',250:'にひゃくごじゅう',300:'さんびゃく',400:'よんひゃく',450:'よんひゃくごじゅう',600:'ろっぴゃく',1000:'せん',1300:'せんさんびゃく',2300:'にせんさんびゃく',2000:'にせん',8000:'はっせん',22000:'にまんにせん',30000:'さんまん'}
function scaleFrame(caption,art){
 const voice=caption.replace(/1cm/g,'いっせんちめーとる').replace(/右の/g,'みぎの').replace(/左の/g,'ひだりの').replace(/数は/g,'かずは').replace(/数ずつ/g,'かずずつ').replace(/10こ/g,'じゅっこ').replace(/1こ/g,'いっこ').replace(/針/g,'はり').replace(/ふた組/g,'ふたくみ').replace(/\b0に/g,'ぜろに').replace(/\b0から/g,'ぜろから').replace(/間は/g,'あいだは').replace(/の 間/g,'の あいだ').replace(/左はし/g,'ひだりはし').replace(/4つ/g,'よっつ').replace(/ひと目盛り/g,'ひとめもり').replace(/1目盛り/g,'ひとめもり')
  .replace(/(\d+)kg/g,(_,v)=>scaleWords[v]+'きろぐらむ').replace(/(\d+)g/g,(_,v)=>scaleWords[v]+'ぐらむ')
  .replace(/(\d+)cm/g,(_,v)=>scaleWords[v]+'せんちめーとる').replace(/\d{2,}/g,v=>String(scaleWords[v]))
 return frame(caption,art,voice)
}
// The same four spaces can start at a different number, or represent a larger step.
function tickGaps([a,b],boxes){
 const x=62,w=69,step=(b-a)/4
 const track=line(x,100,x+4*w,100)+many(5,j=>line(x+j*w,83,x+j*w,114,ink,4))+
  word(x,167,a,23)+word(x+4*w,167,b,23)
 const cover=n=>many(n,i=>at('gap'+i,x+i*w,49,box(1,0,w-2,40,i%2?lengthPaper:lengthGreen,ink,2)+word(w/2,29,step,step>99?21:25)))
 const hops=n=>many(n,i=>{
  const left=x+i*w
  return '<path data-trace="hop'+i+'" pathLength="1" d="M'+left+' 82 q34.5 -71 69 0" fill="none" stroke="'+sea+'" stroke-width="5"/>'+word(left+w/2,35,i+1,24)
 })
 const span=spanMark(x,x+4*w,62)+word(200,40,b-a,28,callout)
 const difference=word(200,201,b+' − '+a+' ＝ '+(b-a),25)
 const start=scaleFrame(a+'から '+b+'まで。',track)
 if(boxes)return [start,
  scaleFrame('ふえた 数は '+(b-a)+'。',track+span+difference),
  scaleFrame('同じ 数ずつ、4つに 分けるよ。',track+many(4,i=>box(x+i*w+1,49,w-2,40,'#e9f4f4',ink,2))+word(200,201,(b-a)+' ÷ 4',27)),
  scaleFrame('どの 間も '+step+'ずつ。',track+cover(4)+word(200,201,(b-a)+' ÷ 4 ＝ '+step,27))]
 const frames=[start]
 for(let k=1;k<=4;k++)frames.push(scaleFrame(['線と 線の 間が ひとつ。','つぎの 間で 2つ。','みっつ。','間は 4つ。'][k-1],track+hops(k)+pointLower(x+(k-.5)*w,114)))
 frames.push(scaleFrame('ふえた 数は '+(b-a)+'。',track+hops(4)+difference),
  scaleFrame('ひと目盛りは '+step+'だね。',track+cover(4)+word(200,201,(b-a)+' ÷ 4 ＝ '+step,27)+spanMark(x,x+w,33)))
 return frames
}
// A translation changes both readings by the same amount. Never stretch the strip.
function offsetBand([a,b,u],slide){
 const x=40,w=40,n=b-a,len=n*u
 const scale=at('ruler',x,97,box(-21,0,362,70,'#fff3ce',ink,4)+many(9,i=>line(i*w,0,i*w,25)+word(i*w,54,i*u,22)))+word(364,78,'cm',20)
 const band=j=>at('tape',x+j*w,60,box(0,0,n*w,28,lengthGreen,ink,1)+(slide?endGuide(0,-6,38)+endGuide(n*w,-6,38):''))
 const ends=j=>endGuide(x+j*w,47,119)+endGuide(x+(j+n)*w,47,119)
 const fixed=scale+band(a)
 const answer=word(200,209,b*u+' − '+a*u+' ＝ '+len+'cm',28,navy)
 const start=scaleFrame('左はしは '+a*u+'cmの ところ。',fixed+point(x+a*w,49))
 if(slide)return [start,
  scaleFrame('長さは 同じまま。',fixed+box(x,60,n*w,28,'none',navy,1,'stroke-dasharray="5 4"')),
  scaleFrame('左はしを 0に 合わせるよ。',scale+band(0)+point(x,40)),
  scaleFrame('0から 読むと '+len+'cm。',scale+band(0)+point(x+n*w,40)+answer)]
 const frames=[start]
 for(let j=1;j<=n;j++){
  const parts=many(j,k=>box(x+(a+k)*w,60,w,28,lengthPaper,ink,0))
  frames.push(scaleFrame((j===1?'ひと目盛りで ':j===n?'ここまでで ':'')+j*u+'cm。',fixed+parts+ends(a)+point(x+(a+j)*w,40)+word(200,207,j*u+'cm',28)))
 }
 frames.push(scaleFrame('右の '+b*u+'から 左の '+a*u+'を ひくよ。',fixed+ends(a)+spanMark(x+a*w,x+b*w,34)+answer))
 return frames
}

// Same 240-degree dial and major tick spacing as weight/4. Only the
// highlighted reading advances. The needle never leaves its actual value.
function readScale([step,mark],straight){
 const base=4*Math.floor(mark/4),n=mark-base,lo=base*step,hi=lo+4*step,total=step*mark
 const xy=(i,r)=>[200+r*Math.cos((150+20*i)*Math.PI/180),131+r*Math.sin((150+20*i)*Math.PI/180)]
 const arc=i=>'<path data-trace="arc'+i+'" pathLength="1" d="M'+xy(i,94).join(' ')+' A94 94 0 0 1 '+xy(i+1,94).join(' ')+'" stroke="'+lengthPaper+'" fill="none" stroke-width="15"/>'
 const dialLabel=i=>i===0?[46,174]:i===12?[354,174]:[i===4?105:295,42]
 const face=many(13,i=>line(...xy(i,i%4?86:79),...xy(i,103),ink,i%4?3:5)+(i%4?'':word(...dialLabel(i),i*step,23)))
 const pointer=at('pointer',200,131,'<g transform="rotate('+(150+20*mark)+')"><path d="M0 -4 H63 V-9 L80 0 L63 9 V4 H0 Z" fill="'+callout+'"/></g><circle r="7" fill="'+ink+'"/>')
 const dial=(k,focus=false)=>many(k,j=>arc(base+j))+face+pointer+word(200,163,'g',23)+
   (focus?'<circle cx="'+dialLabel(base)[0]+'" cy="'+(dialLabel(base)[1]-8)+'" r="31" fill="none" stroke="'+sea+'" stroke-width="3"/>':'')
 const start=scaleFrame('針の 手前の 数は '+lo+'g。',dial(0,true))
 const strip=k=>line(52,111,348,111)+many(5,j=>line(52+74*j,94,52+74*j,129,ink,4))+
  word(52,156,lo,24)+word(348,156,hi,24)+point(52+74*n,85)+
  many(k,j=>box(54+74*j,98,70,25,lengthPaper,ink,1))+
  word(200,35,lo+'g 〜 '+hi+'g',24)
 const visual=k=>straight?strip(k):dial(k)
 const sub=t=>word(200,215,t,24,navy)
 const frames=[start,
  scaleFrame(lo+'gから '+hi+'gまで、間は 4つ。',straight?strip(4):dial(4)+sub((hi-lo)+'gぶん')),
  scaleFrame('ひと目盛りは '+step+'g。',visual(1)+sub((hi-lo)+' ÷ 4 ＝ '+step+'g'))]
 for(let k=1;k<=n;k++){
  const value=lo+k*step
  frames.push(scaleFrame((k===1?lo+'gから ':'')+(k===n?'針までで ':'ひとつ 進んで ')+value+'g。',visual(k)+sub(lo+' ＋ '+k*step+' ＝ '+value+'g')))
 }
 return frames
}

// Every small brass weight is always 100 g, even after forming a kilogram.
function kiloGroups(g,strip){
 const kg=Math.floor(g/1000),rest=g%1000,n=g/100
 const mixed=kg+'kg'+(rest?' '+rest+'g':'')
 const conclusion=art=>scaleFrame(g+'gは '+mixed+'。',art)
 const result=word(200,210,g+'g ＝ '+mixed,26,navy)
 if(strip){
  const x=39,w=14
  const bar=k=>line(x,130,x+23*w,130)+many(24,j=>line(x+j*w,130,x+j*w,j%10?141:151,ink,j%10?2:4))+
   many(3,i=>word(x+140*i,175,i*1000,22))+word(367,175,'g',21)+
   many(n,i=>box(x+w*i,91,w,38,i<10*k?lengthGreen:lengthPaper,ink,0))+
   many(k,i=>spanMark(x+140*i+2,x+140*(i+1)-2,78)+word(x+140*i+70,57,'1kg',24,sea))
  return [scaleFrame('ひと目盛りは 100g。',bar(0)+point(x+w,79)),
   scaleFrame('1000gまでで 1kg。',bar(1)),
   ...(kg===2?[scaleFrame('もう 1000gで 2kg。',bar(2))]:[]),
   conclusion(bar(kg)+(rest?word(x+140*kg+24,61,rest+'g',21,callout):'')+result)]
 }
 const blocks=k=>many(n,i=>{
  const b=Math.floor(i/10),j=i%10,packed=b<k
  return at('mass'+i,31+133*b+(j%5)*22,65+Math.floor(j/5)*37+(packed?19:0),
   box(5,0,10,9,packed?lengthGreen:lengthPaper,ink,3)+box(1,8,18,21,packed?lengthGreen:lengthPaper,ink,3))
 })
 const trays=k=>many(k,i=>box(26+i*133,77,120,82,'#e4f6f3',sea,5)+word(86+i*133,60,'1kg',26,sea))
 const start=scaleFrame('おもりは 1こ 100g。',blocks(0)+point(41,51)+word(200,197,'ぜんぶで '+g+'g',26))
 const ten=scaleFrame('10こで 1000g。',box(26,58,120,82,'#fff3ce',callout,5)+blocks(0)+word(86,42,'1000g',23)+word(200,197,'100g × 10',25))
 return [start,ten,scaleFrame('この 10こで 1kgだよ。',trays(1)+blocks(1)),
  ...(kg===2?[scaleFrame('10こが ふた組で 2kg。',trays(2)+blocks(2))]:[]),
  conclusion(trays(kg)+blocks(kg)+(rest?word(64+kg*133,52,rest+'g',23,callout):'')+result)]
}
