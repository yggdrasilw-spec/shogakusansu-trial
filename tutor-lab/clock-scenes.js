// Clock geometry extracted from sonohoka/tokei_gakushu.html (app-39).
// Use unwrapped angles: passing 12 or completing a turn never runs backwards.
function degToRad(d){return (d*Math.PI)/180;}
function clockDegToRad(cd){return degToRad(cd-90);}
function minuteToAngleDeg(m){return m*6;}
function hourMinuteToAngleDeg(h,m){return ((h%12)*30)+(m*0.5);}
const clockPoint=(angle,r)=>[r*Math.cos(clockDegToRad(angle)),r*Math.sin(clockDegToRad(angle))]
const clockFrame=(caption,art,spoken)=>({...moving(caption,art,spoken),clock:true})
const rotateHand=(from,to,art,role)=>'<g data-hand="'+role+'" data-from="'+from+'" data-to="'+to+'" style="transform-origin:0 0;transform:rotate('+to+'deg)">'+art+'</g>'
function animateClock(root,animations){
 const timing={duration:1250,fill:'backwards',easing:'linear'}
 for(const g of root.querySelectorAll('[data-hand]')){
  const {from,to}=g.dataset
  if(from!==to)animations.push(g.animate([from,to].map(a=>({transform:'rotate('+a+'deg)'})),timing))
 }
 for(const arc of root.querySelectorAll('[data-sweep]')){
  animations.push(arc.animate([{strokeDashoffset:'1'},{strokeDashoffset:'0'}],timing))
 }
}
function clockIcon(h,m,second=false){
 const cx=second||h!==2?35:59
 const ray=(a,r,c,w)=>{const [x,y]=clockPoint(a,r);return line(cx,38,cx+x,38+y,c,w)}
 return '<circle cx="'+cx+'" cy="38" r="29" fill="white" stroke="'+ink+'" stroke-width="3"/>'+
  many(12,i=>{const [x,y]=clockPoint(i*30,25);return '<circle cx="'+(cx+x)+'" cy="'+(38+y)+'" r="1.8" fill="'+ink+'"/>'})+
  ray(m*6,21,callout,4)+(second?'':ray(hourMinuteToAngleDeg(h,m),14,navy,7))
}
function sweep(a,b,col,animate=false,r=105){
 if(a===b)return ''
 const xy=t=>clockPoint(t*6,r).join(' ')
 const segment=t=>' A'+r+' '+r+' 0 0 1 '+xy(t)
 const d='M'+xy(a)+segment((a+b)/2)+segment(b)
 return '<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="7" pathLength="1" '+(animate?'data-sweep="" stroke-dasharray="1 1"':'')+'/>'
}
// Seconds use a stopwatch face labelled in seconds, never an hour dial.
function face(h,start,end,{only='',arcs='',cx=112,cy=114,scale=1,focus=''}={}){
 const sec=only==='seconds',simple=only==='short'||only==='long'
 let s='<circle r="98" fill="white" stroke="'+ink+'" stroke-width="2"/>'
 s+=many(60,i=>{
  if(simple&&i%5)return ''
  return line(...clockPoint(i*6,i%5?94:88),...clockPoint(i*6,97),ink,i%5?1.4:3)
 })
 s+=many(12,i=>{
  if(sec&&i%2)return ''
  const [x,y]=clockPoint(i*30,76)
  return word(x,y+7,sec?i*5:i||12,sec?21:22)
 })
 const hand=(hour,ago,now)=>{
  const color=hour?navy:callout
  const muted=focus&&(hour?focus==='long':focus==='short')
  const shape=hour?'<path d="M-6 0 V-31 H-11 L0 -46 L11 -31 H6 V0Z" fill="'+color+'"/>':
   line(0,0,0,-55,color,5)+box(-3,-58,6,6,color,color,1)
  return '<g opacity="'+(muted ? .32 : 1)+'">'+rotateHand(ago,now,shape,hour?'hour':sec?'second':'minute')+'</g>'
 }
 if(!sec&&only!=='long')s+=hand(true,hourMinuteToAngleDeg(h,start),hourMinuteToAngleDeg(h,end))
 if(only!=='short')s+=hand(false,minuteToAngleDeg(start),minuteToAngleDeg(end))
 return '<g transform="translate('+cx+' '+cy+') scale('+scale+')">'+s+'<circle r="6" fill="'+ink+'"/>'+arcs+'</g>'
}
function readHands([h,m],apart){
 const next=h+1,half=m===30,t=h+'じ'+(half?'はん':''),sayH=h===11?'じゅういちじ':'にじ'
 const single=(a,b,focus='')=>face(h,a,b,{focus,arcs:b?sweep(0,b,callout,a!==b):''})
 const split=(a,b,focus='')=>face(h,a,b,{only:'short',cx:100,cy:93,scale:.88,focus})+face(h,a,b,{only:'long',cx:300,cy:93,scale:.88,focus,arcs:b?sweep(0,b,callout,a!==b):''})
 const draw=apart?split:single
 const label=(one,two)=>apart?word(100,211,one,23,navy)+word(300,211,two,23,callout):word(309,88,one,24,navy)+word(309,148,two,24,callout)
 const out=[frame(half?h+'じから すすむよ。':'みじかい はりは 2。',draw(0,0,half?'':'short')+label(h+'じ',half?'ちょうど':''),
  half?sayH+'から すすむよ。':'みじかい はりは に。')]
 if(half){
  out.push(clockFrame('ながい はりが はんぶん まわるよ。',draw(0,m)+revealAt(1260,label('','6に きた')),'ながい はりが はんぶん まわるよ。'))
  out.push(frame('みじかい はりは '+h+'と '+next+'の あいだ。',draw(m,m,'short')+(apart?label(h+'と '+next+'の あいだ',''):word(309,94,h+'と '+next+'の',24,navy)+word(309,133,'あいだ',24,navy)),h===2?'みじかい はりは にと さんの あいだ。':'みじかい はりは じゅういちと じゅうにの あいだ。'))
 }else{
  out.push(moving('ながい はりが 12なら ちょうど。',draw(0,0,'long')+revealAt(320,label('','12に ある')),'ながい はりが じゅうになら ちょうど。'))
 }
 const end=apart?label(h+'じ',half?'はん':'ちょうど'):word(309,119,t,32)+word(309,161,half?'30ぷん':'ちょうど',23,callout)
 out.push(frame(half?'まだ '+next+'じの まえ。'+t+'だよ。':'2じ ちょうど。',draw(m,m)+end,
  half?'まだ '+(h===2?'さんじ':'じゅうにじ')+'の まえ。'+sayH+'はんだよ。':'にじ ちょうど。'))
 return out
}
// Fifteen-minute strips and ten-second rows show units which stay visible
// when the rotating hand comes back to the top. One unscaled unit per story.
function timeBundles(total,seconds,blocks){
 const count=Math.floor(total/60),extra=total%60,reverse=seconds&&count===2
 const small=seconds?'秒':'分',big=seconds?'分':'時間'
 const lap=seconds?'いっぷん':'いちじかん'
 const name=seconds?'秒針':'長い 針',spoken=seconds?'びょうしん':'ながい はり'
 const sayExtra=seconds?'はちびょう':'じゅうごふん'
 const sayTotal=seconds?(reverse?'ひゃくにじゅうはちびょう':'ろくじゅうはちびょう'):(count===2?'ひゃくさんじゅうごふん':'ななじゅうごふん')
 const grouped=count+big+(extra?extra+small:'')
 const groupAudio=(count===1?lap:seconds?'にふん':'にじかん')+(extra?sayExtra:'')
 const first=total===60
 const images=(t,from=t,summary=false)=>{
  const rounds=Math.floor(t/60),rem=t%60,live=from!==t
  let pic=''
  if(blocks&&seconds){
   // 10 dots per row, 6 rows per frame. A partial row stays outside.
   for(let j=0;j<count;j++){
    const x=count===2?12+192*j:103
    pic+=box(x,10,181,112,'white',ink,7)
    for(let i=0;i<60;i++){
     const fill=i+j*60<t
     const dot='<circle cx="'+(x+14+17*(i%10))+'" cy="'+(23+17*Math.floor(i/10))+'" r="6" fill="'+(fill?sea:'#e3edf0')+'"/>'
     pic+=fill&&i+j*60>=from?revealAt(i*18,dot):dot
    }
    if(j<rounds)pic+=afterMotion(live&&j*60>=from?1240:0,word(x+90,149,'60秒',23))
   }
   if(rem)pic+=many(rem,i=>afterMotion(live?i*140:0,'<circle cx="'+(132+i*19)+'" cy="169" r="6" fill="'+callout+'"/>'))
  }else if(blocks){
   for(let j=0;j<count;j++){
    const y=18+66*j
    pic+=many(4,i=>{
     const n=j*60+(i+1)*15,x=23+i*70
     return box(x,y,70,42,'white',ink,0)+(n>t?'':afterMotion(n>from?i*265:0,box(x,y,70,42,mint,ink,0)+word(x+35,y+29,15,23)))
    })
    if(j<rounds)pic+=afterMotion(j*60>=from?1100:0,word(349,y+29,'60分',23))
   }
   if(rem)pic+=afterMotion(live?250:0,box(23,18+66*(count-1)+45,70,37,lemon,ink,0)+word(58,18+66*(count-1)+71,15,23))
  }else{
   const a=from
   const arc=live?sweep(a,t,rem?callout:sea,true):rem?sweep(0,rem,callout):t?sweep(0,60,sea):''
   pic+=face(8,from,t,{only:seconds?'seconds':'',arcs:arc})
   pic+=word(308,32,seconds?'秒針':'長い 針',22)
   for(let i=0;i<rounds;i++)pic+=afterMotion(live&&i*60>=from?1250:0,box(246,54+i*40,124,34,mint,ink,7)+word(308,79+i*40,'60'+small,23))
   if(rem)pic+=afterMotion(live?1250:0,word(308,159,'＋ '+rem+small,23,callout))
  }
  if(summary)pic+=word(blocks?200:308,blocks?210:202,summary,blocks?26:23)
  return pic
 }
 const out=[]
 const intro=blocks?(seconds?'点 1こが 1秒。横に 10こで 10秒。':'ひと区切りが 15分。'):seconds?'秒針を 早送りで 見るよ。':'8時から 長い 針を 見るよ。'
 const sound=blocks?(seconds?'てん いっこが いちびょう。よこに じゅっこで じゅうびょう。':'ひとくぎりが じゅうごふん。'):seconds?'びょうしんを はやおくりで みるよ。':'はちじから ながい はりを みるよ。'
 out.push(frame(reverse?'2分8秒を 秒に 直すよ。':first?intro:total+small+'を 分けて みるよ。',images(0,0,reverse?'2分8秒':first?(blocks?seconds?'横に 10こ':'15分ずつ':'0'+small):total+small),
  reverse?'にふん はちびょうを びょうに なおすよ。':first?sound:sayTotal+'を わけて みるよ。'))
 const fill=blocks?(seconds?'10秒ずつ 6だんで 60秒。':'15分ずつ 4つで 60分。'):name+'が 1周で 60'+small+'。'
 const audio=blocks?(seconds?'じゅうびょうずつ ろくだんで ろくじゅうびょう。':'じゅうごふんずつ よっつで ろくじゅっぷん。'):spoken+'が いっしゅうで '+(seconds?'ろくじゅうびょう。':'ろくじゅっぷん。')
 out.push(clockFrame(first?fill:'60'+small+'で 1'+big+'。',images(60,0),first?audio:(seconds?'ろくじゅうびょう':'ろくじゅっぷん')+'で '+lap+'。'))
 if(count===2)out.push(clockFrame('もう 1'+big+'で 120'+small+'。',images(120,60),'もう '+lap+'で '+(seconds?'ひゃくにじゅうびょう。':'ひゃくにじゅっぷん。')))
 if(extra)out.push(clockFrame('あと '+extra+small+'。',images(total,total-extra),'あと '+sayExtra+'。'))
 const result=reverse?total+small:grouped
 const lineText=reverse?'120秒と 8秒で 128秒。':first?'60'+small+'は 1'+big+'。':total+small+'は '+grouped+'。'
 out.push(frame(lineText,images(total,total,result),reverse?'ひゃくにじゅうびょうと はちびょうで ひゃくにじゅうはちびょう。':(first?seconds?'ろくじゅうびょう':'ろくじゅっぷん':sayTotal)+'は '+groupAudio+'。'))
 return out
}
// Keep 10:00 fixed on both models, including the non-five-minute start.
function acrossHour([m,end],linear){
 const left=60-m,answer=left+end,first=m===50
 const atMinute={50:'ごじゅっぷん',45:'よんじゅうごふん',47:'よんじゅうななふん'}[m]
 const duration={10:'じゅっぷん',15:'じゅうごふん',13:'じゅうさんぷん'}[left]
 const sum={20:'にじゅっぷん',25:'にじゅうごふん',23:'にじゅうさんぷん'}[answer]
 const plus=left+' ＋ '+end+' ＝ '+answer
 const art=(stage,live=false)=>{
  const upper=stage>=1,lower=stage>=2
  if(!linear){
   const now=lower?60+end:upper?60:m,from=live?(lower?60:m):now
   const arcs=(upper?sweep(m,60,sea,live&&!lower):'')+(lower?sweep(60,60+end,callout,live):'')
   const since=word(310,36,'9時'+m+'分',24)
   const trace=word(310,103,'10時',24)
   return face(9,from,now,{arcs})+since+(upper?afterMotion(live&&!lower?1250:0,word(310,69,'↓ '+left+'分',24,sea)+trace):'')+
    (lower?afterMotion(live?1250:0,word(310,136,'↓ '+end+'分',24,callout)):'')+word(310,170,'10時10分',24)+
    (stage===1?afterMotion(1250,word(310,210,'60 − '+m+' ＝ '+left,21,sea)):'')+
    (stage===3?word(310,210,plus,21):'')
  }
  const a=20+9*(m-40),b=200,c=290
  let s=line(20,101,380,101)+many(41,i=>line(20+i*9,101,20+i*9,i%5?108:117,ink,2))
  s+=word(a,39,'9時'+m+'分',22)+line(a,51,a,98)+word(c,39,'10時10分',22)+line(c,51,c,98)
  s+=line(b,67,b,122,ink,4)+word(b,150,'10時',23)
  const block=(x,w,color,n,anim)=>'<path d="M'+x+' 87 h'+w+'" stroke="'+color+'" stroke-width="14" pathLength="1" '+(anim?'data-sweep="" stroke-dasharray="1 1"':'')+'/>'+afterMotion(anim?1250:0,word(x+w/2,72,n+'分',22,color))
  if(upper)s+=block(a,b-a,sea,left,live&&!lower)
  if(lower)s+=block(b,c-b,callout,end,live)
  return s+afterMotion(stage===1?1250:0,word(200,202,stage===3?plus+'分':stage===1?'60 − '+m+' ＝ '+left+'分':'1目もり 1分',24))
 }
 return [
  frame('9時'+m+'分から 10時10分まで。',art(0),'くじ '+atMinute+'から じゅうじ じゅっぷんまで。'),
  clockFrame(first?'60分から 50分を ひくと、あと 10分。':'10時まで '+left+'分。',art(1,true),first?'ろくじゅっぷんから ごじゅっぷんを ひくと、あと じゅっぷん。':'じゅうじまで '+duration+'。'),
  clockFrame(first?'10時から あと 10分。':'あとの 10分は 同じ。',art(2,true),first?'じゅうじから あと じゅっぷん。':'あとの じゅっぷんは おなじ。'),
  frame('合わせて '+answer+'分 たったよ。',art(3),'あわせて '+sum+' たったよ。')
 ]
}
