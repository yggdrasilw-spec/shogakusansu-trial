import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
import {reviewLink} from '../docs/checkup/refutation-items.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+f,import.meta.url)));
const bank=M.withPublishedBank(read('bank.json'),M.grade3BatchFiles.map(read),M.upperBatchFiles.map(read));
const t=Date.UTC(2026,11,28);
function run(f){
  let s=E.create();
  function act(action,args={}){s=E.transition(bank,s,action,{revision:s.revision,...args},t);}
  act('start',{code:f.code});
  return {act,get s(){return s;},get q(){return E.current(bank,s);},get tip(){return E.contrastTip(f,s);},
    get o(){return E.observation(bank,s,f.code,t);},answer(value,reason){act('answer',{value,reason});}};
}
const f=bank.families.find(f=>f.code==='G5SPEED'),code=f.code;
test('all speed labels and predictions agree with rates, and neither shortcut passes either independent pair',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.flatMap(q=>q.speedTask.records.map(r=>q.speedTask.unit+r))).size,18);
  const label=(x,y)=>x===y?'同じ速さ':(x>y?'A':'B')+' さんの方が速い';
  for(const [i,q] of tasks.entries()){
    const {unit,records:[[d,t],[e,u]]}=q.speedTask;
    assert.equal(q.edition,29);
    assert.equal(E.oracle(q)[0],BigInt(q.answer));
    assert.equal(new Set(q.labels).size,3);
    assert.equal(q.labels[q.answer-1],label(d/t,e/u));
    assert.ok(['分','秒'].includes(unit));
    assert.equal(d%t+e%u,0);
    assert.equal(!!q.component,i===1||i===2);
    if(i===1)assert.equal(d,e);
    if(i===2)assert.equal(t,u);
    if(i===0||i===3)assert.equal(d/t,e/u);
    if(i<4&&i!==2)assert.equal(q.labels[q.predictions.H1-1],label(d,e));
    if(i<4&&i!==1)assert.equal(q.labels[q.predictions.H2-1],label(u,t));
    const keys=[q.answer,...Object.values(q.predictions)];
    assert.equal(new Set(keys).size,keys.length);
    if(i>=4)assert.deepEqual(q.predictions,{});
  }
  for(const i of [4,7]){
    const pair=tasks.slice(i,i+2);
    assert.notEqual(pair[0].answer,pair[1].answer);
    assert.notEqual(pair[0].speedTask.table,pair[1].speedTask.table);
    for(const rule of [(d,t,e,u)=>label(d,e),(d,t,e,u)=>label(u,t),()=>label(1,0),()=>label(0,1),()=>label(1,1)]){
      assert.ok(pair.some(q=>rule(...q.speedTask.records.flat())!==q.labels[q.answer-1]));
    }
  }
  const registry={steps:[['unit-speed/4','',f.topic],['unit-speed/5','',f.topic]]};
  for(const [i,stage] of [[0,5],[1,4]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'unit-speed/'+stage);
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'unit-speed/5');
  assert.equal(reviewLink(f,null,registry,tasks[5]).step[0],'unit-speed/5');
});
test('only consistent unassisted evidence across all three speed contexts suggests a guide',()=>{
  for(const [a,i,b,c] of [['2',1,'1','2'],['1',2,'2','3']]){
    for(const probe of ['1','2','3'])for(const repeat of ['1','2','3']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      r.answer(probe);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      assert.equal(r.q,f.items[3]);r.answer(repeat);
      assert.equal(r.o.focusAttempts,2);
      assert.equal(r.tip,probe===b&&repeat===c?f.hypotheses[i-1]:null);
    }
    for(const mode of ['hint','input','reading','skip','unsure','support','guess']){
      const r=run(f);r.answer(a);
      if(mode==='hint')r.act('hint');else r.answer(b,mode);
      assert.equal(r.tip,null);
      if(r.q)r.answer(c);
      assert.equal(r.tip,null);
    }
  }
});
test('saved speed drafts retain their original meaning and cannot produce a new tip',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'1');
  r.answer('1');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,true);
});
test('speed diagrams and tables need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('3');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('1');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'2':'3');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'2',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
