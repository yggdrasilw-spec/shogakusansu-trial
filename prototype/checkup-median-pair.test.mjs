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
const f=bank.focusChecks.find(f=>f.code==='G6EVENMED'),code=f.code;
test('no family, option or item IDs collide, including the grade six combinations check',()=>{
  const options=E.selectableFamilies(bank);
  const ids=options.flatMap(f=>[...f.items,...(f.retryPair||[])]).map(q=>q.id);
  assert.equal(new Set(ids).size,ids.length);
  assert.equal(new Set(options.map(f=>f.code)).size,options.length);
  assert.notEqual(f.code,'G6PAIR');
  assert.match(run(options.find(f=>f.code==='G6PAIR')).q.prompt,/選/);
  assert.equal(run(f).q,f.items[0]);
});
test('both middle values, mean of all, midpoint of extremes and unarranged pair differ',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.answer)).size,9);
  const expected=[7,11,8,12.5,8.5,5.5,12,9.5,14.5];
  for(const [i,q] of tasks.entries()){
    const {values,view}=q.pairTask;
    const s=values.slice().sort((a,b)=>a-b),n=s.length,j=n/2;
    assert.equal(q.edition,38);
    assert.equal(M.responseUnit(q),'分');
    assert.ok(q.display.includes(n+'人')&&q.display.includes('何分'));
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(q.answer,String(expected[i]));
    assert.deepEqual(E.oracle(q),[BigInt(expected[i]*2),2n]);
    const lower=s[j-1],upper=s[j],other=[lower,upper,(s[0]+s[n-1])/2,values.reduce((a,b)=>a+b)/n];
    assert.equal(lower+upper,expected[i]*2);
    if(view==='cards')other.push((values[j-1]+values[j])/2);
    assert.equal(new Set([expected[i],...other]).size,1+other.length);
    if(q.predictions.H1){
      assert.equal(q.predictions.H1,String(lower));
      assert.equal(q.pairTask.otherMiddle,String(upper));
    }
    if(q.predictions.H2)assert.equal(q.predictions.H2,String((values[j-1]+values[j])/2));
    if(view==='dots'){
      const unique=[...new Set(s)],mid=unique.length/2;
      assert.ok(unique.length<n);
      const collapsed=(unique[Math.ceil(mid)-1]+unique[Math.floor(mid)])/2;
      assert.notEqual(collapsed,expected[i],'ignoring the second dot must change the median');
    }
  }
  assert.throws(()=>E.oracle({oracle:'evenMedian',args:[1,2,3]}),/expected_even_count/);
  assert.equal(reviewLink(f,null,{steps:[[f.stage,'',f.topic]]},tasks[5]).step[0],'data-investigation/5');
});
test('both middle positions and an unsorted average need unassisted replication',()=>{
  for(const a of ['6','8','13']){
    const one=a!=='13',i=one?1:2;
    for(const b of one?['9','13','11','14']:['4','8','11','10'])for(const c of ['11','14','19.5','12.5','13']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      r.answer(b);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      assert.equal(r.q,f.items[3]);r.answer(c);assert.equal(r.o.focusAttempts,2);
      const fit=one?['9','13'].includes(b)&&['11','14'].includes(c):b==='4'&&c==='19.5';
      assert.equal(r.tip,fit?f.hypotheses[i-1]:null);
    }
    for(const reason of ['hint','support','guess','unsure','input','reading','skip']){
      const r=run(f);r.answer(a);
      if(reason==='hint')r.act('hint');else r.answer(one?'9':'4',reason);
      if(r.q)r.answer(one?'14':'19.5');
      assert.equal(r.tip,null);
    }
  }
  const all=run(f);all.answer('9');all.answer(all.q===f.items[1]?'14':'11');all.answer('13');
  assert.equal(all.tip,null);
});
test('choosing even medians does not change the grade queue or credit the original median family, in either order',()=>{
  const base=bank.families.find(x=>x.code==='D');
  assert.equal(base.target,f.target);
  assert.equal(bank.families.length,260);
  const grade=E.transition(bank,E.create(),'start',{revision:0,grade:6},t);
  assert.ok(!grade.scope.includes(code));assert.ok(grade.scope.includes('D'));
  for(const [first,second] of [[base,f],[f,base]]){
    const r=run(first);r.answer(first.items[0].answer);
    assert.equal(E.surveyProgress(bank,r.s).direct,1);
    r.act('scope');r.act('start',{code:second.code});assert.equal(r.q,second.items[0]);
    const prog=E.surveyProgress(bank,r.s);
    assert.equal(prog.direct,0);assert.equal(prog.scopeCount,1);
    assert.equal(prog.concepts[0].code,second.code);
    assert.equal(prog.concepts[0].state,'unconfirmed');
    r.answer(second.items[0].answer);
    assert.equal(E.surveyProgress(bank,r.s).concepts[0].directCorrect,1);
    assert.equal(E.observation(bank,r.s,first.code,t).focusCorrect,1);
    assert.equal(E.observation(bank,r.s,second.code,t).focusCorrect,1);
  }
});
test('even-sample cards and dots need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('7');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('8.5');
    for(const bad of ['7分','6と8','５：６','14/2','1.5.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'10':'4');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'１２',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
