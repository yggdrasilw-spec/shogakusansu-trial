// One metre is fixed within an example. Adapt barCells' slot width and
// whole boundary (bunsuu_master5), plus the matching ticks of app 87.
const count21=n=>n===10?'じゅっこ':ko19(n)
const people21=n=>n===2?'ふたり':'さんにん'
const cut21=n=>n===2?'にとうぶん':'さんとうぶん'
function repeatfracStory([a,b,c],jumps){
 const out=[],w=166/b,x=i=>34+i*w,n=a*c,[p,q]=simplify19(n,b)
 const base=word(34,149,'0',21)+word(200,149,'1m',21)+word(366,149,'2m',21)+
  many(b*2+1,i=>line(x(i),i%b===0?81:97,x(i),125,ink,i%b===0?4:2))+line(34,112,366,112)
 const add=(t,k,v,formula='')=>{
  let art=base
  if(jumps){
   art+=many(k,i=>{
    const s=x(i*a),e=x((i+1)*a),col=i%2?callout:sea
    return '<path d="M'+s+' 112 Q'+(s+e)/2+' 24 '+e+' 112 l-11 -8 m11 8 l3 -13" stroke="'+col+'" stroke-width="4" fill="none"/>'+word((s+e)/2,41,i+1+'回',19,col)
   })+at('integerHop',x(a*k),112,ball(7,navy))
  }else{
   art+=many(c,i=>at('strip'+i,x(i*a)+(i<k?0:i*10),i<k?75:19,
    many(a,j=>box(j*w,0,w,33,i%2?sun:mint20,ink,1))))
  }
  out.push(moving(t,art+formula,v))
 }
 const f=name19(a,b),r=voice19(a,b),s=voice19(n,b)
 add(jumps?'0から スタート。1mを '+b+'等分。':f+'mの テープが '+c+'本。',0,
  jumps?'ぜろから すたーと。いちめーとるを '+(b===8?'はっとうぶん。':'ごとうぶん。'):r+'めーとるの てーぷが '+['','','にほん','さんぼん','よんほん'][c]+'。',eq19(a,b,'×',c,1))
 for(let i=1;i<=c;i++){
  const u=i*a
  add(i===1?'1回分は '+a+'目もり。':(jumps?'もう '+a+'目もり。':'はしを つなぐと ')+(u>b&&u-a<=b?'1mを こえた。':'合わせて '+u+'目もり。'),i,
   i===1?'いっかいぶんわ '+read19(a)+'めもり。':(jumps?'もう '+read19(a)+'めもり。':'はしを つなぐと、')+(u>b&&u-a<=b?'いちめーとるを こえた。':'あわせて '+read19(u)+'めもり。'),
   word(200,199,a+' 目もり × '+i+' ＝ '+u+' 目もり',22))
 }
 add(b+'分の1 mが '+n+'こ。'+name19(n,b)+'m。',c,voice19(1,b)+'めーとるが '+count21(n)+'。'+s+'めーとる。',eq19(a,b,'×',c,1,n,b))
 if(q!==b)add('約分すると '+name19(p,q)+'m。',c,'やくぶんすると '+voice19(p,q)+'めーとる。',num19(107,191,n,b)+word(200,199,'＝',27)+num19(293,191,p,q))
 return out
}
// divideBoard: separate the coloured part from the one-metre reference.
// Cut the full share in place, or take the first small piece from EACH cell.
function sharefracStory([a,b,c],each){
 const out=[],w=320/b,h=w/c,x=i=>40+i*w,[p,q]=simplify19(a,b*c)
 const loose=a%c!==0,den=each||loose?b*c:b,count=each||loose?a:a/c
 const axis=word(40,26,'0',20)+word(360,26,'1m',20)+many(b,i=>box(x(i),39,w,38,i<a?'#ffe49a':'white',ink,0))
 const marks=many(b*c-1,i=>(i+1)%c?line(40+h*(i+1),40,40+h*(i+1),76,navy,1.6):'')
 const taken=axis+marks+many(a,i=>box(x(i),39,h,38,'white',navy,0,'stroke-dasharray="3 3"'))
 const patches=(apart,down)=>many(count,i=>at('piece'+i,40+i*(apart?w:320/den),down?111:39,box(0,0,320/den,38,mint20,ink,0)))
 const add=(label,art,v,formula=eq19(a,b,'÷',c,1))=>out.push(moving(label,art+formula,v))
 add('色の '+name19(a,b)+'mを '+c+'人で 分ける。',axis+guide20(x(a),29,97)+word((40+x(a))/2,128,'ここまで',22),voice19(a,b)+'めーとるを '+people21(c)+'で わける。')
 if(each){
  add('ひと切れずつ '+c+'等分。',axis+marks+word(200,130,'1m で '+den+' こ',23),'ひときれずつ '+cut21(c)+'。いちめーとるで '+count21(den)+'。')
  add('どの 切れからも 左の 1こ。',axis+marks+patches(true,false),'どの きれからも ひだりの いっこ。')
  add('取り出して つなぐ。',taken+patches(false,true),'とりだして つなぐ。')
 }else{
  const pitch=a*w/c
  const cuts=many(c-1,i=>guide20(40+(i+1)*pitch,31,91))
  const people=many(c,i=>word(40+(i+.5)*pitch,114,['あ','い','う'][i],20))
  add('色の はしまでを '+c+'等分。',axis+cuts+people,'いろの はしまでを '+cut21(c)+'。')
  if(loose)add('線が 目もりの 間。1目もりを '+c+'等分。',axis+marks+cuts+people,'せんが めもりの あいだ。ひとめもりを '+cut21(c)+'。')
  add('左の 一人分を 数えるよ。',axis+(loose?marks:'')+patches(false,false)+cuts+people,'ひだりの ひとりぶんを かぞえるよ。')
 }
 const result=(each?taken:axis+(loose?marks:''))+patches(false,each)+guide20(40+a*h,34,154)
 add(den+'分の1 mが '+count+'こ。',result,voice19(1,den)+'めーとるが '+count21(count)+'。',eq19(a,b,'÷',c,1,count,den))
 if(q!==den)add('約分して '+name19(p,q)+'m。',result,'やくぶんして '+voice19(p,q)+'めーとる。',num19(115,191,count,den)+word(200,199,'＝',26)+num19(285,191,p,q))
 return out
}

