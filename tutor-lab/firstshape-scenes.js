// The same pieces and the same faces survive each move. No learner input here.
const reel47=(lines,draw)=>lines.map((t,k)=>frame(t,draw(k),t
 .replaceAll('はこの','ハコノ').replaceAll('直角三角形','ちょっかくさんかくけい').replaceAll('長方形','ちょうほうけい').replaceAll('正方形','せいほうけい')
 .replaceAll('三角形','さんかくけい').replaceAll('四角形','しかくけい').replaceAll('直角','ちょっかく')
 .replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('3本','さんぼん').replaceAll('4本','よんほん')
 .replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ').replaceAll('3つ','みっつ').replaceAll('4つ','よっつ')
 .replaceAll('1まい','いちまい').replaceAll('2まい','にまい').replaceAll('3まい','さんまい')
 .replaceAll('4まい','よんまい').replaceAll('5まい','ごまい').replaceAll('6まい','ろくまい')
 .replaceAll('1かい','いっかい').replaceAll('2かい','にかい').replaceAll('3かい','さんかい')
 .replaceAll('1こ','いっこ').replaceAll('2こ','にこ').replaceAll('3こ','さんこ')
 .replaceAll('4こ','よんこ').replaceAll('6こ','ろっこ').replaceAll('1ばん','いちばん')
 .replaceAll('長さ','ながさ').replaceAll('同じ','おなじ').replaceAll('向き','むき').replaceAll('形','かたち')))
