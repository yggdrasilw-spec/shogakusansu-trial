// Distances are encoded once. A label sticks to its strip and moves with it.
// Each comparison has an equality case, not just two possible winners.
const lengthPaper='#ffcd73',lengthGreen='#82daca'
function endGuide(x,y,b,c=navy){
 return line(x,y,x,b,c,3,'stroke-dasharray="6 6"')
}
function spanMark(left,right,y,c=callout){
 return line(left,y,right,y,c,5)+line(left,y-7,left,y+7,c)+line(right,y-7,right,y+7,c)
}
function lengthResult(a,b,top,bottom){
 return a===b?'はしが ぴったり。おなじ ながさだよ。':(a>b?top:bottom)+'が はみだすね。'+(a>b?top:bottom)+'が ながい。'
}
function alignEnds([a,b],right){
 const w=37,ax=right?376-a*w:111,initial=right?87:174,bx=right?376-b*w:ax
 const anchor=right?376:ax
 const left=right?bx:bx+b*w,other=right?ax:ax+a*w
 const strip=(k,x,y,n,thick,color,label)=>at(k,x,y,box(0,-thick/2,n*w,thick,color,ink,1)+word(n*w/2,8,label,24))
 const art=step=>{
  const x=step>=2?bx:initial
  let s=strip('upper',right&&!step?143:ax,70,a,38,lengthGreen,'うえ')+strip('lower',x,143,b,52,lengthPaper,'した')
  if(right)s+=box(anchor,16,15,170,'#c2d9ed',navy,1)
  if(step>=1&&!right)s+=endGuide(anchor,24,step===1?108:179)+point(anchor,35)
  if(step===1)s+=right?line(x+b*w+12,143,363,143,callout,5)+line(353,133,363,143,callout,5)+line(353,153,363,143,callout,5):pointLower(x,175)
  if(step===2)s+=word(right?332:anchor,208,'ぴったり',23,navy)
  if(step===3){
   s+=endGuide(other,42,178,callout)
   if(a!==b)s+=spanMark(Math.min(left,other),Math.max(left,other),191)
   else s+=word(other,208,'ぴったり',23,callout)
  }
  return s
 }
 return [
  frame(a===b?'ふとさが ちがうね。ながさを くらべるよ。':'うえと したの おびを くらべるよ。',art(0)),
  frame(right?'うえを かべに つけるよ。':'ひだりの はしを みてね。',art(1)),
  frame(right?'したも かべまで すべらせるよ。':'したを すべらせて、はしを そろえるよ。',art(2)),
  frame(right&&a!==b?'ひだりに でた '+(a>b?'うえ':'した')+'が ながい。':lengthResult(a,b,'うえ','した'),art(3))]
}
function pointLower(x,y){
 return at('lowerTip',x,y,'<path d="M-9 13 L0 0 L9 13 M0 13 V26" stroke="#aa460e" stroke-width="6" fill="none" stroke-linejoin="round"/>')
}
// The original shelves never move. A full sheet is marked at BOTH ends,
// or a cord is cut to fit. Only this transferable object crosses the gap.
function copySpan([a,b],cord){
 const x=49,z=112,w=39,end=z+a*w,target=z+b*w
 const shelf=(key,X,Y,n,label)=>at(key,X,Y,box(0,0,n*w,29,'#ffdfa2',ink,1)+
  many(2,i=>box(i?n*w-18:5,29,13,12,'#b98b52',ink,1))+word(n*w/2,23,label,22))
 const fixed=shelf('shelfA',x,41,a,'うえ')+shelf('shelfB',z,159,b,'した')
 const proxy=marked=>cord?box(0,-5,a*w+(marked?0:39),10,sea,sea,0)+
    (marked?'':line(a*w,-14,a*w,14,callout,4)):
    box(-23,-15,a*w+51,30,'#e4f6fa',navy,1)+
    (marked?box(0,-14,a*w,28,lengthGreen,'none',0)+line(0,-15,0,15,callout,5)+line(a*w,-15,a*w,15,callout,5):'')
 const shape=step=>{
  const moved=step>=3
  let s=fixed
  if(step)s+=at('carrier',moved?z:x,moved?140:24,proxy(step>=2))
  if(step===2)s+=endGuide(x,30,88)+endGuide(x+a*w,30,88)
  if(moved)s+=endGuide(z,113,207)
  if(step===4)s+=endGuide(end,114,204,callout)+(a!==b?spanMark(Math.min(end,target),Math.max(end,target),211):word(end,111,'ぴったり',23,callout))
  return s
 }
 return [
  frame('たなは うごかせないね。',shape(0)),
  frame(cord?'うえの たなに ひもを あてるよ。':'うえの たなに かみを あてるよ。',shape(1)),
  frame(cord?'たなと おなじ ながさに きるよ。':'りょうはしに しるしを つけるよ。',shape(2)),
  frame(cord?'ひもを はこんで、ひだりを そろえるよ。':'ひだりの しるしを はしに あわせるよ。',shape(3)),
  frame(a===b?'ぴったり。たなは おなじ ながさだね。':a>b?(cord?'ひも':'しるし')+'が みぎに でた。うえが ながい。':'したの たなが はみだす。したが ながい。',shape(4))]
}
// Adapt the 10 / 5 / 1 tick hierarchy of monosashi. The zero mark is
// deliberately inset so learners can distinguish zero from the plastic edge.
function lessonRule(x,y,count,unit,minor){
 return at('scale',x,y,box(-15,0,count*unit+30,70,'#fff3ce',ink,4)+
  many(count*10+1,i=>{
   const cm=i%10===0
   if(!cm&&!minor)return ''
   const X=i*unit/10
   return line(X,0,X,cm?32:i%5===0?23:13,ink,cm?3:2)+(cm?word(X,59,i/10,24):'')
  }))
}
function measureCentimetres([n,shift],tiles){
 const x=75,u=70,r=x+n*u
 const lineArt=box(x,60,n*u,26,lengthGreen,ink,1)
 const units=k=>many(k,i=>at('pieceCm'+i,x+i*u,91,box(0,0,u,44,'#ffda92',ink,1)+word(u/2,30,'1cm',22)))
 const name=n+'cm',voice=n+'せんちめーとる'
 if(tiles){
  const frames=[frame('この こまの はばが 1cmだよ。',lineArt+at('pieceCm0',20,150,box(0,0,u,44,'#ffda92',ink,1)+word(u/2,30,'1cm',22)),'この こまの はばが いっせんちめーとるだよ。')]
  for(let i=1;i<=n;i++)frames.push(frame(i===1?'はしから すきまを あけずに おくよ。':i+'こ。',lineArt+units(i)+point(x+(i-.5)*u,49)))
  frames.push(frame('1cmが '+n+'こで '+name+'だね。',lineArt+units(n)+spanMark(x,r,156)+word((x+r)/2,198,name,30),'いっせんちめーとるが '+n+'こで '+voice+'だね。'))
  return frames
 }
 const aligned=lineArt+lessonRule(x,92,4,u,false)+endGuide(x,48,123)
 const steps=[
  frame('ものさしの 0は ここだよ。',lineArt+lessonRule(x+shift,92,4,u,false)+pointLower(x+shift,171),'ものさしの ぜろは ここだよ。'),
  frame('0を テープの ひだりに あわせるよ。',aligned+pointLower(x,171),'ぜろを テープの ひだりに あわせるよ。')]
 for(let i=1;i<=n;i++){
  steps.push(frame(i===1?'せんと せんの あいだが 1cm。':i+'cm。',aligned+
   many(i,j=>spanMark(x+j*u+3,x+(j+1)*u-3,37,sea))+pointLower(x+i*u,171),
   i===1?'せんと せんの あいだが いっせんちめーとる。':i+'せんちめーとる。'))
 }
 steps.push(frame('みぎの はしまで '+name+'だね。',aligned+endGuide(r,48,123,callout)+word((x+r)/2,38,name,30)+pointLower(r,171),'みぎの はしまで '+voice+'だね。'))
 return steps
}
function shortTicks(mm,groups){
 const cm=Math.floor(mm/10),tail=mm%10,u=11,x=35,end=x+mm*u,bound=x+cm*10*u
 const result=cm+'cm'+(tail?' '+tail+'mm':'')
 const cmVoice=cm===1?'いっせんちめーとる':'にせんちめーとる'
 const one=cmVoice+(tail?' さんみりめーとる':'')
 const ruler=box(x,45,mm*u,27,lengthGreen,ink,1)+lessonRule(x,78,3,110,true)+endGuide(x,34,106)
 const blocks=k=>many(mm,i=>box(x+i*u,72,u,34,i<10*k?lengthGreen:'#ffda92',ink,0))
 const cluster=k=>blocks(k)+many(k,i=>spanMark(x+110*i+3,x+110*(i+1)-3,58,sea)+word(x+110*i+55,36,'10mm',23))
 if(groups){
  return [
   frame('1つが 1mm。ぜんぶで '+mm+'mm。',blocks(0)+word((x+end)/2,151,mm+'mm',28),'ひとつが いちみりめーとる。ぜんぶで '+(mm===10?'じゅう':mm===13?'じゅうさん':'にじゅうさん')+'みりめーとる。'),
   frame('10こずつ まとめるよ。',cluster(cm)),
   frame(tail?'のこりは 3mmだね。':'10mmが ちょうど 1cm。',cluster(cm)+
    many(cm,i=>word(x+110*i+55,147,'1cm',24))+(tail?word(bound+17,147,'3mm',21,callout):''),
    tail?'のこりは さんみりめーとるだね。':'じゅうみりめーとるが ちょうど いっせんちめーとる。'),
   frame('あわせて '+result+'だよ。',cluster(cm)+spanMark(x,end,136)+word((x+end)/2,186,result,28),'あわせて '+one+'だよ。')]
 }
 const frames=[frame('ちいさい ひとつぶんが 1mmだよ。',ruler+spanMark(x,x+u,26)+box(x,78,u,14,'#ffd471',callout,0),'ちいさい ひとつぶんが いちみりめーとるだよ。'),
  frame('10こで 1cm。ながい めもりまで。',ruler+many(10,i=>box(x+i*u,45,u,27,'#ffda92',ink,0))+spanMark(x,x+110,26)+pointLower(x+110,155),'じゅっこで いっせんちめーとる。ながい めもりまで。')]
 const base=ruler+many(cm,i=>spanMark(x+110*i+3,x+(i+1)*110-3,26,sea))
 if(cm===2)frames.push(frame('もう ひとつで 2cm。',base+pointLower(bound,155),'もう ひとつで にせんちめーとる。'))
 for(let i=1;i<=tail;i++)frames.push(frame(i===1?'ここからは 1mmずつ。':i+'mm。',base+many(i,j=>box(bound+j*u,45,u,27,'#ffda92',ink,0))+point(bound+i*u,37),i===1?'ここからは いちみりめーとるずつ。':i+'みりめーとる。'))
 frames.push(frame('はしまで '+result+'だね。',base+many(tail,j=>box(bound+j*u,45,u,27,'#ffda92',ink,0))+endGuide(end,30,108,callout)+word(200,198,result,30),'はしまで '+one+'だね。'))
 return frames
}
