// Use the same origin and unit as the practice tape. The reference never
// follows the endpoint of the second tape, even beyond one.
const red29='#a42e49',blue29='#155a9a',rose29='#ffd6dc',sky29='#c4e4ff'
const bead29=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="1.5"/>'
const number29=n=>({9:'きゅう',12:'じゅうに',15:'じゅうご',75:'ななじゅうご'}[n]||say28(n))
const pieces29=n=>({1:'いっこ',2:'にこ',3:'さんこ',4:'よんこ',5:'ごこ',6:'ろっこ',9:'きゅうこ',10:'じゅっこ',15:'じゅうごこ'}[n])
const ratio29=(a,b)=>number29(a)+'たい'+number29(b)
function endmarkStory([base,d],divided){
 const out=[],x=42,parts=base/2,u=212/parts,limit=parts+2,n=d/2,X=x+parts*u,Y=x+n*u
 const value=d/base,say={0.75:'れいてんななご',1:'いち',1.25:'いってんにご',0.4:'れいてんよん',1.2:'いってんに'}[value]
 function add(k,t,s){
  let g=word(160,22,'もと　'+base+'cm',22,sea)
  g+=box(x,32,parts*u,25,mint28,sea,1,'data-base="'+base+'"')
  if(k){
   g+=line(x,150,x+limit*u,150,ink,3)+guide28(X,58,92,'unit')
   g+=many(limit+1,i=>line(x+i*u,144,x+i*u,156,ink,2))
   g+=word(x,177,0,21)+word(X,177,1,23,sea)
   if(!divided&&parts===5)g+=word(x+u,177,'0.2',19)+word(x+7*u,177,'1.4',19)
   else if(!divided)g+=word(x+2*u,177,'0.5',20)+word(x+6*u,177,'1.5',20)
   else g+=many(parts-1,i=>line(x+(i+1)*u,33,x+(i+1)*u,56,sea,2,trace23('q'+i)))
   if(k===1)g+=point(X,136)
  }
  if(k>=2){
   g+=word(Math.max(110,x+(Y-x)/2),87,'くらべる　'+d+'cm',21,blue29)
   g+=box(x,93,Y-x,25,sky29,blue29,1,'data-compare="'+d+'"')
   if(divided){
    g+=many(n-1,i=>line(x+(i+1)*u,94,x+(i+1)*u,117,blue29,2,trace23('tick'+i)))
    g+=many(n,i=>word(x+(i+.5)*u,112,i+1,18,blue29))
   }
   if(k>=3){
    g+=line(Y,118,Y,150,amber28,3,trace23('tip'))
    if(Y!==X)g+=word(Y,177,value,19,amber28)
   }
   g+=at('tip',Y,k<3?118:150,bead29(0,0,6,sun))
  }
  if(k===4)g+=word(200,213,divided?n+' × '+1/parts+' ＝ '+value:d+'cm は '+base+'cm の '+value+'倍',23)
  out.push(frame(t,g,s))
 }
 add(0,base+'cmの テープが もと。',cm28(base)+'の てーぷが もと。')
 add(1,divided?parts===5?'5つに 分けると 1つは 0.2。':'4つに 分けると 1つは 0.25。':'もとの 右はしの 下に 1。',divided?parts===5?'いつつに わけると ひとつは れいてんに。':'よっつに わけると ひとつは れいてんにご。':'もとの みぎはしの したに いち。')
 add(2,divided?'2cmの 区切りが '+n+'こ。':d+'cmの 左はしを 0に そろえる。',divided?'にせんちめーとるの くぎりが '+pieces29(n)+'。':cm28(d)+'の ひだりはしを ぜろに そろえる。')
 add(3,'右はしから 下へ。'+(d===base?'1と 同じ。':d<base?'1の 手前。':'1を こえたね。'),'みぎはしから したへ。'+(d===base?'いちと おなじ。':d<base?'いちの てまえ。':'いちを こえたね。'))
 add(4,base+'cmを 1と 見ると '+value+'。',cm28(base)+'を いちと みると '+say+'。')
 return out
}

