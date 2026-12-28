// Compare a set with one position. Keep the end and the apples fixed.
function endrankStory([dir,n],range){
 const x=i=>45+62*(dir===1?i:5-i),side=dir===1?'ひだり':'みぎ',out=[]
 const manyName=n===3?'さんこ':'にこ',rank=n===3?'さんばんめ':'にばんめ'
 for(let k=0;k<=n+1;k++){
  const end=k===n+1,idx=Math.max(0,Math.min(k,n)-1),span=range&&!end
  let g=word(200,28,side+'から '+(k===0?'かぞえる':!end&&k<n?'たどる':span?n+'こ':n+'ばんめ'),23)
  if(span&&k)g+=halo(Math.min(x(0),x(idx))-27,86,54+62*idx,62)
  if(end)g+=box(x(idx)-27,86,54,62,'#fff3cf',navy,9)
  g+=many(6,i=>group23(x(i),122,0,fruit(i,'apple',1.07)))
  g+=point(x(idx),79)
  if(k)g+=many(idx+1,i=>word(x(i),176,i+1,21))
  const text=k===0?side+'の はし':end?'ここだけ':span?k+'こ':k+'ばんめ'
  g+=word(200,213,text,24)
  const say=k===0?side+'の はしから。':end?rank+'は、この いっこだけ。':
   span?(k===n?manyName+'なら、ここまで ぜんぶ。':ko34(k)+'。'):['','いちばんめ。','にばんめ。','さんばんめ。'][k]
  out.push(frame(k===0?side+'の はしが 1ばんめ。':end?n+'ばんめは この 1こ。':span&&k===n?n+'こは ここまで ぜんぶ。':text+'。',g,say))
 }
 return out
}

// Place a digit in its own column. The rods stand for ten units apiece.
function twoplacesStory([t,u],cards){
 const out=[],total=10*t+u
 const v={0:'ぜろ',2:'に',4:'よん',20:'にじゅう',24:'にじゅうよん',40:'よんじゅう',42:'よんじゅうに'}
 for(let k=0;k<5;k++){
  let g=word(111,26,'十の くらい',21)+word(289,26,'一の くらい',21)+box(22,37,356,138,'#eef7fc',ink,4)+line(200,37,200,175)
  for(let i=0;i<2;i++){
   const a=i?u:t,x=i?289:111,ready=k>i,shift=k>=3,face=cards?ready:true
   if(face&&!i)g+=many(t,j=>{const p=x+(j-(t-1)/2)*41
    return box(p-15,43,30,75,mint28,ink,1)+line(p,43,p,118)+many(4,z=>line(p-15,58+15*z,p+15,58+15*z,ink,1))})
   if(face&&i)g+=many(u,j=>box(x+(j%2)*28-21.5,57+Math.floor(j/2)*28,15,15,sun,ink,2))
   if(i&&!u&&ready)g+=word(x,89,'なし',21)
   if(cards||ready)g+=at('digit38-'+i,shift?200+(i?22:-22):x,cards&&!ready?205:147,
     box(-21,-20,42,40,ready?'#fff':'#fff3cf',ink,4)+word(0,10,a,30))
  }
  if(k===0&&!cards)g+=word(200,211,'10の たばと ばら',22)
  if(k===2||k===3)g+=word(200,212,t*10+' と '+u,24)
  if(k===4)g+=word(200,212,t*10+' ＋ '+u+' ＝ '+total,24)
  const caption=[cards?'カードを おきます。':'ひとたばは 10こ。','十に '+t+'。'+10*t+'こです。',u?'一に '+u+'。':'ばらが ないので 一に 0。','ひだりから よみます。',total+'に なります。'][k]
  const voice=[cards?'カードを おきます。':'ひとたばは、じゅっこ。','十の くらいに、'+v[t]+'。'+v[t*10]+'です。',u?'一の くらいに、'+v[u]+'。':'ばらが ないので、一の くらいに ぜろ。',v[t*10]+'と、'+v[u]+'。','あわせて、'+v[total]+'です。'][k]
  out.push(frame(caption,g,voice))
 }
 return out
}

