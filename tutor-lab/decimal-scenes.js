// All four stories use written decimal strings or integer thousandths.
function decimalStep(text,art){
 const read='れい いち に さん よん ご ろく なな はち きゅう'.split(' ')
 const speak=s=>s.split('').map(x=>read[+x]).join(' ')
 const speech=text.replace(/10ます/g,'じゅうます').replace(/100ます/g,'ひゃくます').replace(/1れつ/g,'いちれつ').replace(/2れつ/g,'にれつ').replace(/(\d)\.(\d+)/g,(_,a,b)=>read[+a]+'てん '+speak(b)+' ')
  .replace(/10等分/g,'じゅうとうぶん').replace(/10倍/g,'じゅうばい').replace(/10本/g,'じゅっぽん')
  .replace(/1本/g,'いっぽん').replace(/1つ/g,'ひとつ').replace(/1ます/g,'ひとます')
  .replace(/100こ/g,'ひゃっこ').replace(/10こ/g,'じゅっこ').replace(/(\d+)こ/g,(_,s)=>({
   3:'さんこ',24:'にじゅうよんこ',34:'さんじゅうよんこ',2:'にこ',4:'よんこ',5:'ごこ',9:'きゅうこ',20:'にじゅっこ',23:'にじゅうさんこ',32:'さんじゅうにこ',
   43:'よんじゅうさんこ',52:'ごじゅうにこ'
  })[s]||s+'こ').replace(/10/g,'じゅう').replace(/\d/g,n=>+n?read[+n]:'ゼロ')
  .replace(/m/g,'メートル').replace(/一の 位/g,'いちの くらい').replace(/位/g,'くらい').replace(/ ＋ /g,' たす ').replace(/ ＝ /g,' わ、')
  .replace(/ は /g,' わ、').replace(/のくらい/g,'の くらい')
 return frame(text,art,speech)
}
const mint18='#bdeee1',blue18='#c7e3ff'
function decimalStrip(n,y){
 return many(10,i=>box(20+36*i,y,36,39,i<n?mint18:'white',i<n?sea:ink,0))
}
function hundredthStory(n,axis){
 const answer=filmDecimal.mill(n*10,2),out=[]
 const push=(caption,art)=>out.push(decimalStep(caption,art))
 if(axis){
  const ruler=(k,divided)=>word(200,33,'0 から 0.1 まで',25)+line(25,112,375,112)+
    many(divided?11:2,i=>{const x=25+i*(divided?35:350);return line(x,100,x,124)})+
    word(25,153,0,24)+word(369,153,'0.1',24)+line(25,112,25+k*35,112,sea,7)+
    at('marker18',25+k*35,112,ball(7))
  push('左は 0。右は 0.1。',ruler(0,false))
  push('間を 10等分するよ。',ruler(0,true)+word(200,202,'同じ はばが 10こ',25))
  push('ひと目もり 進むと 0.01。',ruler(1,true)+word(60,83,'0.01',25,sea))
  push('0から '+n+'目もり 進むよ。',ruler(n,true)+word(200,203,'0.01 が '+n+'こ',26))
  push('ここは '+answer+'。',ruler(n,true)+word(25+35*n,83,answer,25,sea)+word(200,203,'0.01 が '+n+'こ',26))
 }else{
  const sheet=()=>word(200,28,'ぜんぶで 1',23)+many(10,j=>many(10,i=>
   box(111+18*i,39+18*j,18,18,j?'white':i===0?sun:mint18,ink,0)))
  push('1を 10等分。上の 1れつが 0.1。',word(200,29,'ぜんぶで 1',23)+many(10,j=>box(110,39+18*j,180,18,j?'white':mint18,ink,0))+word(340,56,'0.1',24,sea))
  push('どの れつも さらに 10等分。',sheet()+word(54,56,'0.01',24,callout)+line(85,49,108,49,callout,2)+word(342,130,'100ます',21))
  push('上の 1れつだけ 大きく 見るよ。',word(200,42,'1れつで 0.1',27)+decimalStrip(10,85)+box(20,85,36,39,sun,ink,0)+line(38,129,38,148,callout)+word(55,180,'0.01',26,callout))
  push('1ますは 0.01。'+n+'ます ぬるよ。',word(200,42,'1れつで 0.1',27)+decimalStrip(n,85)+word(200,181,'0.01 が '+n+'こ',26,sea))
  push('0.01が '+n+'こで '+answer+'。',word(200,42,'1れつで 0.1',27)+decimalStrip(n,85)+word(200,181,'0.01 × '+n+' ＝ '+answer,27))
 }
 return out
}
// The hundreds grid always has area 1. A complete row is one tenth.
function alignDecimalStory(b,byUnit){
 const {ledger,mill}=filmDecimal
 const a=200,book=ledger(a,b,false,2),sum=mill(book.total),out=[]
 const term=mill(b),ones=book.right[0],tens=book.right[1],total=book.total/10
 const push=(k,text,eq)=>{
  let s=''
  if(byUnit){
   s+=word(200,29,'1ますは 0.01',23)
   const group=(i,j)=>[28+(i%10)*17+j*184,45+Math.floor(i/10)*20]
   for(let j=0;j<(k?2:1);j++){
    const count=j?b/10:20
    for(let i=0;i<count;i++){
     const [x,y]=k>=3?[115+(i+j*20)%10*17,44+Math.floor((i+j*20)/10)*18]:group(i,j)
     s+=at('small'+j+'-'+i,x,y,box(0,0,16,16,j?blue18:mint18,j?navy:sea,1))
    }
    if(k<3)s+=word(112+184*j,160,k<2?(j?term:'0.2'):count+'こ',25,j?navy:sea)
   }
  }else{
   const y=30
   s+=word(90,21,'ぜんぶで 1',19)
   s+=many(100,i=>box(15+i%10*15,y+15*Math.floor(i/10),15,15,i<20?mint18:k&&i<total?blue18:'white',ink,0))
   for(let col=0;col<3;col++){
    const x=[356,300,228][col]
    s+=box(x-26,4,52,173,paperTint[col],'none',3)+word(x,27,['0.01','0.1','1'][col],20)
    if(col||k>=2)s+=word(x,70,book.left[col],32,col?sea:callout)
    if(k)s+=word(x,113,book.right[col],32,navy)
    if(k>=3+col)s+=word(x,170,book.results[col],32)
    if(k===3+col)s+=pencilHalo(x-22,34,44,86)
   }
   if(k)s+=word(183,112,'＋',23)
   s+=line(177,128,388,128)
   if(k===1)s+=line(264,35,264,176,callout,2,'stroke-dasharray="4 4"')
   for(const y of [65,...(k?[108]:[]),...(k>=5?[165]:[])])s+=at('dot'+y,264,y,ball(4,callout))
  }
  out.push(decimalStep(text,s+word(200,216,eq,25)))
 }
 if(byUnit){
  push(0,'0.2は 0.01が 20こ。','0.2 ＝ 0.20')
  push(1,'青い ますも 数えるよ。','0.2 ＋ '+term)
  push(2,term+'は 0.01が '+b/10+'こ。','同じ ますで 数える')
  push(3,'あわせて '+total+'こ。','20 ＋ '+b/10+' ＝ '+total)
  push(4,'0.01が '+total+'こで '+sum+'。','0.2 ＋ '+term+' ＝ '+sum)
 }else{
  push(0,'2れつで 0.2。','0.2 ＋ '+term)
  push(1,term+'の 小数点を 上の 点に そろえるよ。','点の 真下に 点')
  push(2,'空いた ところは 0。大きさは 同じ。','0.2 ＝ 0.20')
  push(3,'0.01の 位から たすよ。','0 ＋ '+ones+' ＝ '+ones)
  push(4,'つぎは 0.1の 位。','2 ＋ '+tens+' ＝ '+(2+tens))
  push(5,'一の 位は 0。点も そろえて '+sum+'。','0.2 ＋ '+term+' ＝ '+sum)
 }
 return out
}

