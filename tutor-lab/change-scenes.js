// Group copies align with the two rows of the table. Each duplicate starts
// over the first pair of bags, so no single bag changes its contents.
const n30=n=>({0:'ぜろ',1.5:'いってんご',7:'なな',9:'きゅう',12:'じゅうに',18:'じゅうはち'}[n]||say28(n))
const count30=n=>({0:'ぜろこ',8:'はっこ',12:'じゅうにこ',18:'じゅうはっこ'}[n]||pieces29(n))
const days30=n=>['ぜろにち','いちにち','ふつか','みっか'][n]
const minutes30=n=>['ぜろふん','いっぷん','にふん','さんぷん','よんぷん'][n]
function tblgrowStory([per,bags,factor],table){
 const out=[],before=per*bags,after=before*factor
 function add(k,t,s){
  const copies=k===0?1:factor
  let g=word(200,23,'1ふくろに '+per+'こ ずつ',22)
  if(!table){
   const x=200-factor*60
   for(let j=0;j<factor;j++){
    g+=box(x+j*120+2,35,114,110,'none',j?blue29:sea,10,'stroke-dasharray="5 5"')
    if(j<copies)g+=at('bag'+j,x+j*120+10,43,many(bags,h=>box(h*51,0,46,92,mint28,sea,10)+
      many(per,i=>bead29(h*51+23,46+25*(i-(per-1)/2),10,sun))))
   }
   g+=word(200,174,bags*copies+'ふくろ　'+(k===1?'':before*copies+'こ'),23,sea)
  }else{
   for(let i=0;i<2;i++){
    const y=73+i*64,num=i?before:bags,c=i?blue29:sea
    g+=word(52,y,i?'玉':'ふくろ',21,c)+box(104,y-31,65,44,i?sky29:mint28,c,4)+word(136,y,num,24,c)
    if(k>=i+1)g+=line(175,y-7,273,y-7,c,3,trace23('times'+i))+line(273,y-7,263,y-14,c,3)+line(273,y-7,263,y,c,3)+
     word(224,y-16,'× '+factor,21,c)+box(281,y-31,68,44,i?sky29:mint28,c,4)+word(315,y,num*factor,24,c)
    if(k>=1)g+=at('focus'+i,k>=i+1?363:185,y-10,bead29(0,0,6,sun))
   }
   if(k>=2)g+=word(200,179,before+' × '+factor+' ＝ '+after,23)
  }
  if(k===3)g+=word(200,210,'ふくろも 玉も '+factor+'倍　比例',24,blue29)
  out.push(frame(t,g,s))
 }
 add(0,'2ふくろで 玉は '+before+'こ。','ふたふくろで たまは '+count30(before)+'。')
 add(1,table?'ふくろの 数を '+factor+'倍に。':'同じ 2ふくろを '+factor+'組に。',table?'ふくろの かずを '+n30(factor)+'ばいに。':'おなじ ふたふくろを '+n30(factor)+'くみに。')
 add(2,'玉も '+before+'こずつ '+factor+'組。全部で '+after+'こ。','たまも '+count30(before)+'ずつ '+n30(factor)+'くみ。ぜんぶで '+count30(after)+'。')
 add(3,'1ふくろの 数は 同じ。玉も '+factor+'倍。','ひとふくろの かずは おなじ。たまも '+n30(factor)+'ばい。')
 return out
}

