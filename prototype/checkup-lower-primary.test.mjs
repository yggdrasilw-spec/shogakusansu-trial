import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import {coverage} from './checkup-coverage.mjs';
import {withFoundations} from './checkup/foundations.mjs';
import {lowerPrimary,withLowerPrimary} from './checkup/lower-primary.mjs';
import {create,current,observation,chooseProbe,equalValue,oracle,transition,DAY} from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const base=withFoundations(original);
const bank=withLowerPrimary(original);
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const startAt=2000000000;
const reviewed={
  REPEAT:[5,1,7,9,6,4,5], SHAREEQ:[2,1,3,3,3,7,6], CAPMATCH:[2,1,1,2,8,6,7],
  NEARH:[101,99,101,98,100,103,98], PARTS:[7,0,11,8,9,17,11], KEEP:[7,8,7,9,12,6,8],
  TRIQUAD:[2,3,3,3,1,4,3], TIMEU:[80,120,45,185,95,3,130], EDGES:[2,2,1,2,2,1,11],
  CAPCAL:[15,21,8,18,21,26,33], LENMM:[34,50,27,72,215,9,126], LENUNIT:[2,1,1,1,15,6,4],
};
function run(){
  let state=create();
  return {
    act(action,args={},at=startAt){state=transition(bank,state,action,{...args,revision:state.revision},at);},
    get state(){return state;}, get item(){return current(bank,state);},
  };
}

test('84 reviewed answers agree with the generator, exact oracle and displayed choices',()=>{
  assert.deepEqual(bank.families.slice(0,20),base.families);
  assert.equal(bank.families.length,32);
  const all=bank.families.flatMap(f=>f.items);
  assert.equal(all.length,224);
  assert.equal(new Set(all.map(q=>q.id)).size,224);
  for(const f of lowerPrimary){
    assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
    assert.equal(new Set(f.items.map(q=>q.context)).size,7);
    assert.notEqual(f.items[4].answer,f.items[5].answer,f.code);
    for(const [i,q] of f.items.entries()){
      const [n,d]=oracle(q);
      const expected=reviewed[f.code][i];
      assert.ok(d>0n,q.id);
      assert.equal(n,BigInt(expected)*d,q.id);
      assert.equal(q.answer,String(expected),q.id);
      if(q.choices){
        assert.equal(new Set(q.choices).size,q.choices.length,q.id);
        assert.ok(q.choices.includes(q.answer),q.id);
        assert.ok(Object.values(q.predictions).every(value=>q.choices.includes(value)),q.id);
      }
      if(q.oracle==='equalShare'){
        assert.deepEqual(q.prompt.split('\n').slice(1).flatMap(line=>line.split('：')[1].split('・').map(Number)),q.args,q.id);
      }
      if(q.oracle==='countSides'&&/[△▽▷□◇○]/.test(q.prompt)){
        const sides={'△':3,'▽':3,'▷':3,'□':4,'◇':4,'○':0};
        assert.deepEqual([...q.prompt.matchAll(/[△▽▷□◇○]/g)].map(([shape])=>sides[shape]),q.args.slice(1),q.id);
      }
    }
  }
});

test('all twelve targets were priority gaps in grades one or two and their practice IDs resolve',()=>{
  const before=coverage(base,db,pack);
  const previous=new Set(before.map(r=>r.id));
  const top=before.filter(r=>[1,2].includes(r.grade)&&r.priority_within_grade<=6).map(r=>r.id);
  assert.deepEqual(lowerPrimary.map(f=>f.target).sort(),top.sort());
  const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks');
  const rows=coverage(bank,db,pack,{all:true});
  assert.equal(rows.length,260);
  assert.equal(rows.filter(r=>r.evidence==='family-target').length,32);
  assert.equal(rows.filter(r=>r.evidence==='contrast-only').length,2);
  assert.equal(rows.filter(r=>r.evidence==='no-item').length,226);
  assert.equal(rows.filter(r=>r.grade===null).length,4);
  for(const f of lowerPrimary){
    assert.ok(previous.delete(f.target),f.target);
    assert.ok([1,2].includes(f.grade));
    assert.equal(pack.topics[f.topic].owner,f.target);
    assert.equal(pack.topics[f.topic].grade,f.grade);
    assert.ok(Object.values(pack.topics).some(t=>t.owner===f.related),f.related);
    assert.ok(f.related===f.target||db.edges.some(e=>e.source===f.related&&e.target===f.target),f.code);
    if(f.stage)assert.ok(registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic)),f.stage);
  }
  assert.deepEqual([...previous].sort(),coverage(bank,db,pack).map(r=>r.id).sort());
});

test('modeled wrong answers reach a contrast that distinguishes the expected answer',()=>{
  for(const f of lowerPrimary){
    const anchor=f.items[0];
    for(const [rule,value] of Object.entries(anchor.predictions)){
      if(equalValue(value,anchor.answer))continue;
      const r=run();r.act('start',{code:f.code});
      r.act('answer',{value});
      const probe=chooseProbe(f,value);
      assert.equal(r.item.id,probe.id);
      assert.ok(!equalValue(probe.answer,probe.predictions[rule]),probe.id+' '+rule);
      r.act('answer',{value:probe.answer});
      assert.equal(r.item.role,'replicate');
      r.act('answer',{value:r.item.answer});
      const summary=observation(bank,r.state,f.code,startAt);
      assert.equal(summary.disagreement,1);
      assert.equal(summary.status,'more');
      assert.ok(r.state.answers.every(e=>!Object.hasOwn(e,'cause')));
    }
  }
});

test('every new family separates supported, two fresh checks and delayed review',()=>{
  for(const f of lowerPrimary){
    const r=run();r.act('start',{code:f.code});
    r.act('answer',{value:r.item.answer,reason:'support'});
    assert.equal(observation(bank,r.state,f.code,startAt).supportCorrect,1);
    r.act('practice',{code:f.code});r.act('external');r.act('independent');
    assert.equal(r.item.role,'independent');r.act('answer',{value:r.item.answer});
    assert.equal(r.item.role,'transfer');r.act('answer',{value:r.item.answer});
    assert.equal(observation(bank,r.state,f.code,startAt).status,'independent');
    assert.throws(()=>r.act('delayed',{code:f.code},startAt+DAY),/not_due/);
    r.act('delayed',{code:f.code},startAt+2*DAY);
    r.act('answer',{value:r.item.answer},startAt+2*DAY);
    assert.equal(observation(bank,r.state,f.code,startAt+2*DAY).status,'delayed');
  }
});

test('the expanded sweep respects the same twelve-question cap across all 32 families',()=>{
  const r=run();r.act('start',{grade:6});
  const counts=[];
  for(let i=0;r.item;i++){
    const before=r.state.answers.length;
    while(r.item)r.act('answer',{value:r.item.answer},startAt+i*DAY);
    counts.push(r.state.answers.length-before);
    if(r.state.queue.length)r.act('survey');
    else if(r.state.routing?.deferred?.length)r.act('survey',{includeLower:true});
  }
  assert.equal(counts.reduce((sum,n)=>sum+n,0),32);
  assert.ok(counts.every(n=>n>0&&n<=12));
  assert.ok(bank.families.every(f=>observation(bank,r.state,f.code,startAt+9*DAY).status!=='independent'));
});
