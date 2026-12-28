// The three colours are stable through each demonstration. Shape, unit
// marks, position and labels convey the same information without colour.
const color36=i=>[sky29,sun,mint28][i]
const say36=n=>num31(n)||({11:'じゅういち',13:'じゅうさん',20:'にじゅう',22:'にじゅうに'})[n]
const cards36=n=>({5:'五枚',8:'八枚'})[n]||num31(n)+'まい'
function tilepairStory([a,b,extra],strip){
 const out=[],total=a+b
 for(let k=0;k<5;k++){
  let g=word(200,28,'まる と しかく を あわせる',22)
  const left=200-18*total
  for(const [i,n] of [a,b].entries()){
   const moved=k>i
   const x=moved?left+(i?a*36:0):i?186:32
   const y=moved?123:57
   const shape=j=>i?box(36*j+4,-14,28,28,sun,ink,2):bead29(36*j+18,0,14,sky29)
   const art=strip&&moved?box(0,-19,36*n,38,color36(i),ink,1)+word(18*n,8,n,24):many(n,shape)
   g+=at('tile36-'+i,x,y,art)
   if(moved)g+=word(x+18*n+(i?6:-6),96,(i?'しかく ':'まる ')+n+'こ',20)
  }
  if(extra)g+='<path d="M145 42l17 29h-34Z" fill="'+mint28+'" stroke="'+ink+'" stroke-width="2"/>'
  if(k>=3)g+=arc35(left,total*36,143,true,k===3?'あわせる':'ぜんぶで '+total+'こ')
  g+=word(200,221,[extra?'さんかくは おいて おく':'ふたつの かたち',a+'こ',a+'こ と '+b+'こ',a+' ＋ '+b,a+' ＋ '+b+' ＝ '+total][k],23)
  const t=[extra?'まると しかくだけを みます。':'かたちごとに みます。','まるは '+a+'こ。','しかくは '+b+'こ。','あわせるときは ＋。','ぜんぶで '+total+'こです。'][k]
  const s=[extra?'まると しかくだけを みます。':'かたちごとに みます。','まるは にこ。','しかくは '+ko34(b)+'。','あわせるときは、たす。','に たす '+num31(b)+'。ぜんぶで '+ko34(total)+'です。'][k]
  out.push(frame(t,g,s))
 }
 return out
}

function twoarrivalsStory([a,b,c],axis){
 const mid=a+b,total=mid+c,out=[]
 for(let k=0;k<5;k++){
  const now=k===0?a:k<=2?mid:total
  let g=word(200,29,['はじめ','1かいめ　＋ '+b,'とちゅう','2かいめ　＋ '+c,'さいご'][k],23)
  if(axis){
   const x=n=>28+43*n
   g+=line(x(0),131,x(8),131)+many(9,i=>line(x(i),125,x(i),139)+word(x(i),164,i,21))
   const jump=(start,end,y,color)=>{
    const u=x(start),v=x(end)
    return line(u,y,v,y,color,4)+line(v-10,y-8,v,y,color)+line(v-10,y+8,v,y,color)+word((u+v)/2,y-10,'＋'+(end-start),20,color)
   }
   if(k)g+=jump(a,mid,82,navy)
   if(k>=3)g+=c?jump(mid,total,105,sea):word(x(mid)+64,110,'＋0',21,sea)
   if(k>=2)g+=line(x(mid),84,x(mid),121,navy,2,'stroke-dasharray="4 4"')
   g+=chip35(0,x(now),131,sun)
  }else{
   const origin=200-total*21
   g+=box(18,111,364,66,'#eef7fc',ink,7)
   for(let i=0;i<total;i++){
    const group=i<a?0:i<mid?1:2
    const inBox=i<now
    g+=at('card36-'+i,origin+21+i*42,inBox?144:69,box(-16,-21,32,42,color36(group),ink,4))
   }
   if(k===2||k===3)g+=box(origin,117,mid*42,54,'none',navy,6,'stroke-dasharray="5 4"')
   if((k===2||k===3)&&!c)g+=word(200,82,'つぎの カードは 0まい',21)
  }
  const equation=k===0?a+'まい':k<=2?a+' ＋ '+b+' ＝ '+mid:k===3?mid+' ＋ '+c+' ＝ '+total:a+' ＋ '+b+' ＋ '+c+' ＝ '+total
  g+=word(200,214,equation,24)
  const t=['カードは 3まい。','2まい もらって 5まい。','つぎは 5から はじめます。',c?'あと '+c+'まい もらいます。':'0まいなら うごきません。','さいごは '+total+'まい。'][k]
  const s=['かあどは さんまい。','にまい もらって ごまい。','つぎは、ごから はじめます。',c?'あと '+(c===1?'いちまい':'さんまい')+' もらいます。':'ぜろまいなら うごきません。','さいごは '+cards36(total)+'です。'][k]
  out.push(frame(t,g,s))
 }
 return out
}

