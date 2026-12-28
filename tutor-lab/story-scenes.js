// Adapted from tape-diagram/engine.js rangeArc and intro.tape. Keep the
// endpoints at the actual boundaries. Leave text off the moving pieces.
function arc35(x,w,y,below,label){
 const bend=below?24:-24
 const d='M '+x+' '+y+' Q '+(x+w/2)+' '+(y+2*bend)+' '+(x+w)+' '+y
 return '<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-width="2.5"/>'+word(x+w/2,y+bend+(below?25:-8),label,21)
}
const chip35=(i,x,y,c)=>at('token35-'+i,x,y,bead29(0,0,14,c))
const sign35=op=>['＋','−','×'][op]
function storysignStory([a,delta],axis){
 const add=delta>0,b=Math.abs(delta),r=a+delta,s=add?1:-1
 const eq=a+' '+sign35(add?0:1)+' '+b
 const out=[]
 for(let k=0;k<4;k++){
  const moved=Math.min(2,k),now=a+moved*s
  let g=word(200,32,eq+(k===3?' ＝ '+r:''),28)
  if(axis){
   g+=line(32,132,368,132)+many(9,i=>line(32+i*42,125,32+i*42,141)+word(32+i*42,166,i,21))
   const origin=32+a*42
   g+=word(origin,78,'はじめ',20)
   for(let j=0;j<moved;j++){
    const x=origin+42*s*j,end=x+42*s
    g+=line(x,99,end-s*4,99,sea,4)+line(end-s*13,90,end-s*4,99,sea,4)+line(end-s*13,108,end-s*4,99,sea,4)
   }
   g+=chip35(0,32+42*now,132,sun)
  }else{
   g+=box(16,89,225,67,'#eef8ff',ink,7)+word(128,71,'はこの なか',21)
   g+=box(273,89,108,67,'white','#678394',7)+word(327,71,'そと',21)
   const steady=Math.min(a,r)
   g+=many(steady,i=>chip35(i,39+i*35,122,sky29))
   for(let j=0;j<b;j++){
    const inside=add?j<moved:j>=moved
    const pos=add?j:b-1-j
    g+=chip35(steady+j,inside?39+35*(steady+pos):306+42*pos,122,sun)
   }
  }
  g+=word(200,211,k===0?'はじめは '+a+'こ':k===3?(add?'ぜんぶで ':'のこり ')+r+'こ':(axis?'いまの かず ':'はこに ')+now+(axis?'':'こ'),23)
  const action=axis?(add?'すすむ':'もどる'):(add?'いれる':'とりだす')
  const t=k===0?'ひだりの '+a+'から はじめます。':k===3?(add?'ふえて ':'へって ')+r+'こに なりました。':(k===1?sign35(add?0:1)+' だから ひとつ ':'もう ひとつ ')+action+'。'
  const v=k===0?num31(a)+(add?' たす ':' ひく ')+'に。はじめは、'+ko34(a)+'です。':k===3?(add?'ふえて ':'へって ')+ko34(r)+'に なりました。':(k===1?(add?'たす':'ひく')+' の しるし。ひとつ、':'もう ひとつ、')+action+'。'
  out.push(frame(t,g,v))
 }
 return out
}

