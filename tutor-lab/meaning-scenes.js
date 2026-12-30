// A group is counted only after the same number has been placed in each dish.
const compare66={
 fairtray:['そろえた あと','3こずつ','4こずつ','4皿に'],
 provearea:['右の 紙','4 × 3','5 × 3','3 × 4'],
 matchscale:['比べる 量','170 cm','200 cm','135 秒']
}
function tell66(s,g){
 const t=s.replaceAll('cm²','平方センチメートル').replaceAll('cm','センチメートル').replaceAll(' m','メートル')
  .replaceAll('皿分','さらぶん').replaceAll('2 分','ニフン').replaceAll('1皿','ひとさら').replaceAll('2皿','ふたさら').replaceAll('3皿','さんさら').replaceAll('4皿','よんさら').replaceAll('皿','さら')
  .replaceAll('1こ','いっこ').replaceAll('2つ','ふたつ').replaceAll('1マス','ひとます').replaceAll('1行','いちぎょう').replaceAll('行','ぎょう')
  .replaceAll('1分','いっぷん').replaceAll('2分','にふん').replaceAll('60秒','ろくじゅうびょう').replaceAll('は、','ワ、').replaceAll('は ','ワ ')
  .replaceAll('×','かける').replaceAll('＝','ワ').replace(/\d+/g,n=>number51(+n))
 return {...frame(s,g,t),reveal48:true}
}
function fairtrayStory([each,groups],alt){
 const total=each*groups
 const lines=[
  'あめは 全部で '+total+'こ。はじめは、皿ごとに 数が ちがうよ。',
  alt?'左の 列が 高いね。上の 1こを、となりへ 移すよ。':'左の 皿から 1こ、となりの 皿へ 移すよ。',
  alt?'どの 列も '+each+'こ。高さが そろったよ。':'これで どの 皿にも '+each+'こずつ。全部の 数は 同じだよ。',
  '1皿に '+each+'こ。それが '+groups+'皿分 あるよ。',
  '1皿の 数に 皿の 数を かけるよ。'+each+' × '+groups+' ＝ '+total+'。']
 return lines.map((s,k)=>{
  const x=i=>200+(i-(groups-1)/2)*90
  let g=word(200,24,k===1?'1こだけ　となりへ →':k<3?'あめは 全部で '+total+'こ':each+'こずつ　'+groups+'皿',21)
  for(let i=0;i<groups;i++){
   const n=each+(k<2?i===0?1:i===1?-1:0:0),em=k===3&&!i
   if(!alt)g+='<ellipse cx="'+x(i)+'" cy="100" rx="41" ry="55" fill="'+(em?aqua45:'#edf4fb')+'" stroke="'+(em?sea:navy)+'" stroke-width="2"/>'
   else g+=line(x(i)-35,151,x(i)+35,151,navy,3)
   for(let j=0;j<n;j++){
    const moving=(i===0&&k<2&&j===each)||(i===1&&k>=2&&j===each-1)
    const dx=alt?0:j===4?0:j%2*33-16.5,dy=alt?139-j*22:j===4?60:128-Math.floor(j/2)*36
    const tone=moving&&(k===1||k===2)?ochre61:navy
    const sweet=alt?box(-12,-9,24,18,tone,tone,2):
     '<circle r="11" fill="'+tone+'"/>'+line(-6,-3,3,-7,'white',3)
    g+=at(moving?'sweet66-share':'sweet66-'+i+'-'+j,x(i)+dx,dy,sweet)
   }
   g+=word(x(i),179,n+'こ',20,em?sea:navy)
  }
  if(alt&&k>=2)g+=line(x(0)-34,150-each*22,x(groups-1)+34,150-each*22,sea,2,dash23)
  return tell66(s,g+result51(k<2?'まだ 数が ちがう':k===2?'どれも '+each+'こ':k===3?Array(groups).fill(each).join(' ＋ '):each+' × '+groups+' ＝ '+total+'こ'))
 })
}
// Both pieces of paper use one common square. Repacking never adds a tile.
function proveareaStory([w,h,v,t],alt){
 const a=w*h,b=v*t,same=a===b
 return [
  '紙の 広さは、同じ 大きさの マスで くらべるよ。',
  '1マスは 1 cm²。左は 1行に '+w+'マス、'+h+'行で '+a+'マス。',
  '右は 1行に '+v+'マス、'+t+'行で '+b+'マス。',
  alt?'右の マスを、左と 同じ '+w+'マスずつに 並べ直すよ。':(same?'辺の 長さが ちがっても、マスの 数は 同じだね。':'横と たてを 足すと どちらも 8。でも マスの 数は ちがうよ。'),
  same?'どちらも '+a+' cm²。だから、広さは 同じだよ。':'右の ほうが '+(b-a)+'マス 多いから、'+(b-a)+' cm² 広いよ。'
 ].map((s,k)=>{
  let g=word(200,24,!k?'2まいの 紙':alt&&k>=3?'同じ 幅に 並べ直す':'1マス ＝ 1 cm²',21)
  for(const [side,x,width,height] of [['a',104,w,h],['b',296,v,t]]){
   const left=side==='a',lit=k>=(left?1:2),cols=alt&&k>=3?w:width,n=width*height
   const start=x-14*cols,top=42
   if(!lit)g+=box(start,top,width*28,height*28,'#edf4fb',navy,0)
   else for(let i=0;i<n;i++){
    const color=alt&&k>=3&&!left&&i>=a?'#ffda9c':i<width&&k===(left?1:2)?aqua45:'#e0efff'
    g+=at('tile66-'+side+i,start+i%cols*28,top+28*Math.floor(i/cols),box(0,0,28,28,color,navy,0))
   }
   g+=word(x,180,lit&&alt&&k>=3?n+'マス':lit?width+' × '+height+' ＝ '+n:width+' cm と '+height+' cm',20,lit?sea:ink)
  }
  return tell66(s,g+result51(k===4?(same?'同じ 広さ　'+a+' cm²':'右が '+(b-a)+' cm² 広い'):k===3?a+'マス と '+b+'マス':k?'1行分 × 行の 数':'横と たての 長さ'))
 })
}
function matchscaleStory([n,step,r],alt){
 const meter=step===100,large=meter?'m':'分',small=meter?'cm':'秒',total=n*step
 const left=n+' '+large,right=r+' '+small,answer=total===r?'同じ':total>r?'上が 長い':'下が 長い'
 return [
  '上は '+left+'、下は '+right+'。単位が ちがうね。',
  '1 '+large+' は '+step+' '+small+'。'+(alt?'同じ 位置を 上と 下で 読むよ。':'上の 半分で 1 '+large+' だよ。'),
  step+' '+small+' が '+n+'つで '+total+' '+small+'。上の '+(meter?'長さ':'時間')+'は 変わらないよ。',
  'これで 両方とも '+small+'。左の はしを そろえるよ。',
  total+' と '+r+' を くらべると、'+(total===r?'同じだね。':answer+'ね。')
 ].map((s,k)=>{
  const size=300/Math.max(total,r),end=50+total*size,mid=50+step*size,bottom=50+r*size
  let g=word(200,24,left+'　と　'+right,22)
  if(!alt){
   g+=box(50,57,end-50,33,aqua45,sea,2)
   if(k){
    g+=line(mid,57,mid,90,sea,3)+word((50+mid)/2,81,step+' '+small,20)
    if(k>=2)g+=word((mid+end)/2,81,step+' '+small,20)
   }
   g+=word(200,50,k>=2?total+' '+small:left,19,sea)
  }else{
   g+=line(50,72,end,72,sea,4)
   for(const i of [0,1,2]){
    let x=50+i*step*size
    g+=line(x,63,x,81,sea,3)+word(x,56,i+' '+large,18,sea)
    if(k>=i)g+=word(x,104,i*step+' '+small,18,navy)
   }
  }
  g+=at('measure66',k>=3?50:81,126,box(0,0,bottom-50,25,'#ffebbd',ochre61,2)+word((bottom-50)/2,50,right,20,ochre61))
  if(k>=3)g+=line(50,107,50,160,ink,2,dash23)+line(end,107,end,160,sea,2,dash23)
  return tell66(s,g+result51(!k?'単位を 見る':k===1?'1 '+large+' ＝ '+step+' '+small:k===2?left+' ＝ '+total+' '+small:k===3?total+' '+small+' と '+right:answer))
 })
}
