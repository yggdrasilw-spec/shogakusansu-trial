import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {DAY,equalValue,create,transition} from '../checkup/engine.mjs';
import {finalRows,ledger} from './neutral-audit.mjs';
import {supplements} from './neutral-probes.mjs';
import {inspectAnchors,teacherTable} from './neutral-index.mjs';
import {optionalCheck,broad,reviewPlan,offer,fromHistory,start,restore,student,answer,feedback,advance} from './neutral-routes.mjs';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
const family=code=>bank.families.find(f=>f.code===code);
test('remaining 78 anchors are distinct from the reviewed 94 and confer no waiver',()=>{
 assert.equal(ledger.length,172);assert.equal(new Set(ledger.map(r=>r.code)).size,172);
 assert.equal(finalRows.length,78);
 for(const r of finalRows){
   assert.equal(r.id,family(r.code).items[0].id);
   assert.ok(r.skill&&r.alternative&&r.test&&!r.calibrated&&!r.defer)
 }
});
test('recompute collisions from the bank, accept only this graded response, preserve history',()=>{
 let gold=0,shared=0;
 const hits=[],outside=[];
 for(const f of bank.families){
   const q=f.items[0],p=Object.entries(q.predictions||{});
   const mask=p.map(([,v])=>equalValue(q.answer,v));
   const same=p.length===2&&equalValue(p[0][1],p[1][1]);
   if(!mask.some(Boolean)&&!same)continue;
   if(!ledger.some(r=>r.code===f.code)){outside.push(f.code);if(f.code==='G5REDUCE')continue}
   hits.push(f.code);if(same)shared++;else gold++;
   const value=same?p[0][1]:q.answer;
   const r={code:f.code,item:q.id,phase:'diagnostic',edition:q.edition,result:same?'wrong':'correct',matches:same?p.map(x=>x[0]):[]};
   const before=structuredClone(r);
   const a=fromHistory(bank,r);assert.ok(a,f.code);
   assert.deepEqual(a,offer(bank,{...r,value}));assert.deepEqual(before,r);
   assert.equal(a.mastery,null);
   assert.equal(a.reason,same?'shared-response':'possible-shortcut');
   const item=supplements[f.code].items[0];
   assert.equal(a.next,item.id);assert.notEqual(item.routes[0],item.routes[1],f.code);
   mask.forEach((m,i)=>{if(m)assert.notEqual(item.routes[i],item.key,f.code)});
   for(const bad of [{result:'held'},{reason:'reading'},{afterHelp:true},{cued:true},{supported:true},{edition:999},{item:'other'},{phase:'independent'},{afterFeedback:true},...(same?[{matches:['H1']},{matches:['H2','H2']}]:[])]){
     assert.equal(fromHistory(bank,{...r,...bad}),null)
   }
 }
 assert.deepEqual(outside.sort(),'NCOUNT NCMP SHAREEQ TRIQUAD LENUNIT FEATURE G3FSUM ALIGN EQSETS G3B2ANG G5REDUCE'.split(' ').sort());
 assert.equal(gold,10);assert.equal(shared,25);
 assert.deepEqual([...hits,'G5REDUCE'].sort(),Object.keys(supplements).sort())
});
const compare=(a,b)=>a>b?'A':a===b?'同じ':'B';
const oracle={
 NCOUNT:[3+2,2+4],NCMP:[8,compare(5,7)],SHAREEQ:['C','B'],TRIQUAD:[3,2],
 LENUNIT:[compare(5*2,3*3),compare(4*2,2*5)],FEATURE:[1+2,3+1],
 G3FSUM:['8/10','7/8'],ALIGN:[7-2,4-1],EQSETS:['C','BからA'],
 G3B2ANG:[compare(120,45),compare(60,90)],G5REDUCE:['3/8','4/7'],
 CAPMATCH:[compare(7,2*3),compare(6,2*4)],KEEP:[3+2,6],AREAG:[4+2+1,2+3],JOINSH:['B','A'],
 TRACE:[compare(7-1,5-3),compare(8-5,4-0)],EDGES:['辺','頂点'],
 RANGESEL:[[12,14,16,18,20,21,22,25].filter(n=>14<n&&n<20).length,[41,43,45,47,49,51].filter(n=>41<n&&n<49).length],
 G3FCMP:['左','右'],G3B3EXPR:['16＋5','23−4'],G3B3SPHERE:['ウ','イ'],
 G4FRACFORM:['真分数','仮分数'],G4LINEPAIR:['平行','垂直'],
 G4B2ROUND:[4218,2762].map(x=>Math.round(x/100)*100),G4B3PURPOSE:[58,43].map(x=>Math.ceil(x/10)*10),
 G5DIVMEAN:[18/1.5<18?'小さい':'大きい',9/0.5>9?'大きい':'小さい'],
 G5B2CIRCLE:[2*6*314/100,9*314/100],G5B2GRAPHTOTAL:[compare(20*80,40*30),compare(30*40,20*60)],
 G5B2MEASURE:[compare(300,22),compare(90,200)],G5B2BASE:['B','A'],
 G5B3FRACORDER:[4*5>2*7?'左':'右',5*4>3*12?'左':'右'],G5B3CONGR:[6,9],
 G5B4CAP:[2500/1000,0.8*1000],G5B4PROPASSUME:['比例する','比例しない'],
 G5B4EXPRREAD:['ばらの個数',6],G6LIST:['CB',6-new Set([12,13,21,31,13,12]).size]
};
test('check keys, response signatures, visible data and manual progression for 72 items',()=>{
 const ids=new Set();
 for(const [code,{items}] of Object.entries(supplements)){
   const s=start(code);
   assert.equal(new Set([items.map(x=>x.key),...[0,1].map(i=>items.map(x=>x.routes[i]))].map(x=>x.join('|'))).size,3,code);
   assert.deepEqual(items.map(x=>x.key),oracle[code].map(String),code);
   for(const [i,q] of items.entries()){
     assert.ok(!ids.has(q.id));ids.add(q.id);
     assert.ok(!('key' in student(s)));assert.equal(feedback(s),null);
     if(q.options.length)for(const v of [q.key,...q.routes])assert.ok(q.options.includes(v),q.id+v);
     assert.throws(()=>answer(s,q.id,''),/input/);
     assert.throws(()=>advance(s),/feedback/);
     const row=answer(s,q.id,q.key);
     assert.equal(row.result,'correct');assert.equal(row.mastery,null);assert.equal(row.diagnosticEvidence,false);assert.equal(row.afterProbeFeedback,i>0);assert.equal(student(s),null);
     assert.equal(feedback(s).key,q.key);assert.ok(feedback(s).why);
     assert.throws(()=>answer(s,q.id,q.key),/stale/);
     assert.equal(advance(s,true),i?'return':'question');
   }
 }
 assert.equal(ids.size,72)
});
test('wrong, support, reading, input and guessing never give mastery or force the extra question',()=>{
 for(const [c,{items:[q]}] of Object.entries(supplements)){
   for(const reason of ['support','reading','input','unlearned','guess','']){
     const s=start(c);
     const r=answer(s,q.id,q.options.find(x=>x!==q.key)||'999',reason);
     assert.equal(r.result,reason?'held':'wrong');assert.equal(r.mastery,null);
     assert.equal(feedback(s).key,reason&&reason!=='support'?undefined:q.key);
     assert.equal(advance(s),'return')
   }
   const s=start(c);answer(s,q.id,'','support');advance(s,true);
   assert.notEqual(q.id,student(s).id);assert.throws(()=>answer(s,q.id,q.key),/stale/)
 }
 assert.equal(answer(start('KEEP'),'N-KEEP-1','５').result,'correct')
});
const now=1800000000000;
for(let grade=1;grade<=6;grade++)test('G'+grade+' maintains A/B/C/D/X and only reuses recent direct evidence with consent',()=>{
 for(const until of [false,true]){
   const initial=reviewPlan(graph,grade,until);
   assert.deepEqual(initial.map(x=>x.strand).sort(),['A','B','C','D','X']);
   const code=initial[0].code;
   const f=family(code);
   const answers=[f.items[0],...f.items.slice(4,7)].map((q,i)=>({item:q.id,context:q.context,revision:i+2,edition:q.edition,code,phase:['diagnostic','independent','independent','delayed'][i],result:'correct',at:now-[5,4,3,.5][i]*DAY}));
   const plan=(a,params={})=>broad(bank,graph,grade,{until,history:{version:'checkup/1',answers:a,practice:[],seen:a.map(x=>x.item)},sameLearner:true,now,...params});
   assert.equal(plan([]).ask.length,5);
   const good=plan(answers);assert.equal(good.ask.length,4,code);
   assert.equal(good.rows[0].mode,'recent-direct');assert.equal(good.rows[0].evidence.length,4);
   for(const r of good.rows){
     assert.ok(r.observed&&r.unknown&&r.other);assert.deepEqual(r.infer,[]);assert.deepEqual(r.skipAncestors,[]);assert.equal(r.today,'unseen')
   }
   for(const params of [{force:[code]},{uncertain:[code]},{sameLearner:false},{now:now+2*DAY},{now:NaN}])
     assert.equal(plan(answers,params).ask.length,5);
   for(const bad of [{result:'held'},{result:'wrong'},{at:now+100},{at:now-2.5*DAY},{at:null},{edition:98},{supported:true},{assisted:true},{afterHelp:true},{cued:true},{afterFeedback:true},{reason:'reading'},{phase:'independent'}]){
     assert.equal(plan([...answers.slice(0,3),{...answers[3],...bad}]).ask.length,5);
   }
   assert.equal(plan([...answers,{...answers[0],at:now,result:'wrong'}]).ask.length,5);
   assert.equal(plan(answers.slice(1)).ask.length,5)
 }
});

