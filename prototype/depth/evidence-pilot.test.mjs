import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {days} from './engine.mjs';
import {reviewed} from './anchor-acceptance.mjs';
import {evidencePilot,workedBefore,evidenceGate} from './evidence-pilot.mjs';
import {statistics} from './stat-contrasts.mjs';
import {beginCheck,badge,checkRoute} from './island-model.mjs';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
const t=1800000000000;
const original=c=>bank.families.find(f=>f.code===c);
function setup(c,opt){
 const p=evidencePilot(bank,original(c).grade,graph),s=p.start(true,'wide',t,opt),f=p.family(c);
 return {p,s,f,qs:f.items}
}
test('nine old key collisions are removed or limited in the live edition',()=>{
 const ids=[];
 for(const c of Object.keys(reviewed)){
  const {p,qs}=setup(c);
  for(const [i,q] of original(c).items.entries()){
   const next=qs[i];
   for(const v of Object.values(next.predictions))assert.notEqual(v,next.answer);
   if(!Object.values(q.predictions).includes(q.answer))continue;
   ids.push(q.id);
   assert.ok(next.limited||next.edition>=(q.edition||0)+1);
   const r=p.grade(q.id,next.answer,'');
   assert.equal(r.kind,'correct');assert.deepEqual(r.matches,[]);
  }
 }
 assert.equal(ids.length,9);
});
test('copying seven is correct, not direct proof. A skipped contrast is optional',()=>{
 const {p,s}=setup('KEEP');beginCheck(p,s,'KEEP',t);
 const r=p.answer(s,'KEEP1','7','',t+1);
 assert.ok(r.limited&&r.part);
 assert.equal(p.summary(s).rows.find(x=>x.code==='KEEP').direct,0);
 assert.equal(p.status(s,'KEEP'),'unknown');
 const copy=structuredClone(s);
 p.decide(copy,'later');assert.equal(copy.focus.length,0);assert.equal(copy.offer,null);
 p.decide(s,'check');assert.equal(p.plan(s).id,'KEEP2');
 assert.equal(p.answer(s,'KEEP2','8').kind,'wrong');
});
test('sphere ambiguous answer cannot determine cause; next diagram distinguishes first choice',()=>{
 const {p,s}=setup('G3B3SPHERE');beginCheck(p,s,'G3B3SPHERE',t);
 const r=p.answer(s,'G3B3SPHERE-1','1');
 assert.deepEqual(r.matches,['H1','H2']);
 p.decide(s,'check');
 const q=p.q(p.plan(s).id);assert.equal(q.id,'G3B3SPHERE-2');
 assert.deepEqual(q.predictions,{H1:'2',H2:'1'});assert.equal(q.answer,'3')
});
test('statistics keys are balanced across and within series, not copied after coaching',()=>{
 const lists=Object.keys(statistics).map(c=>setup(c).qs.map(q=>q.answer));
 const counts=xs=>['1','2','3'].map(v=>xs.filter(x=>x===v).length);
 for(const list of [...lists,lists.flat(),...lists[0].map((_,i)=>lists.map(x=>x[i]))]){
   const ns=counts(list);assert.ok(Math.max(...ns)-Math.min(...ns)<=1)
 }
 assert.deepEqual(counts(lists.flat()),[10,9,9]);
 assert.equal(new Set(lists.map(xs=>xs.slice(4,6).join(''))).size,4);
});
for(const c of Object.keys(statistics))test(c+' both wrong answers, learner holds, and all 21 choices',()=>{
 const {p,s,qs}=setup(c);
 for(const q of qs){
  assert.equal(q.edition,3);assert.equal(new Set(q.labels).size,3);
  assert.ok(q.why&&!q.prompt.includes('同じ機会'));
  for(const v of q.choices)assert.equal(p.grade(q.id,v,'').kind,v===q.answer?'correct':'wrong',q.id);
 }
 beginCheck(p,s,c,t);
 for(const [i,h] of ['H1','H2'].entries()){
  const a=structuredClone(s),q=qs[0],v=q.predictions[h];
  const r=p.answer(a,q.id,v,'',t+1);assert.deepEqual(r.matches,[h]);
  p.decide(a,'check',t+2);assert.equal(p.plan(a).id,qs[i+1].id);
  const contrast=p.answer(a,qs[i+1].id,qs[i+1].answer,'',t+3);
  assert.ok(contrast.part);assert.deepEqual(contrast.matches,[]);
  assert.equal(p.status(a,c),'wrong');
 }
 for(const reason of ['reading','input','guess','unsure']){
   const copy=structuredClone(s),r=p.answer(copy,qs[0].id,'',reason,t+1);
   assert.equal(r.kind,'held');assert.deepEqual(r.matches,[]);
   p.decide(copy,'later');assert.deepEqual(copy.focus,[]);
 }
});
for(const c of Object.keys(reviewed))test(c+' worked example, fresh pair, reload and delayed check',()=>{
 const {p,s,qs}=setup(c);
 beginCheck(p,s,c,t);
 assert.equal(p.answer(s,qs[0].id,'','support',t+1).kind,'help');
 p.decide(s,'learn',t+2);p.leaveLesson(s,t+3);
 const copy=JSON.parse(JSON.stringify(s));p.refresh(copy);
 for(let i=4;i<7;i++){
  const now=t+i+(i===6?days:0);
  if(i===6)beginCheck(p,copy,c,now);
  const q=qs[i];assert.equal(p.plan(copy,now)?.id,q.id);
  assert.ok(!p.excluded(copy,q.id));
  const r=p.answer(copy,q.id,q.answer,'',now);
  assert.equal(r.kind,'correct');assert.ok(!r.part&&!r.evidenceHold,q.id);
  if(i===5)assert.equal(copy.due[c],now+days);
 }
 const row=p.summary(copy,t+days+8).rows.find(x=>x.code===c);
 assert.equal(row.direct,3);assert.ok(row.support);
 assert.equal(row.status,'later');
 if(qs.slice(4).some(q=>q.choices))assert.notEqual(badge(p,copy,row,t+days+8).key,'star');
});
test('exercise overlaps are checked by operation, not id or raw answer',()=>{
 for(const c of ['BOXPAREN','KEEP']){
  const {p,s,qs}=setup(c),q=qs[0];
  s.queue.push({id:q.id,stage:'manual'});s.focus.push({id:q.id,stage:'probe'});
  s.events.push({c,type:'practice',source:'map-open'});
  assert.equal(workedBefore(s,c,q),false);
  s.events.push({c,type:'practice',source:'map-support',completedStage:reviewed[c].routes[0],review:3});
  assert.ok(workedBefore(s,c,{...q,id:'different'}));
  assert.ok(!workedBefore(s,c,qs[4]));
  p.refresh(s);assert.equal(s.queue.length+s.focus.length,0);
  assert.equal(checkRoute(p,s,c,t),'pair');beginCheck(p,s,c,t);assert.equal(p.plan(s).id,qs[4].id);
  assert.throws(()=>p.answer(s,q.id,q.answer),/stale/);
 }
});
test('unknown assistance keeps practice usable and out of self-check evidence',()=>{
 const c='KEEP',{p,s,qs,f}=setup(c);
 s.events.push({c,type:'practice',source:'map-support',at:t});
 assert.equal(evidenceGate(s,f,{id:'REVIEW-KEEP-1'}),'review-only');
 assert.equal(evidenceGate(s,f,original(c).items[5]),'different-facet');
 assert.equal(evidenceGate(s,f,qs[4]),'needs-content-review');
 beginCheck(p,s,c,t);
 for(const q of qs.slice(4,6)){
  const r=p.answer(s,q.id,q.answer);
  assert.equal(r.evidenceHold,'needs-content-review');assert.ok(r.part);
 }
 assert.equal(s.due[c],undefined);assert.equal(p.status(s,c),'unknown');
 assert.equal(p.summary(s).rows.find(r=>r.code===c).direct,0);
});
test('only an opted-in history can suppress the repeated exercise; opening does not',()=>{
 const history={version:'checkup/1',answers:[],seen:[],practice:[{kind:'hint',code:'BOXPAREN',at:t-1}]};
 for(const [sameLearner,kind,blocked] of [[false,'hint',false],[true,'link_opened',false],[true,'hint',true]]){
   history.practice[0].kind=kind;
   const {p,s}=setup('BOXPAREN',{sameLearner,history});
   assert.equal(p.excluded(s,'BOXPAREN1'),blocked);
 }
});
test('a new example between two forms invalidates the pair',()=>{
 const c='G5B3PLAN',{p,s,qs}=setup(c);
 s.events.push({type:'practice',source:'pilot-example',review:3,c,at:t});
 beginCheck(p,s,c,t);p.answer(s,qs[4].id,qs[4].answer,'',t+1);
 s.events.push({type:'practice',source:'pilot-example',review:3,c,at:t+2});
 assert.ok(p.answer(s,qs[5].id,qs[5].answer,'',t+3).interrupted);
 assert.equal(s.due[c],undefined);
});

