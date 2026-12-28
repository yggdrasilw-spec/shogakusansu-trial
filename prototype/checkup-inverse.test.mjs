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
const f=bank.families.find(f=>f.code==='G6INV'),code=f.code;
test('inverse pairs preserve the product, never the sum or quotient, across all nine tasks',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.answer)).size,9);
  assert.equal(new Set(tasks.map(q=>q.args[0])).size,9);
  for(const [i,q] of tasks.entries()){
    const {view,x,y,n}=q.inverseTask;
    assert.equal(q.edition,33);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(view==='area',q.role==='transfer');
    const [a,b]=view==='area'?['cm','cm']:['袋','枚'];
    assert.equal(M.responseUnit(q),b);
    assert.ok(q.prompt.includes(x+' '+a)&&q.prompt.includes(y+' '+b)&&q.prompt.includes(n+' '+a));
    assert.equal(q.answer,String([5,16,8,24,10,15,14,18,9][i]));
    const [num,d]=E.oracle(q);assert.equal(num,BigInt(q.answer)*d);
    assert.ok([x,y,n,Number(q.answer)].every(k=>Number.isSafeInteger(k)&&k>0));
    assert.equal(n*Number(q.answer),x*y);
    const h1=y*n/x,h2=x+y-n;
    assert.equal(new Set([Number(q.answer),h1,h2]).size,3);
    assert.ok(h2>0);
    if(i<4){
      assert.ok(Number.isInteger(h1));
      assert.deepEqual(q.predictions,{...(i===2?{}:{H1:String(h1)}),...(i===1?{}:{H2:String(h2)})});
    }else assert.deepEqual(q.predictions,{});
  }
  for(const i of [4,7]){
    const [a,b]=tasks.slice(i,i+2).map(q=>q.inverseTask);
    assert.ok((a.x-a.n)*(b.x-b.n)<0);
  }
  const registry={steps:[['proportional-change/5','',f.topic]]};
  for(const tip of [...f.hypotheses,null])assert.equal(reviewLink(f,tip,registry).step[0],'proportional-change/5');
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'proportional-change/5');
});
test('only three matching unassisted responses suggest a fixed quotient or fixed sum',()=>{
  for(const [a,i,b,c] of [['20',1,'4','6'],['7',2,'10','16']]){
    for(const probe of i===1?['4','16','13']:['10','8','18'])for(const repeat of ['24','6','16','12']){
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
test('unversioned inverse draft keeps original fraction and cannot corroborate a new rule',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'36/6');
  r.answer('36/6');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,false);
});
test('repacking and constant area need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('5');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('10');
    for(const bad of ['10枚','15cm','140÷7','10/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'13':'12');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'１４',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
