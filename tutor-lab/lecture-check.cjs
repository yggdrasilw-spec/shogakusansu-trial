const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(__dirname)
const scripts=['components','lesson','lecture-data','teaching-parts','collections','measure-parts','measures','lecture-boards'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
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
