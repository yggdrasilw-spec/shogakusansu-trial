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
const f=bank.families.find(f=>f.code==='G5B4PERAREA'),code=f.code;
test('counts, square metres and unique comparison winners agree independently of the provided labels',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  const ranks=[];
  for(const [i,q] of tasks.entries()){
    const {unit,plots}=q.densityTask;
    assert.equal(unit,'本本本人人本本本人'[i]);
    assert.equal(q.edition,31);
    assert.equal(!!q.component,i===1||i===2);
    const [n,d]=E.oracle(q);assert.equal(Number(n)/Number(d),Number(q.answer));
    const rates=plots.map(([area,count])=>count/area);
    assert.deepEqual(rates,[[3,2,4],[3,2],[2,3],[3,4,2],[3],[5,4,2,3],[4,6,3,5],[5],[3,2,1,4]][i]);
    if(plots.length===1){
      assert.equal(q.choices,undefined);assert.equal(M.responseUnit(q),unit);
      assert.equal(Number(q.answer),rates[0]);continue;
    }
    assert.equal(M.responseUnit(q),null);assert.equal(new Set(q.labels).size,q.choices.length);
    const best=plots.findIndex(([a,n])=>plots.every(([b,m])=>n*b>=m*a));
    assert.equal(q.labels[q.answer-1][0],'ABCD'[best]);
    assert.equal(rates.filter(x=>x===rates[best]).length,1);
    if(i===1||i===2){
      const same=i===1?1:0;
      assert.equal(plots[0][same],plots[1][same]);
      const prediction=q.predictions[i===1?'H1':'H2'];
      assert.equal(q.labels[prediction-1],'1 m² あたりは同じ');
    }else{
      const total=plots.findIndex(([,n])=>plots.every(([,m])=>n>=m));
      const small=plots.findIndex(([a])=>plots.every(([b])=>a<=b));
      assert.equal(new Set([best,total,small]).size,3);
      if(i<4){
        assert.equal(q.labels[q.predictions.H1-1][0],'ABCD'[total]);
        assert.equal(q.labels[q.predictions.H2-1][0],'ABCD'[small]);
      }
      if(i===5||i===8)ranks.push(plots.filter(([a])=>a<plots[best][0]).length+1);
    }
    if(i>=4)assert.deepEqual(q.predictions,{});
  }
  assert.deepEqual(ranks,[3,2]);
  const registry={steps:[['unit-speed/1','',f.topic],['unit-speed/2','',f.topic]]};
  for(const [i,stage] of [[0,2],[1,1]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'unit-speed/'+stage);
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'unit-speed/2');
  assert.equal(reviewLink(f,null,registry,tasks[5]).step[0],'unit-speed/1');
});
test('only consistent unassisted evidence across all three density contexts suggests a guide',()=>{
  for(const [a,i,b,c] of [['1',1,'2','3'],['2',2,'1','1']]){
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
test('saved density drafts retain their original meaning and cannot produce a new tip',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'1');
  r.answer('1');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,true);
});
test('density and comparison checks need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('3');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('3');else for(const bad of ['3人','21÷7','1/2'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'2':'21');else r.answer(r.q.answer,mode);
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
