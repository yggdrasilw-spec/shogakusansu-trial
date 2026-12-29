// Each scene uses one coordinate model for its moving parts and labels.
const warm43='#ad480c',milk43='#fff6dc',cool43='#c8ede9'
const edge43=(a,b,c=ink,w=3,id='')=>line(...a,...b,c,w,id?'pathLength="1" data-trace="'+id+'"':'')
const poly43=(pts,col=cool43)=>'<path d="M'+pts.join(' L')+'Z" fill="'+col+'" stroke="'+ink+'" stroke-width="3" stroke-linejoin="round"/>'
const dot43=([x,y],c=sea,r=6)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="white" stroke-width="1.5"/>'
const mid43=(a,b)=>a.map((x,i)=>(x+b[i])/2)
function say43(t,a){
 const spoken=t.replace(/([A-CRQP])/g,c=>({A:'エー',B:'ビー',C:'シー',P:'ピー',Q:'キュー',R:'アール'})[c])
 .replaceAll('360°','さんびゃくろくじゅうど').replaceAll('180°','ひゃくはちじゅうど').replaceAll('1周','いっしゅう').replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ').replaceAll('3つ','みっつ').replaceAll('4つ','よっつ').replaceAll('5つ','いつつ').replaceAll('6つ','むっつ').replaceAll('角を','かくを').replaceAll('角の','かくの').replaceAll('角が','かくが').replaceAll('辺','へん').replaceAll('まん中','まんなか')
 return frame(t,a,spoken)
}
function crossmidStory([w,h,rect=false],alt){
 const sq=w===h,shape=rect?'横長の 長方形':sq?'正方形':'ひし形'
 const ps=rect?[[-w,-h],[w,-h],[w,h],[-w,h]]:[[-w,0],[0,-h],[w,0],[0,h]]
 const o=[0,0],lines=[sea,warm43]
 return Array.from({length:5},(_,k)=>{
  let g=poly43(ps,'#f5faf9')
  for(let j=0;j<2;j++)if(k>=1+j||alt&&k>=1){
   const a=ps[j],b=ps[j+2],c=lines[j]
   g+=edge43(a,b,c,4,'diag'+j)
   if(!alt&&k>=j+2)for(const p of [a,b]){
    const [x,y]=mid43(o,p),len=Math.hypot(...p)
    for(let i=0;i<=j;i++){
     const t=(i-j/2)*6,u=x+t*p[0]/len,v=y+t*p[1]/len,dx=p[1]*8/len,dy=-p[0]*8/len
     g+=line(u-dx,v-dy,u+dx,v+dy,c,3)
    }
   }
  }
  if(alt&&k>=2){
   // One ray lies on the first diagonal. The other ray is a perpendicular, never snapped to the second.
   const deg=Math.atan2(ps[2][1],ps[2][0])*180/Math.PI
   g+=at('square43',k===2?-158:0,k===2?30:0,'<g transform="rotate('+deg+')"><path d="M0 0H43V-43H0Z" fill="#ffce46" fill-opacity=".35" stroke="#542684" stroke-width="3"/><path d="M0 -13H13V0" fill="none" stroke="#542684" stroke-width="3"/></g>')
  }
  for(const p of ps)g+=dot43(p,ink,5)
  if(k>=2||k&&alt)g+=dot43(o,ink,4)
  const heading=alt?[shape,'向かいの 点を 結ぶ','直角の かど','交わる 点に あてる',rect?'かどが ずれる':'ぴったり'][k]:[shape,'1本目','1本目の まん中','2本目の まん中','両方の まん中'][k]
  const bottom=alt?['','','',rect?'もう 1本と ずれる':'2本に 合う',rect?'直角では ない':'直角'][k]:['','', '同じ 印は 同じ 長さ','印を くらべる','それぞれ 半分ずつ'][k]
  const text=alt?['この '+shape+'に 線を 引くよ。','対角線を 2本 引くよ。','直角の かどを 使うよ。','片方の 線に かどを 合わせるよ。',rect?'もう 1本から ずれたね。直角では ないよ。':'もう 1本にも 合うね。直角だよ。'][k]:
   [shape+'の 向かいの 点を 見よう。','向かいの 点を つなぐと 対角線だよ。','交わる 点から 両はしまでが 同じ 長さ。','もう 1本も、両はしまでの 長さは 同じ。','2本とも、自分の まん中で 交わるよ。'][k]
  return say43(text,word(200,25,heading,22)+at('gem43',200,112,g)+word(200,214,bottom,22,sea))
 })
}
function wholeturnStory([d],alt){
 const pts=[[-85+d/2,-55],[85+d/2,-55],[85-d/2,55],[-85-d/2,55]]
 const colors=['#efae43','#60bbc5','#b4a2e8','#8abf61']
 return Array.from({length:5},(_,k)=>{
  const n=k<2?0:k===2?2:4
  let g=''
  if(alt){
   g+=poly43(pts,'#f6f9ff')
   // Moving each sector to the centre without changing orientation closes exactly for a parallelogram.
   pts.forEach(([x,y],i)=>{
    const ray=p=>{const u=p[0]-x,v=p[1]-y;return [u,v].map(t=>t*35/Math.hypot(u,v))}
    const a=ray(pts[(i+1)%4]),b=ray(pts[(i+3)%4])
    g+=at('sector43-'+i,...(i<n?[0,0]:[x,y]),'<path d="M0 0L'+a+' A35 35 0 0 1 '+b+'Z" stroke="'+ink+'" stroke-width="2" fill="'+colors[i]+'"/>')
   })
  }else{
   const [a,b,c,e]=pts
   // Centre each caption on a horizontal slice of its own triangle.
   const labelX=34+0.30*d
   g+=at('part43a',k===2?26:0,k===2?-9:0,poly43([a,b,c],k?cool43:milk43)+(k>=2?word(labelX,-24,'180°',19):''))
   g+=at('part43b',k===2?-26:0,k===2?9:0,poly43([a,c,e],milk43)+(k>=2?word(-labelX,37,'180°',19):''))
   if(k!==2)g+=k?edge43(a,c,warm43,4,'split'):poly43(pts,milk43)

  }
  const cap=alt?['色の ついた 角を 集めるよ。','角の 開きは 変えないよ。','上の 2つを ずらすと 半周。','下の 2つも 合わせると 1周。','すきまなく 1周。合わせて 360°だね。'][k]:
  ['四角形の 角を 全部 合わせるよ。','向かいの 頂点を 1本の 線で 結ぶよ。','三角形が 2つ。それぞれ 180°だよ。','切った 角も もどすと、もとの 角だね。','合わせて 360°。残りは ここから わかる 角を ひくよ。'][k]
  return say43(cap,word(200,24,alt?['四つの 角','向きは そのまま','半周','ひと回り','角の 和'][k]:['四角形','対角線で 分ける','三角形 ふたつ','もとに もどす','角の 和'][k],22)+at('whole43',200,111,g)+word(200,214,k===4?(alt?'1周 ＝ 360°':'180° ＋ 180° ＝ 360°'):'',23,sea))
 })
}
function walkrimStory([n,deg],alt){
 const ps=Array.from({length:n},(_,i)=>{
  const a=2*Math.PI*i/n+(deg-90)*Math.PI/180
  return [200+98*Math.cos(a),115+61*Math.sin(a)]
 })
 return Array.from({length:5},(_,k)=>{
  const count=alt?[0,1,n-3,n-3,n-3][k]:[0,1,n-1,n,n][k]
  let g=poly43(ps,'#f9f6e9')
  if(alt&&k>=3)for(let i=1;i<=n-2;i++)g+=poly43([ps[0],ps[i],ps[i+1]],i%2?cool43:milk43)
  if(alt&&k===0)for(const p of [ps[1],ps[n-1]])g+=edge43(ps[0],p,sea,5)
  for(let i=0;i<count;i++){
   const a=alt?ps[0]:ps[i],b=alt?ps[i+2]:ps[(i+1)%n]
   g+='<path data-run43="'+i+'" pathLength="1" d="M'+a+'L'+b+'" stroke="'+(alt?warm43:sea)+'" stroke-width="5"/>'
  }
  if(alt&&k>=3)for(let i=1;i<=n-2;i++){
   const mid=j=>(ps[0][j]+ps[i][j]+ps[i+1][j])/3
   g+=word(mid(0),mid(1)+6,i,19)
  }
  ps.forEach((p,i)=>{if(!i)g+=dot43(p,ink,12);g+=dot43(p,!i?sun:alt||i<=count?sea:ink,i?6:7)})
  const title=alt?['となりは 辺','となりを とばす','対角線 '+count+'本','できた 三角形','外だけ 数える'][k]:['出発の しるし','辺 1本','あと 1本','ひと回り','同じ 点は 1回'][k]
  const text=alt?['丸い 印から、となりへ 行く 線は 辺。','となりを とばして、対角線を 引くよ。',n===4?'引けるのは この 1本だよ。':'同じ 印から、ほかの 頂点にも 引くよ。','三角形が '+(n-2)+'つに 分かれたね。','中の 線は 外の 辺に 入れないよ。'][k]:
    ['この 印から ふちを たどるよ。','となりの 点までで、辺が 1本。','あと 1本で 出発の 印に もどるよ。','もどる 辺も 数えて、これで 1周。','出発の 点は もう 数えたね。頂点も '+n+'つ。'][k]
  return {...say43(text,word(200,25,title,22)+g+word(200,214,k===4?'辺 '+n+'本　頂点 '+n+'つ':!alt&&k?'辺 '+count+'本':'',22,sea)),rim43:k===2?1:k===3&&!alt?n-1:k===1?0:count}
 })
}
function pairedoffStory([deg,i,names],alt){
 const tri=[[-52,-38],[52,-20],[-20,44]],j=(i+1)%3,a=deg*Math.PI/180
 const dst=tri.map(([x,y])=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)])
 const src='ABC',pair=src[i]+src[j],target=names[i]+names[j]
 return Array.from({length:5},(_,k)=>{
  const overlay=!alt&&k>=3
  const sign=(pts,letters,right)=>{
   let g=poly43(pts,right?milk43:cool43)
   if((!right||k>=3)&&k!==0)g+=edge43(pts[i],pts[j],warm43,7,'bold43'+right)
   pts.forEach((p,u)=>{
    const marked=(!right||alt||overlay)&&(k>=1&&u===i||k>=2&&u===j)
    g+=dot43(p,marked?(u===i?warm43:navy):ink,marked?7:4)
    if(!overlay)g+=word(p[0]*1.32,p[1]*1.37+7,letters[u],21)
   })
   return g
  }
  let g=at('right43',291,111,sign(dst,names,true))
  if(!alt){
   const turn=k>=2?deg:0
   const body='<g data-rotate43="'+turn+'" transform="rotate('+turn+')">'+
    poly43(tri,'#c8ede9bb')+(k?edge43(tri[i],tri[j],warm43,7):'')+'</g>'
   g+=at('moving43',overlay?291:109,111,k<2?sign(tri,src,false):body)
   if(k===2)g+=at('turnlabels43',109,111,many(3,u=>word(dst[u][0]*1.32,dst[u][1]*1.37+7,src[u],21)))
   if(overlay)g+='<g data-end43>'+word(104,103,src[i]+' → '+names[i],24,warm43)+word(104,141,src[j]+' → '+names[j],24,navy)+'</g>'
  }else g+=at('left43',109,111,sign(tri,src,false))
  const heading=alt?['同じ 形と 大きさ',src[i]+' と '+names[i],src[j]+' と '+names[j],'両はしを 結ぶ','対応する 辺'][k]:['合同な 三角形','太い 辺 '+pair,deg?'向きを そろえる':'向きは 同じ','ぴったり 重なる','対応する 辺'][k]
  const text=alt?['重ねると 合う 点を 追うよ。',src[i]+'と '+names[i]+'が 重なるよ。','もう ひとつの はしは、'+src[j]+'と '+names[j]+'だよ。','この 2つの 点を 結ぶと、対応する 辺だよ。',pair+'に 対応するのは '+target+'だね。'][k]:
   ['同じ 形で、大きさも 同じだよ。','辺'+pair+'に しるしを つけるよ。',deg?'左の 三角形を 回して 向きを 合わせるよ。':'向きは そのままで いいね。','右に すべらせると、ぴったり 重なるね。','辺'+pair+'は 辺'+target+'と 重なるよ。'][k]
  return {...say43(text,word(200,25,heading,22)+g+word(200,213,k>=3?pair+' ↔ '+target:alt&&k===2?src[i]+' ↔ '+names[i]+'　'+src[j]+' ↔ '+names[j]:'',23,sea)),turn43:!alt&&k===2?deg:0,end43:!alt&&k===3}
 })
}
function animateShapes43(root,animations,f){
 if(f.end43)animations.push(root.querySelector('[data-end43]').animate([{opacity:0},{opacity:1}],{duration:160,delay:800,fill:'backwards'}))
 if(f.turn43){
  const p=root.querySelector('[data-rotate43]')
  const names=root.querySelector('[data-piece="turnlabels43"]')
  animations.push(names.animate([{opacity:0},{opacity:1}],{duration:90,delay:810,fill:'backwards'}))
  animations.push(p.animate([{transform:'rotate(0deg)'},{transform:'rotate('+f.turn43+'deg)'}],{duration:810,easing:'ease-in-out'}))
 }
 if(f.rim43!==undefined)for(const p of root.querySelectorAll('[data-run43]')){
  const i=Number(p.dataset.run43)
  if(i>=f.rim43)animations.push(p.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:310,delay:270*(i-f.rim43),fill:'backwards'}))
 }
}
