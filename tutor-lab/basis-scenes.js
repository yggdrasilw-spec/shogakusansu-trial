// The same scale is used for every length within a view.
const compare65={
 namebase:['もとの ひも','中くらい','長い','短い'],
 countunits:['12 cmを くらべる','3 cmずつ','6 cmずつ','4 cmずつ'],
 bluepart:['全部が 1','3/10','5/10','10/10','6/20']
}
function tell65(s,g){
 const v=s.replaceAll('0.1','レイテンイチ').replaceAll('何倍','なんばい').replaceAll('長さ','ながさ').replaceAll('8 を','ハチ を').replaceAll('8 で','ハチ で').replaceAll('アを','アヲ').replaceAll('イを','イヲ').replaceAll('ウを','ウヲ')
  .replaceAll('1本','いっぽん').replaceAll('2本分','にほんぶん').replaceAll('1つ分','ひとつぶん').replaceAll('1つ','ひとつ').replaceAll('何こ分','なんこぶん')
  .replaceAll('8 cm','ハチセンチ').replaceAll('cm','センチ').replaceAll('1倍','いちばい').replaceAll('倍','ばい')
  .replaceAll('こ分','こぶん').replaceAll('1組','ひとくみ').replaceAll('10組','じゅっくみ')
  .replaceAll('10こ','じゅっこ').replaceAll('4こ','よんこ').replaceAll('2こ','にこ').replaceAll('1こ','いっこ')
  .replaceAll('0.1','レイテンイチ').replaceAll('0.3','レイテンサン').replaceAll('0.5','レイテンゴ')
  .replaceAll('÷','わる').replaceAll('＝','ワ').replaceAll('は ','ワ ').replaceAll('は、','ワ、')
  .replace(/\d+/g,n=>number51(+n))
 return {...frame(s,g,v),reveal48:true}
}
function namebaseStory([ref,target],alt){
 const names=['ア','イ','ウ'],sizes=[4,8,16],base=sizes[ref],amount=sizes[target],a=names[ref],b=names[target],r=amount/base
 const steps=[
  a+'を もとに、'+b+'の 長さを くらべるよ。',
  '「'+a+'を もとに」と あるから、'+a+'の '+base+' cmが 1倍だよ。',
  alt?'上の 長さと 下の 倍を、たてに そろえるよ。':'くらべるのは '+b+'。もう 1本は 使わないよ。',
  r===.5?b+'は '+a+'の 半分。1倍の 半分は 0.5倍だよ。':b+'は '+a+'が 2本分。だから 2倍だよ。',
  'もとを 決めてから、'+amount+' を '+base+' で わるよ。']
 return steps.map((s,k)=>{
  let g=word(200,24,a+'を もとに　'+b+'を くらべる',21)
  if(!alt){
   for(let j=0;j<3;j++){
    const y=39+j*52,focus=j===ref&&k>=1,cmp=j===target&&k>=2
    if(k>=2&&j!==ref&&j!==target)continue
    const width=13*sizes[j]
    g+=word(22,y+22,names[j],21)+box(44,y,width,31,focus?aqua45:cmp?'#ffebbd':'#f3f6fb',focus?sea:cmp?ochre61:navy,3)
    g+=word(294,y+22,sizes[j]+'cm',18)
    if(focus||cmp)g+=word(358,y+22,focus?'1倍':k<3?'比べる':r+'倍',18,focus?sea:ochre61)
   }
   if(k>=2)g+=at('unit65',44,39+52*(k===2?ref:target),
    box(0,-3,13*base,37,'none',sea,1,dash23))
   if(k>=3)g+=line(44+13*Math.min(base,amount),38,44+13*Math.min(base,amount),175,ink,2,dash23)
  }else{
   const x=n=>65+n*18
   for(const y of [87,145])g+=line(x(0),y,x(16),y,navy)+word(27,y+6,y===87?'cm':'倍',18)
   for(const n of [0,4,8,16]){
    const j=sizes.indexOf(n),tone=n===base&&k?sea:n===amount&&k>=2?ochre61:navy
    g+=line(x(n),80,x(n),94,tone)+word(x(n),71,n,20,tone)
    if(n)g+=word(x(n),49,names[j],18,tone)
    if(n===0||n===base&&k>=1||n===amount&&k>=2){
     g+=line(x(n),93,x(n),151,tone,2,dash23)
     if(!n||n===base||k>=3)g+=word(x(n),177,n/base,22,tone)
    }
   }
  }
  return tell65(s,g+result51(!k?'文の「もと」を 見る':k<=2?a+' の '+base+' cm が 1倍':k===3?b+' は '+a+' の '+r+'倍':amount+' ÷ '+base+' ＝ '+r+'倍'))
 })
}
function countunitsStory([unit],alt){
 const n=12/unit,d=12-unit
 const steps=alt?[
 '12 cmの ひもを、'+unit+' cmずつに 分けるよ。',
 '左から '+unit+' cmで 1つ分だよ。',
 '同じ 長さずつ、しるしを つけるよ。',
 '切った ひもを 重ねると、どれも '+unit+' cm。'+n+'こ分だね。',
 '12 ÷ '+unit+' ＝ '+n+'。だから '+n+'倍だね。'
 ]:[
 '12 cmは '+unit+' cmの 何倍かを 見るよ。',
 'はしを そろえると、はみ出した 長さは '+d+' cm。これは 差だよ。',
 '倍を 見るときは、はじめの '+unit+' cmも 入れるよ。',
 unit+' cmが '+n+'こ分。12 cmぜんぶを 数えたよ。',
 '長さの 差は '+d+' cm。何倍かは '+n+'倍だよ。']
 return steps.map((s,k)=>{
  const x=44,w=26*unit
  let g=word(200,25,'ぜんぶで 12 cm',21)
  if(alt){
   for(let i=0;i<n;i++){
    const split=k>=3
    g+=at('cut65-'+i,split?120:x+w*i,split?36+39*i:68,box(0,0,w,31,k>=2||k&&i===0?aqua45:'#eef2f6',k>=2||k&&i===0?sea:'#eef2f6',0))
    if(split)g+=word(85,59+39*i,i+1,18)
   }
   if(k<3)g+=box(x,68,312,31,'none',ink,1)
   if(k===1||k===2)g+=many(k===1?1:n-1,j=>line(x+(j+1)*w,57,x+(j+1)*w,118,ochre61,3,dash23))
   if(k===1||k===2)g+=word(x+w/2,145,unit+' cm',19,sea)
   if(k>=3)g+=word(333,61,unit+' cm',19,sea)
  }else{
   g+=box(x,39,312,32,'#edf6ff',navy,2)+box(x,92,w,32,aqua45,sea,2)
   if(k===1)g+=box(x+w,39,312-w,32,'#ffe9c4',ochre61,2)+line(x+w,71,x+w,126,ink,2,dash23)+word(x+w+(312-w)/2,112,'差 '+d+' cm',21,ochre61)
   if(k>=2)g+=many(k===2?1:n,i=>at('stack65-'+i,x+i*w,39,box(0,0,w,32,i%2?'#eaf3ff':aqua45,sea,1)+word(w/2,23,i+1,19)))
   g+=word(x+w/2,158,unit+' cm',20,sea)
  }
  return tell65(s,g+result51(k===0?'もとは '+unit+' cm':k===1&&!alt?'12 − '+unit+' ＝ '+d+' cm':k<=2?unit+' cmが 1つ分':k===3?n+'こ分':'12 ÷ '+unit+' ＝ '+n+'倍'))
 })
}
function bluepartStory([total,blue],alt){
 const size=total/10,m=blue/size,r=blue/total
 const steps=[
  'カードは 全部で '+total+'まい。青は '+blue+'まいだよ。',
  '青も 入れた 全部を 1倍に するよ。',
  alt?'上が 枚数、下が 倍。どちらも 10こに 分けるよ。':'10組に 分けると、'+size+'まいが 0.1倍だよ。',
  '青は 0.1倍が '+m+'こ分。'+r+'倍だね。',
  '青の '+blue+'まいを、全部の '+total+'まいで わるよ。']
 return steps.map((s,k)=>{
  const x=40,w=32,c=i=>x+i*w
  let g=word(200,24,'全部 '+total+'まい　青 '+blue+'まい',21)
  if(alt){
   for(const y of [81,146])g+=line(x,y,c(10),y,y===81?navy:sea,3)
   for(const j of k>=2?[0,1,2,3,4,5,6,7,8,9,10]:[0,10]){
    for(const y of [81,146])g+=line(c(j),y-6,c(j),y+6,ink,2)
    if(j===0||j===10||j===1||j===m&&k>=3){
     g+=word(c(j),63,j*size,19)
     if(k>=1)g+=word(c(j),176,j/10,19,sea)
    }
   }
   if(k)g+=line(c(10),87,c(10),140,sea,3,dash23)
   if(k>=3)g+=line(x,81,c(m),81,navy,7)+line(c(m),81,c(m),146,navy,3,dash23)+line(x,146,c(m),146,navy,7)
   g+=word(14,87,'枚',17)+word(14,152,'倍',17)
  }else{
   if(k>=1)g+=box(32,41,336,96,'#f2faf6',sea,6)
   for(let i=0;i<total;i++){
    const isBlue=i<blue,j=Math.floor(i/size)
    g+=at('card65-'+i,c(j)+16,89+(i%size-(size-1)/2)*37,box(-12,-16,24,32,isBlue?navy:'white',navy,3)+(isBlue?word(0,6,'青',16,'white'):''))
   }
   if(k>=2)g+=many(9,j=>line(c(j+1),45,c(j+1),133,sea,1.5,dash23))
   if(k>=3)g+=box(x,48,32*m,82,'none',ochre61,3)
   if(k>=1)g+=word(200,172,k===1?'全部で 1倍':k===2?size+'まいで 0.1倍':'青は '+r+'倍',22,k>=3?ochre61:sea)
  }
  return tell65(s,g+result51(!k?'青を 全部と くらべる':k===1?total+'まいが 1倍':k===2?'1 ÷ 10 ＝ 0.1':k===3?'0.1 × '+m+' ＝ '+r:blue+' ÷ '+total+' ＝ '+r+'倍'))
 })
}
