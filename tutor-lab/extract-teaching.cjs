// Copy only deterministic geometry and decomposition from first-party tools.
const cp=require('node:child_process'),fs=require('node:fs')
process.chdir(__dirname)
const source='91042e91d306707e1f5e31710f1f0a06f66cc294'
const code=name=>cp.execFileSync('git',['-C','../../sonohoka','show',source+':'+name+'.html'],{encoding:'utf8'}).replaceAll('\r','')
const read=(name,re)=>{const m=code(name).match(re);if(!m)throw Error(name);return m[1].trim()}
const dots=read('dot-kazoe-finger',/(function getLocalDots[\s\S]*?)\} else if \(pattern === 'square'/)
const qty=read('1000_dots',/function updatePlaceValue\(value\) \{[\s\S]*?(const tens =[\s\S]*?const ones = value % 10;)/)
const compare=read('1nen_first_kazu_gainen',/function cmp\(\)[^\n]*?(const na=p\.a\[1\].*?d=na-nb;)/)
const ten=read('1nen_first_kazu_gainen',/function ten\(\).*?TY.map\((a=>\[a,10-a\])\)/)
const result=`// sonohoka ${source}
// dot-kazoe-finger.getLocalDots (single rows), 1000_dots.updatePlaceValue,
// 1nen_first_kazu_gainen.cmp/ten. No game controls, storage, or network.
${dots}
  }
  return pts
}
function readTens(value){
  ${qty}
  return {tens,ones}
}
function pairCounts(p){${compare} return {na,nb,need,d}}
const splitTen=${ten}
`
new (require('node:vm').Script)(result)
fs.writeFileSync('teaching-parts.js',result)
