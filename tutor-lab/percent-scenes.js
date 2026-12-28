// Each ribbon keeps its own length and place. Only the choice of unit changes.
const amber28='#994407',mint28='#a5e1d4',peach28='#ffd099'
const say28=n=>({0.5:'れいてんご',1:'いち',2:'に',3:'さん',4:'よん',5:'ご',6:'ろく',8:'はち',10:'じゅう',12:'じゅうに',18:'じゅうはち',20:'にじゅう',24:'にじゅうよん',25:'にじゅうご',30:'さんじゅう',35:'さんじゅうご',36:'さんじゅうろく',50:'ごじゅう',75:'ななじゅうご',100:'ひゃく',125:'ひゃくにじゅうご',150:'ひゃくごじゅう'}[n])
const pct28=n=>say28(n)+'ぱーせんと'
const cm28=n=>say28(n)+'せんちめーとる'
const guide28=(x,y,h,key)=>line(x,y,x,y+h,ink,2,trace23(key))
function switchrefStory([a,b],axes){
 const out=[],small=a<=b,base=small?'A':'B',other=small?'B':'A',x=73,L=32
 const X=x+L*a,Y=x+L*b
 function add(k,t,s){
  let g=''
  if(axes){
   g+=word(201,24,'リボンの 長さ（cm）',22)+word(201,176,'何倍',20)
   for(const y of [67,128])g+=line(x,y,x+8*L,y,ink,3)+line(x,y-7,x,y+7)+word(x,y===67?56:155,'0',21)
   for(const [pos,n,mark,col] of [[X,a,1,small?sea:amber28],...(a===b?[]:[[Y,b,b/a,small?amber28:sea]])]){
    g+=word(pos,55,a===b?'A・B 6':(col===sea?'A ':'B ')+n,21,col)+line(pos,61,pos,72,col,4)
    if(k>=(pos===X?1:2))g+=guide28(pos,70,57,'unit'+n)+line(pos,122,pos,134,col,4)+word(pos,155,mark,22,col)
   }
   if(k)g+=point(k===1?X:Y,117)
  }else{
   const m=small?a:b
   for(const [i,n] of [m,Math.max(a,b)].entries()){
    const y=48+i*76,c=i?amber28:sea
    g+=word(39,y+23,i?'B':'A',24,c)+box(x,y,L*n,32,i?peach28:mint28,c,2,'data-length="'+n+'"')+(i&&k>=2&&a!==b?many(2,j=>word(x+64+j*128,y+23,'4cm',20)):word(x+L*n/2,y+23,n+'cm',21))
   }
   if(k>=1){
    const y=small?48:124
    g+=at('ref',X,y-9,word(0,-6,'1倍',22,navy)+line(0,0,0,48,navy,4))
    if(k>=2&&a!==b)g+=guide28(x+4*L,87,35,'align')
    if(k>=2&&a!==b)g+=line(x+4*L,125,x+4*L,155,ink,3,trace23('half'))
    if(k>=2&&a!==b)g+=point(Y,small?118:44)
   }
  }
  if(k===3)g+=word(200,211,b+' ÷ '+a+' ＝ '+b/a+'（倍）',26)
  out.push(frame(t,g,s))
 }
 const r=b/a
 add(0,axes?base+'の '+a+'cmを もとに するよ。':a===b?'今度は どちらも 6cm。':small?'Aは 4cm。Bは 8cm。':'同じ 2本。今度は Bが もと。',axes?(small?'えーの ':'びーの ')+cm28(a)+'を もとに するよ。':a===b?'こんどは どちらも ろくせんちめーとる。':small?'えーは よんせんちめーとる。びーは はちせんちめーとる。':'おなじ にほん。こんどは びーが もと。')
 add(1,axes?a+'の 真下に 1。':base+'の 右はしが 1倍。',axes?say28(a)+'の ましたに いち。':(small?'えー':'びー')+'の みぎはしが いちばい。')
 add(2,axes?other+'は '+b+'cm。下は '+r+'。':r===2?'Bは Aが 2本分。':r===1?'Bの はしも ぴったり。':'Aは Bの 半分。',axes?(small?'びーは ':'えーは ')+cm28(b)+'。したは '+say28(r)+'。':r===2?'びーは えーが にほんぶん。':r===1?'びーの はしも ぴったり。':'えーは びーの はんぶん。')
 add(3,other+'は '+base+'の '+r+'倍。',(small?'びーは えー':'えーは びー')+'の '+say28(r)+'ばい。')
 return out
}

