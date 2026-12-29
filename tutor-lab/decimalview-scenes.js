// All counting, scale factors and positions use integers; decimals are labels only.
const read46=x=>String(x).split('.').map((s,i)=>i?[...s].map(c=>['れい','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'][c]).join(''):s==='100'?'ひゃく':s==='0'?'れい':num44(+s)).join('てん')
const reel46=(lines,draw)=>lines.map((caption,k)=>frame(caption,draw(k),caption
 .replaceAll('1本分','いっぽんぶん').replaceAll('1杯分','いっぱいぶん').replaceAll('0.1倍','れいてんいちばい')
 .replaceAll('1本','いっぽん').replaceAll('2本','にほん').replaceAll('3本','さんぼん').replaceAll('6本','ろっぽん')
 .replaceAll('1こ','いっこ').replaceAll('6こ','ろっこ').replaceAll('1つ','ひとつ').replaceAll('1組','ひとくみ').replaceAll('2つ','ふたつ').replaceAll('1倍','いちばい').replaceAll('1目もり','ひとめもり').replaceAll('4本','よんほん')
 .replaceAll('1杯','いっぱい').replaceAll('2杯','ニハイ').replaceAll('3杯','さんばい').replaceAll('6杯','ろっぱい')
 .replaceAll('cm','センチメートル').replaceAll('m','メートル').replaceAll('L','リットル')
 .replaceAll('0.1ずつ','れいてんいちずつ').replace(/\d+(?:\.\d+)?/g,read46)
 .replaceAll('×','かける').replaceAll('÷','わる').replaceAll('＝','、は、').replaceAll('＋','たす')
 .replaceAll('組','くみ').replaceAll('辺','へん').replaceAll('方眼','ほうがん')))