function storyopStory([a,b,op],strip){
 const out=[],tot=[a+b,a-b,a*b][op],subtract=op===1,multiply=op===2
 const piece=(id,x,y,n,c)=>at('group35-'+id,x,y,strip?
   box(0,-22,n*40,44,c,ink,2)+word(n*20,8,n,24):
   box(0,-22,n*40,44,'#f8fcff',ink,7)+many(n,j=>bead29(j*40+20,0,14,c)))
 for(let k=0;k<4;k++){
  let g=word(200,28,['4こと 3こ','4こから 3こ','4こずつ 3組'][op],24)
  if(multiply){
   const count=k===0?1:k===1?2:b
   g+=many(count,i=>piece(i,120,63+i*48,a,sky29)+word(78,70+i*48,(i+1)+'組目',20))
  }else if(subtract){
   g+=k===0?piece(0,120,111,a,sky29):piece(0,120,111,a-b,sky29)+piece(1,k<2?160:252,111,b,sun)
   if(k<2)g+=arc35(120,160,89,false,'はじめ 4こ')
   if(k)g+=arc35(k<2?160:252,120,133,true,'とる 3こ')
   if(k>=2)g+=word(140,75,'のこり',21)
  }else{
   const dx=k<2?33:0
   g+=piece(0,60-dx,116,a,sky29)
   if(k)g+=piece(1,220+dx,116,b,sun)
   if(k>=2)g+=arc35(60,280,94,false,'ぜんぶ')
  }
  g+=word(200,219,k===3?a+' '+sign35(op)+' '+b+' ＝ '+tot:
   [['青が 4こ','黄色が 3こ','二つを 合わせる'],['はじめは 4こ','とる 分に 色を つける','左に のこる'],['1組に 4こ','もう 1組','4 ＋ 4 ＋ 4']][op][k],23)
  const text=[
   ['青い 玉が 4こ。','黄色い 玉が 3こ。','二つを つなぎます。','合わせて 7こ。'],
   ['玉が 4こ。','右の 3こを とります。','のこったのは 左の 1こ。','4こから 3こ とると 1こ。'],
   ['玉を 4こで 1組に。','同じ 数で 2組目。','4こが 3組 そろいました。','4こずつ 3組で 12こ。']
  ][op][k]
  const spoken=[
   ['あおい たまが よんこ。','きいろい たまが さんこ。','ふたつを つなぎます。','よん たす さん。あわせて ななこ。'],
   ['たまが よんこ。','みぎの さんこを とります。','のこったのは ひだりの いっこ。','よん ひく さん。のこりは いっこ。'],
   ['たまを よんこで ひとくみに。','おなじ かずで ふたくみめ。','よんこが さんくみ そろいました。','よん かける さん。よんこずつ さんくみで じゅうにこ。']
  ][op][k]
  const view=strip&&k===0?['4こを 青い テープで。','4この 長さの テープ。','1組の 4こを テープに。'][op]:text
  const voice=strip&&k===0?['よんこを あおい テープで。','よんこの ながさの テープ。','ひとくみの よんこを テープに。'][op]:spoken
  out.push(frame(view,g,voice))
 }
 return out
}

function backpartStory([now,extra],tape){
 const out=[],first=now-extra,step=36,x=200-step*now/2
 for(let k=0;k<5;k++){
  const back=k===2||k===3,top=tape?103:85
  let g=word(200,27,k===0?'今は '+now+'こ':k===1?'入れたのは '+extra+'こ':back?'入れる 前':'もとに もどすと',23)
  if(tape){
   g+=box(x,top-20,(k?first:now)*step,40,sky29,ink,1)
   if(k)g+=at('extra35',x+step*first,back?158:top,box(0,-20,step*extra,40,k?sun:sky29,ink,1)+(k?word(step*extra/2,8,extra+'こ',22):''))
   if(!back)g+=arc35(x,now*step,83,false,'ぜんぶ '+now+'こ')
   if(k)g+=word(x+first*step/2,top+8,k<3?'□':first+'こ',23)
   if(!back&&k)g+=arc35(x,step*first,123,true,'はじめ')+arc35(x+step*first,step*extra,123,true,'ふえた分')
   if(back)g+=word(x+first*step/2,158,'入れた 分 →',19)
  }else{
   g+=box(x-10,top-28,step*now+20,56,'#eef8ff',ink,8)
   for(let i=0;i<now;i++){
    const end=i>=first
    g+=chip35(i,x+step*(i+.5),back&&end?149:top,k&&end?sun:sky29)
   }
   if(back)g+=word(x+first*step/2,157,'入れた 分 →',19)
  }
  g+=word(200,214,k===0?'はじめは □こ':k===1?'□ ＋ '+extra+' ＝ '+now:k===2?'入れた 分を 外す':k===3?now+' − '+extra+' ＝ '+first:first+' ＋ '+extra+' ＝ '+now,24)
  const t=['今の 数から 見ます。','ふえた 分は 中に あります。','その 分だけ 外します。','はじめは '+first+'こ。','足して 今の 数に もどりました。'][k]
  const v=['いまは、'+ko34(now)+'。はじめの かずを みつけます。','あとから いれた '+ko34(extra)+'も、なかに あります。','その ぶんだけ はずします。',num31(now)+' ひく '+num31(extra)+'。はじめは '+ko34(first)+'。',num31(first)+' たす '+num31(extra)+'。いまの '+ko34(now)+'に もどりました。'][k]
  out.push(frame(t,g,v))
 }
 return out
}

