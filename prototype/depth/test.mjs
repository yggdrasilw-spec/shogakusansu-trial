import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {pilot,days} from './engine.mjs';
import {cards,calc,mark,block,examples} from './mixed.mjs';
const data=file=>JSON.parse(readFileSync(new URL(file,import.meta.url)));
const {scope,meta,graph}=data('catalog.json'),{matrix,rules}=data('matrix.json');
const results=data('simulation.json'),p=pilot(bank),now=1800000000000;
const find=(name,policy='two')=>results.find(x=>x.name===name&&x.policy===policy);
const setup=(id='F1')=>{const s=p.start(true,'wide',now);s.broad=[id];return s};
const run=(s,id,v=p.q(id).answer,reason='')=>p.answer(s,id,v,reason,now);
test('full map is the union of active series, not of prerequisite closures',()=>{
 assert.equal(meta.nodes,260);assert.equal(meta.linked,256);assert.equal(meta.topicCount,281);
 assert.equal(meta.edges,419);assert.equal(scope.length,12);
 assert.equal(new Set(graph.flatMap(x=>x.topics)).size,281);
 assert.equal(meta.questions,data('items.json').length);
 for(const s of scope){
   const codes=graph.filter(g=>g.grade&&(s.cumulative?g.grade<=s.grade:g.grade===s.grade)).map(g=>g.code);
   assert.deepEqual([...s.queue].sort(),codes.sort());
   assert.deepEqual(s.quick,s.queue.slice(0,s.limit).map(p.anchor));
   assert.equal(new Set(s.quick.slice(0,5).map(id=>graph.find(g=>g.primary===id).strand)).size,5);
   for(const id of s.quick)assert.ok(matrix.find(r=>r.id===id)?.excluded);
 }
});
test('published scoring and diagnostic hypotheses agree with representative IDs',()=>{
 for(const a of matrix){
   assert.equal(p.grade(a.id,p.q(a.id).answer,'').kind,'correct',a.id);
   assert.equal(p.q(a.id).target,a.target);
 }
 assert.ok(matrix.find(r=>r.id==='NCOUNT1').indistinguishable.length);
});
test('two wrong methods are invitations to different probes, not a diagnosis',()=>{
 for(const [v,z] of [['2/5','F2'],['2/6','F3']]){
  const s=setup();run(s,'F1',v);assert.equal(s.offer.branch.id,z);
  assert.equal(graph.find(r=>r.code==='F').probes[v==='2/5'?'H1':'H2'],z);
  p.decide(s,'check');run(s,z);assert.equal(p.plan(s).id,'F4');
  run(s,'F4');assert.equal(p.status(s,'F'),'mixed');assert.equal(p.status(s,'G4EQUIV'),'unknown');
 }
});
test('pause, reading, interface, guessing and support never turn into errors',()=>{
 for(const reason of ['reading','input','guess','support','unsure']){
   const s=setup('R1');const r=run(s,'R1',p.q('R1').answer,reason);
   assert.equal(r.kind,reason==='support'?'help':'held');assert.equal(s.offer.branch,null);
 }
 const s=setup('G5B3CONCLUDE-1');run(s,s.broad[0],'','reading');p.decide(s,'check');
 run(s,p.plan(s).id);assert.equal(p.status(s,'G5B3CONCLUDE'),'held');
});
test('support requires a separate pair, no new evidence from navigation; delayed contradiction',()=>{
 const s=setup();run(s,'F1','2/5');p.decide(s,'learn',now);
 assert.equal(p.plan(s),null);p.leaveLesson(s,now);assert.equal(s.log.length,1);
 run(s,'F5');assert.ok(!s.due.F);run(s,'F6');assert.equal(s.due.F,now+days);
 assert.throws(()=>run(s,'F6'),/stale/);p.resume(s);
 assert.notEqual(p.plan(s,now+days-1)?.id,'F7');assert.equal(p.plan(s,now+days).id,'F7');
 p.answer(s,'F7','99/2','',now+days);assert.equal(p.status(s,'F'),'mixed');
});
test('two-day window, retained equivalent-fractions audit, conflict and optional override',()=>{
 const s=setup();s.broad=rules[0].need;
 run(s,'R1');assert.equal(p.deferred(s,now).length,0);run(s,s.broad[1]);
 assert.equal(p.status(s,'G4PART',now),'inferred');assert.equal(p.deferred(s,now+days).length,0);
 for(const kind of ['held','wrong','help']){
   const t=structuredClone(s);t.log.push({kind,c:'G5RATIO'});assert.equal(p.status(t,'G4PART',now),'unknown')
 }
 p.request(s,'G4PART-1');run(s,'G4PART-1','1/3');assert.equal(p.status(s,'G4PART',now),'wrong');
 assert.ok(find('other solution','unsafe').missed.includes('G4EQUIV'));assert.deepEqual(find('other solution').missed,[]);
});
test('history from the same version only, no ancestor promotion',()=>{
 const answers=['F5','F6'].map(item=>({code:'F',item,edition:p.q(item).edition,phase:'independent',result:'correct',at:now}));
 const sync=rows=>{const s=setup();p.importHistory(s,{version:'checkup/1',answers:rows},now);return s};
 assert.deepEqual(sync(answers).broad,[]);assert.equal(p.status(sync(answers),'G4EQUIV',now),'unknown');
 assert.deepEqual(sync(answers.slice(0,1)).broad,['F1']);
 assert.deepEqual(sync([...answers,{...answers[1],edition:999}]).broad,['F1']);
});
test('stress profiles expose blind spots without inventing empirical accuracy',()=>{
 assert.equal(results.length,44);assert.equal(find('ready').count,16);
 assert.equal(find('ready','all').count,221);assert.equal(find('area').offer,find('area','same').offerIfImmediate);
 assert.deepEqual(find('lucky choice').missed,['G5SPEED']);assert.deepEqual(find('unseen').missed,['G5B3NET']);
 assert.deepEqual(find('slip').unneeded,['R']);assert.deepEqual(find('retention').day2,['R7','mixed']);
});
test('blind forms, equivalent reasoning, involuntary input and decoys',()=>{
 for(const offset of [0,5]){
  const b=block(offset);assert.equal(b.length,30);assert.ok(b.slice(0,5).every(x=>x.step==='form'&&!x.options.length));
  assert.equal(new Set(b.slice(0,5).map(x=>x.id)).size,5)
 }
 const expected=[9,15,4,4,12,10,19,7,6,20];
 for(const c of cards){
  assert.equal(+c.answer,expected[c.id]);assert.notEqual(calc(c.foil),c.answer);assert.ok(examples[c.skill].length>=2);
  assert.ok(c.meaning[0].includes(c.answer));assert.equal(mark(c,'form',c.answer).result,'review');
  for(const x of [c.expression,...c.also])assert.equal(mark(c,'form',x).result,'match');
  assert.equal(mark(c,'form',c.foil).result,'contrast');assert.equal(mark(c,'form',c.expression,'input').result,'held');
  assert.notEqual(c.check,c.answer)
 }
 assert.equal(mark(cards[1],'form','□−３＝１２').notation,'box');
 assert.equal(mark(cards[4],'form','4+4+4').notation,'repetition');
 assert.equal(mark(cards[4],'form','3×4').notation,'factorOrder');
 assert.equal(cards[2].expression,cards[3].expression);assert.notEqual(cards[2].meaning[0],cards[3].meaning[0]);
});
test('explicit exploration reopens a blind spot without creating clean transfer evidence',()=>{
 const s=setup();p.inspect(s,'G5B3NET');assert.equal(p.plan(s).id,'G5B3NET-1');run(s,p.plan(s).id);
 assert.throws(()=>p.inspect(s,'G5B3NET'));p.inspect(s,'R');run(s,'R1');
 p.inspect(s,'G5B3FRACMEAN');run(s,'G5B3FRACMEAN-1');
 assert.equal(p.deferred(s,now).length,0);assert.throws(()=>p.inspect(s,'G6REQ'));
});
test('second contradiction can return to one named earlier family and back',()=>{
 const s=setup();run(s,'F1','2/5');p.decide(s,'check');run(s,'F2');
 run(s,'F4','99/2');assert.equal(s.offer.branch.stage,'back');p.decide(s,'check');
 assert.equal(p.plan(s).id,'G4EQUIV-1');run(s,'G4EQUIV-1');assert.equal(p.plan(s).id,'F5');
});
test('explicitly opted-out practice never masquerades as completion',()=>{
 const s=setup();run(s,'F1','2/5');p.decide(s,'later');assert.equal(p.plan(s),null);
 p.resume(s);assert.equal(p.plan(s).id,'F2');assert.equal(s.events.length,0);
});

