// Coins and fruit keep the same identity as the boundary or the distribution changes.
const compare59={
 inout:['わくを かえる','2こ','4こ','ぜんぶ'],
 dishturn:['おさらと かず','4こ 2さら','8こ 2さら','8こ 4さら'],
 fullset:['ぜんぶ と 1くみ','8こ／3こ','9こ／3こ','9こ／4こ']
}
function tell59(s,art){
 const speech=s.replaceAll('1こ','いっこ').replaceAll('6こ','ろっこ').replaceAll('8こ','はっこ')
 .replaceAll('1くみ','ひとくみ').replaceAll('1さら','ひとさら').replaceAll('1まい','いちまい')
 .replaceAll('1つ','ひとつ').replaceAll('見て','みて').replaceAll('玉','たま').replaceAll('数','かず')
 .replaceAll('作れ','つくれ').replaceAll('作る','つくる').replaceAll('同じ','おなじ').replaceAll('入れ','いれ')
 .replaceAll('右','みぎ').replaceAll('左','ひだり').replaceAll('合わ','あわ')
 .replaceAll('ぜんぶは','ぜんぶワ').replaceAll('そとは','そとワ').replaceAll('ばらは','ばらワ')
 .replaceAll('なかは','なかワ').replaceAll('かずは','かずワ').replaceAll('ほうへ','ほうエ')
 .replace(/\d+/g,x=>number51(+x))
 return {...frame(s,art,speech),reveal48:true}
}
function inoutStory([n,a,right],alt){
 const rest=n-a,start=200-32*n,lo=right?rest:0
 const words=[
  'りんごが '+n+'こ。ぜんぶ ここに あるよ。',
  alt?(right?'みぎ':'ひだり')+'から '+a+'こで、しきりを おくよ。':(right?'みぎ':'ひだり')+'から '+a+'こを せんで かこむよ。',
  alt?'しきりで わけても、ぜんぶは '+n+'こだよ。':'わくの なかの '+a+'こも、ぜんぶに はいるよ。',
  rest?(alt?'そとの たまを ':'わくの そとだけ ')+(rest===1?'みよう。1こ あるね。':'かぞえるよ。'+Array.from({length:rest},(_,i)=>i+1).join('、')+'こ。'):(alt?'のこりの ばしょは から。':'わくの そとに ひとつも ない。')+'だから 0こ。',
  'なかの '+a+'こと、のこりの '+rest+'こ。あわせて '+n+'こだね。']
 return words.map((s,k)=>{
  const x=start+64*lo,center=x+32*a,outer=right?start+32*rest:start+64*a+32*rest
  let art=word(200,29,'ぜんぶ　'+n+'こ',24)
  if(alt){
   art+=box(start,67,64*n,67,'#fff',ink,3)
   if(k)art+=box(x,67,64*a,67,aqua45,sea,3)
   for(let i=1;i<n;i++)art+=line(start+i*64,68,start+i*64,133,ink,1)
   if(k){
    const t=right?x:x+64*a
    art+=line(t,49,t,150,'#aa4100',5,trace23('split59'))
   }
  }else if(k){
   art+='<path d="M '+(x+13)+' 64 h '+(64*a-26)+' q 13 0 13 13 v 48 q 0 13 -13 13 h -'+(64*a-26)+' q -13 0 -13 -13 v -48 q 0 -13 13 -13 Z" stroke="'+sea+'" stroke-width="4" fill="#e8f8f5" '+trace23('ring59')+'/>'
  }
  for(let i=0;i<n;i++){
   const px=start+32+i*64,inside=i>=lo&&i<lo+a
   art+=at('whole59-'+i,px,102,alt?ball(19,k&&!inside?sun:sea):fruit(i,'apple',1.05))
   if(k===3&&!inside)art+=step48(right?i:i-a,word(px,56,(right?i:i-a)+1,20,'#994000'))
  }
  if(k>=2)art+=word(center,169,'なか '+a+'こ',18,sea)
  if(k>=3&&rest)art+=word(outer,169,'そと '+rest+'こ',18,'#994000')
  return tell59(alt&&k===0?'たまが '+n+'こ。ひとますに 1こずつ。':s,art+result51(['',a+'こを わける','ぜんぶは へらない','のこり '+rest+'こ',a+' ＋ '+rest+' ＝ '+n][k]))
 })
}
function dishturnStory([n,trays],alt){
 const size=n/trays,step=360/trays
 const speech=alt?[
  'りんごを '+trays+'まいの おさらに わけたよ。ぜんぶで '+n+'こ。',
  'ひだりは '+(size+1)+'こ。みぎは '+(size-1)+'こ。おなじ かずに なっていないね。',
  'おおい ほうから 1こ とるよ。',
  'すくない ほうへ その 1こを おくよ。',
  'どの おさらも '+size+'こ。ぜんぶは '+n+'この ままだね。'
 ]:[
  'りんごが '+n+'こ。おさらが '+trays+'まい。おなじ かずに わけるよ。',
  'まず、ひだりの おさらに 1こ おくよ。',
  'つぎの おさらにも 1こずつ。これで ひとまわり。',
  'また ひだりから、1こずつ。なくなるまで くりかえすよ。',
  'おさら 1まいに '+size+'こずつ。どれも おなじ かずだね。']
 return speech.map((s,k)=>{
  let art=word(200,25,alt?'ぜんぶ　'+n+'こ':'おさら　'+trays+'まい',21)
  const dealt=[0,1,trays,n,n][k]
  const x=j=>20+step*(j+.5)
  for(let j=0;j<trays;j++){
   const extra=j===0?1:j===trays-1?-1:0
   const count=alt?size+(k<3?extra:0)-(k===2&&j===0?1:0):Math.floor(dealt/trays)+(j<dealt%trays?1:0)
   art+=box(x(j)-step/2+6,89,step-12,85,k===4?aqua45:'#f1f6fc',ink,25)
   if(alt&&k===1&&extra)art+=line(x(j)-22,181,x(j)+22,181,'#a54705',4)
   const label=word(x(j),205,count+'こ',21)
   // Reveal updated counts only after the transfer, never while fruit is still in the air.
   const arrival=alt?((k===2&&j===0||k===3&&j===trays-1)?8:0)
    :k===1&&j===0?4:k===2&&j>0?4+Math.ceil((j-1)*345/105):k===3?4+Math.ceil((n-2*trays+j)*345/105):0
   art+=arrival?step48(arrival,label):label
  }
  for(let i=0;i<n;i++){
   const slot=Math.floor(i/trays),tray=i%trays,last=i===n-1
   let px=x(tray)+(slot-(size-1)/2)*34,py=141
   if(!alt&&i>=dealt){px=200+(i-(n-1)/2)*43;py=56}
   if(alt&&last&&k<3){px=x(0);py=k===2?56:104}
   art+=at('apple59-'+i,px,py,fruit(i,'apple',.73))
  }
  if(alt&&k===2)art+=line(x(0)+20,56,x(trays-1)-18,56,sea,3,trace23('next59'))+
    '<path d="M '+(x(trays-1)-27)+' 47 l 10 9 l -10 9" stroke="'+sea+'" fill="none" stroke-width="3"/>'
  if(k===4)art+=word(200,64,size+'こずつ',24,sea)
  return tell59(s,art)
 })
}
// Each apple gets its own turn, with the last one settling before auto-advance.
function moveApple59(g,start,end,forward,alt,k,trays,list){
 const i=Number(g.dataset.piece.split('-')[1])
 const order=alt?0:Math.max(0,i-(k===3?trays:1))
 const points=[start,end]
 if(!alt)points.splice(1,0,forward?[start[0],94]:[start[0],96],forward?[end[0],96]:[end[0],94])
 if(alt&&Math.abs(start[0]-end[0])>1)points.splice(1,0,[forward?end[0]:start[0],56])
 list.push(g.animate(points.map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)'})),
   {delay:forward?order*345:alt?0:(g.parentNode.querySelectorAll('[data-piece^="apple59-"]').length-1-i)*115,duration:alt?880:420,easing:'ease-in-out',fill:'backwards'}))
}
function fullsetStory([n,u],alt){
 const sets=Math.floor(n/u),rest=n%u
 const words=[
  '玉が '+n+'こ。'+u+'こずつで 1くみを 作るよ。',
  '左から '+u+'こ。これで 1くみ。'+(alt?'1まいの ふだに するよ。':''),
  'つぎも '+u+'こずつ。'+sets+'くみ できるね。',
  rest?'のこりは '+rest+'こ。'+u+'こに たりないから、ばらだよ。':'ぴったり わけたよ。ばらは 0こ。',
  alt?'ふだを ひらいて、ばらも 合わせると '+n+'こだね。':sets+'くみと、ばら '+rest+'こ。ぜんぶで '+n+'こだよ。']
 return words.map((s,k)=>{
  const w=40,x=200-w*n/2,filled=k===0?0:k===1?1:sets,compact=alt&&k>0&&k<4
  let art=word(200,28,u+'こで　1くみ',22)
  for(let j=0;j<filled;j++){
   const p=x+w*u*j,c=p+w*u/2
   art+=box(p+3,72,w*u-6,62,aqua45,sea,12,trace23('pack59-'+j))
   if(compact)art+=step48(2,word(c,112,u+'こ',25,ink))
   art+=word(c,161,(j+1)+'くみめ',17)
  }
  for(let i=0;i<n;i++){
   const p=x+(i+.5)*w
   if(!compact||i>=filled*u)art+=at('bead59-'+i,p,103,ball(13,k>=3&&i>=sets*u?sun:sea))
   if(k===1&&i<u&&!alt)art+=step48(i,word(p,60,i+1,18))
  }
  if(k>=3&&rest)art+=word(x+w*(n-rest/2),161,'ばら',17,'#994000')
  const count=Array(sets).fill(u).concat(rest).join(' ＋ ')
  return tell59(s,art+result51([n+'こ','1くみ',sets+'くみ','ばら　'+rest+'こ',count+' ＝ '+n][k]))
 })
}
