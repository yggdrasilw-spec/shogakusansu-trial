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
const f=bank.families.find(f=>f.code==='G4B2READ'),code=f.code;
test('the scale, point, neighboring columns, unit and query agree across the nine line charts',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  const expected=[10,12,6,15,20,14,21,24,28];
  for(const [i,q] of tasks.entries()){
    const {column,labels,heights,top,unit,time,allTicks}=q.lineRead;
    const axis=q.prompt.split('\n').filter(line=>/^\d+｜/.test(line));
    assert.equal(axis.length,top+1);
    const {data}=diagramFor(q);
    assert.equal(data.unit,'cm');
    assert.deepEqual(data.labels,labels);
    assert.deepEqual(data.series,[heights.map((h,k)=>[k,h*unit])]);
    assert.equal(q.edition,41);
    assert.equal(M.responseUnit(q),'cm');
    assert.equal(q.display.split('\n')[1],labels[column]+(time?'':'曜日')+'は何 cm ですか。');
    assert.equal(q.answer,String(expected[i]));
    assert.deepEqual(E.oracle(q),[BigInt(expected[i]),1n]);
    assert.equal(time,i===5||i===8);
    assert.equal(allTicks,i===1||i===2);
    assert.equal(!!q.component,allTicks);
    assert.equal(new Set(heights).size,3);
    for(const [k,h] of heights.entries()){
      assert.ok(h>0&&h<=top);
      const cell=axis.filter(row=>row.split('｜')[1].split(' ')[2*k]==='●');
      assert.equal(cell.length,1);
      assert.equal(Number(cell[0].split('｜')[0]),h*unit);
      if(k!==column)assert.notEqual(h*unit,expected[i]);
    }
    assert.notEqual(heights[column],expected[i]);assert.notEqual(unit,expected[i]);
    assert.equal(q.predictions.H1,[0,1,3].includes(i)?String(heights[column]):undefined);
    assert.equal(q.predictions.H2,[0,2,3].includes(i)?String(heights[column-1]*unit):undefined);
    if(!q.component)assert.equal(heights[column]%2,i===7?0:1);
  }
  const registry={steps:[['line-graph/3','',f.topic],['line-graph/6','',f.topic]]};
  assert.equal(reviewLink(f,f.hypotheses[0],registry).step[0],'line-graph/6');
  assert.equal(reviewLink(f,f.hypotheses[1],registry).step[0],'line-graph/3');
  assert.equal(reviewLink(f,null,registry,f.items[5]).step[0],'line-graph/6');
  for(const [i,h] of [[1,'H1'],[2,'H2']]){
    const old=f.items[i].legacy;
    assert.equal(old.answer,old.predictions[h]);
    assert.notEqual(f.items[i].answer,f.items[i].predictions[h]);
  }
});
test('fewer rows after a reading hold are direct evidence only when not used as a contrast',()=>{
  for(const access of [true,false]){
    const r=run(f);if(access)r.answer('', 'reading');else r.answer('4');
    assert.equal(r.q.id,'G4B2READ-3');assert.equal(r.q.component,!access);
    assert.ok(r.q.lineRead.top<f.items[0].lineRead.top);
    r.act('pause');r.act('resume');assert.equal(r.q.component,!access);
    r.answer('6');assert.equal(r.tip,null);
    assert.equal(r.o.focusCorrect,access?1:0);
    assert.equal(r.o.pendingDate,null);
    if(access)assert.equal(r.s.step,'summary');else assert.equal(r.q.id,'G4B2READ-4');
  }
});
test('old prompts remain gradable but cannot complete a mixed edition pair',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);
  r.answer('8');assert.equal(r.tip,null);
  assert.equal(r.s.answers.at(-1).result,'correct');
  const partial=run(f);partial.answer('10');partial.act('independent',{code});
  delete partial.s.activeEdition;assert.equal(partial.q,f.items[4].legacy);
  partial.answer('15');assert.equal(partial.q,f.retryPair[0]);
  assert.equal(partial.o.pendingDate,null);
  partial.answer('24');assert.equal(partial.q,f.retryPair[1]);partial.answer('28');
  assert.equal(partial.o.status,'independent');
  const prior=run(f);prior.answer('10');prior.act('independent',{code});
  prior.answer('20');prior.answer('14');
  for(const row of prior.s.answers)delete row.edition;
  assert.equal(prior.o.pendingDate,t+2*E.DAY);
});
test('grid counts and previous columns need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['5',1,'4','3'],['4',2,'8','25']]){
    for(const probe of i===1?['4','12','3','6']:['8','6','3','10'])for(const repeat of ['3','25','15','35','5']){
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
    const r=run(f);r.answer('10');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('20');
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'２１',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