import {answerText,checkFeedback,storyFeedback} from './response-feedback.mjs';
test('feedback gives the exact answer, the named option and the reason on the question it scored',()=>{
 const p=pilot(bank,5);
 assert.equal(answerText(p.q('G5B4AREA-1'),'cm²'),'36 cm²');
 assert.equal(answerText({answer:'1/3',format:'decimal'}),'1/3');
 assert.equal(answerText(p.q('G5B2EXPR-1')),'1：7 × 4');
 const wrong=checkFeedback(p.q('G5B4AREA-1'),{kind:'wrong',c:'G5B4AREA'},{unit:'cm²'});
 assert.equal(wrong.answer,'36 cm²');
 assert.match(wrong.reason,/底辺.*高さ.*半分/);
 assert.equal(checkFeedback(p.q('G5B4AREA-1'),{kind:'held',c:'G5B4AREA'}).answer,undefined);
});
test('story feedback keeps an equation and any voluntarily written arithmetic distinct',()=>{
 const c=cards[0];
 const equation=mark(c,'form','12−3＝□');
 assert.equal(storyFeedback(c,'form',equation,c.story).answer,'12-3');
 const partial=storyFeedback(c,'form',mark(c,'form','12−3＝10'),c.story);
 assert.equal(partial.kind,'partial');assert.equal(partial.answer,'12-3 ＝ 9');
 assert.equal(storyFeedback(c,'form',mark(c,'form','','input'),c.story).answer,undefined);
});
