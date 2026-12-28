// Specialize the December fragment contract to the four independently observable operations.
const fs=require('node:fs'), assert=require('node:assert/strict'),vm=require('node:vm')
process.chdir(__dirname)
const schema=JSON.parse(fs.readFileSync('../../sansu-tutor-design/fragment-contract.schema.json'))
const load=f=>fs.readFileSync(f,'utf8')
const {goals,sets}=vm.runInNewContext(load('goals.js')+load('lesson.js')+';({goals,sets})')
const bindings=[
 ['carry','as-add-transfer','10の空きと残りを区別する','pick fill undo','選択中 10をつくった','7＋6の下の6個から3個を移す。10と残りを合わせて確認','solo'],
 ['division','b-share','決まった人数へ同じ数ずつ配る','plate undo','1こ配る','6個を2人に3巡。1人分に注目','b-group'],
 ['division','b-group','一組分を固定し組数を数える','pick pack undo','選択中 組をつくった','6個を2個ずつ3組。全ての組に注目','solo'],
 ['fraction','c-add','幅を固定して同じ大きさの小片で足す','split join undo','操作できた 一緒に確認','1/3の各区切りを2等分し1/6と合わせる','solo']
]
const records=bindings.map(([id,topic,facet,actions,events,end,to])=>{
 const g=goals.find(x=>x.id===id)
 return {id:'lesson.'+topic+'.guide',source:{entry:'tutor-lab/figures.js',revision:'scene-v1',locator:id+'View'},
 target:{concept:g.concept,topic,facet},
 intent:{role:'operation',responsePatterns:Object.keys(sets[id].labels),focus:facet},
 when:{conditions:[topic==='b-group'?'等分の図を確認後に同じ式へ':'別例を見た後または前提から復帰'],optionalPrerequisites:[g.prerequisite.concept],returnTopic:topic},
 binding:{kind:'verified-local-function',allowedActions:actions.split(' '),observationEvents:events.split(' '),parameterSchema:JSON.stringify({start:sets[id].guide,step:topic==='b-group'?4:0,chosen:[],end,to})},
 access:{speech:'manual-local',motion:'manual-step',input:'Tab + Enter / touch / mouse'},
 evidence:{level:'simulated-execution',cannotProve:g.notProven,freshness:'never-credit'},
 rights:{status:'first-party-local-reference',thirdParty:['外部素材・音声ファイル・手書きモデルなし']}}
})
// Check the constraints present in this particular schema; not a general JSON Schema validator.
function validate(s,v){
 if(s.type==='object'){
  assert(v&&typeof v==='object'&&!Array.isArray(v))
  for(const k of s.required)assert(Object.hasOwn(v,k),k)
  for(const k of Object.keys(v)){assert(s.properties[k],k);validate(s.properties[k],v[k])}
 }else if(s.type==='array'){
  assert(Array.isArray(v)&&v.length>=(s.minItems||0))
  v.forEach(x=>validate(s.items,x))
 }else{
  assert(typeof v==='string'&&v.length>=(s.minLength||0))
  if(s.enum)assert(s.enum.includes(v),v)
 }
}
records.forEach(r=>validate(schema,r))
fs.writeFileSync('fragments.json',JSON.stringify(records,null,2)+'\n')
console.log('PASS',records.length,'fragment contracts')
