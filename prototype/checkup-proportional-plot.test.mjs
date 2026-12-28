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
const f=bank.focusChecks.find(f=>f.code==='G6PLOT'),code=f.code;
test('each plotted point is on the axes grid and units and wrong rules give distinct values',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.answer)).size,9);
  for(const [i,q] of tasks.entries()){
    const {view,col,row,dx,dy}=q.plotTask;
    assert.equal(q.edition,35);
    assert.equal(!!q.component,i===1||i===2);
    const time=view==='time';
    assert.equal(M.responseUnit(q),time?'分':'L');
    assert.ok(q.prompt.includes(time?'何分':'何 L'));
    const expected=[15,9,16,18,8,6,20,25,10][i];
    assert.equal(q.answer,String(expected));
    const [num,d]=E.oracle(q);assert.equal(num,BigInt(expected)*d);
    assert.ok(row>0&&row<6&&dy>1);
    if(view==='scale'){
      assert.equal(expected,row*dy);assert.notEqual(expected,row);
      assert.deepEqual(q.predictions,{H2:String(row)});
      continue;
    }
    assert.ok(col>0&&col<6&&dx>0);
    const x=col*dx,y=row*dy;
    assert.equal(time?x:y,expected);
    assert.equal(new Set([expected,time?y:x,time?col:row]).size,3);
    assert.deepEqual(q.predictions,i>=4?{}:i===1?{H1:String(x)}:{H1:String(x),H2:String(row)});
    if(i>=4)assert.equal(q.role==='transfer',time);
  }
  const registry={steps:[[f.stage,'',f.topic],['line-graph/6','','tb-d4-line-read']]};
  assert.equal(reviewLink(f,f.hypotheses[0],registry).step[0],f.stage);
  assert.equal(reviewLink(f,f.hypotheses[1],registry).step[0],'line-graph/6');
  assert.equal(M.resolvedPracticeStep(f,registry)[0],'proportional-change/4');
});
test('a swapped axis or counted intervals need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['2',1,'5','4'],['5',2,'4','3']]){
    for(const probe of i===1?['5','9','3']:['4','16','8'])for(const repeat of ['18','4','3','6']){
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
test('choosing the graph does not change the grade queue or credit the equation family, in either order',()=>{
  const base=bank.families.find(x=>x.code==='P');
  assert.equal(base.target,f.target);
  assert.equal(bank.families.length,260);
  const grade=E.transition(bank,E.create(),'start',{revision:0,grade:6},t);
  assert.ok(!grade.scope.includes(code));assert.ok(grade.scope.includes('P'));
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
test('reading time and volume need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('15');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('8');
    for(const bad of ['8L','6分','５：６','8/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'２０',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
