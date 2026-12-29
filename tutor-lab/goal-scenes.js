// Reuse the same stones, cards and cup sizes from one state to the next.
// No response is required in any of the four demonstrations.
const say56=(s,art)=>({...frame(s,art,s
 .replaceAll('はいって','ハイッテ').replaceAll('はなして','ハナシテ').replaceAll('はいる','ハイル').replaceAll('はかります','ハカリマス')
 .replaceAll('2はい','ニハイ').replaceAll('は 3ばい','ワ サンバイ').replaceAll('は たかさ','ワ タカサ').replaceAll('18','ジュウハチ').replaceAll('8','ハチ').replaceAll('＝','ワ')
 .replaceAll('赤','アカ').replaceAll('青','アオ').replaceAll('□','しかく').replaceAll('−','ひく').replaceAll('＋','たす')
 .replaceAll('1こ','いっこ').replaceAll('6こ','ろっこ').replaceAll('7こ','ななこ')
 .replaceAll('1ぱい','いっぱい').replaceAll('3ばい','さんばい')
 .replaceAll('1まい','いちまい').replaceAll('左','ひだり').replaceAll('右','みぎ')
 .replaceAll('分を','ぶんを').replaceAll('分は','ぶんは').replaceAll('式','しき')
 .replaceAll('取った','とった').replaceAll('元の','もとの').replaceAll('残り','のこり')
 .replace(/\d+/g,n=>number51(+n))),transfer:true,reveal48:true})
function stonepathStory([n,d],alt){
 const how=d===1?'1こ くわえた':d===-1?'1こ とった':'うごかした だけ'
 const end=d===1?'1こ ふえた':d===-1?'1こ へった':'かずは おなじ'
 const lines=[
  'いしが '+n+'こ。ひとつずつ わくに はいっています。',
  alt?'いしを そとに だします。わくは そのまま。':'おなじ いしを はなして ならべます。',
  d===1?'こんどは べつの いしを 1こ くわえます。':d===-1?'こんどは ここから 1こ とります。':'たしても とっても いません。',
  alt?'ひとわくに 1こずつ もどします。':'ひだりから 1こずつ かぞえます。',
  (alt?(d===1?'1こ あまったね。':d===-1?'わくが ひとつ あいたね。':'ぴったり。'):how+'。')+(n+d)+'こです。']
 return lines.map((s,k)=>{
  const back=alt&&k>=3, count=n+(k>=2?d:0)
  let art=word(200,28,k<2?'はじめは '+n+'こ':how,21)
  art+=many(n,i=>box(65+46*i,47,40,40,shade47,navy,8))
  if(d<0&&k>=2&&!back)art+=box(289,128,40,40,'none',orange45,10,'stroke-dasharray="4 5"')
  art+=many(count,i=>{
   const home=k===0||(back&&i<n)
   const x=home?85+46*i:34+55*i
   const y=home?67:148
   const stone=at('stone56-'+i,x,y,ball(16,i===n?sun:sea))
   return stone+(!alt&&k>=3?step48(i,word(x,120,i+1,20)):'')
  })
  if(back&&d)art+=d>0?word(355,110,'あまり',18):word(315,117,'から',18)
  return say56(s,art+(k===4?result51((n+d)+'こ　'+end):''))
 })
}
// Equal depth: 32 × 120 : 72 × 80 = 2 : 3. The balance reads empty
// containers, never mass inferred from dimensions or the amount of water.
function whattoolStory([mode],alt){
 const fill=mode===0,tall=mode===1
 const lines=[
  ['みずが どれだけ はいるか。これが かさです。','おなじ コップで いっぱいまで いれます。','ひだりは コップ 2はいぶん。','みぎは コップ 3ばいぶん。','ひくくても みぎの ほうが おおく はいります。'],
  ['おなじ いれもの。つぎは たかさです。','そこを おなじ ところに そろえます。','そこから ふちまでを はかります。','みぎの ふちより ひだりが うえです。','たかいのは ひだりです。'],
  ['こんどは からの いれものの おもさです。','てんびんの おさらに のせます。','ひだりと みぎを いっしょに のせました。','みぎの おさらが さがりました。','この いれものは みぎが おもいです。']
 ][mode]
 if(alt)lines.splice(1,3,...[
  ['コップ 1ぱいに しるしを ひとつ。','ひだりは しるしが ふたつ。','みぎは しるしが ひとつ おおいね。'],
  ['そこを そろえます。','おなじ ながさの ぼうを つなぎます。','ひだりが ぼう いっぽんぶん たかいね。'],
  ['おなじ はかりで ひとつずつ はかります。','ひだりは めもりが ふたつ。','みぎは めもりが みっつです。']
 ][mode])
 return lines.map((s,k)=>{
  let art=word(200,25,['かさ','たかさ','おもさ'][mode],22)
  const pan=!tall&&!fill&&!alt, tilt=pan&&k>=3
  if(tall&&k)art+=line(37,165,363,165,ink)
  if(pan&&k){
   art+=line(200,168,200,189)+line(170,189,230,189)+line(110,tilt?154:168,290,tilt?182:168,navy,6)
  }
  for(const i of [0,1]){
   const x=i?290:110,w=i?72:32,h=i?80:120,m=i+2,show=k>=2+i
   const y=pan?(k<2?141:tilt?(i?178:151):165):!fill&&!tall?150:tall&&!k?(i?145:180):165
   const factor=!tall&&!fill ? .75 : 1
   art+=at('jug56-'+i,x,y,vessel(0,0,w*factor,h*factor,fill&&show?h:0,fill&&k===2+i?{from:0,by:m}:''))
   if(fill&&k){
    if(show)art+=afterMotion(k===2+i?1600:0,word(x,191,i?'3ばい':'2はい',19))
    if(show&&alt)art+=many(m,j=>step48(j*3,box(x+43,142-j*30,22,22,waterBlue,navy,3)))
   }else if(tall&&k>=2){
    if(alt)art+=many(3-i,j=>step48(j*2,box(x+42,125-40*j,15,40,gold45,ink,2)))
    else art+=line(x-51,165,x-51,165-h,sea,5)+many(h/10+1,j=>line(x-51,165-10*j,x-43,165-10*j,sea,2))
   }else if(pan&&k)art+=at('pan56-'+i,x,k<2?165:y,line(-44,0,44,0,ink,5))
   else if(!tall&&!fill&&alt&&k)art+=box(x-56,150,112,39,shade47,ink,6)+many(4,j=>box(x-44+22*j,158,21,22,show&&j<m?gold45:'white',ink,1))
   if(fill&&show)art+=many(m-1,j=>afterMotion(k===2+i?1600:0,line(x-w/2,165-(j+1)*h/m,x+w/2,165-(j+1)*h/m,navy,2,'stroke-dasharray="5 4"')))
  }
  if(fill&&k)art+=vessel(200,97,32,60,60)+word(200,122,'1ぱい',18)
  if(tall&&k>=3)art+=line(43,85,353,85,orange45,2,'stroke-dasharray="6 5"')
  return say56(s,art+(k===4?result51(['みぎが おおい','ひだりが たかい','みぎが おもい'][mode]):''))
 })
}

