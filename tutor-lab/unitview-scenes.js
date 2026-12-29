// Unit changes preserve the object. Only change one dimension at each reveal.
function unitFrame42(text,art){
 const number=n=>({100:'ひゃく',300:'さんびゃく',1000:'せん',2000:'にせん',3000:'さんぜん'}[n]||read19(Number(n)))
 const unit={m:'メートル',km:'キロメートル',g:'グラム',kg:'キログラム',L:'リットル',mL:'ミリリットル',a:'アール',ha:'ヘクタール',cm:'センチメートル','m²':'へいほうメートル','cm²':'へいほうセンチメートル','cm³':'りっぽうセンチメートル'}
 const spoken=text.replaceAll('6こ','ろっこ').replaceAll('10本','じゅっぽん').replaceAll('1000こ分','せんこぶん').replaceAll('10列','じゅうれつ').replaceAll('1cmの 水の 立方体','いちセンチメートルの 水の 立方体').replaceAll('1ます','ひとます').replaceAll('1列','いちれつ').replaceAll('1段','いちだん').replaceAll('2段','にだん').replaceAll('10こ','じゅっこ').replaceAll('1こ','いっこ').replaceAll('1000こ','せんこ').replace(/(\d+)(cm³|cm²|m²|cm|km|kg|mL|ha|m|g|L|a)?/g,(_,n,u)=>number(n)+(unit[u]||'').replace('へいほう','ヘイホウ'))
 return {...frame(text,art,spoken.replace('ではちじゅう','で、ハチジュウ').replace('で はちじゅう','で、ハチジュウ')),unitReveal:true}
}
// One bundle per unit, with the 100-unit pieces kept visible inside it.
function prefixStory([n,large,small],alt){
 const out=[],isMass=large==='kg',isRoad=large==='km',label=large==='L'?'水の かさ':isRoad?'道のり':'おもり'
 const one='1'+large,manySmall='1000'+small,chunk='100'+small
 const total=n*1000+small
 for(let k=0;k<5;k++){
  let g=word(200,27,label,22)
  if(alt){
   const h=45
   for(let j=0;j<n;j++){
    const y=47+j*h
    g+=at('tag42-'+j,k?18:137,y,box(0,0,111,39,sky29,navy)+word(55,27,one,22))
    if(k>j||k>=3)g+=word(158,y+27,'＝',23)+at('change42-'+j,197,y,box(0,0,164,39,mint28,sea)+word(82,27,manySmall,22))
   }
   if(k===2)g+=spanMark(197,361,45+h*Math.min(2,n)+6)
  }else if(k<3){
   const count=k===0?1:k===1?5:10
   if(isRoad){
    g+=line(30,135,370,135,navy,2)
    g+=many(count,i=>box(30+i*34,91,34,44,i%2?mint28:lengthGreen,sea,1))
    g+=at('pin42',30+34*count,92,ball(8,sun))
    g+=word(200,69,chunk+' ずつ',20)
   }else if(isMass){
    g+=many(count,i=>at('load42-'+i,80+(i%5)*60,138-Math.floor(i/5)*49,
     box(-13,-31,26,13,sun,ink,5)+box(-27,-22,54,34,lengthPaper,ink,4)+word(0,2,chunk,17)))
    g+=line(42,155,358,155)
   }else{
    g+=vessel(157,166,92,121,11*count)
    g+=many(10,i=>line(111,155-11*i,129,155-11*i,ink,2))
    g+=at('level42',203,166-count*11,line(0,0,26,0,navy,3)+word(88,7,count*100+'mL',20))
    g+=word(56,153,'1Lます',18)
   }
  }else{
   for(let j=0;j<(k===3?1:n);j++){
    const x=200+119*(j-((k===3?1:n)-1)/2)
    g+=at('pack42-'+j,x,52,box(-54,-3,108,123,mint28,sea)+word(0,30,one,22)+many(10,i=>box(-45+i%5*18,40+23*Math.floor(i/5),16,18,lengthGreen,sea,2))+word(0,108,manySmall,18))
   }
  }
  const fact=k===4?n+large+' ＝ '+total:k===3?alt&&n>1?manySmall+' × '+n:one+' ＝ '+manySmall:alt?'':chunk+' × '+[1,5,10][k]+' ＝ '+[100,500,1000][k]+small
  if(fact)g+=word(200,207,fact,k>=3?26:21,sea)
  const speech=alt?[one+'の 札を '+n+'まい ならべたよ。','1まいは '+manySmall+'だよ。',n===1?'この 1まいで '+manySmall+'。':'2まいで '+2000+small+'だね。']:
   [chunk+'を ひとつ 用意したよ。',chunk+'が 5こ。半分まで きたよ。',chunk+'が 10こで '+manySmall+'。']
  out.push(unitFrame42(k<3?speech[k]:k===3?large==='L'?'1Lを 1000に 分けた 1こが 1mL。':'キロは もとの 単位の 1000こ分。':n+large+'は '+total+'だよ。',g))
 }
 return out
}
function landunitStory([s,n],cut){
 const out=[],base=s===1?'m²':'a',unit=s===1?'a':'ha',small='1'+base,big='1'+unit
 for(let k=0;k<5;k++){
  const copies=k===4?n:1,w=copies===1?124:105
  let g=word(200,25,k===0?(cut?'一辺 '+s*10+'m の 土地':'一辺 '+s+'m の 正方形'):cut&&k===1?'一辺 '+s*10+'m の 土地':'小さな 1ますは '+small,21)
  for(let j=0;j<copies;j++){
   const x=200+(j-(copies-1)/2)*(w+13)-w/2,y=45
   const cols=k===0?1:10,rows=k<2?1:10
   const size=w/10
   const body=box(0,0,w,w,'#f6f6ec',navy,0)+many(rows,i=>
    '<g data-row42="'+i+'">'+many(cols,c=>
     box(size*c,size*i,cut&&k===0?w:size,cut&&k<2?w:size,(c+i)%2?mint28:lengthGreen,sea,0,'data-col42="'+c+'"'))+'</g>')
   g+=at('land42-'+j,x,y,body)
   if(k<=2){
    if(k===0&&!cut)g+=group23(x+size/2,y+size+8,180,point(0,0))
    if(k>=1)g+=word(71,111,cut&&k===1?'10本':k===1?'1列':'10列',21,navy)+word(332,111,10*s+'m',20)
   }
  }
  const caption=k===0?cut?'一辺が '+s*10+'mの 正方形だよ。':'小さい 正方形 1こは '+small+'。':k===1?cut?'たてに 切って、同じ 幅の 10本に。':'横に 10こで、1列だよ。':k===2?cut?'横にも 切ると、10列に なるよ。':'同じ 列を たてに 10列 ならべるよ。':k===3?'この 100ますで '+big+'。':n===1?'一辺は 10倍。広さは 100倍だね。':n+unit+'は '+100*n+base+'だよ。'
  g+=word(200,207,[cut?big:small,cut?'同じ 幅で 10等分':small+' × 10', '10 × 10 ＝ 100',big+' ＝ 100'+base,n+unit+' ＝ '+100*n+base][k],24,sea)
  out.push(unitFrame42(caption,g))
 }
 return out
}

