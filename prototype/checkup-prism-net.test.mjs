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
const f=bank.families.find(f=>f.code==='G5B3NET'),code=f.code;
test('panel counts are unique after subtracting stock, with both mixed misses left ambiguous',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  for(const [i,q] of tasks.entries()){
    const {n,ready,view}=q.netTask;
    assert.equal(q.edition,28);
    assert.equal(E.oracle(q)[0],BigInt(q.answer));
    if(q.component){
      assert.equal(q.choices,undefined);assert.equal(M.responseUnit(q),'枚');
      assert.equal(q.answer,String(view==='cap'?1:n));
    }else{
      assert.equal(new Set(q.labels).size,4);assert.equal(new Set(q.counts.map(String)).size,4);
      const base=2-Number(view==='stock'),side=n-ready;
      assert.deepEqual(q.counts[Number(q.answer)-1],[base,side]);
      for(const [j,[a,b]] of q.counts.entries()){
        assert.equal(q.labels[j],'底面 '+a+' 枚　側面 '+b+' 枚');
        assert.ok((a===base||a===base-1)&&(b===side||b===side+1));
      }
      if(i===0||i===3){
        assert.deepEqual(q.counts[q.predictions.H1-1],[1,n]);
        assert.deepEqual(q.counts[q.predictions.H2-1],[2,n+1]);
      }
    }
    const keys=[q.answer,...Object.values(q.predictions)];
    assert.equal(new Set(keys).size,keys.length);
  }
  assert.equal(new Set(tasks.filter(q=>q.labels).map(q=>q.labels[q.answer-1])).size,7);
  for(const i of [4,7])assert.notEqual(tasks[i].answer,tasks[i+1].answer);
  const registry={steps:[['prisms-cylinders/3','','tb-g5-prism-cylinder'],['prisms-cylinders/4','',f.topic],['prisms-cylinders/5','',f.topic]]};
  for(const [i,stage] of [[0,4],[1,3]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'prisms-cylinders/'+stage);
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'prisms-cylinders/5');
  assert.equal(reviewLink(f,null,registry).step[0],'prisms-cylinders/5');
  assert.equal(reviewLink(f,null,registry,tasks[5]).step[0],'prisms-cylinders/4');
});
test('a single, mixed, contradicted, held or supported net reply cannot suggest a cause',()=>{
  const mixed=run(f);mixed.answer('2');assert.equal(mixed.q,f.items[1]);mixed.answer('0');mixed.answer('4');assert.equal(mixed.tip,null);
  for(const seq of [['1','1','4'],['4','8','2'],['4','9','1'],['1','0','2'],['4','6','2']]){
    const r=run(f);for(const v of seq)r.answer(v);
    assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['1',1,'０','4'],['4',2,'９','2']]){
    for(const mode of ['match','hint','input','reading','skip','unsure','support','guess']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['1枚','1/1','1.5'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
    }
  }
});
test('saved three-choice net drafts retain their original meaning and cannot produce a new tip',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'1');
  r.answer('1');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,true);
});
test('net and missing-panel problems need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('3');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('2');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'2':'1');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'3',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
