import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
import {supplements} from './neutral-probes.mjs';
import {goals,trace} from './anchor-check.mjs';
import {cases,pairs} from './anchor-cases.mjs';

const family=c=>bank.families.find(x=>x.code===c);
const expected={
 KEEP:[1,2,0], ATTRIBUTE:[1,2,3], BOXPAREN:[2,2,2], G4B4REFLECT:[4,2,3],
 G5B3CYCLE:[5,2,2], G5B3PROBLEM:[5,2,2], G5B3PLAN:[5,2,2], G5B3ANALYZE:[5,2,3],
 G4B2REASON:[4,2,2], G3B3SPHERE:[3,2,2]
};
const overlaps={
 KEEP:['KEEP1=H2','KEEP2=H2','KEEP3=H1','KEEP4=H2'],
 ATTRIBUTE:['ATTRIBUTE2=H2','ATTRIBUTE3=H1'],
 G5B3ANALYZE:['G5B3ANALYZE-2=H2','G5B3ANALYZE-3=H1'],
 G3B3SPHERE:['G3B3SPHERE-3=H1']
};
for(const g of goals)test('review '+g.code+' / actual branches, held, help, two unseen, delayed',()=>{
 const c=g.code,f=family(c),[grade,h1,h2]=expected[c];
 const route=trace(g);
 assert.equal(f.grade,grade);
 assert.deepEqual(route.matches,overlaps[c]||[]);
 assert.deepEqual(route.answers,f.items.slice(4,7).map(x=>x.id));
 for(const [index,h] of [[h1,'H1'],[h2,'H2']]){
  const [kind,matches,to]=route[h];
  assert.equal(kind,index?'wrong':'correct');
  assert.deepEqual(matches,index?(c==='G3B3SPHERE'?['H1','H2']:[h]):[]);
  assert.equal(to,index?f.items[index-1].id:undefined);
 }
});
test('diagnostic and contrast items are distinct; no scoring contract for teacher cards',()=>{
 assert.deepEqual(goals.map(g=>g.code).sort(),Object.keys(pairs).sort());
 assert.equal(cases.length,20);
 const ids=new Set(bank.families.flatMap(f=>f.items.map(q=>q.id)));
 for(const q of cases){
  assert.equal(pairs[q.code].length,2);
  assert.ok(!ids.has(q.id));ids.add(q.id);
  assert.ok(q.rows.every(r=>r.length===q.rows[0].length));
  assert.ok(q.limit&&q.why&&q.ask&&!q.predictions);
  if(q.options.length)assert.equal(q.options.filter(x=>x===q.key).length,1);
  else assert.match(q.key,/^\d+$/);
 }
 for(const c of ['KEEP','G3B3SPHERE'])assert.deepEqual(supplements[c].items.map(x=>x.id),[1,2].map(i=>'N-'+c+'-'+i));
});
test('diagnose position cues explicitly, not a score bonus',()=>{
 const fives=goals.filter(g=>g.code.startsWith('G5B3'));
 assert.equal(fives.length,4);
 for(const g of fives){
  const sequence=family(g.code).items.map(q=>q.choices.indexOf(q.answer)+1);
  // Snapshot finding. Re-review rather than retaining this warning after a bank edit.
  assert.deepEqual(sequence,[1,3,2,1,3,2,1]);
 }
});
test('arithmetic and bounds for the contrasting examples',()=>{
 const ans=c=>pairs[c].map(x=>Number(x.key));
 assert.deepEqual(ans('KEEP'),[5,5-1]);
 assert.deepEqual(ans('BOXPAREN'),[17-6,9-4]);
 assert.equal(43+19,62);assert.notEqual(43+19,52);
 assert.equal(ans('G4B4REFLECT')[1],84-27);
 assert.deepEqual(ans('G4B2REASON'),[2*11,2*(18-1)]);
 const [diff,avg]=pairs.G5B3ANALYZE;
 const days=q=>q.rows.slice(1).map(([day,n])=>[day,parseInt(n)]);
 const daily=days(diff);
 assert.deepEqual(daily.filter(([,n],i)=>i>0&&n<daily[i-1][1]).map(([day])=>day+'曜日'),[diff.key]);
 assert.equal(days(avg).reduce((s,[,v])=>s+v,0)/days(avg).length,Number(avg.key));
});
import {reviewed,exposure,afterSupportEvidence} from './anchor-acceptance.mjs';
test('exercise IDs and content overlap remain distinct from independent scoring',()=>{
 for(const g of goals){
  const spec=reviewed[g.code],items=family(g.code).items;
  assert.equal(spec.topic,g.topic);
  for(const slot of spec.sameFacet)assert.ok([5,6,7].includes(slot));
  for(const route of spec.routes){
   assert.deepEqual(exposure(g.code,route,'visit'),{possibleOverlapIds:[],needsContentReview:false});
   const observed=exposure(g.code,route,'worked');
   assert.equal(observed.needsContentReview,true);
   for(const id of observed.possibleOverlapIds)assert.ok(items.slice(0,4).some(x=>x.id===id));
  }
  for(const route of spec.reject||[])assert.throws(()=>exposure(g.code,route,'worked'));
 }
 const box=[{route:'parentheses-box/1',kind:'worked'}];
 assert.equal(afterSupportEvidence('BOXPAREN',{id:'BOXPAREN1',slot:1},box),'possible-repeat');
 assert.equal(afterSupportEvidence('BOXPAREN',{id:'BOXPAREN5',slot:5},box),'needs-content-review');
 assert.equal(afterSupportEvidence('BOXPAREN',{id:'BOXPAREN5',slot:5},[{...box[0],kind:'visit'}]),'eligible-facet');
 assert.equal(afterSupportEvidence('BOXPAREN',{id:'BOXPAREN6',slot:6},box),'different-facet');
 assert.equal(afterSupportEvidence('G5B3CYCLE',{id:'G5B3CYCLE-5',slot:5}),'different-facet');
 assert.deepEqual(exposure('KEEP','keep-count/1','worked').possibleOverlapIds,['KEEP1','KEEP3']);
 assert.deepEqual(exposure('KEEP','keep-count/2','worked').possibleOverlapIds,['KEEP2']);
 assert.deepEqual(exposure('ATTRIBUTE','what-measure/1','worked'),{possibleOverlapIds:[],needsContentReview:true});
 for(const card of cases)assert.equal(afterSupportEvidence(card.code,{id:card.id,slot:5}),'review-only');
});

test('The review cards do not supply the missing value or a fixed position cue',()=>{
 const q=pairs.G4B4REFLECT[1];
 assert.ok(![q.ask,...q.rows.flat()].some(text=>text.includes(q.key)));
 assert.equal(q.key,String(84-27));
 for(const pair of Object.values(pairs)){
   const positions=pair.filter(q=>q.options.length).map(q=>q.options.indexOf(q.key)+1);
   if(positions.length===2)assert.notEqual(...positions);
 }
 const distribution=size=>cases.filter(q=>q.options.length===size)
   .reduce((counts,q)=>{counts[q.options.indexOf(q.key)]++;return counts},Array(size).fill(0));
 assert.deepEqual(distribution(2),[4,3]);
 assert.deepEqual(distribution(3),[1,2,2]);
});
