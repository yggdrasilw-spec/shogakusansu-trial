// Tool artwork extracted from sonohoka 4742e7398 writeWithPencil. See quotient-source.cjs.
const penArt='<g transform="rotate(34)"><path d="M0 0L-6 -15V-58Q-6 -62 -2 -62H2Q6 -62 6 -58V-15Z" fill="#ffcc4b" stroke="#493921" stroke-width="1.4"/><path d="M-5 -15L0 0L5 -15Z" fill="#ffe2b4"/><path d="M-2 -6L0 0L2 -6Z" fill="#1e293b"/><path d="M3 -16V-51" stroke="#dc8123" stroke-width="3"/><path d="M-5 -52H5" stroke="#577283" stroke-width="6"/><path d="M-5 -58H5" stroke="#ee8075" stroke-width="5"/></g>'
const eraserArt='<path d="M-15 1V-7L-10-16H16L20-10V-2L15 4H-11Z" fill="#fdf9f0" stroke="#475569" stroke-width="1.3" stroke-linejoin="round"/><path d="M-11 3V-6L-6-14H9L5-6V3Z" fill="#43898c"/><path d="M-8-4H3" stroke="#e0f2ee" stroke-width="1.5" stroke-linecap="round"/><path d="M-13 1H15" stroke="#ae9d8c" stroke-width="1" opacity=".55"/>'

