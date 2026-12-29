import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {childPilot} from './choice-flow.mjs';
import {bank} from './catalog.mjs';
import {reviewPlan} from './neutral-routes.mjs';
import {displayAnswer,questionReason,answerUnit} from './upper-guides.mjs';
import {beginWords,markWord,followWord} from './choice-words.mjs';
import {DAY} from '../checkup/engine.mjs';
import {study} from './scenario.mjs';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
const now=1800000000000;
for(let g=1;g<=6;g++)for(const until of [false,true]){
 const p=childPilot(bank,g,graph),first=reviewPlan(graph,g,until)[0],f=p.family(first.code);
 const hit=s=>{const q=p.q(p.plan(s,now).id);p.answer(s,q.id,q.answer,'',now)};
 const finish=s=>{for(let i=0;i<10&&p.plan(s,now);i++)hit(s);assert.ok(s.stopped)};
 test('G'+g+' '+until+': unavailable old forms cannot turn four areas into five',()=>{
   const seen=[f.items[0].id,f.items[3].id];
   const history={version:'checkup/1',seen,practice:[],answers:seen.map(item=>({item,code:first.code,result:'held',reason:'reading',at:now-10*DAY}))};
   const a=p.start(until,'wide',now,{history,sameLearner:true});finish(a);
   const r=p.reach(a);
   assert.deepEqual([r.shown,r.visited,r.direct,r.unseen],[4,4,4,1]);
   assert.equal(r.rows[0].needsNew,true);assert.equal(r.rows[0].previous,false);
   assert.equal(r.remaining.length,0);assert.throws(()=>p.continueSurvey(a));
   assert.ok(!a.log.some(x=>seen.includes(x.id)));assert.deepEqual(p.summary(a,now).mastered,[])
 });
 test('G'+g+' '+until+': help and two fresh forms count once in coverage; resume unseen representatives',()=>{
   const a=p.start(until,'wide',now);
   p.answer(a,p.plan(a,now).id,'','support',now);p.decide(a,'learn',now);p.leaveLesson(a,now);
   finish(a);const r=p.reach(a);
   assert.deepEqual([r.shown,r.answered,r.visited,r.help,r.unseen,r.remaining.length],[5,4,3,1,2,2]);
   assert.equal(p.calculation(a),null);
   const b=structuredClone(a);p.continueSurvey(b);finish(b);
   assert.deepEqual(b.log.slice(5).map(x=>x.id),r.remaining);
   assert.equal(p.reach(b).visited,5);assert.equal(new Set(b.log.map(x=>x.id)).size,7);
   assert.deepEqual(p.summary(b,now).mastered,[])
 });
 test('G'+g+' '+until+': hold is a visit but not a response',()=>{
   const a=p.start(until,'wide',now);p.answer(a,p.plan(a,now).id,'','reading',now);p.decide(a,'later',now);finish(a);
   const r=p.reach(a);
   assert.deepEqual([r.shown,r.answered,r.visited,r.held,r.direct,r.unseen],[5,4,5,1,4,0]);
   assert.equal(r.rows[0].wrong,false);assert.ok(p.calculation(a).title)
 });
}
test('the 12 synthetic arithmetic targets remain visible as a cost of stopping',()=>{
 const all=study(childPilot).runs.filter(x=>x.profile==='arithmetic'&&x.pace==='mid');
 const missed=all.filter(r=>!r.earlyCalc&&r.incorrect.n>r.firstStop.n);
 assert.deepEqual(missed.map(x=>x.grade).sort(),[1,1,2,2,4,4,5,5]);
 assert.equal(all.filter(r=>r.earlyCalc&&r.incorrect.n<=6).length,12);
});
test('integer, equivalent fraction, unit and teaching text on all fourteen items; bare fraction stays fractional',()=>{
 const p=childPilot(bank,6,graph);
 for(const [code,whole,units] of [
  ['G6FMULMEAN',[27,16,25,55,18,56,72],['cm','cm','cm','mL','m','cm','cm']],
  ['G6DIVMEAN',[28,18,27,30,42,25,81],['cm','cm','cm','mL','cm','m','cm']]]){
   for(const [i,q] of p.family(code).items.entries()){
     assert.equal(answerUnit(q),units[i]);assert.equal(displayAnswer(q),String(whole[i]));
     for(const v of [String(whole[i]),q.answer])assert.equal(p.grade(q.id,v,'').kind,'correct');
     assert.ok(questionReason(q).endsWith('＝ '+whole[i]+' '+units[i]+' です。'))
   }
 }
 assert.equal(answerUnit(p.q('G6FMULINT-1')),'');assert.equal(displayAnswer(p.q('G6FMULINT-1')),'15/14')
});
test('mixed stories preserve the distinct kinds of feedback exposure',()=>{
 const w=beginWords(5);w.queue=[0,1,2];
 assert.equal(markWord(w,'84÷7').assisted,false);
 followWord(w);const second=markWord(w,'84×7');
 assert.equal(second.result,'correct');assert.equal(second.assisted,true);
 assert.equal(second.evidence,'other-explained');assert.equal(second.mastery,null);
 followWord(w,'details');assert.equal(markWord(w,'','support').evidence,'help');
 followWord(w);assert.equal(markWord(w,'','reading').evidence,'held')
});