// The second block is an extension of the same scale, never a new whole.
// Column-major order keeps one column equal to ten hundredths.
function cells28(n,lit,highlight=false){
 const x=24,y=47,w=15,extra=Math.max(0,n-100)
 let g=many(100+extra,i=>{
  const col=Math.floor(i/10),row=i%10
  const fill=i>=lit?'#f4f7fa':highlight&&col===Math.floor(lit/10)?sun:i>=100?peach28:mint28
  return box(x+col*w,y+row*12,w,12,fill,i>=100?amber28:sea,0,'data-cell="'+(i<lit?1:0)+'"')
 })
 g+=box(x,y,150,120,'none',ink,0)+word(x+75,35,'100ます',22)
 if(extra)g+=word(224,35,'＋'+extra+'ます',21,amber28)

 return g
}
function goalpctStory([goal,d],grid){
 const out=[],pct=100*d/goal,x=40,u=10.5
 function add(k,t,s){
  const run=k===0?0:k===1?Math.min(goal,d):d
  let g=''
  if(grid){
   g=cells28(k>=2?pct:100,run*5)
   g+=word(327,79,'20m',23)+word(327,108,'100％',23,sea)+word(327,147,'1ます',19)+word(327,170,'1％',21,sea)
  }else{
   const end=x+u*goal
   g=word(end,24,'目標 20m',22,sea)+line(end,33,end,121,sea,4)+'<path d="M250 34l33 10 -33 10Z" fill="'+sea+'"/>'
   g+=line(x,119,x+30*u,119,ink,3)+word(x,148,0,20)+word(end,148,'100％',22,sea)
   g+=many(7,i=>line(x+5*i*u,112,x+5*i*u,126,ink,2))
   if(run)g+=line(x,100,x+u*Math.min(run,20),100,sea,12,'pathLength="1" data-road="first"')
   if(run>20)g+=line(end,100,x+u*run,100,amber28,12,'pathLength="1" data-road="more"')
   g+=at('runner',x+u*run,100,'<circle r="9" fill="#fff" stroke="'+ink+'" stroke-width="4"/>')
   if(run)g+=word(x+u*run-(run===20?33:0),80,run+'m',23,ink)
   if(k>=2&&d!==20)g+=word(x+u*d,148,pct+'％',22,amber28)
   if(k>=2)g+=word(200,177,d===30?'100％ ＋ 50％':d===5?'4つに 分けた 1つ分':'目標と 同じ',20)
  }
  if(k===3)g+=word(200,211,d+' ÷ 20 ＝ '+d/20+' → '+pct+'％',24)
  else if(grid)g+=word(200,211,run?run+'m は '+run*5+'ます分':'100ますで 目標の 長さ',22)
  out.push(frame(t,g,s))
 }
 add(0,grid?'20mを 100ますに 分ける。':'旗までの 20mが 100％。',grid?'にじゅうめーとるを ひゃくますに わける。':'はたまでの にじゅうめーとるが ひゃくぱーせんと。')
 add(1,d===5?'5mは 目標の 4分の1。':d===20?'20mで 目標に ついた。':'まず 目標まで 20m。',d===5?'ごめーとるは もくひょうの よんぶんのいち。':d===20?'にじゅうめーとるで もくひょうに ついた。':'まず もくひょうまで にじゅうめーとる。')
 add(2,d===30?(grid?'もう 50ます。全部で 150ます。':'あと 10m。目標の 半分を 足す。'):grid?'1ますは 1％。'+pct+'ます。':d===5?'100％の 4分の1は 25％。':'目標と 同じで 100％。',d===30?(grid?'もう ごじゅうます。ぜんぶで ひゃくごじゅうます。':'あと じゅうめーとる。もくひょうの はんぶんを たす。'):grid?'ひとますは いちぱーせんと。'+say28(pct)+'ます。':d===5?'ひゃくぱーせんとの よんぶんのいちは にじゅうごぱーせんと。':'もくひょうと おなじで ひゃくぱーせんと。')
 add(3,d+'mは 目標の '+pct+'％。',say28(d)+'めーとるは もくひょうの '+pct28(pct)+'。')
 return out
}

