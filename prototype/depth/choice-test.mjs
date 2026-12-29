import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {study,tabulate} from './scenario.mjs';
import {childPilot} from './choice-flow.mjs';
import {bank} from './catalog.mjs';
import {beginWords,deck,markWord,followWord,wordQuestion} from './choice-words.mjs';
import {create,transition,DAY} from '../checkup/engine.mjs';
const data=study(childPilot),t=1800000000000;
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8').replaceAll('\r','');
const graph=JSON.parse(read('catalog.json')).graph;
test('child policy: replay the 204 profiles under both scopes, with separate baseline retained',()=>{
 assert.equal(data.runs.length,204);
 assert.ok(read('choice-results.tsv')===tabulate(data));
 for(const r of data.runs){
   assert.deepEqual(r.faults,[]);
   assert.equal(r.path.length,new Set(r.path.map(x=>x.id)).size);
   if(r.profile==='clean')assert.equal(r.firstStop.n,5);
   if(['stop','resume','uncertain','reading'].includes(r.profile)){
     assert.equal(r.held,1);assert.equal(r.incorrect,null);
     const held=r.path.find(x=>x.result==='held');
     const related=r.path.filter(x=>x.code===held.code&&x!==held);
     // R4 is the separately scheduled percentage control. No automatic
     // access/repair pair, and a hold is never positive evidence to omit it.
     if(held.id==='R1')assert.deepEqual(related.map(x=>[x.id,x.stage]),[['R4','fine']]);
     else assert.deepEqual(related,[]);
   }
   if(r.profile==='arithmetic'&&r.earlyCalc)assert.ok(r.incorrect.n<=6);
   if(r.profile==='retention')assert.equal(r.final,'later');
   if(r.profile==='forget')assert.equal(r.final,'mixed');
   if(r.profile==='chance')assert.equal(r.final,'correct')
 }
});
for(let g=1;g<=6;g++){
 const p=childPilot(bank,g,graph);
 const hit=(a,reason='')=>{const q=p.q(p.plan(a,t).id);return p.answer(a,q.id,reason?'':q.answer,reason,t)};
 test('G'+g+' early stop, learner chooses one unused calculation; a choice is not evidence of fluency',()=>{
  for(const until of [false,true]){
    const s=p.start(until,'wide',t);
    assert.equal(p.importHistory,undefined);
    assert.equal(p.summary(s,t).direct,0);hit(s);assert.equal(p.summary(s,t).direct,1);
    assert.equal(p.calculation(s),null);assert.throws(()=>p.chooseCalculation(s));
    for(let i=1;i<5;i++)hit(s);
    assert.equal(s.stopped,true);
    const c=p.calculation(s);assert.ok(c);assert.equal(s.log.some(x=>x.id===c.id),false);
    p.chooseCalculation(s);assert.equal(p.plan(s,t).id,c.id);
    const row=hit(s);assert.ok(row.cued);assert.ok(s.stopped);
    const summary=p.summary(s,t);
    assert.deepEqual(summary.mastered,[]);assert.equal(summary.direct,6);
    assert.equal(p.calculation(s),null);
    assert.ok(summary.rows.find(x=>x.code===c.code).chosen)
  }
 });
 test('G'+g+' input, reading, guessing, unsure, wrong, help and later are distinct',()=>{
   for(const reason of ['reading','input','unsure','guess']){
     const a=p.start(true,'wide',t),r=hit(a,reason);assert.equal(r.kind,'held');
     p.decide(a,'later',t);p.resume(a);
     assert.equal(a.focus.length,0);assert.equal(a.queue.length,0);
     const row=p.summary(a,t).rows.find(x=>x.code===r.c);
     assert.equal(row.wrong,0);assert.deepEqual(row.held,[reason]);assert.equal(row.direct,0)
   }
   const a=p.start(true,'wide',t),r=hit(a,'support');
   assert.equal(r.kind,'help');p.decide(a,'learn',t);p.leaveLesson(a,t);
   assert.equal(p.summary(a,t).direct,0);
   const pair=[hit(a),hit(a)];
   assert.equal(new Set([r.id,...pair.map(x=>x.id)]).size,3);
   const evidence=p.summary(a,t).rows.find(x=>x.code===r.c);
   assert.equal(evidence.support,true);assert.equal(evidence.direct,2);
   p.resume(a);assert.notEqual(p.plan(a,t+2*DAY-1)?.stage,'later');
   assert.equal(p.plan(a,t+2*DAY).stage,'later')
 });
 test('G'+g+' prior records require consent, delayed form, separate contexts and no invalidating event',()=>{
   const code=p.config.routes[0].sequence[0],f=p.family(code);let h=create();
   const push=(action,d,value)=>{h=transition(bank,h,action,{code,revision:h.revision,value},t-d*DAY)};
   const start=(history,consent=true)=>p.start(false,'wide',t,{history,sameLearner:consent});
   push('start',6);push('answer',5,f.items[0].answer);push('independent',4.2);
   push('answer',4,f.items[4].answer);push('answer',3,f.items[5].answer);
   assert.equal(start(h).previous.length,0);
   push('delayed',.6);push('answer',.5,f.items[6].answer);
   const snapshot=structuredClone(h),s=start(h);
   assert.equal(start(h,false).previous.length,0);assert.deepEqual(h,snapshot);
   assert.equal(s.previous.length,1);assert.equal(s.limit,4);assert.equal(p.summary(s,t).direct,0);
   assert.equal(p.status(s,code,t),'unknown');
   for(const bad of [{reason:'input'},{at:t+1},{result:'wrong'},{edition:98},{cued:true},{assisted:true},{component:true}]){
     const mod=structuredClone(h);Object.assign(mod.answers[1],bad);
     const a=start(mod);assert.equal(a.previous.length,0);assert.equal(p.plan(a,t).id,f.items[3].id)
   }
   const other=structuredClone(h);other.practice.push({code,at:t});assert.equal(start(other).previous.length,0)
 });
}
test('mixed forms begin with story only, preserve separate grading, and use an alternate after teaching',()=>{
 for(let g=1;g<=6;g++){
   const cards=deck(g);
   for(const c of cards.slice(0,cards.length/2)){
     const w=beginWords(g);w.queue=[c.id,...w.queue.filter(x=>x!==c.id)];
     const ask=wordQuestion(w);assert.equal(ask.choices,null);assert.equal(ask.step,'form');
     assert.equal(ask.prompt,c.story??c.text);
     const alt=structuredClone(w);
     markWord(alt,'','support');followWord(alt,'alternate');
     const q=wordQuestion(alt);assert.notEqual(q.id,c.id);
     assert.equal(cards.find(x=>x.id===q.id).skill,c.skill);
     const expression=c.expression??c.forms[0];
     const row=markWord(w,expression+'=9999');
     assert.equal(row.result,'correct',expression);assert.equal(row.written,'contrast');assert.equal(w.feedback.computed,c.answer??c.value);
     followWord(w,'details');
     for(const key of ['target','relation',g<4?'answer':'value','meaning','check']){
       assert.equal(wordQuestion(w).step,key);
       const value=Array.isArray(c[key])?c[key][0]:key==='check'&&g>=4?c.result:c[key];
       const r=markWord(w,value);
       assert.equal(r.result,'correct');assert.equal(r.afterExplanation,true);assert.equal(r.mastery,null);
       followWord(w)
     }
     assert.equal(w.rows.length,6)
   }
 }
});
test('grade five new mixed cases: recompute all six numeric pairs',()=>{
 const answers=[[84/7,72/8],[84*7,36*8],[(48-12)/10,(73-26)/10],[95/5,96/6],[95*5,25*6],[(62-27)/10,(85-38)/10]];
 assert.deepEqual(deck(5).map(x=>[+x.value,+x.result]),answers)
});
