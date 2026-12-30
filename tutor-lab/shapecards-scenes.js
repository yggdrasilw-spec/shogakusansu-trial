const compare67={
 faceprint:['かみの うえ','はこ','かん','たま'],
 edgewalk:['へんを 数える','三角形','四角形','ななめ'],
 twoends:['二つの やくそく','5より 大','5も 入る','16より 大']
}
function tell67(s,g){
 const t=s.replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('3本','さんぼん').replaceAll('4本','よんほん')
  .replaceAll('1こ','いっこ').replaceAll('1つ','ひとつ').replaceAll('二つ','ふたつ').replaceAll('ちょう点','ちょうてん')
  .replaceAll('辺','へん').replaceAll('角から','かどから').replaceAll('角まで','かどまで').replaceAll('角を','かどを')
  .replaceAll('大きい','おおきい').replaceAll('小さい','ちいさい').replaceAll('は ','ワ ').replaceAll('は、','ワ、').replace(/\d+/g,n=>number51(+n))
 return {...frame(s,g,t),reveal48:true}
}
const oval67=(x,y,a,b,color,stroke=navy)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+color+'" stroke="'+stroke+'" stroke-width="2"/>'
function faceprintStory([i],alt){
 const name=['はこ','かん','たま'][i],what=['かどが ある','まるい','てん だけ'][i]
 const face=(flat,lit)=>{
  const fill=lit?'#ffcc79':'#edf5ff',c=lit?ochre61:navy
  if(i===2)return oval67(0,0,4,4,ochre61,ochre61)
  if(i===1)return oval67(0,0,45,flat?45:12,fill,c)
  return flat?box(-50,-34,100,68,fill,c,0):'<polygon points="-60,10 40,10 60,-10 -40,-10" fill="'+fill+'" stroke="'+c+'" stroke-width="2"/>'
 }
 const body=i===0?box(-60,-60,100,70,'#d0e4ff',navy,0)+
  '<path d="M40 10 L60 -10 V-80 L40 -60 Z" fill="#9fc7ee" stroke="'+navy+'" stroke-width="2"/><path d="M-60 -60 L-40 -80 H60 L40 -60 Z" stroke="'+navy+'" stroke-width="2" fill="#eff7ff"/>':
  i===1?'<path d="M-45 -70 V0 A45 12 0 0 0 45 0 V-70" stroke="'+navy+'" stroke-width="2" fill="#d0e4ff"/>'+oval67(0,-70,45,12,'#eff7ff'):
  oval67(0,-43,43,43,'#c0e2fb')+oval67(-14,-58,11,8,'white','white')
 return [
  alt?name+'の したを、すける いたから みるよ。':name+'を そっと かみに おくよ。',
  'したに つく ところを みてね。',
  i===2?'たまは ころんと まるいね。つくのは てん だけ。':alt?'したから みると、つく ところが ひろいね。':'もちあげると、ついた ところが わかるよ。',
  ['かどが あるね。しかくい ところが ぴったり ついたよ。','まるい ところが ぴったり ついたよ。','かんと ちがって、まるい たいらな ところは ないよ。'][i],
  [ 'はこには、かどの ある たいらな ところが あるよ。','かんには、まるい たいらな ところが あるよ。','たまには、たいらな ところは ないよ。'][i]
 ].map((s,k)=>{
  const y=k===1||alt&&k>=1?160:115
  let g=word(200,24,name+' と '+(alt?'すける いた':'かみ'),21)
  g+='<path d="M14 183 L58 136 H201 L157 183 Z" fill="#ecf8f4" stroke="'+sea+'" stroke-width="2"/>'
  if(k>=2&&!alt&&i!==2)g+=at('print67',107,160,face(false,true))
  g+=at('solid67',107,y,body)
  if((alt||i===2)&&k>=1)g+=at('print67',107,160,face(false,true))
  if(alt&&k>=2)g+=line(107,192,107,175,sea,4)+line(100,181,107,175,sea,3)+line(114,181,107,175,sea,3)
  if(k>=2){
   g+=word(292,58,alt?'したから':'うえから',19)

   g+=at('contact67',292,116,face(true,true))
   if(k>=3&&i===0)g+=many(4,j=>oval67(292+(j%2?50:-50),116+(j<2?-34:34),5,5,navy))
   if(k>=3)g+=word(292,186,what,20,ink)
  }else g+=word(294,119,k?'ここが つく':'そっと おく',19)+line(244,131,i===2?111:153,158,sea,3)
  return tell67(s,g+result51(k<2?'したを みる':k===2?'ついた ところ':i===2?'たいらな ところは ない':'たいらな ところが ある'))
 })
}
function edgewalkStory([idx],alt){
 const p=[[[130,44],[270,168],[70,168]],[[78,49],[247,49],[247,165],[78,165]],[[155,28],[254,94],[184,181],[85,115]]][idx]
 const n=p.length,kind=n===3?'三角形':'四角形'
 const steps=[alt?'右の ぼうを のばして、角と 角を つなぐよ。':'角から 次の 角までの まっすぐな 線が、へんだよ。',
  ...p.map((_,j)=>j===n-1?'はじめの 角に もどったね。これで '+n+'本。':alt?(j+1)+'本目。角まで ぼうを のばすよ。':(j+1)+'本目。次の 角まで 進むよ。'),
  'へんと へんが 出会う 角が ちょう点。はじめの 角は 1回だけ 数えるよ。',
  (idx===2?'ななめでも、':'')+'へんが '+n+'本、ちょう点が '+n+'こ。'+kind+'だよ。']
 return steps.map((s,k)=>{
  let g='',count=Math.min(k,n)
  for(let i=0;i<n;i++){
   const [x,y]=p[i],[u,v]=p[(i+1)%n],on=i<count
   g+=line(x,y,u,v,'#9fb7d2',3,dash23)
   if(on||alt){
    const angle=Math.atan2(v-y,u-x)*180/Math.PI,len=Math.hypot(v-y,u-x)
    g+=at('rod67-'+(on?'placed':'ready')+i,on?x:290,on?y:44+36*i,'<g transform="rotate('+(on?angle:0)+')">'+line(0,0,on?len:len*.42,0,on?sea:navy,7,on&&i===k-1?'style="--length67:'+len+'" class="stretch67"':'')+'</g>')
   }
   if(on&&k<=n)g+=oval67((x+u)/2,(y+v)/2,13,13,sea,sea)+word((x+u)/2,(y+v)/2+6,i+1,18,'white')
  }
  for(const [j,[x,y]] of p.entries()){
   const lit=k>n
   g+=at('corner67-'+j,x,y,oval67(0,0,lit?13:6,lit?13:6,j===0||lit?ochre61:'white',lit?ochre61:navy)+(lit?word(0,6,j+1,18,'white'):''))
  }
  g+=word(335,alt&&k<=n?185:101,k>n?'ちょう点':count+'本',20)
  return tell67(s,g+result51(k===n+2?kind+'　へん '+n+'本　ちょう点 '+n+'こ':k===n+1?'角を 1回ずつ 数える':!k?'色の ついた 角から':count+'本'+(count===n?'で 一周':'目')))
 })
}
function twoendsStory([lo,include],alt){
 const hi=lo+4,left=lo+(include?'から':'より 大きい'),right=hi+'より 小さい'
 return [
  '二つの やくそくに 合う 数を さがすよ。',
  include?lo+'から だから、'+lo+'も 入れるよ。':lo+'より 大きい 数。'+lo+'は 入らないよ。',
  hi+'より 小さい 数。'+hi+'は 入らないよ。',
  alt?'のこった カードは、二つとも 合うよ。':'上と 下の 線が 重なる ところを 見てね。',
  (include?lo:lo+1)+'から '+(hi-1)+'までの 数が 入るよ。'
 ].map((s,k)=>{
  const x=i=>38+i*54,start=include?1:2
  let g=word(200,26,left+'　'+right,20)
  if(alt){
   g+=box(10,114,380,69,'#ecfbf7',sea,5)
   for(let i=0;i<7;i++){
    const inside=k>=1&&i>=start&&(k<2||i<5)
    g+=at('card67-'+i,x(i),inside?145:71,box(-21,-21,42,42,inside?aqua45:'white',inside?sea:navy,6)+word(0,8,lo-1+i,22))
   }
  }else{
   g+=line(18,106,382,106,navy,3)
   for(let i=0;i<7;i++){
    g+=line(x(i),97,x(i),114,navy,3)+word(x(i),141,lo-1+i,21)
    if(k>=3&&i>=start&&i<5)g+=box(x(i)-20,117,40,34,'none',sea,4)
   }
   if(k>=1)g+=line(x(start),57,x(6),57,sea,7)+many(7-start,i=>line(x(start+i),57,x(start+i),76,sea,2))
   if(k>=2)g+=line(x(0),82,x(4),82,ochre61,7)+many(5,i=>line(x(i),82,x(i),97,ochre61,2))
   if(k>=3)g+=box(x(start)-15,43,x(4)-x(start)+30,49,'none',navy,5)+word(200,181,'二つとも 合う 数',19,sea)
  }
  return tell67(s,g+result51(k===4?Array.from({length:5-start},(_,i)=>lo-1+start+i).join('　'):k===1?left:k===2?right:k===3?'二つとも 合う':'数を 分ける'))
 })
}
