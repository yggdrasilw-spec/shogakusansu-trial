// Run in tutor-lab with LECTURE_PRACTICE_ROOT set. Derive only the pure
// column arithmetic, not any state, graded exercise, controls or user record.
const fs=require('fs'),path=require('path'),cp=require('child_process'),assert=require('assert/strict')
const dir=process.env.LECTURE_PRACTICE_ROOT||'../../sansu-lecture-17-practice'
const read=(p,ref)=>cp.execFileSync('git',['-C',p,'show',ref],{encoding:'utf8',maxBuffer:1e7})
const source=read(dir,'e83533c:written-data.js')
const plan=source.slice(source.indexOf('  const digit ='),source.indexOf('  function phases(')).trimEnd()
const table=read('../../suji-ninshiki','8d1f63b:kakezan.html')
const line=table.split('\n').map(x=>x.trim()).find(x=>x.startsWith('const startCol = currentCols - partial.length - row;'))
assert(line && plan.includes('function plan(p)'))
const data=['// Authored teaching assets. Regenerate with node extract-exchange.cjs --write.',
'// WrittenData.plan, sansu-hitotsuzutsu e83533c.',
'const paperPlan=(()=>{',plan,'  return plan','})()',
'// kakezan.html buildTable, suji-ninshiki 8d1f63b. Column 0 is the leftmost cell.',
'function rowStart(currentCols,partial,row){','  '+line,'  return startCol','}',''].join('\n')
const file=path.join(__dirname,'exchange-parts.js')
if(process.argv.includes('--write'))fs.writeFileSync(file,data)
else assert.equal(fs.readFileSync(file,'utf8').replaceAll('\r',''),data)
