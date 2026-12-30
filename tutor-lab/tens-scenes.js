// Work with whole groups before changing the written unit.
const compare62={
 tenshift:['同じ 10組','13×10','23×10','20×10'],
 betweenprod:['十で はさむ','24×2','27×2','27×3'],
 unitquot:['組と あまり','80÷40','90÷40','900÷400']
}
function tell62(s,art){
 const spoken=s.replaceAll('1束','ひとたば').replaceAll('4こ分','よんこぶん').replaceAll('10組','じゅっくみ').replaceAll('10こ','じゅっこ').replaceAll('1組','ひとくみ')
 .replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ').replaceAll('3つ','みっつ')
 .replaceAll('1こ','いっこ').replaceAll('2こ','にこ').replaceAll('3こ','さんこ').replaceAll('4こ','よんこ')
 .replaceAll('一の位','いちのくらい').replaceAll('十の位','じゅうのくらい').replaceAll('百の位','ひゃくのくらい')
 .replaceAll('積は','せきワ').replaceAll('商は','しょうワ').replaceAll('間','あいだ').replaceAll('両方','りょうほう')
 .replaceAll('組','くみ').replaceAll('束','たば').replaceAll('×','かける').replaceAll('÷','わる').replaceAll('＝','ワ')
 .replaceAll('空いた','あいた').replaceAll('数を','かずを').replaceAll('は ','ワ ').replaceAll('は、','ワ、')
 .replaceAll('へ。','エ。').replaceAll('へ ','エ ').replace(/\d+/g,n=>number51(+n))
 return {...frame(s,art,spoken),reveal48:true}
}
function tenshiftStory([n],alt){
 const a=Math.floor(n/10),b=n%10
 const words=alt?[
  n+'を 位の 表に おくよ。10倍に するよ。',
  '十の位の '+a+'。10倍で 左の 百の位へ。',
  '一の位の '+b+'も、左の 十の位へ。',
  '空いた 一の位には 0を 書くよ。',
  n+' × 10 ＝ '+10*n+'。どの 数字も 左へ 1つ 動いたね。'
 ]:[
  '10の 束が '+a+'つ、ばらが '+b+'こ。これで '+n+'だよ。',
  '同じ '+n+'を 10組 ならべるよ。',
  '10の 束が 横に 10こで 100。100が '+a+'つ できるよ。',
  b?'ばらも 横に 10こで 10。10が '+b+'つ できるよ。':'ばらは 0こ。あたらしい 10の 束も 0だよ。',
  n+' × 10 ＝ '+10*n+'。100が '+a+'つ、10が '+b+'こだよ。']
 return words.map((s,k)=>{
  let art=''
  if(alt){
   const digit=(key,x,v,c)=>at(key,x,110,box(-30,-30,60,60,'#fff6df',c)+word(0,13,v,38,c))
   art=many(3,i=>box(50+100*i,28,100,134,'#f1f8f8',ink,0)+word(100+100*i,59,['百','十','一'][i],23))
   art+=digit('high62',k?100:200,a,navy)+digit('low62',k>1?200:300,b,sea)
   if(k>=3)art+=digit('zero62',300,0,ochre61)
   if(k===1||k===2){
    const x=k===1?200:300
    art+=line(x,179,x-100,179,ink,4)+line(x-88,171,x-100,179)+line(x-88,187,x-100,179)
   }
  }else{
   art+=word(200,23,k?'同じ 数を 10組':'1組',21)
   const x=i=>38+36*i
   if(!k)art+=word(230,107,'← これで '+n,24,navy)
   if(k<2)art+=many(k?10:1,i=>box(x(i)-16,33,32,144,'#f1f8f8','#8ba6b6',5))
   for(let j=0;j<a+b;j++){
    const high=j<a,grouped=k>=(high?2:3),y=high?54+j*32:116+25*(j-a),c=high?navy:sea
    if(grouped)art+=box(19,y-12,362,24,'#e0f1f4',c,5)
    art+=many(k?10:1,i=>at('row62-'+j+'-'+i,x(i),y,high?word(0,7,'10',19,c):ball(6,c)))
   }
   if(!b&&k>=3)art+=word(200,142,'ばら 0こ',22,sea)
  }
  return tell62(s,art+result51([alt?n+' × 10':n+' が 1組',alt?'百 ← 十':n+' × 10',alt?'十 ← 一':'100 が '+a+'つ',alt?'一の位に 0':'10 が '+b+'こ',n+' × 10 ＝ '+n*10][k]))
 })
}
function betweenprodStory([n,f],alt){
 const l=Math.floor(n/10)*10,h=l+10
 const words=[
  n+' × '+f+' の 見当を つけるよ。',
  alt?'短くして '+l+'。長くして '+h+'。'+n+'は その 間だよ。':n+'から 左の 十は '+l+'。右の 十は '+h+'だよ。',
  l+'を '+f+'組で '+l*f+'。'+n+'を '+f+'組に すると、それより 大きいね。',
  h+'を '+f+'組で '+h*f+'。'+n+'を '+f+'組に すると、それより 小さいよ。',
  '積は '+l*f+'と '+h*f+'の 間。'+n+' × '+f+' ＝ '+n*f+'も、その 間だね。']
 return words.map((s,k)=>{
  let art=''
  if(!alt){
   for(let row=0;row<=(k>=2?1:0);row++){
    const y=55+row*93,t=row?f:1,x=40+32*(n-l)
    art+=line(40,y,360,y,ink,3)+many(11,i=>line(40+i*32,y-6,40+i*32,y+6,ink,2))
    if(k>=1)art+=word(40,y-17,t*l,20,navy)+(row&&k<3?'':word(360,y-17,t*h,20,ochre61))
    art+=dot22(x,y,8,sea)
    if(!row||k===4)art+=word(x,y-17,t*n,21,sea)
   }
   if(k>=2)art+=word(40,97,'×'+f,20,navy)+line(40,66,40,76,navy)
   if(k>=3)art+=word(360,97,'×'+f,20,ochre61)+line(360,66,360,76,ochre61)
   if(k>=2)art+=word(200,182,'下は 1目もり '+f,20)
  }else{
   const count=k<2?1:f,scale=300/(h*f)
   for(const [i,v,c] of [[0,l,navy],[1,n,sea],[2,h,ochre61]]){
    if(k===0&&v!==n)continue
    const y=43+57*i
    art+=many(count,j=>at('band62-'+i+'-'+j,25+v*scale*j,y,box(0,-16,v*scale,32,c,ink,1)+word(v*scale/2,7,v,20,'white')))
    if(count>1&&(i===0||i===2&&k>=3||k===4))art+=word(362,y+7,v*count,21,c)
   }
  }
  return tell62(s,art+result51([n+' × '+f,l+' ＜ '+n+' ＜ '+h,l+' × '+f+' ＝ '+l*f,h+' × '+f+' ＝ '+h*f,l*f+' ＜ '+n*f+' ＜ '+h*f][k]))
 })
}
function unitquotStory([a,b,u],alt){
 const n=a*u,d=b*u,q=Math.floor(a/b),r=a%b
 const words=[
  n+'を '+d+'ずつに 分けるよ。'+u+'を 1束に するよ。',
  alt?n+'も '+d+'も、両方を '+u+'で わるよ。':u+'の 束が '+a+'こ。'+d+'は '+b+'こ分だよ。',
  a+' ÷ '+b+' で '+q+'組。束で 数えても 商は 同じだよ。',
  r?'のこった 1束は '+u+'。もとの あまりは '+u+'だよ。':'ぴったり 分けたね。あまりは 0だよ。',
  n+' ÷ '+d+' ＝ '+q+(r?' あまり '+r*u:'')+'。'+d+'が '+q+'組だよ。']
 return words.map((s,k)=>{
  let art=''
  if(alt){
   const lane=(y,v,w,answer)=>word(61,y,v,24,navy)+word(115,y,'÷')+word(169,y,w,24,navy)+(answer?word(216,y,'＝')+word(249,y,q,25,sea)+(r?word(324,y,'あまり '+(y===42?u:1),18,ochre61):''):'')
   art+=lane(42,n,d,k>=4)
   if(k>=1){
    art+=lane(164,a,b,k>=2)
    for(const x of [61,169])art+=word(x,98,'÷'+u,19,navy)+word(x,128,'↓',26,navy)
   }
   if(k>1)art+=word(249,128,'↑',26,sea)
   if(k>=3&&r)art+=word(324,100,'×'+u,19,ochre61)+word(324,70,'↑',20,ochre61)
  }else{
   art+=word(200,25,k===0?n+' ÷ '+d:'1束 は '+u,21)
   const pos=j=>[46+(j%b)*76,(k<2?77:62)+Math.floor(j/b)*(k<2?58:90)]
   if(k===1)art+=box(10,51,300,52,'#e5f6f1',sea)+word(160,183,b+'束 で '+d,18,sea)
   if(k>=2)art+=many(q,i=>box(10,36+i*90,300,52,'#e5f6f1',sea))
   art+=many(a,j=>{
    const left=j>=q*b,[x,y]=left?[355,k>=2?105:135]:pos(j)
    return at('bundle62-'+j,x,y,box(-29,-18,58,36,left&&k>=2?'#fff3cf':'white',left&&k>=2?ochre61:navy)+word(0,7,u,20,left&&k>=2?ochre61:navy))
   })
   if(k>=3&&r)art+=word(355,148,'のこり',18,ochre61)
  }
  return tell62(s,art+result51([n+' ÷ '+d,a+' ÷ '+b,'商は '+q,'あまりは '+r*u,n+' ÷ '+d+' ＝ '+q+(r?' あまり '+r*u:'')][k]))
 })
}
