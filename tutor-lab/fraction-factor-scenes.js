// Fraction-factor stories. One whole, one group and one metre are three
// different references. Always name the one currently used in the picture.
function simplify19(n,d){
 let a=n,b=d
 while(b)[a,b]=[b,a%b]
 return [n/a,d/a]
}
const read19=n=>sayDigit[n]||(n<20?'':sayDigit[Math.floor(n/10)])+'じゅう'+(n%10?sayDigit[n%10]:'')
const ko19=n=>({1:'いっこ',6:'ろっこ',8:'はっこ'})[n]||read19(n)+'こ'
const name19=(n,d)=>d===1?String(n):d+'分の'+n
const voice19=(n,d)=>d===1?read19(n):read19(d)+'ぶんの'+read19(n)
function num19(x,y,n,d=1,z=23){
 return d===1?word(x,y+8,n,z+3):unitFraction(x,y,n,d,z)
}
function eq19(a,b,op,c,d,n,m){
 const done=n!==undefined,x=done?50:133
 return num19(x,191,a,b)+word(x+72,199,op,27)+num19(x+144,191,c,d)+
   (done?word(266,199,'＝',27)+num19(338,191,n,m):'')
}
// Adapted from the aligned marks and linked guides of bunsu_shosu_seisu.html
// (nl and review). The second scale is never stretched independently.
function scale19(n,span,top,bot,focus,guide,unit){
 const w=300/n,x=i=>73+w*i
 const axis=(y,label)=>word(32,y+7,label,19)+line(x(0),y,x(n),y)+many(n+1,j=>line(x(j),y-6,x(j),y+6))
 let art=axis(57,unit)+axis(107,unit==='こ'?'倍':'組')
 for(const i of new Set([0,span,focus])){
  if(i==null)continue
  const link=i?line(x(i),63,x(i),101,i===focus?callout:sea,3,'stroke-dasharray="5 5"'):''
  const labels=(top(i)?num19(x(i),24,...top(i),18):'')+(bot(i)?num19(x(i),139,...bot(i),18):'')
  art+=i===focus?revealAt(300,link+labels):link+labels
 }
 if(guide)art+=many(guide,j=>revealAt(j*185,line(x(j)+4,82,x(j+1)-4,82,(Math.floor(j/span)%2?callout:sea),8)))
 return art
}
function ofsetStory([n,c,d],axis){
 const each=n/d,m=each*c,total=Math.max(d,c),out=[]
 const first=n===6&&c===2
 const diagram=k=>{
  if(axis)return scale19(total,d,i=>[i*each,1],i=>i===d?[1,1]:!i?[0,1]:[i,d],k===0?null:k===1?1:c,k===0?0:k===1?1:c,'こ')
  const w=344/total,x=i=>28+i*w
  let s=word(x(d/2),24,n+'こで 1倍',21)+line(x(0),33,x(d),33,navy,3)
  if(k)s+=many(k>=2?total:d,j=>box(x(j)+4,42,w-8,53,j<(k===1?1:c)?'#fff2ba':'#f0f6f9',j<d?ink:callout,9))
  for(let j=0;j<(k>=2?total:d);j++){
   const on=k===1?j===0:j<c
   const tokens=many(each,i=>at('bead'+j+'_'+i,k?x(j+.5)+(i-.5)*30:200+32*(2*j+i-(n-1)/2),68,ball(12,!k||on?sea:'#b3c4cc')))
   s+=j>=d?revealAt(420,tokens):tokens
   if(k&&on)s+=revealAt(j*190,word(x(j+.5),121,each+'こ',21))
  }
  if(k===1)s+=word(200,153,d+'組に 分ける',21)
  if(k>=2)s+=word(200,153,c>d?'同じ 組を もう 1つ':'この '+c+'組分',21,callout)
  return s
 }
 const add=(k,text,speech,eq)=>out.push((k===3?frame:moving)(text,diagram(k)+eq,speech))
 add(0,axis?'上は 玉の 数。下は 何倍かを 表すよ。':n+'この 玉を 1倍と 見るよ。',axis?'うえわ たまの かず。したわ なんばいかを あらわすよ。':ko19(n)+'の たまを いちばいと みるよ。',word(200,201,'もとの 数　'+n+'こ',25))
 add(1,(first?'同じ 数ずつ ':'')+d+'つに 分けると、1つ分は 2こ。',(first?'おなじ かずずつ ':'')+read19(d)+'とうぶんすると、ひとつぶんわ にこ。',word(200,201,n+' ÷ '+d+' ＝ 2',26))
 add(2,name19(c,d)+'倍は、2こずつ '+c+'組分。',voice19(c,d)+'ばいわ、にこずつ '+read19(c)+'くみぶん。',word(200,201,'2 × '+c+' ＝ '+m,26))
 add(3,(c>d?'1倍を こえて ':'合わせて ')+m+'こだね。',(c>d?'いちばいを こえて ':'あわせて ')+ko19(m)+'だね。',eq19(n,1,'×',c,d,m,1))
 return out
}

