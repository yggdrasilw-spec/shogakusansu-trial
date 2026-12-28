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
const f=bank.families.find(f=>f.code==='G3B2BOX'),code=f.code;
test('unknowns have a unique value and a distinct meaning, including unknown change',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  const seen=new Set(['3/5','4/8','7/12','19/26','7/26','9/33']);
  for(const [i,q] of tasks.entries()){
    const {n,end,view}=q.boxTask;
    const expected=[20,13,16,24,9,23,27,16,7][i];
    const gain=[4,8].includes(i);
    assert.equal(gain?n+expected:expected-n,end);
    assert.ok(!seen.has(n+'/'+end));seen.add(n+'/'+end);
    assert.equal(new Set([end,n,end-n,end+n]).size,4);
    assert.equal(q.edition,46);
    if(view!=='story')assert.ok(q.prompt.includes(gain?n+' ＋ □ ＝ '+end:'□ − '+n+' ＝ '+end));
    if(q.choices){
      assert.equal(q.labels[q.answer-1],gain?'もらった 数':'はじめの 数');
      assert.equal(new Set(q.labels).size,3);
      assert.ok(!q.quantity);
      if(i===2)assert.equal(q.labels[q.predictions.H2-1],'のこった 数');
    }else{
      assert.equal(+q.answer,expected);
      assert.equal(M.responseUnit(q),'まい');
      assert.deepEqual(E.oracle(q),[BigInt(expected),1n]);
      if(q.predictions.H1)assert.equal(+q.predictions.H1,end-n);
      if(q.predictions.H2)assert.equal(+q.predictions.H2,end);
    }
    assert.ok(!Object.values(q.predictions).includes(q.answer));
  }
  assert.notEqual(tasks[4].answer,tasks[7].answer);
  assert.notEqual(tasks[4].labels[tasks[4].answer-1],tasks[7].labels[tasks[7].answer-1]);
  const registry={steps:[['unknown-equation/2','practice',f.topic]]};
  for(const tip of f.hypotheses){
    assert.equal(reviewLink(f,tip,registry).step[0],'unknown-equation/2');
    assert.equal(reviewLink(f,tip,{steps:[['unknown-equation/2','other','wrong']]}).step,undefined);
  }
});
test('shorter pictures and answer selection separate reading and input holds from mathematical errors',()=>{
  for(const reason of ['reading','input']){
    const r=run(f);r.answer('',reason);
    assert.equal(r.q,f.items[reason==='reading'?1:2]);
    assert.equal(r.q.component,true);
    r.act('pause');r.act('resume');r.answer(r.q.answer);
    assert.equal(r.s.step,'summary');assert.equal(r.o.held[0].reason,reason);
    assert.equal(r.o.focusAttempts,0);assert.equal(r.o.component.result,'correct');
    assert.equal(r.o.pendingDate,null);assert.equal(r.tip,null);
  }
});
test('the earlier numeric answers still grade in the old prompt and cannot form a mixed pair',()=>{
  const r=run(f);delete r.s.activeEdition;assert.equal(r.q,f.items[0].legacy);
  r.answer('25');assert.equal(r.s.answers.at(-1).result,'correct');assert.equal(r.tip,null);
  const m=run(f);m.answer('20');m.act('independent',{code});delete m.s.activeEdition;
  assert.equal(m.q,f.items[4].legacy);m.answer('25');
  assert.equal(m.q,f.retryPair[0]);assert.equal(m.o.pendingDate,null);
  m.answer('1');m.answer('7');assert.equal(m.o.status,'independent');
  const old=run(f);old.answer('20');old.act('independent',{code});old.answer('2');old.answer('23');
  for(const row of old.s.answers)delete row.edition;
  assert.equal(old.o.pendingDate,t+2*E.DAY);
});
test('subtracting twice and reporting the remainder need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['8',1,'5','6'],['14',2,'2','15']]){
    for(const probe of i===1?['5','4','13','9']:['1','2','3'])for(const repeat of ['15','9','6','24','5']){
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
test('a role question and a new story need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('20');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('2');
    for(const bad of ['20まい','14枚','６個','8/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'9':'1');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'２７',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
