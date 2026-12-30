// Camera view and plan share (right, back, up) coordinates. Only the floor
// point is visible in plan. Height has a separate vertical ruler in this view.
const compare61={
 floorpin:['横・たて・高さ','2, 1, 1','2, 1, 3','2, 3, 1'],
 axisgap:['折り目 と 点','右に 2','左に 3','上に 2'],
 foldspin:['同じ 動きで 比べる','三角形','平行四辺形','長方形']
}
const ochre61='#a73d07'
function tell61(text,art){
 const say=text.replaceAll('平行四辺形','へいこうしへんけい').replaceAll('紙','かみ').replaceAll('左右','さゆう').replaceAll('手前','てまえ').replaceAll('進','すす').replaceAll('順','じゅん').replaceAll('残','のこ').replaceAll('所','ところ').replaceAll('角が','かどが').replaceAll('角の','かどの').replaceAll('軸','じく').replaceAll('対称じく','たいしょうじく').replaceAll('180度','ひゃくはちじゅうど').replaceAll('1目もり','ひとめもり')
 .replaceAll('高さ','たかさ').replaceAll('右','みぎ').replaceAll('左','ひだり').replaceAll('横','よこ')
 .replaceAll('奥','おく').replaceAll('上','うえ').replaceAll('下','した').replaceAll('点対称','てんたいしょう')
 .replaceAll('線対称','せんたいしょう').replaceAll('中心','ちゅうしん')
 .replaceAll('点','てん').replaceAll('線','せん').replaceAll('回す','まわす').replaceAll('半回転','はんかいてん')
 .replaceAll('折','お').replaceAll('重','かさ').replaceAll('印','しるし').replaceAll('直角','ちょっかく')
 .replaceAll('先','さき').replaceAll('見','み').replaceAll('間','あいだ').replaceAll('数え','かぞえ')
 .replaceAll('同じ','おなじ').replaceAll('反対','はんたい').replaceAll('位置','いち').replaceAll('動','うご')
 .replaceAll('縦','たて').replaceAll('形','かたち').replaceAll('色','いろ').replaceAll('青','あお')
 .replaceAll('緑','みどり').replaceAll('全部','ぜんぶ').replaceAll('長さ','ながさ')
 .replaceAll('−','ひく').replaceAll('＝','わ').replaceAll('は ','ワ ').replaceAll('は、','ワ、')
 .replaceAll('へ ','エ ').replaceAll('へ。','エ。').replace(/\d+/g,n=>number51(+n))
 return {...frame(text,art,say),reveal48:true}
}
function floorpinStory([a,b,c],alt){
 const p=(x,y,z)=>alt?[62+36*x,162-31*y]:[44+48*x+24*y,169-18*y-27*z]
 const h=z=>alt?[310,162-31*z]:p(a,b,z)
 const captions=[
  alt?'左は 上から 見た 図。右に 高さの 目もりが あるよ。':'手前の 0から、横、たて、高さの 順に 動くよ。',
  '横は 右へ '+a+'。0から '+a+'ます 進むよ。',
  'たては 奥へ '+b+'。'+(alt?'この 図では 上に 進むよ。':'まだ ゆかの 上だよ。'),
  alt?'右の 目もりを 見るよ。高さは 0から '+c+'。':'ここから、まっすぐ 上へ '+c+'。これが 高さだよ。',
  '横 '+a+'、たて '+b+'、高さ '+c+'。高さを かえると 点の 位置も かわるよ。']
 return captions.map((s,k)=>{
  let art=alt?word(134,25,'上から',21)+word(310,25,'高さ',21):word(200,24,['手前から','横に 進む','奥に 進む','上に 進む','点の 位置'][k],21)
  for(let i=0;i<=4;i++){
   art+=line(...p(i,0,0),...p(i,4,0),'#8ba6b6',2)+line(...p(0,i,0),...p(4,i,0),'#8ba6b6',2)
   if(alt||k>=3&&i<=c){
    if(i===0)art+=line(...h(0),...h(alt?4:c),ink,2)
    const [x,y]=h(i)
    art+=line(x-6,y,x+6,y,ink,2)
    if(alt)art+=word(x+28,y+6,i,17)
   }
   if(alt)art+=word(p(i,0,0)[0],182,i,17)+(i?word(41,p(0,i,0)[1]+6,i,17):'')
  }
  if(!alt)art+=word(26,184,'0',18)
  const way=[p(0,0,0),p(a,0,0),p(a,b,0),h(c)]
  for(let i=1;i<=Math.min(k,3);i++){
   const from=i===3?h(0):way[i-1],to=way[i],n=[a,b,c][i-1],tone=i===3?ochre61:sea
   art+=line(...from,...to,tone,5,trace23('trip61-'+i))
   for(let j=1;j<=n;j++)art+=dot22(...to.map((v,l)=>from[l]+(v-from[l])*j/n),4,tone)
  }
  art+=at('floor61',...way[Math.min(k,alt?2:3)],ball(9,alt||k<3?sea:sun))
  if(alt)art+=at('height61',...h(k>=3?c:0),ball(9,sun))
  if(!alt&&k>=3)art+=dot22(...way[2],7,sea)
  return tell61(s,art+result51(['横　たて　高さ','横 '+a,'横 '+a+'　たて '+b,'高さ '+c,'横 '+a+'　たて '+b+'　高さ '+c][k]))
 })
}
// Fold a transparent copy perpendicular to the crease. The ground truth is
// always the stationary original. Normal motion is optional and cancellable.
function transform61(root,animations){
 for(const g of root.querySelectorAll('[data-motion61]')){
  const mode=g.dataset.motion61
  const transform=mode==='turn'?'rotate(180deg)':mode==='y'?'scaleY(-1)':'scaleX(-1)'
  g.style.transformOrigin=g.dataset.pivot61
  animations.push(g.animate([{transform:'none'},{transform}],{duration:1250,easing:'ease-in-out'}))
 }
}
function axisgapStory([horizontal,axis,pos],alt){
 const n=Math.abs(pos-axis),other=2*axis-pos,origin=horizontal?'下':'左'
 const toward=(pos>axis)?(horizontal?'下':'左'):(horizontal?'上':'右')
 const pt=v=>horizontal?[200,185-27*v]:[44+46*v,105]
 const start=pt(pos),end=pt(other),pivot=pt(axis)
 const intro=(horizontal?'横':'縦')+'の 折り目が 対称軸。'+origin+'の 0から '+axis+'の 所だよ。'
 const words=[
  intro,
  alt?'点の 目もりは '+pos+'。軸の '+axis+'と くらべるよ。':'点から '+toward+'へ。軸に 直角に 進むよ。',
  alt?Math.max(pos,axis)+' − '+Math.min(pos,axis)+' ＝ '+n+'。軸まで '+n+'ますだね。':'点から 軸までの 間を 数えるよ。'+many(n,i=>(i+1)+(i===n-1?'。':'、')),
  alt?'軸から 反対がわへも '+n+'ます。目もりは '+other+'だね。':'ここで 折ると、反対がわの '+other+'の 所に 重なるよ。',
  'どちらの 点からも、軸まで '+n+'ます。長さが 同じだね。']
 return words.map((s,k)=>{
  const [x,y]=pivot
  let art=''
  if(!alt)art+=many(horizontal?7:3,i=>horizontal?line(119+i*27,23,119+i*27,185,'#b4c9d1',1):line(44,59+46*i,320,59+46*i,'#b4c9d1',1))
  for(let i=0;i<7;i++){
   const [u,v]=pt(i)
   if(!alt)art+=horizontal?line(119,v,281,v,'#b4c9d1',1):line(u,59,u,151,'#b4c9d1',1)
   art+=horizontal?word(89,v+6,i,18):word(u,182,i,18)
   if(alt)art+=horizontal?line(u-8,v,u+8,v,ink,2):line(u,v-8,u,v+8,ink,2)
  }
  if(alt)art+=line(...pt(0),...pt(6),ink,2)
  art+=horizontal?line(111,y,281,y,navy,4,dash23)+word(340,y+7,'軸',20,navy):
   line(x,33,x,157,navy,4,dash23)+word(x,24,'軸',20,navy)
  if(k){
   const side=Math.sign(pos-axis)
   art+=box(horizontal?x:x+(side<0?-12:0),horizontal?y+(side>0?-12:0):y-12,12,12,'none',ink,0)
   art+=line(...start,x,y,sea,5,trace23('axis61'))
   if(k>=3)art+=line(x,y,...end,ochre61,5,trace23('pair61'))
  }
  if(k===2&&!alt)art+=many(n,i=>{
   const [u,v]=pt(pos+Math.sign(axis-pos)*(i+.5))
   return step48(i*3,word(horizontal?u-28:u,horizontal?v+6:v-21,i+1,18))
  })
  art+=dot22(...start,9,sea)
  if(k>=3){
   const m=horizontal?'y':'x'
   art+='<g '+(!alt&&k===3?'data-motion61="'+m+'" data-pivot61="'+x+'px '+y+'px"':'')+' style="transform-origin:'+x+'px '+y+'px;transform:'+(horizontal?'scaleY(-1)':'scaleX(-1)')+'">'+dot22(...start,9,sun)+'</g>'
  }
  if(k===4)for(const v of [pos,other]){
   const [u,w]=pt((v+axis)/2)
   art+=word(horizontal?u+49:u,horizontal?w+6:w-23,n+'ます',18,v===pos?sea:ochre61)
  }
  return tell61(s,art+result51(['折り目',alt?'目もりを 読む':'直角に 進む',alt?Math.max(pos,axis)+' − '+Math.min(pos,axis)+' ＝ '+n:'軸まで '+n+'ます','反対がわも '+n+'ます','軸から 同じ 長さ'][k]))
 })
}