// 10bai.html: one blue column is a set. One gold row is an exchange.
// Each row has its own 10-to-1 correspondence, including both 1-yen rows.
function tenYenScene(divide,k){
 const rolled=k===0?divide:k>=3?!divide:false
 const spread=k===1||k===2
 const selected=divide&&k===2
 const rows=rolled?[100,10,10]:[10,1,1]
 const groups=spread?10:1
 const x=j=>spread?80+32*j:101
 const y=i=>61+45*i
 const title=(divide?['120円','横に 10まいずつ','たてに 1組','1組は 12円']:['1組は 12円','たてに 1組ずつ','横に 10まいずつ','合わせて 120円'])[k]
 let s=word(200,26,title,23)
 s+='<defs>'+[...new Set(rows)].map(v=>'<image id="coinYen'+v+'" height="36" width="36" x="-18" y="-18" href="data:image/png;base64,'+filmDecimal.coins[v]+'"/>').join('')+'</defs>'
 if(spread&&k===(divide?1:2))s+=many(3,i=>box(63,y(i)-20,322,40,'#fff5cb','#a9690d',9))
 else s+=many(groups,j=>box(x(j)-15,38,30,136,selected&&!j?'#fff2c1':'#eef7fc',selected?(j?'#bbc8ce':callout):navy,9))
 rows.forEach((v,i)=>{
  s+=many(groups,j=>at('yenRow'+i+'_'+j,x(j),y(i),'<use href="#coinYen'+v+'" opacity="'+(selected&&j?0.3:1)+'"/>'))
  s+=word(spread?33:217,y(i)+(spread?7:9),v+'円',spread?20:27,i?sea:navy)
 })
 return s
}
// Collapse the three rows separately. Only the old coins are visible
// until they meet. The final frame also works with reduced motion.
function convergeYen(board,from,animations){
 const layer=document.createElementNS(board.namespaceURI,'g')
 const result=document.createElementNS(board.namespaceURI,'g')
 result.append(...board.childNodes)
 board.append(result)
 const source=document.createElementNS(board.namespaceURI,'g')
 source.innerHTML=tenYenScene(false,2)
 // Carry only the old 1-yen definition. 10-yen is shared with the result.
 const defs=source.querySelector('defs')
 defs.querySelector('#coinYen10').remove()
 layer.append(defs)
 board.append(layer)
 for(const coin of source.querySelectorAll('[data-piece]')){
  const [x,y]=from.get(coin.dataset.piece)
  coin.removeAttribute("data-piece")
  layer.append(coin)
  animations.push(coin.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'translate(101px,'+y+'px)'}],{duration:660,easing:'ease-in-out',fill:'forwards'}))
 }
 layer.setAttribute('opacity','0')
 animations.push(layer.animate([{opacity:1},{opacity:1,offset:.8},{opacity:0}],{duration:800}))
 animations.push(result.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],{duration:800}))
}
// Pair inverse problems using the same ribbon. Never infer the place of
// the point by comparing string lengths (0.04 and 0.4 both start with 0).
function shiftDecimalStory(source,pointView,divide){
 const delta=divide?-1:1,{decimalShift,displayMapForDecimal,movableDigitsForDecimal}=filmDecimal
 const target=decimalShift(source,delta),part=divide?target:source,whole=divide?source:target
 const eq=source+(divide?' ÷ ':' × ')+'10',out=[]
 const push=(text,s,detail)=>out.push(decimalStep(text,s+word(200,213,detail,26)))
 const money=part==='12'
 const n=Number(part.replace('.',''))
 const ribbon=stage=>{
  const w=10*n,x=(400-w)/2
  let s=word(200,28,divide?'ぜんぶで '+whole+' m':'1本 '+part+' m',25)
  if(divide&&!stage)s+=many(10,j=>box(x,44+j*11,w,11,mint18,ink,1))
  else s+=many(divide||stage?10:1,i=>at('cut'+i,x,44+11*i,box(0,0,w,11,!i?sun:mint18,ink,1)))
  if(divide&&stage)s+=word(200,181,'上の 1本分',21,callout)
  if(!divide&&!stage)s+=word(200,121,'同じ 長さを 10本',23)
  if(stage&&!divide)s+=word(200,181,'10本分',21)
  return s
 }
 if(money){
  const lines=divide?[
   ['100円が 1まい。10円が 2まい。','ひゃくえんが いちまい。じゅうえんが にまい。'],
   ['100円は 10円 10まいに。10円は 1円 10まいに。','ひゃくえんわ じゅうえん じゅうまいに。じゅうえんわ いちえん じゅうまいに。'],
   ['たてに 見ると、同じ 金がくが 10組。','たてに みると、おなじ きんがくが じゅっくみ。'],
   ['1組は 10円と 1円と 1円。','ひとくみわ、じゅうえんと いちえんと いちえん。']
  ]:[
   ['10円と 1円と 1円。これで 1組。','じゅうえんと いちえんと いちえん。これで ひとくみ。'],
   ['同じ 12円を 10組 並べるよ。','おなじ じゅうにえんを じゅっくみ ならべるよ。'],
   ['横に 見ると、同じ お金が 10まいずつ。','よこに みると、おなじ おかねが じゅうまいずつ。'],
   ['10円は 10まいで 100円。1円は 10まいで 10円。','じゅうえんわ じゅうまいで ひゃくえん。いちえんわ じゅうまいで じゅうえん。']
  ]
  lines.forEach(([t,v],i)=>out.push(frame(t,tenYenScene(divide,i)+word(200,213,i===0?source+' 円':i===3?eq+' ＝ '+target:eq,25),v)))
 }else{
 push(divide?'リボンは 合わせて '+whole+'m。':part+'mの リボンが 1本。',ribbon(0),source+' m')
 push(divide?'同じ 長さが 10本。上の 1本を 見てね。':'同じ 長さを 10本 並べるよ。',ribbon(1),eq)
 // Each cell along a ribbon is 0.01 m. A vertical column gathers the
 // lengths of ten matching cells, one from each ribbon.
 const array=focus=>{
  const x=(400-10*n)/2
  let s=word(200,27,'1ますは 0.01 m',24)
  s+=many(10,j=>many(n,i=>box(x+10*i,44+11*j,10,11,(focus?j===0:i===0)?sun:mint18,ink,0)))
  s+=focus?pencilHalo(x-3,41,10*n+6,17):pencilHalo(x-3,41,16,116)
  return s+word(200,181,focus?'横に '+n+'ます':'たてに 10ます',21,callout)
 }
 push(divide?'たてに 10ます。長さを 合わせると 0.1m。':'1本に 0.01mが '+n+'こ。',array(!divide),source+' ＝ '+(divide?'0.1':'0.01')+' × '+n)
 push(divide?'上の 1本には 0.01mが '+n+'こ。':'たてに 10ます分で 0.1m。それが '+n+'こ。',array(divide),(divide?'0.01':'0.1')+' が '+n+'こ')
 }
 const to=divide?'0.01':'0.1'
 const cards=movableDigitsForDecimal(source)
 const digitsWay='点を とめると 数字は '+(divide?'右へ':'左へ')
 const pointWay='数字を とめると 点は '+(divide?'左へ':'右へ')
 const table=k=>{
  const top=money?2:0,x=e=>filmDecimal.cardCenterX(e,top)
  let s=word(200,25,k===2?digitsWay:money?'位を そろえる':'小数点は そのまま',22)
  for(const e of [top,top-1,top-2]){
   const {bg,stroke}=filmDecimal.cardPlaceColor(e)
   s+=box(x(e)-43,32,86,124,bg,stroke,5)+word(x(e),55,String(10**e),21)
  }
  const dot=y=>money?'':at('pin'+y,filmDecimal.cardDecimalX(top),y,ball(5,callout))
  s+=word(36,90,'もと',20)+dot(88)
  if(k)s+=word(36,142,divide?'÷10':'×10',21)+dot(141)
  for(const [exp,d] of displayMapForDecimal(source))if(k||d==='0')s+=word(x(exp),93,d,32,'#486273')
  cards.forEach(({exp,digit},i)=>{
   const color=i?sea:navy,goal=exp+delta
   if(k){
    const end=x(goal)+delta*16
    s+=line(x(exp)-delta*12,96,end,116,color,3)+line(end,116,end+delta*12,106,color,3)+line(end,116,end+delta*14,118,color,3)
   }
   s+=at('slide'+i,x(k?goal:exp),k?147:93,word(0,0,digit,32,color))
  })
  if(k>0)for(const [exp,d] of displayMapForDecimal(target)){
   if(!cards.some(c=>c.exp+delta===exp))s+=k===2?word(x(exp),147,d,32,callout):pencilHalo(x(exp)-18,119,36,34)
  }
  return s+(k===2?word(200,181,pointWay,20,callout):'')
 }
 const tape=k=>{
  const tape=money?'1200':part.replace('.',''),x=i=>200+(i-(tape.length-1)/2)*79
  const index=(money?2:1)+(divide?1:0)+(k?delta:0)
  let s=word(200,28,k===2?pointWay:'数字は そのまま',22)
  for(let i=0;i<tape.length;i++){
   const spare=!money&&i===0&&(k?!divide:divide)
   s+=at('tile'+i,x(i),100,box(-30,-37,60,74,spare?'#f2f4f5':mint18,spare?'#cad4d8':ink,6)+(spare?'':word(0,15,tape[i],41,ink)))
  }
  s+=at('redPoint',x(index)-39.5,126,ball(7,callout))
  const where=k?(divide?'点が 左へ 1つ':'点が 右へ 1つ'):'点の 場所に 注目'
  return s+word(200,180,k===2?digitsWay:money?tape.slice(0,index)+'.'+tape.slice(index)+' ＝ '+(k?target:source):where,21,callout)
 }
 const model=pointView?tape:table
 push(money&&!pointView?'お金を 位に 分けて 見るよ。':pointView?'数字を とめて、点を 見るよ。':'点を とめて、数字を 見るよ。',model(0),eq)
 push(pointView?(divide?'点を 左へ 1つ。':'点を 右へ 1つ。'):(divide?'数字は 右へ 1つ。小さい 位へ。':'数字は 左へ 1つ。大きい 位へ。'),model(1),eq)
 if(money){
  const result=eq+' ＝ '+target
  const detail=pointView?(divide?['12.00の さいごの 0は 2つとも はぶけるよ。','じゅうにてん ぜろ ぜろの さいごの ぜろわ ふたつとも はぶけるよ。']:['一の 位の 0は のこすよ。','いちの くらいの ぜろわ のこすよ。']):
    divide?['百の 1が 十の 1に。十の 2が 一の 2に。','ひゃくの いちが じゅうの いちに。じゅうの にが いちの にに。']:['一の 位は 空いたから、0を 書くよ。','いちの くらいわ あいたから、ぜろを かくよ。']
  out.push(frame(detail[0],model(2)+word(200,213,result,26),detail[1]))
  out.push(frame(divide?'1組分は 12円。':'10組分は 120円。',tenYenScene(divide,3)+word(200,213,result,26),divide?'ひとくみぶんわ じゅうにえん。':'じゅっくみぶんわ ひゃくにじゅうえん。'))
  return out
 }
 const zero=target.startsWith('0.')&&!pointView
 push(zero?'空いた 左の 位に 0を 入れるよ。':to+'が '+n+'こで '+target+'。',model(2),eq+' ＝ '+target)
 push(divide?'1本分は '+target+'m。':'合わせて '+target+'m。',ribbon(1),eq+' ＝ '+target)
 return out
}
