import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import {coverage} from './checkup-coverage.mjs';
import {foundations,withFoundations} from './checkup/foundations.mjs';
import {create,current,chooseProbe,equalValue,oracle,observation,transition,DAY} from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const bank=withFoundations(original);
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const time=1230000000;

// Reviewed from the written questions, separately from both evaluators.
const keys={
  NCOUNT:[4,0,6,5,8,7,9], MATCH:[3,0,4,2,4,5,2], NCMP:[9,6,8,12,13,15,0],
  TEN:[3,10,6,2,8,4,0], ADD:[9,9,4,10,12,13,14], SUB:[5,0,8,7,8,5,9],
  MUL:[12,6,25,18,10,28,24], KUKU:[28,8,27,48,40,54,72], PLACE:[305,460,278,601,704,2,930],
  DIV:[5,6,4,3,9,7,1], DFACT:[4,7,6,6,5,7,0], SHIFT:[230,70,0,3040,700,1600,20500],
};

function run(input){
  let state=input??create();
  return {
    act(action,args={},now=time){state=transition(bank,state,action,{...args,revision:state.revision},now);},
    get state(){return state;},
    get item(){return current(bank,state);},
  };
}

test('84 original foundation questions match reviewed answers, exact arithmetic and choices',()=>{
  const ids=new Set(original.families.flatMap(f=>f.items.map(q=>q.id)));
  for(const f of foundations){
    assert.equal(f.items.length,7);
    assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
    assert.equal(new Set(f.items.map(q=>q.context)).size,7);
    for(const [i,q] of f.items.entries()){
      const expected=keys[f.code][i];
      const [n,d]=oracle(q);
      assert.equal(n,BigInt(expected)*d,q.id);
      assert.ok(d>0n,q.id);
      assert.equal(q.answer,String(expected),q.id);
      assert.ok(!ids.has(q.id),q.id);
      ids.add(q.id);
      if(q.choices){
        assert.equal(new Set(q.choices).size,2);
        assert.ok(q.choices.includes(q.answer),q.id);
        assert.ok(Object.values(q.predictions).every(v=>q.choices.includes(v)),q.id);
      }
      if(['marks','hollow','rows','array','unpaired'].includes(q.oracle)){
        const diagram=q.prompt.split('\n').slice(1);
        const shapes=diagram.map(row=>row.split(' '));
        const shown={marks:()=>shapes.flat().filter(s=>s==='●').length,
          hollow:()=>shapes.flat().filter(s=>s==='○').length,
          rows:()=>shapes.flat().length,array:()=>shapes.flat().length,
          unpaired:()=>Math.abs(shapes[0].length-shapes[1].length)}[q.oracle]();
        assert.equal(shown,expected,q.id);
      }
    }
    const [first,other]=f.items.slice(4,6);
    assert.notDeepEqual(first.args,other.args);
    assert.notEqual(first.answer,other.answer);
  }
  assert.equal(ids.size,140);
});

test('new targets come from the original priority inventory and practice uses active link mappings',()=>{
  const gaps=new Set(coverage(original,db,pack).map(r=>r.id));
  const rows=coverage(bank,db,pack,{all:true});
  assert.equal(rows.length,260);
  assert.equal(rows.filter(r=>r.evidence==='family-target').length,20);
  assert.equal(rows.filter(r=>r.evidence==='contrast-only').length,2);
  assert.equal(rows.filter(r=>r.evidence==='no-item').length,238);
  assert.equal(rows.filter(r=>r.grade===null).length,4);
  const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks');
  for(const f of foundations){
    assert.ok(gaps.delete(f.target),f.target);
    assert.ok(registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic)),f.stage);
    assert.equal(pack.topics[f.topic].owner,f.target);
    assert.equal(pack.topics[f.topic].grade,f.grade);
    assert.ok(Object.values(pack.topics).some(t=>t.owner===f.related));
    assert.ok(f.target===f.related||db.edges.some(e=>e.source===f.related&&e.target===f.target),f.code);
  }
});

test('each modeled wrong answer leads to a question that can refute it',()=>{
  for(const f of foundations){
    const anchor=f.items[0];
    for(const [rule,wrong] of Object.entries(anchor.predictions)){
      if(equalValue(wrong,anchor.answer))continue;
      const r=run();r.act('start',{code:f.code});
      r.act('answer',{value:wrong});
      const probe=chooseProbe(f,wrong);
      assert.equal(r.item.id,probe.id);
      assert.ok(!equalValue(probe.answer,probe.predictions[rule]),probe.id+' '+rule);
      r.act('answer',{value:probe.answer});
      assert.equal(r.item.role,'replicate');
      r.act('answer',{value:r.item.answer});
      const result=observation(bank,r.state,f.code,time);
      assert.equal(result.disagreement,1);assert.equal(result.status,'more');
      assert.ok(r.state.answers.every(e=>!Object.hasOwn(e,'cause')));
    }
  }
});

test('new families keep support, two fresh contexts and delayed review distinct',()=>{
  for(const f of foundations){
    const r=run();r.act('start',{code:f.code});
    r.act('answer',{value:r.item.answer,reason:'support'});
    assert.equal(observation(bank,r.state,f.code,time).supportCorrect,1);
    r.act('practice',{code:f.code});r.act('external');r.act('independent');
    assert.equal(r.item.role,'independent');
    r.act('answer',{value:r.item.answer});
    assert.equal(r.item.role,'transfer');
    r.act('answer',{value:r.item.answer});
    assert.equal(observation(bank,r.state,f.code,time).status,'independent');
    r.act('delayed',{code:f.code},time+2*DAY);
    r.act('answer',{value:r.item.answer},time+2*DAY);
    assert.equal(observation(bank,r.state,f.code,time+2*DAY).status,'delayed');
  }
});

test('the expanded grade sweep pauses at 12, resumes and scores no time or forced guesses',()=>{
  const r=run();r.act('start',{grade:6});
  while(r.item)r.act('answer',{value:r.item.answer});
  assert.ok(r.state.answers.length>0&&r.state.answers.length<=12);
  const before=r.state.answers.length;
  assert.equal(before+r.state.queue.length+(r.state.routing.deferred?.length||0),20);
  assert.ok(bank.families.every(f=>observation(bank,r.state,f.code,time).status!=='independent'));
  const continued=run(JSON.parse(JSON.stringify(r.state)));
  continued.act('survey',{includeLower:true});
  while(continued.item)continued.act('answer',{reason:'skip'});
  assert.equal(continued.state.answers.length,20);
  assert.equal(continued.state.answers.filter(e=>e.result==='held').length,20-before);
  const select=run();select.act('start',{code:'NCMP'});
  assert.throws(()=>select.act('answer',{value:'5'}),/invalid_input/);
  select.act('pause');select.act('resume',{},time+DAY);
  assert.equal(select.item.id,'NCMP1');
  select.act('answer',{value:'9'},time+DAY);
  assert.equal(observation(bank,select.state,'NCMP',time+DAY).correct,1);
});