test('real scorer and saved history across each ambiguous anchor and each approved four-observation path',()=>{
 for(const code of Object.keys(supplements)){
   const q=family(code).items[0];
   const value=code==='G5REDUCE'?'15/36':Object.values(q.predictions).find(x=>equalValue(x,q.answer))??q.predictions.H1;
   const s=transition(bank,create(),'start',{code,revision:0},now);
   const graded=transition(bank,s,'answer',{revision:s.revision,value},now+1000);
   const row=graded.answers.at(-1);
   assert.ok(!('value' in row));assert.equal(fromHistory(bank,row)?.code,code,JSON.stringify(row))
 }
 for(let g=1;g<=6;g++){
   const code=reviewPlan(graph,g)[0].code,f=family(code);
   let s=create();
   const doAction=(a,day,value)=>{s=transition(bank,s,a,{code,value,revision:s.revision},now-day*DAY)};
   doAction('start',6);doAction('answer',5,f.items[0].answer);
   doAction('independent',4.1);doAction('answer',4,f.items[4].answer);doAction('answer',3,f.items[5].answer);
   doAction('delayed',.6);doAction('answer',.5,f.items[6].answer);
   assert.equal(broad(bank,graph,g,{history:s,sameLearner:true,now}).ask.length,4,code)
 }
});
function score(code,value,reason){
 const s=transition(bank,create(),'start',{code,revision:0},now);
 return transition(bank,s,'answer',{revision:s.revision,value,reason},now+1000).answers.at(-1)
}
test('equal-valued fraction sums remain ambiguous and cannot determine the operation used',()=>{
 for(const value of ['4/10','2/5','6/15']){
   const row=score('G3FSUM',value);
   assert.deepEqual(row.matches,['H1','H2']);
   assert.equal(fromHistory(bank,row).reason,'shared-response')
 }
 for(const q of supplements.G3FSUM.items){
   assert.equal(new Set([q.key,...q.routes].map(x=>{const [n,d]=x.split('/');return n/d})).size,3)
 }
});
test('lowest terms: never offer on 5/12; 15/36 needs original matches and sameValue',()=>{
 for(const value of ['5/12','15/72','10/24','30/72']){
   const row=score('G5REDUCE',value);
   assert.equal(fromHistory(bank,row),null);assert.equal(offer(bank,{...row,value}),null)
 }
 const row=score('G5REDUCE','15/36'),before=structuredClone(row);
 assert.equal(row.sameValue,true);
 const a=fromHistory(bank,row);
 assert.equal(a.reason,'equal-unfinished');assert.equal(a.mastery,null);assert.deepEqual(before,row);
 assert.deepEqual(a,offer(bank,{...row,value:'15/36'}));
 for(const fields of [{matches:[]},{matches:['H1']},{sameValue:false},{value:'5/12'},{value:'10/24'},{result:'correct'},{edition:0},{reason:'reading'},{afterFeedback:true}])
   assert.equal(fromHistory(bank,{...row,...fields}),null);
 for(const [i,q] of supplements.G5REDUCE.items.entries()){
   const source=['18/48','16/28'][i];
   assert.equal(equalValue(source,q.key),true);
   assert.equal(equalValue(source,q.routes[1]),true);
   assert.equal(equalValue(source,q.routes[0]),false)
 }
});
test('one optional contrast per affected family in 260; no replay, support, automatic ancestor or existing branch duplication',()=>{
 const list=inspectAnchors();assert.equal(bank.families.length,260);
 assert.equal(list.length,36);assert.deepEqual(list.map(r=>r.code).sort(),Object.keys(supplements).sort());
 const histogram={};const seen=new Set();
 for(const r of list){
   histogram[r.reason]=(histogram[r.reason]??0)+1;
   assert.equal(r.calibrated,false);assert.deepEqual(r.infer,[]);
   assert.ok(r.title&&r.checks.length===2);
   const chosen=r.exampleAnswers.find(x=>x.reason);
   const row=score(r.code,chosen.value);
   assert.ok(optionalCheck(bank,row,{seen:[]}));
   assert.equal(optionalCheck(bank,row,{seen:[],covered:true}),null);
   assert.equal(optionalCheck(bank,row),null);
   assert.equal(optionalCheck(bank,row,{seen:[family(r.code).items[2].id]}),null);
   for(const item of supplements[r.code].items){
     assert.equal(optionalCheck(bank,row,{seen:[item.id]}),null);
     const shape=JSON.stringify([item.ask,item.visual,[...item.options].sort()]);
     assert.ok(!seen.has(shape),item.id);seen.add(shape)
   }
   for(const reason of ['reading','input','guess','support']){
     assert.equal(optionalCheck(bank,score(r.code,chosen.value,reason),{seen:[]}),null)
   }
 }
 assert.deepEqual(histogram,{'possible-shortcut':10,'shared-response':25,'equal-unfinished':1})
});
test('derived diagram values for the new rows agree with each answer',()=>{
 for(const [code,fn] of Object.entries({
  NCOUNT:v=>v.rows.join('').split('1').length-1,
  NCMP:v=>compare(...v.rows.map(s=>s.length)),
  SHAREEQ:v=>'ABC'[v.rows.findIndex(r=>new Set(r).size===1)],
  EQSETS:v=>v.type==='sets'?'ABC'[v.rows.findIndex(r=>new Set(r).size===1)]:v.before[1]-1===v.before[0]+1&&v.before[0]+1===v.before[2]?'BからA':null,
  TRIQUAD:v=>v.shapes.replaceAll('q','').length,
  FEATURE:v=>v.shapes.replaceAll('o','').length,
  ALIGN:v=>v.b-v.a,G3B2ANG:v=>compare(...v.rows.map(r=>r[0]))
 })){
   for(const q of supplements[code].items.filter(q=>q.visual))assert.equal(String(fn(q.visual)),q.key)
 }
 for(const [i,q] of supplements.SHAREEQ.items.entries())for(const r of q.visual.rows)
   assert.equal(r.reduce((a,b)=>a+b),[6,12][i])
});
test('no repeated bank prompt and no answer diagram before submission',()=>{
 const clean=s=>s.normalize('NFKC').replace(/\s/g,'');
 const bankPrompts=new Set(bank.families.flatMap(f=>f.items.map(i=>clean(i.prompt))));
 for(const {items} of Object.values(supplements))for(const q of items)assert.equal(bankPrompts.has(clean(q.ask)),false,q.id);
 const s=start('EQSETS');answer(s,student(s).id,'C');advance(s,true);
 assert.equal(student(s).visual.after,undefined);
 const q=supplements.EQSETS.items[1];assert.deepEqual(q.visual.after,[3,3,3])
});
test('teacher-facing inventory is current',()=>{
 assert.equal(teacherTable(),readFileSync(new URL('NEUTRAL-LIST.md',import.meta.url),'utf8').replaceAll('\r',''))
});

