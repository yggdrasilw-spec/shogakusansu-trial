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
const f=bank.families.find(f=>f.code==='G3BAR'),code=f.code;
test('two bars share a zero, scale and units, and only a difference can test addition errors',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  const expected=[8,9,12,15,10,30,16,20,22];
  const pairs=new Set(['4,10']); // guided example, either order
  for(const [i,q] of tasks.entries()){
    const {levels,unit,horizontal,top,allTicks,sum}=q.barTask;
    const {data}=diagramFor(q);
    assert.equal(q.edition,43);
    assert.equal(M.responseUnit(q),'人');
    assert.equal(data.unitPerTick,unit);
    assert.deepEqual(data.rows,[['',levels]]);
    assert.equal(horizontal,[2,5,6,7].includes(i));
    assert.equal(allTicks,i===1||i===2);
    assert.equal(!!q.component,allTicks);
    assert.ok(levels.every(n=>n>0&&n<=top));
    const [a,b]=levels.map(n=>n*unit);
    const key=[a,b].sort((x,y)=>x-y).join(',');
    assert.ok(!pairs.has(key),q.id);
    pairs.add(key);
    const hi=Math.max(a,b),gap=Math.abs(a-b),total=a+b;
    assert.equal(new Set([a,b,gap,total]).size,4);
    for(const n of [hi,gap,total])assert.ok(![...levels,unit,total/unit,gap/unit].includes(n));
    assert.equal(sum,i===5||i===8);
    if(sum)assert.ok(total>unit*top);
    assert.equal(q.display.includes('あわせる'),sum);
    if(q.display.includes('多い'))assert.ok(q.display.includes(a>b?'1組は 2組より':'2組は 1組より'));
    assert.equal(sum?total:gap,expected[i]);
    assert.equal(q.answer,String(expected[i]));
    assert.deepEqual(E.oracle(q),[BigInt(expected[i]),1n]);
    assert.equal(q.predictions.H1,[0,1,3].includes(i)?String(hi):undefined);
    assert.equal(q.predictions.H2,[0,2,3].includes(i)?String(total):undefined);
  }
  const registry={steps:[['bar-table/5','',f.topic]]};
  for(const h of [...f.hypotheses,null]){
    assert.equal(reviewLink(f,h,registry).step[0],'bar-table/5');
    assert.equal(reviewLink(f,h,registry,f.items[5]).step[0],'bar-table/5');
  }
  assert.equal(f.items[2].legacy.answer,f.items[2].legacy.predictions.H2);
  assert.notEqual(f.items[2].answer,f.items[2].predictions.H2);
  for(const i of [0,3]){
    assert.equal(Number(f.items[i].legacy.answer),Math.min(...f.items[i].legacy.args));
    assert.notEqual(Number(f.items[i].answer),Math.min(...f.items[i].args));
  }
});
test('fewer rows after a reading hold are direct evidence only when not used as a contrast',()=>{
  for(const access of [true,false]){
    const r=run(f);if(access)r.answer('', 'reading');else r.answer('14');
    assert.equal(r.q.id,'G3BAR-2');assert.equal(r.q.component,!access);
    assert.ok(r.q.barTask.top<f.items[0].barTask.top);
    r.act('pause');r.act('resume');assert.equal(r.q.component,!access);
    r.answer('9');assert.equal(r.tip,null);
    assert.equal(r.o.focusCorrect,access?1:0);
    assert.equal(r.o.pendingDate,null);
    if(access)assert.equal(r.s.step,'summary');else assert.equal(r.q.id,'G3BAR-4');
  }
});
test('old prompts remain gradable but cannot complete a mixed edition pair',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);
  r.answer('6');assert.equal(r.tip,null);
  assert.equal(r.s.answers.at(-1).result,'correct');
  for(const item of [f.items[0],f.items[5]])for(const q of [item,item.legacy]){
    const state={...E.create(),scope:bank.families.map(f=>f.code),step:'question',focus:code,active:q.id,activeEdition:q.edition};
    assert.equal(E.current(bank,state),q);
    const saved=E.transition(bank,state,'answer',{revision:state.revision,value:q.answer},t);
    const obs=E.surveyProgress(bank,saved,t).concepts;
    assert.equal(obs.find(c=>c.target==='d3-bar').state,'direct-correct');
    assert.equal(obs.find(c=>c.target==='d3-bar-read').state,'unconfirmed');
  }
  const partial=run(f);partial.answer('8');partial.act('independent',{code});
  delete partial.s.activeEdition;assert.equal(partial.q,f.items[4].legacy);
  partial.answer('12');assert.equal(partial.q,f.retryPair[0]);
  assert.equal(partial.o.pendingDate,null);
  partial.answer('20');assert.equal(partial.q,f.retryPair[1]);partial.answer('22');
  assert.equal(partial.o.status,'independent');
  const prior=run(f);prior.answer('8');prior.act('independent',{code});
  prior.answer('10');prior.answer('30');
  for(const row of prior.s.answers)delete row.edition;
  assert.equal(prior.o.pendingDate,t+2*E.DAY);
});
test('higher bar and sum readings need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['14',1,'15','24'],['20',2,'28','33']]){
    for(const probe of i===1?['15','9','6','21']:['28','12','8','20'])for(const repeat of ['24','33','15','9','5']){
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
test('difference and total need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('8');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('10');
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
