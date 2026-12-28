const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(__dirname)
const scripts=['components','lesson','lecture-data','teaching-parts','collections','measure-parts','measures','unit-scenes','fraction-scenes','lecture-boards'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {sequence,shows,variants,mlDigits}=vm.runInNewContext(scripts+';({sequence,shows,variants,mlDigits})',{structuredClone})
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
  assert(f.caption&&f.spoken&&f.art&&!/undefined|NaN|Infinity/.test(f.art))
  const pieces=[...f.art.matchAll(/data-piece="([^"]+)"/g)].map(m=>m[1])
  assert.equal(pieces.length,new Set(pieces).size)
  const id=crypto.createHash('sha256').update(f.spoken).digest('hex').slice(0,12)
  spoken.set(f.spoken,id)
 }
 const end=stages.at(-1)
 const pieces=(f,id)=>f.art.split('data-piece="'+id).length-1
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
console.log({count,frames,clips:spoken.size})
if(process.argv.includes('--write'))fs.writeFileSync('lecture-lines.json',JSON.stringify(Object.fromEntries(spoken),null,2)+'\n')
else assert.deepEqual(require('./lecture-lines.json'),Object.fromEntries(spoken))
