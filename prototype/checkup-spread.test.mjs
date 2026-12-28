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
const f=bank.families.find(f=>f.code==='G6SPREAD'),code=f.code;
test('the range is distinct from observed values, counts, peaks and unoccupied scale ends',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.answer)).size,9);
  const keys=[8,5,4,7,9,11,3,6,14];
  for(const [i,q] of tasks.entries()){
    const {view,values,start}=q.spreadTask,n=values.length;
    const sorted=values.slice().sort((a,b)=>a-b),min=sorted[0],max=sorted.at(-1);
    assert.equal(q.edition,40);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),'分');
    assert.ok(q.prompt.includes('何分')&&q.prompt.includes(values.join('、')));
    assert.equal(q.answer,String(keys[i]));
    assert.equal(max-min,keys[i]);
    assert.deepEqual(E.oracle(q),[BigInt(keys[i]),1n]);
    assert.deepEqual(E.oracle({...q,args:values.slice().reverse()}),E.oracle(q));
    assert.equal(q.predictions.H1,[0,1,3].includes(i)?String(max):undefined);
    assert.equal(q.predictions.H2,[0,2,3].includes(i)?String(n):undefined);
    const peak=Math.max(...values.map(v=>values.filter(x=>x===v).length));
    assert.ok(![...values,n,new Set(values).size,peak].includes(keys[i]));
    if(view==='dots'){
      assert.ok(min>start&&max<start+11);
      assert.deepEqual(values,sorted);
      assert.ok(peak<=3&&peak>1);
      assert.notEqual(n,keys[i]+1);
      assert.notEqual(n,keys[i]-1);
    }
    if(view==='cards')assert.notEqual(Math.abs(values[0]-values.at(-1)),keys[i]);
  }
  assert.throws(()=>E.oracle({oracle:'dataRange',args:[]}),/empty_data/);
  assert.deepEqual(E.oracle({oracle:'dataRange',args:[3,3,3]}),[0n,1n]);
  assert.equal(f.stage,'data-investigation/3');
  const registry={steps:[[f.stage,'',f.topic]]};
  for(const tip of [null,...f.hypotheses])for(const q of [undefined,f.items[5]])
    assert.equal(reviewLink(f,tip,registry,q).step[0],f.stage);
  for(const [i,h] of [[1,'H1'],[2,'H2']]){
    const old=f.items[i].legacy;
    assert.equal(old.answer,old.predictions[h]);
    assert.notEqual(f.items[i].answer,f.items[i].predictions[h]);
  }
});
test('old prompts remain gradable but cannot complete a mixed edition pair',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);
  r.answer('9');assert.equal(r.tip,null);
  assert.equal(r.s.answers.at(-1).result,'correct');
  const partial=run(f);partial.answer('8');partial.act('independent',{code});
  delete partial.s.activeEdition;assert.equal(partial.q,f.items[4].legacy);
  partial.answer('14');assert.equal(partial.q,f.retryPair[0]);
  assert.equal(partial.o.pendingDate,null);
  partial.answer('6');assert.equal(partial.q,f.retryPair[1]);partial.answer('14');
  assert.equal(partial.o.status,'independent');
  const prior=run(f);prior.answer('8');prior.act('independent',{code});
  prior.answer('9');prior.answer('11');
  for(const row of prior.s.answers)delete row.edition;
  assert.equal(prior.o.pendingDate,t+2*E.DAY);
});
test('point counts and maximums need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['19',1,'21','22'],['6',2,'7','5']]){
    for(const probe of i===1?['21','16','5','2']:['17','7','4','3'])for(const repeat of ['7','22','5','15','2']){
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
    const r=run(f);r.answer('8');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('9');
    for(const bad of ['4人','6分','５：６','8/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'25':'6');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'３',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