// Same eight cards. Hide a different role, then reverse the action.
// A tape shows the part/whole relation. Cards show the time order.
function boxstoryStory([first,change,role],cards){
 const out=[],minus=role===2,sum=first+change,answer=[first,change,sum][role]
 const model=['□ ＋ 3 ＝ 8','5 ＋ □ ＝ 8','□ − 3 ＝ 5'][role]
 const find=['8 − 3 ＝ 5','8 − 5 ＝ 3','5 ＋ 3 ＝ 8'][role]
 const roleName=['はじめ','ふえた 分','とる 前'][role]
 const tile=(i,x,y,c)=>at('sheet35-'+i,x,y,box(-15,-20,30,40,c,ink,3))
 for(let k=0;k<5;k++){
  const reveal=k===4
  const label=i=>role===i&&!reveal?'□':[first,change,sum][i]
  let g=word(200,28,k===0?roleName+'を □に':k<=2?'お話の 式':k===3?'□の 見つけ方':'たしかめ',23)
  if(cards){
   const separate=minus?k===1||k===2:k===0||k===3
   const leftLow=role===1&&k===3
   for(let i=0;i<sum;i++){
    const right=i>=first,lower=separate&&(leftLow?!right:right)
    g+=tile(i,53+42*i,lower?147:88,right?sun:sky29)
   }
   if(!separate)g+=word(200,56,'ぜんぶ '+label(2)+'まい',20)
   if(separate){
    g+=word(leftLow?306:137,154,leftLow?'外す 5まい':minus?'とった 3まい':role===1?'ふえた □まい':'入れる 3まい',20)
    g+=word(leftLow?284:136,55,leftLow?'□まい':minus?'あと 5まい':label(0)+'まい',20)
   }else{
    g+='<g data-after-join>'+word(137,151,label(0)+'まい',21)+word(303,151,label(1)+'まい',21)+'</g>'
   }
  }else{
   const split=minus?(k===1||k===2):k===3,x=40,w=40
   g+=at('head35',x,split&&role===1?148:96,box(0,0,first*w,36,sky29,ink,2)+word(100,26,label(0)+'まい',21))
   g+=at('tail35',x+first*w,split&&role!==1?148:96,box(0,0,change*w,36,sun,ink,2)+word(60,26,label(1)+'まい',21))
   if(!split)g+=arc35(x,sum*w,96,false,(minus?'とる前 ':'あと ')+label(2)+'まい')
   if(!split)g+='<g data-after-join>'+arc35(40,200,132,true,minus?'のこり':'はじめ')+arc35(240,120,132,true,minus?'とった分':'ふえた分')+'</g>'
   else g+=word(role===1?300:140,172,minus?'とった 分 →':role===0?'右を 外す':'左を 外す',20)
  }
  const caption=[
    ['はじめの 数を かくします。','3まい 入れて 8まい。','はじめの 所に □。','8まいから 3まい 外します。','5まいに 3まい 足すと 8まい。'],
    ['ふえた 分を かくします。','5まいから 8まいに。','足した 数の 所に □。','8まいから はじめの 5まいを 外します。','5まいに 3まい 足すと 8まい。'],
    ['とる 前の 数を かくします。','3まい とると 5まい。','とる 前の 所に □。','とった 3まいを もどします。','8まいから 3まい とると 5まい。']
  ][role][k]
  const v=[
    ['はじめの かずを かくします。','さんまい いれて 八枚。','はじめの ところに しかく。','八枚から さんまい はずします。のこりわ、ごまい。','ごまいに さんまい たすと 八枚。'],
    ['ふえた ぶんを かくします。','ごまいから 八枚に。','たした かずの ところに しかく。','八枚から はじめの ごまいを はずします。のこりわ、さんまい。','ごまいに さんまい たすと 八枚。'],
    ['とる まえの かずを かくします。','さんまい とると ごまい。','とる まえの ところに しかく。','とった さんまいを もどします。ぜんぶで 八枚。','八枚から さんまい とると ごまい。']
  ][role][k]
  g+=word(200,218,k<2?roleName+'が □まい':k===2?model:reveal?model.replace('□',answer):find,24)
  out.push(frame(caption,g,v))
 }
 return out
}
