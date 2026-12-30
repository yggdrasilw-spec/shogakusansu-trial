// These four films use the dedicated Grade 1 practice goals, not the
// broader DB topics which the teacher may open from those activities.
const compare63={
 reachsix:['6こに する','4から','8から','3から'],
 picksum:['どれを あわせる','ふたさら','きたよ','0こ'],
 whichleft:['5 − 2 の 3','のこり','ちがい','あと いくつ'],
 blanktime:['□の ばしょ','はじめ','うごき','あと']
}
function tell63(s,art){
 const spoken=s.replaceAll('はこ','ハコ').replaceAll('はなす','ハナス').replaceAll('はし','ハシ').replaceAll('8から','ハチから').replaceAll('□','しかく').replaceAll('＋','たす').replaceAll('−','ひく').replaceAll('＝','ワ')
 .replaceAll('1こ','いっこ').replaceAll('6こ','ろっこ').replaceAll('8こ','はっこ').replaceAll('0こ','ぜろこ')
 .replaceAll('は ','ワ ').replaceAll('は、','ワ、').replaceAll('へ。','エ。').replaceAll('へ ','エ ').replace(/\d+/g,n=>number51(+n))
 return {...frame(s,art,spoken),reveal48:true}
}
function reachsixStory([n],alt){
 const more=n<6,delta=Math.abs(6-n),op=more?'＋':'−',verb=more?'いれる':'だす'
 const words=[
  alt?n+'から 6まで すすむよ。':'たまが '+n+'こ。6こに するよ。',
  alt?'6は '+(more?'みぎ':'ひだり')+'。6までの あいだを みるよ。':more?'からの ところに たまを おくよ。':'わくから はみだした たまを みてね。',
  alt?(more?'みぎに ':'ひだりに ')+delta+'ます うごいたよ。':delta+'こ '+verb+'よ。',
  alt?'6に ついたね。':'はこの なかは 6こに なったね。',
  n+' '+op+' '+delta+' ＝ 6。'+(more?'たして':'ひいて')+' 6に なったよ。']
 return words.map((s,k)=>{
  let g=''
  if(alt){
   const x=t=>24+39*t
   g+=line(x(0),119,x(9),119)+many(10,i=>line(x(i),112,x(i),128)+word(x(i),154,i,21))
   g+=word(x(6),40,'ここまで',21,sea)+line(x(6),51,x(6),104,sea,3,dash23)
   if(k>=1)g+=many(delta,i=>line(x(Math.min(n,6)+i)+3,98,x(Math.min(n,6)+i+1)-3,98,ochre61,5))
   if(k>=2)g+=word((x(n)+x(6))/2,75,op+' '+delta,21,ochre61)
   g+=at('pin63',x(k>=2?6:n),119,ball(10))
  }else{
   const slot=i=>41+i*45
   g+=box(16,54,275,82,'#edf8f6',sea)+word(155,36,'6この わく',22)
   g+=many(6,i=>dot22(slot(i),95,16,'white')+box(slot(i)-18,77,36,36,'none','#6c8c97',18))
   g+=many(Math.max(n,6),i=>{
    const move=i>=Math.min(6,n)
    if(more&&move&&!k)return ''
    const out=move&&(more?k===1:k>=2)
    return at('bead63-'+i,slot(i),out?163:95,ball(14,move&&k?sun:sea))
   })
  }
  return tell63(s,g+result51(k<2?n+' から 6へ':k===2?delta+(alt?'ます':'こ '+verb):k===3?'6':n+' '+op+' '+delta+' ＝ 6'))
 })
}
function picksumStory([mode],alt){
 const b=mode===2?0:2,second=mode?'きた':'あお',first=mode?'はじめ':'あか'
 const words=[
  alt?'りんご 1こを、しかく 1まいで あらわすよ。':mode?'この さらに りんごが 3こ。':'あかと あおの さらの りんごを あわせるよ。',
  alt&&!mode?'あかと あおの わくを あわせるよ。':'となりの さらの 1こは、いれないよ。',
  !mode?'あかに 3こ。あおに 2こ。':b?'この さらに 2こ きたよ。':'きたのは 0こ。ふえて いないね。',
  b?'3こと 2こを あわせるよ。':'3こに 0こを たしても、3こだよ。',
  '3 ＋ '+b+' ＝ '+(3+b)+'。ぜんぶで '+(3+b)+'こだね。']
 return words.map((s,k)=>{
  let art=''
  for(const [i,t,v] of [[0,first,3],[1,second,b],[2,'となり',1]]){
   const x=72+128*i
   if(mode&&i===1&&k<2)continue
   const edge=i===2?'#686d72':mode?sea:i?'#195cac':'#b33b32'
   art+=word(x,29,t,22,edge)+box(x-58,42,116,57,i===2&&k?'#f0f0f0':'#fff',edge,alt?2:28)
   if(i<2&&k===2)art+=word(x,122,v+'こ',20,sea)
   if(i===1&&!b&&k===2)art+=word(x,79,'から',20)
   art+=many(v,j=>{
    const st=x+34*(j-(v-1)/2),end=200+42*(j+3*i-(2+b)/2)
    const joined=k>=3&&i<2
    return at('apple63-'+i+'-'+j,joined?end:st,joined?161:72,
     alt?box(-14,-14,28,28,i===1?sun:aqua45,ink,2)+word(0,7,'1',18):fruit(j,'apple',.73))
   })
   if(i===2&&k)art+=word(x,121,'いれない',19,'#853314')
  }
  if(k>=3)art+=box(200-21*(3+b),136,42*(3+b),49,'none',sea,8)
  return tell63(s,art+result51(k<2?'あわせる ぶん':k===2?first+' と '+second:'3 ＋ '+b+(k===4?' ＝ '+(3+b):'')))
 })
}
function whichleftStory([i],alt){
 const name=['のこり','ちがい','たりない ぶん'][i],inside=i===0
 const captions=[
  ['たまが 5こ。2こ わたすよ。','うえに 5こ。したに 2こ。いくつ おおいか みるよ。','5こに したいね。いま 2こ あるよ。'][i],
  ['ひだりの 2こを そとに だすよ。','ひだりから 1こずつ くみに するよ。','5この わくに 2こ おいたよ。'][i],
  ['まだ はこに あるのは この 3こ。','くみに ならないのは この 3こ。','あいて いるのは この 3こぶん。'][i],
  '5から 2を ひくと、'+name+'が わかるよ。',
  '5 − 2 ＝ 3。この 3は '+name+'だよ。']
 return captions.map((s,k)=>{
  let art=word(200,27,['2こ わたす','いくつ おおい','5こに する'][i],22)
  if(alt){
   const band=(key,start,w,y,color)=>at(key,start,y,box(0,0,w*60,41,color,ink,2)+many(w-1,j=>line(60*(j+1),0,60*(j+1),41,ink,1,dash23)))
   art+=box(50,57,300,41,'#fff',navy,2)
   art+=band('first63',50,2,inside&&k?133:57,aqua45)
   if(i!==2||k>=2)art+=band('rest63',170,3,57,k>=2?'#fff1be':aqua45)
   if(i===1)art+=band('below63',k?50:113,2,133,aqua45)
   if(k)art+=line(170,49,170,i===2?111:176,navy,3,dash23)
   if(k>=2)art+=word(260,145,name,21,ochre61)
   if(i!==2&&k)art+=word(110,120,inside?'わたした':'2こぶん',18)
   if(i===2)art+=word(110,145,'2こぶん',19)
   return tell63([['ながい おびが 5こぶん。2こぶん わたすよ。','うえは 5こぶん。したは 2こぶん。','5こぶんの おびに、2こぶん いろを ぬったよ。'][i],
   ['2こぶんを きって はなすよ。','ひだりの はしを そろえるよ。','いろの ない ところを みてね。'][i],
   'きいろの '+name+'は 3こぶん。',captions[3],captions[4]][k],art+result51(k<2?'5 と 2':k===2?name+' は 3こ':k===3?'5 − 2':'5 − 2 ＝ 3'))
  }
  const x=j=>84+58*j,y=81
  if(inside||i===2)art+=box(51,49,298,65,'#f6fafb',sea)
  if(k>=2)art+=box(x(2)-27,54,170,54,'#fff3cf',ochre61,4)
  for(let j=0;j<5;j++){
   const mark=k>=2&&j>=2,space=i===2&&j>=2
   const tile=(m,empty)=>empty?box(-19,-19,38,38,'none',m?ochre61:ink,19,dash23):ball(16,m?sun:sea)
   if(i===1&&k&&j<2)art+=line(x(j),y,x(j),151,navy,3)
   if(i===1&&j<2)art+=at('pair63-'+j,x(j),151,tile(false,false))
   art+=at('part63-'+j,x(j),inside&&j<2&&k?151:y,tile(mark,space))
  }
  if(inside&&k)art+=word(110,187,'わたした',18)
  if(k>=2)art+=word(260,149,name,21,ochre61)
  return tell63(s,art+result51(k<2?'5 と 2':k===2?name+' は 3こ':k===3?'5 − 2':'5 − 2 ＝ 3'))
 })
}
function blanktimeStory([i],alt){
 const sign=alt?'−':'＋',a=alt?6:4,b=2,c=alt?4:6,nums=[a,b,c]
 const labels=['はじめ',alt?'だした':'いれた','あと']
 const story=['はじめは '+a+'こ。','2こ '+(alt?'だした':'いれた')+'よ。','あとは '+c+'こだね。']
 const words=[story[0],story[1],story[2],'□は '+labels[i]+(i===1?'':'の')+' かずだよ。',(i===1?labels[i]+' かずは 2こ。□に 2を いれるよ。':labels[i]+'の '+nums[i]+'を、□に いれるよ。')]
 return words.map((s,k)=>{
  const x=j=>78+122*j
  let art=''
  for(let j=0;j<=Math.min(k,2);j++){
   const hot=k>=3&&j===i
   art+=box(x(j)-54,10,108,117,hot?'#fff3cf':'#f6fafb',hot?ochre61:sea,5)
   art+=word(x(j),39,labels[j],21,hot?ochre61:ink)
   art+=many(nums[j],m=>at('time63-'+j+'-'+m,x(j)-30+(m%3)*30,69+31*Math.floor(m/3),alt?box(-11,-11,22,22,j===1||j===0&&m>=4?sun:aqua45,ink,2):ball(11,j===1||j===2&&m>=4?sun:sea)))
   if(j>0)art+=word(x(j)-61,154,j===1?sign:'＝',27)
   art+=word(x(j),159,hot&&k===3?'□':nums[j],29,hot?ochre61:ink)
  }
  if(k===1||k===2)art+=at('arrow63',x(k)-61,76,line(-6,0,5,0,ink,2)+line(5,0,-1,-5,ink,2)+line(5,0,-1,5,ink,2))
  if(k>=3)art+=line(x(i)-16,170,x(i)+16,170,ochre61,4)
  return tell63(s,art+result51(k<3?labels[k]:k===3?'□ は '+labels[i]:'□ は '+nums[i]))
 })
}
