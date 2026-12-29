// Each card belongs to one group. The loose counters in example 2 are never copied.
const say55=(text,art)=>({...frame(text,art,text
 .replaceAll('1ふくろ','ヒトフクロ').replaceAll('2ふくろ','フタフクロ').replaceAll('3ふくろ','サンフクロ').replaceAll('4ふくろ','ヨンフクロ').replaceAll('左の わく','ヒダリノワク').replaceAll('右の わく','ミギノワク')
 .replaceAll('cm²','ヘイホウセンチメートル').replaceAll('cm','センチメートル')
 .replaceAll('21こ','ニジュウイッコ').replaceAll('16こ','ジュウロッコ').replaceAll('8まい','ハチマイ').replaceAll('左は','ヒダリワ').replaceAll('右は','ミギワ').replaceAll('1行','いちぎょう').replaceAll('行','ぎょう').replaceAll('列','れつ').replaceAll('辺','へん')
 .replaceAll('1箱','ヒトハコ').replaceAll('2箱','フタハコ').replaceAll('3箱','サンハコ').replaceAll('1こ','いっこ')
 .replaceAll('6こ','ろっこ').replaceAll('8こ','はっこ').replaceAll('10こ','じゅっこ')
 .replaceAll('1マスは','ヒトマスワ').replaceAll('1マス','ひとマス').replaceAll('○','まる').replaceAll('△','さんかく').replaceAll('印','しるし')
 .replaceAll('には','ニワ').replaceAll('さんかくは','サンカクワ').replaceAll('へんは','ヘンワ').replaceAll('×','かける').replaceAll('＋','たす').replaceAll('−','ひく').replaceAll('＝','わ')
 .replace(/\d+/g,n=>number51(+n))),reveal48:true})
