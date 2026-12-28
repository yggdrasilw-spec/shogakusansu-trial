// Two linked views. Marks on paper describe the quantities on the left.
// Matching keys move one counter at a time across a place boundary.
function writtenFrame(caption,art){
 const digits='れい いち に さん よん ご ろく なな ハチ きゅう'.split(' ')
 const say=n=>n>=100?(n>=200?digits[Math.floor(n/100)]:'')+'ひゃく'+(n%100?say(n%100):''):
  n>=10?(n>=20?digits[Math.floor(n/10)]:'')+'じゅう'+(n%10?say(n%10):''):digits[n]
 const voice=caption.replace(/一の/g,'いちの').replace(/十の/g,'じゅうの').replace(/百の/g,'ひゃくの')
  .replace(/十は/g,'じゅうわ、').replace(/一は/g,'いちわ、').replace(/位は/g,'くらいわ、').replace(/答えは/g,'こたえわ、')
  .replace(/1こ/g,'いっこ').replace(/10本/g,'じゅっぽん').replace(/2組/g,'ふたくみ')
  .replace(/1人/g,'ひとり').replace(/2人/g,'ふたり').replace(/1本/g,'いっぽん').replace(/2本/g,'にほん')
  .replace(/1つ/g,'ひとつ').replace(/10こ/g,'じゅっこ').replace(/6こ/g,'ろっこ').replace(/8こ/g,'はっこ')
  .replace(/(\d+)こ/g,(_,n)=>say(+n)+'こ').replace(/\d+/g,n=>say(+n))
  .replace(/＋/g,'たす').replace(/−/g,'ひく').replace(/×/g,'かける').replace(/÷/g,'わる').replace(/＝/g,'は、')
  .replace(/位/g,'くらい').replace(/束/g,'たば').replace(/商/g,'しょう').replace(/本/g,'ほん')
 return frame(caption,art,voice)
}
const pencilGold='#ffcc70',pencilMint='#a8e1d4',pencilPink='#fce6eb'
const pencilTile=(w,h,c)=>box(0,0,w,h,c,ink,1)
const pencilHalo=(x,y,w,h)=>box(x,y,w,h,'none',callout,5,'stroke-dasharray="6 3"')
function paperSum(a,b,op,result,{focus=0,note=0,written=0,borrow=false}){
 // The second subtraction model exchanges hundreds into tens. Never
 // present a two-digit intermediate as two answer places.
 const places=a>=100?3:2,x=j=>365-44*j,active=places-2
 const digit=(v,j)=>Math.floor(v/10**j)%10
 const art=many(places,j=>box(x(j)-21,31,42,143,[pencilPink,'#fff5cd','#e0f1ff'][j],'white',3)+
  word(x(j),24,['一','十','百'][j],20)+word(x(j),85,digit(a,j),33)+
  (j===0||b>=10**j?word(x(j),122,digit(b,j),33):'')+
  (written>j&&(!j||result>=10**j)?word(x(j),166,digit(result,j),34,sea):''))
 const memo=note?word(x(active+1),53,borrow?digit(a,active+1)-1:note,23,callout)+
  (borrow?line(x(active+1)-14,84,x(active+1)+14,59,callout,3)+line(x(active)-14,84,x(active)+14,59,callout,3)+word(x(active),53,10+digit(a,active),23,callout):''):''
 return art+word(x(places-1)-35,122,op,26)+line(x(places-1)-48,131,387,131)+memo+
  (focus<0?'':at('paper-focus',x(focus)-20,30,pencilHalo(0,0,40,145)))
}
// A place-value bar consists of ten separate units even during movement.
function pencilBar(key,x,y,c=pencilMint){
 return many(10,i=>at(key+i,x+10*i,y,pencilTile(10,14,c)))
}
function writtenGain([a,b],mul,cards){
 const u=a%10,v=mul?u:b%10,left=Math.floor(a/10),right=mul?left:Math.floor(b/10)
 const n=u+v,carry=Math.floor(n/10),rest=n%10,t=left+right,answer=mul?a*b:a+b
 const op=mul?'×':'＋',ones=u+' '+op+' '+(mul?b:v)+' ＝ '+n
 function picture(k){
  const joined=k>=1,move=k>=2&&carry,written=k>=5?2:k>=3?1:0
  const paper=paperSum(a,b,op,answer,{note:move?1:0,written,focus:k===5?-1:k===4||move&&k===2?1:0})
  let pic=word(63,25,cards?'十の 分':'十の 束',20)+word(180,25,cards?'一の 分':'ばら',20)
  const divider=line(123,35,123,165,'#b4cccc',2)
  if(!joined)pic+=line(10,98,234,98,'#bdcdce',2)
  for(let row=0;row<2;row++){
   const y=row?114:44,c=row?pencilGold:pencilMint,num=row?right:left,d=row?v:u
   if(cards){
    pic+=at('packet'+row,19,joined?38+row*44:y,box(0,0,87,39,c,ink)+word(43,29,num*10,27))
    if(!joined)pic+=at('sums'+row,141,y,box(0,0,81,39,c,ink)+word(40,29,d,27))
   }else{
    pic+=many(num,j=>pencilBar('rod'+row+j+'-',13,joined?42+24*(j+row*left):y+20*j,c))
    pic+=many(d,j=>{
     // Keep every unit in the same order while the strip crosses left.
     const spare=carry?rest:0
     const i=!row?j:j<spare?10+j:u+j-spare,go=move&&i<10
     const x=!joined?132+14*j:go?13+10*i:129+11*(i%10)
     const yy=!joined?(row?137:49):i>=10?145:42+24*t
     return at('unit'+i,x,yy,pencilTile(go?10:!joined?11:8,14,c))
    })
   }
  }
  if(joined&&cards){
   if(carry)pic+=at('carryCard',move?19:141,126,box(0,0,81,39,'#ffe3a6',callout)+word(40,29,10,27))
   pic+=at('leftCard',141,58,box(0,0,81,39,'white',ink)+word(40,29,rest,27))
  }
  if(joined&&!cards&&carry)pic+=move?pencilHalo(9,38+24*t,108,22):pencilHalo(125,38+24*t,115,22)
  const math=[a+' '+op+' '+b,ones,carry?n+' ＝ 10 ＋ '+rest:ones,'一の 位 は '+rest,
   (mul?left+' × '+b:left+' ＋ '+right)+(carry?' ＋ 1':'')+' ＝ '+(t+carry),a+' '+op+' '+b+' ＝ '+answer][k]
  return pic+divider+paper+word(200,212,math,28)
 }
 const out=[],add=(k,s)=>out.push(writtenFrame(s,picture(k)))
 add(0,mul?a+'を 2組。まず 一の位。':a+'と '+b+'。一の位を そろえるよ。')
 add(1,ones+'。'+(carry?'10を ひとまとめ。':'10に とどかないね。'))
 if(carry)add(2,cards?'10の カードを 左へ。小さく 1。':'10こで 1本。十の位に 小さく 1。')
 add(3,rest?'一の位に '+rest+'を 書くよ。':'ばらは なし。0を 書くよ。')
 add(4,mul?(carry?'十の位は 1×2。あとで 1を たすよ。':'十の位は 1×2。'):(carry?'十の位は 2＋1。小さな 1も たすよ。':'十の位は 2＋1。'))
 add(5,'十の位に '+(t+carry)+'。答えは '+answer+'。')
 return out
}