// Only animate forward. Static, reduced motion, restore and rewind always
// render the final state, never the provisional marks of a previous frame.
function animateQuotientTool(film,animations,tool){
 const svg=film.querySelector('#filmBoard')
 const animate=(el,frames,duration)=>animations.push(el.animate(frames,{duration,easing:'ease-in-out'}))
 const layer=document.createElementNS('http://www.w3.org/2000/svg','g')
 layer.setAttribute('aria-hidden','true')
 layer.style.opacity=0
 svg.append(layer)
 if(tool.erase){
  // Only the trial digit and its product are wiped, never the given numbers.
  layer.innerHTML=tool.erase+'<g>'+eraserArt+'</g>'
  const [digit,product,rubber]=layer.children
  animate(layer,[{opacity:1},{opacity:1,offset:.93},{opacity:0}],1250)
  animate(digit,[{opacity:1},{opacity:1,offset:.16},{opacity:0,offset:.35},{opacity:0}],1250)
  animate(product,[{opacity:1},{opacity:1,offset:.52},{opacity:0,offset:.86},{opacity:0}],1250)
  animate(rubber,[[354,32],[376,32],[354,32],[303,117],[376,117],[303,117],[376,117]].map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)'})),1250)
 }else{
  const {x,y}=tool
  layer.innerHTML='<g transform="translate('+x+' '+y+') scale(.52) rotate(38)">'+penArt+'</g>'
  animate(layer,[[0,-16,0],[0,-16,1],[6,-9,1],[-2,-3,1],[7,0,0]].map(([x,y,opacity])=>({transform:'translate('+x+'px,'+y+'px)',opacity})),760)
  const mark=svg.querySelector('[data-new]')
  if(mark)animate(mark,[{opacity:0},{opacity:1}],580)
 }
}
function qFrame(caption,art,tool){
 const digits='ゼロ いち に さん よん ご ろく なな ハチ きゅう'.split(' ')
 function num(n){
  if(n<10)return digits[n]
  const h=Math.floor(n/100),t=Math.floor(n/10)%10
  return (h?['','ひゃく','にひゃく','さんびゃく','よんひゃく','ごひゃく','ろっぴゃく','ななひゃく','はっぴゃく'][h]:'')+
   (t?(t===1?'':digits[t])+'じゅう':'')+(n%10?digits[n%10]:'')
 }
 const voice=caption.replace(/位に /g,'位に、').replace(/1人に /g,'1人に、').replace(/百の位/g,'ひゃくのくらい').replace(/十の位/g,'じゅうのくらい').replace(/一の位/g,'いちのくらい')
  .replace(/十の束/g,'じゅうのたば').replace(/1本/g,'いっぽん').replace(/1人/g,'ひとり').replace(/3人/g,'さんにん')
  .replace(/1組/g,'ひとくみ').replace(/2組/g,'ふたくみ').replace(/3組/g,'さんくみ').replace(/4組/g,'よんくみ')
  .replace(/1つ/g,'ひとつ').replace(/3つ/g,'みっつ').replace(/1こ/g,'いっこ').replace(/6こ/g,'ろっこ').replace(/8こ/g,'はっこ')
  .replace(/1束/g,'ひとたば').replace(/2束/g,'ふたたば').replace(/3束/g,'さんたば').replace(/束/g,'たば')
  .replace(/3ふくろ/g,'さんぶくろ').replace(/商は/g,'しょうわ、').replace(/商/g,'しょう').replace(/(\d+)は/g,'$1わ、').replace(/\d+/g,n=>num(+n))
  .replace(/＋/g,'たす').replace(/−/g,'ひく').replace(/×/g,'かける').replace(/÷/g,'わる').replace(/＝/g,'わ、')
 return {...frame(caption,art,voice),tool}
}
const qMark=(x,y,n,c=sea)=>'<g data-new="">'+word(x,y,n,31,c)+'</g>'
const qRule=(x,y,end)=>line(x,y,end,y)+'<path d="M'+x+' '+y+' q12 18 0 36" stroke="'+ink+'" fill="none" stroke-width="3"/>'
function midzeroStory([n,d],cards){
 const u=n%100,t=Math.floor(u/10),a=u%10,q=u/d
 const out=[]
 function show(k,text,detail){
  const share=k>=1,zero=k>=3,drop=k>=4,split=k>=5
  let paper=word(219,70,d,30)+qRule(238,41,389)+word(266,70,6,30)+word(318,70,t,30)+word(370,70,a,30)
  if(share)paper+=word(266,32,2,31,sea)+word(266,99,6,26)+line(247,106,284,106)
  if(k===2||k===3)paper+=box(298,4,40,34,'#fff5cd',callout,4)
  if(k===1)paper+=word(266,135,0,26)
  if(k===2||k===3||t&&drop)paper+=at('bringTens',318,135,word(0,0,t,27,navy))
  else if(!drop)paper+=at('bringTens',318,70,'')
  if(zero)paper+=qMark(318,32,0,callout)
  if(drop)paper+=at('bringOnes',370,135,word(0,0,a,27,navy))
  else paper+=at('bringOnes',370,70,'')
  if(split)paper+=word(370,32,q,31,sea)
  if(k===6)paper+=(t?word(318,166,1,25):'')+word(370,166,a,25)+line(t?298:352,172,388,172)+word(370,203,0,26)
  let pic=''
  if(cards){
   pic+=word(97,24,share?'1人分':'ぜんぶ',21)
   const labels=['百','十','一']
   pic+=many(3,i=>box(6+i*63,37,57,83,i===1?'#fff5cd':'#eff8ff',ink,5)+word(34+i*63,64,labels[i],22)+
    (!share||!i||i===1&&zero||split?word(34+i*63,106,share?[2,0,q][i]:[6,t,a][i],32,i===1?callout:sea):''))
   if(share)pic+=word(96,160,split?'200 ＋ '+q:drop?'のこり '+u:'200 ずつ',24)
  }else{
   if(share)pic+=many(3,j=>box(4,48+j*43,187,40,'#f3faf9',sea,6))
   pic+=many(6,i=>at('hundred'+i,(share?9:48)+i%2*49,54+Math.floor(i/2)*43,
    box(0,0,45,27,pencilMint,sea,4)+word(22,21,100,19)))
   if(t&&!drop)pic+=many(10,i=>at('one'+i,14+i*10,16,box(0,0,10,15,pencilGold,ink,0)))
   pic+=many(drop?u:a,i=>at('one'+(i+(t&&!drop?10:0)),split?114+i%q*20:15+(i+(share&&t&&!drop?10:0))*15,split?68+43*Math.floor(i/q):!share?160:24,ball(7,i<10&&t&&drop?sun:navy)))
  }
  out.push(qFrame(text,pic+paper+word(119,219,detail,22),k===3?{x:318,y:30}:null))
 }
 show(0,n+'を 3人に 分けるよ。',n+' ÷ 3')
 show(1,n===606?'600を 分けると 1人に 200。百の位に 2。':'百の位に 2を 書くよ。','600 ÷ 3 ＝ 200')
 show(2,t?'1本では 3人に 1本ずつ 渡せないね。':'十の位を おろすよ。十の束は ないね。',t?'1本 ＜ 3本':'十の束は 0本')
 show(3,t?'1本は あとで ほどくよ。十の位は 0。':'十の位には 0を 書くよ。','十の位は 0')
 show(4,t?'1本を ほどいて 2こを あわせると 12こ。':a+'を おろすよ。一の位だよ。',t?'10 ＋ 2 ＝ 12':'のこり '+a+'こ')
 show(5,'1人に '+q+'こずつ。一の位に '+q+'。',u+' ÷ 3 ＝ '+q)
 show(6,'あまりは 0。商は '+(n/d)+'。',n+' ÷ 3 ＝ '+n/d)
 return out
}