function crosshundredStory([a,d],axis){
 const out=[],sign=Math.sign(d),count=Math.abs(d),name={99:'きゅうじゅうきゅう',100:'ひゃく',101:'ひゃくいち'}
 for(let k=0;k<=count+2;k++){
  const n=a+sign*Math.min(count,Math.max(0,k-1)),end=k===count+2,plus=d>0
  let g=word(200,26,k===0?'はじめ':end?(n===100?'100に とうちゃく':'100の となり'):plus?'1こ ふやす':'1こ へらす',21)
  if(axis){
   g+=line(23,118,377,118)
   for(let j=0;j<5;j++)g+=line(44+j*78,108,44+j*78,128)+word(44+j*78,157,98+j,22)
   const x=200+78*(n-100)
   g+=at('moving38',x,89,bead29(0,0,14,sun))
   if(k>1)g+=many(Math.min(count,k-1),i=>{
    const f=200+78*(a-100+sign*i),to=f+78*sign
    return '<path d="M'+f+' 65 q '+39*sign+' -42 '+78*sign+' 0 l '+(-14*sign)+' -2 M'+to+' 65 l '+(-1*sign)+' -14" fill="none" stroke="'+sea+'" stroke-width="3"/>'})
  }else{
   g+=box(54,35,150,150,'#eff7ff',ink,1)+line(129,35,129,185,navy,1)+line(54,110,204,110,navy,1)
   for(let i=0;i<101;i++){
    const x=i===100?233:61.5+15*Math.floor(i/10),y=42.5+15*(i%10)
    if(i===99)g+=box(x-7,y-7,14,14,'white',navy,2)
    if(i<99)g+=bead29(x,y,4.5,sky29)
    else if(i<Math.max(a,a+d))g+=at('dot38-'+i,i<n?x:i===100?233:270,i<n?y:i===100?154:177.5,bead29(0,0,5.7,sun))
   }
   g+=word(312,80,n===99?'あと 1こ':n===100?'ぴったり':'そとに 1こ',21)
   if(n<Math.max(a,a+d))g+=word(311,155,plus?'たす':'とった',19)
  }
  const start=n-sign
  g+=word(200,218,k<2?n: start+(plus?' ＋ 1':' − 1')+' ＝ '+n,24)
  const s=end?(n===100?'ひゃくに なりました。':n===99?'ひゃくの すぐ まえは、きゅうじゅうきゅう。':'ひゃくの すぐ あとは、ひゃくいち。'):k===0?name[n]+'から。':k===1?(plus?'いっこ ふやします。':'いっこずつ へらします。'):name[n]+'です。'
  const cap=end?(n===100?'100に なりました。':n===99?'100の すぐ まえは 99。':'100の すぐ あとは 101。'):k===0?n+'から。':k===1?(plus?'1こ ふやします。':'1こずつ へらします。'):n+'です。'
  out.push(frame(cap,g,s))
 }
 return out
}

function lengthgapStory([a,b],pairs){
 const out=[],small=Math.min(a,b),big=Math.max(a,b),gap=big-small
 const val={0:'ぜろ',2:'に',4:'よん',6:'ろく'}
 for(let k=0;k<5;k++){
  let g=word(200,26,['はじめ','ひだりを そろえる',pairs?'ふたつで ひとくみ':'おなじ ところ',gap?'でた ところ':'ぴったり','ちがい'][k],22)
  if(k)g+=line(58,43,58,153,navy,3)
  for(const [i,n] of [a,b].entries()){
   const x=i&&k===0?130:58,y=50+i*62
   g+=word(29,y+26,i?'い':'あ',20)
   let bar=box(0,0,n*42,36,i?mint28:sky29,ink,1)
   if(k>=2)bar+=box(0,0,small*42,36,k===2?'#ffe7b6':'#e3e9ed',ink,1)
   if(k>=3&&n>small)bar+=box(small*42,0,gap*42,36,sun,ink,1)
   if(pairs||k>=3)bar+=many(n-1,j=>line(42*(j+1),0,42*(j+1),36,ink,1))
   if(k>=3)bar+=many(n-small,j=>word((small+j+.5)*42,26,j+1,22))
   g+=at('strip38-'+i,x,y,bar)
   if(k===4)g+=word(x+n*42+25,y+25,n,21)
  }
  if(k===2)g+=pairs?many(small,j=>at('pair38-'+j,79+42*j,99,line(0,-28,0,28,navy,3)+bead29(0,-28,5,navy)+bead29(0,28,5,navy))):box(56,46,small*42+4,106,'none',navy,4,'stroke-dasharray="6 4"')
  if(k>=3)g+=line(58+42*small,43,58+42*small,153,navy,3)
  g+=word(200,207,['おびが 2ほん','はしは ここ',pairs?'くみを つくる':'ここは かぞえない',gap?'でたのは '+gap+'こぶん':'でた ところは 0',big+' − '+small+' ＝ '+gap][k],23)
  const cap=['はしが ずれています。','ひだりの はしを そろえます。',pairs?'うえと したを くみに します。':'おなじ ぶんを かくします。',gap?(a>b?'あ':'い')+'が '+gap+'こぶん ながい。':'おなじ ながさです。','ちがいは '+gap+'こぶん。'][k]
  out.push(frame(cap,g,[cap,cap,cap,gap?(a>b?'あ':'い')+'が、にこぶん ながい。':cap,val[big]+' ひく '+val[small]+'。ちがいは、'+val[gap]+'。'][k]))
 }
 return out
}