// Both strings keep their centimetres. The value of A:B compares A with B,
// not with the sum. The other view partitions A into B strips of equal length.
function frontbackStory([a,b],divide){
 const x=76,u=64,r=a/b,out=[]
 const value=r===.5?'1/2':r===2?'2':'3/4',spoken=r===.5?'にぶんのいち':r===2?'に':'よんぶんのさん'
 function add(k,t,s){
  let g=word(200,23,'赤 ： 青 ＝ '+a+' ： '+b,22)
  if(divide){
   g+=word(40,69,'赤',20,red29)
   g+=many(b,i=>at('strip'+i,x+i*a*u/b,k>=2&&!i?113:47,box(0,0,a*u/b,28,k>=2&&!i?sun:rose29,red29,0)))
   if(k===0)g+=box(x,47,u*a,28,rose29,red29,0)
   g+=word(x+u*a/2,98,a+'cm',19,red29)
   if(k>=2){
    g+=line(x,151,x+u,151,ink,3)+line(x,145,x,157)+line(x+u,145,x+u,157)+word(x+u/2,179,'1cm',20)
    if(k>=3)g+=word(290,139,'1つ分 '+value+'cm',20,amber28)
   }else g+=word(200,149,k?'同じ 長さに '+b+'等分':'青の 数は '+b,23,blue29)
  }else{
   g+=many(2,i=>{
    const n=i?b:a,y=i?113:51,c=i?blue29:red29
    return word(40,y+21,i?'青':'赤',20,c)+box(x,y,n*u,28,i?sky29:rose29,c,0,'data-cm="'+n+'"')+
     many(n-1,j=>line(x+(j+1)*u,y+1,x+(j+1)*u,y+27,c,2))+word(x-36,y+43,n+'cm',17,c)
   })
   if(k>=1)g+=word(x+b*u,173,'1',24,blue29)+line(x+b*u,142,x+b*u,151,blue29,4)
   if(k>=2){
    g+=line(x+a*u,80,x+a*u,151,red29,2,'stroke-dasharray="4 5"')+word(x+a*u,173,value,21,red29)
    if(a>b)g+=guide28(x+b*u,51,27,'unit')
   }
  }
  if(k>=3)g+=word(200,212,a+' ÷ '+b+' ＝ '+value,25)
  out.push(frame(t,g,s))
 }
 add(0,'赤 '+a+'cm、青 '+b+'cm。赤が 先。','あか '+cm28(a)+'、あお '+cm28(b)+'。あかが さき。')
 add(1,divide?'赤の ひもを '+b+'等分。':'うしろの 青を 1と 見る。',divide?'あかの ひもを '+number29(b)+'とうぶん。':'うしろの あおを いちと みる。')
 add(2,divide?'1つ分を 1cmと くらべる。':r===2?'赤は 青の 2本分。':r===.5?'赤は 青の 半分。':'赤は 青の 4分の3。',divide?'ひとつぶんを いっせんちめーとると くらべる。':r===2?'あかは あおの にほんぶん。':r===.5?'あかは あおの はんぶん。':'あかは あおの よんぶんのさん。')
 add(3,'前の 数 ÷ うしろの 数。比の 値は '+value+'。','まえの かず わる うしろの かず。ひの あたいは '+spoken+'。')
 return out
}

// One card is one set. In the second view keep both initial rows and add
// equal numbers of tiles as a counterexample to scaling both rows.
function samepackStory([a,b,m],bars){
 const out=[],A=a*m,B=b*m,delta=A-a
 function add(k,t,s){
  const num=k?m:1
  let g=word(200,22,'1組　赤 '+a+'こ　青 '+b+'こ',21)
  if(bars){
   const x=76,u=29
   for(const [i,n] of [a,b].entries()){
    const y=46+i*49,color=i?blue29:red29
    g+=word(37,y+20,i?'青':'赤',20,color)
    g+=many(num,j=>at('pack'+i+j,x+j*u*n,y,many(n,h=>box(h*u,0,u,27,i?sky29:rose29,color,1))+
      line(0,-4,n*u,-4,ink,2,trace23('pack'+i+j))))
    g+=many(num-1,j=>line(x+(j+1)*n*u,y-3,x+(j+1)*n*u,y+29,ink,5))
    g+=word(x+num*n*u+18,y+21,num*n,20,color)
   }
   if(k===2){
    g+=word(37,166,'青',20,blue29)+many(b+delta,i=>box(x+i*u,145,u,27,i<b?sky29:peach28,i<b?blue29:amber28,0))
    g+=word(x+(b+delta)*u+18,166,b+delta,20,amber28)
    g+=word(200,210,'両方に '+delta+' を 足すと '+A+'：'+(b+delta),22,amber28)
   }else if(k===3)g+=word(200,164,'赤も 青も × '+m,22)
  }else{
   const start=200-(num-1)*54
   if(k<2)g+=many(num,j=>box(start+j*108-48,39,96,113,'#f5fafc',ink,8))
   for(const [i,n] of [a,b].entries()){
    const y=72+i*49
    if(k>=2)g+=word(42,y+7,i?'青':'赤',20,i?blue29:red29)+word(365,y+7,n*m+'こ',21)
    g+=many(num,j=>many(n,h=>{
     const pos=k<2?start+j*108+28*(h-(n-1)/2):200+29*(j*n+h-(n*m-1)/2)
     return at('dot'+i+j+h,pos,y,bead29(0,0,11,i?'#70b8ff':'#f97f87'))
    }))
   }
   g+=word(200,178,k<2?num+'組':A+' ： '+B,23)
  }
  if(k===3)g+=word(200,211,a+' ： '+b+' ＝ '+A+' ： '+B,25)
  out.push(frame(t,g,s))
 }
 add(0,'赤と 青を '+a+'対'+b+'で 1組に。','あかと あおを '+ratio29(a,b)+'で ひとくみに。')
 add(1,'同じ 組を '+m+'組 ならべる。','おなじ くみを '+number29(m)+'くみ ならべる。')
 add(2,bars?'赤と 同じ '+delta+'を 青に 足すと ずれる。':'色ごとに 集めると 赤'+A+'こ、青'+B+'こ。',bars?'あかと おなじ '+say28(delta)+'を あおに たすと ずれる。':'いろごとに あつめると あか'+pieces29(A)+'、あお'+pieces29(B)+'。')
 add(3,'両方を '+m+'倍。比は 同じだね。','りょうほうを '+number29(m)+'ばい。ひは おなじだね。')
 return out
}

