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
const f=bank.families.find(f=>f.code==='G5RATIO'),code=f.code;
test('base and comparison lengths, unreduced proportions and the portion left have distinct exact answers',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.answer)).size,9);
  for(const [i,q] of tasks.entries()){
    const {p,known,forward,view}=q.percentBase;
    assert.equal(q.edition,32);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),i===2?'%':'cm');
    assert.equal(q.answer,String([75,50,70,64,55,40,60,42,28][i]));
    const [n,d]=E.oracle(q);assert.equal(n,BigInt(q.answer)*d);
    assert.ok(q.prompt.includes(i===1?'1.2 倍':p+'%'));
    if(view==='left')assert.equal(Number(q.answer)+p,100);
    else{
      assert.ok(q.prompt.includes(known+' cm'));
      assert.equal(forward,q.role==='transfer');
      assert.equal((forward?known:Number(q.answer))*p,100*(forward?Number(q.answer):known));
    }
    if(i===0||i===3){
      assert.equal(Number(q.predictions.H1)*100,known*p);
      assert.equal(Number(q.predictions.H2)*(100-p),known*100);
    }
    if(i===1)assert.deepEqual(q.predictions,{H1:'72'});
    if(i===2)assert.deepEqual(q.predictions,{H2:'30'});
    const keys=[q.answer,...Object.values(q.predictions)];
    assert.equal(new Set(keys).size,keys.length);
    if(i>=4)assert.deepEqual(q.predictions,{});
  }
  for(const i of [4,7]){
    const [a,b]=tasks.slice(i,i+2).map(q=>q.percentBase);
    assert.ok((a.p-100)*(b.p-100)<0);
    assert.ok(!a.forward&&b.forward);
  }
  const registry={steps:[['percentage-ratio/6','',f.topic],['percentage-ratio/5','','s5-part'],['percentage-ratio/7','','s5-part']]};
  for(const [i,stage] of [[0,6],[1,7]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'percentage-ratio/'+stage);
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'percentage-ratio/6');
  assert.equal(reviewLink(f,null,registry,tasks[5]).step[0],'percentage-ratio/5');
});
test('only consistent unassisted responses suggest multiplication or swapping the two portions',()=>{
  for(const [a,i,b,c] of [['12',1,'72','36'],['50',2,'30','192']]){
    for(const probe of i===1?['72','50','60']:['30','70','100'])for(const repeat of ['64','36','192','48']){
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
test('pre-edition written quantity draft stays numeric, free of a legacy choice warning',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'48');
  r.answer('48');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,false);
});
test('inverse and forward percent calculations need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('75');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('55');
    for(const bad of ['55cm','44÷0.8','1/2','80%'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'25.6':'35.2');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'６０',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