// areaFigure in fraction-operations-app.js uses independent column and
// row masks. A cell in both masks retains BOTH its slash and dot.
function crossgridStory([a,b,c,d],tape){
 const n=a*c,m=b*d,[num,den]=simplify19(n,m),out=[]
 const draw=k=>{
  const w=300/b
  if(tape){
   let s=word(200,25,'帯 1本が 1',22)
   s+=many(b,i=>box(50+w*i,39,w,43,i<a&&k<3?'#c2ebe5':'white',ink,0))
   if(k>=1)s+=many(b,i=>many(d-1,j=>revealAt(95*i,line(50+w*(i+(j+1)/d),41,50+w*(i+(j+1)/d),80,sea,2))))
   if(k>=2)s+=many(a,i=>many(c,j=>at('bit'+i+'_'+j,50+(k>=3?i*c+j:i*d+j)*w/d,k>=3?103:39,
    box(0,0,w/d,43,lemon,ink,0)+word(w/d/2,28,i*c+j+1,18))))
   if(k===2)s+=word(200,130,'色の 部分から '+c+'つずつ',21)
   if(k>=3)s+=box(50,103,300,43,'none',ink,1,'stroke-dasharray="4 5"')+many(m-n,i=>line(50+(i+n)*w/d,104,50+(i+n)*w/d,145,'#a7bcc3',1))
   return s
  }
  const h=124/d
  let s=word(200,22,k===0?'横の '+a+'列':k===1?'上の '+c+'行':'両方の しるしを 数える',20)
  s+=many(b*d,i=>{
   const col=i%b,row=Math.floor(i/b),x=50+col*w,y=30+row*h
   const across=col<a,down=k>=1&&row<c
   let v=box(x,y,w,h,across?'#d4f4ed':'white',ink,0)
   if(across)v+=line(x+6,y+h-6,x+w-6,y+6,sea,3)
   if(down)v+=revealAt(k===1?row*275:0,at('mark'+i,x+w*.27,y+h*.32,ball(5,sun)))
   if(k>=2&&across&&down)v+=revealAt((row*a+col)*145,box(x+2,y+2,w-4,h-4,'none',callout,2)+word(x+w*.74,y+h*.81,row*a+col+1,18))
   return v
  })
  return s
 }
 const add=(k,text,spoken,bottom)=>out.push((k>=3?frame:moving)(text,draw(k)+bottom,spoken))
 add(0,tape?'帯の '+name19(a,b)+'を 使うよ。':'紙 1枚の '+name19(a,b)+'に 斜線を 引くよ。',tape?'おびの '+voice19(a,b)+'を つかうよ。':'かみ いちまいの '+voice19(a,b)+'に しゃせんを ひくよ。',num19(200,191,a,b))
 add(1,tape?'1区切りを さらに '+d+'等分。':'その '+name19(c,d)+'を とるため、上から 点を つけるよ。',tape?'ひとくぎりを さらに '+read19(d)+'とうぶん。':'その '+voice19(c,d)+'を とるため、うえから てんを つけるよ。',word(200,202,'全部で '+b+' × '+d+' ＝ '+m,25))
 add(2,tape?'色の ついた 所から '+c+'つずつ とるよ。':'斜線と 点が 重なるのは '+n+'ます。',tape?'いろの ついた ところから '+ko19(c)+'ずつ とるよ。':'しゃせんと てんが かさなるのわ '+read19(n)+'ます。',word(200,202,'選んだ 数　'+a+' × '+c+' ＝ '+n,24))
 add(3,'全部で '+m+'こ。そのうちの '+n+'こだね。','ぜんぶで '+ko19(m)+'。そのうちの '+ko19(n)+'だね。',eq19(a,b,'×',c,d,n,m))
 if(num!==n)add(4,'約分すると '+name19(num,den)+'。','やくぶんすると '+voice19(num,den)+'。',eq19(n,m,'＝',num,den))
 return out
}