// Keep the wall out of the computation. Each 1 cm cube holds 1 mL.
function innerboxStory([a,d,h],plan){
 const out=[],n=a*d,total=n*h
 for(let k=0;k<5;k++){
  let g=word(200,26,k<2?'水が 入る ところ':'1cm³ の 水は 1mL',21)
  if(k===0||plan){
   const x=200-20*a,y=107-20*d
   g+=box(x-12,y-12,a*40+24,d*40+24,lengthPaper,ink,3)+box(x,y,40*a,40*d,'#fff',navy,0)
   if(k===0)g+=spanMark(x,x+40*a,y+15,navy)+word(73,107,'かべ',19)+line(100,101,x-7,101,callout)+word(200,111,'中',24,navy)
   else {
    g+=many(d,i=>many(a,j=>box(x+j*40,y+i*40,40,40,i===0||k>1?sky29:'white',navy,0)))
    g+=word(68,108,'奥 '+d+'cm',19)+word(329,104,k>=3?h+'段':'1段目',20)
    if(k>=3)g+=many(h,i=>box(293,155-21*i,70,19,sky29,navy,1))
   }
   if(d===2)g+=word(200,184,'横 '+a+'cm',19)
   else g+=word(331,66,'横 '+a+'cm',18)
  }else{
   const layers=k<3?1:h,rows=k===1?1:d,w=31
   const ox=200-w*(.8*a+.6*d)/2,oy=111+w*(.48*d+.8*h-.36*a)/2
   let blocks=''
   for(let y=0;y<layers;y++)for(let z=rows-1;z>=0;z--)for(let x=0;x<a;x++)
    blocks+=block23(x,z,y,w,y?['#b7ecff','#1874b4','#58b5f3']:['#c4f0f3','#248987','#76cecb'])
   g+=group23(ox,oy,0,blocks)
   g+=word(55,100,k<3?'1段目':'高さ',19)+word(55,129,k<3?'':h+'cm',21)
   if(k>=2)g+=word(339,82,'奥 '+d+'cm',19)
   g+=word(339,154,'横 '+a+'cm',19)
  }
  const calc=['内のり',a+'こ',a+' × '+d+' ＝ '+n+'こ',n+' × '+h+' ＝ '+total+'cm³',total+'cm³ ＝ '+total+'mL']
  g+=word(200,213,calc[k],23,sea)
  const t=['上から 見るよ。かべの 内側を 使うよ。','一辺 1cmの 水の 立方体を 横に '+a+'こ。','奥に '+d+'列。1段で '+n+'こだね。',h===1?'高さは 1cm。1段で いっぱい。':'高さは 2cm。2段で いっぱい。','入る 水は '+total+'mLだよ。'][k]
  out.push(unitFrame42(t,g))
 }
 return out
}
// The rounded outline strictly contains the inner rectangle and stays
// within the outer rectangle. Scale changes do not change the cell count.
function roughgridStory([w,h,s],trim){
 const out=[],cell=s*s,a=(w-2)*(h-2),b=w*h,lo=a*cell,hi=b*cell
 const u=32,x=200-w*u/2,y=40
 for(let k=0;k<5;k++){
  const inner=trim?k>=3:k>=2,outer=trim?k>=1:k>=3
  let g=word(200,25,'1ますの 一辺は '+s+'cm',20)
  g+=box(x+6,y+6,w*u-12,h*u-12,'#a4dfc9',sea,39)
  if(trim&&k===2)g+=box(x,y+u,w*u,(h-2)*u,'none',navy,0,dash23)
  if(inner)g+=box(x+u,y+u,(w-2)*u,(h-2)*u,'#81c5f1',navy,0)
  g+=many(w+1,i=>line(x+i*u,y,x+i*u,y+h*u,ink,1.2))+many(h+1,i=>line(x,y+i*u,x+w*u,y+i*u,ink,1.2))
  if(outer)g+=box(x,y,w*u,h*u,'none',callout,0,trace23('outer42'))
  if(inner)g+=box(x+u,y+u,(w-2)*u,(h-2)*u,'none',navy,0,trace23('inner42'))
  if((trim&&k===0)||(!trim&&k===1))g+=box(x+u,y+u,u,u,lengthPaper,callout,0)
  if(trim&&k===2)g+=many(2,i=>at('rim42-'+i,x,y+i*(h-1)*u,box(0,0,w*u,u,'#ffe7b4',callout,0,'opacity=".75"')+many(w,j=>line(j*u,0,j*u,u,ink,1))))
  if(inner)g+=word(51,99,'内側',20,navy)+word(51,127,a+'ます',19,navy)
  if(outer)g+=word(349,99,'外側',20,callout)+word(349,127,b+'ます',19,callout)
  const first=s+' × '+s+' ＝ '+cell+'cm²'
  const low=a+' × '+cell+' ＝ '+lo+'cm²',high=b+' × '+cell+' ＝ '+hi+'cm²'
  const lines=trim?[first,high,'上下の 列を よける',low]:['色の ついた 広さ',first,low,high]
  g+=word(200,205,k===4?lo+'cm² より 大きく '+hi+'cm² より 小さい':lines[k],k===4?19:23)
  const unit='1ますは '+cell+'cm²だよ。',lowText='内側の '+a+'ますで '+lo+'cm²。',highText='外側の '+b+'ますで '+hi+'cm²。'
  const captions=trim?[unit,highText,'上と 下の 1列ずつを よけるよ。','左右も よけると '+lowText]:['丸い 角が ますの 途中に あるね。',unit,lowText,highText]
  out.push(unitFrame42(k===4?'もとの 形は 内側より 広く、外側より せまいね。':captions[k],g))
 }
 return out
}

