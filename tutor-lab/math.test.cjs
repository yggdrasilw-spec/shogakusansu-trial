const assert=require('node:assert/strict'), test=require('node:test'), fs=require('node:fs'), vm=require('node:vm')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const {sets,build,evaluate,model,nextRow}=vm.runInNewContext(['components.js','goals.js','lesson.js'].map(read).join('\n')+';({sets,build,evaluate,model,nextRow})',{structuredClone})
for(const [id,{demo,guide,pool}] of Object.entries(sets)){
 test(id+' no reused items or worked answers',()=>{
  const keys=[demo,guide,...pool].map(row=>id==='carry'?[...row].sort().join('+'):id==='division'?row.slice(0,2).join(':'):[row.slice(0,2).join('/'),row.slice(2).join('/')].sort().join('+'))
  assert.equal(new Set(keys).size,10)
  let seen=[]
  while(seen.length<8){const i=nextRow(id,seen);assert(!seen.includes(i));seen.push(i)}
  assert.equal(nextRow(id,seen),null)
  const value=r=>id==='carry'?r[0]+r[1]:id==='division'?r[1]:r[0]/r[1]+r[2]/r[3]
  for(const item of pool)for(const exposed of [demo,guide])assert(Math.abs(value(item)-value(exposed))>1e-8)
 })
 for(const row of pool)test(id+' '+row.join(','),()=>{
  const [a,b,c,d]=row
  if(id==='fraction'){
   for(let n=0;n<44;n++)for(let m=1;m<=44;m++)assert.equal(evaluate(id,row,n+'/'+m)==='correct',n*b*d===m*(a*d+b*c))
   assert.equal(evaluate(id,row,'2/0'),'invalid')
   assert.equal(evaluate(id,row,(a+c)+'/'+(b+d)),'addAcross')
   assert.equal(evaluate(id,row,(a+c)+'/'+model(id,row).m),'denominatorOnly')
  }else if(id==='division'){
   for(let n=0;n<=40;n++)for(const mode of ['share','group'])assert.equal(evaluate(id,row,String(n),mode)==='correct',n===b&&mode===c)
   assert.equal(evaluate(id,row,String(a),c),'divisorAsAnswer')
   assert.equal(evaluate(id,row,String(b),c==='share'?'group':'share'),'roleSwap')
  }else{
   for(let n=0;n<=40;n++)assert.equal(evaluate(id,row,String(n))==='correct',n===a+b)
   assert.equal(evaluate(id,row,'10'),'tenOnly')
   assert.equal(evaluate(id,row,String(a+b-10)),'onesOnly')
  }
  for(const v of ['','3.0','a','1/','-1'])assert.equal(evaluate(id,row,v),'invalid')
 })
}
test('frames conserve quantity and group membership',()=>{
 for(const [d,q] of [sets.division.demo,sets.division.guide])for(const topic of ['b-share','b-group']){
  const frames=build({topic,parameters:{d,q}},'lesson').frames
  for(let i=0;i<=q;i++){
   const {objects,groups}=frames[i]
   assert.equal(new Set(objects.map(x=>x.id)).size,d*q)
   assert.equal(groups.length,topic==='b-share'?d:i)
   for(let j=0;j<groups.length;j++)assert.equal(objects.filter(x=>x.group===j).length,topic==='b-share'?i:d)
  }
 }
 for(const [a,b] of [sets.carry.demo,sets.carry.guide]){
  const frames=build({topic:'as-add-transfer',parameters:{a,b}},'lesson').frames
  assert.equal(frames[1].objects.filter(o=>o.x<290).length,10)
  assert.equal(frames[1].objects.filter(o=>o.x>=290).length,a+b-10)
 }
})
test('HTML contains the current resources and no external runtime',()=>{
 const h=read('index.html')
 for(const f of ['style.css','components.js','goals.js','lesson.js','figures.js','screen.js'])assert(h.includes(read(f)),f)
 assert(!/<iframe|<script src|fetch\(|XMLHttpRequest|firebase/i.test(h))
})
