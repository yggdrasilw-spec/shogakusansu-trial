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
const f=bank.focusChecks.find(f=>f.code==='G5BANDCOUNT'),code=f.code;
test('the share of an interior interval and its headcount differ from rival readings',()=>{
  const tasks=[...f.items,...f.retryPair];
  const expected=[21,40,20,36,10,15,27,42,14];
  const ids=E.selectableFamilies(bank).flatMap(g=>[g.code,...g.items.map(q=>q.id),...(g.retryPair||[]).map(q=>q.id)]);
  assert.equal(new Set(ids).size,ids.length);
  for(const [i,q] of tasks.entries()){
    const {total,cuts,colors,chosen}=q.bandTask,marks=[0,...cuts,100],j=colors.indexOf(chosen);
    assert.ok(j>=0&&colors.length===new Set(colors).size);
    assert.equal(q.edition,39);
    assert.equal(M.responseUnit(q),i===1?'％':'人');
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(q.answer,String(expected[i]));
    assert.deepEqual(E.oracle(q),[BigInt(expected[i]),1n]);
    const widths=cuts.concat(100).map((hi,k)=>hi-marks[k]);
    assert.ok(widths.every(w=>w>=20));
    const counts=widths.map(w=>w*(total??100)/100);
    assert.ok(counts.every(Number.isInteger));
    assert.equal(counts.reduce((a,b)=>a+b),total??100);
    assert.equal(counts[j],expected[i]);
    assert.ok(counts.every((n,k)=>k===j||n!==expected[i]));
    if(i!==1)assert.notEqual(widths[j],expected[i]);
    if(i!==2){
      assert.ok(j>0&&j<colors.length-1);
      for(const wrong of [marks[j],marks[j+1],...marks.slice(j,j+2).map(m=>m*(total??100)/100)])
        assert.notEqual(wrong,expected[i]);
    }
    for(const guess of Object.values(q.predictions))assert.notEqual(guess,q.answer);
    if(q.predictions.H1)assert.equal(q.predictions.H1,String(counts.slice(0,j+1).reduce((a,b)=>a+b)));
    if(q.predictions.H2)assert.equal(q.predictions.H2,String(widths[j]));
    if(!q.component)assert.ok(![24,12].includes(expected[i]));
  }
  assert.throws(()=>E.oracle({oracle:'bandCount',args:[30,10,80]}),/invalid_band/);
  assert.throws(()=>E.oracle({oracle:'bandCount',args:[25,55,50]}),/fractional_headcount/);
});
test('only replicated, unaided patterns distinguish endpoints from percent as headcount',()=>{
  for(const a of ['33','35']){
    const end=a==='33',i=end?1:2;
    for(const b of end?['65','25','40','35']:['40','20','30','50'])for(const c of ['60','45','36','75','24']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      r.answer(b);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      assert.equal(r.q,f.items[3]);r.answer(c);assert.equal(r.o.focusAttempts,2);
      const fit=end?b==='65'&&c==='60':b==='40'&&c==='45';
      assert.equal(r.tip,fit?f.hypotheses[i-1]:null);
    }
    for(const reason of ['hint','support','guess','unsure','input','reading','skip']){
      const r=run(f);r.answer(a);
      if(reason==='hint')r.act('hint');else r.answer(end?'65':'40',reason);
      if(r.q)r.answer(end?'60':'45');
      assert.equal(r.tip,null);
    }
  }
});
test('a repeated proportion in a new survey calls for a new base and a new count',()=>{
  for(const [q,v] of [[f.items[4],f.items[5]],f.retryPair]){
    assert.notEqual(q.bandTask.total,v.bandTask.total);
    assert.equal(q.answer*v.bandTask.total,v.answer*q.bandTask.total);
    assert.equal(q.bandTask.colors.length,3);assert.equal(v.bandTask.colors.length,4);
    const r=run(f);r.answer('21');r.act('independent',{code});
    if(q===f.retryPair[0]){r.act('hint');r.act('independent',{code});}
    assert.equal(r.q,q);r.answer(q.answer);assert.equal(r.q,v);r.answer(q.answer);
    assert.equal(r.o.pendingDate,null);
  }
  const registry={steps:[[f.stage,'',f.topic],['percentage-ratio/5','','s5-part']]};
  assert.equal(reviewLink(f,f.hypotheses[0],registry).step[0],f.stage);
  assert.equal(reviewLink(f,f.hypotheses[1],registry).step[0],'percentage-ratio/5');
  assert.equal(reviewLink(f,f.hypotheses[1],registry,f.items[5]).step[0],f.stage);
});
test('choosing band counts does not change the grade queue or credit the original width family, in either order',()=>{
  const base=bank.families.find(x=>x.code==='G5CHART');
  assert.equal(base.target,f.target);
  assert.equal(bank.families.length,260);
  const grade=E.transition(bank,E.create(),'start',{revision:0,grade:5},t);
  assert.ok(!grade.scope.includes(code));assert.ok(grade.scope.includes('G5CHART'));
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
test('three- and four-part bands need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('21');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('10');
    for(const bad of ['10人','25％','５：６','20/2','10.0'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'25':'18');else r.answer(r.q.answer,mode);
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