// The third example magnifies the very same exchange by ten. The ones
// column stays on paper while all physical units become tens.
function writtenLoss([a,b],cards){
 const scale=a>=100?10:1,j=scale===10?1:0
 const n=a/scale,u=n%10,v=b/scale%10,left=Math.floor(n/10),right=Math.floor(b/scale/10)
 const have=10+u,stay=left-1,answer=a-b
 const out=[]
 const add=(k,s,math)=>{
  const exchanged=k>=2,removed=k>=3,done=k===5
  const paper=paperSum(a,b,'−',answer,{note:exchanged?1:0,borrow:true,
    focus:done?-1:k===4?j+1:k===0?0:j,written:done?3:removed?j+1:k?j:0})
  const bar=(i,x,y)=>{
   const cut=k>=4&&i<right
   return at('lossBar'+i,x,y,pencilTile(100,14,pencilMint)+many(9,h=>line(10*(h+1),0,10*(h+1),14,ink,1))+
    (cut?line(-2,17,95,-3,callout,4):''))
  }
  let pic=word(60,25,j?'百':'十',21)+line(114,10,114,176,'#bbcaca',2)+word(177,25,j?'十':'一',21)
  if(cards){
   const card=(x,y,num,c)=>box(x,y,89,44,c,ink)+word(x+44,y+32,num,27)
   pic+=card(12,54,(done?stay-right:exchanged?stay:left)*scale*10,pencilMint)
   if(k===4)pic+=word(56,139,'− '+right*10*scale,24,callout)
   if(!exchanged)pic+=card(133,54,u*scale,pencilGold)
   else if(!removed)pic+=card(133,42,10*scale,pencilMint)+word(177,108,'＋',21)+card(133,118,u*scale,pencilGold)
   else pic+=word(173,68,have*scale+'−'+v*scale,22)+card(133,89,(have-v)*scale,pencilGold)
  }else{
   pic+=many(stay,i=>bar(i,10,42+30*i))
   if(!exchanged){
    if(!j)pic+=many(10,i=>at('loose'+i,9+10*i,42+30*stay,pencilTile(10,14,pencilMint)))
    else pic+=many(10,i=>at('sheet'+i,6+10*i,57,pencilTile(10,44,pencilMint)))
   }
   const small=(i,incoming)=>{
    const k=i+(incoming?0:10),cut=removed&&k<v
    const x=incoming?120+11*i:123+i*14,y=incoming?(j?57:88):129
    const art=pencilTile(8,j?44:14,incoming?pencilMint:pencilGold)
    return at(incoming?(j?'sheet':'loose')+i:'original'+i,x,y,art+(cut?line(-1,j?44:14,9,0,callout,3):''))
   }
   if(!exchanged&&k===1)pic+=j?pencilHalo(3,52,106,54):pencilHalo(5,37+30*stay,108,24)
   if(exchanged)pic+=many(10,i=>small(i,true))
   pic+=many(u,i=>small(i,false))
  }
  out.push(writtenFrame(s,pic+paper+word(200,211,math,27)))
 }
 add(0,j?'一の位は 0−0。':'一の位を 見るよ。',a+' − '+b)
 add(1,j?'一の位に 0。十は 4本。7本は ひけないね。':u+'から 7は ひけないね。',j?'十の 位 に 注目':cards?'40 ＝ 30 ＋ 10':'十の 束を 1本')
 add(2,j?'百を ほどくと 十が 10本。あわせて 14本。':
  (cards?'10を 右へ。':'1本 ほどくよ。')+'十は 3。一は '+have+'。',j?'100 ＋ 40 ＝ 140':'30 ＋ '+have+' ＝ '+a)
 add(3,have+'−7＝'+(have-v)+'。'+(j?'十':'一')+'の位に '+(have-v)+'。',have+' − 7 ＝ '+(have-v))
 if(!j)add(4,'十の位は 3から 1を ひくよ。','3 − 1 ＝ 2')
 add(5,j?'百は もう ないね。答えは 70。':'十の位に 2。答えは '+answer+'。',a+' − '+b+' ＝ '+answer)
 return out
}