const shade47='#d7e6ff'
function patchworkStory([n,r],alt){
 if(alt){
  const col=[2,3,3][r],row=[1,1,3][r],side=r===2?50:68,m=[1,1,4][r],x=157-col*side/2,y=108-row*side/2
  const end=[x+m%col*side,y+Math.floor(m/col)*side],part=(a,b,c)=>box(a,b,side,side,c,ink,0)
  return reel47(['しかくの いたを ならべます。','しろい ところが 1まいぶん あいています。',
   'きいろい いたも おなじ おおきさです。','あいた ところに ぴったり はいります。','へこみも すきまも ありません。'],k=>
    many(col*row,i=>i===m?'':part(x+i%col*side,y+Math.floor(i/col)*side,aqua45))+
    (k>=1?box(...end,side,side,'none',orange45,0,dash23):'')+
    (k>=2?at('patch47',...(k===2?[305,74]:end),part(0,0,gold45)):'')+
    (k===4?box(x,y,col*side,row*side,'none',sea,0,'style="stroke-width:5"'):'')+
    word(200,214,k>=3?col*row+'まい':k?'ここに 1まい':'しかくの いた',22,sea))
 }
 const s=84,x=22,y=68,c=x+(n-.5)*s
 const tri=(flip,color)=>poly23((flip?[[42,-42],[42,42],[-42,-42]]:[[-42,-42],[-42,42],[42,42]]),color)
 const angle=[90,-90,180][r]
 return reel47(['さんかくの いたを あわせます。','あいた ところは、みぎうえです。',
  'きいろい いたを まわして、むきを あわせます。','ながい へんと ながい へんを あわせます。',
  'すきまが なくなりました。ぜんぶで '+2*n+'まいです。'],k=>
   many(n,i=>at('fixed47-'+i,x+42+s*i,y+42,tri(false,aqua45)+(i<n-1?tri(true,shade47):'')))+
   (k===1||k===2?box(c-42,y,s,s,'none',navy,0,dash23)+line(c-42,y,c+42,y+s,orange45,5):'')+
   pose22('tile47',k>=3?c:334,110,k<2?angle:0,tri(true,gold45))+
   (k===3?line(c-42,y,c+42,y+s,orange45,5,trace23('join47')):'')+
   word(200,208,['さんかく','みぎうえ','むきを あわせる','へんを あわせる',2*n+'まい'][k],23,sea))
}
function loopsideStory([i],alt){
 const pts=[[[100,170],[194,36],[300,170]],[[100,40],[300,40],[194,174]],[[92,155],[131,41],[310,59],[269,166]]][i]
 const n=pts.length,title=n===3?'三角形':'四角形',first=pts[0],end=pts[n-1]
 const labels=[[[121,91],[272,92],[200,153]],[[200,68],[272,121],[117,121]],[[82,91],[218,30],[317,125],[180,143]]][i]
 const edge=j=>line(...pts[j],...pts[(j+1)%n],sea,6,trace23('walk47-'+j))
 const closed='まっすぐな へんが '+n+'本。'+title+'です。'
 return reel47(alt?['はしが はなれて います。','すきまが あると、まだ かこめません。',
  'さいごの へんを のばします。','はじめの てんに もどりました。',closed]:
  ['まっすぐな せんで かこまれた 形です。','しるしから、つぎの かどまでが 1本です。',
   'かどで まがって、2本めです。',n===3?'3本めで はじめの てんに もどります。':'3本め。あと 1本で もどります。',closed],k=>{
   const stop=end.map((v,j)=>v+.56*(first[j]-v))
   if(alt&&k<3)return many(n-1,j=>line(...pts[j],...pts[j+1],ink,5))+
    line(...end,...stop,ink,5)+dot22(...first,8,orange45)+dot22(...stop,7,orange45)+
    (k===1?line(...stop,...first,orange45,3,dash23):k===2?line(...stop,...first,orange45,6,trace23('close47')):'')+
    word(200,213,k<2?'すきま':'つながった',23,orange45)
   const m=alt?(k===3?0:n):Math.min(k,n)
   return poly23(pts,k>=4||alt?aqua45:'white',ink,3)+many(m,j=>edge(j)+word(...labels[j],j+1,21,sea))+
    dot22(...first,8,orange45)+(m&&m<n?dot22(...pts[m],6,navy):'')+
    word(200,213,k===4?n+'本　'+title:alt?'ぐるりと かこむ':m?m+'本':'ここから',22,sea)
 })
}
function papercornerStory([i],alt){
 const miss=i===3,tri=i===0||miss,square=i===2,angle=square?-18:0,w=square?116:174,h=116
 const pts=[[0,0],[w,0],...(tri?[]:[[w,-h]]),[miss?62:0,-h]]
 const title=miss?'直角なし':tri?'直角三角形':square?'正方形':'長方形'
 const x=square?154:85,y=square?178:163
 const count=miss?0:tri?1:4
 const mark=(j)=>group23(...pts[j],-90*j,line(0,-15,15,-15,orange45,4)+line(15,-15,15,0,orange45,4))
 const card=box(0,-54,54,54,'#ffe698',orange45,0,'fill-opacity=".78"')+
    line(0,0,54,0,sea,5)+line(0,0,0,-54,navy,5,dash23)+dot22(0,0,5,orange45)
 const last=miss?'この 三角形に 直角は ありません。':tri?'直角が 1つの 直角三角形です。':square?'へんの 長さも みんな 同じ。正方形です。':'たてと よこの 長さが ちがう 長方形です。'
 return reel47(alt?['まわりの へんを しらべます。','へんは '+pts.length+'本です。',miss?'左の かどは 直角より せまいです。':'直角は '+count+'つ あります。',
  miss?'ほかの かども 直角より せまいです。':tri?'3本の へんの うち、2本が 直角に まじわります。':square?'4本とも 同じ 長さです。':'長い へんが 2本、みじかい へんが 2本です。',last]:
  ['かみの かどは 直角です。','かどを ぴったり かさねます。','ふとい せんを あわせます。',
  miss?'てんせんは はなれます。ここは 直角では ありません。':'てんせんも かさなります。ここは 直角です。',last],k=>{
   const accents=alt&&k>0?many(pts.length,j=>{
    const a=pts[j],b=pts[(j+1)%pts.length]
    return line(...a,...b,k>=3&&!tri&&!square&&j%2?navy:sea,6,trace23('rim47-'+j))
   }):''
   const ticks=!tri&&k>=3&&!tri?many(4,j=>{
    const a=pts[j],b=pts[(j+1)%4]
    return group23((a[0]+b[0])/2,(a[1]+b[1])/2,90*j,!square&&j%2?line(-4,-8,-4,8)+line(4,-8,4,8):line(0,-8,0,8))
   }):''
   return group23(x,y,angle,poly23(pts,shade47,ink,3)+accents+ticks+
    (alt&&k>=2||k===4?many(count,mark):'')+
    (!alt&&k<4?dot22(0,0,6,orange45):''))+
    (!alt&&k<4?pose22('paper47',k?x:310,k?y:137,k===0?0:k===1?angle+22:angle,card):'')+
    (miss&&(alt?k>=2:k>=3)?group23(x,y,angle,line(0,0,0,-77,navy,4,dash23)+line(0,-66,34,-66,orange45,4)+dot22(34,-66,4,orange45)):'')+
    (alt&&miss&&k>=3?group23(x,y,0,line(w,0,w,-56,navy,4,dash23)+line(62,-h,117,-h+29.4,navy,4,dash23)):'')+
    (!alt&&k===3&&!miss?group23(x,y,angle,line(0,-54,0,-95,navy,5,dash23)):'')+
    word(200,215,k===4?title:alt?(k<2?pts.length+'本':miss?'すきま':'直角 '+count+'つ'):['かみの かど','かどを あわせる','ふとい せん',miss?'すきま':'てんせんも ぴったり'][k],22,sea)
 })
}

