// The rod is ten equal cells. Keep the original cells visible even inside
// the new plate so an exchange cannot be mistaken for throwing ten away.
const countReading={2:'に',3:'さん',4:'よん',5:'ご',9:'きゅう',10:'じゅう',12:'じゅうに',20:'にじゅう',23:'にじゅうさん',30:'さんじゅう',50:'ごじゅう',90:'きゅうじゅう',100:'ひゃく',120:'ひゃくにじゅう',200:'にひゃく',203:'にひゃくさん',205:'にひゃくご',235:'にひゃくさんじゅうご',250:'にひゃくごじゅう',300:'さんびゃく',312:'さんびゃくじゅうに',400:'よんひゃく',402:'よんひゃくに',412:'よんひゃくじゅうに',1000:'せん',1023:'せんにじゅうさん',1203:'せんにひゃくさん',2000:'にせん',2203:'にせんにひゃくさん'}
const placeFrame=(caption,art,say=caption)=>frame(caption,art,say.replace(/左/g,'ひだり').replace(/右/g,'みぎ').replace(/一の/g,'いちの').replace(/一は/g,'いちは').replace(/百/g,'ひゃく').replace(/十/g,'じゅう').replace(/千/g,'せん').replace(/3こ/g,'さんこ').replace(/4こ/g,'よんこ').replace(/10本/g,'じゅっぽん').replace(/12本/g,'じゅうにほん').replace(/9本/g,'きゅうほん').replace(/1本/g,'いっぽん').replace(/2本/g,'にほん').replace(/10まい/g,'じゅうまい').replace(/0/g,(z,i,s)=>/\d/.test(s[i-1])?z:'ぜろ').replace(/\d{2,}/g,v=>String(countReading[v])))
function tradeTens(n,cards){
 const total=n*10,full=n>=10
 const label=word(200,214,'ぜんぶで '+total,26)
 const cut=5
 const tile=(i,joined)=>{
  const k=i%cut,row=Math.floor(i/cut)
  if(cards){
   const slot=i>=10?[288+(i-10)*47,95]:[26+k*45,69+row*49]
   return at('ten'+i,slot[0],slot[1]+(!joined&&row===1?38:0),box(0,0,40,44,joined&&i<10?lengthGreen:lengthPaper,ink,4)+word(20,31,10,25))
  }
  const x=joined&&i<10?39+i*12:205+i*15
  return at('ten'+i,x,53,box(0,0,12,120,joined&&i<10?lengthGreen:lengthPaper,ink,0)+many(9,j=>line(0,12*(j+1),12,12*(j+1),ink,1.2)))
 }
 const pile=joined=>many(n,i=>tile(i,joined))
 const guide=cards?many(10,i=>box(26+i%5*45,69+Math.floor(i/5)*49,40,44,'#edf5f7','#9bb6bd',4)):
   many(10,i=>box(39+i*12,53,12,120,'#edf5f7','#9bb6bd',0))
 const group=cards?box(17,59,237,111,'none',sea,8,'style="stroke-width:4"'):box(35,49,128,128,'none',sea,4,'style="stroke-width:4"')
 const mid=cards?135:99
 const frames=cards?[
  placeFrame('カード 1まいが 10。',guide+pile(false)+point(46,57)),
  placeFrame('5まいずつ 入る わくだよ。',guide+pile(true)+spanMark(26,246,42)+word(136,29,'5まい',21))]
 :[
  placeFrame('ぼう 1本は 10。',pile(false)+point(211,45)),
  placeFrame(n+'本 あるよ。',guide+pile(false)+word(99,33,'10本ぶん',22)+word(277,33,n+'本',24)),
  placeFrame('左の わくに つめるよ。',guide+pile(true))]
 if(!full){
  frames.push(placeFrame(cards?'あと 1まい 入るね。':'あと 1本 入るね。',guide+pile(true)+(cards?pointLower(226,166):point(153,47))),
   placeFrame('まだ 百には ならないよ。',guide+pile(true)+word(mid,35,'90',28,navy)+label))
 }else{
  const grouped=guide+pile(true)+group+word(mid,34,'100',27,sea)
  frames.push(placeFrame((cards?'10まい':'10本')+'で 百が ひとつ。',grouped))
  if(n>10)frames.push(placeFrame((cards?'2まい':'2本')+' のこって 20。',grouped+word(cards?333:361,36,'20',26,callout)))
  frames.push(placeFrame(n===10?'ちょうど 100。':'100と 20で 120。',grouped+(n===12?word(cards?333:361,36,'20',26,callout):'')+label))
 }
 return frames
}