function innercardStory([n,a,r,left],alt){
 const total=n-r,x=total-a
 const eq=t=>n+' −（'+(left?t+'＋'+a:a+'＋'+t)+'）＝ '+r
 const lines=[
  n+'まいから、赤と 青の カードを 取ります。',
  'のこった '+r+'まいを よけます。',
  n+'−'+r+'＝'+total+'。これが 取った ぜんぶです。',
  'その 中から 赤の '+a+'まいを よけます。',
  total+'−'+a+'＝'+x+'。青は '+x+'まいです。']
 const w=22,p=200-n*w/2
 return lines.map((s,k)=>{
  let art=word(200,29,eq(k===4?x:'□'),23)
  const part=(id,i,len,label,c,y)=>{
   const inner=alt?box(0,0,len*w,36,c,ink,1):many(len,j=>box(w*j+1,0,19,36,c,ink,3))
   return at('cards56-'+id,p+w*i,y,inner+word(w*len/2,59,label,18))
  }
  if(k<2)art+=part('taken',0,total,k?'とった':'',shade47,74)
  else{
   art+=line(p,65,p+w*total,65,sea,4)+word(p+w*total/2,55,'とった '+total+'まい',18,sea)
   art+=part('known',left?x:0,a,'赤 '+a,'#ffadae',k>=3?128:74)
   art+=part('hidden',left?0:a,x,'青 '+(k===4?x:'□'),'#8acbff',74)
  }
  art+=part('rest',total,r,k?'のこり '+r:'',k?'#fff':shade47,k?128:74)
  if(k===0)art+=word(200,155,'はじめ　'+n+'まい')
  if(k===2)art+=result51(n+' − '+r+' ＝ '+total)
  if(k===4)art+=result51(total+' − '+a+' ＝ '+x)
  return say56(s,art)
 })
}
function restorecheckStory([n,a,r],alt){
 const sum=r+a,fit=sum===n,w=Math.min(20,348/Math.max(n,sum)),p=200-w*Math.max(n,sum)/2
 const lines=[
  n+'から '+a+'を 引いた 答えが '+r+'で 合うか 確かめます。',
  '残りと した '+r+'を 置きます。',
  '引いた '+a+'を 足して もどします。',
  r+'＋'+a+'＝'+sum+'。元の '+n+'と 比べます。',
  fit?'元の 数に もどりました。答えは '+r+'です。':sum+'では ひとつ 多いね。残りは '+(n-a)+'です。']
 return lines.map((s,k)=>{
  let art=word(200,26,n+' − '+a+'　答えの 予想 '+r,20)
  const draw=(m,c)=>alt?box(0,0,w*m,34,c,ink,1):many(m,i=>box(w*i,0,w,34,c,ink,2))
  art+=at('original56',p,57,draw(n,shade47))+word(p+n*w/2,49,'もと '+n,18)
  art+=line(p+n*w,54,p+n*w,154,navy,2,'stroke-dasharray="4 4"')
  if(k)art+=at('rest56',p,114,draw(r,aqua45)+box(w*r/2-14,4,28,26,'white','none',4)+word(w*r/2,24,r,19))
  if(k)art+=at('return56',p+w*r,k===1?166:114,draw(a,gold45)+box(w*a/2-14,4,28,26,'white','none',4)+word(w*a/2,24,a,19))
  if(k>=3)art+=word(200,178,r+' ＋ '+a+' ＝ '+sum,22)
  if(k===4&&!fit)art+=box(p+n*w,114,w,34,'none',orange45,2)
  if(k===4)art+=result51(fit?n+' − '+a+' ＝ '+r:'1つ 多い　'+(n-a)+' ＋ '+a+' ＝ '+n)
  return say56(s,art)
 })
}
