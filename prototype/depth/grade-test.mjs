import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {course,combined,review} from './courses.mjs';
import {cards,mark,evidence,block,focusOne,nextHelp,pathLabel} from './mixed.mjs';
import {bank} from './catalog.mjs';
import {pilot,days} from './engine.mjs';
import {worked} from './examples.mjs';
const p=pilot(bank,3),t=1800000000000;
const plan=JSON.parse(readFileSync(new URL('grade-plan.json',import.meta.url)));
const respond=(s,value,reason='')=>{const task=p.plan(s,t);return p.answer(s,task.id,value??p.q(task.id).answer,reason,t)};
function first(experimental=false){
 const s=p.start(true,'wide',t);s.experimental=experimental;
 for(let k=0;k<5;k++)respond(s);
 assert.ok(s.stopped);p.resume(s);
 return s
}
test('all grades keep two explicit paths; all six pilots are executable',()=>{
 assert.equal(plan.tracks.length,6);assert.equal(plan.pending.length,189);
 assert.equal(new Set([...plan.pending,...plan.reviewed].map(x=>x.code)).size,201);
 assert.deepEqual(plan.tracks.filter(c=>c.live).map(c=>c.grade),[1,2,3,4,5,6]);
 assert.deepEqual([...new Set(plan.reviewed.map(x=>x.grade))].sort(),[1,2,3,4,5,6]);
 assert.throws(()=>course(7),/design_only/);
 for(const c of plan.tracks)for(const a of c.routes)assert.equal(a.sequence.length,new Set(a.sequence).size);
 for(const r of plan.reviewed){assert.equal(p.grade(r.id,r.answer,'').kind,'correct');assert.ok(review[r.code].every(Boolean))}
});
test('5 separate opportunities, not a blanket pass, both scopes',()=>{
 for(const until of [false,true]){
  const s=p.start(until,'wide',t);
  for(let i=0;i<5;i++){const r=respond(s);assert.equal(r.c,course(3).routes[+until].sequence[i]);assert.ok(worked[r.c].length===2)}
  assert.equal(p.plan(s,t),null);assert.equal(p.status(s,'DIV',t),'unknown');assert.equal(p.deferred(s,t).length,0);
  p.resume(s,'wide');assert.equal(p.plan(s,t).id,p.anchor('G3DUNIT'));
  if(!until)assert.throws(()=>p.inspect(s,'TEN'));
 }
});
test('ordinary grade 3 route checks the two graph skills directly',()=>{
 const s=first(),found=[];
 for(let i=0;i<20;i++){
   const task=p.plan(s,t);
   if(!task){if(!s.stopped)break;p.resume(s);continue}
   found.push(respond(s).id);
 }
 assert.ok(found.includes('G3B3BARREAD-1')&&found.includes('G3B3BARSCALE-1'));
 assert.ok(!found.includes(combined.id));
 assert.equal(p.deferred(s,t).length,0);
});
test('a grade 5 repair pair does not silently suppress an R4 screen',()=>{
 const api=pilot(bank),s=api.start(true,'wide',t);
 s.broad=['R1'];
 api.answer(s,'R1','20','',t);api.decide(s,'learn',t);api.leaveLesson(s,t);
 api.answer(s,'R5','50','',t);api.answer(s,'R6','40','',t);api.resume(s);
 const visited=[];
 for(let i=0;i<12;i++){
   const task=api.plan(s,t);
   if(!task){if(!s.stopped)break;api.resume(s);continue}
   visited.push(task.id);api.answer(s,task.id,api.q(task.id).answer,'',t);
 }
 assert.ok(visited.includes('R4'));
});
test('open result boxes and separate written arithmetic are recognised',()=>{
 for(const c of cards){
   assert.equal(mark(c,'form',c.expression+'＝□').result,'match');
   assert.equal(mark(c,'form','□＝'+c.expression).result,'match');
   const asserted=mark(c,'form',c.expression+'＝'+(+c.answer+1));
   assert.equal(asserted.result,'match');
   assert.equal(asserted.writtenResult,'contrast');
   assert.equal(mark(c,'form',c.foil+'＝□').result,'contrast');
 }
 assert.equal(mark(cards[4],'form','4+4+4=□').notation,'repetition');
 const s={rows:[{id:7,step:'form',result:'match'}],supported:[2],supportedAtStart:[]};
 assert.doesNotMatch(pathLabel(s,7),/説明のあと/);
});
test('joint observation requires both prior contexts, is revocable and time-limited',()=>{
 const s=first(true);assert.equal(p.plan(s,t).id,combined.id);
 assert.equal(combined.answer,String(combined.max/combined.intervals*combined.height));
 assert.ok(Object.values(combined.predictions).every(x=>x!==combined.answer));
 respond(s,'１５');assert.equal(p.deferred(s,t).length,2);
 assert.equal(p.status(s,'G3B3BARREAD',t),'inferred');
 assert.equal(p.status(s,'G3B3BARSCALE',t),'inferred');
 assert.equal(p.deferred(s,t+days).length,0);assert.equal(p.plan(s,t+days).id,'G3B3BARSCALE-1');assert.equal(p.status(s,'G3B2SCALE',t),'unknown');
 p.request(s,'G3B3BARREAD-1');respond(s,'6');assert.equal(p.deferred(s,t).length,0);
});
test('avoid the combined task when a component is blocked or already checked',()=>{
 for(const override of [{kind:'held'},{kind:'wrong'},{cued:true},{edition:765},{at:t-days}]){
   const s=first(true);Object.assign(s.log[2],override);assert.notEqual(p.plan(s,t).id,combined.id)
 }
 const s=first(true);p.inspect(s,'G3B3BARSCALE');respond(s);assert.notEqual(p.plan(s,t).id,combined.id)
});
test('different bridge responses direct different contrasts, differentiated from input',()=>{
 for(const [v,id] of [['3','G3B3BARSCALE-1'],['5','G3B3BARREAD-1']]){
  const s=first(true);respond(s,v);assert.equal(s.offer.branch.id,id);p.decide(s,'check');respond(s);
  assert.equal(p.deferred(s,t).length,0)
 }
 for(const reason of ['support','guess','reading','input','unsure']){
  const s=first(true);respond(s,'15',reason);assert.equal(s.offer.branch,null);assert.equal(p.deferred(s,t).length,0)
 }
 const s=first(true);assert.throws(()=>respond(s,'15冊'),/invalid_input/);assert.equal(s.log.length,5)
});
test('alternate answers after support require both new observations before recall',()=>{
 const s=p.start(false,'wide',t);respond(s);respond(s,'','unsure');p.decide(s,'learn',t);p.leaveLesson(s,t);
 assert.equal(respond(s).id,'G3CIRCLE-5');assert.ok(!s.due.G3CIRCLE);
 assert.equal(respond(s).id,'G3CIRCLE-6');assert.equal(s.due.G3CIRCLE,t+days);
 assert.equal(p.plan(s,t).id,'G3B3TICKS-1');p.resume(s);assert.equal(p.plan(s,t+days).id,'G3CIRCLE-7');
});
test('one focused review after all expressions, held is not wrong, no evidence leakage',()=>{
 const queue=block(),s={rows:[],previous:[],queue,pause:true,supported:[]};
 assert.throws(()=>focusOne(s,2));
 s.rows=queue.splice(0,5).map(x=>({...x,...mark(cards[x.id],'form',cards[x.id].expression)}));focusOne(s,2);
 assert.equal(s.queue.length,5);assert.ok(s.queue.every(x=>x.id===2));
 s.rows.push({id:2,step:'meaning',...mark(cards[2],'meaning',cards[2].meaning[1])});
 assert.equal(nextHelp(s,2),'meaning');assert.equal(evidence(s,3).meaning.result,'unknown');
 assert.equal(evidence(s,2).form.result,'match');assert.equal(evidence(s,2).check.result,'unknown');
 s.rows.push({id:2,step:'answer',...mark(cards[2],'answer','','input')});
 assert.equal(nextHelp(s,2),'access');s.supported.push(2);assert.match(pathLabel(s,7),/説明のあと/);
 assert.equal(evidence(s,7).form.result,'unknown');
});
test('deferred input never forces the same interface on the next fine block',()=>{
 const s=p.start(true,'wide',t);respond(s,'','input');p.decide(s,'later',t);p.resume(s);
 assert.equal(p.plan(s,t).id,'G3CIRCLE-1');assert.equal(p.status(s,'DFACT',t),'held');
});
test('the counterexample remains visible even with apparently clean answers',()=>{
 const x=plan.runs.find(r=>r.missed);assert.equal(x.missed,'G3B3BARSCALE-1');
 for(const r of plan.runs.filter(r=>r.firstOffer))assert.equal(r.deferred.length,0);
});