function swapaddStory([a,b],tape){
 const out=[],sum=a+b,u=40,left=200-sum*u/2
 for(let k=0;k<6;k++){
  const swapped=k>=2,apart=k===1||k===2,take=k===5
  let g=word(200,27,['二つの 部分','青は 上、黄色は 下へ','左右を 入れかえる','同じ はしに そろえる','ぜんぶは 同じ','青を とって たしかめる'][k],21)
  g+=many(2,i=>line(left+sum*u*i,47,left+sum*u*i,169,navy,2,'stroke-dasharray="5 4"'))
  for(const [i,n] of [a,b].entries()){
   const x=left+u*(swapped?(i?0:b):(i?a:0))
   const y=apart?(i?145:70):take?(i?76:145):104
   const art=tape?box(0,-23,n*u,46,color36(i),ink,1)+word(n*u/2,8,n,25):
    box(0,-23,n*u,46,'#f7fbfc',ink,7)+many(n,j=>bead29(j*u+20,0,15,color36(i)))
   g+=at('swap36-'+i,x,y,art+(i?'':line(6,-19,n*u-6,-19,navy,3)))
  }
  if(!apart&&!take)g+=arc35(left,u*sum,127,true,'ぜんぶ '+sum+'こ')
  const before=a+' ＋ '+b,after=b+' ＋ '+a
  g+=word(200,214,take?sum+' − '+a+' ＝ '+b:k===4?before+' ＝ '+after:(swapped?after:before)+(apart?'':' ＝ '+sum),24)
  const t=[a+'こと '+b+'こを 合わせます。','まとまりの まま 動かします。','青は 右へ。黄色は 左へ。','＋は そのまま。',a===b?'同じ 数でも 場所は かわりました。':'順番が かわっても '+sum+'こ。','青の '+a+'こを とると '+b+'こ。'][k]
  const s=[ko34(a)+'と '+ko34(b)+'を あわせます。','まとまりの まま うごかします。','あおは みぎへ。きいろは ひだりへ。',num31(b)+' たす '+num31(a)+'。たす しるしは そのまま。',a===b?'どちらも よんこ。ばしょが かわっても はっこ。':'じゅんばんが かわっても、'+ko34(sum)+'。','あおの '+ko34(a)+'を とると、'+ko34(b)+'。'][k]
  out.push(frame(t,g,s))
 }
 return out
}

// app-56 renderQuantityGrouping: the window changes, the terms do not.
// The right subtotal must stay to the right of the unused first term.
function pairfirstStory([a,b,c],tape){
 const out=[],total=a+b+c,L=a+b,R=b+c
 const step=Math.floor(340/total),x0=200-step*total/2
 for(let k=0;k<6;k++){
  const right=k===3||k===4,group=k>0&&k<5
  let g=word(200,26,['三つの 数','左の 二つから','右も 足す','今度は 右の 二つから','左も 足す','同じ 数に なった'][k],22)
  const xs=tape?[x0,x0+a*step,x0+L*step]:[28,148,268]
  const widths=tape?[a*step,b*step,c*step]:[104,104,104]
  for(const [i,n] of [a,b,c].entries()){
   const x=xs[i],w=widths[i]
   if(tape)g+=box(x,68,w,46,color36(i),ink,1)+word(x+w/2,99,n,23)
   else{
    g+=box(x,42,w,100,'white',ink,6)+word(x+w/2,67,n,22)
    g+=many(n,j=>bead29(x+14+19*(j%5),82+22*Math.floor(j/5),8,color36(i)))
   }
  }
  if(group){
   const i=right?1:0,x=xs[i],w=xs[i+1]-x+widths[i+1]
   const partial=right?R:L, y=tape?68:42,h=tape?46:100
   g+=at('window36',x,y,box(-6,-6,w+12,h+12,'none',sea,9,'style="stroke-width:4" data-before="'+(tape?(right?L:R)*step+12:w+12)+'"'))
   g+=word(x+w/2,tape?158:176,(right?b:a)+'＋'+(right?c:b)+'＝'+partial,21,sea)
  }
  if(k===5)g+=word(200,175,L+' ＋ '+c+' ＝ '+a+' ＋ '+R,21)
  const eq=[a+' ＋ '+b+' ＋ '+c,'（'+a+' ＋ '+b+'） ＋ '+c,L+' ＋ '+c+' ＝ '+total,a+' ＋ （'+b+' ＋ '+c+'）',a+' ＋ '+R+' ＝ '+total,a+' ＋ '+b+' ＋ '+c+' ＝ '+total]
  g+=word(200,215,eq[k],23)
  const target=L%10===0?L:R
  const t=['数の ならびは かえません。','わくの 中が 先です。','のこりの '+c+'も 足します。','わくだけ 右に うつします。','のこりの '+a+'も 足します。',target+'を 作ると 足しやすいね。'][k]
  const s=['かずの ならびは かえません。',say36(a)+' たす '+say36(b)+' は、'+say36(L)+'。','のこりの '+say36(c)+'も たすと、'+say36(total)+'。','わくだけ みぎへ。'+say36(b)+' たす '+say36(c)+' は '+say36(R)+'。','のこりの '+say36(a)+'も たすと、'+say36(total)+'。','どちらも '+say36(total)+'。'+say36(target)+'を つくると たしやすいね。'][k]
  out.push(frame(t,g,s))
 }
 return out
}
