// Keep the same counters. In the tile view the columns merge end to end.
function retieStory([n,a,b],alt){
 const out=[],cols=n===9?9:8,step=38
 const desc=size=>size+'こずつ、'+n/size+'くみ。'
 const eq=size=>size+' × '+n/size+' ＝ '+n
 const join=n/a/(n/b)
 for(let k=0;k<5;k++){
  const size=k<3?a:b, marked=k===1||k>=3
  const h=n/size
  let g=word(200,26,'ぜんぶで '+n+'こ',22)
  if(alt){
   // Vertical stacks merge end to end. Original column order is preserved.
   const pos=(i,s)=>[200+(Math.floor(i/s)-(n/s-1)/2)*step,99+(i%s-(s-1)/2)*32]
   if(marked)g+=many(h,i=>box(pos(i*size,size)[0]-18,99-size*16,36,size*32,size===a?mint28:'#fff0cb',size===a?sea:'#a95b05',5))
   g+=many(n,i=>at('keep40-'+i,...pos(i,size),box(-12,-12,24,24,i%2?sky29:mint28,navy,3)))
  }else{
   const x=i=>200+(i%cols-(cols-1)/2)*step,y=i=>n>cols?74+54*Math.floor(i/cols):102
   if(marked)g+=many(h,i=>box(x(i*size)-18,y(i*size)-21,step*size-2,42,size===a?mint28:'#fff0cb',size===a?sea:'#a95b05',12))
   g+=many(n,i=>at('keep40-'+i,x(i),y(i),ball(13,sea)))
  }
  if(k===4)g+=word(105,203,eq(a),22,sea)+line(200,179,200,211)+word(295,203,eq(b),22,'#904008')
  else if(marked)g+=word(200,203,eq(size),27)
  const t=[alt?'たての ひと列が ひと組だよ。':'同じ 数ずつ 玉を まとめるよ。',desc(a),alt?join+'れつずつ たてに つなぐよ。':'玉は 動かさず、わくだけ かえるよ。',desc(b),'どちらも ぜんぶで '+n+'こだね。'][k]
  out.push(frame(t,g,t.replace('16こ','じゅうろっこ').replace('1くみ','ひとくみ')))
 }
 return out
}
function strideStory([a,b,c],alt){
 const out=[],x=i=>28+i*38,y=125
 for(let k=0;k<=c+1;k++){
  const count=Math.min(k,c),end=a+b*count
  let g=word(200,27,a+'から '+b+'ずつ　'+count+'回',23)
  g+=line(x(0),y,x(9),y)+many(10,i=>line(x(i),y-8,x(i),y+8)+word(x(i),162,i,23))
  g+=line(x(a),170,x(a),183,sea,4)+word(Math.max(48,x(a)),209,'はじめ',19,sea)
  g+=many(count,i=>{
   const l=x(a+b*i),w=38*b
   return (alt?at('rod40-'+i,l,82,box(0,0,w,31,i%2?sky29:mint28,navy,2)+many(b-1,j=>line(38*(j+1),1,38*(j+1),30,navy,2))):
     '<path d="M'+l+' '+y+' q'+w/2+' -90 '+w+' 0 l-12 -9" stroke="'+sea+'" stroke-width="4" fill="none"/>')+word(l+w/2,68,'＋'+b,21)
  })
  g+=at(alt?'cap40':'hop40',x(end),y,ball(10,sun))
  if(k>c)g+=word(257,210,a+' ＋ '+(b*c)+' ＝ '+end,25)
  const t=!k?a+'から 出発。まだ 0回だよ。':k>c?'進んだのは '+(b*c)+'。ついたのは '+end+'。':end-b+'から '+b+' 進んで '+end+'。'
  out.push(frame(t,g,t.replace('0回','れいかい')))
 }
 return out
}
function fitbandStory([a,b],alt){
 const out=[],l=46,w=50*a,n=a*b
 for(let k=0;k<=b+1;k++){
  const count=Math.min(k,b)
  let g=word(200,26,'もと　'+a+' cm が 1倍',22,sea)
  if(alt){
   g+=word(22,82,'cm',18)+word(22,147,'倍',19)
   g+=line(l,73,l+w*b,73,navy)+line(l,139,l+w*b,139,sea)
   for(let i=0;i<=b;i++){
    const x=l+i*w
    g+=line(x,66,x,80,navy)+line(x,132,x,146,sea)
    g+=word(x,57,i*a,22,navy)
    if(i<=count)g+=word(x,171,i,22,sea)
   }
   g+=at('pair40',l+w*count,0,line(0,77,0,135,'#b8550c',4)+group23(0,73,0,ball(6,sun))+group23(0,139,0,ball(6,sun)))
  }else{
   g+=box(l,40,w,33,mint28,sea,3)+word(l+w/2,64,a+' cm',21,sea)
   g+=word(200,101,'全体 '+n+' cm',21,navy)+box(l,118,w*b,48,sky29,navy,2)
   g+=many(count,i=>at('copy40-'+i,l+i*w,118,box(0,0,w,48,i%2?'#fff0cb':mint28,sea,2)+word(w/2,32,['①','②','③'][i],23)))
  }
  if(k>b)g+=word(200,211,n+' ÷ '+a+' ＝ '+b+'倍',27)
  const t=!k?a+' cm を 1倍に するよ。':k>b?n+' ÷ '+a+' で '+b+'倍だね。':alt?k*a+' cm の 下に '+k+'倍。':a+' cm の おびが '+k+'本分。'
  out.push(frame(t,g,t.replace(' ÷ ',' わる ').replaceAll(' cm','センチメートル').replace('1倍','いちばい').replace('1本分','いっぽんぶん').replace('2本分','にほんぶん').replace('3本分','さんぼんぶん')))
 }
 return out
}
function gaprateStory([a,n],alt){
 const out=[],l=43,w=26*a,total=26*n,unit=alt?'こ':' cm',rate=n/a,extra=n-a
 for(let k=0;k<5;k++){
  const len=k?n:a,width=len*26
  const bar=(y,m,c)=>alt?many(m,i=>group23(l+i*26+13,y+16,0,ball(10,c))):box(l,y,m*26,32,c,ink,2)
  let g=word(200,24,'もと　'+a+unit,22)+bar(35,a,sea)
  g+=word(274,95,(k?'あと　':'はじめ　')+len+unit,21)
  if(alt){
   g+=many(len,i=>at('dot40-'+i,l+i*26+13,127,ball(10,i>=a&&k===2?sun:sea)))
  }else{
   g+='<g data-stretch40="'+width+'">'+box(l,111,width,32,sky29,navy,2)+'</g>'
   if(k===2&&extra)g+=box(l+w,111,total-w,32,sun,ink,2)
  }
  g+=line(l+w,33,l+w,151,ink,2,'stroke-dasharray="4 6"')
  if(k===2&&alt)g+=box(l+w+1,107,total-w-2,40,'none','#995114',4)
  if(k===2)g+=word(l+(total+w)/2,179,'ふえた 分',20)+word(200,210,n+' − '+a+' ＝ '+extra+unit,25)
  if(k>=3){
   g+=many(rate,i=>box(l+i*w+1,106,w-2,43,'none',navy,6)+word(l+(i+.5)*w,173,['①','②','③'][i],22,navy))
   g+=word(200,211,k===3?n+' ÷ '+a+' ＝ '+rate+'倍':'差は '+extra+unit+'　全体は '+rate+'倍',24)
  }
  const t=['もとは '+a+unit+'。はしに しるしを つけたよ。',extra?(alt?'玉を 足すと ':'のばすと ')+n+unit+'。':'長さは 同じだね。','しるしから 出た 分が 差。'+extra+unit+'だよ。',a+unit+'ずつ、全体を 区切ると '+rate+'組。','ふえたのは '+extra+unit+'。ぜんぶで '+rate+'倍。'][k]
  out.push(frame(t,g,t.replace('組','くみ').replaceAll(' cm','センチメートル')))
 }
 return out
}
