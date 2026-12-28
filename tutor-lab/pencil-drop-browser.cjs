// Through the catalogue, ordinary grade-four runner, and back.
// This test uses a clean, ephemeral Chrome profile, including on Pages.
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')(),live=process.argv.includes('--live')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 if(!live)await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const base=(live?'https://yggdrasilw-spec.github.io':'http://127.0.0.1:'+server.address().port)+'/shogakusansu-trial/'
 const p=await browser.newPage({hasTouch:true,viewport:{width:320,height:720},reducedMotion:'reduce'})
 p.setDefaultTimeout(live?25000:10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 if(!live)await p.route('https://**',r=>r.abort())
 const press=async id=>p.locator('#g4next-'+id).press('Enter')
 const tap=async id=>p.locator('#g4next-'+id).tap()
 const assertProblem=async(n,d)=>{
  await p.locator('#g4next-visual').waitFor()
  assert((await p.locator('#g4next-visual').innerText()).replace(/\s/g,'').includes(n+'÷'+d),n+' missing')
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 const records=()=>p.evaluate(()=>['sansu-hitotsuzutsu-division-column-v1','sansu-runs-v1:division-column/3','sansu-hitotsuzutsu-divpen-2digits-v1'].map(k=>JSON.parse(localStorage.getItem(k))))
 const guide=async n=>{
  for(let i=0;i<7;i++)await (i%2?press('trace'):tap('trace'))
  await tap('next')
  await assertProblem(n,n===58?2:4)
 }
 await p.goto(base)
 await p.locator('a[href="./tutor-lab/"]').tap()
 await p.locator('.showgrid a[href="#watch/divpen"]').tap()
 const voice=p.locator('[data-movie=voice]')
 if(await voice.getAttribute('aria-pressed')==='true')await voice.tap()
 for(let k=1;k<10;k++)await p.locator('#filmNext').press('Enter')
 await p.locator('#follow a[href*="lecture=divpen"]').tap()
 await assertProblem(56,2)
 await guide(58)
 const field=p.locator('#g4next-value')
 const solve=async(n,d,help=false)=>{
  await assertProblem(n,d)
  const q=Math.floor(n/10/d),part=n-10*q*d,last=Math.floor(part/d)
  for(const [index,v] of [q,q*d,Math.floor(part/10),part,last,last*d,part%d].entries()){
   if(index===3&&help){
    await tap('hint')
    for(let k=0;k<3;k++)await tap('more')
    await p.locator('#g4next-help').waitFor()
    await field.fill(String(v))
    await p.reload()
    await assertProblem(n,d)
    assert.equal(await field.inputValue(),String(v))
    assert.equal((await records())[2][2].used,4)
   }
   await field.fill(String(v));await press('check')
  }
  await tap('next')
 }
 await solve(58,2,true)
 await solve(76,2)
 await solve(72,3)
 await solve(73,3)
 const [normal,runs,short]=await records()
 assert.equal(normal,null);assert.equal(runs,null)
 assert.equal(short[2].mode,'end')
 assert.deepEqual(short[2].results.map(r=>r.first.kind),['supported','independent','independent'])
 assert.equal(short[2].results[0].retry.kind,'independent')
 await p.reload()
 await p.locator('a[href*="practice=standard"]').tap()
 await assertProblem(72,3)
 await guide(101)
 await field.fill('2')
 await p.reload()
 await assertProblem(101,4)
 assert.equal(await field.inputValue(),'2')
 assert.deepEqual((await records())[2],short)
 await p.locator('a[href*="return=practice"]').tap()
 await p.locator('#follow').waitFor()
 assert.equal(new URL(p.url()).hash,'#watch/divpen')
 assert.deepEqual(errors,[])
 console.log('PASS divpen: 56, 58, restored drop, 76 retry, 72, 73, separate standard 72 to 101, return')
 }finally{await browser.close();if(!live)server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
