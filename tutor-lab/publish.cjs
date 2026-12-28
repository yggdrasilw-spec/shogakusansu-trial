// Derive a Pages version from the standalone file, with the same lesson logic.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8').replaceAll('\r','')
const home=read('docs/index.html'), output='docs/tutor-lab/index.html'
const mount=home.match(/<span data-edu-feedback="edu-app-72"[^>]*><\/span>/g)
const loader=home.match(/<script type="module" data-edu-feedback-loader [^>]*><\/script>/g)
assert.equal(mount?.length,1)
assert.equal(loader?.length,1)
assert(home.includes('href="./tutor-lab/"')&&home.includes('href="./checkup/"'))
const html=read('tutor-lab/index.html')
 .replace('算数ステップ｜いっしょに やってみよう','算数ステップ｜個別レッスン β版')
 .replace("script-src 'unsafe-inline';","script-src 'unsafe-inline' https://yggdrasilw-spec.github.io/sonohoka/edu-feedback/v1/ https://www.gstatic.com/firebasejs/; connect-src https://*.googleapis.com;")
 .replace("const root=document.querySelector('#root')",start=>read('tutor-lab/path.js')+'\n'+start)
 .replace(/const localPreview=.*/, 'const localPreview=true')
 .replace('個別レッスン　試作版','個別レッスン β版 · 3つの学習・4場面')
 .replace('同じ式で ちがう分け方','わり算の 2つの 分け方')
 .replace('このブラウザーに きろくします。','このブラウザーに きろくします。通常練習や 総チェックとは 別のきろくです。')
 .replace('</footer>',mount[0].replace('24a8c4d','path-v2')+'</footer>')
 .replace('</body>',loader[0]+'\n</body>')
assert(html.includes('const localPreview=true')&&!html.includes('localhost'))
const manifest=JSON.parse(read('docs/manifest.json'))
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
if(process.argv.includes('--write')){
 fs.mkdirSync(path.dirname(output),{recursive:true})
 fs.writeFileSync(output,html)
 for(const key of ['index.html','relearning.css','tutor-lab/index.html']){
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
