import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {coverage} from './checkup-coverage.mjs';
import {DAY,create,current,equalValue,chooseProbe,oracle,observation,transition,rational} from './checkup/engine.mjs';

const bank=JSON.parse(fs.readFileSync(new URL('./checkup/bank.json',import.meta.url)));
const all=bank.families.flatMap(f=>f.items);
const family=code=>bank.families.find(f=>f.code===code);
const today=Date.UTC(2026,11,26);
function run(input=create()){
  let s=input;
  const act=(type,args={},now=today)=>s=transition(bank,s,type,{...args,revision:s.revision},now);
  return {act,get state(){return s;},get item(){return current(bank,s);}};
}
function start(code){const r=run();r.act('start',{code});return r;}

test('the 56 answer keys agree with exact arithmetic and point to active concepts and trial topics',()=>{
  const pack=JSON.parse(fs.readFileSync(new URL('../docs/browser-pack.json',import.meta.url)));
  const db=JSON.parse(fs.readFileSync(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json')));
  const active=new Set(db.nodes.filter(n=>n.active&&n.kind==='concept').map(n=>n.id));
  assert.equal(active.size,260);
  assert.equal(bank.source,db.version);
  assert.equal(bank.comparison,'exploratory');
  assert.equal(bank.mastery_export,false);
  assert.equal(all.length,56);
  assert.equal(new Set(all.map(q=>q.id)).size,56);
  for(const f of bank.families){
    assert.equal(pack.topics[f.topic].owner,f.target);
    assert.equal(pack.topics[f.topic].grade,f.grade);
    assert.ok(active.has(f.related));
    assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
    for(const q of f.items){
      const [a,b]=oracle(q),[n,d]=rational(q.answer);
      assert.equal(a*d,b*n,q.id);
      assert.ok(active.has(q.target),q.id);
    }
  }
});

test('grade is an optional scope, and all eight good anchors are still individual observations',()=>{
  const r=run();r.act('start',{grade:6});
  const shown=[];
  while(r.item){shown.push(r.item.id);r.act('answer',{value:r.item.answer});}
  assert.equal(shown.length,8);
  assert.ok(shown.every(id=>id.endsWith('1')));
  assert.ok(bank.families.every(f=>observation(bank,r.state,f.code,today).status==='more'));
  const younger=run();younger.act('start',{grade:3});
  assert.deepEqual(younger.state.scope,['T','B','L']);
});

test('contrast choice responds to the observed form, without assigning a cause',()=>{
  assert.equal(chooseProbe(family('R'),'0.25').id,'R2');
  assert.equal(chooseProbe(family('R'),'400').id,'R3');
  const one=start('T');
  one.act('answer',{value:'7'});assert.equal(one.item.id,'T2');
  one.act('answer',{value:'20'});assert.equal(one.item.id,'T4');
  one.act('answer',{value:'41'});
  assert.deepEqual(one.state.answers.map(e=>e.result),['wrong','correct','correct']);
  assert.equal(observation(bank,one.state,'T',today).status,'more');
  const three=start('R');
  three.act('answer',{value:'400'});three.act('answer',{value:'4'});three.act('answer',{value:'500'});
  assert.equal(observation(bank,three.state,'R',today).disagreement,3);
  assert.equal(observation(bank,three.state,'R',today).status,'more');
  assert.ok(three.state.answers.every(e=>!Object.hasOwn(e,'cause')));
});

test('guessing and reading selections are held; malformed inputs do not become math errors',()=>{
  for(const reason of ['reading','input','guess']){
    const r=start('R');r.act('answer',{value:'25',reason});
    assert.equal(r.state.answers[0].result,'held');
    assert.equal(observation(bank,r.state,'R',today).status,'unseen');
  }
  const r=start('F'), old=r.state;
  assert.throws(()=>r.act('answer',{value:'3/0'}),/invalid_input/);
  assert.equal(r.state,old);
  assert.equal(r.state.answers.length,0);
});

test('support, return to unseen items, equivalent forms and a delayed observation stay distinct',()=>{
  const r=start('F');
  r.act('hint');
  assert.equal(r.state.practice[0].kind,'hint');
  assert.equal(r.state.answers[0].result,'held');
  assert.equal(observation(bank,r.state,'F',today).status,'supported');
  r.act('external');r.act('independent');
  assert.equal(r.item.id,'F5');
  r.act('answer',{value:'１４／２４'});assert.equal(r.item.id,'F6');
  r.act('answer',{value:'0.65'});
  assert.equal(observation(bank,r.state,'F',today).status,'independent');
  assert.equal(observation(bank,r.state,'F',today).pendingDate,today+DAY*2);
  assert.throws(()=>r.act('delayed',{code:'F'},today+DAY),/not_due/);
  r.act('delayed',{code:'F'},today+DAY*2);
  r.act('answer',{value:'13/24'},today+DAY*2);
  assert.equal(observation(bank,r.state,'F',today+DAY*2).status,'delayed');
  assert.ok(equalValue('0.5','2/4'));
  assert.deepEqual(r.state.practice.map(e=>e.kind),['hint','link_opened']);
  assert.ok(r.state.answers.every(e=>!Object.hasOwn(e,'response')));
  assert.throws(()=>r.act('independent',{code:'F'}),/exhausted/);
  r.act('practice',{code:'F'},today+DAY*2);
  r.act('external',{},today+DAY*2);
  assert.equal(observation(bank,r.state,'F',today+DAY*2).status,'delayed');
});

test('reload/resume, stale send and a capped survey never turn unseen items into records',()=>{
  const r=run();r.act('start',{grade:6});
  let old=r.state;
  r.act('pause');
  const reopened=run(JSON.parse(JSON.stringify(r.state)));
  reopened.act('resume');
  assert.equal(reopened.item.id,old.active);
  assert.equal(reopened.state.answers.length,0);
  assert.throws(()=>transition(bank,reopened.state,'answer',{revision:old.revision,value:'34'},today),/stale/);
  while(reopened.item)reopened.act('answer',{value:'0'});
  assert.equal(reopened.state.answers.length,12);
  assert.ok(reopened.state.queue.length);
  reopened.act('survey');assert.ok(reopened.item);
});

test('all eight families withstand guessing, one slip, and identical errors with different self-reports',()=>{
  for(const f of bank.families){
    const [anchor]=f.items;
    const wrong=anchor.predictions.H1;
    assert.ok(!equalValue(anchor.answer,wrong),anchor.id);
    const lucky=start(f.code);
    lucky.act('answer',{value:anchor.answer,reason:'guess'});
    assert.equal(observation(bank,lucky.state,f.code,today).status,'unseen');
    const slip=start(f.code);
    slip.act('answer',{value:wrong});
    while(slip.item) slip.act('answer',{value:slip.item.answer});
    assert.equal(observation(bank,slip.state,f.code,today).status,'more');
    for(const reason of ['input','reading']){
      const same=start(f.code);
      same.act('answer',{value:wrong,reason});
      const o=observation(bank,same.state,f.code,today);
      assert.equal(o.attempts,0);
      assert.equal(o.held[0].reason,reason);
      assert.equal(same.item,null);
    }
    assert.ok(slip.state.answers.every(e=>!Object.hasOwn(e,'cause')&&!Object.hasOwn(e,'response')));
  }
});

test('ambiguous input paths remain held and support with correct or wrong values stays separate',()=>{
  for(const f of bank.families){
    const [anchor]=f.items;
    const r=start(f.code);
    r.act('answer',{value:anchor.answer,reason:'support'});
    const o=observation(bank,r.state,f.code,today);
    assert.equal(o.status,'supported');assert.equal(o.supportCorrect,1);assert.equal(o.correct,0);
    const other=start(f.code);
    other.act('answer',{value:anchor.predictions.H1,reason:'support'});
    assert.equal(other.state.answers[0].result,'supported_wrong');
    assert.equal(observation(bank,other.state,f.code,today).disagreement,0);
  }
  const r=start('F');
  for(const value of ['1/0','1e3','2/3/4','1,2','-1','1／０']) {
    assert.throws(()=>r.act('answer',{value}),/invalid_input/);
  }
  assert.equal(r.state.answers.length,0);
});

test('pause preserves the exact item and exhausted repeat still leaves a practice path',()=>{
  const r=start('T');
  r.act('pause');
  assert.throws(()=>r.act('summary'),/wrong_screen/);
  const legacy=JSON.parse(JSON.stringify(r.state));
  delete legacy.followups;
  const restored=run(legacy);
  restored.act('resume');
  assert.equal(restored.item.id,'T1');
  restored.act('answer',{reason:'skip'});
  restored.act('independent',{code:'T'});
  restored.act('answer',{value:'0'});
  restored.act('independent',{code:'T'});
  assert.equal(restored.item.id,'T6');
  restored.act('answer',{value:'63'});
  assert.equal(observation(bank,restored.state,'T',today).status,'more');
  assert.throws(()=>restored.act('independent',{code:'T'}),/exhausted/);
  restored.act('practice',{code:'T'});
  restored.act('pause');restored.act('resume');
  assert.equal(restored.state.step,'practice');
  restored.act('summary');restored.act('scope');restored.act('start',{grade:2});
  assert.equal(restored.item.id,'B1');
});

test('the item budget preserves a pending contrast and an unanswered family is unconfirmed',()=>{
  const r=run();r.act('start',{grade:6});
  for(let i=0;i<9;i++)r.act('answer',{value:'0'});
  for(let i=0;i<2;i++)r.act('answer',{value:r.item.answer});
  const f=family(r.state.focus);
  const next=chooseProbe(f,'0').id;
  assert.equal(r.item.role,'anchor');
  r.act('answer',{value:'0'});
  assert.equal(r.state.answers.length,12);
  assert.equal(r.item,null);
  assert.equal(observation(bank,r.state,'D',today).status,'unseen');
  const saved=run(JSON.parse(JSON.stringify(r.state)));
  saved.act('survey');
  assert.equal(saved.item.id,next);
  assert.equal(saved.state.scanCount,0);
  assert.equal(new Set(saved.state.seen).size,saved.state.seen.length);
});

test('a miss at the delayed check is shown separately from earlier evidence',()=>{
  const r=start('F');
  r.act('answer',{value:'5/6'});
  r.act('independent',{code:'F'});
  r.act('answer',{value:'7/12'});r.act('answer',{value:'13/20'});
  r.act('delayed',{code:'F'},today+DAY*2);
  r.act('answer',{value:'13/25'},today+DAY*2);
  const o=observation(bank,r.state,'F',today+DAY*2);
  assert.equal(o.status,'independent');assert.equal(o.delayedResult,'wrong');assert.equal(o.pendingDate,null);
});

test('contrast choices follow the executable specification in its two documented discrepancies',()=>{
  assert.equal(chooseProbe(family('T'),'7').id,'T2');
  assert.equal(chooseProbe(family('F'),'2/5').id,'F3');
  assert.equal(chooseProbe(family('F'),'4/10').id,'F3');
});

test('coverage distinguishes target readiness, contrasts and missing grade mappings',()=>{
  const pack=JSON.parse(fs.readFileSync(new URL('../docs/browser-pack.json',import.meta.url)));
  const db=JSON.parse(fs.readFileSync(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json')));
  const rows=coverage(bank,db,pack);
  assert.equal(rows.length,252);
  assert.equal(new Set(rows.map(r=>r.id)).size,252);
  assert.equal(rows.filter(r=>r.evidence==='contrast-only').length,4);
  assert.equal(rows.filter(r=>r.evidence==='no-item').length,248);
  assert.equal(rows.filter(r=>r.grade===null).length,4);
  assert.deepEqual(rows.slice(0,7).map(r=>r.grade),[1,2,3,4,5,6,null]);
  assert.ok(rows.every(r=>!bank.families.some(f=>f.target===r.id)));
});