// Mark out the common unit first, then measure the tail against one group,
// not against one metre. The dashed end is never counted as ribbon.
function howmanyStory([a,b,c,d],axis){
 const unit=simplify19(b,d)[0]*d,total=a*unit/b,group=c*unit/d
 const [num,den]=simplify19(total,group),full=Math.floor(total/group),rem=total%group
 const out=[]
 const diagram=k=>{
  if(axis){
   const x=k===0?null:total
   return scale19(unit,group,i=>i?simplify19(i,unit):[0,1],i=>!i?[0,1]:i===group?[1,1]:k>=2?[num,den]:null,x,k>=1?total:group,'m')
  }
  const w=300/unit
  let s=word(200,25,'1mを '+unit+'等分',22)
  const bar=(j,y,n,ref)=>box(50+w*j,y,w,37,j>=n?'white':ref?lemon:k<2?mint:(Math.floor(j/group)%2?'#b4dcff':mint),ink,0)
  s+=many(unit,j=>bar(j,36,group,true)+bar(j,105,total,false))
  s+=box(50,36,group*w,37,'none',callout,1,'style="stroke-width:4"')+word(50+group*w/2,96,'1組',19,callout)
  if(k>=1)s+=at('measure',50+Math.max(0,k>=2?Math.ceil(total/group)-1:0)*group*w,105,box(0,0,group*w,37,'none',callout,1,'style="stroke-width:4"'))
  if(k>=2)s+=many(full,i=>revealAt(i*210,box(50+w*group*(i+.5)-11,111,22,25,'white','none',6)+word(50+w*group*(i+.5),131,i+1,22)))
  if(k>=2&&rem)s+=revealAt(460,many(rem,i=>at('tail'+i,50+w*(full*group+i+.5),123,ball(6,sun))))
  return s
 }
 const add=(k,t,v,art)=>out.push((k===3?frame:moving)(t,diagram(k)+art,v))
 add(0,name19(c,d)+'mを 1組と 見るよ。',voice19(c,d)+'めーとるを ひとくみと みるよ。',num19(137,191,c,d)+word(241,201,'m ＝ 1組',25))
 add(1,axis?'長さの 目盛りから、下へ たどるよ。':'下の '+name19(a,b)+'mに、1組を 重ねるよ。',axis?'ながさの めもりから したへ たどるよ。':'したの '+voice19(a,b)+'めーとるに ひとくみを かさねるよ。',eq19(a,b,'÷',c,d))
 const part=rem?name19(rem,group)+'組':''
 add(2,rem?'1組の '+group+(axis?'目盛り':'ます')+'のうち '+rem+(axis?'目盛り':'ます')+'で、'+part+'。':full+'組 ぴったり。',rem?'ひとくみの '+read19(group)+(axis?'めもり':'ます')+'のうち '+read19(rem)+(axis?'めもり':'ます')+'で、'+voice19(rem,group)+'くみ。':read19(full)+'くみ ぴったり。',rem?(full?word(133,201,full+'組 ＋',25):'')+num19(full?232:180,191,rem,group)+word(full?285:230,202,'組',24):word(200,202,full+'組',26))
 add(3,rem&&full?'半分も 数えて、合わせて '+name19(num,den)+'組。':'答えは '+name19(num,den)+'組分。',rem&&full?'はんぶんも かぞえて あわせて '+voice19(num,den)+'くみ。':'こたえわ '+voice19(num,den)+'くみぶん。',eq19(a,b,'÷',c,d,num,den))
 return out
}

