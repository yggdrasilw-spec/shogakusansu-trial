import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import {coverage} from './checkup-coverage.mjs';
import {withLowerPrimary} from './checkup/lower-primary.mjs';
import {nextPrimary,withNextPrimary} from './checkup/next-primary.mjs';
import {create,current,observation,chooseProbe,equalValue,oracle,transition,DAY} from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const prior=withLowerPrimary(original);
const bank=withNextPrimary(original);
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const now=3000000000;
const reviewed={
 AREAG:[2,2,2,2,6,3,10], PICT:[5,6,4,6,9,3,0], JOINSH:[2,2,2,2,3,1,3],
 POSROW:[2,6,1,7,4,2,6], FEATURE:[3,4,3,2,1,3,4], CLOCKH:[4,7,9,11,30,2,12],
 KILO:[3007,4060,2345,6200,7,5804,8109], CAL3:[486,431,600,503,576,632,908], MULEX:[2,3,1,3,1,3,2],
 MULSTEP:[4,6,6,7,8,10,9], ITERATE:[14,10,10,15,16,13,19], UNITPACK:[14,10,10,19,4,17,19],
};

function run(state=create()){
  return {
    act(type,args={},at=now){state=transition(bank,state,type,{...args,revision:state.revision},at);},
    get state(){return state;},get item(){return current(bank,state);},
  };
}
test('84 independently reviewed answers and numeric choices agree with deterministic scoring',()=>{
  assert.deepEqual(bank.families.slice(0,32),prior.families);
  assert.equal(bank.families.length,44);
  const ids=bank.families.flatMap(f=>f.items.map(q=>q.id));
  assert.equal(ids.length,308);
  assert.equal(new Set(ids).size,308);
  for(const f of nextPrimary){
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
    }
  }
});

test('pictures, grids, positions, expressions and clock operands are checkable against what is shown',()=>{
  for(const q of nextPrimary.flatMap(f=>f.items)){
    if(q.oracle==='ordinal'){
      const marks=q.prompt.split('\n').at(-1).split(' ');
      assert.equal(marks.length,q.args[0],q.id);
      assert.equal(marks.filter(mark=>mark==='●').length,1,q.id);
      assert.equal(marks.indexOf('●')+1,q.args[1],q.id);
    }
    if(q.oracle==='picRead'){
      const pictures=q.prompt.split('\n').slice(-2);
      assert.deepEqual(pictures.map(row=>(row.match(/●/g)||[]).length),q.args.slice(0,2),q.id);
    }
    if(q.oracle==='gridCount'||q.oracle==='gridJoin'){
      const masks=q.prompt.split('\n').filter(row=>/^[■□ ]+$/.test(row))
        .map(row=>parseInt(row.replaceAll(' ','').replaceAll('■','1').replaceAll('□','0'),2));
      assert.deepEqual(masks,q.args.slice(q.oracle==='gridCount'?2:1),q.id);
    }
    if(q.oracle==='expression'){
      const alternatives=q.prompt.split('\n').slice(-3).map(line=>line.split('：')[1]);
      assert.equal(new Set(alternatives).size,3,q.id);
      assert.equal(alternatives[Number(q.answer)-1],q.args[0]+' × '+q.args[1],q.id);
    }
    if(q.oracle==='clockPart'){
      const [hour,minute,part]=q.args;
      assert.ok(hour>=1&&hour<=12,q.id);
      assert.ok([0,30].includes(minute),q.id);
      assert.ok([0,1].includes(part),q.id);
    }
  }
});

