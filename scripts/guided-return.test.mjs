import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {newState, transition, validateState} from '../docs/browser-runtime.mjs';
import {createPackLoader} from '../docs/browser-pack-loader.mjs';

const pack = JSON.parse(fs.readFileSync(new URL('../docs/browser-pack.json', import.meta.url)));
const topics = process.env.QA_TOPIC_ROOT || new URL('../docs/', import.meta.url).pathname.replace(/^\/(?=[A-Za-z]:)/,'');
for (const [id,t] of Object.entries(pack.topics))
  if (['c-add','c-common','s2-add-column','s1-tens'].includes(id))
    t.rows = JSON.parse(fs.readFileSync(path.join(topics,t.pool.url))).rows;
const now = '2026-12-26T10:00:00Z';

function run(input = newState(pack)) {
  let next = 3;
  const entropy = {seed:()=>next++, uuid:()=>String(next++)};
  let state = input;
  const act = (action, payload={}) => state = transition(state,pack,action,{...payload,revision:state.revision},now,entropy).state;
  const answer = (response=state.items[state.pending.item_id].answer) => act('submit',{item_id:state.pending.item_id,response});
  return {act, answer, get state(){return state;}};
}

function unsure(r, topic, response) {
  r.act('start',{topic});
  r.answer(response);
  r.act('continue');
  r.answer(response);
  assert.equal(r.state.pending,null);
  assert.equal(r.state.session.detour.phase,'choose');
  assert.equal(r.state.session.detour.origin,topic);
  assert.equal(r.state.events.at(-1).response_status,'incorrect');
  assert.equal(validateState(r.state,pack),r.state);
}

test('fraction: a single supported prerequisite question and two fresh original checks keep one session',()=>{
  const r=run();
  unsure(r,'c-add',{n:0,d:1});
  const origin=r.state.session.id;
  assert.deepEqual(r.state.session.detour.options,['c-common','c-same']);
  const originalResults=structuredClone(r.state.events);
  assert.throws(()=>r.act('detour-check',{topic:'s1-tens'}),/relearning_detour_invalid/);
  r.act('detour-check',{topic:'c-common'});
  const pending=structuredClone(r.state.pending);
  r.act('support',{kind:'hint'});
  r.act('pause');
  assert.equal(r.state.events.length,2);
  assert.equal(r.state.pending.item_id,pending.item_id);
  assert.equal(r.state.session.detour.paused,true);
  const reopened=run(JSON.parse(JSON.stringify(r.state)));
  reopened.act('detour-resume');
  assert.equal(reopened.state.pending.hint_used,true);
  reopened.answer();
  assert.equal(reopened.state.events.at(-1).independent,false);
  assert.equal(reopened.state.events.at(-1).phase,'initial');
  assert.equal(reopened.state.session.detour.phase,'return');
  assert.equal(reopened.state.reviews['c-common'],undefined);
  reopened.act('detour-return');
  assert.equal(reopened.state.session.id,origin);
  assert.equal(reopened.state.pending.topic,'c-add');
  reopened.answer();
  reopened.act('continue');
  reopened.answer();
  assert.equal(reopened.state.session.detour,undefined);
  assert.equal(reopened.state.events.length,5);
  assert.deepEqual(reopened.state.events.slice(0,2),originalResults);
  assert.ok(reopened.state.events.slice(-2).every(e=>e.independent&&e.phase==='confirm'));
  assert.equal(new Set(reopened.state.events.map(e=>e.semantic_fingerprint)).size,5);
  assert.ok(reopened.state.reviews['c-add']);
});

test('column: external path is replay safe, preserves an existing review, and records only actual answers',()=>{
  const r=run();
  r.act('start',{topic:'s2-add-column'});
  r.answer();
  r.act('continue');
  r.answer();
  const review=structuredClone(r.state.reviews['s2-add-column']);
  unsure(r,'s2-add-column',0);
  r.act('detour-external',{topic:'s1-tens'});
  const next=run(JSON.parse(JSON.stringify(r.state)));
  assert.equal(next.state.pending,null);
  assert.equal(next.state.session.detour.phase,'external');
  assert.equal(next.state.events.length,4);
  next.act('detour-return');
  next.answer();
  next.act('continue');
  next.answer();
  assert.deepEqual(next.state.reviews['s2-add-column'],review);
  assert.deepEqual(next.state.plan.remaining,[]);
  assert.throws(()=>next.act('detour-return'),/relearning_detour_invalid/);
});

test('stopping a paused detour preserves history without logging the unanswered problem',()=>{
  const r=run();
  unsure(r,'s2-add-column',0);
  r.act('detour-check',{topic:'s1-tens'});
  r.act('pause');
  r.act('detour-finish');
  assert.equal(r.state.events.length,2);
  assert.equal(r.state.pending,null);
  assert.equal(r.state.session.stop,'paused');
  assert.equal(r.state.session.detour,undefined);
});

test('the published record contract remains writable after verifying its unchanged item data',async()=>{
  const previous=pack.compatible_record_contracts?.[0];
  assert.match(previous,/^[a-f0-9]{64}$/);
  const old={...pack,contract:previous};
  const r=run(newState(old));
  r.act('start',{topic:'s2-add-column'});
  r.answer();
  const loader=createPackLoader(pack);
  assert.equal(await loader.validate(r.state,validateState),r.state);
  await assert.rejects(loader.validate({...r.state,contract:'0'.repeat(64)},validateState),/browser_version_stale/);
  const invalid=structuredClone(r.state);
  invalid.session.detour={origin:'s2-add-column',options:['c-common'],phase:'choose',selected:null,paused:false};
  await assert.rejects(loader.validate(invalid,validateState),/browser_record_corrupt/);
});

test('ordinary practice and scheduled review still use their current routes',()=>{
  const r=run();
  r.act('start',{topic:'c-add',mode:'practice'});
  r.answer({n:0,d:1});
  r.act('continue');
  r.answer({n:0,d:1});
  assert.equal(r.state.session.stop,'practice_needs_support');
  assert.equal(r.state.session.detour,undefined);
  r.act('start',{topic:'s2-add-column'});
  r.answer();
  r.act('continue');
  r.answer();
  r.state.reviews['s2-add-column'].due_at='2026-12-25T10:00:00Z';
  r.act('start',{topic:'s2-add-column',mode:'review'});
  assert.equal(r.state.pending.mode,'recall');
  r.answer();
  assert.equal(r.state.events.at(-1).phase,'retention');
  assert.equal(r.state.pending.mode,'practice');
  r.act('continue');
  r.answer();
  r.act('continue');
  r.answer();
  assert.equal(r.state.reviews['s2-add-column'].stage,1);
  assert.equal(r.state.session.detour,undefined);
});
