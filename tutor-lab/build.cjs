// Build from pinned first-party functions. Never read or include a learner record.
const fs=require('node:fs'), path=require('node:path'), cp=require('node:child_process'), assert=require('node:assert/strict')
process.chdir(__dirname)
const sources={
 trial:['..','78bb32701706d511322dda686a6cffabf7117e66'],
 app:['../../sansu-g1-content-audit','5a4d749f0420da9154dcdd97cff4ad7a594425de'],
 db:['../../sansu-title-sync-db','720dae31557dda91bcbea7b08524b9eb771a5e08'],
 portfolio:['../../sonohoka','51404ccb8d3fd8747e6a7f56462c47d3f7f92d0f']
}
function source(repo,name){
 const [dir,sha]=sources[repo]
 return cp.execFileSync('git',['-C',dir,'show',sha+':'+name],{encoding:'utf8',maxBuffer:12e6}).replaceAll('\r','')
}
function cut(repo,name,start,end){
 const raw=source(repo,name), a=raw.indexOf(start), b=raw.indexOf(end,a)
 assert(a>=0 && b>a,name)
 return '// '+repo+' '+sources[repo][1]+' '+name+'\n'+raw.slice(a,b).trim()+'\n'
}
const g='grade-five-division-fraction.js'
const core=[
 "const {build,gcd}=(()=>{\n"+cut('trial','docs/meaning-motion.js','const topics=', 'let animations=')+"return {build,gcd}\n})()",
 cut('app','carry-data.js','const parts =','return { title, stages'),
 cut('app','division-data.js','const roles =','const share ='),
 cut('app','division-data.js','const total =','const phases ='),
 cut('app','division-data.js','const parseNumber =','function checkEquation'),
 cut('app','division-data.js','function checkNumber','return {title,roles'),
 cut('portfolio','warizan-imi-anime.html','function getCompareGroupCols','function renderCompareCard'),
 cut('app','grade-five-ratio-data.js','function fractionMatch','return {courses,texts,variant,fractionMatch'),
 'const ratio={fractionMatch}\n',
 'function act(s,action,m){\n'+cut('app',g,'if(action.startsWith("split-"))','if(action.startsWith("digit-"))')+'}\n',
 'function check(item,s){\n'+cut('app',g,'if(item.control==="frac-split") return s.factor===','const warnings='),
 cut('app',g,'function fractionAnswer','return {isTask,draw')
].join('\n')
fs.writeFileSync('components.js',core)
const read=f=>fs.readFileSync(f,'utf8')
const graph=JSON.parse(source('db','concept-map/index.json'))
const pilot=JSON.parse(read('../../sansu-tutor-design/pilot-contract.json')).lessons
const entries=pilot.map(({id,objective,prerequisite,cues,notProven})=>{
 const {concept,topic}=objective
 assert(graph.edges.some(e=>e.source===prerequisite.concept&&e.target===concept&&e.type===prerequisite.edge))
 for(const t of [topic,...(id==='division'?['b-group']:[])])
  assert(source('trial','WORKED-EXAMPLE-ASSETS.tsv').includes('\t'+t+'\t'+concept+'\t'))
 return {id,...objective,prerequisite,cues,notProven}
})
fs.writeFileSync('goals.js','const goals = '+JSON.stringify(entries,null,2)+'\n')
const script=['components.js','goals.js','lesson.js','figures.js','screen.js'].map(read).join('\n')
assert(!/<\/script/i.test(script))
new (require('vm').Script)(script)
const html=read('shell.html').replace('/*style*/',()=>read('style.css')).replace('/*logic*/',()=>script)
fs.writeFileSync('index.html',html)
console.log('Offline HTML',Buffer.byteLength(html),'bytes, checked DB edges and practice topics')
