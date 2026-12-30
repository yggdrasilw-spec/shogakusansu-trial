// Derive a Pages version from the standalone file, with the same lesson logic.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
const home=read('docs/index.html'), output='docs/tutor-lab/index.html'
assert(home.includes(require('./lecture-data.js').length+'のお話'))
const mount=home.match(/<span data-edu-feedback="edu-app-72"[^>]*><\/span>/g)
const loader=home.match(/<script type="module" data-edu-feedback-loader [^>]*><\/script>/g)
assert.equal(mount?.length,1)
assert.equal(loader?.length,1)
assert(home.includes('href="./tutor-lab/"')&&home.includes('href="./checkup/"'))
const clips=JSON.parse(read('tutor-lab/lecture-lines.json'))
const files=Object.values(clips).map(n=>'tutor-lab/voice/'+n+'.mp3')
for(const file of files)assert(fs.statSync('docs/'+file).size>900)
const registry=require('../docs/sansu-db-links.js')
const goalLinks=Object.fromEntries(Object.entries(registry.gradeOneGoals||{}).map(([code,{topic}])=>{
 const {route,lecture,step}=registry.gradeOneGoal(code,topic)
 return [lecture,{topic,route,title:step[1]}]
}))
const lecture=read('tutor-lab/lecture.js').replace('/*GOAL_PRACTICES*/{}',()=>JSON.stringify(goalLinks)).replace('/*VOICE_FILES*/{}',()=>JSON.stringify(clips)).replace('// [[BOARDS]]',()=>['lecture-data','teaching-parts','collections','measure-parts','measures','unit-scenes','fraction-scenes','whole-scenes','group-scenes','clock-scenes','length-scenes','area-scenes','scale-scenes','place-scenes','integer-scenes','fact-scenes','pencil-scenes','quotient-scenes','exchange-parts','exchange-scenes','decimal-parts','decimal-scenes','fraction-factor-scenes','fraction-anchor-scenes','fraction-step-scenes','geometry-scenes','space-scenes','orbit-scenes','fold-scenes','solid-scenes','rate-scenes','percent-scenes','ratio-scenes','change-scenes','stats-scenes','charts-scenes','record-scenes','product-scenes','story-scenes','addgroup-scenes','take-scenes','edge-scenes','bunch-scenes','unitstep-scenes','measurelink-scenes','unitview-scenes','shapeview-scenes','roundview-scenes','tenthview-scenes','decimalview-scenes','firstshape-scenes','bigplace-scenes','linefocus-scenes','changepair-scenes','scaleview-scenes','choiceview-scenes','bandview-scenes','recordview-scenes','formula-scenes','goal-scenes','study-scenes','shape-range-scenes','sets-scenes','moves-scenes','mirror-scenes','tens-scenes','earlygoal-scenes','quantities-scenes','basis-scenes','meaning-scenes','shapecards-scenes','conditions-scenes','division-talk','lecture-boards'].map(f=>read('tutor-lab/'+f+'.js')).join('\n'))
assert(!/<\/script/i.test(lecture))
new (require('node:vm').Script)(lecture)
const html=read('tutor-lab/index.html')
 .replace('</style>',()=>read('tutor-lab/lecture.css')+'\n</style>')
 .replace('</header>','<button type="button" id="close-film" hidden>もくじ</button></header><main id="movie" hidden></main>')
 .replace('root.innerHTML=home?contents():lesson()', 'root.innerHTML=home?lecture.catalogue(contents()):lesson()+pathReturnLinks()')
 .replace('</script>', 'lecture.enter()\n</script>')
 .replace('算数ステップ｜いっしょに やってみよう','算数ステップ｜個別レッスン β版')
 .replace("script-src 'unsafe-inline';","script-src 'unsafe-inline' https://yggdrasilw-spec.github.io/sonohoka/edu-feedback/v1/ https://www.gstatic.com/firebasejs/; media-src 'self'; img-src data:; connect-src https://*.googleapis.com;")
 .replace("const root=document.querySelector('#root')",start=>read('tutor-lab/path.js')+'\n'+lecture+'\n'+start)
 .replace(/const localPreview=.*/, 'const localPreview=true')
 .replace('個別レッスン　試作版','手を うごかす 練習')
 .replace('同じ式で ちがう分け方','わり算の 2つの 分け方')
 .replace('このブラウザーに きろくします。','このブラウザーに きろくします。通常練習や 総チェックとは 別のきろくです。')
 .replace('</footer>',mount[0].replace('math-69-review1','lecture-69-review1').replace('data-edu-teacher-review="step"','data-edu-teacher-review="lecture"')+'<details><summary>おはなしの声について</summary>HTS Voice “Mei” © 2009–2013 Nagoya Institute of Technology, Department of Computer Science. <a href="https://www.mmdagent.jp/">MMDAgent Project Team</a> · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a><p>解説用に合成し、話速・高さ・音量を調整しました。</p></details></footer>')
 .replace('</body>',loader[0]+'\n</body>')
assert(html.includes('const localPreview=true')&&!html.includes('localhost'))
const manifest=JSON.parse(read('docs/manifest.json'))
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
if(process.argv.includes('--write')){
 fs.mkdirSync(path.dirname(output),{recursive:true})
 fs.writeFileSync(output,html)
 for(const key of Object.keys(manifest.files))if(key.startsWith('tutor-lab/voice/'))delete manifest.files[key]
 for(const key of [...files,'index.html','sansu-db-links.js','relearning.css','relearning-ui.js','checkup/index.html','checkup/ui.mjs','tutor-lab/index.html']){
  const data=fs.readFileSync('docs/'+key)
  manifest.files[key]={bytes:data.length,sha256:sha(data)}
 }
 manifest.files=Object.fromEntries(Object.entries(manifest.files).sort(([a],[b])=>a<b?-1:a>b?1:0))
 manifest.artifact_sha256=sha(JSON.stringify(manifest.files)+'\n')
 fs.writeFileSync('docs/manifest.json',JSON.stringify(manifest)+'\n')
}
assert.equal(read(output),html)
assert.equal(manifest.files['tutor-lab/index.html'].sha256,sha(html))
console.log('Tutor beta matches offline lesson, app 72 and current manifest')
