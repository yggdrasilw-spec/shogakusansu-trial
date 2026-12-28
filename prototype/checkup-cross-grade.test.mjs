
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import {coverage} from './checkup-coverage.mjs';
import {grade3BatchFiles,upperBatchFiles,withReleaseBank,withPublishedBank} from './checkup/batches.mjs';
import {crossGrade} from './checkup/cross-grade.mjs';
import {withContrasts} from './checkup/contrast-items.mjs';
import {DAY,chooseProbe,create,current,observation,oracle,transition} from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const data=file=>read(new URL('./checkup/'+file,import.meta.url));
const params=[data('bank.json'),grade3BatchFiles.map(data),upperBatchFiles.map(data)];
const baseline=withReleaseBank(...params);
const bank=withPublishedBank(...params);
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const pack=read(path.join(process.env.CHECKUP_PUBLICATION_ROOT||'docs','browser-pack.json'));
const now=1800000000000;
const act=(state,action,args={},at=now)=>transition(bank,state,action,{revision:state.revision,...args},at);

test('all four active unmapped concepts have an independent series but never join a grade survey',()=>{
  assert.deepEqual(bank.families.slice(0,256),baseline.families.map(withContrasts));
  for(const [i,original] of baseline.families.entries()){
    const revised=bank.families[i];
    assert.equal(revised.target,original.target);
    assert.equal(revised.topic,original.topic);
    assert.equal(revised.stage,original.stage);
    assert.deepEqual(revised.items.map(q=>q.edition!==original.items.find(r=>r.id===q.id)?.edition?q.legacy:q),original.items);
  }
  assert.equal(bank.families.length,260);
  assert.equal(bank.families.flatMap(f=>f.items).length,1820);
  assert.equal(coverage(bank,db,pack).length,0);
  const previousGaps=coverage(baseline,db,pack);
  assert.deepEqual(previousGaps.map(r=>r.id).sort(),crossGrade.map(f=>f.target).sort());
  const rows=coverage(bank,db,pack,{all:true});
  for(const row of rows.filter(r=>r.diagnostic_scope==='cross-grade')){
    assert.equal(row.grade,null);
    assert.equal(row.grade_mapping,'unmapped');
    assert.equal(row.trial_topics,'');
  }
  const gradeSurvey=act(create(),'start',{grade:6});
  assert.deepEqual(gradeSurvey.scope,baseline.families.map(f=>f.code));
  const across=act(create(),'start',{crossGrade:true});
  assert.deepEqual(across.scope,crossGrade.map(f=>f.code));
  const before=transition(baseline,create(),'start',{revision:0,code:'G6CRIT'},now);
  assert.deepEqual(current(bank,before),current(baseline,before));
});

test('all 28 items are uniquely keyed and have two independent contrasting error predictions',()=>{
  const expected={
    XGADD:[2,1,3,1,2,3,1],
    XGSUB:[3,1,2,2,3,1,2],
    XGSUMDIFF:[1,3,2,1,2,3,1],
    XGEXPR:[3,1,2,3,1,2,3],
  };
  for(const f of crossGrade){
    assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
    assert.equal(f.grade,null);
    assert.equal(pack.topics[f.topic]?.owner,f.related);
    assert.ok(db.edges.some(e=>[e.source,e.target].includes(f.target)&&[e.source,e.target].includes(f.related)));
    assert.equal(new Set(f.items.map(q=>q.context)).size,7);
    assert.deepEqual(f.items.map(q=>Number(oracle(q)[0])),expected[f.code]);
    for(const q of f.items){
      const choices=q.prompt.split('\n').slice(1);
      assert.equal(choices.length,3);
      assert.equal(new Set(choices.map(choice=>choice.slice(2))).size,3);
      assert.equal(q.answer,String(oracle(q)[0]));
      assert.ok(q.choices.includes(q.answer));
      assert.ok(Object.values(q.predictions).every(v=>q.choices.includes(v)));
    }
    for(const [h,value] of Object.entries(f.items[0].predictions)){
      assert.notEqual(value,f.items[0].answer);
      const probe=chooseProbe(f,value);
      assert.notEqual(probe.predictions[h],probe.answer);
    }
  }
});

test('cross-grade support, an uncertain reply and two new independent answers preserve distinct records',()=>{
  for(const f of crossGrade){
    const first=act(create(),'start',{code:f.code});
    const guessed=act(first,'answer',{value:f.items[0].answer,reason:'guess'});
    assert.equal(observation(bank,guessed,f.code,now).status,'unseen');
    const supported=act(first,'answer',{value:f.items[0].answer,reason:'support'});
    assert.equal(observation(bank,supported,f.code,now).supportCorrect,1);
    assert.equal(observation(bank,supported,f.code,now).status,'supported');
    let state=act(supported,'practice',{code:f.code});
    state=act(state,'external');
    state=act(act(state,'pause'),'resume');
    state=act(state,'independent',{code:f.code});
    assert.equal(current(bank,state).id,f.items[4].id);
    state=act(state,'answer',{value:f.items[4].answer});
    assert.equal(current(bank,state).id,f.items[5].id);
    state=act(state,'answer',{value:f.items[5].answer});
    assert.equal(observation(bank,state,f.code,now).status,'independent');
    assert.throws(()=>act(state,'delayed',{code:f.code},now+2*DAY-1),/not_due/);
    state=act(state,'delayed',{code:f.code},now+2*DAY);
    assert.equal(current(bank,state).id,f.items[6].id);
    state=act(state,'answer',{value:f.items[6].answer},now+2*DAY);
    assert.equal(observation(bank,state,f.code,now+2*DAY).status,'delayed');
  }
});
