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
const f=bank.families.find(f=>f.code==='G6HIST'),code=f.code;
test('each class counts people, including repeated times, with no boundary collisions',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>JSON.stringify(q.frequency.values))).size,9);
  for(const [i,q] of tasks.entries()){
    const {view,lo,hi,values}=q.frequency;
    const a=lo??-Infinity,b=hi??Infinity;
    assert.equal(q.edition,36);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),'人');
    assert.ok(q.prompt.includes('何人')&&q.prompt.includes(values.join('、')));
    assert.equal(q.prompt.includes('以上'),lo!==null);
    assert.equal(q.prompt.includes('未満'),hi!==null);
    assert.deepEqual(values,[...values].sort((a,b)=>a-b));
    const expected=[3,2,3,5,4,6,7,3,5][i];
    assert.equal(q.answer,String(expected));
    assert.deepEqual(E.oracle(q),[BigInt(expected),1n]);
    const count=fn=>values.filter(fn).length;
    const both=count(n=>a<=n&&n<=b),neither=count(n=>a<n&&n<b),reversed=count(n=>a<n&&n<=b);
    assert.equal(expected,count(n=>a<=n&&n<b));
    if(lo!==null&&hi!==null)assert.equal(new Set([expected,both,neither,reversed]).size,4);
    for(const [key,v] of Object.entries(q.predictions)){
      assert.notEqual(v,q.answer);
      assert.equal(v,String(key==='H1'?both:neither));
    }
    assert.equal(view==='dots',q.role==='transfer');
    if(view==='dots'){
      assert.equal(values.at(-1)-values[0],6);
      assert.ok(values.every(v=>count(n=>n===v)<=2));
    }
  }
  // Two original probes allowed an erroneous rule to give the key.
  for(const [i,h] of [[1,'H1'],[2,'H2']]){
    const old=f.items[i].legacy;
    assert.equal(old.answer,old.predictions[h]);
    assert.notEqual(f.items[i].answer,f.items[i].predictions[h]);
  }
  const registry={steps:[[f.stage,'',f.topic],['data-investigation/2','',f.topic]]};
  assert.equal(reviewLink(f,f.hypotheses[0],registry).step[0],f.stage);
  assert.equal(reviewLink(f,f.hypotheses[1],registry).step[0],'data-investigation/2');
  assert.equal(reviewLink(f,null,registry,f.items[5]).step[0],'data-investigation/2');
});
test('an old draft is graded as shown and an old list cannot stand in for the new independent pair',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);
  r.answer('5');assert.equal(r.tip,null);assert.equal(r.q,f.items[3]);
  r.answer('6');assert.equal(r.tip,null);
  const partial=run(f);partial.answer('3');partial.act('independent',{code});
  delete partial.s.activeEdition;assert.equal(partial.q,f.items[4].legacy);
  partial.answer('3');assert.equal(partial.q,f.retryPair[0]);
  assert.equal(partial.o.pendingDate,null);
  partial.answer('3');assert.equal(partial.q,f.retryPair[1]);partial.answer('5');
  assert.equal(partial.o.status,'independent');
  const prior=run(f);prior.answer('3');prior.act('independent',{code});
  prior.answer('4');prior.answer('6');
  for(const row of prior.s.answers)delete row.edition;
  assert.equal(prior.o.pendingDate,t+2*E.DAY);
});
test('upper and lower boundary patterns need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['5',1,'4','6'],['2',2,'1','3']]){
    for(const probe of i===1?['4','2','3']:['1','3','2'])for(const repeat of ['5','4','3','6']){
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
test('cards and dot plots need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('3');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('4');
    for(const bad of ['4人','6分','５：６','8/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'7':'6');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'７',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