// Discrete counts: plot only day endpoints. A fixed initial stock is never
// copied into the second day's delivery.
function startgiftStory([per,start],dots){
 const out=[],one=start+per,two=one+per
 function add(k,t,s){
  const day=Math.min(k,2),total=start+day*per
  let g=word(200,22,'毎日 '+per+'まい　はじめ '+start+'まい',21)
  if(!dots){
   const row=(y,n,copy)=>many(n,i=>at((copy?'twice':'have')+i,97+31*i,y,
    (copy?i%one:i)<start?box(-12,-12,24,24,sun,amber28,3):bead29(0,0,12,sky29)))
   g+=word(47,77,day+'日後',19)+row(70,total,false)+word(363,78,total+'まい',18)
   if(k>=3){
    g+=word(48,139,'初日×2',18)+row(132,one*2,true)+word(363,140,one*2+'まい',18)
    if(start)g+=box(82+31*one,114,31*start-2,36,'none',red29,3,'stroke-dasharray="4 3"')
   }else g+=box(52,126,19,19,sun,amber28,2)+word(111,143,'はじめ',18)+bead29(195,135,10,sky29)+word(266,143,'もらった分',18)
  }else{
   const X=i=>96+106*i,Y=n=>156-14*n
   for(let i=0;i<=8;i++){
    g+=line(X(0),Y(i),X(2),Y(i),'#c5dce4',1)
    if(!(i%2))g+=word(74,Y(i)+5,i,14)
   }
   g+=line(96,42,96,156)+line(96,156,318,156)+word(41,53,'まい',17)
   g+=many(3,i=>word(X(i),186,i+'日後',17))
   for(let i=0;i<=day;i++){
    const v=start+per*i
    if(i)g+=line(X(i-1),Y(v-per),X(i),Y(v-per),blue29,2,trace23('right'+i))+line(X(i),Y(v-per),X(i),Y(v),red29,3,trace23('up'+i))
    g+=bead29(X(i),Y(v),6,i?sky29:sun)
   }
   g+=word(351,Y(total)+10,total+'まい',17,blue29)
   if(k>=3&&start)g+=box(X(2)-7,Y(2*one)-7,14,14,'none',red29,1)+word(351,Y(2*one)-3,'2倍なら',15,red29)
  }
  if(k>=3)g+=word(200,216,k===3?one+' × 2 ＝ '+one*2+'　実際は '+two+'まい':start?'はじめの 分は 1回だけ':'日数も まい数も 2倍',21,start?red29:sea)
  out.push(frame(t,g,s))
 }
 add(0,'はじめは '+start+'まい。','はじめは '+n30(start)+'まい。')
 for(const d of [1,2]){
  add(d,d+'日後。'+per+'まい ふえて '+(start+d*per)+'まい。',days30(d)+'ご。'+n30(per)+'まい ふえて '+n30(start+d*per)+'まい。')
 }
 add(3,'1日後の '+one+'まいの 2倍は '+one*2+'まい。','いちにちごの '+n30(one)+'まいの にばいは '+n30(one*2)+'まい。')
 add(4,start?'はじめの 分は ふえない。比例しないね。':'はじめは 0。毎日 同じ数ずつで 比例するね。',start?'はじめの ぶんは ふえない。ひれいしないね。':'はじめは ぜろ。まいにち おなじかずずつで ひれいするね。')
 return out
}

// Only continuous filling gets a straight line. Freeze the displayed time
// before following this pair horizontally and vertically to the point.
function waterlineStory([rate,time],table){
 const out=[],litres=time*rate,X=x=>192+x*40,Y=y=>174-y*20
 function add(k,t,s){
  const min=k===0?0:k===1?1:time,volume=min*rate
  let g=word(200,21,'1分に '+rate+'L ずつ　同じ 速さで 入れる',19)
  if(table){
   g+=word(51,59,'分',20,blue29)+word(110,59,'L',20,sea)
   ;[0,1,time].forEach((n,i)=>{
    const y=69+i*36
    g+=box(22,y,118,36,min===n?'#fff1bd':'white',ink,0)+line(81,y,81,y+36,ink,2)
    if(n<=min)g+=word(51,y+25,n,21,blue29)+word(110,y+25,n*rate,21,sea)
   })
  }else{
   g+=box(24,47,108,128,'white',ink,3)
   if(volume)g+=box(26,174-volume*20,104,20*volume,mint28,sea,0,'data-litres="'+volume+'"')
   g+=at('surface',78,174-volume*20,line(-51,0,51,0,sea,4))
   g+=many(6,i=>line(24,Y(i+1),36,Y(i+1),ink,2))
   g+=word(79,85,volume+'L',21,ink)+word(78,201,min+'分後',20,blue29)
  }
  for(let y=0;y<=6;y++){
   g+=line(X(0),Y(y),X(4),Y(y),'#c5dce4',1)
   if(y)g+=word(174,Y(y)+6,y,16,sea)
  }
  for(let x=0;x<=4;x++)g+=line(X(x),Y(0),X(x),Y(6),'#c5dce4',1)+word(X(x),196,x,17,blue29)
  g+=line(X(0),Y(0),X(4),Y(0),ink,2)+line(X(0),Y(0),X(0),Y(6),ink,2)+word(378,196,'分',17,blue29)+word(172,41,'L',17,sea)
  if(k>=2)g+=line(X(0),Y(0),X(time),Y(0),blue29,4,trace23('horizontal'))
  if(k>=3)g+=line(X(time),Y(0),X(time),Y(litres),red29,3,trace23('vertical'))+line(X(time),Y(litres),X(0),Y(litres),sea,2,trace23('level'))
  if(k===4)g+=line(X(0),Y(0),X(time),Y(litres),sea,4,trace23('flow'))
  g+=bead29(X(0),Y(0),5,sea)
  if(k>=1)g+=bead29(X(1),Y(rate),6,sky29)
  if(k>=2)g+=at('cursor',X(time),Y(k===2?0:litres),bead29(0,0,7,sun))
  if(k===4)g+=word(220,221,rate+' × '+time+' ＝ '+litres+'（L）',20)
  out.push(frame(t,g,s))
 }
 add(0,'0分で 空。点は 0と 0の ところ。','ぜろふんで から。てんは ぜろと ぜろの ところ。')
 add(1,'1分で '+rate+'L。横が 分、たてが L。','いっぷんで '+n30(rate)+'りっとる。よこが ふん、たてが りっとる。')
 add(2,time+'分で '+litres+'L。まず 横に '+time+'分。',minutes30(time)+'で '+n30(litres)+'りっとる。まず よこに '+minutes30(time)+'。')
 add(3,'そこから '+litres+'Lの 高さまで 上がる。','そこから '+n30(litres)+'りっとるの たかさまで あがる。')
 add(4,'時間と 水の量は 比例。0から まっすぐ。','じかんと みずのりょうは ひれい。ぜろから まっすぐ。')
 return out
}

