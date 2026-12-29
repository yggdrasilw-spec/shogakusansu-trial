import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {study,tabulate,profiles} from './scenario.mjs';
import {entryPlan} from './scenario-policy.mjs';
import {create,transition,DAY} from '../checkup/engine.mjs';
import {bank} from './catalog.mjs';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
const data=study(),runs=data.runs;
test('deterministic scenario table is reproducible',()=>{
 assert.equal(data.calibrated,false);assert.equal(runs.length,12*(profiles.length+4));
 assert.ok(tabulate(data)===readFileSync(new URL('scenario-results.tsv',import.meta.url),'utf8').replaceAll('\r',''),'regenerate after reviewing the change');
});
test('all exposures count once and no unsupported promotion appears',()=>{
 for(const r of runs){
   assert.deepEqual(r.faults,[]);
   assert.equal(r.path.length,new Set(r.path.map(x=>x.id)).size);
   assert.equal(r.blocks.at(-1).end,r.total);
   assert.ok(r.active>=r.firstStop.active&&r.unknown>0);
   for(const x of r.path.filter(x=>['held','help'].includes(x.result)))assert.ok(!['pair','later','choicePair'].includes(x.status));
   assert.ok(r.inferred.every(c=>!r.path.some(x=>x.code===c)))
 }
});
for(const grade of [1,2,3,4,5,6])test('G'+grade+' both scopes, first signal, hold, two new questions, delayed and contrary responses',()=>{
 for(const until of [false,true]){
   const group=runs.filter(r=>r.grade===grade&&r.until===until);
   const pick=(profile,earlyCalc=false,waitOnHold=false)=>group.find(r=>r.profile===profile&&r.pace==='mid'&&r.earlyCalc===earlyCalc&&r.waitOnHold===waitOnHold);
   const clean=pick('clean'),a=pick('arithmetic'),b=pick('arithmetic',true);
   assert.equal(clean.incorrect,null);assert.equal(clean.offer,null);
   assert.equal(clean.firstStop.n,grade===5?(until?11:10):5);
   assert.deepEqual(b.path.slice(0,5).map(x=>x.id),a.path.slice(0,5).map(x=>x.id));
   assert.equal(b.firstStop.n,5);assert.equal(b.incorrect.n,Math.min(a.incorrect.n,6));
   for(const r of [a,b,pick('concept')]){
     assert.deepEqual(r.incorrect,r.firstTarget);assert.deepEqual(r.offer,r.incorrect);
     assert.equal(r.final,'wrong')
   }
   const slip=pick('slip');
   assert.equal(slip.incorrect.n,a.incorrect.n);
   assert.equal(slip.path.filter(x=>x.result==='wrong').length,1);
   assert.equal(pick('chance').final,'correct');
   assert.equal(pick('chance').incorrect,null);
   for(const r of [pick('reading'),pick('stop'),pick('resume'),pick('uncertain')]){
     assert.equal(r.held,1);assert.equal(r.incorrect,null);assert.ok(r.offer)
   }
   assert.equal(pick('stop').total,2);
   const resume=pick('resume'),wait=pick('resume',false,true);
   assert.equal(resume.restart.next,resume.restart.pending);assert.equal(resume.restart.next,resume.path[2].id);
   assert.equal(resume.total-wait.total,grade===5?2:0);
   for(const r of [pick('recovery'),pick('support'),pick('retention'),pick('forget')]){
     assert.equal(r.firstLesson.n,r.offer.n);
     assert.ok(r.firstLesson.active<r.pairAt.active);
     assert.deepEqual(r.path.slice(r.offer.n,r.offer.n+2).map(x=>x.stage),['repair','repair']);
     assert.equal(r.pairAt.n,r.firstLesson.n+2)
   }
   assert.ok(pick('retention').recall.gapMs>=2*DAY);
   assert.equal(pick('retention').final,'later');assert.equal(pick('forget').final,'mixed')
 }
});
test('ambiguous answers remain optional, not positive evidence',()=>{
 assert.equal(data.ambiguous.length,36);
 for(const r of data.ambiguous)assert.ok(!r.forced&&!r.duplicate&&r.mastery===null)
});
test('reading, meaning, formulation and arithmetic do not stand in for one another',()=>{
 for(const r of data.stories){
   assert.equal(r.fixture,r.g===5);
   for(const [condition,row] of Object.entries(r.runs)){
     for(const [step,value] of Object.entries(row)){
       const mismatch=condition===step||(condition==='calculation'&&['value','answer','check'].includes(step));
       assert.equal(value,condition==='reading'&&step==='form'?'held':mismatch?'contrast':'correct',r.g+' '+condition+' '+step)
     }
   }
 }
});
test('history adapter refuses pairs without delayed evidence or with flags, accepts four complete independent records',()=>{
 for(const {g,cases} of data.imports){
   assert.equal(cases.length,7);
   assert.ok(cases.every(x=>!x.strictReuse));
   const now=data.epoch,first=entryPlan(bank,graph,g,{now}).ids[0];
   const f=bank.families.find(x=>x.items[0].id===first),code=f.code;
   let s=create();
   const push=(a,d,value)=>{s=transition(bank,s,a,{code,revision:s.revision,value},now-d*DAY)};
   push('start',6);push('answer',5,f.items[0].answer);
   push('independent',4.5);push('answer',4,f.items[4].answer);push('answer',3,f.items[5].answer);
   push('delayed',.6);push('answer',.5,f.items[6].answer);
   const view=(history,params={})=>entryPlan(bank,graph,g,{history,sameLearner:true,now,...params});
   const good=view(s);assert.equal(good.ids.length,4);assert.equal(good.previous[0].used.length,4);
   assert.equal(good.previous[0].today,'unseen');assert.deepEqual(good.mastered,[]);
   assert.equal(view(s,{sameLearner:false}).previous.length,0);
   for(const bad of [{cued:true},{assisted:true},{afterFeedback:true},{result:'held'},{reason:'reading'},{at:now+1},{edition:99}]){
     const h=structuredClone(s);Object.assign(h.answers[2],bad);
     assert.equal(view(h).previous.length,0)
   }
 }
});
test('sweep one invisible hole at each of 260 anchor locations per eligible scope',()=>{
 assert.equal(data.visibility.length,12);
 for(const row of data.visibility){
   const {grade,until,visible,hidden,possible,inferredOnly}=row;
   assert.equal(visible.length+hidden.length,possible);
   assert.equal(new Set([...visible.map(v=>v.code),...hidden]).size,possible);
   assert.ok(hidden.length>0);
   assert.deepEqual(inferredOnly,grade===5&&until?['G4PART']:[]);
   const clean=runs.find(r=>r.profile==='clean'&&r.pace==='mid'&&r.grade===grade&&r.until===until);
   assert.equal(row.first,clean.firstStop.n);
   // The predicted first signal agrees with the actual failing runs.
   for(const r of runs.filter(r=>r.grade===grade&&r.until===until&&!r.earlyCalc&&['concept','arithmetic'].includes(r.profile))){
     assert.equal(visible.find(x=>x.code===r.target).at,r.incorrect.n)
   }
 }
});
