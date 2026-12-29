import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {compare,aggregate,tsv} from './operation-comparison.mjs';
import {samples,choose,markDifference,differences} from './operation-samples.mjs';
import {bank} from './catalog.mjs';
test('1320 traces over four policies, no invented mastery, guesses and holds remain ungraded',()=>{
 const data=compare();
 assert.equal(data.length,1320);
 assert.equal(tsv(aggregate(data)),readFileSync(new URL('operation-results.tsv',import.meta.url),'utf8').replaceAll('\r',''));
 const mid=aggregate(data).filter(x=>x.grade==='4-6'&&x.pace===1);
 assert.deepEqual(mid.map(x=>x.missed),[20,14,16,0]);
 for(const r of data){
   assert.equal(r.mastery,0);
   assert.equal(r.signal,!r.first?'unseen':({wrong:'wrong',clean:'correct',hold:'held',guess:'held',help:'help'})[r.condition]);
   assert.equal(new Set(r.path.split(' ')).size,r.asked);
   if(r.policy!=='all')assert.ok(r.asked<=6)
 }
});
test('one reviewed response does not cover other operations or promote prior exposures',()=>{
 const a={gradeLevel:4,until:false,log:[{id:'G4B2DECOPS-1',kind:'correct'}],queue:[],focus:[],history:{used:['G4B2DIV-1']}};
 assert.deepEqual(samples(a).map(x=>x.state),['correct','unseen','unseen','seen']);
 assert.equal(samples(a)[3].available,false);
 a.gradeLevel=6;assert.deepEqual(samples(a).map(x=>x.state),['outside','outside','unseen','unseen']);
 assert.throws(()=>markDifference(a,'7/12'))
});
test('subtraction supplements have distinct data, exact rational scoring and no implicit promotion',()=>{
 const a={gradeLevel:5};
 assert.throws(()=>markDifference(a,'2/0'));
 assert.equal(markDifference(a,'','support').kind,'help');
 assert.equal(markDifference(a,'26/48').kind,'correct');
 assert.equal(a.differences[1].afterExample,true);assert.throws(()=>markDifference(a,'13/24'));
 for(const item of differences){
   const [n,d,m,e]=item.prompt.match(/\d+/g).map(Number);
   const [u,v]=item.answer.split('/').map(Number);
   assert.equal(u*d*e,(n*e-m*d)*v);
   const key=s=>s.replace(/\s+/g,'').replaceAll('−','-');
   assert.ok(!bank.families.some(f=>f.items.some(q=>key(q.prompt).includes(key(item.prompt)))))
 }
});
test('deferred subtraction: restore the unused card with no replay, reset or mastery credit',()=>{
 const p={initialDone:()=>true};
 for(const gradeLevel of [5,6])for(const reason of ['support','reading','input','']){
   const first={gradeLevel,until:true,queue:[],focus:[],log:[]};
   assert.equal(choose(p,first,'diff-a'),'difference');
   const prev=markDifference(first,reason?'':'7/12',reason);
   const a=JSON.parse(JSON.stringify(first));
   const card=samples(a)[1];assert.equal(card.state,prev.kind);assert.equal(card.id,'diff-b');
   assert.ok(card.available);assert.throws(()=>choose(p,a,'diff-a'));
   assert.equal(choose(p,a,'diff-b'),'difference');
   const second=markDifference(a,'13/24');
   assert.equal(second.afterExample,prev.kind!=='held');
   assert.equal(second.kind,'correct');assert.equal(second.mastery,null);
   assert.deepEqual(a.differences.map(r=>r.id),['diff-a','diff-b']);
   assert.ok(!samples(a)[1].available);assert.throws(()=>choose(p,a,'diff-b'));
   assert.deepEqual(a.log,[])
 }
});