test('a stage alone cannot release a post-support pair without a verified example',()=>{
 const c='BOXPAREN';
 for(const [stage,review,workedArgs,credit] of [
   ['parentheses-box/1',3,[7,3],true],['parentheses-box/1',3,undefined,false],
   ['parentheses-box/1',3,[99,8],false],['strategy/1',3,[7,3],false],
   ['parentheses-box/1',2,[7,3],false],[undefined,3,[7,3],false]
 ]){
   const {p,s,qs}=setup(c);
   s.events.push({type:'practice',source:'map-support',c,completedStage:stage,review,workedArgs,at:t});
   beginCheck(p,s,c,t+1);
   for(const [i,q] of qs.slice(4,6).entries()){
     const r=p.answer(s,q.id,q.answer,'',t+2+i);assert.equal(!r.part,credit)
   }
   assert.equal(!!s.due[c],credit)
 }
});
test('same numerical operation in a fresh slot blocks the entire pair, not only the anchor',()=>{
 const c='BOXPAREN',{p,s,qs}=setup(c);
 s.events.push({type:'practice',source:'map-support',c,at:t,workedArgs:[10,4]});
 assert.equal(p.excluded(s,qs[4].id),true);
 assert.deepEqual(p.reserve(s,c,'repair'),[]);
 assert.equal(evidenceGate(s,p.family(c),qs[4]),'possible-repeat');
});
test('a former edition remains readable but cannot finish a new pair',()=>{
 const c='G5B3PROBLEM',{p,s,qs}=setup(c);
 const legacy=original(c).items;
 s.log=legacy.slice(4,6).map((q,i)=>({id:q.id,c,stage:'repair',kind:'correct',at:t+i,edition:q.edition||0}));
 s.due[c]=t+days+1;
 p.refresh(s);
 assert.equal(s.due[c],undefined);
 assert.strictEqual(p.feedbackForm(s.log[0]),legacy[4]);
 assert.ok(s.log.every(r=>r.part&&r.evidenceHold==='different-edition'));
 assert.equal(p.summary(s).rows.find(r=>r.code===c).direct,0);
 assert.notEqual(qs[4].edition,legacy[4].edition);
});
test('a delayed response after intervening help remains visible without unaided credit',()=>{
 const c='G5B3ANALYZE',{p,s,qs}=setup(c);
 beginCheck(p,s,c,t);p.answer(s,qs[0].id,'','support',t+1);p.decide(s,'learn',t+2);p.leaveLesson(s,t+3);
 assert.equal(s.limit,2);
 for(let i=4;i<6;i++)p.answer(s,qs[i].id,qs[i].answer,'',t+i);
 s.events.push({type:'practice',source:'pilot-example',review:3,c,at:t+8});
 s.log.push({id:'KEEP1',c:'KEEP',kind:'held',at:t+9,part:true});
 beginCheck(p,s,c,t+days+9);
 const r=p.answer(s,qs[6].id,qs[6].answer,'',t+days+10);
 assert.ok(r.interrupted&&r.part);
 assert.notEqual(p.status(s,c),'later')
});
test('day changes differ from global extrema and short expressions use the designated quantities',()=>{
 const {qs}=setup('G5B3ANALYZE');
 const values=q=>q.table.slice(1).map(row=>parseInt(row[1]));
 const key=i=>qs[i].labels[Number(qs[i].answer)-1];
 for(const i of [0,4,6]){
   const [a,b,c]=values(qs[i]);
   assert.ok(i===4?a>c&&c>b:a<c&&c<b);
 }
 assert.equal(key(1),'14−8');assert.deepEqual(values(qs[1]),[8,14]);
 assert.equal(key(2),'20−12');assert.deepEqual(values(qs[2]),[20,12]);
 assert.equal(key(3),'15÷（15＋5）');assert.deepEqual(values(qs[3]),[15,5]);
 assert.equal(key(5),'24−16');assert.deepEqual(values(qs[5]),[16,24]);
});