// The original row splits into f equal blocks. Preserve each object's id as
// the partitions separate. No new balls appear when more children share.
function fixedshareStory([total,first,last],grid){
 const out=[],before=total/first,after=total/last,f=last/first
 const people=n=>n===2?'ふたり':n===4?'よにん':n30(n)+'にん'
 function add(k,t,s){
  const split=k>=2,rows=split?last:first,cols=total/rows
  let g=word(200,21,grid?'全部で '+total+'ます':'玉は 全部で '+total+'こ',21)
  const w=grid?24:31,h=grid?22:24,left=166-cols*w/2,top=100-rows*h/2
  for(let r=0;r<rows;r++){
   if(!grid)g+=box(left-2,top+r*h,cols*w+4,h-1,r%2?'#fff2d7':'#e7f3ff',ink,8)
   g+=word(left-22,top+(r+.5)*h+6,r+1,17)
  }
  for(let i=0;i<total;i++){
   const col=i%cols,row=Math.floor(i/cols),color=k===0?mint28:Math.floor(i/after)%f===0?sky29:Math.floor(i/after)%f===1?sun:rose29
   g+=at('unit'+i,left+(col+.5)*w,top+(row+.5)*h,grid?box(-w/2,-h/2,w,h,color,ink,0):bead29(0,0,8,color))
  }
  if(k===1)for(let j=1;j<f;j++)g+=line(left+w*after*j,top-9,left+w*after*j,top+rows*h+9,red29,3,trace23('cut'+j))
  g+=word(328,74,rows+(grid?'行':'人'),23,blue29)+word(328,111,grid?'1行に':'1人に',19)+word(328,142,cols+(grid?'ます':'こ'),22,sea)
  if(k===3)g+=word(200,191,first+' × '+before+' ＝ '+last+' × '+after+' ＝ '+total,22)
  if(k===4)g+=word(200,195,total+' ÷ '+last+' ＝ '+after,24)
  out.push(frame(t,g,s))
 }
 add(0,grid?first+'行に '+before+'ますずつ。':first+'人に '+before+'こずつ。',grid?n30(first)+'ぎょうに '+n30(before)+'ますずつ。':people(first)+'に '+count30(before)+'ずつ。')
 add(1,'横の ならびを '+f+'つに 等しく 分ける。','よこの ならびを '+(f===2?'ふたつ':'みっつ')+'に ひとしく わける。')
 add(2,(grid?'行':'人数')+'が '+f+'倍。'+(grid?'1行':'1人分')+'は '+(f===2?'半分。':'3分の1。'),(grid?'ぎょう':'にんずう')+'が '+n30(f)+'ばい。'+(grid?'いちぎょう':'ひとりぶん')+'は '+(f===2?'はんぶん。':'さんぶんのいち。'))
 add(3,'かけると どちらも '+total+'。','かけると どちらも '+n30(total)+'。')
 add(4,grid?'全部 ÷ 行の数 で 1行分。反比例だね。':'全部 ÷ 人数 で 1人分。反比例だね。',grid?'ぜんぶ わる ぎょうのかずで いちぎょうぶん。はんぴれいだね。':'ぜんぶ わる にんずうで ひとりぶん。はんぴれいだね。')
 return out
}
