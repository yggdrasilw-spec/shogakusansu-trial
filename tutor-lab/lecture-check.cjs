const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(__dirname)
const scripts=['components','lesson','lecture-data','teaching-parts','lecture-boards'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const {sequence,shows,variants}=vm.runInNewContext(scripts+';({sequence,shows,variants})',{structuredClone})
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
