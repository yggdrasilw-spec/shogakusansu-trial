import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import {coverage} from './checkup-coverage.mjs';
import {grade3BatchFiles,withCheckupBatches,withLowerPriority,registeredGrade3Step} from './checkup/batches.mjs';
import {lowerPriority} from './checkup/lower-priority.mjs';
import * as engine from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const batches=grade3BatchFiles.map(file=>read(new URL('./checkup/'+file,import.meta.url)));
const base=withCheckupBatches(original,batches);
const bank=withLowerPriority(original,batches);
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks',{URL});
const now=1800000000000;
const answers={ATTRIBUTE:[3,1,2,3,1,2,3],GROUPALL:[7,5,4,8,6,9,11],ORDERNUM:[17,18,9,19,28,35,49],
 TWOFORM:[83,60,27,49,52,7,81],TENSOP:[52,44,70,38,53,36,65],ADDTRIO:[9,7,10,8,11,13,14],
 BOXFACES:[6,3,12,6,3,4,18],RIGHTFORM:[3,2,3,2,3,1,2],CAPUNIT:[20,3000,0,40,1000,6,5],
 UNITFIT:[1,2,3,2,1,3,2],ADDEST:[70,50,40,60,70,60,90],RANGESEL:[2,2,2,2,3,1,4]};

function run(state=engine.create(),source=bank){
 return {
   act(action,args={},at=now){state=engine.transition(source,state,action,{...args,revision:state.revision},at);},
   get state(){return state;},get item(){return engine.current(source,state);},
 };
}

test('the twelve highest remaining grade-one and grade-two targets keep all preceding families and practice routes',()=>{
 assert.deepEqual(bank.families.slice(0,92),base.families);
 assert.equal(bank.families.length,104);
 const ids=bank.families.flatMap(f=>f.items.map(q=>q.id));
 assert.equal(ids.length,728);
 assert.equal(new Set(ids).size,728);
 const priority=coverage(base,db,pack).filter(r=>[1,2].includes(r.grade)&&r.priority_within_grade<=6);
 assert.deepEqual(lowerPriority.map(f=>f.target).sort(),priority.map(r=>r.id).sort());
 const rows=coverage(bank,db,pack,{all:true});
 assert.equal(rows.length,260);
 assert.equal(rows.filter(r=>r.grade===3&&r.evidence==='family-target').length,46);
 assert.equal(rows.filter(r=>[1,2].includes(r.grade)&&r.evidence!=='family-target').length,14);
 assert.equal(rows.filter(r=>r.evidence==='family-target').length,104);
 for(const f of lowerPriority){
  assert.equal(pack.topics[f.topic]?.owner,f.target);
  assert.equal(pack.topics[f.topic]?.grade,f.grade);
  const step=registeredGrade3Step(f,registry);
  if(f.stage)assert.equal(step?.[0],f.stage);
  if(step)assert.equal(new URL(registry.appUrl(step[0],f.topic)).searchParams.get('topic'),f.topic);
  assert.equal(registeredGrade3Step(f,{steps:[['unconfirmed',null,f.topic]]}),undefined);
 }
});

test('84 manually reread answers agree with the exact scorer and every family has seven roles',()=>{
 for(const f of lowerPriority){
  assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
  assert.equal(new Set(f.items.map(q=>q.prompt)).size,7);
  assert.equal(new Set(f.items.map(q=>q.context)).size,7);
  assert.deepEqual(f.items.map(q=>Number(q.answer)),answers[f.code],f.code);
  for(const q of f.items){
   const [a,b]=engine.oracle(q);
   assert.ok(b>0n&&engine.equalValue(a+'/'+b,q.answer),q.id);
   if(q.choices){
    assert.equal(q.choices.filter(v=>engine.equalValue(v,q.answer)).length,1,q.id);
    assert.ok(Object.values(q.predictions).every(v=>q.choices.includes(v)),q.id);
   }
   if(q.oracle==='collection'){
    const picture=q.prompt.split('\n').at(-1);
    assert.deepEqual([(picture.match(/●/g)||[]).length,(picture.match(/▲/g)||[]).length],q.args,q.id);
   }
   if(q.oracle==='rangeCount'){
    const figures=[...q.prompt.matchAll(/\d+/g)].map(m=>Number(m[0]));
    assert.deepEqual(figures,q.args,q.id);
   }
  }
 }
});

test('a single guess or correct answer proves no mastery and a wrong answer opens a useful contrast independent of speed',()=>{
 for(const f of lowerPriority){
  const anchor=f.items[0];
  const guessed=run();guessed.act('start',{code:f.code});guessed.act('answer',{value:anchor.answer,reason:'guess'});
  assert.equal(engine.observation(bank,guessed.state,f.code,now).status,'unseen');
  const one=run();one.act('start',{code:f.code});one.act('answer',{value:anchor.answer});
  assert.equal(engine.observation(bank,one.state,f.code,now).status,'more');
  for(const [rule,value] of Object.entries(anchor.predictions)){
   assert.ok(!engine.equalValue(value,anchor.answer),anchor.id);
   const first=run(),later=run();
   first.act('start',{code:f.code});later.act('start',{code:f.code});
   first.act('answer',{value},now+1);later.act('answer',{value},now+3600000);
   assert.equal(first.item.id,later.item.id);
   assert.ok(!engine.equalValue(first.item.answer,first.item.predictions[rule]),first.item.id);
   first.act('answer',{value:first.item.answer});
   first.act('answer',{value:first.item.answer});
   assert.equal(engine.observation(bank,first.state,f.code,now).status,'more');
  }
 }
});

test('practice resumes into two fresh checks and delay stays distinct from supported evidence',()=>{
 for(const f of lowerPriority){
  let r=run();r.act('start',{code:f.code});r.act('answer',{value:r.item.answer,reason:'support'});
  assert.equal(engine.observation(bank,r.state,f.code,now).status,'supported');
  r.act('practice',{code:f.code});r.act('external');r.act('pause');
  r=run(JSON.parse(JSON.stringify(r.state)));r.act('resume');r.act('independent');
  assert.equal(r.item.id,f.items[4].id);r.act('answer',{value:r.item.answer});
  assert.equal(r.item.id,f.items[5].id);r.act('answer',{value:r.item.answer});
  assert.equal(engine.observation(bank,r.state,f.code,now).status,'independent');
  assert.throws(()=>r.act('delayed',{code:f.code},now+engine.DAY),/not_due/);
  r.act('delayed',{code:f.code},now+2*engine.DAY);r.act('answer',{value:r.item.answer},now+2*engine.DAY);
  assert.equal(engine.observation(bank,r.state,f.code,now+2*engine.DAY).status,'delayed');
 }
});

test('old saved answers survive the new bank and the full sweep keeps the twelve-item cap',()=>{
 const old=run(engine.create(),base);old.act('start',{code:'G3B2SCALE'});old.act('pause');
 const resumed=run(JSON.parse(JSON.stringify(old.state)));resumed.act('resume');
 assert.equal(resumed.item.id,'G3B2SCALE-1');
 assert.deepEqual(resumed.state.answers,old.state.answers);
 const r=run();r.act('start',{grade:6});const lengths=[];
 do{
  const before=r.state.answers.length;
  while(r.item)r.act('answer',{value:r.item.answer});
  lengths.push(r.state.answers.length-before);
  if(r.state.queue.length)r.act('survey');
    else if(r.state.routing?.deferred?.length)r.act('survey',{includeLower:true});
 }while(r.item);
 assert.equal(lengths.reduce((sum,n)=>sum+n,0),104);
  assert.ok(lengths.every(n=>n>0&&n<=12));
});