function warimarkStory([n],strip){
 const tens=Math.floor(n/10),ones=n%10,out=[],x=29,w=2.6
 const buai=tens+'割'+(ones?ones+'分':''), decimal=n/100
 function add(k,t,s){
  const lit=k===0?10:k===1?tens*10:n
  let g=''
  if(strip){
   g=word(200,25,'10％ずつ 区切る',21)+box(x,78,260,30,'#f4f7fa',ink,0)
   if(lit>100)g+=box(x+260,78,w*(lit-100),30,'#fff4e6',amber28,0)
   g+=box(x,78,w*Math.min(lit,100),30,mint28,sea,0)
   if(lit>100)g+=box(x+260,78,w*(lit-100),30,peach28,amber28,0)
   if(lit%10)g+=box(x+w*tens*10,78,w*ones,30,sun,amber28,0)
   g+=many(1+Math.floor(Math.max(lit,100)/10),i=>line(x+i*w*10,77,x+i*w*10,109,ink,2))
   g+=line(x+260,75,x+260,118,ink,4)+word(x+260,141,'100％',21)
   g+=at('pin',x+w*lit,75,'<path d="M-8 -9L0 0L8 -9Z" fill="'+amber28+'"/>')
   g+=word(x+w*lit,59,lit+'％',21,amber28)
   g+=word(200,173,k===0?'1割 ＝ 0.1':k===1?tens+'割':buai,23,sea)
  }else{
   g=cells28(Math.max(100,lit),lit,true)+word(309,83,lit+'ます',22)+word(309,118,lit+'％',23,sea)
   if(k!==0&&k!==1&&ones)g+=word(313,154,'5ます は 5分',19,amber28)
  }
  if(k===0)g+=word(200,208,'10％ ＝ 0.1 ＝ 1割',23)
  else if(k===1)g+=word(200,208,tens*10+'％ ＝ '+tens+'割',23)
  else if(k===2)g+=word(200,208,'1％ ＝ 0.01 ＝ 1分',23)
  else if(k==='decimal')g+=word(200,208,n+' ÷ 100 ＝ '+decimal,23)
  else g+=word(200,208,decimal+' ＝ '+n+'％ ＝ '+buai,24)
  out.push(frame(t,g,s))
 }
 add(0,strip?'1区切りは 10％。1割だよ。':'1列に 10ます。これが 1割。',strip?'ひとくぎりは じゅっぱーせんと。いちわりだよ。':'いちれつに じゅうます。これが いちわり。')
 add(1,tens+'こ分で '+tens*10+'％。',say28(tens)+'こぶんで '+(tens===3?'さんじゅう':'ひゃくにじゅう')+'ぱーせんと。')
 if(ones)add(2,'あと 5％。5分（ごぶ）だよ。','あと ごぱーせんと。ぶあいでは ごぶだよ。')
 add('decimal','100％を 1と 見ると '+decimal+'。', 'ひゃくぱーせんとを いちと みると '+({30:'れいてんさん',35:'れいてんさんご',125:'いってんにご'}[n])+'。')
 add(3,n+'％は '+decimal+'。'+buai+'とも 読むよ。',pct28(n)+'は '+({30:'れいてんさん',35:'れいてんさんご',125:'いってんにご'}[n])+'。'+say28(tens)+'わり'+(ones?'ごぶ':'')+'とも よむよ。')
 return out
}

