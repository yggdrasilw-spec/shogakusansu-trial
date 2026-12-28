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
const f=bank.families.find(f=>f.code==='G5B4SPEED'),code=f.code;
test('time expressions, units and numeric values agree, including a trip shorter than one unit',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  const units=[null,null,'m/s',null,'秒','m','秒','分','m'];
  const records=[[42,6],[200,40],[32,8],[35,70],[80,8],[60,4],[6,8],[270,45],[5,9]];
  assert.equal(new Set(records.map(String)).size,9);
  for(const [i,q] of tasks.entries()){
    const {a,b,unit,view,line}=q.tripTask;
    assert.deepEqual([a,b],records[i]);assert.equal(q.edition,30);
    assert.ok(q.prompt.includes(a+' m'));assert.ok(q.prompt.includes(String(b)));
    assert.equal(unit,['秒','分','秒','分','秒','分','秒','分','秒'][i]);
    assert.equal(M.responseUnit(q),units[i]);
    assert.equal(!!q.component,i===1||i===2);
    const [n,d]=E.oracle(q);
    assert.equal(Number(n)/Number(d),Number(q.answer));
    if(line)assert.ok(a<b);
    const values=[a/b,a*b,b/a];
    assert.equal(new Set(values).size,3);
    if(q.labels){
      assert.equal(q.labels[q.answer-1],a+' ÷ '+b);
      assert.equal(q.labels[q.predictions.H1-1],a+' × '+b);
      if(i!==1)assert.equal(q.labels[q.predictions.H2-1],b+' ÷ '+a);
      assert.equal(new Set(q.labels).size,3);
    }else{
      assert.equal(Number(q.answer),[,,4,,10,240,0.75,6,45][i]);
      assert.equal(Number(q.answer),view==='distance'?a*b:a/b);
      if(i===2)assert.equal(Number(q.predictions.H2),b/a);
    }
    const keys=[q.answer,...Object.values(q.predictions)];
    assert.equal(new Set(keys).size,keys.length);
    if(i>=4)assert.deepEqual(q.predictions,{});
  }
  const registry={steps:[['unit-speed/8','',f.topic],['unit-speed/7','',f.topic],['unit-speed/5','','s5-speed']]};
  for(const [i,stage] of [[0,8],[1,5]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'unit-speed/'+stage);
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'unit-speed/8');
  assert.equal(reviewLink(f,null,registry,tasks[5]).step[0],'unit-speed/7');
});
test('only consistent unassisted responses suggest multiplying or reversing the quotient',()=>{
  for(const [a,i,b,c] of [['1',1,'3','2'],['3',2,'0.25','1']]){
    for(const probe of i===1?['1','2','3']:['4','0.25','256','0'])for(const repeat of ['1','2','3']){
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
test('pre-edition written time draft stays numeric, free of a legacy choice warning',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);assert.equal(r.q.answer,'25');
  r.answer('25');assert.equal(r.s.answers[0].result,'correct');assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,false);
});
test('time and distance calculations need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('2');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('10');
    for(const bad of ['10秒','80÷8','1/2'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'2':'3');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'０．７５',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
