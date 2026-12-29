// Preserve the measured quantity and the two endpoint conventions independently.
function tell58(s,art){
 const speech=s.replaceAll('横から 見ると、ア','ヨコカラ ミルト、ア').replaceAll('1本','イッポン').replaceAll('2本','ニホン').replaceAll('3本','サンボン').replaceAll('4本','ヨンホン')
  .replaceAll('ふち','フチ').replaceAll('上から','ウエカラ').replaceAll('横から','ヨコカラ').replaceAll('球','キュウ')
  .replaceAll('円','エン').replaceAll('缶','カン').replaceAll('cm','センチメートル')
  .replaceAll('未満','ミマン').replaceAll('以上','イジョウ').replaceAll('入る','ハイル').replaceAll('入り','ハイリ')
  .replaceAll('本数','ホンスウ').replaceAll('長さ','ナガサ').replaceAll('倍','バイ')
  .replace(/\d+/g,n=>number51(+n))
 return {...frame(s,art,speech),reveal48:true}
}
const mark58=(x,y,closed)=>dot22(x,y,8,ink)+(closed?'':dot22(x,y,5,'white'))
function bounds58(lo,hi,n,y,scale){
 const start=34,left=start+lo*scale,right=start+hi*scale
 return word(64,y-21,n+'本',19)+line(start,y,371,y,ink,2)+word(start,y+26,'0',17)+
   line(left,y,right,y,sea,8,trace23('span58-'+n))+
   mark58(left,y,true)+mark58(right,y,false)+
   word(left,y+26,lo,20)+word(right,y+26,hi,20)
}
function ribbon58([l,h,n],end,y,joined){
 const w=312/h/n*(end?h:l)
 return many(joined?n:1,i=>step48(i,at('ribbon58-'+(+end)+'-'+i,36+i*w,y,
  (end?'<rect width="'+w+'" height="23" fill="white" stroke="'+ink+'" stroke-width="2" stroke-dasharray="5 3"/>':box(0,0,w,23,aqua45,ink,1))+
  word(w/2,18,end?h:l,17))))+mark58(36+w*(joined?n:1),y+12,!end)
}
function twoboundsStory(row,alt){
 const [l,h,n]=row,low=l*n,high=h*n
 const lines=[
  'テープは 1本 '+l+'cm以上、'+h+'cm未満です。',
  l+'cmは 入ります。'+h+'cmちょうどは 入りません。',
  (alt?'左の はしの '+l+'cmを ':'いちばん 短い '+l+'cmを ')+n+'倍すると、'+low+'cm。ここは 入ります。',
  '1本が '+h+'cmより 短いので、'+n+'本でも '+high+'cmには 届きません。',
  '同じ 長さの '+n+'本を つなぐと、'+low+'cm以上、'+high+'cm未満です。']
 return lines.map((s,k)=>{
  let art=word(200,23,k<2?'1本の 長さ（cm）':'同じ テープを '+n+'本（cm）',20)
  if(alt||k===4){
   const scale=310/high
   // Keep zero and the scale fixed. Separate the small labels on the first line.
   const firstY=65,x=34+l*scale,z=34+h*scale
   art+=word(52,48,'1本',16)+line(34,firstY,371,firstY,ink,2)+word(34,91,'0',17)+
    line(x,firstY,z,firstY,sea,8)+mark58(x,firstY,true)+mark58(z,firstY,false)+word(x,91,l,18)+word(z,91,h,18)
   if(k===2){
    const left=34+low*scale
    art+=word(64,126,n+'本',19)+line(34,147,371,147,ink,2)+word(34,173,'0',17)+
      line(34,147,left,147,navy,3,trace23('low58'))+mark58(left,147,true)+word(left,173,low,20)
   }else if(k>=3)art+=bounds58(low,high,n,147,scale)
   if(k>=2)art+=line(x,98,34+low*scale,136,navy,2,dash23)
   if(k>=3)art+=line(z,98,34+high*scale,136,navy,2,dash23)
   if(k<2)art+=word(200,147,k?'● は 入る　○ は 入らない':'太い 線が 1本の はんい',20)
  }else{
   art+=word(121,56,'ここから　入る',18)+word(317,56,(k>=2?n:1)+'本',18)+ribbon58(row,false,68,k>=2)
   art+=word(150,128,'ここには 届かない',18)+word(317,128,(k>=3?n:1)+'本',18)+ribbon58(row,true,140,k>=3)
  }
  const note=[l+'以上　'+h+'未満','● '+l+' は 入る　○ '+h+' は 入らない',l+' × '+n+' ＝ '+low+' cm',h+' × '+n+' ＝ '+high+' cm',low+' cm以上　'+high+' cm未満'][k]
  return tell58(s,art+result51(note))
 })
}

