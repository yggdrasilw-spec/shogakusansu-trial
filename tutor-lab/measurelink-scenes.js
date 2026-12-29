// Fixed lengths. Use the original ruler, end guides and litre exchange parts.
function measureFrame41(text,art){
 const say={1:'いち',2:'に',3:'さん',4:'よん',5:'ご',8:'はち',10:'じゅう',13:'じゅうさん',40:'よんじゅう',50:'ごじゅう',100:'ひゃく',200:'にひゃく',1000:'せん',1200:'せんにひゃく',2000:'にせん',2050:'にせんごじゅう'}
 const units={cm:'センチメートル',mm:'ミリメートル',km:'キロメートル',m:'メートル',L:'リットル',dL:'デシリットル'}
 return frame(text,art,text.replace(/(\d+)(cm|mm|km|m|dL|L)/g,(_,n,u)=>say[n]+units[u]).replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('10こ','じゅっこ').replaceAll('4組','よんくみ').replaceAll('2組','ふたくみ'))
}
function metreeyeStory([cm],alt){
 const n=Math.round(cm/100),x=35,end=x+cm*1.1,mark=x+110*n
 const out=[]
 for(let k=0;k<5;k++){
  let g=word(200,26,alt?'はしに 近い しるし':'ベンチの 長さ',22)
  g+=box(x,61,cm*1.1,23,lengthPaper,ink,3)
  if(alt){
   g+=line(x,137,365,137)+many(4,i=>line(x+i*110,128,x+i*110,146)+word(x+i*110,169,i+'m',20))
   g+=at('edge41',end,k?135:72,ball(7,'#ffde49'))
   if(k)g+=endGuide(end,84,126,callout)
   if(k>=2){
    const far=mark+(end<mark?-110:110)
    g+=spanMark(end,far,102,navy)+spanMark(end,mark,102)
    if(k>=3)g+=point(mark,128)
   }
  }else{
   g+=many(2,i=>box(i?end-21:x+6,84,15,23,lengthPaper,ink,1))
   const tape=i=>at('metre41-'+i,k?x+110*i:151,k?131:143,box(0,0,110,36,mint28,sea,2)+word(55,25,'1m',21))
   g+=tape(0)+(n===2&&k>=2?tape(1):'')
   if(k)g+=endGuide(x,85,131)
   if(k>=2)g+=endGuide(end,85,159,callout)
   if(k>=3)g+=spanMark(end,mark,119)
  }
  if(k===4)g+=word(200,209,'やく '+n+'m',28,sea)
  const t=alt?['黄色の 点が 右の はしだよ。','点を まっすぐ 下ろすよ。','点の 左と 右の すきまを 見てね。','短い ほうは '+n+'mの しるしまで。']:
   ['下の おびは 1mだよ。','左の はしを そろえるよ。',n===2?'もう 1本、すきまなく つなぐよ。':'右の はしから 下に 線を 引くよ。',n+'mより 少し '+(cm>n*100?'長いね。':'短いね。')]
  out.push(measureFrame41(k===4?'ぴったりで なくても、やく '+n+'m。':t[k],g))
 }
 return out
}
function sameedgeStory([n,size,dir],alt){
 const big=size===10?'cm':'m',small=size===10?'mm':'cm',w=320/n
 const from=dir>0?n+big:n*size+small,to=dir>0?n*size+small:n+big
 const one='1'+big+' ＝ '+size+small,out=[]
 for(let k=0;k<5;k++){
  let g=word(200,28,k===0?from:one,24)
  if(!alt){
   g+=box(40,49,320,22,lengthGreen,ink,2)+endGuide(40,71,85)+endGuide(360,71,85)
   g+=lessonRule(40,85,n,w,k>0||dir<0)
   if(k===1||k===2){
    g+=spanMark(40,40+w,78)
    g+=word(200,199,size===10?'小さい ひと目もり は 1mm':'ひと目もり は 10cm',21,navy)
   }
   if(k>=2)g+=point(40+w*(k===2?1:n),80)
   g+=word(54,28,'（'+big+'）',19,navy)
  }else{
   g+=many(n,i=>{
    const x=40+i*w,show=k>0||dir<0
    let p=box(x+2,45,w-4,96,(k===1||k===2)&&!i?'#fff2cf':sky29,ink,5)
    if(show)p+=many(10,j=>box(x+w/2-31+13*(j%5),57+Math.floor(j/5)*18,10,15,sea,sea,1))
    return p+word(x+w/2,119,k===0?(dir>0?1:size)+(dir>0?big:small):k===1||dir>0?size+small:'1'+big,19)
   })
   if(k===1||k===2)g+=word(200,189,'小さい 棒 1本は '+size/10+small,22)
  }
  if(k===3)g+=word(200,200,dir>0?size+' × '+n+' ＝ '+n*size:n*size+' ÷ '+size+' ＝ '+n,26)
  if(k===4)g+=word(200,202,from+' ＝ '+to,27,sea)
  const t=[from+'を '+(alt?'組に 分けて 見るよ。':'別の 単位で 読むよ。'),
   (alt?'棒 1本':'ひと目もり')+'は '+size/10+small+'。10こで '+size+small+'。',
   'この '+size+small+'が 1'+big+'だよ。',
   dir>0?size+small+'が '+n+'組で '+n*size+small+'。':size+small+'ずつ 分けると '+n+'組。',
   from+'と '+to+'は 同じ 長さ。'][k]
  out.push(measureFrame41(t,g))
 }
 return out
}
function roadkmStory([m],alt){
 const n=Math.floor(m/1000),rem=m%1000,r=rem?rem+'m':'',dest=n+'km'+(rem?' '+r:'')
 const out=[]
 for(let k=0;k<5;k++){
  let g=word(200,28,k<2?m+'m':'1000m ＝ 1km',24)
  if(alt){
   g+=many(n,i=>at('km41-'+i,24+i*118,k<2?86:51,box(0,0,110,53,k<2?mint28:sky29,navy)+word(55,35,k<2?'1000m':'1km',23)))
   if(rem)g+=at('loose41',k<1?24+n*118:268,k<3?86:116,box(0,0,105,53,lengthPaper,callout)+word(52,35,r,23))
   if(k===1)g+=spanMark(24,24+n*118-8,151)
  }else{
   const start=27,last=start+m*.16,whole=start+n*160
   g+=box(start,88,m*.16,32,mint28,ink,0)
   if(rem&&k>=3)g+=box(whole,88,rem*.16,32,lengthPaper,callout,0)
   g+=many(Math.floor(m/100)+1,i=>line(start+i*16,88,start+i*16,120,ink,i%10?1.5:3))
   if(k===0)g+=spanMark(start,start+16,78)+word(88,66,'100m',19)
   if(k>=1)g+=many(k===1?1:n,i=>spanMark(start+i*160,start+(i+1)*160,78,navy)+word(start+80+i*160,63,k===1?'1000m':'1km',21,navy))
   if(k>=3&&rem)g+=line((whole+last)/2,121,(whole+last)/2,143,callout)+word(Math.min(339,(whole+last)/2),166,r,21,callout)
   g+=at('traveller41',k===0?start:k===1?start+160:k===2?whole:last,104,ball(rem===50&&k>=2?3:7,sun))
   if(k===3&&rem===50)g+=box(68,139,160,30,lengthPaper,ink,1)+box(148,139,80,30,sky29,ink,1)+word(148,201,'100mの 半分',20)+word(108,161,'50m',19)+word(188,161,'50m',19)
  }
  if(k===4)g+=word(200,207,m+'m ＝ '+dest,25,sea)
  const t=[alt?'道のりを カードに 分けたよ。':'道の ひと区切りは 100mだよ。',
   alt?'1000mの カードを まとめるよ。':'100mが 10こで 1000m。',
   alt?'1000mを 1kmに 取りかえるよ。':'1000mずつ 進むと '+n+'km。',
   !rem?'はんぱは なく、ぴったり 2km。':rem===50&&!alt?'あと 半区切り。100mの 半分で 50m。':'残りの '+r+'は そのまま。',
   m+'mは '+dest+'だよ。'][k]
  out.push(measureFrame41(t,g))
 }
 return out
}
function watertradeStory([start,delta],alt){
 const minus=delta<0,total=start+delta,[l,d]=litreParts(total)
 const result=(l?l+'L':'')+(d?(l?' ':'')+d+'dL':'')
 const op=minus?'1L 3dL − 5dL':'8dL ＋ '+delta+'dL',out=[]
 for(let k=0;k<5;k++){
  const packed=minus?k===0:k>=3
  const dl=minus?(k===0?3:k<=2?13:8):k===0?8:k<3?total:d
  let g=word(200,27,op,23)
  if(alt){
   g+=box(29,43,116,101,sky29,navy)+box(152,43,219,101,mint28,sea)
   g+=word(87,74,'L',24)+word(261,74,'dL',24)
   g+=word(87,122,packed?1:0,34,navy)+word(261,122,dl,34,sea)
   if(k===1&&!minus||k===2&&minus)g+=word(260,176,minus?'13 − 5':'8 ＋ '+delta,22)
   if(k===2&&!minus||k===1&&minus)g+=word(200,181,minus?'1L → 10dL':'10dL → 1L',25,callout)
  }else{
   // 100 x 60 and 20 x 30 preserve the same water area per dL.
   g+=vessel(74,128,100,67,packed?60:0)+word(74,157,'1Lます',20)
   g+=many(9,i=>line(24,122-i*6,32,122-i*6,ink,1))
   g+=word(251,55,'1ぱい 1dL',19)
   if((!minus&&k===2)||(minus&&k===1))g+=box(142,61,149,91,'#fff2cf',callout)
   if(minus&&k===2)g+=box(202,106,175,46,'#fff2cf',callout)
   const draw=minus?k===0?3:k===4?8:13:packed?d:total
   g+=many(draw,i=>{
    const j=packed?10+i:i
    const x=j<10?160+j%5*28:300+(j-10)*28
    const y=j<5?102:145
    const aside=minus?k>=3&&j>=8:k===0&&j>=8
    return at('cup41-'+j,x,aside?194:y,vessel(0,0,20,35,30))
   })
   if(minus&&k===3||!minus&&k===0)g+=word(157,189,minus?'ひいた 水':'たす 水',19,callout)
   else if(k<4)g+=word(210,199,packed?'1L'+(dl?' と '+dl+'dL':''):dl+'dL',24)
  }
  if(k===4)g+=word(200,216,'＝ '+result,25,sea)
  const t=minus?['5dLを ひくには、3dLでは 足りないね。','1Lを 10dLに もどすよ。','あわせて 13dL。ここから 5dLを ひくよ。','残った 水は 8dL。','1L 3dLから 5dLを ひくと 8dL。']:
    ['8dLに '+delta+'dLを たすよ。','あわせて '+total+'dL。','10dLぶんを まとめよう。',d?'1Lに して、あと 3dL。':'ぴったり 1L。',total+'dLと '+result+'は 同じ かさ。']
  out.push(measureFrame41(t[k],g))
 }
 return out
}
