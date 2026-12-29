// Offline review sheets. No learner state, no recording, no remote resources.
import {cases} from './anchor-cases.mjs';
import {writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {join} from 'node:path';

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function cell(s){
 const image=(text,width,h,shape)=>'<svg role="img" aria-label="'+text+'" width="'+width+'" height="'+h+'" viewBox="0 0 '+width+' '+h+'">'+shape+'</svg>';
 if(/^●+$/.test(s))return image('たま '+s.length+'こ',22*s.length,22,
  [...s].map((_,i)=>'<circle cx="'+(11+i*22)+'" cy="11" r="9" fill="#165d73"/>').join(''));
 if(s==='○')return image('円',48,60,'<circle cx="24" cy="30" r="20" fill="#e9f5ff" stroke="#163753" stroke-width="2"/>');
 if(s==='▯')return image('たてながの 四角',48,60,'<rect x="4" y="2" width="40" height="56" fill="#e9f5ff" stroke="#163753" stroke-width="2"/>');
 return escape(s)
}
function table(q){
 const header=['G5B3PLAN','G5B3ANALYZE','G3B3SPHERE'].includes(q.code);
 return '<table>'+q.rows.map((row,i)=>'<tr>'+row.map((s,j)=>{
  const tag=header&&i===0?'th scope="col"':j===0?'th scope="row"':'td';
  return '<'+tag+'>'+cell(s)+'</'+tag.split(' ')[0]+'>'
 }).join('')+'</tr>').join('')+'</table>'
}
function card(q){
 return '<article id="'+q.id+'"><small>'+q.id+'</small><h2>'+escape(q.ask)+'</h2>'+table(q)+
 (q.options.length?'<ul>'+q.options.map(s=>'<li>'+escape(s)+'</li>').join('')+'</ul>':'<p>こたえ　□ '+q.unit+'</p>')+
 '<details><summary>答えと見取りの注意</summary><b>'+escape(q.key)+q.unit+'</b><p>'+escape(q.why)+'</p><p>先生へ　'+escape(q.limit)+'</p></details></article>'
}
const html=`<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>10目標の確認例｜教材レビュー用</title><style>
body{background:#edf4f2;color:#163753;font:1.1rem/1.65 system-ui,sans-serif;margin:12px}main{max-width:58rem;margin:auto}
section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,22rem),1fr));gap:14px;margin-bottom:1rem}
article{padding:16px;background:white;border-radius:14px;overflow-wrap:anywhere;break-inside:avoid}
h1{font-size:1.35rem}h2{font-size:1.15rem;margin:.5rem 0 1rem}small{color:#246354;font-weight:700}
table{border-collapse:collapse;width:100%}td,th{border:1px solid #91aaba;padding:7px;text-align:center}
th{background:#eaf5fc}svg{vertical-align:middle;max-width:100%}
li{margin:6px 0}ul{padding-left:1.35rem}summary{cursor:pointer;min-height:44px;color:#126451;padding-top:8px}
details{border-top:1px solid #ccdada}details p{margin:.6rem 0}
</style><main><h1>10目標の確認例</h1><p>教材レビュー用・採点なし。必要な例だけを選びます。答えや見本を見た後は、同じ内容を自力の記録に使いません。</p>
${cases.filter((_,i)=>!(i%2)).map((q,i)=>'<section>'+card(q)+card(cases[2*i+1])+'</section>').join('')}</main></html>`;
const folder=process.env.CHECKUP_SCREEN_DIR;
if(folder)writeFileSync(join(folder,'anchor-review.html'),html);
else process.stdout.write(html);
if(process.argv.includes('--chrome')){
 const {chromium}=createRequire(import.meta.url)('playwright');
 const b=await chromium.launch({channel:'chrome'});
 try{
  const p=await b.newPage({hasTouch:true});
  await p.setContent(html);
  assert.equal(await p.locator('article').count(),20);
  assert.equal(await p.getByRole('img').count(),9);
  await p.keyboard.press('Tab');await p.keyboard.press('Enter');
  assert.equal(await p.locator('details[open]').count(),1);
  await p.keyboard.press('Enter');
  for(const w of [320,390,1366]){
   await p.setViewportSize({width:w,height:800});
   for(const open of [true,false]){
    await p.evaluate(val=>document.querySelectorAll('details').forEach(x=>x.open=val),open);
    assert.deepEqual(await p.evaluate(()=>[document.documentElement,...document.querySelectorAll('article,table,td')].filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>el.tagName)),[]);
   }
   if(folder)for(const code of ['KEEP','G3B3SPHERE','G5B3PLAN'])await p.locator('#REVIEW-'+code+'-2').screenshot({path:join(folder,'card-'+code+'-'+w+'.png')});
  }
 }finally{await b.close()}
}
