// Number lines measure intervals. Time arrows instead run from first to last,
// including when the quantity decreases. Keep the two conventions separate.
const compare60={
 nearsum:['一つずつ かえる','22＋13','28＋13','28＋16'],
 readmove:['はじめ と うごき','6から右','6から左','9から左'],
 rewindtwo:['順に 見くらべる','＋3 −2','−3 ＋2','＋3 −3']
}
const rust60='#aa4008'
const sign60=d=>d>0?'＋':'−'
const op60=d=>sign60(d)+' '+Math.abs(d)
const action60=d=>Math.abs(d)+'こ '+(d>0?'入れる':'出す')
function show60(s,art){
 const spoken=s.replaceAll('見当','けんとう').replaceAll('目もり','めもり').replaceAll('2かい','にかい').replaceAll('1れつ','いちれつ').replaceAll('10こ','じゅっこ').replaceAll('＋',' たす ').replaceAll('−',' ひく ').replaceAll('＝',' わ ')
 .replaceAll('上の','うえの').replaceAll('中','なか').replaceAll('見','み').replaceAll('前','まえ').replaceAll('右','みぎ').replaceAll('左','ひだり').replaceAll('玉','たま').replaceAll('矢印','やじるし')
 .replaceAll('先','さき').replaceAll('丸','まる').replaceAll('三角','さんかく').replaceAll('間','あいだ')
 .replaceAll('近い','ちかい').replaceAll('十','じゅう')
 .replaceAll('入れ','いれ').replaceAll('出す','だす').replaceAll('出し','だし').replaceAll('数','かず')
 .replaceAll('順','じゅん').replaceAll('足す','たす').replaceAll('6こ','ろっこ')
 .replaceAll('へ ','エ ').replaceAll('へ。','え。').replaceAll('は、','ワ、').replaceAll('は ','ワ ').replace(/\d+/g,n=>number51(+n).replaceAll('はち','ハチ'))
 return {...frame(s,art,spoken),reveal48:true}
}
function arrow60(x,end,y,id,c=sea){
 const tail=end-Math.sign(end-x)*11
 return line(x,y,end,y,c,4,trace23(id))+'<path d="M'+tail+' '+(y-8)+' L'+end+' '+y+' L'+tail+' '+(y+8)+'" fill="none" stroke="'+c+'" stroke-width="4" stroke-linejoin="round"/>'
}
function nearsumStory([a,b],alt){
 const ten=n=>Math.round(n/10)*10,l=ten(a),r=ten(b)
 const explain=n=>{
  const d=ten(n)-n
  return alt?n+'は '+(d>0?'あと '+d+'こで':'さいごの れつの '+(-d)+'こ はずすと')+' '+ten(n)+'。'
   :n+'から、左へ '+n%10+'。右へ '+(10-n%10)+'。近いのは '+ten(n)+'。'
 }
 const captions=[
  alt?'1れつに、10こ。十の まとまりで 見当を つけるよ。':'たす 前に、まず それぞれ 近い 十を さがすよ。',
  explain(a),explain(b),
  l+' ＋ '+r+' ＝ '+(l+r)+'。近い 十を たしたよ。',
  '見当は '+(l+r)+'。'+a+' ＋ '+b+'を きちんと たすと '+(a+b)+'だね。']
 return captions.map((s,k)=>{
  let art=''
  for(const [j,n] of [a,b].entries()){
   const y=50+j*89,lo=n-n%10,d=ten(n)-n,done=k>j,active=k===j+1
   const tone=active?rust60:sea
   if(alt){
    art+=word(35,y+7,n,24)
    for(let i=0;i<lo+10;i++){
     const x=70+21*(i%10),top=y-10+21*(Math.floor(i/10)-lo/20)
     const added=done&&i>=n&&i<ten(n),removed=done&&i>=ten(n)&&i<n
     art+=box(x,top,18,18,i<n?(removed?'#ffedd8':aqua45):added?'#ffe3ad':'white',i<n?sea:added?rust60:'#adbbc2',3)
     if(added||removed)art+=step48(i-Math.min(n,ten(n)),removed?line(x+2,top+16,x+16,top+2,rust60):line(x+4,top+9,x+14,top+9,rust60)+line(x+9,top+4,x+9,top+14,rust60))
    }
    if(done)art+=word(338,y+7,'→ '+ten(n),22,tone)
   }else{
    const x=65+27*(n-lo),dest=d<0?65:335
    art+=line(65,y,335,y)+many(11,i=>line(65+27*i,y-(i%5?5:10),65+27*i,y+9,ink,2))
    art+=word(x,y-17,n,21)+word(65,y+32,lo,20)+word(335,y+32,lo+10,20)
    if(done)art+=line(x,y,dest,y,tone,5,trace23('near60-'+j))
    art+=at('distance60-'+j,done?dest:x,y,ball(8,done?sun:sea))
    if(active)art+=word(200,y+32,'左へ '+(n-lo)+'　  右へ '+(lo+10-n),18,rust60)
   }
  }
  return show60(s,art+result51(k===4?'およそ '+(l+r)+'　ぴったり '+(a+b):k===3?l+' ＋ '+r+' ＝ '+(l+r):a+' ＋ '+b))
 })
}
// Stable slots let a child see the same counters go out and come back.
function tray60(start,d,moving){
 const count=start+d,total=Math.max(start,count),lower=Math.min(start,count)
 const x=i=>44+39*i
 let art=box(19,89,362,57,'#f4fafc',ink,16)
 for(let i=0;i<total;i++){
  const moved=i>=lower
  const inside=i<count
  art+=at('counter60-'+i,x(i),inside?117:52,ball(14,moved?sun:sea))
 }
 const label=word(200,174,'中に '+count+'こ',22)
 return art+(moving?step48(7,label):label)
}
function readmoveStory([a,d],alt){
 const b=a+d,n=Math.abs(d),dir=d>0?'右':'左'
 const lines=alt?[
  'はじめは 丸の '+a+'。ここから たどるよ。',
  '三角は '+dir+'。'+(d>0?'ふえるから ＋。':'へるから −。'),
  '目もりの 間を かぞえるよ。'+many(n,i=>(i+1)+(i===n-1?'。':'、')),
  a+'から '+dir+'へ '+n+'。三角の '+b+'に つくね。',
  'うごいた '+n+'を、しるしの あとに かくよ。'+a+' '+op60(d)+' ＝ '+b+'。'
 ]:[
  'はじめに 玉が '+a+'こ。わくの 中を 見るよ。',
  'ここから '+action60(d)+'よ。'+(d>0?'上の 玉だよ。':'かこんだ 玉だよ。'),
  action60(d)+'と、'+(d>0?'ふえるから ＋。':'へるから −。'),
  'はじめの '+a+(d>0?'に':'から')+'、うごいた '+n+'を '+(d>0?'たすよ。':'ひくよ。'),
  a+' '+op60(d)+' ＝ '+b+'。いま 中に '+b+'こ あるね。']
 return lines.map((s,k)=>{
  let art=''
  if(!alt){
   const top=k===0?'はじめ':k===1?action60(d):'うごかした あと'
   art=word(200,25,top,20)+tray60(a,k>=2?d:0,k===2)
   if(k===1){
    if(d>0)art+=many(n,i=>at('counter60-'+(a+i),44+39*(a+i),52,ball(14,sun)))
    else art+=box(44+39*b-18,97,(n-1)*39+36,40,'none',rust60,10)
   }
  }else{
   const x= d>0?60:340,end=400-x,dx=(end-x)/n
   art=line(40,117,360,117)+many(n+1,i=>line(x+i*dx,105,x+i*dx,129,ink,3,'data-tick60="'+i+'"'))
   art+=word(x,157,'● '+a,23)+word(end,157,'▲ '+b,23,sea)
   if(k>0)art+=arrow60(x,end,59,'way60')+word(200,30,dir+'へ　'+sign60(d),22)
   if(k>=2)art+=many(n,i=>step48(k===2?i*3:0,word(x+(i+.5)*dx,96,i+1,20,rust60)))
   art+=at('walker60',k>=3?end:x,117,ball(10,sun))
  }
  return show60(s,art+result51([a+' から','',a+' '+sign60(d)+' □',a+' '+op60(d)+' ＝ □',a+' '+op60(d)+' ＝ '+b][k]))
 })
}
function rewindtwoStory([a,d,e],alt){
 const b=a+d,c=b+e,reverse=(m,n)=>m+' '+op60(-n)+' ＝ '+(m-n)
 const lines=alt?[
  'さいごは '+c+'。右の '+c+'から、左へ たどるよ。',
  'さいごに '+(e>0?'たしたから、こんどは ひくよ。':'ひいたから、こんどは たすよ。'),
  reverse(c,e)+'。これが とちゅうの 数。',
  'もう ひとつ 前へ。'+reverse(b,d)+'。はじめは '+a+'。',
  '順に たしかめると、'+a+'、'+b+'、'+c+'。さいごの 数に あったね。'
 ]:[
  'わくの 中に 玉が '+a+'こ。2かい うごかすよ。',
  'まず '+action60(d)+'と、'+b+'こ。',
  'つぎに '+action60(e)+'と、'+c+'こ。ここから もどすよ。',
  'さいごの うごきから もどすよ。'+action60(-e)+'と '+b+'こ。',
  'はじめの うごきも もどすよ。'+action60(-d)+'と '+a+'こだね。']
 return lines.map((s,k)=>{
  if(!alt){
   const top=['はじめ',action60(d),action60(e),'もどす　'+action60(-e),'もどす　'+action60(-d)][k]
   const count=[a,b,c,b,a][k],max=Math.max(a,b,c)
   let art=word(200,24,top,20)+tray60(max,count-max,k>0)
   const eq=['',a+' '+op60(d)+' ＝ '+b,b+' '+op60(e)+' ＝ '+c,reverse(c,e),reverse(b,d)][k]
   return show60(s,art+step48(8,result51(eq)))
  }
  const labels=['はじめ','とちゅう','さいご'],xs=[55,200,345]
  let art=many(3,i=>{
   const value=[k>=3?a:'□',k>=2?b:'□',c][i],x=xs[i]
   const focused=i===[2,2,1,0,2][k]
   return word(x,34,labels[i],20)+box(x-33,57,66,49,focused?'#ffebc5':'#fff',focused?rust60:ink)+word(x,90,value,25)
  })
  for(const [j,v] of [d,e].entries()){
   const x=xs[j]+36,t=xs[j+1]-36
   art+=word((x+t)/2,65,op60(v),19)+arrow60(x,t,85,'forward60-'+j,ink)
   if(k>=(j?1:3)&&k<4)art+=arrow60(xs[j+1],xs[j],139,'back60-'+j,rust60)+word((x+t)/2,171,op60(-v),21,rust60)
  }
  return show60(s,art+result51(['さいごから','反対の 計算',reverse(c,e),reverse(b,d),a+' → '+b+' → '+c][k]))
 })
}
