// Show what changes when a *whole* group is appended. Corresponding marks
// keep the same identifiers on replay, including when the learner rewinds.
function factFrame(caption,art){
 const spoken=caption.replace(/2つ/g,'ふたつ').replace(/15/g,'じゅうご').replace(/1両/g,'いちりょう').replace(/(\d)両/g,'$1りょう')
  .replace(/4人/g,'よにん').replace(/1人/g,'ひとり').replace(/2人/g,'ふたり').replace(/人/g,'にん')
  .replace(/1ます/g,'ひとます').replace(/分ずつ/g,'ぶんずつ').replace(/の段/g,'のだん')
  .replace(/(\d+)日後/g,(_,d)=>({3:'みっかご',6:'むいかご',9:'ここのかご',12:'じゅうににちご'}[d]))
  .replace(/(\d+)日/g,(_,d)=>({2:'ふつか',3:'みっか',4:'よっか',6:'むいか'}[d]))
  .replace(/最小公倍数/g,'さいしょうこうばいすう').replace(/右/g,'みぎ').replace(/下の/g,'したの')
  .replace(/上の/g,'うえの').replace(/(\d)は/g,'$1わ、').replace(/何回/g,'なんかい')
  .replace(/分の/g,'ぶんの').replace(/(\d)組分/g,'$1組ぶん')
 return frame(caption,art,integerFrame(spoken,'').spoken)
}
// Two people in a coach. The alternate model joins pairs of equal cells.
function twoTimes(n,strip){
 const out=[]
 const picture=(k,pending=false)=>{
  const x=i=>19+i*61
  const pair=(i,wait)=>{
   const c=i===n-1?sun:sea
   const group=strip?
    box(0,0,58,42,i===n-1?'#ffe1aa':'#d4f1eb',ink,2)+line(29,0,29,42,ink,2)+line(5,49,53,49,sea,4):
    box(0,0,56,53,'#f1f7fb',ink,9)+box(4,4,48,37,'white',ink,5)+
    many(2,j=>at('rider'+i+'-'+j,17+22*j,16,ball(7,c)+box(-8,8,16,13,c,ink,5)))+
    many(2,j=>at('wheel'+i+'-'+j,13+j*30,57,'<circle r="6" fill="#fafafa" stroke="#293647" stroke-width="3"/>'))
   return at('coach'+i,strip?26+i*58:x(i),wait?16:89,group)
  }
  return many(k,i=>pair(i,false))+(pending?pair(k,true):'')+
    (strip?'':line(13,155,386,155,ink,3))+
    (pending?word(70,48,'あと '+(strip?'2ます':'2人'),24,callout):word(200,40,(strip?'2ますずつ　':'2人ずつ　')+k+(strip?'組':'両'),25))+
    word(200,207,pending?2*k+' ＋ 2':('2 × '+k+' ＝ '+2*k),30)
 }
 if(n===3)out.push(factFrame(strip?'2ますで 1組。':'1両に 2人 すわるよ。',picture(1)))
 out.push(factFrame(strip?(n-1)+'組で '+2*(n-1)+'ます。':(n-1)+'両で '+2*(n-1)+'人。',picture(n-1)))
 out.push(factFrame(strip?'あと 2ます つなぐよ。':'もう 1両。2人 ふえるよ。',picture(n-1,true)))
 out.push(factFrame('2かける '+n+'は '+2*n+'。',picture(n)))
 return out
}
// Table headings denote the group size at left and number of groups above.
// In the dot view the row that moves is the entire group, not one dot.
function tableStep([s,k],dots){
 const a=s*(k-1),b=s*k
 const table=(stage)=>{
  const x=j=>34+61*j,y=r=>44+51*(r-1)
  let art=word(34,36,'×',25)+many(5,j=>word(x(j+1),36,j+1,25))
  for(let r=2;r<=3;r++){
   art+=word(34,y(r)-4,r,26,r===s?sea:ink)
   art+=many(5,j=>box(x(j+1)-29,y(r)-37,58,48,r===s?'#dbf5f1':'#f6f8f9',ink,3)+word(x(j+1),y(r)-4,r*(j+1),26))
  }
  if(stage>0)art+=at('tableSlot',x(k-(stage<2?1:0)),y(s)-13,box(-28,-23,56,46,'none',callout,5,'style="stroke-width:5"'))
  if(stage>=2)art+=numberTrace('right','M'+x(k-1)+' 46 h61 l-8 -5 M'+x(k)+' 46 l-8 5',callout)
  return art
 }
 const rack=stage=>{
  const show=stage>=2,onlyOne=stage===0
  return word(200,33,s+'こずつ　'+(onlyOne?1:show?k:k-1)+'組',25)+many(onlyOne?1:show?k:k-1,j=>
   at('column'+j,40+j*64,51,box(0,0,52,108,j===k-1?'#ffe6b7':'#e1f5ef',ink,7)+
    many(s,r=>at('gem'+j+'-'+r,26,25+r*30,ball(12,j===k-1?sun:sea)))))+
    at('tracker',66+(onlyOne?0:show?k-1:k-2)*64,170,line(-22,0,22,0,callout,5))
 }
 const view=(stage,label)=> (dots?rack(stage):table(stage))+word(200,211,label,27)
 const start=s+' × '+(k-1)+' ＝ '+a
 const seq=[factFrame(dots?s+'こで 1組。':s+'の段を 見るよ。',view(0,dots?s+' × 1 ＝ '+s:s+'の段'))]
 seq.push(factFrame(dots?(k-1)+'組で '+a+'こ。':s+'かける '+(k-1)+'は '+a+'。',view(1,start)))
 seq.push(factFrame(dots?'もう 1組 ならべるよ。':'右へ 1ます。'+b+'だね。',view(2,s+' × '+k+' ＝ '+b)))
 seq.push(factFrame('1組分の '+s+'が ふえたね。',view(3,a+' ＋ '+s+' ＝ '+b)))
 return seq
}
// One division reading throughout: known group size, unknown group count.
function checkProduct([s,k],steps){
 const n=s*k
 const row=j=>{
  if(steps){
   const x=i=>26+29*i
   return line(x(0),109,x(12),109)+many(13,i=>line(x(i),100,x(i),118)+(i%s===0?word(x(i),147,i,22):''))+
    many(j,i=>numberTrace('step'+i,'M'+x(i*s)+' 91 h'+(29*s-5)+ ' l-7 -6 M'+(x((i+1)*s)-5)+' 91 l-7 6')+word(x((i+.5)*s),76,s,24,sea))+
    at('stepEdge',x(j*s),107,line(0,-9,0,10,callout,5))+
    box(x(n)-17,124,34,30,'none',callout,6)
  }
  const w=27*s+13
  return many(j,i=>box(12+i*w,79,27*s+2,49,'#dbf5f1',sea,9))+
    many(n,i=>at('counter'+i,i<j*s?26+27*i+13*Math.floor(i/s):24+31*i,i<j*s?103:60,ball(10)))+
    many(j,i=>word(13+i*w+s*13.5,155,i+1+'組',20))
 }
 const check=word(200,36,n+' ÷ '+s+' ＝ '+k,27)
 const out=[factFrame(steps?n+'まで '+s+'ずつ 進むよ。':n+'こを '+s+'こずつに 分けるよ。',word(200,33,steps?'めあては '+n:'全部で '+n+'こ',25)+row(0))]
 for(let j=1;j<=k;j++){
  const msg=steps?j+'回で '+s*j+'。':j+'組で '+s*j+'こ。'
  out.push(factFrame(msg,word(200,33,steps?s+'ずつ':s+'こずつ',25)+row(j)+word(200,206,s+' × '+j+' ＝ '+s*j,28)))
 }
 out.push(factFrame(n+'わる '+s+'は '+k+'。',check+row(k)+word(200,206,steps?k+'回':k+'組',26)))
 out.push(factFrame(s+'かける '+k+'で '+n+'に もどるね。',check+row(k)+word(200,206,s+' × '+k+' ＝ '+n,30,sea)))
 return out
}
// Show the first intersection after today. A column represents one day.
// In the tile view only group boundaries count, never the colour of a cell.
function nextMeeting(b,tiles){
 const a=3,days=12
 const first=Array.from({length:days},(_,i)=>i+1).find(d=>d%a===0&&d%b===0)
 const x=d=>53+27*d
 const row=(s,y,reveal,limit)=>{
  const base=word(23,y+8,s,26)+line(x(0),y,x(limit),y,ink,2)
  if(tiles)return base+(reveal?many(Math.ceil(limit/s),j=>box(x(j*s)+2,y-17,s*27-4,34,j%2?'#feebc8':'#d5f2eb',ink,3)+
   many(s-1,i=>line(x(j*s+i+1),y-13,x(j*s+i+1),y+13,ink,1.4))):'')
  return base+many(limit+1,d=>line(x(d),y-6,x(d),y+6,ink,2)+
   (d===0||reveal&&d%s===0?at('mark'+y+'-'+d,x(d),y,y===79?ball(9):box(-8,-8,16,16,sun,ink,1)):''))
 }
 const art=(stage,label,slot=stage>=4?first:0)=>{
  // At first the chart for 3 and 4 ends before their first match.
  // Extend both rows at the original spacing, without moving the origin.
  const limit=!tiles&&b===4&&slot<9?6:days
  return word(200,30,tiles?'3ます と '+b+'ます':'3日ごと と '+b+'日ごと',25)+
   row(a,79,stage>=1,limit)+row(b,134,stage>=2,limit)+many(limit+1,d=>d===0||d%a===0||d%b===0?word(x(d),181,d,20):'')+
   at('scan',x(slot),0,tiles?line(0,53,0,156,callout,5):box(-13,56,26,99,'none',callout,10,'style="stroke-width:4"'))+
   word(200,215,label,25)
 }
 return [
  factFrame(tiles?'左はしを そろえるよ。':'今日、2つの ベルが 鳴ったよ。',art(0,tiles?'はじめは 0':'今日 を 0 に する')),
  factFrame(tiles?'上は 3ますずつ。':'上の ベルは 3日ごと。',art(1,tiles?'3ますずつ':b===4?'3、6日後':'3、6、9、12日後')),
  factFrame(tiles?'下は '+b+'ますずつ。':'下の ベルは '+b+'日ごと。',art(2,!tiles&&b===4?'4日後':many(days/b,i=>(i?'、':'')+b*(i+1))+(tiles?'':'日後'))),
  factFrame(tiles?'3では 下の 途中。':'3日後は 上だけ。',art(3,tiles?'下は 途中':'上だけ 鳴る',3)),
  ...(b===4?[
   factFrame(tiles?'6でも 下は 途中。':'6日後も 上だけ。先も 見るよ。',art(3,tiles?'下は 途中':'先へ のばす →',6)),
   factFrame(tiles?'9でも 下は 途中。':'9日後も 上だけ。',art(3,tiles?'下は 途中':'9日後も 上だけ',9))
  ]:[]),
  factFrame(tiles?'次に はしが そろうのは '+first+'。':'次に 両方 鳴るのは '+first+'日後。',art(4,tiles?first+'ます':'今日から '+first+'日後')),
  factFrame('3と '+b+'の 最小公倍数は '+first+'。',art(5,'最小公倍数 は '+first))
 ]
}
