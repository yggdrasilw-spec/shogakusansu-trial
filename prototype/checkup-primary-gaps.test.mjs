import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import {coverage} from './checkup-coverage.mjs';
import {withGrade3} from './checkup/grade3.mjs';
import {primaryGaps,withPrimaryGaps} from './checkup/primary-gaps.mjs';
import * as engine from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const imported=read(new URL('./checkup/g3-families.json',import.meta.url));
const base=withGrade3(original,imported);
const bank=withPrimaryGaps(original,imported);
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks');
const at=900000000;
const expected={
  ALIGN:['1','2','2','2','1','2','1'],
  TRACE:['1','2','2','2','1','2','2'],
  LENDIFF:['2','3','2','4','0','5','3'],
  EQSETS:['2','1','3','3','2','18','1'],
  CHARTCOPY:['3','3','2','3','1','3','2'],
  EQUALPIECE:['1/4','1/3','1/2','1/5','1/6','1/8','1/7'],
};

function run(state=engine.create()){
  return {
    act(action,args={},time=at){state=engine.transition(bank,state,action,{...args,revision:state.revision},time);},
    get state(){return state;},get question(){return engine.current(bank,state);},
  };
}

test('six priority targets extend the previous 56 families and all database routes resolve',()=>{
  assert.deepEqual(bank.families.slice(0,56),base.families);
  assert.equal(bank.families.length,62);
  const all=bank.families.flatMap(f=>f.items);
  assert.equal(all.length,434);
  assert.equal(new Set(all.map(q=>q.id)).size,434);
  const ordering=coverage(base,db,pack).filter(r=>[1,2].includes(r.grade)&&r.priority_within_grade<=3);
  assert.deepEqual(primaryGaps.map(f=>f.target).sort(),ordering.map(r=>r.id).sort());
  for(const f of primaryGaps){
    assert.equal(pack.topics[f.topic].owner,f.target);
    assert.equal(pack.topics[f.topic].grade,f.grade);
    if(f.stage)assert.ok(registry.steps.some(([route,,...topics])=>f.stage===route&&topics.includes(f.topic)),f.stage);
  }
  const rows=coverage(bank,db,pack,{all:true});
  assert.equal(rows.length,260);
  assert.equal(rows.filter(r=>r.evidence==='family-target').length,62);
  assert.equal(rows.filter(r=>r.evidence==='contrast-only').length,1);
  assert.equal(rows.filter(r=>r.evidence==='no-item').length,197);
});

test('all 42 authored answers and diagram quantities agree with the exact oracle',()=>{
  for(const f of primaryGaps){
    assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
    assert.equal(new Set(f.items.map(q=>q.context)).size,7);
    assert.deepEqual(f.items.map(q=>q.answer),expected[f.code]);
    for(const q of f.items){
      const [n,d]=engine.oracle(q);
      assert.ok(d>0n&&engine.equalValue(n+'/'+d,q.answer),q.id);
      if(q.choices){
        assert.ok(q.choices.includes(q.answer),q.id);
        for(const [i,choice] of q.choices.entries())
          assert.ok(q.choices.slice(i+1).every(other=>!engine.equalValue(choice,other)),q.id);
        assert.ok(Object.values(q.predictions).every(value=>q.choices.includes(value)),q.id);
      }
      if(q.oracle==='segmentCompare'){
        const shown=q.prompt.split('\n').slice(-2).map(line=>line.split('：')[1].split(' '));
        assert.deepEqual(shown.flatMap(row=>[row.indexOf('■'),row.lastIndexOf('■')+1]),q.args.slice(0,4),q.id);
      }
      if(q.oracle==='piece'){
        const shown=q.prompt.split('\n').at(-1).split(' ');
        assert.deepEqual([shown.length,shown.filter(symbol=>symbol==='■').length],q.args,q.id);
      }
      if(q.oracle==='chartCopy'){
        const shown=q.prompt.split('\n').slice(-4).flatMap(row=>row.split('　').map(cell=>{
          const value=cell.split('：').at(-1);
          return /\d/.test(value)?Number(value):(value.match(/■/g)||[]).length;
        }));
        assert.deepEqual(shown,q.args.slice(0,8),q.id);
      }
      if(q.oracle==='equalShare'){
        assert.deepEqual(q.prompt.split('\n').slice(-3).flatMap(row=>row.split('：')[1].split('・').map(Number)),q.args,q.id);
      }
    }
  }
});

test('a plausible wrong answer is distinguished by a contrast without identifying its cause',()=>{
  for(const f of primaryGaps){
    for(const [rule,value] of Object.entries(f.items[0].predictions)){
      if(engine.equalValue(value,f.items[0].answer))continue;
      const r=run();r.act('start',{code:f.code});r.act('answer',{value});
      const candidate=engine.chooseProbe(f,value);
      assert.equal(r.question.id,candidate.id);
      assert.ok(!engine.equalValue(candidate.answer,candidate.predictions[rule]),candidate.id);
      r.act('answer',{value:r.question.answer});r.act('answer',{value:r.question.answer});
      assert.equal(engine.observation(bank,r.state,f.code,at).status,'more');
      assert.ok(r.state.answers.every(e=>!Object.hasOwn(e,'cause')));
    }
  }
});

test('new topics keep practice and fresh independent checks separate, with delayed scheduling',()=>{
  for(const f of primaryGaps){
    let r=run();r.act('start',{code:f.code});
    r.act('answer',{value:r.question.answer,reason:'support'});
    r.act('practice',{code:f.code});r.act('external');
    r=run(JSON.parse(JSON.stringify(r.state)));
    r.act('independent');assert.equal(r.question.role,'independent');
    r.act('answer',{value:r.question.answer});assert.equal(r.question.role,'transfer');
    r.act('answer',{value:r.question.answer});
    assert.equal(engine.observation(bank,r.state,f.code,at).status,'independent');
    assert.throws(()=>r.act('delayed',{code:f.code},at+engine.DAY),/not_due/);
    r.act('delayed',{code:f.code},at+2*engine.DAY);
    r.act('answer',{value:r.question.answer},at+2*engine.DAY);
    assert.equal(engine.observation(bank,r.state,f.code,at+2*engine.DAY).status,'delayed');
  }
});

test('all 62 topics still pause after twelve without a speed or mastery inference',()=>{
  const r=run();r.act('start',{grade:6});const counts=[];
  do{
    const start=r.state.answers.length;
    while(r.question)r.act('answer',{value:r.question.answer},at+counts.length*engine.DAY);
    counts.push(r.state.answers.length-start);
    if(r.state.queue.length)r.act('survey');
    else if(r.state.routing?.deferred?.length)r.act('survey',{includeLower:true});
  }while(r.question);
  assert.equal(counts.reduce((sum,n)=>sum+n,0),62);
  assert.ok(counts.every(n=>n>0&&n<=12));
  assert.ok(bank.families.every(f=>engine.observation(bank,r.state,f.code,at+9*engine.DAY).status!=='independent'));
});