// A uniform wire: divide its mass by the number of short pieces and
// collect enough pieces to make one metre. Alternate: normalize both bars.
function flipunitStory([a,b,c,d],stretch){
 const out=[],[num,den]=simplify19(a*d,b*c),[one,base]=simplify19(a,b*c)
 const piece=300/Math.max(c,d),start=50,unit=c>d?220:260
 const wire=k=>{
  const count=k<2?c:d
  let s=word(200,26,k===0?'同じ 太さの 針金':k===1?'1切れの 重さ':'1m分を つなぐ',22)
  for(let i=0;i<count;i++){
   const x=start+piece*i
   const rod=at('wire'+i,x,54,box(0,0,piece,30,k===1&&i?'#dce5ec':mint,ink,3)+
    (k?line(5,7,piece-9,7,'white',3):''))
   s+=k===2?revealAt(i*190,rod):rod
  }
  const length=k===1?piece:count*piece
  s+=line(start,44,start+length,44,callout)+line(start,38,start,49,callout)+line(start+length,38,start+length,49,callout)
  const pair=(x,n,m,u)=>num19(x,125,n,m,21)+word(x+48,135,u,22)
  return s+pair(82,...(k===1?[1,d]:k===0?[c,d]:[1,1]),'m')+word(200,132,'の 重さ',21)+pair(292,...(k===1?[one,base]:k===0?[a,b]:[num,den]),'kg')
 }
 const bars=k=>{
  const ratio=k===0?1:k===1?1/c:d/c
  const row=(y,n,m,col,id)=>{
   const [p,q]=simplify19(n*(k>=2?d:1),m*(k===0?1:c))
   const width=unit*n/m*ratio
   return num19(32,y+14,p,q,19)+'<g data-resize="'+id+'">'+box(66,y,width,30,col,ink,2)+'</g>'+
    at(id,66+width,y,line(0,-4,0,34,ink,4))
  }
  return word(200,24,k===0?'上を 下で わる':k===1?'両方を '+c+'で わる':'両方を '+d+'倍',22)
   +line(66+unit,34,66+unit,145,navy,2,'stroke-dasharray="4 4"')+word(66+unit+18,99,'1',21,navy)
   +row(47,a,b,mint,'originalEnd')+row(108,c,d,lemon,'unitEnd')
 }
 const add=(k,t,v,eq)=>out.push(moving(t,(stretch?bars:wire)(k)+eq,v))
 add(0,stretch?'上下を 同じ 倍率で 変えると、何組分かは 同じ。':name19(c,d)+'mで '+name19(a,b)+'kg。1mの 重さを 見るよ。',stretch?'ふたつを おなじ ばいりつで かえると、なんくみぶんかは おなじ。':voice19(c,d)+'めーとるで '+voice19(a,b)+'きろぐらむ。いちめーとるの おもさを みるよ。',eq19(a,b,'÷',c,d))
 add(1,stretch?'下の 分子を 1に。上も 同じ 数で わるよ。':c+'等分すると、1切れが '+name19(1,d)+'m。',stretch?'したの ぶんしを いちに。うえも おなじ かずで わるよ。':read19(c)+'とうぶんすると、ひときれが '+voice19(1,d)+'めーとる。',eq19(a,b,'÷',c,1,one,base))
 add(2,stretch?'上下を '+d+'倍。下が 1に なったね。':'1mには '+d+'切れ。重さも '+d+'倍だよ。',stretch?'じょうげを '+read19(d)+'ばい。したが いちに なったね。':'いちめーとるにわ '+read19(d)+'きれ。おもさも '+read19(d)+'ばいだよ。',eq19(one,base,'×',d,1,num,den))
 const factor=word(200,28,'わる数を 1に する 倍率',22)+
   '<g transform="translate(0 -109)">'+eq19(c,d,'×',d,c,1,1)+'</g>'
 const times=num19(30,185,a,b,21)+word(109,194,'÷ '+c+' × '+d,23)+word(192,194,'＝',23)+num19(243,185,a,b,21)+word(293,194,'×',25)+num19(346,185,d,c)
 out.push(moving(c+'で わって '+d+'倍。これは '+name19(d,c)+'倍。',factor+revealAt(330,times),read19(c)+'で わって '+read19(d)+'ばい。これわ '+voice19(d,c)+'ばい。'))
 const original=num19(50,63,a,b)+word(122,71,'÷',27)+num19(194,63,c,d)
 out.push(moving('わられる数は そのまま。わる数の 逆数を かけるよ。',original+word(197,136,'↓',28,sea)+word(52,134,'そのまま',18)+word(270,132,'逆数',22,sea)+revealAt(420,eq19(a,b,'×',d,c,num,den)),'わられるかずわ そのまま。わるかずの ぎゃくすうを かけるよ。'))
 add(3,stretch?'1で わると、上の 数が そのまま 答え。':'1mの 重さは '+name19(num,den)+'kg。',stretch?'いちで わると、うえの かずが そのまま こたえ。':'いちめーとるの おもさわ '+voice19(num,den)+'きろぐらむ。',eq19(a,b,'÷',c,d,num,den))
 return out
}

// Keep the moving edge attached to its bar. Both rows move by exactly
// the same factor even on rewind. The vertical guide for one never moves.
function resize19(board,from,animations){
 for(const g of board.querySelectorAll('[data-resize]')){
  const previous=from.get(g.dataset.resize)
  if(!previous)continue
  const rect=g.firstElementChild,x=rect.x.baseVal.value
  const f=(previous[0]-x)/rect.width.baseVal.value
  if(f===1)continue
  animations.push(g.animate([{transform:'translateX('+x+'px) scaleX('+f+') translateX(-'+x+'px)'},{transform:'translateX('+x+'px) scaleX(1) translateX(-'+x+'px)'}],{duration:770,easing:'ease-in-out'}))
 }
}
