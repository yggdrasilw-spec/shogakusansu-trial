const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(__dirname)
const scripts=['components','lesson','lecture-data','teaching-parts','collections','measure-parts','measures','unit-scenes','fraction-scenes','whole-scenes','group-scenes','clock-scenes','length-scenes','area-scenes','scale-scenes','place-scenes','integer-scenes','fact-scenes','pencil-scenes','quotient-scenes','exchange-parts','exchange-scenes','decimal-parts','decimal-scenes','fraction-factor-scenes','fraction-anchor-scenes','fraction-step-scenes','geometry-scenes','space-scenes','orbit-scenes','fold-scenes','solid-scenes','rate-scenes','percent-scenes','ratio-scenes','change-scenes','stats-scenes','charts-scenes','record-scenes','product-scenes','story-scenes','addgroup-scenes','take-scenes','edge-scenes','bunch-scenes','unitstep-scenes','measurelink-scenes','unitview-scenes','shapeview-scenes','roundview-scenes','tenthview-scenes','decimalview-scenes','firstshape-scenes','bigplace-scenes','linefocus-scenes','changepair-scenes','scaleview-scenes','choiceview-scenes','bandview-scenes','recordview-scenes','formula-scenes','goal-scenes','study-scenes','shape-range-scenes','sets-scenes','moves-scenes','mirror-scenes','tens-scenes','earlygoal-scenes','quantities-scenes','basis-scenes','meaning-scenes','shapecards-scenes','conditions-scenes','division-talk','lecture-boards'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {sequence,shows,variants,mlDigits,divisionTalk}=vm.runInNewContext(scripts+';({sequence,shows,variants,mlDigits,divisionTalk})',{structuredClone})
const examples=id=>shows.find(s=>s.id===id).examples
const amounts=examples('together').map(([a,b,swap])=>swap?[b,a]:[a,b])
assert.equal(JSON.stringify(amounts),'[[3,2],[3,2],[4,2]]')
assert.equal(JSON.stringify(examples('packs').map(([s,n,l])=>s*n+l)),'[6,7,7]')
assert.equal(JSON.stringify(examples('times').map(([s,n])=>s*n)),'[6,6,12]')
const spoken=new Map()
let count=0,frames=0
for(const g of shows)for(const alt of variants[g.id]?[false,true]:[false])g.examples.forEach((value,i)=>{
 const stages=sequence(g,i,alt)
 count++;frames+=stages.length
 for(const f of stages){
  assert(f.caption&&f.spoken&&f.art&&!/undefined|NaN|Infinity/.test(f.art+f.spoken+f.caption))
  const pieces=[...f.art.matchAll(/data-piece="([^"]+)"/g)].map(m=>m[1])
  assert.equal(pieces.length,new Set(pieces).size)
  const id=crypto.createHash('sha256').update(f.spoken).digest('hex').slice(0,12)
  spoken.set(f.spoken,id)
 }
 const end=stages.at(-1)
 const pieces=(f,id)=>f.art.split('data-piece="'+id).length-1
 if(['hundredths','pointsum','growten','splitten'].includes(g.id)){
  const total=['growten','splitten'].includes(g.id)?4:3
  assert.equal(g.examples.length,total)
  assert.equal(new Set(g.examples).size,total)
  assert(variants[g.id])
  const altStages=sequence(g,i,!alt)
  assert(stages.some((s,k)=>s.art!==altStages[k]?.art))
  if(g.id==='hundredths'){
   assert([2,5,9].includes(value))
   assert(end.art.includes('0.0'+value))
   if(alt)assert(end.art.includes('translate('+(25+35*value)+' 112)'))
   else assert.equal(end.art.match(/fill="#bdeee1"/g)?.length,value)
  }else if(g.id==='pointsum'){
   assert([30,230,320].includes(value))
   assert(end.art.includes('0.2 ＋ 0.'+String(value/10).padStart(2,'0')+' ＝ 0.'+(20+value/10)))
   if(alt)assert.equal(pieces(end,'small'),20+value/10)
   else {
    assert.equal(pieces(end,'dot'),3)
    assert(stages[2].art.includes('0.2 ＝ 0.20'))
   }
  }else if(i===3){
   const up=g.id==='growten'
   assert.equal(value,up?'12':'120')
   assert(end.art.includes(up?'12 × 10 ＝ 120':'120 ÷ 10 ＝ 12'))
   for(const k of [0,1,2,3,7]){
    const coins=Array.from(stages[k].art.matchAll(/<use href="#coinYen([0-9]+)"/g),m=>Number(m[1]))
    assert.equal(coins.length,k===1||k===2?30:3)
    assert.equal(coins.reduce((a,b)=>a+b),k===0&&up||k>=3&&!up?12:120)
   }
   assert.equal(pieces(stages[5],alt?'redPoint':'slide'),alt?1:2)
  }else{
   const up=g.id==='growten',size=[24,34,4][i]
   const part='0.'+String(size).padStart(2,'0'),whole=Math.floor(size/10)+'.'+size%10
   assert.equal(value,up?part:whole)
   assert(end.art.includes(up?part+' × 10 ＝ '+whole:whole+' ÷ 10 ＝ '+part))
   assert.equal(pieces(stages[1],'cut'),10)
   assert.equal(pieces(end,'cut'),10)
   // Gold cells belong to one row or the ten matching lengths in one column.
   for(const k of [2,3]){
    const gold=(stages[k].art.match(/fill="#ffb54e"/g)||[]).length
    assert.equal(gold,(k===2)===up?size:10)
   }
   assert.equal(pieces(stages[5],alt?'redPoint':'slide'),alt?1:size>9?2:1)
  }
 }
 if(['chainadd','pastzero','tensrow','addrows'].includes(g.id)){
  const [a,b]=value
  const examples={chainadd:[[146,154],[146,153],[146,155]],pastzero:[[302,117],[300,117],[1000,117]],
   tensrow:[[12,12],[12,22],[12,32]],addrows:[[23,12],[23,13],[23,14]]}
  assert.deepEqual(Array.from(value),examples[g.id][i])
  const valueOf=counts=>counts.reduce((n,x,i)=>n+x*10**i,0)
  const moves=stages.filter(f=>f.exchange).map(f=>f.exchange)
  if(g.id==='chainadd'||g.id==='pastzero'){
   const minus=g.id==='pastzero'
   assert.equal(moves.length,minus?(a===1000?3:2):b===153?0:2)
   for(const {from,to,before,after} of moves){
    assert.equal(valueOf(before),minus?a:a+b)
    assert.equal(valueOf(before),valueOf(after))
    assert.equal(to-from,minus?-1:1)
    assert.equal(before[from]-after[from],minus?1:10)
    assert.equal(after[to]-before[to],minus?10:1)
   }
   assert(end.caption.includes(minus?a-b:a+b))
   if(b===155)assert(stages[1].spoken.includes('じゅういっこ'))
  }else{
   const tens=a*(b-b%10),first=a*(b%10)
   assert.equal(tens+first,a*b)
   assert(end.art.includes('＝ '+(g.id==='tensrow'?tens:a*b)+'<'))
   if(g.id==='addrows'&&b===14&&alt)assert(stages[3].art.includes('90 ＋ 30 ＝ 100 ＋ 20'))
  }
 }
 if(['midzero','trydigit','putback','restunit'].includes(g.id)){
  const [n,d]=value,q=Math.floor(n/d),r=n%d
  assert(r>=0 && r<d && d*q+r===n)
  const rows={midzero:[606,609,612],trydigit:[62,72,91],putback:[13,15,12],restunit:[70,80,800]}
  assert.equal(n,rows[g.id][i])
  assert.equal(d,{midzero:3,trydigit:24,putback:4,restunit:i===2?300:30}[g.id])
  const equation=n+' ÷ '+d+' ＝ '+q+(r?' あまり '+r:'')
  assert(end.art.includes('>'+equation+'<'))
  if(g.id==='midzero'){
   assert.equal(Math.floor(q/10)%10,0)
   if(!alt)for(const s of stages)assert.equal(pieces(s,'hundred')*100+pieces(s,'one'),n)
  }
  if(g.id==='trydigit'){
   const trial=alt&&n===72?2:Math.floor(n/20)
   const erase=stages.filter(s=>s.tool?.erase)
   assert.equal(erase.length,Number(trial!==q))
   if(trial<q)assert(n-d*trial>=d)
   if(trial>q)assert(d*trial>n)
   if(trial!==q)assert(erase[0].art.includes('>'+trial+' → '+q+'<'))
   if(alt&&n===72)assert(erase[0].spoken.includes('よんじゅうハチ'))
  }
  if(g.id==='putback'){
   assert(end.art.includes('>4 × 3 ＋ '+r+' ＝ '+n+'<'))
   if(alt)assert.equal(end.art.split('data-trace=').length-1,q+Number(!!r))
   else for(const s of stages)assert.equal(pieces(s,'bead'),n)
  }
  if(g.id==='restunit'){
   const unit=d/3
   assert.equal((n/unit%3)*unit,r)
   assert(stages[4].art.includes('>'+unit+' × '+r/unit+' ＝ '+r+'<'))
   if(!alt)for(const s of stages)assert.equal(pieces(s,'unit')*unit,n)
  }
 }
 // The notation, exchange direction and narration are specific to these
 // lessons. A new operand pair needs a deliberate review of those steps.
 if(['addpen','subpen','mulpen','divpen'].includes(g.id)){
  const [a,b]=value
  const displayed=(f,x,y,n)=>assert(f.art.includes('x="'+x+'" y="'+y+'"')&&
   f.art.match(new RegExp('<text [^>]*x="'+x+'" y="'+y+'"[^>]*>([^<]*)<'))?.[1]===String(n),g.id+' '+i+' at '+x+','+y)
  const expected={addpen:[[27,15],[27,13],[27,12]],subpen:[[42,17],[40,17],[140,70]],
   mulpen:[[16,2],[15,2],[14,2]],divpen:[[52,2],[54,2],[53,2]]}
  assert.deepEqual(Array.from(value),expected[g.id][i])
  if(g.id==='divpen'){
   const q=Math.floor(a/b)
   if(!alt)for(const f of stages)assert.equal(pieces(f,'share'),a)
   displayed(end,331,32,Math.floor(q/10))
   displayed(end,372,32,q%10)
   displayed(end,372,195,a%b)
   assert(stages[5].art.includes('>10 ＋ '+a%10+' ＝ '+(10+a%10)+'<'))
  }else{
   const ans=g.id==='subpen'?a-b:g.id==='mulpen'?a*b:a+b
   displayed(end,321,166,Math.floor(ans/10))
   displayed(end,365,166,ans%10)
   if(g.id==='subpen'){
    const factor=i===2?10:1
    displayed(stages[2],365-(i===2?44:0),53,10+a/factor%10)
    if(alt)displayed(end,56,86,Math.floor(ans/(factor*10))*10*factor)
   }else{
    if(!alt)for(const f of stages)assert.equal(pieces(f,'rod')+pieces(f,'unit'),ans)
    if(i<2)displayed(stages[2],321,53,1)
    else assert(!end.art.includes('x="321" y="53"'))
   }
  }
 }
 if(g.id==='twos'){
  const n=[3,5,6][i]
  assert.equal(value,n)
  for(const f of stages){
   const k=pieces(f,'coach')
   assert.equal(alt?f.art.split('width="58" height="42"').length-1:pieces(f,'rider'),alt?k:2*k)
  }
  assert.equal(pieces(stages.at(-3),'coach'),n-1)
  assert.equal(pieces(stages.at(-2),'coach'),n)
  assert(stages.at(-2).art.includes('>'+2*(n-1)+' ＋ 2<'))
  assert(end.art.includes('>2 × '+n+' ＝ '+2*n+'<'))
 }
 if(g.id==='gridstep'){
  const [r,k]=[[2,4],[3,4],[3,5]][i]
  assert(end.art.includes('>'+r*(k-1)+' ＋ '+r+' ＝ '+r*k+'<'))
  if(alt)assert.deepEqual(Array.from(stages,f=>pieces(f,'gem')),[r,(k-1)*r,k*r,k*r])
  else for(const [idx,col] of [[1,k-1],[2,k]]){
   const f=stages[idx]
   assert(f.art.includes('data-piece="tableSlot" transform="translate('+(34+61*col)+' '+(31+51*(r-1))+')"'))
   for(let row=2;row<=3;row++)for(let j=1;j<=5;j++){
    const cell=f.art.split('x="'+(34+61*j)+'" y="'+(40+51*(row-1))+'"')[1]
    assert(cell&&cell.split('</text>')[0].endsWith('>'+row*j))
   }
  }
 }
 if(g.id==='inverse'){
  const [s,k]=[[3,4],[4,3],[3,2]][i],n=s*k
  if(!alt)for(const f of stages)assert.equal(pieces(f,'counter'),n)
  for(let j=1;j<=k;j++){
   assert(stages[j].art.includes('>'+s+' × '+j+' ＝ '+s*j+'<'))
   if(alt)assert.equal(stages[j].art.split('data-trace=').length-1,j)
  }
  assert(end.art.includes('>'+n+' ÷ '+s+' ＝ '+k+'<'))
  assert(end.art.includes('>'+s+' × '+k+' ＝ '+n+'<'))
 }
 if(g.id==='meeting'){
  const b=[2,4,6][i],m=[6,12,6][i]
  assert.equal(value,b)
  assert(end.art.includes('>最小公倍数 は '+m+'<'))
  for(let d=0;d<=12;d++){
   if(!alt)for(const [y,step] of [[79,3],[134,b]])assert.equal(end.art.includes('data-piece="mark'+y+'-'+d+'"'),d%step===0)
   if(d>0&&d<m)assert(d%3||d%b)
  }
  if(alt)for(const size of [3,b])assert.equal(end.art.split('width="'+(27*size-4)+'" height="34"').length-1,12/size)
  assert.deepEqual(Array.from(stages.slice(3,-1),f=>Number(f.art.split('data-piece="scan" transform="translate(')[1].split(' ')[0])),(i===1?[3,6,9,12]:[3,6]).map(d=>53+27*d))
 }
 if(g.id==='parity'){
  const n=[6,7,0][i]
  assert.equal(value,n)
  assert(end.caption.includes(i===1?'奇数':'偶数'))
  if(!alt)for(const stage of stages)assert.equal(pieces(stage,'marble'),n)
  else assert.equal(end.art.split('data-trace=').length-1,[3,4,0][i])
 }
 if(g.id==='multiple'){
  const [size,total]=[[3,9],[3,12],[4,12]][i]
  const steps=total/size
  for(let k=alt?0:1;k<=steps;k++){
   const f=stages[k-(alt?0:1)]
   assert(f.art.includes('>'+size+' × '+k+' ＝ '+size*k+'<'))
   if(alt)assert.equal(f.art.split('data-trace=').length-1,k)
   else assert.equal(pieces(f,'bead'),k*size)
  }
  assert(end.caption.includes(steps+'番目'))
 }
 if(g.id==='divisor'){
  const size=[3,5,4][i],q=[4,2,3][i],r=[0,2,0][i]
  for(const stage of stages)assert.equal(alt?stage.art.split('width="30" height="47"').length-1:pieces(stage,'divBall'),12)
  assert(end.art.includes('>'+size+'<')||r)
  assert.equal(end.art.split(alt?'#ffe4ab':'#ffb54e').length-1,r)
  assert.equal(end.caption.includes('ではない'),r!==0)
  assert.equal(end.art.split(alt?'data-trace=':'#d5f4eb').length-1,q)
 }
 if(g.id==='greatest'){
  const b=[12,10,9][i],best=[4,2,1][i]
  assert.equal(value,b)
  assert(end.art.includes('最大公約数 は '+best))
  if(alt){
   const rows=[75,131].map(y=>[...end.art.matchAll(/<text [^>]+>/g)].filter(m=>m[0].includes('y="'+(y+9)+'"')).map(m=>Number(end.art.slice(m.index+m[0].length).split('<')[0])))
   assert.deepEqual(rows[0],[1,2,4,8])
   assert.deepEqual(rows[1],[[1,2,3,4,6,12],[1,2,5,10],[1,3,9]][i])
   assert.equal(end.art.split('stroke-width:4').length-1,3-i)
  }else{
   for(const stage of stages)assert.equal(stage.art.split('width="27" height="34"').length-1,8+b)
   for(const [k,d] of [8,4,2,1].slice(0,2+i).entries()){
    const f=stages[k+2]
    assert.equal(f.art.split('#ffdc95').length-1,b%d)
    assert.equal(f.art.split('stroke-width:4').length-1,8/d+Math.floor(b/d))
   }
  }
 }
 if(['hundred','emptyplace','hundredrest','thousand'].includes(g.id)){
  const labels=f=>[...f.art.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map(m=>m[1])
  if(g.id==='hundred'){
   const expected=[90,100,120][i]
   for(const f of stages){
    assert.equal(pieces(f,'ten')*10,expected)
    if(!alt)assert.equal(f.art.split('stroke-width="1.2"').length-1,9*value)
   }
   assert(labels(end).includes('ぜんぶで '+expected))
   assert.equal(labels(end).includes('100'),i!==0)
   assert.equal(labels(end).includes('20'),i===2)
   if(!alt)for(let k=0;k<value;k++)assert(end.art.includes('data-piece="ten'+k+'" transform="translate('+(k<10?39+k*12:205+k*15)+' 53)"'))
  }
  if(g.id==='emptyplace'||g.id==='thousand'){
   const v=(g.id==='emptyplace'?[235,205,250]:[1023,1203,2203])[i]
   assert.equal(v,value)
   if(alt===(g.id==='thousand')){
    const digits=String(v).split('')
    for(const f of stages)digits.forEach((d,j)=>assert.equal(pieces(f,'card'+j+'-'),Number(d)))
    const placed=[...end.art.matchAll(/<text [^>]*y="190"[^>]*>(\d)<\/text>/g)].map(m=>m[1])
    assert.deepEqual(placed,digits)
   }else{
    if(g.id==='thousand')for(const f of stages){
     assert.equal(pieces(f,'sheet')*100+Number(labels(f).at(labels(f).indexOf('のこり')+1)),v)
    }
    else for(const f of stages){
     const amounts=[...f.art.matchAll(/data-piece="overlay(\d+)"/g)].map(m=>+m[1])
     assert.equal(amounts.reduce((a,b)=>a+b,0),v)
    }
    assert(labels(end).at(-1).endsWith('＝ '+v))
   }
  }
  if(g.id==='hundredrest'){
   const v=[312,412,402][i],boxes=[3,4,4][i],rest=[12,12,2][i]
   assert.equal(v,value)
   assert.equal(100*boxes+rest,v)
   if(alt)assert.equal(pieces(end,'finger'),1)
   else for(const f of stages){
    assert.equal(pieces(f,'packet'),boxes)
    assert.equal(labels(f).filter(x=>x==='10').length*10+labels(f).filter(x=>x==='1').length,rest)
   }
   assert.equal(labels(end).at(-1),100*boxes+' ＋ '+rest+' ＝ '+v)
  }
 }
 if(g.id==='interval'){
  const [a,b]=value
  assert.deepEqual([a,b],[[0,40],[20,60],[22000,30000]][i])
  assert.equal(pieces(end,'gap'),4)
  for(let k=0;k<4;k++){
   const segment=end.art.split('data-piece="gap'+k+'"')[1].split('</g>')[0]
   assert(segment.includes('translate('+(62+69*k)+' 49)'))
   assert(segment.includes('>'+(b-a)/4+'</text>'))
  }
  if(!alt)for(let k=1;k<=4;k++)assert.equal(stages[k].art.split('data-trace="hop').length-1,k)
  assert(end.art.includes((b-a)+' ÷ 4 ＝ '+[10,10,2000][i]))
 }
 if(g.id==='offset'){
  const [a,b,step]=value
  assert.equal((b-a)*step,[3,3,30][i])
  for(const [k,f] of stages.entries()){
   const start=alt&&k>=2?0:a
   assert(f.art.includes('data-piece="tape" transform="translate('+(40+40*start)+' 60)"><rect x="0" y="0" width="120"'))
   for(let t=0;t<9;t++)assert(f.art.includes('x="'+40*t+'" y="54"')&&f.art.includes('>'+t*step+'</text>'))
  }
  assert(end.art.includes(b*step+' − '+a*step+' ＝ '+[3,3,30][i]+'cm'))
 }
 if(g.id==='needle'){
  const [step,mark]=value,answer=[150,300,450][i]
  assert.equal(step*mark,answer)
  assert(stages[2].art.includes(4*step+' ÷ 4 ＝ '+step+'g'))
  for(const [k,f] of stages.entries()){
   if(!alt||!k)assert(f.art.includes('rotate('+[270,270,330][i]+')'))
   else assert(f.art.includes('data-piece="finger" transform="translate('+[200,200,126][i]+' 85)'))
  }
  const arcs=stages.map(f=>f.art.split('data-trace="arc').length-1)
  if(!alt)assert.equal(arcs.join(),mark===9?'0,4,1,1':'0,4,1,1,2')
  assert(end.caption.endsWith(answer+'g。'))
 }
 if(g.id==='kilo'){
  assert(end.art.includes(['1000g ＝ 1kg','1300g ＝ 1kg 300g','2300g ＝ 2kg 300g'][i]))
  for(const f of stages){
   const count=alt?f.art.split('width="14" height="38"').length-1:pieces(f,'mass')
   assert.equal(count*100,value)
  }
 }
 if(['pace','patch','squareunit','rectangle'].includes(g.id)){
  for(const f of stages)assert(!/[?？]|こたえよう/.test(f.caption)&&!/[a-z²]/i.test(f.spoken))
  const rects=(f,key)=>Array.from(f.art.matchAll(/data-piece="([^"]+)" transform="translate\(([\d.]+) ([\d.]+)\)"><rect x="0" y="0" width="([\d.]+)" height="([\d.]+)"/g),
   ([,id,x,y,w,h])=>({id,x:+x,y:+y,w:+w,h:+h})).filter(a=>a.id.startsWith(key))
  if(g.id==='pace'){
   const [n,u]=value
   assert.equal(n*u,[180,240,240][i])
   for(let j=1;j<=n;j++){
    const blocks=rects(stages[j],'block')
    assert.equal(blocks.length,alt?1:n)
    assert(blocks.every(t=>t.w===u))
    assert.equal(blocks[alt?0:j-1].x,68+u*(j-1))
   }
   assert.equal(rects(end,'block').length,alt?1:n)
   if(!alt&&i===2)assert.equal(rects(end,'small').reduce((a,t)=>a+t.w,0),n*u)
  }else if(g.id==='patch'){
   for(const f of stages){
    for(const [side,count] of [[0,5],[1,value]]){
     const tiles=rects(f,'patch'+side+'-')
     assert.equal(tiles.length,count)
     assert.equal(new Set(tiles.map(t=>[t.x,t.y].join())).size,count)
     assert(tiles.every(t=>t.w===30&&t.h===30))
    }
   }
   const left=rects(end,'patch0-'),right=rects(end,'patch1-')
   const pairs=left.filter(t=>right.some(r=>t.y===r.y&&r.x-t.x===(alt?187:64)))
   assert.equal(pairs.length,Math.min(5,value))
   assert.equal(end.art.split('>●<').length-1,Math.abs(5-value))
   assert(end.caption.includes(value===5?'おなじ':value===4?'ひだり':'みぎ'))
  }else if(g.id==='squareunit'){
   const [w,h,missing]=value,n=w*h-missing,tiles=rects(end,'unit')
   assert.equal(tiles.length,n)
   assert(tiles.every(t=>t.w===45&&t.h===45))
   if(missing)assert(!tiles.some(t=>t.id==='unit'+(w-1)))
   if(alt)tiles.forEach((t,k)=>assert.equal(t.x,tiles[0].x+k*t.w))
   assert(end.caption.includes(n+'cm²'))
  }else{
   const [w,h]=value
   for(let k=1;k<stages.length-1;k++)assert.equal(rects(stages[k],'square').length,k*(alt?h:w))
   const tiles=rects(end,'square')
   assert.equal(tiles.length,w*h)
   assert.equal(new Set(tiles.map(t=>t.x)).size,w)
   assert.equal(new Set(tiles.map(t=>t.y)).size,h)
   assert(tiles.every(t=>t.w===t.h&&t.w===37))
   assert(end.art.includes((alt?h:w)+' × '+(alt?w:h)+' ＝ '+w*h+'cm²'))
  }
 }
 if(['align','copy','centimetre','millimetre'].includes(g.id)){
  const group=(f,id)=>f.art.split('data-piece="'+id+'"')[1].split('</g>')[0]
  const x=(f,id)=>Number(group(f,id).match(/translate\((\d+)/)[1])
  const width=s=>Number(s.match(/width="(\d+)"/)[1])
  for(const f of stages)assert(!/[?？]|こたえよう/.test(f.caption)&&!/[a-z]/i.test(f.spoken))
  if(g.id==='align'||g.id==='copy'){
   const [a,b]=value
   assert(end.caption.includes(a===b?'おなじ':a>b?'うえが ながい':'したが ながい'))
   if(g.id==='align'){
    const unit=width(group(end,'upper'))/a
    for(const f of stages){
     assert.equal(width(group(f,'upper')),a*unit)
     assert.equal(width(group(f,'lower')),b*unit)
    }
    assert.equal(x(end,'upper')+(alt?a*unit:0),x(end,'lower')+(alt?b*unit:0))
    if(!alt&&i===0)assert(x(stages[0],'lower')+b*unit>x(stages[0],'upper')+a*unit)
   }else{
    for(const f of stages)for(const key of ['shelfA','shelfB'])assert.equal(group(f,key),group(end,key))
    const dist=width(group(end,'shelfA'))
    assert.equal(width(group(end,'shelfB'))*a,dist*b)
    assert.equal(x(stages[2],'carrier'),x(end,'shelfA'))
    assert.equal(x(end,'carrier'),x(end,'shelfB'))
    for(const f of stages.slice(2)){
     const proxy=group(f,'carrier')
     if(alt)assert.equal(width(proxy),dist)
     else{
      assert(width(proxy)>dist)
      assert(proxy.includes('M0 -15 L0 15')&&proxy.includes('M'+dist+' -15 L'+dist+' 15'))
     }
    }
   }
  }else if(g.id==='centimetre'){
   const [n,delta]=value
   const start=+end.art.match(/<rect x="(\d+)"/)[1],unit=width(end.art)/n
   assert(end.caption.includes(n+'cm'))
   if(alt){
    assert.equal(pieces(end,'pieceCm'),n)
    for(let k=0;k<n;k++)assert.equal(x(end,'pieceCm'+k),start+unit*k)
   }else{
    assert.equal(x(stages[0],'scale'),start+delta)
    assert.equal(x(end,'scale'),start)
    assert.equal(x(end,'lowerTip'),start+width(end.art))
    assert.equal((group(end,'scale').match(/<text /g)||[]).length,5)
   }
  }else{
   const [cm,extra]=[Math.floor(value/10),value%10]
   assert(end.caption.includes(cm+'cm'+(extra?' '+extra+'mm':'')))
   if(alt){
    assert.equal((end.art.match(/<rect /g)||[]).length,value)
    assert.equal((end.art.match(/>10mm</g)||[]).length,cm)
   }else{
    const ticks=Array.from(group(end,'scale').matchAll(/M(\d+) 0 L\d+ (\d+)/g),m=>[+m[1],+m[2]])
    assert.equal(ticks.length,31)
    ticks.forEach(([p,h],j)=>{
     assert.equal(p*value,width(end.art)*j)
     assert.equal(h,j%10===0?32:j%5===0?23:13)
    })
    assert.equal((end.art.match(/fill="#ffda92"/g)||[]).length,extra)
   }
  }
 }
 if(['hands','hours','seconds','elapsed'].includes(g.id)){
  assert(!stages.some(f=>/[？?]|こたえよう|えらぼう/.test(f.caption)))
  const check=(f,h,m)=>{
   const angle=role=>+f.art.match(new RegExp('data-hand="'+role+'" data-from="[^"]+" data-to="([^"]+)"'))[1]
   assert.equal(angle('minute')%360,m*6)
   assert.equal(angle('hour')%360,(60*h+m)/2)
  }
  if(g.id==='hands'){
   const [h,m]=value
   check(stages[0],h,0);check(end,h,m)
   assert(end.caption.includes(h+'じ'+(m?'はん':'')))
   assert.equal(end.art.split('<circle r="98"').length-1,alt?2:1)
  }else if(g.id==='elapsed'){
   const [from,to]=value,span=10*60+to-(9*60+from)
   assert(end.caption.includes(span+'分'))
   if(alt){
    const lengths=[...end.art.matchAll(/ 87 h(\d+)/g)].map(m=>Number(m[1]))
    assert.deepEqual(lengths,[9*(60-from),9*to])
   }else{
    check(stages[0],9,from);check(stages[1],10,0);check(end,10,to)
   }
  }else{
   const sec=g.id==='seconds',lap=sec?'分':'時間',unit=sec?'秒':'分'
   const rounds=Math.floor(value/60),tail=value%60
   assert(end.art.includes('>'+(sec&&rounds===2?value+unit:rounds+lap+(tail?tail+unit:''))+'<'))
   assert.equal(end.art.split('>60'+unit+'<').length-1,rounds)
   if(alt&&sec)assert.equal(end.art.split(' r="6" fill=').length-1,value)
   else if(alt)assert.equal((end.art.split('>15<').length-1)*15,value)
   else if(sec)assert(end.art.includes('data-to="'+(value*6)+'"'))
   else check(end,8+rounds,tail)
  }
 }
 if(['integers','reduce','common','order'].includes(g.id)){
  assert(!stages.some(f=>/[？?]|こたえよう|えらぼう/.test(f.caption)))
  assert(stages.some(f=>f.transfer&&f.art.includes('data-end-label')))
  const words=({art})=>Array.from(art.matchAll(/<text [^>]*>([^<]+)<\/text>/g),m=>m[1])
  const [n,d,p,e]=value
  const widths=(f,color)=>Array.from(f.art.matchAll(/<rect [^>]*width="([0-9.]+)" height="[0-9.]+" fill="(#[0-9a-f]+)"/g)).filter(m=>m[2]===color).map(m=>+m[1])
  if(g.id==='integers'){
   assert.deepEqual(words(end).slice(-4),[n,'＝',n*d,d].map(String))
   if(alt)assert.equal(end.art.split('q'+(168/d/2)+' -56').length-1,n*d)
   else assert.equal([...widths(end,'#7ed9c5'),...widths(end,'#ffd178')].reduce((a,b)=>a+b),168*n)
  }
  if(g.id==='reduce'){
   const divisor=Math.max(...Array.from({length:n},(_,i)=>i+1).filter(x=>!(n%x||d%x)))
   for(const f of stages)assert.deepEqual(widths(f,'#7ed9c5'),[320*n/d])
   assert.deepEqual(words(end).slice(-5),[n,d,'＝',n/divisor,d/divisor].map(String))
   assert.equal(stages.filter(f=>f.transfer).length,d===8?2:1)
   if(n===3)assert(words(stages[2]).includes('6 ÷ 3 ＝ 2'))
  }
  if(g.id==='common'){
   const lcm=Array.from({length:d*e},(_,i)=>i+1).find(v=>!(v%d||v%e))
   const fraction=(x,y)=>end.art.includes('x="'+x+'" y="'+y+'"')
   assert(fraction(38,38)&&fraction(38,119))
   const labels=words(end)
   assert.deepEqual(labels.slice(-3,-1),[String(p*lcm/e),String(lcm)])
   assert.deepEqual(labels.slice(n*lcm/d,n*lcm/d+2),[String(n*lcm/d),String(lcm)])
   if(alt)assert.equal(words(stages[2]).filter(t=>t===String(lcm)).length,2)
   else for(const f of stages){
    assert.deepEqual(widths(f,'#7ed9c5'),[288*n/d])
    assert.deepEqual(widths(f,'#ffd178'),[288*p/e])
   }
  }
  if(g.id==='order'){
   const delta=n*e-p*d
   assert.deepEqual(words(end).slice(-5),[n,d,delta===0?'＝':delta>0?'＞':'＜',p,e].map(String))
   if(alt)assert.equal(end.art.split('q25 50').length-1,p)
   else assert.deepEqual(widths(end,'#ffd178'),[288*p/e])
  }
 }
 if(['milli','tenths','parts','point'].includes(g.id)){
  assert(!stages.some(f=>/[？?]|こたえよう|えらぼう/.test(f.caption)))
  assert(stages.some(f=>f.transfer))
  const text=(f,v)=>f.art.includes('>'+v+'<')
  const fills=(f,col)=>f.art.split('fill="'+col+'"').length-1
  const depths=f=>[...f.art.matchAll(/height="([\d.]+)" fill="#69c9f0"/g)].map(m=>Number(m[1]))
  if(g.id==='milli'){
   assert.equal(JSON.stringify(examples(g.id)),'[1,5,10]')
   for(const f of stages)assert.deepEqual(depths(f),alt?Array(value).fill(54):[14*value])
   assert(stages.some(f=>text(f,value+' dL ＝ '+value*100+' mL')))
   if(value===10)assert(text(end,'1 L ＝ 1000 mL'))
  }
  if(g.id==='tenths'){
   assert.equal(JSON.stringify(examples(g.id)),'[1,4,10]')
   const q=String(value/10)
   if(alt){
    assert.equal(fills(end,'#7ed9c5'),value)
    assert(text(end,q+' m'))
   }else{
    assert.deepEqual(depths(end),[14*value])
    assert(text(end,value+' dL ＝ '+q+' L'))
   }
  }
  if(g.id==='parts'){
   const [n,d]=value
   assert.equal(JSON.stringify(examples(g.id)),'[[1,4],[3,4],[3,5]]')
   const fig=d===5?stages.at(-2):end
   assert.equal(fills(fig,'#ffd178'),n)
   assert(text(fig,n)&&text(fig,d))
   if(alt)assert.equal(fig.art.split('A65 65').length-1,d)
   else assert.equal(fig.art.split('width="'+340/d+'"').length-1,d)
   if(d===5)assert.equal(fills(end,'#ffd178'),6)
  }
  if(g.id==='point'){
   assert.equal(JSON.stringify(examples(g.id)),'[2,5,8]')
   const mark=30+34*value
   const atMark=end.art.split('<text text-anchor="middle" x="'+mark+'"').slice(1).map(s=>s.split('>')[1].split('<')[0])
   assert.deepEqual(atMark.sort(),[String(value/10),String(value),'10'].sort())
   assert.equal(alt?fills(end,'#7ed9c5'):end.art.split('q17 -37').length-1,value)
   const anchor=alt?'d="M'+mark+' 76 L'+mark+' 140"':'cx="'+mark+'" cy="113"'
   assert(stages.slice(-3).every(f=>f.art.includes(anchor)))
  }
 }
 if(['farther','join','redivide'].includes(g.id)){
  assert(!stages.some(f=>/[？?]|こたえよう|えらぼう/.test(f.caption)))
  const numbers=f=>[...f.art.matchAll(/<text [^>]*>([0-9]+)<\/text>/g)].map(t=>+t[1])
  const [a,b,d]=value
  const countArt=(f,s)=>f.art.split(s).length-1
  if(g.id==='farther'){
   assert.deepEqual([a,b,d],[[1,3,5],[4,3,5],[3,3,5]][i])
   assert(end.art.includes('>'+['＜','＞','＝'][i]+'<'))
   assert.deepEqual(numbers(end).slice(-4),[a,d,b,d])
   assert.equal(countArt(end,alt?'q30 -49':'fill="#ffd178"'),alt?a+b:a)
   if(!alt)assert.equal(countArt(end,'fill="#7ed9c5"'),b)
   for(const [j,n] of [a,b].entries()){
    const x=76+n*300/d,y=49+77*j
    assert(end.art.includes(alt?'translate('+x+' '+y+')':'M'+x+' '+(y-25)+' L'+x+' '+(y+25)))
   }
  }
  if(g.id==='join'){
   assert.deepEqual([a,b,d],[[1,2,6],[2,1,6],[2,4,6]][i])
   const total=a+b
   assert.deepEqual(numbers(end).slice(-6),[a,d,b,d,total,d])
   assert.equal(end.art.includes('>＝ 1<'),total===d)
   if(alt)assert.equal(countArt(end,'q28 -63'),total)
   else{
    const slices=f=>[...f.art.matchAll(/data-piece="slice\d+" transform="translate\((\d+) (\d+)\)"/g)].map(m=>[+m[1],+m[2]])
    for(const [index,row] of [[-3,100],[-2,45],[-1,45]]){
     assert.deepEqual(slices(stages.at(index)),Array.from({length:b},(_,j)=>[32+(j+(row===45?a:0))*336/d,row]))
     assert.equal(countArt(stages.at(index),'fill="#7ed9c5"'),a)
    }
   }
  }
  if(g.id==='redivide'){
   const [n,den,k]=value
   assert.deepEqual([n,den,k],[[1,3,2],[1,3,3],[2,3,3]][i])
   assert.deepEqual(numbers(end).slice(-4),[n,den,n*k,den*k])
   const filled=f=>f.art.match(/<rect [^>]*fill="#ffd178"[^>]*>/)[0]
   for(const f of stages){
    assert.equal(filled(f),filled(end))
    assert(filled(f).includes('width="'+324*n/den+'"'))
   }
   assert.equal(countArt(end,'stroke-dasharray="7 4"'),(k-1)*(alt?1:den))
   assert.deepEqual(numbers(end).slice(0,-4),Array.from({length:n*k},(_,j)=>j+1))
  }
 }
 if(['ribbon','boundary','unbundle','quotient'].includes(g.id)){
  const nums=f=>[...f.art.matchAll(/<text [^>]*>(\d+)<\/text>/g)].map(m=>Number(m[1]))
  const hits=(f,text)=>f.art.split(text).length-1
  const where=(f,id)=>f.art.match(new RegExp('data-piece="'+id+'" transform="translate[(]([0-9.]+) ([0-9.]+)[)]"')).slice(1).map(Number)
  assert(!stages.some(f=>/[？?]|こたえよう|えらぼう/.test(f.caption)))
  if(g.id==='ribbon'){
   const [start,n]=value
   assert.deepEqual([start,n],[[0,2],[2,2],[2,3]][i])
   for(const [j,f] of stages.entries()){
    assert.equal(where(f,'strip')[0],35+66*(j&&!alt?0:start))
    assert(f.art.includes('width="'+66*n+'" height="32"'))
   }
   assert.deepEqual(nums(end).slice(-2),[n,5])
   assert.equal(hits(end,alt?'q33 -48':'fill="#7ed9c5"'),n)
  }
  if(g.id==='boundary'){
   assert.equal(value,3+i)
   const classified=value===5?stages.at(-2):end
   if(value===5){
    assert.deepEqual(nums(end).slice(-5),[5,4,1,1,4])
    assert(end.caption.includes('帯分数'))
   }
   assert.deepEqual(nums(classified).slice(-3),[value,4,1])
   assert(classified.art.includes('>'+['＜','＝','＞'][i]+'<'))
   assert(classified.caption.includes(i?'仮分数':'真分数'))
   if(alt)assert.equal(where(end,'tip'+value)[0],32+value*42)
   else assert.equal(hits(end,'fill="#7ed9c5"')+hits(end,'fill="#ffd178"'),value)
  }
  if(g.id==='unbundle'){
   const [whole,left]=value,total=[4,5,8][i]
   assert.deepEqual([whole,left],[Math.floor(total/3),total%3])
   assert.deepEqual(nums(end).slice(-5),[whole,left,3,total,3])
   if(alt)assert(stages.every(f=>Math.abs(where(f,'tip'+total)[0]-32-336*total/9)<.01))
   else{
    assert.equal(hits(end,'fill="#7ed9c5"'),3*whole)
    assert.equal(hits(end,'fill="#ffd178"'),left)
   }
  }
  if(g.id==='quotient'){
   const [n,d]=value
   assert.deepEqual([n,d],[[1,2],[3,2],[3,4]][i])
   assert.deepEqual(nums(end).slice(-2),[n,d])
   assert(end.art.includes('>'+n+' ÷ '+d+' ＝<'))
   if(alt){
    const area=f=>[...f.art.matchAll(/width="(\d+)" height="(\d+)" fill="#69c9f0"/g)].map(m=>m[1]*m[2])
    const total=n*46*40
    assert.deepEqual(area(stages[0]),[total])
    assert.deepEqual(area(end),Array(d).fill(total/d))
    assert.equal(hits(stages[1],'data-flow="in"'),d)
    assert.equal(hits(stages[1],'data-flow="out"'),1)
   }else{
    assert.equal(pieces(end,'shareCut'),n)
    for(let j=0;j<n;j++){
     assert.deepEqual(where(end,'shareCut'+j),[182+j*132/d,80])
     assert.equal(where(stages[1],'shareCut'+j)[0],142-132/d)
    }
   }
  }
 }
 if(g.id==='pour'){
  const [a,b]=value
  assert.equal(b,2)
  assert(a/20>b/64)
  assert(end.caption.includes(['い が おおい','おなじ かさ','あ が おおい'][i]))
  if(alt)assert.equal(pieces(end,'cup'),a+b)
  else{
   assert.equal(stages.filter(f=>f.transfer).length,2)
   for(const [side,f] of stages.filter(f=>f.transfer).entries()){
    const levels=[...f.art.matchAll(/data-flow="(out|in)"[^>]*><rect [^>]*width="([\d.]+)" height="([\d.]+)"/g)]
    assert.equal(levels.length,2)
    for(const [,,w,h] of levels)assert(Math.abs(w*h/1.7-234*value[side])<.001)
    assert(Math.abs(levels[0][2]*levels[0][3]-levels[1][2]*levels[1][3])<.001)
   }
  }
 }
 if(g.id==='litre'){
  const quantities=[[1,1,9],[9,10,10],[10,12,12]][i]
  stages.forEach((f,j)=>{
   const label=[...f.art.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].at(-1)[1]
   const qty=quantities[j]
   const [l,dl]=mlDigits(qty*100)
   assert.equal(l*10+dl,qty)
   assert(label.startsWith(qty+' dL'))
   if(label.includes('＝'))assert.equal(label,qty+' dL ＝ 1 L'+(qty>10?' 2 dL':''))
   if(j||i){
    const levels=[...f.art.matchAll(/height="([\d.]+)" fill="#69c9f0"/g)]
    assert.equal(levels.reduce((s,m)=>s+Number(m[1]),0),qty*(alt?37:14))
   }
  })
 }
 if(g.id==='mean'){
  const n=value.filter(x=>Number.isFinite(x)).length
  const sum=value.reduce((s,v)=>s+(v??0),0)
  assert.equal(sum,12)
  assert(end.art.includes(sum+' ÷ '+n+' ＝ '+sum/n))
  for(const f of stages)if(f.art.includes('data-piece="page'))assert.equal(pieces(f,'page'),sum)
  assert.equal(end.art.includes('>なし<'),n===2)
 }
 if(g.id==='together'){
  const [a,b]=value
  assert(stages.every(f=>pieces(f,'fruit')===a+b))
  assert(end.caption.includes((a+b)+'こ。'))
  assert(stages[2].caption.includes((a+1)+'こめ'))
 }
 if(g.id==='packs'){
  const [size,groups,left]=value,total=size*groups+left
  assert(stages.every(f=>pieces(f,'button')===total))
  assert.equal(stages.length,1+groups+left)
  assert(end.art.includes('ぜんぶで '+total+'こ'))
 }
 if(g.id==='times'){
  const [each,n]=value
  assert.equal(pieces(stages[0],'food'),each)
  assert.equal(pieces(end,'food'),n*each)
  assert.equal(pieces(end,'plate'),n)
  const labels=[...end.art.matchAll(/<text [^>]*>([^<]+)<\/text>/g)].map(x=>x[1])
  assert.deepEqual(labels.slice(-5),[String(each),'×',String(n),'＝',String(n*each)])
  if(alt)assert.equal(pieces(stages[1],'cell'),each)
 }
 if(g.id==='carry')assert(end.caption.includes(String(value[0]+value[1]))||end.art.includes('＝ '+(value[0]+value[1])))
 if(g.id==='division'){
  for(const f of stages)assert.equal(pieces(f,'seed'),value[0]*value[1])
  assert(end.caption.includes(value[1]+'は'))
 }
 if(g.id==='fraction'){
  const [a,b,c,d]=value
  const m=Array.from({length:b*d},(_,i)=>i+1).find(n=>!(n%b||n%d))
  assert(end.caption.includes(m+'分の'+(a*m/b+c*m/d)))
  assert.equal(pieces(end,alt?'tile':'piece'),m*c/d)
 }
 if(g.id==='compare')assert(end.caption.includes(value[0]===value[1]?'おなじ':value[0]>value[1]?'りんご':'なし'))
 if(g.id==='bundle')assert(stages.every(f=>pieces(f,'stick')===value))
 if(g.id==='match')assert.equal(pieces(end,'mark'),value)
 if(g.id==='count')assert(end.art.includes(value+'こ'))
 if(g.id==='ten')assert.equal(pieces(end,'gold'),10-value)
})
const amiLines=new Set()
for(const value of examples('division')){
 const talk=divisionTalk(value),[d,q]=value
 assert.equal(talk.length,9)
 for(const [i,f] of talk.entries()){
  assert(f.caption&&f.spoken&&!/NaN|undefined/.test(f.art))
  assert.equal(f.speaker,[0,4,8].includes(i)?'ami':'guide')
  if(i<8)assert.equal((f.art.match(/data-piece="seed/g)||[]).length,d*q)
  if(i===3)assert(f.art.includes('1人分は '+q+'こ'))
  if(i===7)assert(f.art.includes(q+'組 できた'))
  if(i===8)assert(f.art.includes(d*q+' ÷ '+d+' ＝ '+q))
  if(f.speaker==='ami'){
   assert(!spoken.has(f.spoken)||amiLines.has(f.spoken))
   amiLines.add(f.spoken)
  }
  spoken.set(f.spoken,crypto.createHash('sha256').update((f.speaker==='ami'?'ami-v1:':'')+f.spoken).digest('hex').slice(0,12))
 }
}
assert.deepEqual(new Set(require('./division-ami.json')),amiLines)
console.log({count,frames,clips:spoken.size,dialogueExamples:2})
if(process.argv.includes('--write'))fs.writeFileSync('lecture-lines.json',JSON.stringify(Object.fromEntries(spoken),null,2)+'\n')
else assert.deepEqual(require('./lecture-lines.json'),Object.fromEntries(spoken))
