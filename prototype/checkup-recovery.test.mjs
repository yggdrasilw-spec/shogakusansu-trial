import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import * as old from '../docs/checkup/engine.mjs';
import * as published from '../docs/checkup/batches.mjs';
import * as engine from './checkup/engine.mjs';
import * as batches from './checkup/batches.mjs';

const read=f=>JSON.parse(fs.readFileSync(new URL('./checkup/'+f,import.meta.url)));
const build=m=>m.withPublishedBank(read('bank.json'),m.grade3BatchFiles.map(read),m.upperBatchFiles.map(read));
const {recovery:ignored,...baseline}=build(published), bank=build(batches);
const now=1800000000000;
function replay(api,bank,code,held){
  let s=api.create();
  const act=(action,args={},at=now)=>s=api.transition(bank,s,action,{...args,revision:s.revision},at);
  const answer=()=>act('answer',{value:api.current(bank,s).answer});
  const f=bank.families.find(f=>f.code===code);
  act('start',{code}); answer(); act('independent',{code});
  const q=api.current(bank,s);
  assert.equal(q.id,f.items[4].id);
  act('answer',held?{reason:'reading'}:{value:q.choices?.find(c=>c!==q.answer)||'0'});
  act('practice',{code}); act('external'); act('independent'); answer();
  assert.equal(s.answers.find(a=>a.item===q.id).result,held?'held':'wrong');
  assert.equal(api.observation(bank,s,code,now).pendingDate,null);
  assert.equal(api.nextCheck(f,s,bank),undefined);
  act('practice',{code});
  return {act,f,get state(){return s;}};
}
for(const code of ['ADDEST','G3B3CHECK','G5B3FRACORDER']){
  for(const held of [true,false])test(code+' '+(held?'held':'wrong'),()=>{
    const broken=replay(old,baseline,code,held);
    assert.throws(()=>broken.act('independent'),/exhausted/);
    const savedBeforeUpdate=JSON.parse(JSON.stringify(broken.state));
    assert.equal(engine.nextCheck(broken.f,savedBeforeUpdate,bank).id,bank.recovery[code].id);
    const run=replay(engine,bank,code,held);
    const q=engine.nextCheck(run.f,run.state,bank);
    assert.equal(q.context,run.f.items[4].context);
    assert.notEqual(q.context,run.f.items[5].context);
    assert.ok(!run.state.seen.includes(q.id));
    run.act('independent');run.act('pause');
    const saved=JSON.parse(JSON.stringify(run.state));
    const resumed=engine.transition(bank,saved,'resume',{revision:saved.revision},now);
    assert.deepEqual(engine.current(bank,resumed),q);
    run.act('resume');run.act('answer',{value:q.answer},now+100);
    const o=engine.observation(bank,run.state,code,now+100);
    assert.equal(o.status,'independent');
    assert.equal(o.pendingDate,now+100+2*engine.DAY);
    assert.throws(()=>run.act('delayed',{},o.pendingDate-1),/not_due/);
    run.act('delayed',{},o.pendingDate);
    run.act('answer',{value:run.f.items[6].answer},o.pendingDate);
    assert.equal(engine.observation(bank,run.state,code,o.pendingDate).status,'delayed');
    assert.equal(run.state.scanCount,1);
  });
}
test('only three reserves, original 1820 remain intact',()=>{
  assert.deepEqual(bank.families,baseline.families);
  const ids=new Set(bank.families.flatMap(f=>f.items.map(q=>q.id)));
  assert.equal(ids.size,1820);
  assert.equal(Object.values(bank.recovery).length,3);
  for(const q of Object.values(bank.recovery)){
    assert.ok(!ids.has(q.id));ids.add(q.id);
    assert.deepEqual(engine.oracle(q),[BigInt(q.answer),1n]);
  }
});
test('support on the reserve does not count, and an untargeted series stays exhausted',()=>{
  const run=replay(engine,bank,'ADDEST',true);
  run.act('external');run.act('independent');
  run.act('answer',{value:bank.recovery.ADDEST.answer,reason:'support'});
  assert.equal(engine.observation(bank,run.state,'ADDEST',now).pendingDate,null);
  run.act('practice',{code:'ADDEST'});
  assert.equal(engine.nextCheck(run.f,run.state,bank),undefined);
  const other=replay(engine,bank,'MULEX',true);
  assert.equal(engine.nextCheck(other.f,other.state,bank),undefined);
});
