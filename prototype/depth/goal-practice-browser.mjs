import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)('playwright');

const hit=process.env.HITOTSU_REPO;
import {hitotsuRevision,reviewed} from './anchor-acceptance.mjs';
const ref=process.env.HITOTSU_REVIEW_SHA||hitotsuRevision;
assert.match(ref,/^[a-f0-9]{40}$/);
const git=(...args)=>execFileSync('git',['-C',hit,...args],{maxBuffer:96e6});
const b=await chromium.launch({channel:'chrome'});
try{
 const p=await b.newPage({viewport:{width:390,height:840},hasTouch:true,serviceWorkers:'block'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(60000);

 const files=git('ls-tree','--name-only',ref).toString().split('\n').filter(x=>/\.(js|mjs|css|json|html)$/.test(x));
 const raw=execFileSync('git',['-C',hit,'cat-file','--batch'],{input:files.map(f=>ref+':'+f+'\n').join(''),maxBuffer:96e6});
 let offset=0;const assets=new Map();
 for(const f of files){
   const eol=raw.indexOf(10,offset),size=Number(raw.toString('ascii',offset,eol).split(' ').at(-1));
   assert.ok(Number.isInteger(size));assets.set(f,raw.subarray(eol+1,eol+1+size));offset=eol+size+2
 }
 await p.context().route('https://**/*',route=>{
   const {pathname}=new URL(route.request().url());
   const f=pathname.replace(/^\/sansu-hitotsuzutsu\//,'')||'index.html';
   if(!assets.has(f))return route.abort();
   return route.fulfill({body:assets.get(f),contentType:({css:'text/css',html:'text/html',json:'application/json'})[f.split('.').at(-1)]||'text/javascript'})
 });

 const screen=async()=> (await p.locator('body').innerText()).replace(/\s+/g,' ');
 const shot=async name=>{if(process.env.CHECKUP_SCREEN_DIR)await p.screenshot({path:process.env.CHECKUP_SCREEN_DIR+'/'+name+'.png'})};
 const open=async path=>{await p.goto('https://yggdrasilw-spec.github.io/'+path);if(path.includes('#rounding/'))await p.locator('#g4next-trace,#g4next-value').first().waitFor();else if(/#(?:stat-study-steps|stat-questions|fair-study-plan|stat-record-analysis)\//.test(path))await p.locator('.lesson-panel h3').first().waitFor();else if(path.includes('#circle/'))await p.getByRole('button',{name:'横から',exact:true}).waitFor();else await p.locator('.keep-move,#measure-attr-act-0,#measure-attr-tool-capacity,#pbox-answer,#pbox-step,#subcheck-restore,#subcheck-formula-2').first().waitFor()};


for(const {topic,routes} of Object.values(reviewed))for(const route of routes){
 const row=assets.get('db-links.js').toString().split('\n').find(line=>line.includes('["'+route+'"'));
 assert.ok(row?.includes('"'+topic+'"'),route);
 const key=route.replace('/','-');
 await open('sansu-hitotsuzutsu/?topic='+topic+'#'+route);
 console.log(key,(await screen()).slice(0,205));await shot('q-'+key);
 if(route.startsWith('keep')){
  const count=await p.locator('button.keep-move').count();
  assert.ok(count>0);
  for(let i=0;i<count;i++)await p.locator('button.keep-move').first().tap();
  await p.locator('#keep-show').press('Enter');
  assert.match(await screen(),/おなじ/);console.log(key,count,(await screen()).slice(0,135));
  const widths=await p.locator('.keep-stone').evaluateAll(x=>x.map(y=>y.offsetWidth));
  console.log(key,'widths',widths);
  if(Math.min(...widths)<0.9*Math.max(...widths)){
   console.warn('KEEP: initial and final stone widths differ');
   if(process.env.REQUIRE_EQUAL_STONES)process.exitCode=1;
  }
 }else if(route.startsWith('parentheses')){
  if(route.endsWith('/1')){
   for(const n of [5,3]){
    for(let k=0;k<n;k++)await p.getByRole('button',{name:n===5?'のこりへ 1まい':'赤に 1まい',exact:true}).tap();
    await p.locator('#pbox-step').tap();
   }
   await p.locator('#pbox-begin').waitFor();
   assert.match(await screen(),/青は 4まい/);
  }else{
   await p.locator('#pbox-answer').fill('６');
   await p.locator('#pbox-check').tap();
   await p.locator('#pbox-next').waitFor();
  }
  console.log(key,(await screen()).slice(0,220));
 }else if(route.startsWith('subtraction')){
  const press=id=>p.locator('#subcheck-'+id).tap();
  if(route.endsWith('/1')){
   await press('restore');await press('example-next');await press('restore');
   await p.locator('#subcheck-begin').waitFor();
   assert.match(await screen(),/25/);
  }else{
   await press('formula-2');await press('check');
   await p.locator('#subcheck-answer').fill('63');await press('check');
   await press('no');await press('check');
   await p.locator('#subcheck-next').waitFor();
   const result=(await screen()).normalize('NFKC');
   // A successful rejection should not end by affirming the false equation.
   if(/62\s*[−-]\s*25\s*=\s*38/.test(result)&&!(/37/.test(result)&&/63/.test(result))){
    console.warn('REFLECT: rejected equation remains without restored sum and correction');
    if(process.env.REQUIRE_CORRECTED_SUM)process.exitCode=1;
   }
  }
  console.log(key,(await screen()).slice(0,215));
 }else if(route.startsWith('rounding/')){
  if(route.endsWith('/15'))await p.locator('#g4next-trace').tap()
  else await p.locator('#g4next-value').fill('1')
  assert.equal(await p.locator('.g4measure-product-range').count(),1)
 }else if(route.startsWith('what')){
  const click=id=>p.locator('#measure-attr-'+id).tap();
  if(await p.locator('#measure-attr-tool-capacity').isVisible())await click('tool-capacity');
  const solo=route.endsWith('/2');
  for(const [i,n] of (solo?[6,5]:[4,3]).entries())for(let j=0;j<n;j++)await click('act-'+i);
  if(solo){
    await click('pick-0');await click('check');
    await p.locator('#measure-attr-next').waitFor()
  }else await p.locator('#measure-attr-begin').waitFor();
  console.log(key,(await screen()).slice(0,215));
 }else if(/^(?:stat-study-steps|stat-questions|fair-study-plan|stat-record-analysis)\//.test(route)){
  const before=await screen()
  const btn=p.locator('button[id^="study-"],button[id^="statq-"],button[id^="fair-"],button[id^="analysis-"]').first()
  await btn.tap()
  assert.ok((await screen())!==before||await btn.getAttribute('aria-pressed')==='true',route)
 }else{
  await p.getByRole('button',{name:'横から',exact:true}).tap();
  assert.ok(await p.locator('[data-view=side]').count()>0);
 }
 await shot('q-'+key+'-after');
}
assert.deepEqual(errors,[])
}finally{await b.close()}