// Both transformations are tested against the SAME unmoved outline. The
// first two examples are a non-equilateral isosceles triangle and an oblique
// non-rhombic parallelogram. Checking one line alone cannot rule out all axes.
const figures61=[
 [[0,-2],[-3,2],[3,2]],
 [[-2,-2],[4,-2],[2,2],[-4,2]],
 [[-3,-2],[3,-2],[3,2],[-3,2]]]
function foldspinStory([i],alt){
 const ps=figures61[i].map(([x,y])=>[x*21,y*21])
 const names=['二等辺三角形','平行四辺形','長方形']
 const answers=['線対称だけ','点対称だけ','両方に あてはまる']
 const words=[
  alt?'角の 印だけを 見て、折るときと 回すときを くらべるよ。':'うすい 紙に 形を うつすよ。もとの 形も 残すよ。',
  'まず、まん中の 縦の 線で 折り返すよ。',
  i===1?'角が ずれるね。この 平行四辺形には、重なる 折り目が ないよ。':'左右が ぴったり 重なるね。線対称だよ。',
  'もとの 形を、まん中の 点で 半回転。180度 回すよ。',
  i===0?'上の 角が 下に きて ずれるね。線対称だけだよ。':
    i===1?'半回転で 全部 重なるね。点対称だよ。':'折っても 回しても 重なったね。線対称で 点対称だよ。']
 return words.map((s,k)=>{
  const turn=k>=3,mode=turn?'turn':'x',test=k===1||k===3
  const marks=(r,c)=>ps.map(([x,y])=>dot22(x,y,r,c)).join('')
  let art=word(k===3?43:200,26,[names[i],'縦に 折る','折った あと','180°','回した あと'][k],21)
  art+='<g transform="translate(200 111)">'+(alt?marks(11,sea):poly23(ps,aqua45,sea,4))
  if(k){
   art+='<g '+(test?'data-motion61="'+mode+'" data-pivot61="0px 0px"':'')+' style="transform:'+(turn?'rotate(180deg)':'scaleX(-1)')+'">'+
    (alt?marks(6,sun):poly23(ps,'#ffaf4355',ochre61,3))+'</g>'
   art+=turn?dot22(0,0,6,ink):line(0,-68,0,67,ink,3,dash23)
  }
  const match=i!==1?'重なる':'ずれる'
  art+='</g>'+(k===3?word(353,212,'● 中心',20,ink):result51([alt?'角に 印を つける':'うすい 紙','縦の 線で 試す','縦に 折ると '+match,'',answers[i]][k]))
  return tell61(s,art)
 })
}