const stop46=(x,y,id='edge46')=>at(id,x,y,'<path d="M-9 -16H9L0 -2Z" fill="'+orange45+'"/>')
const cells46=(x,y,n,w,h,fill,id)=>at(id,x,y,many(n,i=>box(i*w,0,w,h,fill,ink,0)))
const route46=(x,y,n,w)=>line(x,y,x+n*w,y)+many(n+1,i=>line(x+i*w,y-5,x+i*w,y+5,ink,2))
function basebandStory([t],alt){
 const times=t/10,value=2*t,eq='20 × '+times+' ＝ '+value
 const x=30,w=22,mark=x+t*w
 if(alt)return reel46(['1mで 20円の テープです。','10等分。0.1mは 2円です。',
  times+'mは 0.1mが '+t+'こです。','2円を '+t+'こ 集めて '+value+'円です。',eq+'。'+value+'円です。'],k=>{
   const n=k<2?10:t
   return word(200,29,k<2?'1mで 20円':times+'mの ねだん',23)+
    (k===0?box(x,61,220,30,aqua45,sea,1):cells46(x,61,n,w,30,aqua45,'tape46'))+
    stop46(k<2?250:mark,60)+line(250,94,250,150,navy,2,'stroke-dasharray="4 5"')+
    (k?many(k<3?1:t,i=>at('price46-'+i,x+11+w*i,121,box(-10,-14,20,28,gold45,orange45,3)+word(0,7,'2',19,orange45))):'')+
    word(200,165,k===0?'1m':k<3?'0.1mで 2円':'2円 × '+t+'こ',20,navy)+word(200,208,k===4?eq:k>=3?value+'円':'',24,sea)
 })
 return reel46(['もとの 20cmが 1倍です。','10等分。0.1倍は 2cmです。',
  times+'倍は、2cmが '+t+'こ分です。',t<10?'もとより 短く なります。':t===10?'1倍なら、もとと 同じです。':'もとの 長さの 半分だけ 長く なります。',
  eq+'。'+value+'cmです。'],k=>word(200,25,'もと　20cm（1倍）',21,navy)+
  (k?cells46(x,45,10,w,30,'#d5e8ff','source46'):box(x,45,220,30,'#d5e8ff',navy,0))+
  line(250,75,250,156,navy,2,'stroke-dasharray="4 5"')+
  (k?cells46(x,111,k===1?1:t,w,31,aqua45,'part46')+stop46(k===1?52:mark,109):'')+
  word(200,169,k===0?'1倍':k===1?'0.1倍 → 2cm':times+'倍 → '+value+'cm',22,sea)+
  word(200,209,k===4?eq:k===3?value+'cm '+(t<10?'＜':t===10?'＝':'＞')+' 20cm':'',24,orange45))
}
function piecesizeStory([t],alt){
 const q=30/t,size=t/10,unit=alt?'L':'m',counter=alt?'杯':'本',eq='3 ÷ '+size+' ＝ '+q
 const part=alt?'コップ':'ひも'
 return reel46(['全部で 3'+unit+'です。','1'+counter+'分は '+size+unit+'です。',
  size+unit+'ずつ 分けると '+q+counter+'です。',t===10?'1'+unit+'ずつなら、数は 3のままです。':t<10?'小さく 分けると、数は 3より 多く なります。':'大きく 分けると、数は 3より 少なく なります。',eq+'。'+q+counter+'です。'],k=>{
   const n=k<1?0:k===1?1:q,step=11*t
   const top=word(200,26,part+'　'+(k?'1'+counter+'分 '+size+unit:'全部で 3'+unit),22)
   let art=''
   if(alt){
    // Water total is conserved. Every vessel has the same width and vertical scale.
    const left=30-n*t
    art=box(32,41,40,108,'white',navy,1)+(left?box(34,149-3.6*left,36,left*3.6,'#79d6ef','none',0):'')+
     many(2,i=>line(32,77+i*36,72,77+i*36,navy,2))+
     many(n,i=>at('glass46-'+i,99+47*i,149,box(0,-58,40,58,'white',sea,2)+box(2,-3.6*t,36,3.6*t,'#79d6ef','none',0)+line(1,-36,39,-36,navy,2,'stroke-dasharray="4 3"')+word(20,23,i+1,18)))+
     word(52,173,left/10+'L',17,navy)+(n?word(143,67,'点線は 1L',18,navy):'')
   }else{
    art=box(35,52,330,26,'#dae7ff',navy,0)+many(4,i=>line(35+110*i,48,35+110*i,83)+word(35+110*i,106,i+'m',18))+
     many(n,i=>at('rope46-'+i,35+step*i,116,box(0,0,step,29,i%2?gold45:aqua45,ink,1)+word(step/2,52,i+1,19)))
   }
   return top+art+word(200,210,k===4?eq:k===3?q+' '+(q<3?'＜':q===3?'＝':'＞')+' 3':k===2?q+counter:k===1?size+unit+'ずつ':'3'+unit,25,sea)
 })
}
function tinysquareStory([a,b],alt){
 const x=a/10,y=b/10,p=a*b,z=p/100,eq=x+' × '+y
 if(alt)return reel46(['2つの 数を 整数に します。',x+'を 10倍して '+a+'に します。',y+'も 10倍して '+b+'に します。',
  a+' × '+b+' ＝ '+p+'。積は 100倍に なっています。','100で わって もどすと '+z+'です。'],k=>{
   const col=(c,old,v,step)=>word(c,44,old,26)+
    (k>=step?line(c,56,c,114,sea,3)+stop46(c,118,'arrow'+c)+word(c+38,92,'×10',18,sea)+word(c,149,v,25,sea):'')
   return col(52,x,a,1)+col(170,y,b,2)+word(114,44,'×')+word(114,149,k>=2?'×':'')+
    (k>=3?word(235,149,'＝')+word(306,149,p,25,sea)+line(306,k===3?55:124,306,k===3?113:64,orange45,3)+(k===3?stop46(306,120,'times100'):at('undo100',306,54,'<path d="M-9 16H9L0 2Z" fill="'+orange45+'"/>'))+word(351,95,k===3?'×100':'÷100',21,orange45)+
     word(235,44,'＝')+word(306,44,k===4?z:'□',25,orange45):'')+
    word(200,207,k===4?eq+' ＝ '+z:k>=2?'10 × 10 ＝ 100':'両方を 10倍',22)
 })
 return reel46(['大きい 正方形の 面積を 1と します。','100等分。小さい 1ますは 0.01です。',
  '横は '+x+'。たては '+y+'です。','横に '+a+'ます。'+b+'段で '+p+'ますです。','0.01が '+p+'こ。'+eq+' ＝ '+z+'です。'],k=>{
  const X=32,Y=31,w=16
  return box(X,Y,160,160,'white',ink,0)+
   (k?many(100,i=>box(X+i%10*w,Y+Math.floor(i/10)*w,w,w,(k===1?i===0:i%10<a&&Math.floor(i/10)<b)?aqua45:'white',navy,0,'opacity=".9"')):'')+
   (k>=2?line(X,24,X+a*w,24,orange45,5)+line(24,Y,24,Y+b*w,orange45,5):'')+
   word(291,50,k===0?'全部で 1':'1ます',22)+word(291,83,k?'0.01':'',26,sea)+
   word(291,124,k>=2?'横 '+x:'',22,orange45)+word(291,154,k>=2?'たて '+y:'',22,orange45)+
   word(291,186,k>=3?p+'ます':'',22,sea)+word(200,219,k===4?eq+' ＝ '+z:k===3?a+' × '+b+' ＝ '+p:'',22)
 })
}
function bothmoveStory([a,b,power],alt){
 const x=a/power,y=b/power,q=a/b,eq=x+' ÷ '+y
 if(alt)return reel46([eq+'。わる 数を 整数に します。',y+'は '+power+'倍で '+b+'です。',
   x+'も '+power+'倍して '+a+'です。','両方を 同じ 倍に しても、商は 同じです。',a+' ÷ '+b+' ＝ '+q+'。もとの 商も '+q+'です。'],k=>{
    const col=(n,v,c,step)=>word(c,40,n,27)+(k>=step?line(c,53,c,109,sea)+stop46(c,112,'shift'+c)+
     word(c+46,94,'×'+power,19,sea)+at('num'+c,c,146,word(0,0,v,27,navy)):'')
    return col(x,a,72,2)+col(y,b,231,1)+word(150,40,'÷',28)+(k>=2?word(150,146,'÷',28):'')+
     (k>=3?many(2,i=>word(336,40+i*106,'＝ '+(k===4?q:'□'),24,orange45)):'')+
     word(200,209,k===4?eq+' ＝ '+q:k>=2?'両方を '+power+'倍':'わる 数から',23)
   })
 const unit=1/power,w=320/a
 return reel46(['長さ '+x+'mを '+y+'mずつ 切ります。','ひと目もりは '+unit+'mです。',
  '全部は '+a+'目もり。1本は '+b+'目もりです。',a+' ÷ '+b+' ＝ '+q+'。'+q+'本です。','長さでも 目もりでも、本数は 同じです。'],k=>
  word(200,28,'全部 '+x+'m',23)+box(40,50,320,34,'#d5e8ff',navy,0)+
  (k?route46(40,91,a,w):'')+
  (k>=2?many(k===2?1:q,i=>at('part46-'+i,40+w*i*b,115,box(0,0,w*b,32,i%2?gold45:aqua45,ink,0)+word(w*b/2,56,i+1,20))):'')+
  word(200,207,k===4?eq+' ＝ '+q:k===3?a+' ÷ '+b+' ＝ '+q:k===2?'1本 '+b+'目もり':k===1?'1目もり '+unit+'m':'1本 '+y+'m',23,sea))
}
function bothpartsStory([a,b],alt){
 const x=(10+b)/10,u=b/10,z=a*b/10,eq=a+' × '+x,ans=eq+' ＝ '+a*(10+b)/10
 return reel46(alt?[eq+'。右の 数を 分けます。',x+'は 1と '+u+'です。',
  '左の '+a+'を、両方に かけます。',a+' × 1 は '+a+'。'+a+' × '+u+' は '+z+'です。',a+'と '+z+'を たして '+a*(10+b)/10+'です。']:
  ['横 '+x+'、たて '+a+'の 長方形です。','横を 1と '+u+'に 分けます。','どちらも たては '+a+'の ままです。',
  '面積は '+a+'と '+z+'です。','2つを たすと '+a*(10+b)/10+'。分ける 前と 同じです。'],k=>{
   const height=a*43,left=137,cut=left+43,top=165-height,mid=top+height/2
   const c=alt?word(200,29,eq,24)+
    (k?line(234,38,99,74,sea)+line(234,38,301,74,orange45)+
     many(2,i=>box(16+i*201,76,166,50,i?gold45:aqua45,ink)+word(99+i*201,110,(k>=2?a+' × ':'')+(i?u:1),24))+
     word(200,109,'＋'):'')+
    (k>=3?word(99,163,a,24,sea)+word(301,163,z,24,orange45)+word(200,163,'＋'):''):
    word(200,24,k?'横　1 ＋ '+u:'横　'+x,22)+
    box(left,top,43,height,aqua45,ink,0)+
    at('right46',cut+(k>=2?65:0),top,box(0,0,4.3*b,height,k?gold45:aqua45,ink,0))+
    (k===0?line(cut,top+2,cut,164,aqua45,4):'')+word(left-24,mid+6,a,22)+
    (k>=2?word(cut+101,mid+6,a,22):'')+
    (k>=3?word(55,mid+6,'面積 '+a,19,sea)+word(342,mid+6,'面積 '+z,19,orange45):'')+
    (k?word(151,184,'1',18)+word(cut+(k>=2?65:0)+2.15*b+6,184,u,18):'')
   return c+word(200,214,k===4?ans:k>=2?a+' × 1 ＋ '+a+' × '+u:eq,22,sea)
 })
}