test('targets are the next top six gaps in each grade and database topics and registered stages resolve',()=>{
  const past=coverage(prior,db,pack);
  const gradePriority=past.filter(r=>[1,2].includes(r.grade)&&r.priority_within_grade<=6).map(r=>r.id);
  assert.deepEqual(nextPrimary.map(f=>f.target).sort(),gradePriority.sort());
  const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks');
  for(const f of nextPrimary){
    assert.equal(pack.topics[f.topic].owner,f.target);
    assert.equal(pack.topics[f.topic].grade,f.grade);
    assert.ok(Object.values(pack.topics).some(t=>t.owner===f.related),f.related);
    assert.ok(f.related===f.target||db.edges.some(e=>e.source===f.related&&e.target===f.target),f.code);
    if(f.stage)assert.ok(registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic)),f.stage);
  }
  const rows=coverage(bank,db,pack,{all:true});
  assert.equal(rows.length,260);
  assert.equal(rows.filter(r=>r.evidence==='family-target').length,44);
  assert.equal(rows.filter(r=>r.evidence==='contrast-only').length,2);
  assert.equal(rows.filter(r=>r.evidence==='no-item').length,214);
  assert.equal(rows.filter(r=>r.grade===null).length,4);
  assert.equal(coverage(bank,db,pack).length,216);
});

test('modeled errors lead to discriminating contrasts and supported or guessed answers stay separate',()=>{
  for(const f of nextPrimary){
    const anchor=f.items[0];
    for(const [rule,value] of Object.entries(anchor.predictions)){
      if(equalValue(value,anchor.answer))continue;
      const r=run();r.act('start',{code:f.code});r.act('answer',{value});
      const probe=chooseProbe(f,value);
      assert.equal(r.item.id,probe.id);
      assert.ok(!equalValue(probe.answer,probe.predictions[rule]),probe.id+' '+rule);
      r.act('answer',{value:r.item.answer});
      assert.equal(r.item.role,'replicate');
      r.act('answer',{value:r.item.answer});
      assert.equal(observation(bank,r.state,f.code,now).status,'more');
      assert.ok(r.state.answers.every(e=>!Object.hasOwn(e,'cause')));
    }
    const supported=run();supported.act('start',{code:f.code});supported.act('answer',{value:anchor.answer,reason:'support'});
    assert.equal(observation(bank,supported.state,f.code,now).attempts,0);
    const guessed=run();guessed.act('start',{code:f.code});guessed.act('answer',{value:anchor.answer,reason:'guess'});
    assert.equal(observation(bank,guessed.state,f.code,now).status,'unseen');
  }
});

test('each new family can resume after practice, verify twice independently and check again later',()=>{
  for(const f of nextPrimary){
    let r=run();r.act('start',{code:f.code});
    r.act('answer',{value:r.item.answer,reason:'support'});
    r.act('practice',{code:f.code});r.act('external');
    r=run(JSON.parse(JSON.stringify(r.state)));
    r.act('independent');assert.equal(r.item.role,'independent');
    r.act('answer',{value:r.item.answer});assert.equal(r.item.role,'transfer');
    r.act('answer',{value:r.item.answer});
    assert.equal(observation(bank,r.state,f.code,now).status,'independent');
    assert.throws(()=>r.act('delayed',{code:f.code},now+DAY),/not_due/);
    r.act('delayed',{code:f.code},now+DAY*2);
    r.act('answer',{value:r.item.answer},now+DAY*2);
    assert.equal(observation(bank,r.state,f.code,now+DAY*2).status,'delayed');
  }
});

test('expanded grade coverage still pauses after twelve answers without inferring mastery from time',()=>{
  const r=run();r.act('start',{grade:6});const counts=[];
  do{
    const before=r.state.answers.length;
    while(r.item)r.act('answer',{value:r.item.answer},now+counts.length*DAY);
    counts.push(r.state.answers.length-before);
    if(r.state.queue.length)r.act('survey');
    else if(r.state.routing?.deferred?.length)r.act('survey',{includeLower:true});
  }while(r.item);
  assert.equal(counts.reduce((sum,n)=>sum+n,0),44);
  assert.ok(counts.every(n=>n>0&&n<=12));
  assert.ok(bank.families.every(f=>observation(bank,r.state,f.code,now+9*DAY).status!=='independent'));
});
