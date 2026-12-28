// Design A. Replay the previous public entry in an isolated browser.
const {chromium}=require('playwright'), cp=require('node:child_process'),assert=require('node:assert/strict')
;(async()=>{
 const html=cp.execFileSync('git',['show','f65c0f9:docs/tutor-lab/index.html'])
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:320,height:720}})
 await p.route('**/*',r=>r.request().url()==='http://localhost/tutor-lab/'?r.fulfill({contentType:'text/html',body:html}):r.abort())
 for(const [id,sequence] of Object.entries({carry:['step','step'],division:Array(9).fill('step'),fraction:['step','step','join']})){
  await p.goto('http://localhost/tutor-lab/')
  const go=a=>p.locator('[data-act="'+a+'"]').click()
  await go('open-'+id)
  for(const a of sequence)await go(a)
  assert(await p.locator('[data-act=guide]').isVisible())
  const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu.scenes.v1')))
  const before=await read()
  await p.reload();await go('resume')
  assert.deepEqual((await read()).current,before.current)
  console.log(id,sequence.length,'steps, guide required, practice events',before.events.filter(e=>e.id===id).length,'last date updated',!!before.last[id])
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