// The known amount may span fewer or more than four quarters.
// Keep a constant horizontal scale in percent and change the cm labels.
function findbaseStory([known,pct],axes){
 const out=[],n=pct/25,unit=known/n,whole=unit*4,x=42,u=52
 const rate=pct/100
 function add(k,t,s){
  const a=x+u*n,b=x+u*4,target=k<2||k===4?n:4
  let g=''
  if(axes){
   g+=word(200,22,'長さ（cm）',21)
   for(const y of [62,134]){
    g+=line(x,y,x+u*Math.max(n,4),y,ink,2)
    for(const i of new Set([0,n,4,...(k?[1]:[])])){
     const pos=x+i*u,c=i===n?amber28:i===4?sea:ink
     g+=line(pos,y-5,pos,y+5,c,3)
     g+=word(pos,y===62?50:i===4?178:158,y===62?(i===4&&k<2?'□':i*unit):i*25+'％',19,c)
    }
   }
   g+=guide28(a,67,62,'known')
   if(k)g+=guide28(x+u,67,62,'quarter')
   if(k>=2)g+=guide28(b,67,62,'whole')
   g+=at('link',k===1?x+u:x+target*u,99,'<circle r="7" stroke="'+ink+'" stroke-width="3" fill="'+sun+'"/>')
  }else{
   g+=word(a-7,30,known+'cm',22,amber28)+word(x+u*2,162,k<2?'100％ は □cm':'100％ は '+whole+'cm',23,sea)
   g+=box(x,41,n*u,33,peach28,amber28,0)+box(x,105,4*u,30,'#eef8f6',sea,0)
   if(!k)g+=word(x+n*u/2,66,pct+'％',22)
   if(k){
    g+=many(n,i=>word(x+(i+.5)*u,64,'25％',18,amber28))
    g+=word(x+26,96,'↓',22,ink)
    g+=many(n-1,i=>line(x+u*(i+1),42,x+u*(i+1),73,amber28,2,trace23('tick'+i)))
    g+=many(4,i=>box(x+u*i,105,u,30,'#fff',sea,0))
    g+=at('quarter',x,105,box(0,0,u,30,sun,ink,1)+word(26,22,unit+'cm',18))
    if(k>=2)g+=many(3,i=>at('copy28'+i,x+(i+1)*u,105,box(0,0,u,30,mint28,sea,0)+word(26,22,unit+'cm',18)))
   }
   g+=line(a,40,a,76,amber28,3)+line(b,103,b,136,sea,3)
  }
  const line4=[pct+'％で '+known+'cm',known+' ÷ '+n+' ＝ '+unit+'（cm）',unit+' × 4 ＝ '+whole+'（cm）',known+' ÷ '+rate+' ＝ '+whole+'（cm）',whole+' × '+rate+' ＝ '+known+'（cm）']
  g+=word(200,207,line4[k],23)
  out.push(frame(t,g,s))
 }
 add(0,'わかるのは '+pct+'％の 長さ。','わかるのは '+pct28(pct)+'の ながさ。')
 add(1,'25％ずつ '+n+'つに 分ける。1つ '+unit+'cm。','にじゅうごぱーせんとずつ '+({2:'ふたつ',3:'みっつ',6:'むっつ'}[n])+'に わける。ひとつ '+cm28(unit)+'。')
 add(2,'100％は 4つ分。'+whole+'cmだね。','ひゃくぱーせんとは よっつぶん。'+cm28(whole)+'だね。')
 const name={50:'れいてんご',75:'れいてんななご',150:'いってんご'}[pct]
 add(3,pct+'％は '+rate+'倍。'+rate+'で わる。',pct28(pct)+'は '+name+'ばい。'+name+'で わる。')
 if(axes)add(4,'逆に かけると '+known+'cmに もどる。','ぎゃくに かけると '+cm28(known)+'に もどる。')
 return out
}

// One clock for the distance and its endpoint. Never sweep a pointer across
// an already-complete track. Reveal only newly shaded columns, left to right.
function reveal28(svg,prior,list){
 const cells=[...svg.querySelectorAll('[data-cell="1"]')].slice(prior)
 const cols=Math.ceil(cells.length/10)
 cells.forEach((el,i)=>list.push(el.animate([{fill:'#f4f7fa'},{fill:el.getAttribute('fill')}],{
  duration:200,delay:Math.floor(i/10)*650/cols,fill:'backwards'
 })))
}
function run28(el,from,to,list){
 const road=el.ownerSVGElement.querySelector('[data-road="'+(to[0]>250?'more':'first')+'"]')
 const options={duration:810,easing:'linear'}
 list.push(el.animate([from,to].map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)'})),options))
 list.push(road.animate([{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],options))
}
