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
const f=bank.families.find(f=>f.code==='ADDSWAP'),code=f.code;
test('swap the same groups, not just any two groups with the same total',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  const shown=new Set(['2/4','2/5','4/4','5/8','6/9','7/11']);
  for(const [i,q] of tasks.entries()){
    const {a,b,view,left}=q.swapTask;
    const key=[a,b].sort((x,y)=>x-y).join('/');
    assert.ok(!shown.has(key));shown.add(key);
    assert.equal(new Set([a,b,a+b]).size,3);
    assert.equal(q.edition,48);
    assert.equal(M.responseUnit(q),null);
    assert.equal(q.answer,String([3,5,2,4,3,8,7,1,4][i]));
    if(view==='choose'){
      assert.equal(q.labels[q.answer-1],b+' ＋ '+a);
      for(const label of q.labels)assert.ok(!['8 ＋ 5','5 ＋ 8','4 ＋ 6','6 ＋ 4'].includes(label));
      assert.equal(q.labels.filter(x=>x===b+' ＋ '+a).length,1);
      const results=q.labels.map(x=>{
        const [m,op,n]=x.split(' ');
        return op==='＋'?Number(m)+Number(n):m-n;
      });
      assert.ok(results.every(x=>x>0));
      assert.equal(results.filter(x=>x===a+b).length,2);
    }else{
      const v=x=>Number(q.labels?q.labels[x-1]:x);
      const blank=v(q.answer);
      assert.deepEqual(left?[blank,a]:[b,blank],[b,a]);
      if(q.predictions.H1)assert.equal(v(q.predictions.H1),a+b);
      if(q.predictions.H2)assert.equal(v(q.predictions.H2),left?a:b);
    }
    assert.ok(!Object.values(q.predictions).includes(q.answer));
  }
  assert.notEqual(tasks[4].answer,tasks[7].answer);
  const registry={steps:[['g2-inverse-parts/1','practice',f.topic]]};
  for(const tip of f.hypotheses){
    assert.equal(reviewLink(f,tip,registry).step[0],'g2-inverse-parts/1');
    assert.equal(reviewLink(f,tip,{steps:[['g2-inverse-parts/1','other','other']]}).step,undefined);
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
test('the earlier numbered answers still grade in the old prompt and cannot form a mixed pair',()=>{
  const r=run(f);delete r.s.activeEdition;assert.equal(r.q,f.items[0].legacy);
  r.answer('2');assert.equal(r.s.answers.at(-1).result,'correct');assert.equal(r.tip,null);
  const m=run(f);m.answer('3');m.act('independent',{code});delete m.s.activeEdition;
  assert.equal(m.q,f.items[4].legacy);m.answer('3');
  assert.equal(m.q,f.retryPair[0]);assert.equal(m.o.pendingDate,null);
  m.answer('1');m.answer('4');assert.equal(m.o.status,'independent');
  const old=run(f);old.answer('3');old.act('independent',{code});old.answer('3');old.answer('8');
  for(const row of old.s.answers)delete row.edition;
  assert.equal(old.o.pendingDate,t+2*E.DAY);
});
test('writing the total and repeating a visible number need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['9',1,'8','11'],['6',2,'1','7']]){
    for(const probe of i===1?['8','5','3','6']:['1','2','3'])for(const repeat of ['11','7','4','5','1']){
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
test('a swap choice and a new story need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('3');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('3');
    for(const bad of ['0こ','6こ','６個','8/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'6':'2');else r.answer(r.q.answer,mode);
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
