// Extract arithmetic and fixed vessel geometry only. No practice state or examples.
const fs=require('node:fs'),cp=require('node:child_process')
process.chdir(__dirname)
const hit='bd1b80aad1e05b464d043fe644de16453c9126d0'
const portfolio='91042e91d306707e1f5e31710f1f0a06f66cc294'
const read=(dir,rev,file)=>cp.execFileSync('git',['-C',dir,'show',rev+':'+file],{encoding:'utf8'}).replaceAll('\r','')
const take=(s,re)=>{const m=s.match(re);if(!m)throw Error(re);return m[1]}
const capacity=take(read(process.env.LECTURE_PRACTICE_ROOT||'../../sansu-lecture-three-return',hit,'capacity-data.js'),/(const shapes = \[[\s\S]*?const more = [^\n]+;)/)
const from=f=>read('../../sonohoka',portfolio,f+'.html')
const digits=take(from('kasa-sym'),/(function mlDigits\(ml\) \{[\s\S]*?\n    \})/)
const split=take(from('kasa_keisan'),/(let ansL = Math.floor\(resVal \/ 10\);\s*let ansDl = resVal % 10;)/)
const mean=take(from('heikin_svg'),/function handleStandardOrZeroStep[^]*?(const validValues = skipZero[^]*?const avg = Math.round[^\n]+;)/)
const source=`// CapacityData @ ${hit}
// app-8 mlDigits, app-36 unit exchange, app-129 handleStandardOrZeroStep @ ${portfolio}
const vesselMath=(()=>{
  ${capacity}
  return {shapes,common,height,more}
})()
${digits}
function litreParts(resVal){
  ${split}
  return [ansL,ansDl]
}
function readingMean(values){
  const p={values,zeroIndex:values.indexOf(null)},skipZero=p.zeroIndex!==-1
  ${mean}
  return {sum,avg,n:validValues.length}
}
`
new (require('node:vm').Script)(source)
fs.writeFileSync('measure-parts.js',source)