// Only the one-digit quotient cases authenticated by the source generator.
function trydigitStory([n,d],table){
 const out=[],q=Math.floor(n/d),r=n%d,top=Math.floor(n/10)
 const small=table&&n===72 // deliberately test one group too few, not the estimate from #52
 const trial=small?2:Math.min(9,Math.floor(top/Math.floor(d/10)))
 const wrong=trial!==q,oldDigit=qMark(363,38,trial,callout),oldProduct='<g>'+word(320,124,Math.floor(d*trial/10),30,callout)+word(363,124,d*trial%10,30,callout)+'</g>'
 function show(mode,text,formula){
  const final=mode==='end',correct=final||mode==='correct',erase=mode==='erase',mul=mode==='test',start=mode==='start'
  const count=correct?q:trial
  let paper=qRule(284,48,390)+word(229,81,2,30)+word(264,81,4,30)+word(320,81,top,30)+word(363,81,n%10,30)
  let tool
  if(start&&!small)paper+=pencilHalo(213,54,31,33)+pencilHalo(303,54,34,33)
  if(erase)tool={erase:oldDigit+oldProduct}
  else if(!start){
   if(correct){
    paper+=qMark(363,38,q)+word(320,124,Math.floor(d*q/10),30)+word(363,124,d*q%10,30)+line(298,134,387,134)
    if(final)paper+=word(363-(r>9?21:0),169,r,29,sea)
   }else paper+=oldDigit+(mul?oldProduct:word(264,34,'かり',20,callout))
   if(mode==='guess'||mode==='correct')tool={x:363,y:36}
  }
  let pic=''
  if(table){
   pic+=word(104,27,'24 の だん',22)
   for(let j=1;j<=4;j++){
    const active=j===count&&!start
    if(active)pic+=box(8,38+(j-1)*37,190,34,mode==='guess'?'#fff6cb':j!==q?'#ffebdc':'#dff7ee',j*d>n?callout:sea,5)
    pic+=word(104,64+(j-1)*37,'24 × '+j+' ＝ '+d*j,22)
   }
  }else{
   const width=1.95
   pic+=word(102,32,'ぜんぶ '+n,23)+box(9,47,n*width,33,'#d5ebff',navy,2)
   if(!start){
    pic+=many(count,i=>at('pack'+i,9+i*d*width,95,box(0,0,d*width,34,(i+1)*d>n?'#ffdfbd':pencilMint,ink,2)+word(23,25,d,22)))
    if(final&&r)pic+=box(9+q*d*width,95,r*width,34,pencilGold,ink,2)+word(9+(q*d+r/2)*width,160,r,21)
   }
   pic+=line(9+n*width,40,9+n*width,94,callout,3,'stroke-dasharray="5 4"')+(start?'':line(9+n*width,130,9+n*width,141,callout,3))
   if(mul||erase)pic+=word(102,171,d*count+(wrong?' ＞ ':' ＝ ')+n,26,wrong?callout:sea)
  }
  out.push(qFrame(text,pic+paper+word(200,214,formula,26),tool))
 }
 if(small){
  show('start','72を 24ずつ。2組で 見てみよう。','72 ÷ 24')
  show('guess','ためしに 2を たてるよ。','24 × 2 ＝ 48')
  show('test','のこりは 24。もう 1組 作れるよ。','72 − 48 ＝ 24')
  show('erase','2と 48を 消すよ。','2 → 3')
  show('correct','1つ 大きくして 3。ぴったりだね。','24 × 3 ＝ 72')
 }else{
 show('start',n+'を 24ずつ。十の位で 見当を つけるよ。',n+' ÷ 24')
 show('guess',top+' ÷ 2で、かりの 商は '+trial+'。',top+' ÷ 2 ＝ '+trial+(top%2?' あまり 1':''))
 show('test','24 × '+trial+'は '+trial*d+'。'+(wrong?n+'より 大きいね。':'ぴったりだね。'),'24 × '+trial+' ＝ '+trial*d)
 if(wrong){
  show('erase','かりの 商と、かけた 数を 消すよ。',trial+' → '+q)
  show('correct','1つ 小さくして '+q+'。24 × '+q+'は '+q*d+'。','24 × '+q+' ＝ '+q*d)
 }
 }
 show('end',r?'のこりは '+r+'。24より 小さいね。':'ひくと 0。商は 3だよ。',n+' ÷ 24 ＝ '+q+(r?' あまり '+r:''))
 return out
}
function putbackStory([n,d],jumps){
 const q=Math.floor(n/d),r=n%d,out=[]
 function show(k,text){
  const groups=Math.min(3,k),join=k>=4,done=k===5
  let pic=word(200,31,n+' ÷ 4 ＝ 3'+(r?' あまり '+r:''),27)
  if(jumps){
   pic+=line(20,124,380,124)+many(16,i=>line(20+24*i,117,20+24*i,132))
   pic+=many(4,i=>word(20+96*i,161,4*i,21))
   if(r)pic+=word(20+n*24,58,n,22,callout)
   const hop=(x,w,c)=>'<path d="M'+x+' 117 q'+w/2+' -87 '+w+' 0 l-10 -8" fill="none" stroke="'+c+'" stroke-width="4" pathLength="1" data-trace="hop'+x+'"/>'
   pic+=many(groups,i=>hop(20+96*i,96,sea)+word(68+96*i,65,'＋4',21))
   if(join&&r)pic+=hop(308,r*24,callout)
  }else{
   pic+=many(3,j=>box(10+101*j,54,92,101,j<groups?'#e1f6ef':'white',sea,15)+word(56+j*101,84,'4こ',22))
   if(r)pic+=word(351,74,'あまり',20,callout)
   pic+=many(n,i=>{
    const loose=i>=12,g=Math.floor(i/4),move=loose&&join
    const x=loose?330+20*(i-12):23+101*g+22*(i%4)
    return at('bead'+i,x,loose&&!move?96:i<groups*4||move?133:108,ball(9,loose?sun:sea))
   })
   if(k===3.5)pic+=pencilHalo(315,83,74,35)
   if(join)pic+=line(14,171,r?320+20*r:300,171,navy,3)
  }
  let sum=k===3.5?r+' ＜ 4':k===0?'4こずつ 3ふくろ':k<4?'4 × '+k+' ＝ '+4*k:'12 ＋ '+r+' ＝ '+n
  if(done)sum='4 × 3 ＋ '+r+' ＝ '+n
  out.push(qFrame(text,pic+word(200,213,sum,26)))
 }
 show(0,'4こずつ 3ふくろ。'+(r?'あまりは '+r+'こ。':'あまりは ないよ。'))
 if(n===13){
  show(1,'はじめに 4こ。')
  show(2,'もう 4こで 8こ。')
 }
 show(3,'4 × 3で 12こ。')
 if(r)show(3.5,'のこりは '+r+'こ。4こより 少ないね。')
 show(4,r?'あまりの '+r+'こも 足すよ。':'あまりは 0。12の ままだね。')
 show(5,'はじめの '+n+'こに もどったね。')
 return out
}
function restunitStory([n,d],tape){
 const unit=d/3,m=n/unit,r=m%3,out=[]
 function show(k,text,eq){
  const grouped=k>=2,left=k>=3,converted=k>=4
  let pic=word(200,30,n+' ÷ '+d,27)
  if(tape){
   pic+=many(m,i=>box(20+i*45,73,45,48,i<6||!left?'#d8f4ee':pencilGold,ink,0))
   pic+=word(42,62,unit,20)+line(21,67,64,67)
   if(grouped)pic+=many(2,i=>line(24+i*135,132,150+i*135,132,sea,5,'pathLength="1" data-trace="chunk'+i+'"')+word(87+i*135,162,d,24))
   if(left)pic+=line(291,132,19+m*45,132,callout,5)+word(20+(6+r/2)*45,162,converted?r*unit:r+'束',22,callout)
  }else{
   if(grouped)pic+=many(2,i=>box(6+142*i,56,136,101,'#e8f7f3',sea,7)+word(74+i*142,146,'3束',22))
   pic+=many(m,i=>at('unit'+i,grouped?10+Math.floor(i/3)*142+i%3*43:21+i*45,grouped?70:81,
    box(0,0,41,44,left&&i>=6?pencilGold:'white',ink,4)+word(20,29,unit,unit===100?17:21)))
   if(left)pic+=word(296+21*r,146,converted?r*unit:r+'束',22,callout)
  }
  if(k===1)pic+=pencilHalo(17,67,140,62)
  out.push(qFrame(text,pic+word(200,210,eq,25)))
 }
 show(0,'1束は '+unit+'。ぜんぶで '+m+'束あるよ。',unit+' × '+m+' ＝ '+n)
 show(1,d+'は 3束。3束ずつに 分けるよ。',unit+' × 3 ＝ '+d)
 show(2,'3束ずつで 2組。',m+' ÷ 3 ＝ 2 あまり '+r)
 show(3,'あまったのは '+r+'束。1束は '+unit+'だったね。','あまり '+r+'束')
 show(4,r+'束を もとの 数に もどすと '+r*unit+'。',unit+' × '+r+' ＝ '+r*unit)
 show(5,'商は 2の まま。あまりは '+r*unit+'。',n+' ÷ '+d+' ＝ 2 あまり '+r*unit)
 return out
}