// Project each physical face from three corners, keeping the same face ID
// when the box turns. Visibility follows the normal, not the drawing order.
const poses47=[[-30,24],[-30,24],[-120,24],[-210,24],[-210,-24]]
function surface47([w,h,d],yaw,pitch,j){
 const a=yaw*Math.PI/180,b=pitch*Math.PI/180
 const c=Math.cos(a),s=Math.sin(a),u=Math.cos(b),v=Math.sin(b)
 const X=[c,-s*v,-s*u],Y=[0,u,-v],Z=[s,c*v,c*u]
 const [normal,sign,len,A,B]=[[Z,1,d,X,Y],[X,1,w,Z,Y],[Y,-1,h,X,Z],[Z,-1,d,X,Y],[X,-1,w,Z,Y],[Y,1,h,X,Z]][j]
 const matrix=[A[0],A[1],B[0],B[1],normal[0]*len*sign/2,normal[1]*len*sign/2]
 return {matrix,show:normal[2]*sign>1e-7}
}
const faceSizes47=([w,h,d])=>[[w,h],[d,h],[w,d]]
const spot47=fresh=>fresh?dot22(0,0,13,orange45)+dot22(0,0,9,'white')+dot22(0,0,5,ink):dot22(0,0,8,ink)
function boxView47(dims,yaw,pitch,num){
 return many(6,j=>{
  const [w,h]=faceSizes47(dims)[j%3],{matrix,show}=surface47(dims,yaw,pitch,j)
  const fill=j<num?[aqua45,gold45,shade47][j%3]:'#f9fcff'
  return '<g data-face47="'+j+'" transform="matrix('+matrix.join(' ')+')" opacity="'+(show?1:0)+'">'+
   box(-w/2,-h/2,w,h,fill,ink,0)+(j<num?spot47(num>3&&j===num-1):'')+'</g>'
 })
}
function rollBox47(root,list,dims,part){
 if(part<2)return
 const token=root.querySelector('[data-piece="token47-'+(part+1)+'"]')
 if(token)list.push(token.animate([{opacity:0},{opacity:1}],{duration:240,delay:860,fill:'backwards'}))
 const [a,b]=poses47[part-1],[u,v]=poses47[part]
 for(const face of root.querySelectorAll('[data-face47]')){
  const frames=Array.from({length:41},(_,i)=>{
   const {matrix,show}=surface47(dims,a+(u-a)*i/40,b+(v-b)*i/40,+face.dataset.face47)
   return {transform:'matrix('+matrix.join(',')+')',opacity:show?1:0}
  })
  list.push(face.animate(frames,{duration:1150,easing:'ease-in-out'}))
 }
}
function turnboxStory(dims,alt){
 const counts=[0,3,4,5,6]
 if(alt)return reel47(['むかいあう めんを ならべます。','まえと うしろの 2まいです。',
  'みぎと ひだりで、あと 2まい。','うえと そこにも 2まい あります。','2まいずつ 3くみ。ぜんぶで 6まいです。'],k=>{
   if(!k)return group23(200,106,0,boxView47(dims,...poses47[0],3))
   return many(Math.min(3,k),j=>{
    const [w,h]=faceSizes47(dims)[j].map(n=>n*.58)
    return word(70+j*130,29,['まえ・うしろ','みぎ・ひだり','うえ・そこ'][j],18)+
     many(2,i=>at('pair47-'+j+'-'+i,70+j*130,76+78*i,box(-w/2,-h/2,w,h,[aqua45,gold45,shade47][j],ink,0)+dot22(0,0,5,ink)))
   })+word(200,218,k===4?'2 ＋ 2 ＋ 2 ＝ 6':k*2+'まい',22,sea)
 })
 return reel47(['はこの たいらな ところが めんです。','いま 見える 3まいに しるしを つけます。',
  'まわすと、うしろの めんが 見えます。','もう 1かい まわして、ひだりも 見ます。','そこも わすれずに。ぜんぶで 6まいです。'],k=>
  group23(135,108,0,boxView47(dims,...poses47[k],counts[k]))+
  (k?many(6,j=>at('token47-'+j,272+(j%3)*39,78+Math.floor(j/3)*40,box(-16,-16,32,32,j<counts[k]?[aqua45,gold45,shade47][j%3]:'white',j<counts[k]?ink:'#8a9ea5',3)+
   (j<counts[k]?spot47(k>=2&&j===counts[k]-1):'')))+word(311,166,counts[k]+'まい',23,sea):'')+
  word(200,218,['たいらな ところ','まえ・みぎ・うえ','うしろ','ひだり','そこ'][k],21,sea))
}