// One value label for every token. Never compare their printed areas.
function placeSlots(n,filled,focus){
 const digits=String(n).split('').map(Number),cols=digits.length,w=cols===3?118:92,x=200-cols*w/2
 return digits.map((d,i)=>{
  const mid=x+(i+.5)*w,power=cols-1-i,v=10**power
  const tokens=many(d,j=>{
   const across=v>=100?1:d>3?3:2
   const count=Math.min(across,d-Math.floor(j/across)*across)
   const a=v>=100?54:31
   const X=mid+(j%across-(count-1)/2)*(a+4)
   return at('card'+i+'-'+j,X,74+Math.floor(j/across)*39,
    box(-a/2,-16,a,32,v===1?lengthPaper:v===10?lengthGreen:'#dceafb',ink,4)+word(0,7,v===1000?'千':v,20))
  })
  return box(mid-w/2,8,w,199,i===focus?'#fff5d4':'white',ink,0)+word(mid,39,['一','十','百','千'][power],25)+
   line(mid-w/2,49,mid+w/2,49)+tokens+line(mid-w/2,144,mid+w/2,144)+
   (filled.includes(i)?word(mid,190,d,39,!d?callout:navy):'')
 }).join('')
}
function zeroPlace(n,overlap){
 const t=Math.floor(n/10)%10,u=n%10
 if(!overlap){
  const empty=t?2:1
  return [placeFrame('百の カードは 2まい。',placeSlots(n,[],0)),
   placeFrame('百の くらいに 2。',placeSlots(n,[0],0)),
   placeFrame(t?'十の くらいに '+t+'。':'十が ないから 0。',placeSlots(n,[0,1],1)),
   placeFrame(u?'一の くらいに '+u+'。':'一が ないから 0。',placeSlots(n,[0,1,2],2)),
   placeFrame((t&&u?'これで ':'0を のこして ')+n+'。',placeSlots(n,[0,1,2],t&&u?-1:empty))]
 }
 // Align the right edges. Shorter cards cover only the zeroes they replace.
 const strip=(v,y,c)=>at('overlay'+v,311-74*String(v).length,y,
  box(0,0,74*String(v).length,51,c,ink,3)+many(String(v).length,j=>word(37+74*j,38,String(v)[j],35)))
 const base=strip(200,50,'#dceafb')
 const labels=word(126,36,'百')+word(200,36,'十')+word(274,36,'一')
 const pile=(tens,ones)=>labels+base+(t?strip(10*t,tens?50:110,lengthGreen):'')+(u?strip(u,ones?50:170,lengthPaper):'')
 const frames=[placeFrame('200の 右には 0が ふたつ。',pile(false,false))]
 if(t)frames.push(placeFrame(t*10+'を 右に そろえて かさねるよ。',pile(true,false)))
 if(u)frames.push(placeFrame(u+'を 一の くらいに。',pile(true,true)))
 frames.push(placeFrame((!t?'十は 0。':!u?'一は 0。':'')+n+'だね。',pile(true,true)+word(200,182,[200,t*10,u].filter(Boolean).join(' ＋ ')+' ＝ '+n,26)))
 return frames
}
function countHundreds(n,zoom){
 const h=Math.floor(n/100),r=n%100,b=h*100
 const result=word(200,208,b+' ＋ '+r+' ＝ '+n,28,navy)
 if(zoom){
  // The second line is a magnified window, not a continuation at a new scale.
  const x=36,w=80,tip=x+h*w
  const axis=line(x,71,tip,71)+many(h+1,i=>line(x+i*w,61,x+i*w,80)+word(x+i*w,103,100*i,21))
  const steps=many(h,i=>box(x+w*i,25,w,34,lengthGreen,ink,1)+word(x+w*i+w/2,50,100,21))
  const marks=many(16,j=>line(38+21*j,132,38+21*j,j%5?143:151,ink,j%5?2:4)+(j%5?'':word(38+21*j,176,b+j,22)))
  const detail=k=>word(200,35,b+'から 先を 大きく',24)+line(38,132,353,132)+marks+
    many(k,j=>box(38+21*j,110,21,22,j<10&&r>=10?lengthGreen:lengthPaper,ink,0))+point(38+k*21,98)
  return [placeFrame('100ずつ 進むよ。',axis+steps),
   placeFrame('百が '+h+'こで '+b+'。',axis+steps+pointLower(tip,117)+word(200,201,'100 × '+h+' ＝ '+b,26)),
   placeFrame(b+'から 先を 大きく 見るよ。',detail(0)),
   ...(r>=10?[placeFrame('まず 10 進むよ。',detail(10))]:[]),
   placeFrame('あと 2。これで '+n+'。',detail(r)+result)]
 }
 const boxes=together=>many(h,j=>at('packet'+j,17+68*j,together?75:98,box(0,0,60,60,lengthGreen,ink,5)+line(0,13,60,13)+word(30,46,100,22)))
 const loose=box(303,107,31,30,lengthPaper,ink,3)+word(318,129,1)+box(342,107,31,30,lengthPaper,ink,3)+word(357,129,1)+
   (r>=10?box(303,66,70,30,lengthPaper,ink,3)+word(338,88,10):'')
 const grouped=box(9,65,68*h+2,80,'#ecfaf6',sea,6)+boxes(true)+word(8+34*h,48,b,28,sea)
 return [placeFrame('箱 ひとつに 100まい。',boxes(false)+loose+point(47,85)),
  placeFrame('百の 箱は '+h+'こ。',grouped+loose),
  placeFrame('箱の 外も '+r+'まい あるよ。',grouped+loose+word(338,48,r,28,callout)),
  placeFrame('合わせて '+n+'まい。',grouped+loose+word(338,48,r,28,callout)+result)]
}
function thousands(n,table){
 const k=Math.floor(n/1000),r=n%1000
 if(table){
  return [placeFrame('左は 千の くらい。',placeSlots(n,[0],0)),
   placeFrame(r===23?'百は ないから 0。':'百の くらいは 2。',placeSlots(n,[0,1],1)),
   placeFrame(r===203?'十は ないから 0。':'十の くらいは 2。',placeSlots(n,[0,1,2],2)),
   placeFrame('一の くらいは 3。'+n+'だよ。',placeSlots(n,[0,1,2,3],3))]
 }
 const rack=(group,ready)=>{
  const x=18+116*group
  const plates=many(10,j=>at('sheet'+group+'-'+j,x+(j%5)*21,70+Math.floor(j/5)*42+(ready?0:21),
   box(0,0,20,36,ready?lengthGreen:'#dceafb',ink,1)+word(10,25,'百',18)))
  return (ready?box(x-6,64,114,91,'#ecfaf6',sea,4)+word(x+49,48,1000,24,sea):'')+plates
 }
 const sets=ready=>many(k,i=>rack(i,i<ready))
 const remainder=at('rest',265,73,box(0,0,120,74,'#fff5d4',callout,6)+
   word(60,28,'のこり',19)+word(60,61,r,29,callout))
 return [placeFrame('カード 1まいで 100。',sets(0)+remainder+point(27,79)),
  placeFrame('10まいを まとめて 千。',sets(1)+remainder),
  ...(k===2?[placeFrame('もう 10まいで 2000。',sets(2)+remainder)]:[]),
  placeFrame('千が '+(k===1?'ひとつ':'ふたつ')+'と '+r+'。',sets(k)+remainder+spanMark(267,382,159)),
  placeFrame('ぜんぶで '+n+'。',sets(k)+remainder+word(200,209,k*1000+' ＋ '+r+' ＝ '+n,27,navy))]
}