const plate55=(x,y,w,t,on=false)=>box(x-w/2,y-20,w,40,on?gold45:shade47,ink,4)+word(x,y+8,t,22)
function firstgroupStory([a,b,n,type],alt){
 const loose=type===1,minus=type===2,op=minus?'−':'＋'
 const each=loose?b:minus?a-b:a+b,answer=each*n+(loose?a:0)
 const full=loose?a+' ＋ '+b+' × '+n:'（'+a+op+b+'）× '+n
 const group=loose?b+' × '+n:a+' '+op+' '+b
 const reduced=loose?a+' ＋ '+b*n:each+' × '+n
 const lines=[
  loose?'今度は '+a+'こが 箱の 外です。':minus?'1箱に '+a+'こ。ここから '+b+'こ 取ります。':'1箱に '+a+'こと '+b+'こを 入れます。',
  loose?'箱の 中は '+b+'こ。箱だけを '+n+'箱 並べます。':minus?'かっこの 中で、取った 分を 引きます。':'かっこの 中が 1箱分です。',
  loose?'かけ算が 先です。'+group+'で '+b*n+'こ。':group+'で、1箱 '+each+'こです。',
  loose?'外の '+a+'こは 1回だけ 足します。':'同じ 箱が '+n+'箱。'+each+' × '+n+'です。',
  '全部で '+answer+'こです。']
 return lines.map((s,k)=>{
  let art=''
  if(alt){
   art=word(200,31,full,26)
   if(k>=1)art+=plate55(200,82,176,group+(k>=2?' ＝ '+(loose?b*n:each):''),true)
   if(k>=2)art+=word(200,127,'↓',24,sea)+plate55(200,161,170,reduced)
  }else{
   const shown=k>=(loose?1:3)?n:1
   if(loose)art+=word(60,48,'外',20)+many(a,i=>dot22(45+28*i,106,11,navy))
   art+=many(shown,i=>{
    const x=loose?160+132*i:200+119*(i-(shown-1)/2)
    const items=loose?b:minus?a:a+b
    const pack=box(-54,-47,108,94,k===1?gold45:'white',ink,6)+many(items,j=>{
     const px=-31+31*(j%3),py=-17+34*Math.floor(j/3)
     if(minus&&j>=each&&k>=2)return ''
     return dot22(px,py,11,loose||!minus&&j>=a?orange45:navy)+(minus&&j>=each&&k===1?line(px-12,py+12,px+12,py-12,orange45,4):'')
    })+(k>=2?word(0,76,each+'こ',20):'')
    return at('box55-'+i,x,95,i?step48(k===(loose?1:3)?i*2:0,pack):pack)
   })
   art+=word(loose?(shown===1?160:224):200,33,loose?'箱の 中':shown===1?'1箱分':n+'箱',20)
  }
  return say55(s,art+result51(k===4?reduced+' ＝ '+answer+'こ':alt?['もとの 式','先に 計算','一つの 数に','残りを 計算'][k]:k>=3?reduced:full))
 })
}
function cutcolumnsStory([r,l,t],alt){
 const w=l+t,total=r*w,split=r+'×'+l+' ＋ '+r+'×'+t
 const lines=['たてに '+r+'こ。横に '+w+'列です。','左から '+l+'列で 分けます。',
  '左は '+r+' × '+l+'で '+r*l+'こ。','右も たては '+r+'こ。'+r+' × '+t+'で '+r*t+'こ。',
  '合わせて '+total+'こ。分けても 同じです。']
 return lines.map((s,k)=>{
  const gap=alt||!k?0:32,dx=32,x=(400-w*dx-gap)/2,y=43
  let art=word(200,24,k?l+'列 と '+t+'列':w+'列',20)
  art+=word(x-32,y+r*12.5+7,r+'こ',19)
  if(k>=1)art+=word(400-x+32,y+r*12.5+7,r+'こ',19)
  art+=many(w,i=>at('col55-'+i,x+dx*i+(i>=l?gap:0),y,many(r,j=>
   (alt?box(1,j*25,30,24,k===2&&i<l||k===3&&i>=l?gold45:'white',ink,1):'')+
   dot22(16,12+j*25,alt?6:10,k&&i<l?orange45:navy))))
  if(k>0)art+=line(x+dx*l+gap/2,y-9,x+dx*l+gap/2,y+r*25+5,sea,4,trace23('split55'))
  if(k>=2)art+=word(x+dx*l/2,174,alt?r+'×'+l:r*l+'こ',22)
  if(k>=3)art+=word(400-x-dx*t/2,174,alt?r+'×'+t:r*t+'こ',22)
  const end=alt?split+' ＝ '+r+'×'+w:r*l+' ＋ '+r*t+' ＝ '+total+'こ'
  return say55(s,art+result51([r+' × '+w,r+' × （'+l+' ＋ '+t+'）',r+' × '+l+' ＝ '+r*l,split,end][k]))
 })
}
function signbagsStory([a,b,n],alt){
 const vals=[...Array(n).fill(a),b],total=a*n+b
 const lines=['○の ふくろには '+a+'まい、△には '+b+'まい 入ります。','○の ふくろが '+n+'こ。△は 1こです。',
  'ふくろの 順に、印を 足し算で つなぎます。','同じ 印には、同じ 数を 入れます。',
  'タイルは 全部で '+total+'まいです。']
 return lines.map((s,k)=>{
  const x=i=>200+92*(i-n/2),sym=i=>i<n?'○':'△'
  let art=word(200,24,'○ は '+a+'まい　　△ は '+b+'まい',21)
  vals.forEach((v,i)=>{
   if(!k&&i>0&&i<n)return
   const X=!k?i?264:136:x(i)
   const col=i<n?shade47:gold45
   const bag=alt?plate55(0,-19,67,sym(i),i===n)+step48(k===1?i*2:0,plate55(0,24,67,v,i===n)):
    box(-38,-32,76,69,col,ink,10)+word(0,-6,sym(i),24)+many(v,j=>box((j-(v-1)/2)*21-9,5,18,18,'white',ink,1))
   art+=at('bag55-'+i,X,80,bag)
   if(k>=2){
    art+=step48(k===2?i*2:0,word(x(i),165,k>=3?v:sym(i),25))
    if(i)art+=word(x(i)-46,165,'＋',20)
    if(k>=3)art+=line(x(i),127,x(i),140,sea,3,trace23('put55-'+i))
   }
  })
  return say55(s,art+result51(['印と 中身',n+1+'この ふくろ','1こずつ 式に','印を 数に',vals.join('＋')+' ＝ '+total+'まい'][k]))
 })
}
function unitbagStory([each,n],alt){
 const lines=['同じ 数ずつ ビーズを 入れます。','1ふくろに '+each+'こ。左の わくに 入れます。',
  'ふくろは '+n+'ふくろ。右の わくに 入れます。',each+'こずつ '+n+'ふくろ。'+each+' × '+n+'です。',
  'ビーズは 全部で '+each*n+'こです。']
 return lines.map((s,k)=>{
  let art=word(200,23,alt?'ひと区切りが 1ふくろ':'ビーズの ふくろ',20)
  if(alt){
   const unit=30,x=200-each*n*unit/2
   art+=many(n,i=>step48(k===2?i*2:0,box(x+i*each*unit,52,each*unit,40,i===0&&k===1?gold45:shade47,ink,1)+
    many(each,j=>dot22(x+(i*each+j+.5)*unit,72,9,navy))+
    (k>=2?word(x+(i+.5)*each*unit,45,i+1,19):'')))
  }else{
   art+=many(n,i=>{
    const x=200+(i-(n-1)/2)*88
    return step48(k===2?i*2:0,at('bagunit55-'+i,x,79,
     box(-37,-26,74,52,k===1&&i===0?gold45:shade47,ink,6)+
     many(each,j=>dot22((j%2-.5)*27,each===2?0:Math.floor(j/2)*23-11,9,navy))+
     (k>=2?word(0,-34,i+1,19):'')))
   })
  }
  art+=word(117,133,'1ふくろに',20)+word(283,133,'ふくろの 数',20)
  art+=plate55(117,165,104,k>=1?each+'こ':'□',k===1)+word(200,172,'×',23)+plate55(283,165,104,k>=2?n+'ふくろ':'□',k===2)
  return say55(s,art+result51(k===4?each+' × '+n+' ＝ '+each*n+'こ':k===3?each+' × '+n:k===2?'右は 何ふくろか':k===1?'左は 1ふくろ分':'中の 数と ふくろの 数'))
 })
}
function allrowsStory([w,a,b],alt){
 const lines=['横に '+w+'マス。まず '+a+'行です。','右も、1行には '+w+'マスです。','右だけ '+b+'行に ふやします。',
  '右は '+w+' × '+b+'で '+w*b+'マスです。','どの 行も 同じ 数。1行分に 行の 数を かけます。']
 return lines.map((s,k)=>{
  let art=word(200,24,'1マスは 1 cm²',20)
  for(const i of [0,1]){
   if(i&&!k)continue
   const n=i&&k>=2?b:a,x=i?292:108
   if(alt){
    art+=many(k<3?2:3,j=>plate55(x,55+j*48,161,['横 '+w+'マス',n+'行',w+'×'+n+'＝'+w*n][j],k===1&&j===0||k===2&&j===1||k>=3&&j===2))
   }else{
    const d=23,ox=x-w*d/2
    art+=many(n,j=>step48(i&&k===2&&j>=a?3*(j-a):0,at('row55-'+i+'-'+j,ox,40+d*j,many(w,m=>box(m*d,0,d,d,j===0?gold45:shade47,ink,0)))))
    art+=word(x,164,k>=3?w+'×'+n+'＝'+w*n:w+'マスが '+n+'行',21)
   }
  }
  return say55(s,art+result51(k===4?'1行の マスの 数 × 行の 数':k>=2?'横は 同じ　行が ふえる':w+' × '+a+' ＝ '+w*a+' cm²'))
 })
}
