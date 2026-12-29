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
const f=bank.families.find(f=>f.code==='CAPCAL'),code=f.code;
test('nine water situations have different correct and predicted quantities in decilitres',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  const rows=[[2,4,3,27],[3,2,0,32],[0,7,4,11],[3,5,-2,33],[1,8,6,24],[3,4,-6,28],[4,3,-5,38],[2,6,5,31],[2,5,-6,19]];
  for(const [i,q] of tasks.entries()){
    const {l,d,change}=q.waterChange;
    const total=(1000*l+100*d+100*change)/100;
    assert.deepEqual([l,d,change,total],rows[i]);
    assert.equal(q.answer,String(total));
    assert.equal(q.oracle,'units');assert.deepEqual(q.args,[l,10,d+change]);
    assert.ok(![13,18].includes(total));
    assert.ok(q.prompt.includes((l?l+'L ':'')+d+'dL'));
    if(change)assert.ok(q.display.includes(Math.abs(change)+'dL'));
    assert.match(q.display,change<0?/のこりは/:/ぜんぶで/);
    const flat=l+d+change,reverse=total-2*change;
    if(l&&change)assert.equal(new Set([flat,reverse,total]).size,3);
    for(const [key,v] of Object.entries(q.predictions)){
      assert.equal(v,String(key==='H1'?flat:reverse));assert.notEqual(v,q.answer);
    }
    if(q.choices)assert.deepEqual(new Set(q.choices.map(Number)),new Set([total,l?flat:d,reverse]));
  }
  assert.notEqual(tasks[4].choices.indexOf(tasks[4].answer),tasks[7].choices.indexOf(tasks[7].answer));
});
test('the guide uses the registered conversion, operation or exchange stage',()=>{
  const stages=['water/3','water/4','water/5'],topics=['s2-capacity-dl',f.topic,f.topic];
  const registry={steps:stages.map((s,i)=>[s,'water',topics[i]])};
  assert.equal(f.target,'me2-capacity');assert.equal(f.topic,'s2-capacity-add');
  assert.equal(f.stage,'water/5');
  for(const [i,tip] of [...f.hypotheses,null].entries()){
    const r=reviewLink(f,tip,registry);
    assert.equal(r.step[0],stages[i]);
    assert.equal(r.topic,topics[i]);
    assert.equal(reviewLink(f,tip,{steps:[[r.step[0],'other','other']]}).step,undefined);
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
test('old records still grade and one old result cannot start the new pair',()=>{
  const r=run(f);delete r.s.activeEdition;assert.equal(r.q,f.items[0].legacy);
  r.answer('15');assert.equal(r.s.answers.at(-1).result,'correct');assert.equal(r.tip,null);
  const m=run(f);m.answer('27');m.act('independent',{code});delete m.s.activeEdition;
  assert.equal(m.q,f.items[4].legacy);m.answer('21');
  assert.equal(m.q,f.retryPair[0]);assert.equal(m.o.pendingDate,null);
  m.answer('31');m.answer('19');assert.equal(m.o.status,'independent');
});
test('combining unlike units or reversing water flow needs three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['9',1,'5','6'],['21',2,'3','37']]){
    for(const probe of i===1?['5','32','2','6']:['3','11','7'])for(const repeat of ['6','37','33','25','4']){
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
test('adding and taking water need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('27');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('24');
    for(const bad of ['28dL','28L','２８㎗','28/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'40':'15');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'３８',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
