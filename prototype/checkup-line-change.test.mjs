import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
import {diagramFor} from '../docs/checkup/diagram-data.mjs';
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
const f=bank.families.find(f=>f.code==='G4LINE'),code=f.code;
test('nine different intervals, their units and the non-targeted readings',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  const expected=[8,15,6,10,12,6,16,15,20];
  for(const [i,q] of tasks.entries()){
    const {change,column,labels,heights,top,unit,time,allTicks,rise}=q.lineRead;
    const {data}=diagramFor(q);
    assert.ok(change);
    assert.equal(data.unit,'cm');assert.equal(M.responseUnit(q),'cm');
    assert.deepEqual(data.labels,labels);
    assert.deepEqual(data.series,[heights.map((h,k)=>[k,h*unit])]);
    assert.deepEqual(data.ticks,Array.from({length:top+1},(_,k)=>k*unit));
    assert.equal(q.edition,42);
    const [a,b,c]=data.series[0].map(pair=>pair[1]),raw=[a,b,c];
    const [start,end]=raw.slice(column,column+2),whole=Math.abs(a-c);
    const other=Math.abs(raw[2-2*column]-b),d=Math.abs(start-end);
    assert.equal(new Set([a,b,c,d,whole,other]).size,6);
    assert.equal(rise,start<end);
    const when=k=>labels[k]+(time?'':'曜日');
    const ask=when(column)+'から'+when(column+1)+'までに、何 cm '+(rise?'深く':'浅く')+'なりましたか。';
    assert.equal(q.display.split('\n').slice(1).join(''),ask);
    assert.equal(q.prompt.split('\n').at(-1),ask);
    assert.equal(d,expected[i]);
    assert.equal(q.answer,String(d));assert.deepEqual(E.oracle(q),[BigInt(d),1n]);
    assert.equal(time,i===5||i===8);
    assert.equal(allTicks,i===1||i===2);
    assert.equal(!!q.component,allTicks);
    assert.equal(q.predictions.H1,[0,1,3].includes(i)?String(whole):undefined);
    assert.equal(q.predictions.H2,[0,2,3].includes(i)?String(end):undefined);
    for(const n of [whole,end,d])assert.ok(n!==unit&&n!==d/unit);
  }
  const registry={steps:[['line-graph/4','',f.topic]]};
  for(const h of [...f.hypotheses,null]){
    assert.equal(reviewLink(f,h,registry).step[0],'line-graph/4');
    assert.equal(reviewLink(f,h,registry,f.items[5]).step[0],'line-graph/4');
  }
  assert.equal(f.items[1].legacy.answer,f.items[1].legacy.predictions.H1);
  assert.notEqual(f.items[1].answer,f.items[1].predictions.H1);
});
test('fewer rows after a reading hold are direct evidence only when not used as a contrast',()=>{
  for(const access of [true,false]){
    const r=run(f);if(access)r.answer('', 'reading');else r.answer('14');
    assert.equal(r.q.id,'G4LINE-2');assert.equal(r.q.component,!access);
    assert.ok(r.q.lineRead.top<f.items[0].lineRead.top);
    r.act('pause');r.act('resume');assert.equal(r.q.component,!access);
    r.answer('15');assert.equal(r.tip,null);
    assert.equal(r.o.focusCorrect,access?1:0);
    assert.equal(r.o.pendingDate,null);
    if(access)assert.equal(r.s.step,'summary');else assert.equal(r.q.id,'G4LINE-4');
  }
});
test('old prompts remain gradable but cannot complete a mixed edition pair',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);
  r.answer('3');assert.equal(r.tip,null);
  assert.equal(r.s.answers.at(-1).result,'correct');
  for(const item of [f.items[0],f.items[5]])for(const q of [item,item.legacy]){
    const state={...E.create(),scope:bank.families.map(f=>f.code),step:'question',focus:code,active:q.id,activeEdition:q.edition};
    assert.equal(E.current(bank,state),q);
    const saved=E.transition(bank,state,'answer',{revision:state.revision,value:q.answer},t);
    const obs=E.surveyProgress(bank,saved,t).concepts;
    assert.equal(obs.find(c=>c.target==='d4-line').state,'direct-correct');
    assert.equal(obs.find(c=>c.target==='d4-line-read').state,'unconfirmed');
  }
  const partial=run(f);partial.answer('8');partial.act('independent',{code});
  delete partial.s.activeEdition;assert.equal(partial.q,f.items[4].legacy);
  partial.answer('2');assert.equal(partial.q,f.retryPair[0]);
  assert.equal(partial.o.pendingDate,null);
  partial.answer('15');assert.equal(partial.q,f.retryPair[1]);partial.answer('20');
  assert.equal(partial.o.status,'independent');
  const prior=run(f);prior.answer('8');prior.act('independent',{code});
  prior.answer('12');prior.answer('6');
  for(const row of prior.s.answers)delete row.edition;
  assert.equal(prior.o.pendingDate,t+2*E.DAY);
});
test('first-to-last and endpoint readings need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['14',1,'6','8'],['10',2,'12','6']]){
    for(const probe of i===1?['6','15','3','18']:['12','6','3','15'])for(const repeat of ['8','6','10','16','5']){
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
test('days and hours need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('8');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('12');
    for(const bad of ['4人','6cm','５：６','8/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'１６',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
