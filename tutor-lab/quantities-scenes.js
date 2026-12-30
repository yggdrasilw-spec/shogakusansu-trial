// Match the given quantity to its role before calculating.
const compare64={
 beadformula:['式の 読み方','3こずつ','4こずつ','ばらが 2こ'],
 rimback:['円周から 直径へ','12.56cm','21.98cm','31.4cm'],
 predictpath:['同じ 速さで','5秒後','8秒後','速さを かえる']
}
function tell64(s,art){
 const spoken=s.replaceAll('上も 下も','ウエモ シタモ').replaceAll('3.14','サンテンイチヨン').replaceAll('21.98cm','ニジュウイッテンキュウハチ、センチメートル').replaceAll('21.98','ニジュウイッテンキュウハチ').replaceAll('3つ分','みっつぶん').replaceAll('2つ','ふたつ').replaceAll('かける 8','かける ハチ').replaceAll('玉の 数','玉の かず').replaceAll('8秒','ハチびょう').replaceAll('1袋','ひとふくろ').replaceAll('2袋','ふたふくろ').replaceAll('3袋','さんぶくろ')
 .replaceAll('3本','さんぼん').replaceAll('1周','いっしゅう').replaceAll('袋','ふくろ').replaceAll('1こ','いっこ').replaceAll('1つ','ひとつ').replaceAll('は ','ワ ').replaceAll('は、','ワ、')
 .replaceAll('分の','ぶんの').replaceAll('秒','びょう').replaceAll('速さ','はやさ').replaceAll('進み','すすみ')
 .replaceAll('cm','センチメートル').replaceAll('m','メートル').replaceAll('円周','えんしゅう').replaceAll('直径','ちょっけい')
 .replaceAll('×','かける').replaceAll('÷','わる').replaceAll('＋','たす').replaceAll('＝','ワ')
 .replace(/\d+\.\d+/g,t=>{const [n,d]=t.split('.');return number51(+n)+'てん'+[...d].map(i=>number51(+i)).join('')})
 .replace(/\d+/g,n=>number51(+n))
 return {...frame(s,art,spoken),reveal48:true}
}
function beadformulaStory([per,count,extra],alt){
 const sum=per*count+extra
 const words=alt?[
  '式から 玉を 並べて みよう。',
  'はじめの '+per+'は、1袋に 入る 玉の 数。',
  'かける '+count+'。同じ 長さの 帯を '+count+'本 つなげるよ。',
  'たす '+extra+'。袋に 入れない 玉も つなげるよ。',
  '帯を 合わせて '+sum+'こ。ばらは 1回だけ たすよ。'
 ]:[
  '袋の 中と、外の 玉を 分けて 見よう。',
  '1袋に '+per+'こ。どの 袋も 同じ 数だね。',
  '袋は '+count+'袋。袋の 中は '+per+' かける '+count+' だよ。',
  '外の '+extra+'こは、まとめて さいごに たすよ。',
  '袋の 中の '+(per*count)+'こと、ばらの '+extra+'こで、'+sum+'こ。']
 return words.map((s,k)=>{
  let g=''
  const expr=per+' × '+count+' ＋ '+extra
  if(!alt){
   for(let j=0;j<count;j++){
    const x=57+90*j
    if(k===1&&j===0)g+=box(x-44,41,88,96,'#fff2c8',ochre61)
    g+=box(x-38,48,76,82,'white',sea,18)+line(x-23,48,x+23,48,ink,4)
    g+=many(per,i=>at('in64-'+j+'-'+i,x+31*(i%2)-15,74+31*Math.floor(i/2),ball(12,sea)))
   }
   g+=word(147,30,k===1?'1袋に '+per+'こ':count+'袋',22)
   if(k>=2)g+=line(19,145,275,145,sea,4)+word(147,174,per+' × '+count,23)
   if(k>=3)g+=box(304,47,83,83,'#fff5d4',ochre61)
   g+=word(345,30,'ばら',21,ochre61)+many(extra,j=>at('out64-'+j,345,89+32*(j-(extra-1)/2),ball(12,sun)))
   if(k>=3)g+=word(345,174,'＋ '+extra,23,ochre61)
  }else{
   const unit=24,left=200-sum*unit/2
   g+=word(200,38,expr,28)
   if(k>=1)g+=many(k===1?1:count,j=>at('strip64-'+j,left+j*per*unit,92,box(0,0,per*unit,37,aqua45,sea,0)+many(per,i=>dot22(12+unit*i,18,7,sea))+word(per*unit/2,-10,'1袋',19)))
   if(k>=3)g+=at('loose64',left+per*count*unit,92,box(0,0,extra*unit,37,'#ffeabd',ochre61,0)+many(extra,i=>dot22(12+unit*i,18,7,sun))+word(extra*unit/2,-10,'ばら',18,ochre61))
   if(k===4)g+=line(left,147,left+unit*sum,147,navy,4)+word(200,176,sum+'こ',22)
  }
  return tell64(s,g+result51(k===0?'袋の 中 と ばら':k===1?'1袋分は '+per+'こ':k===2?per+' × '+count+' ＝ '+per*count:expr+(k===4?' ＝ '+sum:'')))
 })
}
function rimbackStory([d],alt){
 const length=314*d/100,D=11*d,R=D/2,L=Math.PI*D,x=200-L/2
 const words=alt?[
  '円周は '+length+'cm。円周率は 3.14と するよ。',
  '直径を 3.14倍すると、円周に なるね。',
  '円周から もどるときは、3.14で わるよ。',
  length+' わる 3.14 で、直径は '+d+'cm。',
  d+' に 3.14を かけると、元の '+length+'cmに もどるね。'
 ]:[
  '糸で 円の ふちを 1周。円周は '+length+'cm。',
  '糸を のばすと、直径の 3つ分より 少し 長いね。',
  '直径の 約3.14倍が 円周だよ。',
  '1つ分の 直径に もどすので、円周を 3.14で わるよ。',
  '中心を 通る 直径は '+d+'cm。半径の 2倍だよ。']
 return words.map((s,k)=>{
  let g=''
  if(alt){
   const arrow=(x,y,dir,color)=>line(x,y,x+dir*100,y,color,4)+line(x+dir*100,y,x+dir*89,y-9,color,4)+line(x+dir*100,y,x+dir*89,y+9,color,4)
   g+=box(10,61,121,76,'#eff6fc',navy)+box(268,61,122,76,'#e6f9f1',sea)
   g+=word(70,89,'直径',21)+word(70,119,k>=3?d+' cm':'□ cm',22)+word(329,89,'円周',21,sea)+word(329,119,length+' cm',20,sea)
   if(k>=1)g+=arrow(150,72,1,sea)+word(200,49,'× 3.14',22,sea)
   if(k>=2)g+=arrow(250,128,-1,ochre61)+word(200,163,'÷ 3.14',22,ochre61)
  }else{
   g+=ring24(200,62,R,k?ink:sea)+dot22(200,62,4,ink)
   if(k===4)g+=line(200,62,200,62-R,sea,4)+word(83,49,'半径 '+d/2+' cm',19,sea)
   if(k===0)g+=word(200,158,'円周 '+length+' cm',24,sea)
   if(k)g+=line(x,125,x+L,125,sea,5,sweep24)+line(x+3*D,150,x+L,150,callout,6)
   if(k>=1)g+=many(3,j=>at('diam64-'+j,k>=3&&j===0?200-R:x+j*D,k>=3&&j===0?62:150,line(0,0,D,0,j?navy:ochre61,5)+many(2,i=>line(i*D,-7,i*D,7,navy,2))))
   if(k>=3)g+=line(x,150,x+D,150,navy,2,dash23)
   if(k>=1)g+=word(200,185,k===1?'直径 3つ分 と 少し':'直径の 約 3.14倍',20)
   if(k>=3)g+=word(316,68,k===3?'直径':d+' cm',22,ochre61)
  }
  return tell64(s,g+result51(k===0?'円周から 直径へ':k===1&&!alt?'円周 '+length+' cm':k<3?(alt&&k===2?'円周 ÷ 3.14':'直径 × 3.14 → 円周'):alt&&k===4?d+' × 3.14 ＝ '+length+' cm':length+' ÷ 3.14 ＝ '+(k===3&&!alt?'直径':d+' cm')))
 })
}
function predictpathStory([rate,t],alt){
 const known=rate*2,total=rate*t
 const words=[
  '車が 同じ 速さで 進みます。2秒で '+known+'mです。',
  alt?'秒も 道のりも、2で わるよ。':'2秒分を 同じ 長さに 2つに 分けるよ。',
  known+' わる 2で、1秒に '+rate+'m 進みます。',
  alt?'1秒の ところから、上も 下も '+t+'倍するよ。':t+'秒なら、'+rate+'mずつ '+t+'回分です。',
  rate+' かける '+t+'で、'+t+'秒後は '+total+'mです。']
 return words.map((s,k)=>{
  let g=''
  if(alt){
   g+=word(200,26,'同じ 速さで 進む 車',20)
   const col=(x,top,bottom,hot)=>box(x,42,86,92,hot?'#fff2c8':'white',hot?ochre61:navy,2)+line(x,88,x+86,88)+word(x+43,74,top,21)+word(x+43,121,bottom,21)
   g+=col(28,'秒','m',false)+at('known64',k?86:0,0,col(114,2,known,k===0))
   if(k>=1)g=col(114,1,k>=2?rate:'□',k<3)+g
   if(k>=3)g+=col(286,t,k===4?total:'□',true)
   if(k>=1)g+=word(200,174,k<=2?'← 上も 下も ÷ 2':'1秒から 上も 下も × '+t,20,ochre61)
  }else{
   const u=rate*10,n=k<3?2:t,px=i=>36+u*i
   g+=word(264,26,'同じ 速さで 進む 車',20)
   g+=line(36,123,364,123,ink,3)+word(36,158,'0',20)
   g+=at('car64',px(n),69,box(-24,-17,48,24,sun,ink,6)+box(-11,-29,22,12,aqua45,ink,2)+dot22(-13,10,6,ink)+dot22(13,10,6,ink))
   g+=k===0?box(36,93,2*u,29,aqua45,sea,0):many(n,i=>box(px(i),93,u,29,i%2?'#d7e9fd':aqua45,sea,0))
   if(k>=1)g+=many(n,i=>word(px(i+1),155,i+1,18))
   else g+=word(px(2),155,2,19)
   g+=word(px(n)+20,156,'秒',18)
   if(k>=2)g+=many(n,i=>word(px(i)+u/2,115,rate,17))
   if(k)g+=word(200,184,k>=2?'1ます '+rate+' m':'2秒で '+known+' m',20)
  }
  return tell64(s,g+result51(k===0?'2秒で '+known+' m':k===1?known+' ÷ 2':k===2?known+' ÷ 2 ＝ '+rate+' m':rate+' × '+t+(k===4?' ＝ '+total+' m':'')))
 })
}
