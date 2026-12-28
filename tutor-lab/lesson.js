// Each row is private to this lesson. No checkup bank or grade export.
const sets = {
 carry:{title:'10を つくる たしざん',sub:'あきに たまを うごかそう',demo:[8,4],guide:[7,6],
  pool:[[9,6],[6,8],[9,8],[7,9],[9,9],[5,6],[8,8],[5,9]],base:'10まで あと いくつ？',
  labels:{onesOnly:'のこりだけの 数と 同じです。10の はこも 見よう。',tenOnly:'10の はこが できたね。外の たまも 見よう。'}},
 division:{title:'同じ式で ちがう分け方',sub:'1人分と 組の数を 見くらべよう',demo:[3,4],guide:[2,3],
  pool:[[4,5,'share'],[3,6,'group'],[5,2,'share'],[4,6,'group'],[3,7,'share'],[2,5,'group'],[6,2,'share'],[5,6,'group']],
  base:'同じ数の 組を つくる',labels:{roleSwap:'何を数えるか、図で 見くらべよう。',divisorAsAnswer:'分ける数と、聞かれた数を 見くらべよう。'}},
 fraction:{title:'分母がちがう たし算',sub:'帯の区切りを そろえよう',demo:[1,2,1,5],guide:[1,3,1,6],
  pool:[[1,4,1,8],[1,3,2,9],[1,2,1,6],[1,5,1,10],[1,3,1,9],[1,4,1,6],[1,2,3,8],[1,5,1,3]],
  base:'長さを変えずに 区切る',labels:{addAcross:'分母は、1本を何等分したかを表します。帯を見直そう。',denominatorOnly:'区切りが増えたら、色のついた小片も 数え直そう。'}}
}
function model(id,row){
 if(id==='carry')return parts(row)
 if(id==='division'){
  const [d,q,mode]=row
  return {d,q,mode,unit:mode==='share'?'こ':'組'}
 }
 const [a,b,c,d]=row, m=b*d/gcd(b,d)
 return {a,b,c,d,m,answer:[a*m/b+c*m/d,m]}
}
function evaluate(id,row,raw,role){
 const p=model(id,row), value=raw.normalize('NFKC').trim()
 if(id==='fraction'){
  if(!/^\d{1,5}\/\d{1,5}$/.test(value)||!Number(value.split('/')[1]))return 'invalid'
  if(fractionAnswer(value,p))return 'correct'
  if(fractionMatch(value,[p.a+p.c,p.b+p.d]))return 'addAcross'
  if(fractionMatch(value,[p.a+p.c,p.m]))return 'denominatorOnly'
 }else{
  if(!/^\d{1,3}$/.test(value))return 'invalid'
  if(id==='carry'){
   const issue=numberIssue(p,'total',String(Number(value)))
   return !issue?'correct':['onesOnly','tenOnly'].includes(issue)?issue:'other'
  }
  if(!['share','group'].includes(role))return 'invalid'
  const matched=!checkNumber(p,'number',value)
  if(role!==p.mode)return matched?'roleSwap':'other'
  if(matched)return 'correct'
  if(+value===p.d)return 'divisorAsAnswer'
 }
 return 'other'
}
const phases=['demo','guide','solo','result','help','base','exhausted','path']
const fresh=(id)=>({id,phase:'demo',step:0,chosen:[],assisted:false,row:null,branch:false,contrast:false,role:'',input:['',''],note:''})
function nextRow(id,seen,prefer,pattern=''){
 const pool=sets[id].pool
 const candidates=pool.map((_,i)=>i).filter(i=>!seen.includes(i))
 if(id==='carry'&&pattern==='tenOnly')return candidates.find(i=>parts(pool[i]).rest>=6)??candidates[0]??null
 if(id==='fraction'&&pattern==='addAcross')return candidates.find(i=>model(id,pool[i]).m>Math.max(pool[i][1],pool[i][3]))??candidates[0]??null
 return candidates.find(i=>pool[i][2]===prefer)??candidates[0]??null
}
function register(goal,render){
 if(registry.has(goal.id)||!sets[goal.id]||typeof render!=='function')throw Error('scene contract')
 registry.set(goal.id,{...goal,...sets[goal.id],render})
}
const registry=new Map()
