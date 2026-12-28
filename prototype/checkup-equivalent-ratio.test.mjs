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
const f=bank.families.find(f=>f.code==='G6REQ'),code=f.code;
test('equal ratios preserve both terms with a single factor, never the difference or the given count',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.answer)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  for(const [i,q] of tasks.entries()){
    const {view,a,b,n,left}=q.equalRatio;
    assert.equal(q.edition,34);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),['枚','cm','組',null,'枚',null,null,'枚',null][i]);
    const expected=[12,15,5,28,18,7,24,20,8][i];
    assert.equal(q.answer,String(expected));
    const [num,d]=E.oracle(q);assert.equal(num,BigInt(expected)*d);
    if(view==='groups'){
      assert.equal(n,a*expected);assert.notEqual(n,expected);
      assert.deepEqual(q.predictions,{H2:String(n)});
      assert.ok(q.prompt.includes(a+' 枚')&&q.prompt.includes(n+' 枚'));
      continue;
    }
    const [l,r]=left?[expected,n]:[n,expected];
    assert.equal(a*r,b*l);
    assert.ok(q.prompt.includes(a+'：'+b));
    if(view==='ratio')assert.ok(q.prompt.includes(left?'□：'+n:n+'：□'));
    else assert.ok(q.prompt.includes(n+' '+M.responseUnit(q)));
    const plus=left?a+n-b:b+n-a,raw=left?a*n:b*n;
    assert.equal(new Set([expected,plus,raw]).size,3);
    assert.ok([expected,plus,raw].every(k=>Number.isSafeInteger(k)&&k>0));
    assert.deepEqual(q.predictions,i>=4?{}:i===1?{H1:String(plus)}:{H1:String(plus),H2:String(raw)});
    if(i>=4)assert.equal(q.role==='transfer',l<a);
  }
  const registry={steps:[4,5,6].map(n=>['ratio/'+n,'',f.topic])};
  for(const [i,stage] of [[0,4],[1,6]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'ratio/'+stage);
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'ratio/4');
  assert.equal(reviewLink(f,null,registry,tasks[5]).step[0],'ratio/5');
});
test('only independent, consistent evidence supports equal additions or using the given number as multiplier',()=>{
  for(const [a,i,b,c] of [['10',1,'9','13'],['36',2,'20','56']]){
    for(const probe of i===1?['9','15','30']:['20','5','4'])for(const repeat of ['28','13','56','8']){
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
test('unversioned equal ratio draft keeps original answer and cannot corroborate a new rule',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'28');
  r.answer('28');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,false);
});
test('enlarging and reducing ratios need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('12');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('18');
    for(const bad of ['18枚','7:4','５：６','18/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'13':'16');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'２４',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