function splitpoolStory([a,b,total],lines){
 const out=[],parts=a+b,each=total/parts,A=a*each,B=b*each
 function add(k,t,s){
  let g=word(200,23,'全部 '+total+'こ　赤 ： 青 ＝ '+a+' ： '+b,21)
  const x=45,u=62
  if(lines){
   if(k===0)g+=box(x,65,u*parts,30,'#fff2ce',ink,0)
   else{
    for(let j=0;j<parts;j++){
     const first=j<a,c=first?red29:blue29
     const split=k>=3,xx=x+u*(split&&!first?j-a:j),y=split?(first?55:122):74
     g+=at('section'+j,xx,y,split?line(0,0,u,0,c,5)+line(0,-8,0,8,c,3)+line(u,-8,u,8,c,3)+word(u/2,27,each+'こ',19,c):
     box(0,0,u,32,first?rose29:sky29,c,0)+(k>=2?word(u/2,23,each+'こ',19):''))
    }
    if(k>=3)g+=word(246,62,'赤 '+A+'こ',21,red29)+word(292,129,'青 '+B+'こ',21,blue29)
   }
  }else{
   if(k>=1)g+=many(parts,j=>box(x+u*j+3,96,u-6,55,j<a?rose29:sky29,j<a?red29:blue29,18))
   g+=many(total,i=>{
    const j=i%parts,h=Math.floor(i/parts),placed=k>=2
    const pos=x+(j+.5)*u+(h-(each-1)/2)*16
    return at('marble'+i,pos,placed?124:54,bead29(0,0,7,'#ffbd49'))
   })
   if(k>=3)g+=word(x+u*a/2,80,'赤 '+A+'こ',22,red29)+word(x+u*(a+b/2),80,'青 '+B+'こ',22,blue29)
  }
  if(k===1)g+=word(200,186,a+' ＋ '+b+' ＝ '+parts+'　→　5つ分',23)
  if(k===2)g+=word(200,187,total+' ÷ '+parts+' ＝ '+each+'（こ）',24)
  if(k===3)g+=word(200,188,each+' × '+a+' ＝ '+A,22,red29)+word(200,214,each+' × '+b+' ＝ '+B,22,blue29)
  if(k===4)g+=word(200,194,A+' ＋ '+B+' ＝ '+total+'（こ）',25)
  out.push(frame(t,g,s))
 }
 add(0,'ぜんぶで '+total+'こ。赤と 青に 分ける。','ぜんぶで '+pieces29(total)+'。あかと あおに わける。')
 add(1,'赤が '+a+'つ分、青が '+b+'つ分。合わせて 5つ分。','あかが '+(a===2?'ふたつ':'みっつ')+'ぶん、あおが '+(b===2?'ふたつ':'みっつ')+'ぶん。あわせて いつつぶん。')
 add(2,'5つに 等しく 分けて 1つ分は '+each+'こ。','いつつに ひとしく わけて ひとつぶんは '+pieces29(each)+'。')
 add(3,'赤に '+A+'こ、青に '+B+'こ。','あかに '+pieces29(A)+'、あおに '+pieces29(B)+'。')
 add(4,'合わせると '+total+'こに もどるね。','あわせると '+pieces29(total)+'に もどるね。')
 return out
}