// Orthographic outline of a vertical can, following circle-app.silhouetteBoard.
// Interpolate the view angle, never the dimensions of either solid.
function canPath58(r,h,degrees){
 const rad=degrees*Math.PI/180,d=r*Math.sin(rad),y=h*Math.cos(rad)/2
 return 'M '+(-r)+' '+(-y)+' V '+y+' A '+r+' '+d+' 0 0 0 '+r+' '+y+' V '+(-y)+' A '+r+' '+d+' 0 0 0 '+(-r)+' '+(-y)+' Z'
}
const angle58=[30,90,0,30,0]
function turn58(film,animations,[side,r,h],k,forward){
 const can=film.querySelector('[data-can58]')
 const prev=k+(forward?-1:1)
 if(!can||prev<0||prev>=angle58.length)return
 const lid=film.querySelector('ellipse')
 if(lid)animations.push(lid.animate([{opacity:0,offset:0},{opacity:0,offset:.92},{opacity:1}],{duration:1050}))
 const keyframes=Array.from({length:25},(_,i)=>({d:'path("'+canPath58(r,h,angle58[prev]+i*(angle58[k]-angle58[prev])/24)+'")'}))
 animations.push(can.animate(keyframes,{duration:1050,easing:'ease-in-out'}))
}
function sphereviewStory([side,r,h,ball],alt){
 const names=['ア','イ'],can=names[1-side],round=names[side]
 const lines=[
  'ボールの 形を 球と いいます。立てた 缶と くらべます。',
  '上から 見ると、どちらも 円。これだけでは 見分けられません。',
  '横から 見ると、'+can+'の 缶は 四角。'+round+'の 球は 円の ままです。',
  'ななめからも、缶の わきは まっすぐ。球は 丸いね。',
  '見る 向きを かえても、いつも 円に 見えるのが 球です。']
 return lines.map((s,k)=>{
  let art=''
  if(!alt){
   art+=word(200,26,['ボールと 缶','上から','横から','ななめから','横から もう一度'][k],21)
   for(const i of [0,1]){
    const x=104+192*i,isBall=i===side
    const color=k===0||k===4?(isBall?aqua45:gold45):shade47
    art+=at('solid58-'+i,x,103,isBall?
     '<circle data-sphere58="1" r="'+ball+'" fill="'+color+'" stroke="'+ink+'" stroke-width="3"/>'+
      (k===0?dot22(-ball*.32,-ball*.38,7,'white'):''):
     '<path data-can58="1" fill="'+color+'" stroke="'+ink+'" stroke-width="3" d="'+canPath58(r,h,angle58[k])+'"/>'+
      (k===0?'<ellipse cy="'+(-h*Math.sqrt(3)/4)+'" rx="'+r+'" ry="'+r/2+'" fill="white" stroke="'+ink+'" stroke-width="2"/>':''))
    art+=word(x,187,names[i]+(k===0||k===4?(isBall?'　球':'　缶'):''),20)
   }
  }else{
   art+=word(200,22,'たてに ふちを くらべる',20)
   for(const i of [0,1]){
    const x=174+i*139
    art+=word(x,50,names[i]+'　'+(i===side?'球':'缶'),19)
   }
   for(let j=0;j<Math.min(k,3);j++){
    const y=77+j*47
    art+=word(62,y+6,['上','横','ななめ'][j]+'から',17)
    art+=many(2,i=>step48(i,'<g transform="translate('+(174+139*i)+' '+y+') scale(.35)">'+
     (i===side?'<circle r="'+ball+'" fill="'+aqua45+'" stroke="'+ink+'" stroke-width="6"/>':
      '<path d="'+canPath58(r,h,angle58[j+1])+'" fill="'+gold45+'" stroke="'+ink+'" stroke-width="6"/>')+'</g>'))
   }
   if(!k)art+=many(2,i=>at('start58-'+i,174+i*139,123,i===side?dot22(0,0,ball,aqua45)+dot22(-12,-14,7,'white'):
    '<path d="'+canPath58(r,h,30)+'" fill="'+gold45+'" stroke="'+ink+'" stroke-width="2"/><ellipse cy="'+(-h*Math.sqrt(3)/4)+'" rx="'+r+'" ry="'+r/2+'" fill="white" stroke="'+ink+'" stroke-width="2"/>'))
   if(k===4)art+=box(125+139*side,55,98,140,'none',sea,6)
  }
  return tell58(s,art+result51(['外の ふちを 見よう','どちらも 円',can+' は 四角　'+round+' は 円','わきの 線に 注目',round+' が 球'][k]))
 })
}
const compare58={twobounds:['テープを くらべる','2本','3本','4本'],sphereview:['形を かえる','同じ幅','低い缶','大きな球']}
