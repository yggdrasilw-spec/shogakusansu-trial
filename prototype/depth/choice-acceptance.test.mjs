import test from 'node:test';
import assert from 'node:assert/strict';
import {depth,bank,graph,childPilot,reviewPlan,grades,scopes,oldRecord,firstCheckpoint,visitedStrands} from './choice-acceptance-fixtures.mjs';

const now=1800000000000;
const build=(grade,until)=>({api:childPilot(bank,grade,graph),plan:reviewPlan(graph,grade,until)});

test('A1 five clean answers visit all five strands in each of the twelve grade scopes',()=>{
 for(const grade of grades)for(const until of scopes){
  const {api,plan}=build(grade,until),s=api.start(until,'wide',now);
  firstCheckpoint(api,s,now);
  assert.equal(s.log.length,5);
  assert.equal(s.stopped,true);
  assert.deepEqual(visitedStrands(plan,s).sort(),['A','B','C','D','X']);
  assert.deepEqual(api.summary(s,now).mastered,[])
 }
});

test('A2 first-question support uses two unseen repairs, and remaining strands stay unresolved',()=>{
 for(const grade of grades)for(const until of scopes){
  const {api,plan}=build(grade,until),s=api.start(until,'wide',now);
  firstCheckpoint(api,s,now,{help:true});
  const same=s.log.filter(row=>row.c===plan[0].code);
  assert.equal(same[0].kind,'help');
  assert.equal(new Set(same.slice(0,3).map(row=>row.id)).size,3);
  assert.deepEqual(same.slice(1,3).map(row=>row.stage),['repair','repair']);
  const res=api.summary(s,now);
  assert.deepEqual(res.mastered,[]);
  for(const x of plan.filter(x=>!s.log.some(r=>r.c===x.code))){
   const row=res.rows.find(r=>r.code===x.code);
   assert.equal(row.status,'unknown');
   assert.equal(row.direct,0);
   assert.deepEqual(row.held,[])
  }
  // The browser acceptance gate asserts the truthful counts including this partial first block.
  assert.ok(s.log.length>=visitedStrands(plan,s).length)
 }
});

test('A3 an input or reading hold stays separate from a never-presented strand and a wrong answer',()=>{
 for(const grade of grades)for(const until of scopes)for(const reason of ['input','reading','unsure','guess']){
  const {api,plan}=build(grade,until),s=api.start(until,'wide',now);
  const q=api.plan(s,now);
  assert.equal(api.answer(s,q.id,'',reason,now).kind,'held');
  api.decide(s,'later',now);
  const res=api.summary(s,now);
  const held=res.rows.find(x=>x.code===plan[0].code),unseen=res.rows.find(x=>x.code===plan[1].code);
  assert.deepEqual([held.wrong,held.direct,held.held],[0,0,[reason]]);
  assert.deepEqual([unseen.status,unseen.direct,unseen.held],['unknown',0,[]]);
  assert.ok(s.queue.every(x=>x.origin!==plan[0].code));
  assert.ok(s.focus.every(x=>x.origin!==plan[0].code));
  assert.deepEqual(res.mastered,[])
 }
});

test('A4 compute first-checkpoint exposure and voluntary calculation on matched synthetic cases',async()=>{
 const {study}=await import(new URL('scenario.mjs',depth));
 const before=study().runs,after=study(childPilot).runs;
 const arithmetic=rows=>rows.filter(r=>r.profile==='arithmetic'&&!r.earlyCalc);
 const exposed=rows=>arithmetic(rows).filter(r=>r.incorrect&&r.incorrect.n<=r.firstStop.n);
 for(const row of arithmetic(after)){
  const chosen=after.find(r=>r.grade===row.grade&&r.until===row.until&&r.earlyCalc&&r.profile==='arithmetic');
  assert.ok(chosen&&chosen.incorrect.n<=row.incorrect.n);
  assert.ok(chosen.incorrect.n<=6)
 }
 console.log('Initial arithmetic exposure (matched synthetic cases): before='+
  exposed(before).length+'/'+arithmetic(before).length+', candidate='+exposed(after).length+'/'+arithmetic(after).length);
 for(const row of exposed(before).filter(base=>!exposed(after).some(x=>x.grade===base.grade&&x.until===base.until))){
  console.log('At the earlier stop, previously presented arithmetic is still unseen: grade='+row.grade+', cumulative='+row.until)
 }
 // A dropped first block topic is allowed only with an explicit unresolved label and a named voluntary next path.
 // That condition is exercised against the rendered grade-five checkpoint by the Chrome gate.
});

test('A5 real production record requires consent and clean delayed observations, and remains read-only',()=>{
 for(const grade of grades)for(const until of scopes){
  const {api,plan}=build(grade,until),{state:history,family}=oldRecord(grade,until,now);
  history.acceptancePrivateMarker='internal-fixture-only';
  const original=structuredClone(history);
  const start=(record,consent,extra={})=>api.start(until,'wide',now,{history:record,sameLearner:consent,...extra});
  assert.equal(start(history,false).previous.length,0);
  const yes=start(history,true);
  assert.equal(yes.previous.length,1);
  assert.equal(yes.previous[0].code,family.code);
  assert.equal(yes.previous[0].today,'unseen');
  assert.equal(api.summary(yes,now).direct,0);
  assert.deepEqual(api.summary(yes,now).mastered,[]);
  assert.ok(!JSON.stringify(yes).includes(history.acceptancePrivateMarker));
  assert.deepEqual(history,original);
  for(const change of [r=>r.answers.pop(),r=>r.answers[1].assisted=true,r=>r.answers[1].afterFeedback=true,
    r=>r.answers[1].cued=true,r=>r.answers[1].edition=999,r=>r.answers[1].reason='reading',
    r=>r.answers[3].at=r.answers[2].at+1,r=>r.answers[1].result='wrong',
    r=>r.practice.push({code:family.code,at:now}),r=>r.version='checkup/old']){
   const bad=structuredClone(history);change(bad);
   const s=start(bad,true);
   assert.equal(s.previous.length,0);
   const row=api.summary(s,now).rows.find(x=>x.code===plan[0].code);
   assert.equal(row.status,'unknown');assert.equal(row.direct,0);
  }
  for(const extra of [{force:[family.code]},{uncertain:[family.code]}]){
   const s=start(history,true,extra);
   assert.equal(s.previous.length,0);
   assert.ok(s.survey.some(id=>api.of.get(id)===family.code))
  }
 }
});

test('A6 story formulation after teaching uses a new situation and keeps the support flag',async()=>{
 const {beginWords,deck,markWord,followWord,wordQuestion}=await import(new URL('choice-words.mjs',depth));
 for(const grade of grades){
  const w=beginWords(grade,()=>.5);
  const first=wordQuestion(w),cards=deck(grade),source=cards.find(c=>c.id===first.id);
  markWord(w,'','support');
  followWord(w,'alternate');
  const next=wordQuestion(w),alternate=cards.find(c=>c.id===next.id);
  assert.equal(next.step,'form');
  assert.notEqual(next.id,first.id);
  assert.equal(alternate.skill,source.skill);
  assert.equal(next.choices,null);
  const row=markWord(w,alternate.expression??alternate.forms[0]);
  assert.equal(row.result,'correct');
  assert.equal(row.newAfterSupport,true);
  assert.equal(row.earlierFeedback,true);
  assert.equal(row.mastery,null)
 }
});
