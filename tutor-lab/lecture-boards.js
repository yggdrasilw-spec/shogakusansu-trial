// Pictures carry stable identities. Playback moves the existing mathematical
// objects between the explicit states, including when replaying a step.
const ink='#12394b',sea='#08796b',sun='#ffb54e',navy='#205493'
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const at=(k,x,y,art)=>`<g data-piece="${k}" transform="translate(${x} ${y})">${art}</g>`
const line=(x,y,u,v,c=ink,w=3,style='')=>`<path d="M${x} ${y} L${u} ${v}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${style}/>`
const box=(x,y,w,h,fill='none',c=ink,r=8,style='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${c}" stroke-width="2" rx="${r}" ${style}/>`
const word=(x,y,t,size=23,c=ink)=>`<text text-anchor="middle" x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="700">${t}</text>`
const ball=(r=14,c=sea)=>`<circle r="${r}" stroke="${c===sea?'#054d49':'#995114'}" fill="${c}" stroke-width="2"/>`
const point=(x,y)=>at('finger',x,y,'<path d="M-9 -13 L0 0 L9 -13 M0 -13 V-26" stroke="#aa460e" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')
const halo=(x,y,w,h)=>box(x,y,w,h,'#fff3cf','#bb6416',12)
const frame=(caption,art,spoken=caption)=>({caption,art,spoken})
function fruit(i,kind,scale=1){
 const pear=kind==='pear'
 return `<g transform="scale(${scale})"><path d="M-1 -11 Q-2 -21 5 -23" stroke="#664534" stroke-width="4" fill="none"/><path d="M0 -17 Q-10 -28 -17 -21 Q-10 -13 0 -17" fill="#317143"/><path d="${pear?'M0 -15 C-11 -16 -8 -7 -15 1 C-24 25 24 25 15 1 C9 -6 11 -16 0 -15':'M0 -13 C-25 -25 -25 10 -10 17 Q-5 20 0 17 Q5 20 10 17 C25 10 25 -25 0 -13'}" fill="${pear?'#f2b93e':'#de5144'}" stroke="${pear?'#a46413':'#a5342c'}" stroke-width="2"/><path d="M-10 1 Q-10 -5 -6 -6" stroke="#ffe8cb" stroke-width="4" fill="none" stroke-linecap="round"/></g>`
}
function firstPictures(id,n,variant){
 const out=[],matching=id==='match'
 const positions=getLocalDots(n,variant&&!matching?'diagonal':'horizontal',26)
 const name=variant&&!matching?'くだもの':'りんご'
 if(!n)return [frame('おさらに りんごが 1こ。',box(74,38,252,126,'#e7f5f1',sea,62)+at('apple',200,100,fruit(0))),
  frame('1こを おさらから 出すよ。',box(74,38,252,126,'#e7f5f1',sea,62)+at('apple',365,187,fruit(0))),
  frame('おさらに ひとつも ない。これを 0こ と いうよ。',box(74,38,252,126,'#e7f5f1',sea,62)+word(200,112,'0こ',40)+at('apple',365,187,fruit(0)),'おさらに ひとつも ない。これを れいこ と いうよ。')]
 for(let step=0;step<=n+1;step++){
  const done=step>n
  let art=done?halo(50,42,300,128):''
  positions.forEach(([dx,dy],i)=>{
   const x=200+dx,y=84+(done?0:dy*.56)
   const active=i===step-1,marked=i<step
   if(matching){
    art+=line(x,111,x,138,marked?sea:'#bbccca',3,'stroke-dasharray="4 5"')
    art+=at('mark'+i,x,marked?149:201,ball(12))
   }
   art+=at('fruit'+i,x,y,fruit(i,!matching&&variant&&i===1?'pear':'apple',variant?[.77,1.15,.88,1.05][i]:1))
   if(active)art+=point(x,y-29)
   if(!matching&&marked)art+=at('num'+i,x,y+48,word(0,0,i+1,25,active?'#a54710':navy))
  })
  if(done)art+=word(200,211,matching?'ひとつに ひとつ':name+'　'+n+'こ',26)
  const line1=matching?(variant?'小さくても 大きくても、しるしは ひとつずつ。':'下の まるを、りんごに ひとつずつ つけるよ。'):
    (variant?'りんごも なしも くだもの。下の 左から かぞえるよ。':'左から ひとつずつ ゆびを さすよ。')
  const line2=matching?(step===1?'左から。ここに ひとつ。':step===n?'さいごの りんごにも ひとつ。':'つぎにも ひとつ。'):
   ['','いち。','に。','さん。','よん。'][step]
  const end=matching?'どの りんごにも しるしが ひとつ。あまりも ないね。':'さいごに 言った「'+n+'」が、ぜんぶの かずだよ。'
  out.push(frame(!step?line1:done?end:line2,art))
 }
 return out
}
function comparison([a,b],tower){
 const {need,d}=pairCounts({a:['りんご',a],b:['なし',b]})
 const out=[],name=d>0?'りんご':'なし'
 for(let k=0;k<=need+2;k++){
  const end=k===need+2,matched=Math.min(need,k-1)
  const gap=68,x0=96
  let art=tower?line(64,181,336,181):''
  for(let i=0;i<matched;i++){
   if(tower)art+=line(148,162-i*38,252,162-i*38,sea,3,'stroke-dasharray="6 6"')
   else art+=line(x0+i*gap,84,x0+i*gap,130,sea,5)
  }
  ;[a,b].forEach((n,j)=>{
   const last=end&&n>need
   if(tower)art+=word(j?272:128,210,j?'なし':'りんご',19)
   for(let i=0;i<n;i++){
    const x=tower?(j?272:128):!k?200+(i-(n-1)/2)*(n===3&&(!j||a!==b)?135:64):x0+i*gap
    const y=tower?162-38*i:j?154:62
    if(last&&i===need)art+=tower?halo(x-23,y-21,46,42):halo(x-28,y-29,56,53)
    art+=at('pair'+j+'-'+i,x,y,tower&&k?box(-18,-18,36,36,j?'#ffcc62':'#f4846e',ink,5):fruit(i,j?'pear':'apple',tower?.78:1))
   }
  })
  if(!tower&&matched>0&&!end)art+=point(x0+(matched-1)*gap,29)
  if(end)art+=word(200,tower?19:212,d?name+'が 1こ おおい':'おなじ かず',23)
  const text=!k?(tower?'下を そろえて つむよ。':'ならびの ながさは、すきまで かわるよ。'):
   k===1?(tower?'1こを 同じ 大きさの つみき 1こに かえたよ。':'左の はしと、すきまを そろえたよ。'):
   end?(d?name+'が 1こ あまった。だから '+name+'の ほうが おおいね。':'どちらも あまらない。おなじ かずだね。'):
   tower?matched+'だんめまで いっしょ。':matched+'くみ。ひとつずつ むすぶよ。'
  out.push(frame(text,art))
 }
 return out
}
function bundle(n){
 const {ones,tens}=readTens(n)
 const out=[]
 for(let k=0;k<=4;k++){
  const tied=k>=2,placed=k>=3
  const cue=(key,svg)=>'<g data-ten="'+key+'">'+svg+'</g>'
  const oneX=290-(ones-1)*9.5
  let art=k===1?cue('ten',halo(38,48,196,117)):''
  if(placed)art+=box(22,6,356,158,'#fff',ink)+
   cue('column',box(24,8,174,154,'#e4f2ff','#e4f2ff'))+
   line(200,6,200,164)+word(111,32,'十の くらい',19,navy)+word(290,32,'一の くらい',19)
  for(let i=0;i<n;i++){
   const loose=i>=10
   // Tie the ten in their final column. Adding the place-value chart must
   // not jiggle the bundle or shift the remaining sticks a second time.
   const x=loose?(tied?oneX:252)+19*(i-10):tied?57+12*i:51+i*19
   art+=at('stick'+i,x,tied?95:104,box(-5,-45,10,90,loose&&k?'#ffca6e':'#66c6b5',loose&&k?'#984505':'#166354',4))
  }
  if(tied)art+=at('cord',111,97,cue('tie',box(-63,-9,126,18,'#2864ae',navy,4)))
  if(k===1)art+=word(142,37,'10ぽん')
  if(k===2)art+=cue('one',word(111,195,'1たば',23,navy))+word(290,195,'ばら '+ones+'ほん',19)
  if(k===3){
   art+=cue('one',word(111,202,tens,32,navy))+word(290,202,ones,32)
   art+='<g data-ten="link" fill="none" stroke="'+navy+'" stroke-width="3" stroke-linecap="round"><path d="M111 171 V153 H52 V145"/><path d="M111 171 V153 H170 V145"/></g>'
   art+=cue('tag',word(111,103,'10ぽん',16,'#fff'))
  }
  if(k===4)art+=word(200,202,'<tspan data-ten="ten" fill="'+navy+'">10</tspan><tspan data-ten="loose" fill="#894000"> ＋ '+ones+'</tspan><tspan data-ten="total"> ＝ '+n+'</tspan>',29)
  out.push(frame(['ぼうを まとめて みよう。','左の 10ぽんに ちゅうもく。','10ぽんを ひもで まとめると、1たば。','十の くらいの 1 は、10ぽんの たばが ひとつ。','1たばは 10ぽん。ばらと あわせて '+n+'ほん。'][k],art))
 }
 return out
}

function tenPicture(a,b){
 const carry=b!=null, gap=splitTen(a)[1], rest=carry?b-gap:0
 const {frames}=build({topic:carry?'as-add-transfer':'a-complement',parameters:{a,b}},'lesson')
 const out=[]
 for(let k=0;k<5;k++){
  let art=''
  if(k===3)art+=halo(8,18,248,155)
  art+=many(10,i=>box(18+46*(i%5),30+54*Math.floor(i/5),44,44,i>=a&&k===1?'#ffecbf':'#f3faf9',i>=a&&k===1?'#a84e09':'#759991',6))
  art+=many(a,i=>at('base'+i,40+46*(i%5),52+54*Math.floor(i/5),ball(16)))
  if(k===1)art+=many(gap,i=>word(40+46*((i+a)%5),115,i+1,21,'#964212'))
  const arriving=frames[1].objects.filter(o=>o.id.startsWith('1-'))
  if(carry||k>=1)art+=many(carry?b:gap,i=>{
   const moved=k>=2&&i<gap
   const t=moved?arriving[i]:null
   const x=t?40+(t.x-46)*46/43:294+(i%2)*45
   const y=t?52+(t.y-90)*54/43:37+44*Math.floor(i/2)
   return at('gold'+i,x,y,ball(16,sun))
  })
  if(k>=2)art+=word(132,159,'10',23,sea)
  if(k===3&&carry)art+=word(319,177,'のこり '+rest,18)
  art+=word(200,210,k===4?(carry?a+' ＋ '+b+' ＝ 10 ＋ '+rest+' ＝ '+(a+b):a+' ＋ '+gap+' ＝ 10'):
    k===3&&carry?b+' を '+gap+' と '+rest+' に わけたよ':k===2||k===3?a+' ＋ '+gap+' ＝ 10':
    k===1?'あきは '+gap+'こ':carry?a+' ＋ '+b:'いま '+a+'こ',24)
  out.push(frame([
   carry?'左に '+a+'こ、右に '+b+'こ。左の わくを 見てね。':'上も 下も 5こずつ。いっぱいで 10こだよ。',
   'あいている ところを かぞえると、あと '+gap+'こ。',
   carry?'右から '+gap+'こだけ うつすと、左は 10こ。':'あきに 1こずつ 入れると、ぴったり 10こ。',
   carry?'うつしたのは '+gap+'こ。右には '+rest+'こ のこったね。':'あいていた ところと、足した かずは おなじだね。',
   carry?'うつしても ぜんぶの かずは かわらない。10と '+rest+'で '+(a+b)+'。':a+'と '+gap+'を あわせて 10だよ。'
  ][k],art))
 }
 return out
}
function jumps([a,b]){
 const {gap,rest,total}=parts([a,b]),x=n=>30+340*(n-a)/(b+1)
 return Array.from({length:4},(_,k)=>{
  let art=line(18,126,382,126)
  for(let n=a;n<=total+1;n++)art+=line(x(n),116,x(n),136)+word(x(n),164,n,20,n===10?navy:ink)
  const arc=(from,to,t,c)=>`<path d="M${x(from)} 103 Q${(x(from)+x(to))/2} 7 ${x(to)} 103" stroke="${c}" fill="none" stroke-width="4"/>`+word((x(from)+x(to))/2,42,'＋'+t,23,c)
  if(k>=1)art+=arc(a,10,gap,navy)
  if(k>=2)art+=arc(10,total,rest,'#a34b0b')
  art+=at('jump',x(k===0?a:k===1?10:total),105,ball(10))
  art+=word(200,208,k===3?a+' ＋ '+b+' ＝ '+total:k===0?a+' ＋ '+b:b+' ＝ '+gap+' ＋ '+rest,25)
  return frame([a+'から '+b+'つ すすむよ。出発の しるしは かぞえないよ。',gap+'つ すすんで、ちょうど 10。','あと '+rest+'つ すすむと '+total+'。','二つの うごきを あわせると、'+b+'つ すすんだね。'][k],art)
 })
}
function divide([d,q]){
 const out=[]
 for(const share of [true,false]){
  const f=build({topic:share?'b-share':'b-group',parameters:{d,q}},'lesson').frames
  const columns=share?d:q, width=372/columns
  f.forEach((state,k)=>{
   const end=!!state.answer
   let art=word(200,25,share?d+'人に おなじ かずずつ':d+'こずつ ひとくみ',22)
   state.groups.forEach((g,i)=>{
    const left=14+i*width
    if(end&&(!share||!i))art+=halo(left+2,87,width-4,87)
    art+=box(left+4,91,width-8,80,'none',sea,12)+word(left+width/2,115,share?(i+1)+'人め':(i+1)+'くみ',18)
   })
   state.objects.forEach((o,i)=>{
    const moved=o.group!==undefined
    const per=share?q:d
    const j=share?Math.floor(i/d):i%d
    const x=moved?14+(o.group+.5)*width+(j-(per-1)/2)*24:200+(i-(d*q-1)/2)*27
    art+=at('seed'+i,x,moved?144:54,ball(10))
   })
   if(end&&share)art+=point(14+width/2,83)
   art+=word(200,211,d*q+' ÷ '+d+(end?' ＝ '+q+(share?'　1人に '+q+'こ':'　'+q+'くみ'):''),22)
   const caption=!k?(share?d*q+'こを '+d+'人に わけるよ。人の わくを さきに おくよ。':'同じ '+d*q+'こ。今度は '+d+'こで ひとくみに するよ。'):
    end?(share?'見るのは 1人の わくの 中。1人分は '+q+'こ。':'数えるのは わくの かず。答えの '+q+'は、くみの かずだね。'):
    share?'みんなに 1こずつ。いま 1人に '+k+'こ。':d+'こを まとめたよ。いま '+k+'くみ。'
   out.push(frame(caption,art))
  })
 }
 return out
}
function fractions(row,grid){
 const {a,b,c,d,m}=model('fraction',row),up=a*m/b,low=c*m/d
 const out=[],piece=336/m
 const strip=(y,den,n,fill)=>box(32,y,336,46,'white',ink,0)+box(32,y,336*n/den,46,fill,ink,0)+many(den-1,i=>line(32+336*(i+1)/den,y,32+336*(i+1)/den,y+46,ink,2))
 for(let k=0;k<=4;k++){
  let art=''
  if(grid){
   const cols=m/b,w=168/cols,h=116/b
   for(const x of [18,214]){
    art+=box(x,44,168,116,'#fff',ink,0)
    if(x===18)art+=box(x,44,168,h,'#85d6c2',ink,0)
    if(k||x===18||m===d)art+=many(b-1,i=>line(x,44+(i+1)*h,x+168,44+(i+1)*h))
    if(k||x===214)art+=many(cols-1,i=>line(x+(i+1)*w,44,x+(i+1)*w,160))
   }
   for(let i=0;i<low;i++)art+=at('tile'+i,k>=3?18+i*w:214,k>=3?44+h:44+i*h,box(0,0,w,h,'#ffcb76',ink,0))
   art+=k>=3?word(200,31,'緑 '+up+'ます ＋ オレンジ '+low+'ます',20):word(102,31,k?'緑 '+up+'ます':b+'分の1',20)+word(298,31,k?'オレンジ '+low+'ます':d+'分の1',20)
   if(k>=2)art+=word(200,204,k===2?'1まい ＝ '+m+'ます':k===3?up+' ＋ '+low+' ＝ '+(up+low):m+'分の'+(up+low),25)
   out.push(frame(['同じ大きさの 紙が 2まい。左は '+b+'分の1、右は '+d+'分の1。','線を 足して、同じ 大きさの ますに そろえたよ。','紙 1まいが '+m+'ます。1ますが '+m+'分の1だよ。','オレンジの '+low+'ますを、左の 空いた所へ 動かしたよ。','緑が '+up+'ます、オレンジが '+low+'ます。合わせて '+m+'分の'+(up+low)+'。'][k],art))
  }else{
   const den=k>=1?m:b
   art+=word(200,25,k>=3?up+' / '+m+' ＋ '+low+' / '+m:k?a+' / '+b+' ＝ '+up+' / '+m:a+' / '+b,22)
   art+=strip(36,den,k?up:a,'#85d6c2')
   art+=word(200,112,k>=3?'':k>=2&&m!==d?c+' / '+d+' ＝ '+low+' / '+m:c+' / '+d,22)
   art+=strip(121,k>=2?m:d,0,'none')
   const pieces=k<2?1:low
   art+=many(pieces,i=>at('piece'+i,32+(k>=3?up+i:i)*piece,k>=3?36:121,box(0,0,k<2?336/d:piece,46,'#ffcb76',ink,0)))
   if(k>=3)art+=word(200,209,k===3?m+'分の1 が '+(up+low)+'こ':a+'/'+b+' ＋ '+c+'/'+d+' ＝ '+(up+low)+'/'+m,24)
   out.push(frame(['帯1本が 1。上と下で ひと切れの 幅が ちがうね。','上の帯に 線を足したよ。緑の 長さは そのまま。',d===m?'下は もう同じ幅。これで いっしょに 数えられるね。':'下の帯にも 線を足すと、ひと切れの 幅が そろうよ。','同じ幅の ひと切れずつを、となりに ならべたよ。',m+'分の1が '+up+'こと '+low+'こ。合わせて '+m+'分の'+(up+low)+'。'][k],art))
  }
 }
 return out
}

const variants={
 ofset:{"name":"数直線で みる","heading":"数直線","base":"parts","reason":"分子と分母の逆転→1倍の組数と取り出す組数を別々に動かす"},
 crossgrid:{"name":"帯で みる","heading":"帯","base":"ofset","reason":"分母を残す→細かくなった1ますと全体の数を見比べる"},
 howmany:{"name":"数直線で みる","heading":"数直線","base":"division","reason":"端を元の1mで読む→一組の幅に対してどれだけ残ったかを見る"},
 repeatfrac:{"name":"数直線で みる","heading":"数直線","base":"parts","reason":"分母まで倍にする→同じ幅のひと切れが何個になったかを見る"},
 sharefrac:{"name":"ひと切れずつ わける","heading":"ひと切れずつ","base":"faircut","reason":"1全体を人数で割る→色がついた長さの端を先に示す"},
 blendfrac:{"name":"方眼で みる","heading":"方眼","base":"decimalmark","reason":"小数点を消すだけ→0.1が何個かを10分のいくつと結ぶ"},
 splitprod:{"name":"コップを まとめる","heading":"コップ","base":"repeatfrac","reason":"片方だけにかける→切っても両方の高さが同じことを示す"},
 sidestick:{"name":"3本を ならべる","heading":"3本の 棒","base":"centimetre","reason":"下の辺以外を比べ忘れる→3本を順に取り出す"},
 fanopen:{"name":"棒を 開く","heading":"棒を 開く","base":"align","reason":"長い辺の角が大きく見える→同じ長さで開きを再現"},
 zeroray:{"name":"直角から みる","heading":"直角から","base":"fanopen","reason":"反対側の数を読む→出発する0と直角との大小を確認"},
 slideguide:{"name":"はばを くらべる","heading":"同じ はば","base":"fanopen","reason":"平行を横線に限定→傾けた2本の間を直角に測り同じ幅か比べる"},
 sidepairs:{"name":"辺を ならべる","heading":"辺の 向き","base":"slideguide","reason":"一組見て終了→別の二辺も向きを保って比べる"},
 tilehalf:{"name":"高さで 切る","heading":"長方形","base":"rectangle","reason":"半分にし忘れる→高さで分け、2色で1つの長方形を作る"},
 buildbox:{"name":"柱から 作る","heading":"柱","base":"rectangle","reason":"手前だけ数える→積み木の柱を作り奥の列も見る"},
 needleturn:{"name":"直径を 分ける","heading":"直径から","base":"centimetre","reason":"直径と半径が逆→中心を切れ目に端をそろえる"},
 equalturn:{"name":"目もりで みる","heading":"12の 間","base":"needleturn","reason":"内角と混同→中心と円周上の印を対応づける"},
 rollrim:{"name":"糸と くらべる","heading":"糸の 長さ","base":"needleturn","reason":"3倍と見なす→直径3本を並べて残る部分を拡大せず示す"},
 morelayers:{"name":"横に ならべる","heading":"底面を 広げる","base":"buildbox","reason":"全部の辺を変える→高さ固定と底面固定を見比べる"},
 foldpair:{"name":"横から 見る","heading":"横から","base":"slideguide","reason":"となりの面と混同→平行な2面の間にある空間を示す"},
 cubicstep:{"name":"10cmの 箱で","heading":"小箱で","base":"buildbox","reason":"長さ・面積の倍率で止まる→1段を指して上にも重ねる"},
 fanstrip:{"name":"正方形で みる","heading":"何まい分","base":"rollrim","reason":"円周の式との混同→半径の正方形を面積の単位にする"},
 tripile:{"name":"2つ 合わせる","heading":"箱の 半分","base":"tilehalf","reason":"三角形の高さを柱の高さと混同→底面と底面の間を追う"},
 strawbox:{"name":"上下の わくで","heading":"わくで","base":"foldpair","reason":"向きの数と長さの種類を混同→実寸のまま重ねずに並べる"},
 edgegap:{"name":"前から 見る","heading":"前から","base":"slideguide","reason":"面の上の辺も平行と捉える→机とのすき間を見る"},
 twocaps:{"name":"先が とがると","heading":"見くらべ","base":"foldpair","reason":"見えた面1枚で柱と判断→反対側と側面を見比べる"},
 wrapwalls:{"name":"帯から 作る","heading":"帯から","base":"twocaps","reason":"底面が1枚だけ、側面の数に迷う→上下の開口部を一つずつふさぐ"},
 switchref:{"name":"数直線で 見る","heading":"数直線","base":"times","reason":"長い方がいつも基準→AとBの長さを保ったまま1倍の印だけを移す"},
 goalpct:{"name":"ますで 見る","heading":"ます","base":"switchref","reason":"100％を上限と考える→同じ目標を通過した先にも同じ大きさの区切りを置く"},
 warimark:{"name":"帯で 見る","heading":"帯","base":"goalpct","reason":"35％を3.5と読む→10ますで1割、1ますで1分を分けて示す"},
 findbase:{"name":"2本の 線で","heading":"線","base":"goalpct","reason":"既知の長さに割合をかける→既知は何区間か、100％は何区間かを分けて追う"},
 endmark:{"name":"区切って 見る","heading":"等分","base":"switchref","reason":"長い方がいつも1→もとの右端に1を残し、比べる端だけ動かす"},
 frontback:{"name":"分けて 見る","heading":"等分","base":"endmark","reason":"合計で割る→後ろを1として前がその何倍かを見る"},
 samepack:{"name":"帯で 比べる","heading":"帯","base":"frontback","reason":"同じ数を足す→同じ組を増やして得た長さと、同数を足した長さを重ねて見る"},
 splitpool:{"name":"線で 見る","heading":"線","base":"samepack","reason":"片方の数だけで割る→全部の皿の数で割り、合計に戻す"},
 tblgrow:{"name":"表で 見る","heading":"表","base":"samepack","reason":"増えた個数を倍率にする→初めの2袋が何組か見る"},
 startgift:{"name":"点で 見る","heading":"点","base":"tblgrow","reason":"同じずつ増えれば比例→最初に持つ分は毎日もらえない"},
 waterline:{"name":"表から 見る","heading":"表","base":"tblgrow","reason":"横と縦を逆にする→時間を右へ、水量を上へたどる"},
 classmark:{"name":"棒を のばす","heading":"棒","base":"count","reason":"境界を二度数える→左端に入れる。横の分と縦の人数を分ける"},
 midpair:{"name":"点で 見る","heading":"点","base":"mean","reason":"記録した順の中央→目盛り上の点を左右から追う"},
 tallest:{"name":"表で 見る","heading":"表","base":"classmark","reason":"最多人数を答える→表の下段から上段を読む"},
 pollpair:{"name":"10人なら","heading":"10人なら","base":"endmark","reason":"人数だけで判断→同じ割合のまま10人あたりへ"},
 tickgap:{"name":"人を 分ける","heading":"人","base":"count","reason":"線を数えてしまう→同じ数ずつの玉を間に置く"},
 barcap:{"name":"積んで 見る","heading":"積む","base":"tickgap","reason":"人数だけ目盛りを進める→1段分の人数を積む"},
 dotstack:{"name":"表で 拾う","heading":"表","base":"count","reason":"3冊を3人と読む→表で3冊の人だけ印をつけて対応"},
 dotspan:{"name":"左を そろえる","heading":"帯","base":"dotstack","reason":"点の高さや右端だけで判断→端から端の帯を左ぞろえ"},
 fruitrow:{"name":"しるしで みる","heading":"しるし","base":"match","reason":"両方足してしまう→りんごだけに印を付けて1対1で写す"},
 namegrid:{"name":"ひょうに もどす","heading":"ひょう","base":"fruitrow","reason":"左から順に写す→列の名前から表の行へ戻す"},
 bargap:{"name":"本で 見る","heading":"本","base":"tickgap","reason":"棒2本を常に足す→同じ数ずつ組にして残りを見る"},
 dayrise:{"name":"箱で 見る","heading":"箱","base":"bargap","reason":"最後の値や斜線の長さを読む→同じ数の箱を対応させ差を見る"},
 readtray:{"name":"たし算で 見る","heading":"たし算","base":"times","reason":"二つの数の役割を逆にする→同じ数を何回足すかを順に見る"},
 turntray:{"name":"回して 見る","heading":"回す","base":"readtray","reason":"入れ替えると数が変わる→目印付きの板を回して同じ玉を追う"},
 cuttray:{"name":"紙で かくす","heading":"紙","base":"readtray","reason":"片側だけ列数を掛ける→紙をずらし左右それぞれの全列を見る"},
 tenpacks:{"name":"10の 札で 見る","heading":"札","base":"bundle","reason":"束数で答えてしまう→10の札を数え、単位を個に戻す"},
 storysign:{"name":"せんで みる","heading":"せん","base":"together","reason":"＋と−を取り違える→数の線で始点、向き、2回の移動を別々に追う"},
 storyop:{"name":"テープで 見る","heading":"テープ","base":"storysign","reason":"数だけで記号を選ぶ→テープをつなぐ、外す、同じ長さを繰り返す"},
 backpart:{"name":"テープで 見る","heading":"テープ","base":"storysign","reason":"増えたと聞いてさらに足す→今の全体に増えた部分が含まれていることを弧で示す"},
 boxstory:{"name":"カードで 見る","heading":"カード","base":"backpart","reason":"□はいつも答えと思う→どこを隠すかで式の空所が移る。取り出す前なら足して戻す"},
 tilepair:{"name":"テープで みる","heading":"テープ","base":"together","reason":"絵を全部数える→指定された二つの形だけテープにつなぐ"},
 twoarrivals:{"name":"せんで みる","heading":"せん","base":"storysign","reason":"途中で計算を終える→数直線で1回目の終点を2回目の始点にする"},
 swapadd:{"name":"テープで 見る","heading":"テープ","base":"tilepair","reason":"＋まで変える→二つの部分が逆になっても長さが同じことを示す"},
 pairfirst:{"name":"テープで 見る","heading":"テープ","base":"twoarrivals","reason":"足し忘れ→先に囲む2群と残りの1群を同じ長さのテープで確認"},
 takeout:{"name":"せんで けす","heading":"せん","base":"count","reason":"取った個数を答える→消した印のない玉だけを数える"},
 stepmark:{"name":"せんで みる","heading":"せん","base":"count","reason":"出発点を1回目とする→出発点を固定し、着地に印を残す"},
 takepacks:{"name":"おかねで みる","heading":"おかね","base":"bundle","reason":"20を2とみなす→10円玉を2枚だけ動かし1円玉を固定"},
 clothpart:{"name":"1cmずつ 見る","heading":"1cmずつ","base":"boxstory","reason":"全体に既知部分を加える→1cmごとに区切って外す部分と残す部分を見る"},
 endrank:{"name":"いくつと くらべる","heading":"いくつ","base":"count","reason":"指定個数を全部選ぶ→先頭からの範囲と最後の1個の枠を見比べる"},
 twoplaces:{"name":"カードで みる","heading":"カード","base":"bundle","reason":"2と4を足してしまう→十に置いた数字の値を長い棒で見せる"},
 crosshundred:{"name":"せんで みる","heading":"せん","base":"stepmark","reason":"100の境目で一つ飛ばす→目盛りを等間隔に置いて100の両隣を見る"},
 lengthgap:{"name":"こまを くむ","heading":"こま","base":"align","reason":"長い方の全長を答える→上下にそろった組を除いて余ったこまだけ数える"},
 roweq:{"name":"たし算で みる","heading":"たし算","base":"times","reason":"順序の混同→一列の個数と何列あるかを別々に指す"},
 addrow:{"name":"せんで みる","heading":"ジャンプ","base":"roweq","reason":"答えも1だけ増える→追加した1段の玉を数える"},
 emptyplate:{"name":"わくで みる","heading":"わく","base":"division","reason":"0個を分けるときや1皿のときの混同→皿を消さずに見る"},
 lastbox:{"name":"くぎりで みる","heading":"くぎり","base":"division","reason":"無条件に1を足す→満杯だけか、全部か、余りがあるかを順に確認"},
 retie:{"name":"ならべなおす","heading":"タイル","base":"roweq","reason":"かける順を入れ替えるだけ→組の中にも外にも同じ玉を残して囲みを替える"},
 stride:{"name":"ぼうで みる","heading":"ぼう","base":"stepmark","reason":"出発点を1回に数える→出発点に0回と示し1本足すごとに1回進める"},
 fitband:{"name":"目もりで みる","heading":"目もり","base":"stride","reason":"長さの差を求める→もとの長さ1本ずつ区切り回数を数える"},
 gaprate:{"name":"玉で みる","heading":"玉","base":"fitband","reason":"差の長さを倍として読む→余分だけと全体とで囲みを切り替える"},
 metreeye:{"name":"線で みる","heading":"近い しるし","base":"centimetre","reason":"少しでもはみ出すと切り上げる時は、近い両側の印までの距離を見る。"},
 sameedge:{"name":"組で みる","heading":"小さい 単位の 組","base":"millimetre","reason":"単位と数を一緒に大きくする時は、同じ両端の間に入る目盛りの数を比べる。"},
 roadkm:{"name":"カードで みる","heading":"1000mを 交換","base":"metreeye","reason":"50mを500mと読む時は最後の100mの半分を示し、まとまりから分ける。"},
 watertrade:{"name":"単位で みる","heading":"Lと dLを 分ける","base":"litre","reason":"dLが足りない時は1Lを小ます10杯に戻す。"},
 prefix:{"name":"札を ひらく","heading":"大きい 単位を ほどく","base":"roadkm","reason":"キロを100倍と見る時は100ずつ十組、ミリが大きいと思う時は1Lの中の1mLに戻る。"},
 landunit:{"name":"区切って 見る","heading":"土地を 分ける","base":"squareunit","reason":"一辺の倍率だけで面積を変える時は縦にも十列敷き詰める。"},
 innerbox:{"name":"上から 見る","heading":"底の ますと 段","base":"buildbox","reason":"外のりを掛ける時は厚みを色分けし水の入る内側を指す。"},
 crossmid:{"name":"直角を あてる","heading":"直角に なるかな","base":"sidepairs","reason":"交点が中央なら全て直角と思う時は横長の長方形と正方形に同じ直角を当てる。"},
 wholeturn:{"name":"角を 集める","heading":"角で ひと回り","base":"straightcorners","reason":"対角線で角が増えると思う時は元の四隅だけを移し一周を確かめる。"},
 walkrim:{"name":"線で 分ける","heading":"ひとつの 頂点から","base":"sidepairs","reason":"最後の辺を数え忘れる時は出発点だけを二重丸で固定する。"},
 pairedoff:{"name":"点で 追う","heading":"両はしを 見る","base":"sidestick","reason":"文字順で決める時は片方の頂点を追い、次にもう一方を追う。"},
 pourleft:{"name":"数直線で 見る","heading":"0から 進む","base":"tenths","reason":"整数を忘れたとき、長い目盛りから端数の分だけ進む。"},
 tenthex:{"name":"線で 進む・もどる","heading":"右へ・左へ","base":"pourleft","reason":"10枚を1に戻せないとき、1を通る数直線で着地点を見る。"},
 stacktenth:{"name":"つないで 見る","heading":"リボンを つなぐ","base":"tenths","reason":"組数を足してしまうとき、同じ長さを繰り返す。"},
 sharetenth:{"name":"切って 見る","heading":"リボンを 分ける","base":"division","reason":"個数をそのまま答えたとき、等分した1本分の長さを読む。"},
 baseband:{"name":"ねだんで 見る","heading":"1mの ねだん","base":"stacktenth","reason":"いつでも長くなると思う時は、必要な長さにだけ値札を付ける。"},
 piecesize:{"name":"水で 見る","heading":"何杯 とれるかな","base":"division","reason":"わり算は小さくなると思う時は小さい容器で測り直す。"},
 tinysquare:{"name":"式で 見る","heading":"10倍が 2回","base":"hundredths","reason":"小数点を1桁しか戻さない時は二つの倍率を並べる。"},
 bothmove:{"name":"式で 見る","heading":"商は 同じ","base":"piecesize","reason":"片方だけ10倍する時は全体と1本の単位をそろえる。"},
 bothparts:{"name":"式で 見る","heading":"2つの 積","base":"baseband","reason":"片側にしかかけない時は同じ数を両方に書く。"},
 manroom:{"name":"わけて 見る","heading":"右から 4けた","base":"thousand","reason":"数字を詰めてしまうときは、右端から4つ囲んで数を分け直す。"},
 okutrade:{"name":"万で 数える","heading":"1万が いくつ","base":"manroom","reason":"何万かに戻れないときは1千万を1万の札1000枚として数える。"},
 chopack:{"name":"億で 数える","heading":"兆を ほどく","base":"okutrade","reason":"兆の右を詰めるときは、4けたの箱を億の枚数へ読み替える。"},
 beamfive:{"name":"まるで 見る","heading":"上の 玉を ほどく","base":"beamfive","reason":"上玉も1個と数える時は丸5個の束に置き直す。"},
 beamdecimal:{"name":"ますで 見る","heading":"1を 100ますに","base":"beamfive","reason":"0.07と0.7を混同するときは、7ますと7列を見比べる。"},
 plotday:{"name":"玉で 見る","heading":"2こで 1目もり","base":"dayrise","reason":"高さが合わない時は、2個入りを積んで上端に点を置く。"},
 tickread:{"name":"組で 数える","heading":"1目もりの 中","base":"plotday","reason":"線の本数を読む時は、間を一組として玉に置き換える。"},
 twinlines:{"name":"玉で 比べる","heading":"ペア","base":"tickread","reason":"一番高い点を選ぶ時は、火曜日だけ取り出して1対1で並べる。"},
 startstep:{"name":"点で 見る","heading":"0回の 点から","base":"tickread","reason":"初めの枚数を忘れる時は、0回の点から右に1回分進め、縦に増えた分をたどる。"},
 rectpair:{"name":"上下の 表","heading":"同じ 列","base":"dayrise","reason":"違う時の値を合わせたら、上下に並べた表で同じ列を囲む。"},
 sidemove:{"name":"棒で 見る","heading":"長さ 比べ","base":"rectpair","reason":"一方が増えたら常に他方も増えると思ったら、横だけを並べて端を比べる。"},
 outerjoin:{"name":"棒で 数える","heading":"本数の 差","base":"walkrim","reason":"新しい辺だけ数えたら、隠れた1本を外してから3本を並べる。"},
 stairgain:{"name":"表で 見る","heading":"2だん分","base":"outerjoin","reason":"2段分の差をそのまま読んだら、同じ増え方を2回に分ける。"},
 striprule:{"name":"表で 見る","heading":"のこる 数","base":"outerjoin","reason":"端を毎回足す場合は、表の値から上下の長さを取り除き、一定の残りを示す。"},
 gridzoom:{"name":"帯で 見る","heading":"横の 辺","base":"baseband","reason":"横の長さに倍率を足したら、半分の帯を単位に何個分かを見せる。"},
 edgezoom:{"name":"帯で 見る","heading":"元を 1に","base":"gridzoom","reason":"逆に割ったら、元を1とした同じ始点の帯を重ねる。"},
 mapwalk:{"name":"先に かける","heading":"cmから 直す","base":"gridzoom","reason":"単位を忘れたら、cm同士の比を先に使い、最後にmかkmへ変換する。"},
 mapback:{"name":"表で 見る","heading":"1cmに 戻す","base":"mapwalk","reason":"差を足したら、実際と図を同時に割って1cmの列を作り、そこから比べる。"},
 boxletter:{"name":"表で 見る","heading":"変わる 数","base":"rectpair","reason":"合計を文字と読んだら、表の左の箱数と右の合計を分ける。"},
 insertcard:{"name":"まとまりで 見る","heading":"外は 1回","base":"boxletter","reason":"外の玉まで何度も足したら、箱の分と外の玉を別々に並べる。"},
 pairflags:{"name":"表で 見る","heading":"順の ちがい","base":"namegrid","reason":"同じ旗を2回使ったら、表の同じ旗どうしを外し、逆の順を比べる。"},
 listcheck:{"name":"表で 見る","heading":"印で 検算","base":"pairflags","reason":"行数で済ませたら、組の表に記録の印を置き、空きと二重を個別に見る。"},
 bartop:{"name":"区切って 見る","heading":"区切り","base":"tickgap","reason":"棒の長さを人数と読んだら、同じ高さの区切りに2人ずつ、5人ずつ入れる。"},
 bandall:{"name":"帯で 見る","heading":"全体と 部分","base":"goalpct","reason":"部分を全員と読んだら、全体の帯の下に一部だけの帯を置く。"},
 bandjoin:{"name":"目もりで 見る","heading":"合計","base":"bandall","reason":"2つ目の数をそのまま選んだら、最初の区切りから次の幅だけ進む。"},
 bandpart:{"name":"切って 見る","heading":"左を 0に","base":"bandjoin","reason":"終わりの数だけを読んだら、選んだ部分を0まで平行移動する。"},
 sortmarks:{"name":"印で 見る","heading":"印","base":"fruitrow","reason":"重ねて数えたら、元の札を残して調べた札にだけ印を付ける。"},
 meetcell:{"name":"札で 見る","heading":"札","base":"sortmarks","reason":"行の合計を使ったら、色だけを残し、次にその中から形を選ぶ。"},
 levelmean:{"name":"式で 見る","heading":"式","base":"mean","reason":"全員が同じ数だと思ったら、合計から1人分を求め、元の3人と比べる。"},
 whichstat:{"name":"数で 見る","heading":"数","base":"levelmean","reason":"代表値を混同したら、合計・何番目・回数の違いを数で照合する。"},
 onlyseen:{"name":"線で 見る","heading":"線","base":"dotstack","reason":"調べていない記録を0と読んだら、数直線に置ける記録だけを示す。"},
 firstgroup:{"name":"式で 見る","heading":"式","base":"readtray","reason":"左から先に足してしまったら、一番先に計算する範囲を式の中で囲む。"},
 cutcolumns:{"name":"式で 見る","heading":"式","base":"roweq","reason":"片方だけにかけたら、左右の列の上に同じ縦の数を付けて式と照合する。"},
 signbags:{"name":"札で 見る","heading":"札","base":"tilepair","reason":"同じ印に違う数を入れたら、印と中身の数の札を照らし合わせる。"},
 unitbag:{"name":"帯で 見る","heading":"帯","base":"readtray","reason":"個数と袋数を取り違えたら、帯の1区切りと区切りの数を式に移す。"},
 allrows:{"name":"表で 見る","heading":"表","base":"rectangle","reason":"横の数を固定したら、表で横が異なる例を追加して比べる。"},
 stonepath:{"name":"わくに もどす","heading":"わく","base":"count","reason":"列の長さに引かれたら、元の枠へ1個ずつ戻す。"},
 whattool:{"name":"しるしで 見る","heading":"しるし","base":"pour","reason":"高さだけを見たら、杯の印、棒、はかりの目盛りで見直す。"},
 innercard:{"name":"おびで 見る","heading":"おび","base":"boxstory","reason":"取った計を□にしたら、帯を既知と未知に分ける。"},
 restorecheck:{"name":"テープで 見る","heading":"テープ","base":"backpart","reason":"元に戻らない例でテープの右端のずれを比べる。"},
 twobounds:{"name":"数直線で 見る","heading":"数直線","reason":"片方のはしだけ変えたとき、0をそろえて左右のはしをともに移す。"},
 sphereview:{"name":"表で くらべる","heading":"表","reason":"上からの円だけで決めてしまうとき、同じ立体の外のふちをたてに比べる。"},
 inout:{"name":"ますで みる","heading":"ます","reason":"囲んで消えたと思ったら、同じ5ますをしきりで分け直す。"},
 dishturn:{"name":"わけなおす","heading":"わけなおす","reason":"配り切ればよいと思ったら、偏りを1個の移動で直す。"},
 fullset:{"name":"ふだで 見る","heading":"ふだ","reason":"1組を玉1個と思ったら、1組の札を開いて中の玉を見せる。"},
 nearsum:{"name":"十の まとまり","heading":"十の まとまり","reason":"目盛りで近さが読めないときは十の枠を満たすか、端を外すかを見る。"},
 readmove:{"name":"矢印で 見る","heading":"数直線","reason":"矢印の先の数をたしたら、丸の位置からいくつ進んだかを数え直す。"},
 rewindtwo:{"name":"図で もどす","heading":"矢印の 図","reason":"前から戻したら、右端から戻す矢印を順に見せる。"},
 tenshift:{"name":"位の 表で 見る","heading":"数字の うごき","reason":"0を付けるだけと思ったときに元の0と空位を分ける。"},
 betweenprod:{"name":"帯で 見る","heading":"ならべた 長さ","reason":"2つの目盛りを両方同じ倍にする理由を帯で見る。"},
 unitquot:{"name":"式で 見る","heading":"同じ 数で わる","reason":"余った束の数をそのまま答えたら単位を戻す矢印を見る。"},
 reachsix:{"name":"かずの せんで みる","heading":"6までの あいだ","reason":"たすかひくか迷ったら6の左右から進む向きを見せる。"},
 picksum:{"name":"1の しかくで みる","heading":"1こが 1まい","reason":"全部の果物を数えたときは1枚1個の対応で指定分だけを集める。"},
 whichleft:{"name":"おびで みる","heading":"ながさで みる","reason":"3が何の量か曖昧なときは帯を切る、端をそろえる、塗り残しを示す。"},
 blanktime:{"name":"だす ばめん","heading":"ひきざんで みる","reason":"□を答えの位置だけに置いたとき、出す場面でも時間順に対応させる。"},
 beadformula:{"name":"式から 帯へ","heading":"1こが 1ます","reason":"かける範囲を迷ったときは式から袋の長さを繰り返す。"},
 rimback:{"name":"矢印で 見る","heading":"行きと 帰り","reason":"かけてしまうときは逆向きの矢印で戻し、かけて確かめる。"},
 predictpath:{"name":"表で 見る","heading":"1秒の 列","reason":"秒を足したぶんだけ距離を足すとき、上下を同じ数で割り、同じ倍にする。"},
 namebase:{"name":"目もりで 見る","heading":"長さと 倍","reason":"長い方を1倍に固定したら、同じ長さの下に1倍の印を移す。"},
 countunits:{"name":"切って 重ねる","heading":"同じ 長さの 本数","reason":"長さを答えたら切り分けた同じ長さの本数を数える。"},
 bluepart:{"name":"目もりで 見る","heading":"枚数と 倍","reason":"青と白を比べたら上の全部の枚数と下の1を対応させる。"},
 fairtray:{"name":"列で 見る","heading":"高さを そろえる","reason":"合計だけで決めたら列の高さをそろえて同じ数の繰り返しを読む。"},
 provearea:{"name":"マスを 並べる","heading":"同じ幅に 並べ直す","reason":"1辺だけを見たら同じ大きさのマスを同じ幅に並べて比べる。"},
 matchscale:{"name":"目もりで 見る","heading":"同じ 場所を 読む","reason":"単位が違うまま比べたら上と下の目盛りを対応させる。"},
 faceprint:{"name":"下から みる","heading":"かみと つく ところ","reason":"輪郭で答えたら底から面を見せる。"},
 edgewalk:{"name":"ぼうで 見る","heading":"角で つなぐ","reason":"向きで決めたら辺を一本ずつ組み立てる。"},
 twoends:{"name":"カードで 見る","heading":"入る 数だけ 残す","reason":"端で迷ったらカードを二段階で分ける。"},
 everybox:{"name":"帯で 見る","heading":"同じ 長さか くらべる","reason":"合計だけを見たら箱ごとの残りを帯で比べる。"},
 pricecard:{"name":"面積の 式で 見る","heading":"同じ 数で 別の 公式","reason":"式に入れる数を取り違えたら、同じ数値を別の公式で対応づける。"},
 floorpin:{"name":"上から 見る","heading":"上から","reason":"奥と高さが重なって見えるときは平面と高さを分ける。"},
 axisgap:{"name":"目もりで 見る","heading":"目もり","reason":"軸の位置を0と思ったら、二つの目盛りの差で長さを確かめる。"},
 foldspin:{"name":"印で 見る","heading":"角の 印","reason":"色の重なりが見にくいときは頂点の印がずれるか確かめる。"},
 votesteps:{"name":"表で 見る","heading":"表","base":"sortmarks","reason":"最後の班だけを見たら、列の合計で2班分を比べる。"},
 canask:{"name":"記録札で 見る","heading":"記録札","base":"onlyseen","reason":"別の組や理由を言い切ったら、いつ・どこ・何の欄に記録があるかを見る。"},
 fairtime:{"name":"表で 見る","heading":"表","base":"votesteps","reason":"全員に聞けば良いと思ったら、そろっていない終点を二行の札で比べる。"},
 chooseview:{"name":"表と 式で 見る","heading":"表と 式","base":"levelmean","reason":"計算を先に決めたら、何日分が必要かと、全体に当たる数を表で確かめる。"},
 patchwork:{"name":"しかくで みる","heading":"あいた ところ","base":"patchwork","reason":"ななめの辺の向きが難しい時は四角でへこみや穴を埋める。"},
 loopside:{"name":"ひらいた 線で 見る","heading":"はしと はし","base":"patchwork","reason":"線の本数だけで決める時は最後の辺をつないで閉じる。"},
 papercorner:{"name":"へんで 見る","heading":"本数と 長さ","base":"loopside","reason":"直角だけで決めてしまう時は辺の数と長さを見比べる。"},
 turnbox:{"name":"2まいずつ 見る","heading":"むかいの めん","base":"turnbox","reason":"見える面だけで止まる時は前後・左右・上下を対にする。"},
 nearstep:{"name":"位の 表で 見る","heading":"すぐ 右の 位","base":"twoplaces","reason":"残す位自身を見てしまう時は、枠のすぐ右だけを指す。"},
 roundspan:{"name":"はしを 大きく","heading":"１ちがうと どうなる","base":"nearstep","reason":"どちらの端も含めた時は、端の整数を前後の数と一緒に丸める。"},
 enoughyen:{"name":"使える お金","heading":"100円ずつ 使う","base":"hundred","reason":"どんな時も四捨五入する時は、足りるように持つ場合と手持ちの中で使う場合を対比する。"},
 nearprod:{"name":"２本の 線で","heading":"２つとも 四捨五入","base":"roweq","reason":"一方しか丸めない時は２本の目盛りから別々に数を運ぶ。"},
 roughgrid:{"name":"外から しぼる","heading":"ふちの ますを よける","base":"rectangle","reason":"境目のますを全て入れる時は内側だけの長方形と全体を覆う長方形で挟む。"},
 fixedshare:{"name":"ますで 見る","heading":"ます","base":"tblgrow","reason":"減れば反比例→人数と1人分をかけていつも全部の数か確かめる"},
 perbox:{"name":"帯で 見る","heading":"帯で","base":"division","reason":"箱数を総数で割る→分けるものと箱の数を色と単位で追う"},
 yardrate:{"name":"広さを 倍に","heading":"4ますで","base":"perbox","reason":"合計だけで判断→全体の数と1ますの数を隣に並べて比べる"},
 pacecar:{"name":"2秒で みる","heading":"並走","base":"perbox","reason":"遠くまで行った車を選ぶ→同じ時刻にそろえて位置を比べる"},
 triptime:{"name":"数直線で 見る","heading":"数直線","base":"pacecar","reason":"時間を求めるときにかける→何区間で届くかと区間数×速さの往復"},
 straightcorners:{"name":"上の 頂点へ 回す","heading":"平行な 線","base":"zeroray","reason":"角の和を暗記→両端と頂点の角で半回転を埋める"},
 faircut:{"name":"チョコで みる","heading":"チョコ","base":"match","reason":"切れの数だけで判断→端を合わせるか一対一に配る"},
 halfmark:{"name":"数直線で みる","heading":"数直線","base":"redivide","reason":"分子だけで判断→1/2と一致する目盛りを探す"},
 decimalmark:{"name":"分けて みる","heading":"わり算","base":"quotient","reason":"分母を先にわる→分子の本数を分母の人数に配る"},
 threeways:{"name":"水で みる","heading":"水","base":"quotient","reason":"割合に長さの単位をつける→もとにする量と一人分を区別"},
 flipunit:{"name":"帯を のばす・縮める","heading":"帯","base":"howmany","reason":"両方を逆数にする→わる数を1にする倍率がわられる数にかかることを見る"},

 hundredths:{"name":"目もりで みる","heading":"目もり","base":"tenths","reason":"0.1を1と取り違える→0から0.1までの間だけを分け直す"},
 pointsum:{"name":"ますを 集める","heading":"ます","base":"hundredths","reason":"右端をそろえる→0.01を1ますとして集める"},
 growten:{"name":"点を 動かす","heading":"点","base":"hundredths","reason":"末尾に0を足す→点を固定した数字の移動と、数字を固定した点の移動を対比"},
 splitten:{"name":"点を 動かす","heading":"点","base":"growten","reason":"0の不足→小数点を動かした数と空位を埋めた位取り表を対比"},

 chainadd:{"name":"金額で みる","heading":"金額","base":"addpen","reason":"同じ1を二度足す→10円と100円を両替して区別"},
 pastzero:{"name":"金額で みる","heading":"金額","base":"subpen","reason":"10のまま引く→1枚くずした後の金額を確認"},
 tensrow:{"name":"位で みる","heading":"位","base":"mulpen","reason":"2段目を一から書く→十のまとまりを位の表に置く"},
 addrows:{"name":"位で みる","heading":"位","base":"tensrow","reason":"一方の部分積だけ→一と十の重なる列を縦に合計"},
 midzero:{"name":"カードで みる","heading":"カード","base":"divpen","reason":"0をとばす→200と一の位を重ねずに並べる"},
 trydigit:{"name":"表で みる","heading":"表","base":"divpen","reason":"何を消すか→積の表で大きすぎる行と入る行を比較"},
 putback:{"name":"線で みる","heading":"数直線","base":"packs","reason":"余りを忘れる→最後の短い区間を重ねる"},
 restunit:{"name":"テープで みる","heading":"テープ","base":"putback","reason":"余り1と10の混同→端のテープと1目盛りを対応"},
 addpen:{name:'カードで みる',heading:'カード',base:'bundle',reason:'小さく書く1を一つ分と読んだら10のカードを十の列へ'},
 subpen:{name:'カードで みる',heading:'カード',base:'hundred',reason:'ほどいた後に元の十も使う時は両側の数の合計を見る'},
 mulpen:{name:'カードで みる',heading:'カード',base:'addpen',reason:'繰り上げまでかける時は10のカードは一度しか動かないことを示す'},
 divpen:{name:'カードで みる',heading:'カード',base:'division',reason:'残りの1が一個に見える時は50と40の差を10のカードで示す'},
 twos:{name:'ますで みる',heading:'ます',base:'times',reason:'人数と車両を取り違えるときは2マスを1つのまとまりにする'},
 gridstep:{name:'玉で みる',heading:'玉',base:'twos',reason:'右に1進むと答えも1増えると思ったら縦一列の玉を見せる'},
 inverse:{name:'線で みる',heading:'数直線',base:'division',reason:'組数と全部を取り違えたら回数と到達点を区別する'},
 meeting:{name:'タイルで みる',heading:'タイル',base:'multiple',reason:'0を選んだらそろえた左端の次に同じ位置で切れる所を示す'},
 parity:{name:'線で みる',heading:'数直線',base:'packs',reason:'0のときは2ずつ進む線の出発点と2×0で見る'},
 multiple:{name:'とんで みる',heading:'ジャンプ',base:'times',reason:'何番目か迷うときはジャンプの回数と着地点を対応させる'},
 divisor:{name:'帯で みる',heading:'帯',base:'packs',reason:'組の数と1組分が混ざるときは12ますを同じ幅で区切る'},
 greatest:{name:'表で みる',heading:'約数の表',base:'divisor',reason:'一方だけで選ぶときは上下に同じ約数がある列を見る'},
 pace:{name:'1こで はかる',heading:'しるし',base:'align',reason:'置き終わりを見失う時は右端を残す'},
 patch:{name:'かたちを そろえる',heading:'かたち',base:'pace',reason:'数えるのが難しければ同じ形に寄せて見る'},
 squareunit:{name:'1列で みる',heading:'1列',base:'patch',reason:'白い所を数える時は色のますを外して並べる'},
 hundred:{name:'カードで みる',heading:'カード',base:'bundle',reason:'棒の本数と量を混同したら1枚10のカードで数える'},
 emptyplace:{name:'かさねる',heading:'かさねる',base:'hundred',reason:'0を飛ばすときは百のカードに重ねて残る0を見る'},
 hundredrest:{name:'線で みる',heading:'線で',base:'emptyplace',reason:'百を数えて終わるときは残りの区間を広げて見る'},
 thousand:{name:'くらいで みる',heading:'くらい',base:'emptyplace',reason:'千の右の0が消えるときは百・十・一の欄に置く'},
 interval:{name:'同じ 数ずつ',heading:'まとまり',base:'pace',reason:'線を数えてしまう時は4つの等しい箱に対応させる'},
 offset:{name:'0に うつす',heading:'0から',base:'centimetre',reason:'右端を長さにしてしまう時は帯を0まで動かす'},
 needle:{name:'まっすぐに',heading:'線で',base:'interval',reason:'針に近い数字の先を直線で拡大する'},
 kilo:{name:'線で みる',heading:'線で',base:'needle',reason:'残りもkgにしてしまう時は1000gずつの区切りを使う'},
 rectangle:{name:'たてに みる',heading:'たて',base:'squareunit',reason:'段数と個数の対応を縦の組でも見る'},
 align:{name:'かべで みる',heading:'かべ',base:'align',reason:'左だけが基準だと思う時は右端を合わせる'},
 copy:{name:'ひもで みる',heading:'ひも',base:'align',reason:'紙全体と印の間を混同する時は等長のひもへ'},
 centimetre:{name:'こまで みる',heading:'こま',base:'align',reason:'目盛り線を数える時は1cm幅を並べる'},
 millimetre:{name:'まとめて みる',heading:'まとまり',base:'centimetre',reason:'10mmを超えて数え続ける時は10個ずつ区切る'},
 hands:{name:'1ぽんずつ',heading:'1ぽんずつ',base:'hands',reason:'長針を時と読む時は分けて見る'},
 hours:{name:'帯で みる',heading:'帯',base:'hands',reason:'1周すると消えたと思う時は帯をつなぐ'},
 seconds:{name:'点で みる',heading:'点',base:'hours',reason:'1周の単位を混同した時は秒を10個ずつまとめる'},
 elapsed:{name:'線で みる',heading:'線',base:'hours',reason:'時刻の差が見えない時はちょうどで分ける'},
 integers:{name:'歩いて みる',heading:'歩数',base:'boundary',reason:'整数を分子に写す時は1までの歩数を見る'},
 reduce:{name:'列で みる',heading:'列',base:'redivide',reason:'同じ数ずつまとめられない時は縦の列を数える'},
 common:{name:'倍数で みる',heading:'倍数',base:'redivide',reason:'そろう切り方のうち一番少ない数を見る'},
 order:{name:'数直線で みる',heading:'数直線',base:'common',reason:'端の長さが見えにくい時は1/3の位置と比べる'},
 ribbon:{name:'歩いて みる',heading:'歩数',base:'parts',reason:'終点の数字を長さにした時は区間を歩幅で測る'},
 boundary:{name:'数直線で みる',heading:'数直線',base:'parts',reason:'分子と分母が同数の時は1の目盛りとの一致を見る'},
 unbundle:{name:'数直線で みる',heading:'数直線',base:'boundary',reason:'整数をそのまま足す時は0から一歩ずつ数え直す'},
 quotient:{name:'水で みる',heading:'水',base:'division',reason:'一切れと一人分を混同した時は各人の容器の水位を比べる'},
 farther:{name:'数直線で みる',base:'parts',reason:'帯の端を比べにくい時は0から等しい歩幅で進む'},
 join:{name:'数直線で みる',heading:'数直線',base:'parts',reason:'分母もたしてしまう時は一歩の幅を残して続きを進む'},
 redivide:{name:'ますで みる',base:'farther',reason:'細かくした方が増えたと思う時はぬった面積を固定する'},
 milli:{name:'コップで みる',base:'litre',reason:'水面から量を読みづらい時は100 mLの杯数に置き換える'},
 tenths:{name:'テープで みる',base:'litre',reason:'水の単位に迷う時は1 mの等分で見る'},
 parts:{name:'丸い 紙で みる',base:'parts',reason:'一つ分を横幅だけで捉えている時は円を中心から等分する'},
 point:{name:'帯で みる',base:'tenths',reason:'目盛りの線を数える時は帯の幅から同じ端を見る'},
 pour:{name:'コップで みる',base:'pour',reason:'水面の見比べが難しいときは同じコップの杯数にする'},
 litre:{name:'ならべて みる',base:'pour',reason:'目盛りと1杯の関係が難しいときは10杯をひとまとまりにする'},
 mean:{name:'合計で みる',base:'division',reason:'何で割るか迷うときは記録のある日を数えて等分する'},
 together:{name:'かくして みる',reason:'種類が変わると1から数え直す場合、最初の数を札で残す',base:'count'},
 packs:{name:'せんで みる',reason:'組数と総数が混じるとき、同じ幅の移動と残り1歩を対照',base:'together'},
 times:{name:'テープで みる',reason:'1皿の量と皿の数が混じるとき、1皿分を同じ長さのテープに置き換える',base:'packs'},
 compare:{name:'つみきで みる',reason:'一対一はできるが、列の長さと個数を取り違えるとき',base:'match'},
 carry:{name:'かずの せんで',reason:'10の補数を知っていて出発点を数えてしまうとき',base:'ten'},
 fraction:{name:'ますで みる',reason:'分数を1枚の全体と同じ大きさの単位に分けて見たいとき',base:'fraction'}
}
function sequence(show,index,alt){
 const value=show.examples[index]
 switch(show.id){
  case 'addpen':case 'mulpen':return writtenGain(value,show.id==='mulpen',alt)
  case 'subpen':return writtenLoss(value,alt)
  case 'hundredths':return hundredthStory(value,alt)
  case 'pointsum':return alignDecimalStory(value,alt)
  case 'ofset':return ofsetStory(value,alt)
  case 'crossgrid':return crossgridStory(value,alt)
  case 'howmany':return howmanyStory(value,alt)
  case 'repeatfrac':return repeatfracStory(value,alt)
  case 'sharefrac':return sharefracStory(value,alt)
  case 'blendfrac':return blendfracStory(value,alt)
  case 'splitprod':return splitprodStory(value,alt)
  case 'sidestick':return sidestickStory(value,alt)
  case 'fanopen':return fanopenStory(value,alt)
  case 'zeroray':return zerorayStory(value,alt)
  case 'slideguide':return slideguideStory(value,alt)
  case 'sidepairs':return sidepairsStory(value,alt)
  case 'tilehalf':return tilehalfStory(value,alt)
  case 'buildbox':return buildboxStory(value,alt)
  case 'needleturn':return needleturnStory(value,alt)
  case 'equalturn':return equalturnStory(value,alt)
  case 'rollrim':return rollrimStory(value,alt)
  case 'morelayers':return morelayersStory(value,alt)
  case 'foldpair':return foldpairStory(value,alt)
  case 'cubicstep':return cubicstepStory(value,alt)
  case 'fanstrip':return fanstripStory(value,alt)
  case 'tripile':return tripileStory(value,alt)
  case 'strawbox':return strawboxStory(value,alt)
  case 'edgegap':return edgegapStory(value,alt)
  case 'twocaps':return twocapsStory(value,alt)
  case 'wrapwalls':return wrapwallsStory(value,alt)
  case 'switchref':return switchrefStory(value,alt)
  case 'goalpct':return goalpctStory(value,alt)
  case 'warimark':return warimarkStory(value,alt)
  case 'findbase':return findbaseStory(value,alt)
  case 'endmark':return endmarkStory(value,alt)
  case 'frontback':return frontbackStory(value,alt)
  case 'samepack':return samepackStory(value,alt)
  case 'splitpool':return splitpoolStory(value,alt)
  case 'tblgrow':return tblgrowStory(value,alt)
  case 'startgift':return startgiftStory(value,alt)
  case 'waterline':return waterlineStory(value,alt)
  case 'classmark':return classmarkStory(value,alt)
  case 'midpair':return midpairStory(value,alt)
  case 'tallest':return tallestStory(value,alt)
  case 'pollpair':return pollpairStory(value,alt)
  case 'tickgap':return tickgapStory(value,alt)
  case 'barcap':return barcapStory(value,alt)
  case 'dotstack':return dotstackStory(value,alt)
  case 'dotspan':return dotspanStory(value,alt)
  case 'fruitrow':return fruitrowStory(value,alt)
  case 'namegrid':return namegridStory(value,alt)
  case 'bargap':return bargapStory(value,alt)
  case 'dayrise':return dayriseStory(value,alt)
  case 'readtray':return readtrayStory(value,alt)
  case 'turntray':return turntrayStory(value,alt)
  case 'cuttray':return cuttrayStory(value,alt)
  case 'tenpacks':return tenpacksStory(value,alt)
  case 'storysign':return storysignStory(value,alt)
  case 'storyop':return storyopStory(value,alt)
  case 'backpart':return backpartStory(value,alt)
  case 'boxstory':return boxstoryStory(value,alt)
  case 'tilepair':return tilepairStory(value,alt)
  case 'twoarrivals':return twoarrivalsStory(value,alt)
  case 'swapadd':return swapaddStory(value,alt)
  case 'pairfirst':return pairfirstStory(value,alt)
  case 'takeout':return takeoutStory(value,alt)
  case 'stepmark':return stepmarkStory(value,alt)
  case 'takepacks':return takepacksStory(value,alt)
  case 'clothpart':return clothpartStory(value,alt)
  case 'endrank':return endrankStory(value,alt)
  case 'twoplaces':return twoplacesStory(value,alt)
  case 'crosshundred':return crosshundredStory(value,alt)
  case 'lengthgap':return lengthgapStory(value,alt)
  case 'roweq':return roweqStory(value,alt)
  case 'addrow':return addrowStory(value,alt)
  case 'emptyplate':return emptyplateStory(value,alt)
  case 'lastbox':return lastboxStory(value,alt)
  case 'retie':return retieStory(value,alt)
  case 'stride':return strideStory(value,alt)
  case 'fitband':return fitbandStory(value,alt)
  case 'gaprate':return gaprateStory(value,alt)
  case 'metreeye':return metreeyeStory(value,alt)
  case 'sameedge':return sameedgeStory(value,alt)
  case 'roadkm':return roadkmStory(value,alt)
  case 'watertrade':return watertradeStory(value,alt)
  case 'prefix':return prefixStory(value,alt)
  case 'landunit':return landunitStory(value,alt)
  case 'innerbox':return innerboxStory(value,alt)
  case 'crossmid':return crossmidStory(value,alt)
  case 'wholeturn':return wholeturnStory(value,alt)
  case 'walkrim':return walkrimStory(value,alt)
  case 'pairedoff':return pairedoffStory(value,alt)
  case 'pourleft':return pourleftStory(value,alt)
  case 'tenthex':return tenthexStory(value,alt)
  case 'stacktenth':return packs45(value,alt,false)
  case 'sharetenth':return packs45(value,alt,true)
  case 'baseband':return basebandStory(value,alt)
  case 'piecesize':return piecesizeStory(value,alt)
  case 'tinysquare':return tinysquareStory(value,alt)
  case 'bothmove':return bothmoveStory(value,alt)
  case 'bothparts':return bothpartsStory(value,alt)
  case 'manroom':return manroomStory(value,alt)
  case 'okutrade':return okutradeStory(value,alt)
  case 'chopack':return chopackStory(value,alt)
  case 'beamfive':return beamfiveStory(value,alt)
  case 'beamdecimal':return beamdecimalStory(value,alt)
  case 'plotday':return plotdayStory(value,alt)
  case 'tickread':return tickreadStory(value,alt)
  case 'twinlines':return twinlinesStory(value,alt)
  case 'startstep':return startstepStory(value,alt)
  case 'rectpair':return rectpairStory(value,alt)
  case 'sidemove':return sidemoveStory(value,alt)
  case 'outerjoin':return outerjoinStory(value,alt)
  case 'stairgain':return stairgainStory(value,alt)
  case 'striprule':return stripruleStory(value,alt)
  case 'gridzoom':return gridzoomStory(value,alt)
  case 'edgezoom':return edgezoomStory(value,alt)
  case 'mapwalk':return mapwalkStory(value,alt)
  case 'mapback':return mapbackStory(value,alt)
  case 'boxletter':return boxletterStory(value,alt)
  case 'insertcard':return insertcardStory(value,alt)
  case 'pairflags':return pairflagsStory(value,alt)
  case 'listcheck':return listcheckStory(value,alt)
  case 'bartop':return bartopStory(value,alt)
  case 'bandall':return bandallStory(value,alt)
  case 'bandjoin':return bandjoinStory(value,alt)
  case 'bandpart':return bandpartStory(value,alt)
  case 'sortmarks':return sortmarksStory(value,alt)
  case 'meetcell':return meetcellStory(value,alt)
  case 'levelmean':return levelmeanStory(value,alt)
  case 'whichstat':return whichstatStory(value,alt)
  case 'onlyseen':return onlyseenStory(value,alt)
  case 'firstgroup':return firstgroupStory(value,alt)
  case 'cutcolumns':return cutcolumnsStory(value,alt)
  case 'signbags':return signbagsStory(value,alt)
  case 'unitbag':return unitbagStory(value,alt)
  case 'allrows':return allrowsStory(value,alt)
  case 'stonepath':return stonepathStory(value,alt)
  case 'whattool':return whattoolStory(value,alt)
  case 'innercard':return innercardStory(value,alt)
  case 'restorecheck':return restorecheckStory(value,alt)
  case 'twobounds':return twoboundsStory(value,alt)
  case 'sphereview':return sphereviewStory(value,alt)
  case 'inout':return inoutStory(value,alt)
  case 'dishturn':return dishturnStory(value,alt)
  case 'fullset':return fullsetStory(value,alt)
  case 'nearsum':return nearsumStory(value,alt)
  case 'readmove':return readmoveStory(value,alt)
  case 'rewindtwo':return rewindtwoStory(value,alt)
  case 'tenshift':return tenshiftStory(value,alt)
  case 'betweenprod':return betweenprodStory(value,alt)
  case 'unitquot':return unitquotStory(value,alt)
  case 'reachsix':return reachsixStory(value,alt)
  case 'picksum':return picksumStory(value,alt)
  case 'whichleft':return whichleftStory(value,alt)
  case 'blanktime':return blanktimeStory(value,alt)
  case 'beadformula':return beadformulaStory(value,alt)
  case 'rimback':return rimbackStory(value,alt)
  case 'predictpath':return predictpathStory(value,alt)
  case 'namebase':return namebaseStory(value,alt)
  case 'countunits':return countunitsStory(value,alt)
  case 'bluepart':return bluepartStory(value,alt)
  case 'fairtray':return fairtrayStory(value,alt)
  case 'provearea':return proveareaStory(value,alt)
  case 'matchscale':return matchscaleStory(value,alt)
  case 'faceprint':return faceprintStory(value,alt)
  case 'edgewalk':return edgewalkStory(value,alt)
  case 'twoends':return twoendsStory(value,alt)
  case 'everybox':return everyboxStory(value,alt)
  case 'pricecard':return pricecardStory(value,alt)
  case 'floorpin':return floorpinStory(value,alt)
  case 'axisgap':return axisgapStory(value,alt)
  case 'foldspin':return foldspinStory(value,alt)
  case 'votesteps':return votestepsStory(value,alt)
  case 'canask':return canaskStory(value,alt)
  case 'fairtime':return fairtimeStory(value,alt)
  case 'chooseview':return chooseviewStory(value,alt)
  case 'patchwork':return patchworkStory(value,alt)
  case 'loopside':return loopsideStory(value,alt)
  case 'papercorner':return papercornerStory(value,alt)
  case 'turnbox':return turnboxStory(value,alt)
  case 'nearstep':return nearstepStory(value,alt)
  case 'roundspan':return roundspanStory(value,alt)
  case 'enoughyen':return enoughyenStory(value,alt)
  case 'nearprod':return nearprodStory(value,alt)
  case 'roughgrid':return roughgridStory(value,alt)
  case 'fixedshare':return fixedshareStory(value,alt)
  case 'perbox':return perboxStory(value,alt)
  case 'yardrate':return yardrateStory(value,alt)
  case 'pacecar':return pacecarStory(value,alt)
  case 'triptime':return triptimeStory(value,alt)
  case 'straightcorners':return straightcornersStory(value,alt)
  case 'faircut':return faircutStory(value,alt)
  case 'halfmark':return halfmarkStory(value,alt)
  case 'decimalmark':return decimalmarkStory(value,alt)
  case 'threeways':return threewaysStory(value,alt)
  case 'flipunit':return flipunitStory(value,alt)
  case 'growten':case 'splitten':return shiftDecimalStory(value,alt,show.id==='splitten')
  case 'chainadd':return exchangeStory(value,alt,false)
  case 'pastzero':return exchangeStory(value,alt,true)
  case 'tensrow':return productStory(value,alt,false)
  case 'addrows':return productStory(value,alt,true)
  case 'midzero':return midzeroStory(value,alt)
  case 'trydigit':return trydigitStory(value,alt)
  case 'putback':return putbackStory(value,alt)
  case 'restunit':return restunitStory(value,alt)
  case 'divpen':return writtenShare(value,alt)
  case 'twos':return twoTimes(value,alt)
  case 'gridstep':return tableStep(value,alt)
  case 'inverse':return checkProduct(value,alt)
  case 'meeting':return nextMeeting(value,alt)
  case 'parity':return evenPairs(value,alt)
  case 'multiple':return growMultiples(value,alt)
  case 'divisor':return testDivisor(value,alt)
  case 'greatest':return commonSize(value,alt)
  case 'hundred':return tradeTens(value,alt)
  case 'emptyplace':return zeroPlace(value,alt)
  case 'hundredrest':return countHundreds(value,alt)
  case 'thousand':return thousands(value,alt)
  case 'interval':return tickGaps(value,alt)
  case 'offset':return offsetBand(value,alt)
  case 'needle':return readScale(value,alt)
  case 'kilo':return kiloGroups(value,alt)
  case 'pace':return walkUnit(value,alt)
  case 'patch':return patchArea(value,alt)
  case 'squareunit':return unitPatch(value,alt)
  case 'rectangle':return tileProduct(value,alt)
  case 'align':return alignEnds(value,alt)
  case 'copy':return copySpan(value,alt)
  case 'centimetre':return measureCentimetres(value,alt)
  case 'millimetre':return shortTicks(value,alt)
  case 'hands':return readHands(value,alt)
  case 'hours':return timeBundles(value,false,alt)
  case 'seconds':return timeBundles(value,true,alt)
  case 'elapsed':return acrossHour(value,alt)
  case 'integers':return integerStory(value,alt)
  case 'reduce':return reductionStory(value,alt)
  case 'common':return commonStory(value,alt)
  case 'order':return orderStory(value,alt)
  case 'ribbon':return ribbonMeasure(value,alt)
  case 'boundary':return fractionBoundary(value,alt)
  case 'unbundle':return unpackThirds(value,alt)
  case 'quotient':return quotientStory(value,alt)
  case 'farther':return fartherStory(value,alt)
  case 'join':return joinStory(value,alt)
  case 'redivide':return redivideStory(value,alt)
  case 'milli':return milliStory(value,alt)
  case 'tenths':return decimalStory(value,alt)
  case 'parts':return shareStory(value,alt)
  case 'point':return sameMark(value,alt)
  case 'pour':return transferWater(value,alt)
  case 'litre':return litreMeasure(value,alt)
  case 'mean':return dayMean(value,alt)
  case 'together':return together(value,alt)
  case 'packs':return packs(value,alt)
  case 'times':return times(value,alt)
  case 'match':case 'count':return firstPictures(show.id,value,index)
  case 'compare':return comparison(value,alt)
  case 'bundle':return bundle(value)
  case 'ten':return tenPicture(value)
  case 'carry':return alt?jumps(value):tenPicture(...value)
  case 'division':return divide(value)
  case 'fraction':return fractions(value,alt)
 }
}