// One ten remains after sharing four rods. The lowered digit describes the
// existing singles, not extra counters. Preserve each of the 50 + u units.
function writtenShare([a,d],cards){
 const u=a%10,n=10+u,q=Math.floor(n/d),r=n-q*d
 const out=[]
 const add=(k,s,math)=>{
  // Every digit in the pencil model occupies the same column as its source.
  const digit=(x,y,v,c=ink)=>word(x,y,v,26,c)
  const mark=(x,y)=>at(k===7?'penProduct':'pen',x-16,y-22,box(0,0,k===7?73:32,28,'#ffefb7',callout,4))
  const [x,y]=[[331,66],[331,32],[331,96],[331,129],[331,129],[372,129],[372,32],[331,159],[372,195],[0,0]][k]
  let paper=(x?mark(x,y):'')+digit(272,66,d)+digit(331,66,5)+digit(372,66,u)+
   '<path d="M292 43 Q310 60 292 77 M292 43 H392" fill="none" stroke="#12394b" stroke-width="3"/>'
  if(k>=1)paper+=digit(331,32,2,sea)
  if(k>=2)paper+=digit(331,96,4)+line(308,102,349,102)
  if(k>=3)paper+=digit(331,129,1,callout)
  if(k>=5)paper+=at('downDigit',372,129,digit(0,0,u,callout))
  else paper+=at('downDigit',372,66,'')
  if(k===5)paper+=line(372,74,372,99,callout)+line(365,92,372,99,callout)+line(379,92,372,99,callout)
  if(k>=6)paper+=digit(372,32,q,sea)
  if(k>=7)paper+=digit(331,159,1)+digit(372,159,q*d%10)+line(309,167,390,167)
  if(k>=8)paper+=digit(372,195,r,sea)
  let pic=''
  for(let row=0;row<2;row++){
   const yy=5+56*row
   pic+=box(6,yy,219,50,'#f5fbfa',sea)+word(20,yy+34,row?'い':'あ',21)
  }
  if(cards){
   const tag=(id,x,y,v,c)=>at(id,x,y,box(0,0,63,38,c,ink,6)+word(31,28,v,26))
   if(k===0)pic+=tag('all',22,130,50,pencilMint)
   else for(let row=0;row<2;row++)pic+=tag('pair'+row,51,11+56*row,20,pencilMint)
   if(k<5){
    if(k)pic+=tag('last',22,130,10,k===4?pencilGold:pencilMint)
    pic+=tag('ones',139,130,u,pencilGold)
    if(k===4)pic+=word(111,158,'＋',24)
   }else if(k===5)pic+=tag('pool',80,130,n,pencilGold)
   else{
    for(let row=0;row<2;row++)pic+=word(131,39+56*row,'＋',21)+tag('single'+row,151,11+56*row,q,pencilGold)
    pic+=word(110,158,'のこり '+r,24)
   }
  }else{
   // Rods are stacked in a pair of equal trays. Open the remaining
   // one into two rows of five, then share the loose pieces in pairs.
   for(let i=0;i<5;i++){
    const given=k>0&&i<4,row=Math.floor(i/2)
    if(i===4&&k>=4)break
    const xx=36,yy=given?14+56*row+18*(i%2):116+14*i
    pic+=many(10,j=>at('share'+(10*i+j),xx+8*j,yy,pencilTile(8,11,pencilMint)))
   }
   for(let i=k<4?10:0;i<n;i++){
    const given=k>=6&&i<q*2
    const xx=124+14*Math.floor(i/2)
    const yy=given?23+56*(i%2):126+30*(i%2)
    pic+=at('share'+(40+i),xx,yy,pencilTile(12,12,i<10?pencilMint:pencilGold))
   }
   if(k===3)pic+=pencilHalo(32,168,88,19)
   if(k===5)pic+=pencilHalo(119,119,108,56)
   if(k>=6)pic+=word(61,155,'のこり '+r,23)
  }
  out.push(writtenFrame(s,pic+paper+word(146,214,math,24)))
 }
 add(0,cards?a+'を 2人に 分けるよ。':'十の 束が 5本。2人に 分けるよ。',a+' ÷ 2')
 add(1,cards?'1人に 20。十の位に 2を たてるよ。':'1人に 2本ずつ。十の位に 2を たてるよ。','5 ÷ 2 ＝ 2 あまり 1')
 add(2,cards?'20ずつで 40。十の位に 4。':'2本ずつで 4本。5の下に 4。','2 × 2 ＝ 4')
 add(3,cards?'50から 40を ひくと 10。':'5本から 4本 ひくと 1本。','5 − 4 ＝ 1')
 add(4,cards?'のこりの 10と 一の位を あわせるよ。':'あまった 1本を ほどくと 10こ。','10 ＋ '+u)
 add(5,u+'を まっすぐ おろすよ。あわせて '+n+'。','10 ＋ '+u+' ＝ '+n)
 add(6,'1人に '+q+'こ。一の位に '+q+'を たてるよ。',n+' ÷ 2 ＝ '+q+(r?' あまり 1':''))
 add(7,'2人に 分けた 数を 書くよ。',q+' × 2 ＝ '+q*d)
 add(8,r?'ひくと 1こ あまるね。':'ひくと 0。あまりは ないね。',n+' − '+q*d+' ＝ '+r)
 add(9,'答えは '+(20+q)+(r?' あまり 1。':'。'),a+' ÷ 2 ＝ '+(20+q)+(r?' あまり 1':''))
 return out
}
