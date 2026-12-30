const compare68={
 everybox:['取る 場所','どれも 1','左だけ 1','どれも 2'],
 pricecard:['値を 入れる','6 × 3','6 × 4','5 × 4']
}
function tell68(s,g){
 const v=s.replaceAll('cm²','平方センチメートル').replaceAll('1箱','ヒトハコ').replaceAll('3箱','サンハコ').replaceAll('18円','ジュウハチエン')
  .replaceAll('1こ','いっこ').replaceAll('1行','いちぎょう').replaceAll('行','ぎょう').replaceAll('箱','はこ').replaceAll('分を','ぶんを').replaceAll('分は','ぶんワ')
  .replaceAll('円','えん').replaceAll('横','よこ').replaceAll('方眼','ほうがん').replaceAll('は、','ワ、').replaceAll('は ','ワ ')
  .replaceAll('×','かける').replaceAll('−','ひく').replaceAll('＝','ワ').replace(/\d+/g,n=>number51(+n))
 return {...frame(s,g,v),reveal48:true}
}
function everyboxStory([n,t,m,all],alt){
 const after=j=>all||j===0?n-t:n,total=n*m-(all?t*m:t)
 const expr=all?'（'+n+' − '+t+'）× '+m:n+' × '+m+' − '+t
 const words=[
  'カードが '+n+'まいずつ、'+m+'箱に 入っているよ。',
  (all?'どの 箱からも ':'左の 箱からだけ ')+t+'まい 取るよ。',
  alt?'残りを 帯で くらべるよ。'+(all?'同じ 長さだね。':'左だけ 短いね。'):all?'どの 箱も、残りは '+(n-t)+'まいずつ。':'残りは '+(n-t)+'まい、'+n+'まい、'+n+'まい。そろわないね。',
  all?'1箱の 残りを、かっこで まとめて 3倍するよ。':'取ったのは 1まいだけ。はじめの 全部から 1まい 引くよ。',
  all?'残りは '+(n-t)+'まいずつ、3箱で '+total+'まいだよ。':'全部で '+(n*m)+'まいから 1まい 引いて、残りは '+total+'まいだよ。']
 return words.map((s,k)=>{
  let g=word(200,26,!k?'はじめ':(all?'どの 箱からも':'左の 箱だけ')+'　'+t+'まい 取る',21)
  for(let j=0;j<m;j++){
   const x=80+120*j,left=k<2?n:after(j)
   if(!alt)g+=box(x-54,82,108,69,'#eff8ff',navy,4)
   else g+=line(x-52,154,x+52,154,navy,3)
   for(let i=0;i<n;i++){
    const take=k>0&&i>=after(j),out=take&&k>=2
    const dx=alt?0:19*(i-(n-1)/2),y=out?54:alt?146-i*17:116
    if(out&&k>=3)continue
    g+=at('unit68-'+j+'-'+i,x+dx+(alt&&out?(i-after(j)-(t-1)/2)*42:0),y,
     alt?box(out?-19:-30,-9,out?38:60,18,take?'#ffce86':aqua45,take?ochre61:sea,1):
     box(-8,-14,16,28,take?'#ffce86':aqua45,take?ochre61:sea,2))
   }
   g+=word(x,179,left+'まい',20,navy)
  }
  return tell68(s,g+result51(!k?n+' × '+m+' ＝ '+n*m+'まい':k===1?'色を つけた 分を 取る':k===2?Array.from({length:m},(_,j)=>after(j)).join(' ＋ '):k===3?expr:expr+' ＝ '+total+'まい'))
 })
}
function pricecardStory([price,count,owned],alt){
 const amount=price*count
 const steps=alt?[
  '今度は 長方形の 面積。1マスは 1 cm² だよ。',
  '横に '+price+'マス。1行に '+price+'マス あるよ。',
  'たてに '+count+'行。どの 行にも 同じ 数の マスが あるよ。',
  '横の 数に 行の 数を かけるよ。'+price+' × '+count+' だね。',
  '面積は '+amount+' cm²。代金と 同じ 数でも、単位は ちがうね。'
 ]:[
  '1こ '+price+'円の シールを '+count+'こ 買うよ。',
  'すでに 持っている '+owned+'こは、今は 買わないよ。',
  '今 買う '+count+'こに、'+price+'円ずつ かかるよ。',
  '1この ねだんに、今 買う 数を かけるよ。',
  '代金は '+amount+'円。持っていた 分は 入れないよ。']
 return steps.map((s,k)=>{
  let g=word(200,24,alt?'面積 ＝ 横 × たて':'代金 ＝ 1この ねだん × 買う 数',20)
  if(alt){
   const left=200-price*15
   for(let j=0;j<count;j++)for(let i=0;i<price;i++){
    const lit=k>1||k&&j===0
    g+=at('area68-'+j+'-'+i,left+i*30,60+j*30,box(0,0,30,30,lit?(j?'#d8ecff':aqua45):'white',lit?navy:'#89a1ac',0))
   }
   if(k)g+=word(200,52,price+'マス',18,sea)
   if(k>=2)g+=word(336,60+count*15+6,count+'行',20,navy)
  }else{
   g+=word(65,63,'手もち',19)+word(246,63,'今 買う　'+count+'こ',20,sea)
   g+=box(15,78,100,74,'#f1f5f9',ink,4)+box(133,78,251,74,'#edfbf4',sea,4)
   const sticker=(i,x,old)=>at('seal68-'+i,x,115,oval67(0,0,19,19,old&&k?'white':'#ffda8b',old&&k?'#98a7b1':ochre61)+word(0,7,'★',18,old&&k?'#98a7b1':ochre61))
   for(let i=0;i<owned;i++)g+=sticker(i,65+(i-(owned-1)/2)*44,true)
   for(let i=0;i<count;i++){
    let x=258+(i-(count-1)/2)*60
    g+=sticker(i+owned,x,false)
    if(k>=2)g+=at('price68-'+i,x,179,word(0,0,price+'円',20,sea))
   }
   if(k===1)g+=word(65,178,'入れない',18)
  }
  const pair=price+' × '+count
  return tell68(s,g+result51(k===4?pair+' ＝ '+amount+(alt?' cm²':'円'):k===3?pair:k===2?Array(count).fill(price).join(' ＋ '):alt?'1マス ＝ 1 cm²':'1こ '+price+'円'))
 })
}