// Stagger a single row, then the rows above it. Do not move labels or the ruler.
function animateUnit42(root,animations,id,k,alt){
 function reveal(query,skip,delay){
  const items=[...root.querySelectorAll(query)].slice(skip)
  items.forEach((item,i)=>animations.push(item.animate([{opacity:0},{opacity:1}],{duration:150,delay:i*delay,fill:'backwards'})))
 }
 if(id==='landunit'){
  if(k===1)reveal('[data-col42]',alt?0:1,80)
  if(k===2)reveal('[data-row42]',alt?0:1,90)
  if(k===4)reveal('[data-piece^=land42-]',1,250)
 }
 if(id==='prefix'&&!alt){
  if(k===1||k===2)reveal('[data-piece^=load42-]',k===1?1:5,130)
  if(k===4)reveal('[data-piece^=pack42-]',1,250)
 }
 if(id==='innerbox'&&!alt&&k>0&&k<4){
  const cubes=[...root.querySelectorAll('[data-piece^=cube]')]
  const fresh=cubes.filter(c=>k===1||k===2&&c.dataset.piece.at(-2)!=='0'||k===3&&c.dataset.piece.endsWith('1'))
  fresh.forEach((cube,i)=>animations.push(cube.animate([{opacity:0},{opacity:1}],{duration:150,delay:i*105,fill:'backwards'})))
 }
}
