// Run with --published --write for the two pinned repositories. The normal
// unit run uses the local registers and does not require a second checkout.
import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {bank} from './catalog.mjs';
import {guide,beginCheck,gaps,scopeNote,evidenceAxes,reviewedStops} from './island-model.mjs';
import {childPilot} from './choice-flow.mjs';
import registry from '../../docs/sansu-db-links.js';
import {days} from './engine.mjs';
const pinned='252d9ab78e523a419138b54977ca2fd014b57576';
const hit='034bd0da3889c2ae457bbe157685dc928ecab7ef';
const file=f=>new URL(f,import.meta.url);
const local=f=>readFileSync(file(f),'utf8');
const root=fileURLToPath(file('../../'));
const git=(cwd,...args)=>execFileSync('git',['-C',cwd,...args],{encoding:'utf8',maxBuffer:64e6}).trim();
const {graph}=JSON.parse(local('catalog.json'));
const time=1800000000000;
const grades=Array.from({length:6},(_,i)=>childPilot(bank,i+1,graph));
const bad=new Set(['correct-overlap','shared','unmatched']);
function inventory(pin){
 const source=path=>pin?git(root,'show',pinned+':'+path):local('../../'+path);
 if(pin){
   const repo=process.env.HITOTSU_REPO;
   assert.ok(repo,'Set HITOTSU_REPO to the practice checkout');
   const db=git(repo,'rev-parse',hit+':db-links.js');
   for(const rev of [pinned,'HEAD'])assert.equal(git(root,'rev-parse',rev+':docs/sansu-db-links.js'),db);
   assert.equal(git(root,'rev-parse',pinned+':prototype/depth/catalog.json'),git(root,'rev-parse','HEAD:prototype/depth/catalog.json'))
 }
 const html=source('docs/tutor-lab/index.html');
 const reg=JSON.parse(source('prototype/depth/island-links.json'));
 // Test the candidate's exercise registers with the pinned film batch.
 // This exercises the two repaired practice links before publication.
 const localReg=JSON.parse(local('island-links.json'));
 for(const c of ['ADDSWAP','G3B2KM'])reg[c].practice=localReg[c].practice;
 const index=new Map(source('tutor-lab/LECTURE-COVERAGE.tsv').trim().split(/\r?\n/).slice(1).map(line=>{
   const fields=line.split('\t');return [fields[0],fields[9]?.split(/\s*／\s*/).filter(Boolean)||[]]
 }));
 for(const f of bank.families){
   assert.deepEqual(index.get(f.target),reg[f.code].films||[],f.code);
   for(const id of reg[f.code].films||[]){
     assert.match(id,/^[a-z0-9_-]+$/);
     assert.ok(new RegExp("['\"]"+id+"['\"]\\s*,\\s*['\"]"+f.target+"['\"]").test(html),id)
   }
 }
 return reg
}
function stepFor(f,g){
 if(!g.practice)return '';
 const [href,name]=g.practice,url=new URL(href),id=url.hash.slice(1);
 assert.equal(url.origin+url.pathname,'https://yggdrasilw-spec.github.io/sansu-hitotsuzutsu/');
 const owned=registry.gradeOneGoal?.(f.code,f.target);
 const topic=owned?.topic||f.topic;
 if(owned)assert.equal(id,owned.route);
 assert.equal(url.searchParams.get('topic'),topic);
 assert.equal(url.searchParams.get('via'),'map');
 assert.ok(registry.exerciseSteps.some(([k,t,...topics])=>k===id&&t===name&&topics.includes(topic)),f.code+' '+id);
 return id
}
function returnPath(p,f,a){
 const c=f.code;
 // Synthetic learner explicitly confirms a worked example. Exposure alone
 // must never generate a repair pair.
 a.events.push({type:'practice',source:'map-support',offset:a.log.length,c,at:time+3});
 const launch=guide(p,a,c,{},'help',time+4);
 assert.equal(launch.route,'pair',c);
 beginCheck(p,a,c,time+4);
 const ids=[],forms=[];
 for(const dt of [5,6,days+7]){
   if(dt>days)beginCheck(p,a,c,time+dt);
   const task=p.plan(a,time+dt),q=p.q(task.id);
   assert.equal(task.stage,dt>days?'later':'repair');
   assert.equal(q.target,f.target,c);
   assert.ok(!a.log.some(r=>r.id===task.id));
   const r=p.answer(a,q.id,q.answer,'',time+dt);
   assert.equal(r.kind,'correct',q.id);
   ids.push(q.id);forms.push(q.choices?'選択':'記入')
 }
 return {ids:ids.join(' → '),forms:forms.join(' → ')}
}
const normalize=x=>String(x??'').replace(/[\t\r\n]+/g,' ').trim();
export function audit(pin=false){
 const reg=inventory(pin),rows=[],missing=[];
 const n={families:bank.families.length,lectures:Object.values(reg).flatMap(x=>x.films||[]).length,reviewed:0,linked:0,pairs:0,notGraded:0,skipped:0};
 const all=new Set(),handled=new Set();
 for(const f of bank.families){
   const c=f.code,q=f.items[0],p=grades[(f.grade||6)-1],entry=reg[c];
   assert.equal(graph.find(x=>x.code===c).concept,f.target);
   assert.ok(evidenceAxes.get(c));assert.equal(q.target,f.target);
   assert.equal(p.grade(q.id,q.answer,'').kind,'correct');
   const hypotheses=f.hypotheses||String(f.models||'').split('／');
   // A family-wide model can describe a different story than this item.
   const candidate=c==='WORDOP'?['赤と青を合わせず差を選択','二つの色の個数を掛ける式を選択']:hypotheses;
   const v=guide(p,p.start(),c,entry,'unknown',time),base=stepFor(f,v);
   if(!v.watch||!base||!f.grade)missing.push([c,f.target,f.topic,v.watch?.[0],base,
     !f.grade?'学年別の対象外':!entry.films?'登録なし':!v.watch?'課題と異なるため留保':'あり',
     c==='G5B3ANALYZE'?'グラフ選択のみ。前日差・割合・平均の選択は未対応':!entry.practice?'登録なし':gaps[c]||'あり',!v.watch&&!base?'地図から外部案内なし':'片方のみ']);
   // Distinct IDs alone can conceal repeated problems. Compare wording,
   // options and numerical content too (same stem with new graph records is OK).
   const seen=new Set();
   for(const item of [q,...f.items.slice(4,7),...f.retryPair||[]]){
     const fingerprint=JSON.stringify([item.prompt.replace(/\s/g,''),item.display,item.labels,item.args,item.answer,item.speedTask?.records]);
     assert.ok(!seen.has(fingerprint),item.id);seen.add(fingerprint)
   }
   let returns;
   for(const [k,value] of Object.entries(q.predictions)){
     const a=p.start(true,'wide',time);
     let r;
     if(f.grade){
       beginCheck(p,a,c,time);r=p.answer(a,q.id,value,'',time+1);
       if(a.offer)p.decide(a,'later',time+2)
     }else r=p.grade(q.id,value,'');
     const flag=r.kind==='correct'?'correct-overlap':r.matches.length>1?'shared':r.matches[0]===k?'single':'unmatched';
     n[flag]=(n[flag]||0)+1;
     const g=guide(p,a,c,entry,f.grade?r.kind:'outside',time+2);
     if(bad.has(flag)||!f.grade)assert.equal(g.specific,false,c);
     if(g.specific){assert.equal(flag,'single');n.reviewed++;handled.add(c)}
     if(g.watch)assert.ok(entry.films.includes(g.watch[0]));
     const step=stepFor(f,g);const probe=a.focus.map(t=>t.id).join(',');
     if(f.grade&&!returns&&r.kind==='wrong'){
       returns=returnPath(p,f,structuredClone(a));n.pairs++;
     }
     if(!f.grade)n.notGraded++;
     if(f.grade&&r.kind==='wrong'&&(step||g.watch))n.linked++;
     if(!f.grade||r.kind==='correct')n.skipped++;
     const eligible=f.grade&&r.kind==='wrong';
     rows.push([c,f.target,f.topic,evidenceAxes.get(c),q.id,q.edition||0,k,value,candidate[Number(k.slice(1))-1]||'未分離',flag,
       eligible?g.specific?'回答別':g.watch||step?'系列共通':'外部保留':'対象外',
       eligible?g.watch?.[0]:'',eligible?step:'',eligible?g.action:'',eligible?g.why:'',probe,
       eligible?returns?.ids:'',eligible?returns?.forms:'',scopeNote(c)]);
     all.add(c)
   }
 }
 n.rows=rows.length;n.specificFamilies=handled.size;n.missing=missing.length;
 assert.equal(all.size,bank.families.length);assert.equal(evidenceAxes.size,all.size);
 const table=(header,records)=>[header,...records].map(row=>row.map(normalize).join('\t')).join('\n')+'\n';
 return {n,ledger:table('系列 概念ID topic 代表の観点 代表ID 版 枝 応答例 系列の仮説 照合 案内の粒度 講義ID 練習ID 推奨 見直し候補 保留中の枝 支援申告後の自力別問と後日 形式 証拠の限界'.split(' '),rows),
   gaps:table('系列 概念ID topic 採用講義 採用練習 講義状況 練習状況 現状'.split(' '),missing)}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const pin=process.argv.includes('--published'),result=audit(pin);
 if(process.argv.includes('--write')){
   assert.ok(pin);
   writeFileSync(file('routes-evidence.tsv'),result.ledger);
   writeFileSync(file('routes-gaps.tsv'),result.gaps)
 }
 console.log(result.n)
}