test('reload replays valid states without promotion or an extra attempt',()=>{
 for(const [code,{items}] of Object.entries(supplements)){
   const [first,second]=items,s=start(code);
   const snap=state=>({version:1,...structuredClone(state)});
   assert.deepEqual(restore(code,snap(s)),s);
   answer(s,first.id,'','support');
   assert.deepEqual(restore(code,snap(s)),s);
   advance(s,true);
   assert.deepEqual(restore(code,snap(s)),s);
   answer(s,second.id,second.key);
   assert.deepEqual(restore(code,snap(s)),s);
   advance(s);
   assert.deepEqual(restore(code,snap(s)),s);
   assert.throws(()=>restore(code,{...snap(s),at:0}));
   const changed=snap(s);changed.rows[0].hold='reading';
   assert.throws(()=>restore(code,changed),/stale/);
   assert.throws(()=>restore(code,{...snap(s),rows:[{id:second.id,given:second.key}]}),/stale/)
 }
});

test('length diagrams wait for feedback and equivalent fractions retain a distinct response',()=>{
 for(const [i,q] of supplements.LENUNIT.items.entries()){
   const s=start('LENUNIT');
   if(i){answer(s,supplements.LENUNIT.items[0].id,'','support');advance(s,true)}
   const [a,b]=q.visual.rows.map(([unit,count])=>unit*count);
   assert.equal(q.key,compare(a,b));
   assert.equal(student(s).visual,null);
 }
 const a=start('G5REDUCE');
 assert.equal(answer(a,'N-G5REDUCE-1','9/24').result,'wrong');
 assert.equal(feedback(a).stillReducible,true);
 const b=start('G5REDUCE');
 answer(b,'N-G5REDUCE-1','9/48');
 assert.equal(feedback(b).stillReducible,undefined)
});