// One tile is one tenth. Keep the ten-cell frame as a reference, even
// when the selected amount fills only part of it or crosses one.
function blendfracStory([a,b,n],grid){
 const out=[],mixed=n===15,x=i=>35+i*16.5,[p,q]=simplify19(a*n,b*10)
 const number=mixed?'1と2分の1':decimalName(n),voice=mixed?'いちと にぶんのいち':n>10?'いってんに':sayDecimal(n)
 const left=mixed?word(42,199,'1',25)+num19(70,191,1,2):word(57,199,number,25)
 const times=word(122,199,'×',27)+num19(180,191,a,b)
 const add=(t,art,v,formula=left+times)=>out.push(moving(t,art+formula,v))
 const ruler=word(35,27,'0',20)+word(200,27,'1',20)+word(365,27,'2',20)+line(35,37,365,37)+many(21,i=>line(x(i),37,x(i),i%10?43:51))
 const cells=(mixed?many(3,i=>box(x(i*5),50,82.5,36,'none',callout,1)):'')+many(n,i=>at('unit'+i,x(i),54,box(0,0,16.5,27,paper20,ink,1)))
 if(mixed)add('1と 半分。半分が 3こ。',ruler+many(3,i=>box(x(i*5),54,82.5,27,paper20,ink,1)), 'いちと はんぶん。はんぶんが さんこ。',left+word(144,199,'＝',26)+num19(205,191,3,2))
 add(mixed?'半分は 0.1が 5こ。':'まず '+number+'。1を 10等分。',ruler+cells,mixed?'はんぶんわ れいてんいちが ごこ。':'まず '+voice+'。いちを じゅっとうぶん。')
 add('0.1が '+n+'こで '+name19(n,10)+'。',ruler+cells+guide20(x(n),49,93),'れいてんいちが '+count21(n)+'で '+voice19(n,10)+'。',left+word(145,199,'＝',26)+num19(229,191,n,10))
 if(grid){
  const panel=k=>ruler+many(Math.max(n,10),i=>many(3,j=>box(x(i),54+30*j,16.5,30,i>=n?'#fff':j<k?mint20:'#ffe49a',i>=n?'#7d96ac':ink,0)))+box(35,54,165,90,'none',ink,0)+guide20(x(10),46,148)
  add('たても 3等分。1の 中は 30マス。',panel(0),'たても さんとうぶん。いちの なかわ さんじゅうます。',eq19(n,10,'×',a,b))
  add('上の 2だんで '+(n*a)+'マス。',panel(2),'うえの にだんで '+read19(n*a)+'ます。',eq19(n,10,'×',a,b,n*a,30))
  add('30分の'+n*a+'を 約分するよ。',panel(2),voice19(n*a,30)+'を やくぶんするよ。',num19(99,191,n*a,30)+word(200,199,'＝',27)+num19(301,191,p,q))
 }else{
  const group=k=>ruler+many(n,i=>at('unit'+i,x(i%(n/b)),54+34*Math.floor(i/(n/b)),box(0,0,16.5,27,i<k*n/b?mint20:paper20,ink,1)))+
   revealAt(710,many(3,i=>word(x(n/b)+51,75+34*i,(n/b)+'こ',20)))
  add('3つに 同じ 数ずつ 分ける。',group(0),'みっつに おなじ かずずつ わける。',eq19(n,10,'×',a,b))
  add('3分の2は 上の 2組。',group(2),'さんぶんのにわ うえの ふたくみ。',eq19(n,10,'×',a,b,n*2/3,10))
  add('0.1が '+n*2/3+'こで '+decimalName(n*2/3)+'。',ruler+many(n,i=>at('unit'+i,x(i),i<a*n/b?54:122,box(0,0,16.5,27,i<a*n/b?mint20:'#fff',i<a*n/b?ink:'#82939f',1))),
   'れいてんいちが '+count21(n*2/3)+'で '+sayDecimal(n*2/3)+'。',left+times+word(240,199,'＝',27)+word(315,199,decimalName(n*2/3),25))
 }
 return out
}
// renderLaw / lawReverse: split a single array, then read the reverse
// grouping with a constant amount per cup. Unit squares have equal sides.
function splitprodStory([a,b,n,d],cups){
 const out=[],w=60,h=w*n/d,x=200-(a+b)*w/2,r=voice19(n,d),f=name19(n,d)
 const add=(t,art,v,formula='')=>out.push(moving(t,art+formula,v))
 const factor=(x,m)=>cups?num19(x,190,n,d,21)+word(x+46,198,'× '+m,24):word(x,198,m+' ×',24)+num19(x+52,190,n,d,21)
 const expanded=factor(51,a)+word(200,198,'＋',26)+factor(264,b)
 const together=cups?num19(104,190,n,d)+word(232,198,'×（'+a+' ＋ '+b+'）',24):word(163,198,'（'+a+' ＋ '+b+'）×',24)+num19(290,190,n,d)
 function picture(split,fill,labels){
  return many(a+b,i=>{
   const dx=split?(i<a?-17:17):0
   const cup=cups?6:0
   return at('column'+i,x+i*w+dx,54,
    box(cup,0,w-2*cup,w,'white',ink,1)+
    (fill?box(cup,w-h,w-2*cup,h,i<a?mint20:sun,ink,1):'')+
    (fill?many(d-1,j=>line(cup,w*(j+1)/d,w-cup,w*(j+1)/d,ink,1.2)):'')+(cups?line(cup-3,0,w-cup+3,0,ink,4):''))
  })+(labels?word(x+a*w/2-(split?17:0),34,a+(cups?'杯':'m'),22,sea)+word(x+(a+b/2)*w+(split?17:0),34,b+(cups?'杯':'m'),22,callout):'')+
  (!fill?'':split?many(2,i=>word(i?x+(a+b/2)*w+17:x+a*w/2-17,145,f+(cups?' L':' m'),19)):word(200,145,(cups?'1杯に ':'高さ ')+f+(cups?' L':' m'),21))
 }
 if(cups){
  add('どの コップにも '+f+' L。',picture(true,true,true),'どの こっぷにも '+r+'りっとる。')
  add('左右の 水の 量を 足すよ。',picture(true,true,true),'ひだりと みぎの みずの りょうを たすよ。',expanded)
  add('1杯の 量が 同じ。まとめよう。',picture(false,true,true),'いっぱいの りょうが おなじ。まとめよう。',together)
  add('全部で '+(a+b)+'杯分。',picture(false,true,false),'ぜんぶで '+(a+b===5?'ごはいぶん。':'よんはいぶん。'),eq19(n,d,'×',a+b,1))
 }else{
  add('一つの 正方形は たて横 1m。',picture(false,false,true).split('<text').slice(0,3).join('<text'),'ひとつの せいほうけいわ たてよこ いちめーとる。')
  add('左右の さかいに 印。',picture(false,false,true)+guide20(x+a*w,41,121),'ひだりと みぎの さかいに しるし。')
  add('両方とも 下から '+f+'mまで ぬる。',picture(false,true,true)+guide20(x+a*w,41,121),'りょうほうとも したから '+r+'めーとるまで ぬる。',together)
  add('切っても 高さは 同じ。',picture(true,true,true),'きっても たかさわ おなじ。',together)
  add('左右の 面積を 足せば 元の 面積。',picture(true,true,true),'ひだりと みぎの めんせきを たせば もとの めんせき。',expanded)
 }
 return out
}
