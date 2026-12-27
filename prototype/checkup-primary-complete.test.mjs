import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import {coverage} from './checkup-coverage.mjs';
import {grade3BatchFiles,withLowerPriority,withPrimaryComplete,registeredGrade3Step} from './checkup/batches.mjs';
import {primaryComplete} from './checkup/primary-complete.mjs';
import * as engine from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const batches=grade3BatchFiles.map(file=>read(new URL('./checkup/'+file,import.meta.url)));
const base=withLowerPriority(original,batches);
const bank=withPrimaryComplete(original,batches);
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks',{URL});
const now=1800000000000;
// Re-read from the questions, including the ordered answer choices.
const answers={
 PICTEQ:[2,3,1,2,1,3,2],EQSCENE:[1,3,2,3,2,1,3],GROUPSTRAT:[14,13,13,20,23,33,19],
 COUNT100:[317,234,407,652,5,726,945],TRADE10:[3,5,6,7,40,8,9],ADDASSOC:[2,3,1,2,3,16,1],
 ADDSWAP:[2,3,1,2,3,18,1],ADDUNDO:[2,3,1,2,3,15,1],MULSWAP:[2,3,1,2,1,36,3],
 TENPRODUCT:[80,60,120,50,200,180,140],PRODUCTVIEW:[12,12,10,28,35,6,48],MULREAD:[2,3,1,2,3,1,2],
 BOXPAREN:[5,6,5,8,6,11,9],WORDOP:[2,3,1,3,2,1,3],
};
function run(state=engine.create(),source=bank){
 return {
   act(action,args={},at=now){state=engine.transition(source,state,action,{...args,revision:state.revision},at);},
   get state(){return state;},get item(){return engine.current(source,state);},
 };
}

test('all grade-one to grade-three targets are covered with unique IDs and verified practice routing',()=>{
 assert.deepEqual(bank.families.slice(0,104),base.families);
 const ids=bank.families.flatMap(f=>f.items.map(q=>q.id));
 assert.equal(bank.families.length,118);
 assert.equal(ids.length,826);
 assert.equal(new Set(ids).size,826);
 const gaps=coverage(base,db,pack).filter(r=>[1,2].includes(r.grade));
 assert.deepEqual(primaryComplete.map(f=>f.target).sort(),gaps.map(r=>r.id).sort());
 const rows=coverage(bank,db,pack,{all:true});
 assert.equal(rows.length,260);
 assert.equal(rows.filter(r=>r.evidence==='family-target').length,118);
 assert.equal(rows.filter(r=>r.grade===3&&r.evidence==='family-target').length,46);
 assert.ok(rows.filter(r=>[1,2,3].includes(r.grade)).every(r=>r.evidence==='family-target'));
 assert.equal(primaryComplete.filter(f=>registeredGrade3Step(f,registry)).length,10);
 for(const f of primaryComplete){
  assert.equal(pack.topics[f.topic]?.owner,f.target);
  assert.equal(pack.topics[f.topic]?.grade,f.grade);
  if(f.related!==f.target)assert.ok(db.edges.some(e=>e.source===f.related&&e.target===f.target),f.code);
  const step=registeredGrade3Step(f,registry);
  if(f.stage)assert.equal(step?.[0],f.stage);
  if(step)assert.equal(new URL(registry.appUrl(step[0],f.topic)).searchParams.get('topic'),f.topic);
  assert.equal(registeredGrade3Step(f,{steps:[['unconfirmed',null,f.topic]]}),undefined);
 }
});

test('98 independently reviewed answers preserve the seven roles, displayed choices and pictures',()=>{
 for(const f of primaryComplete){
  assert.deepEqual(f.items.map(q=>q.role),['anchor','probe','probe','replicate','independent','transfer','delayed']);
  assert.equal(new Set(f.items.map(q=>q.context)).size,7);
  assert.equal(new Set(f.items.map(q=>q.prompt)).size,7);
  assert.notEqual(f.items[4].answer,f.items[5].answer,f.code);
  assert.deepEqual(f.items.map(q=>Number(q.answer)),answers[f.code],f.code);
  for(const q of f.items){
   const [a,b]=engine.oracle(q);
   assert.ok(b>0n&&engine.equalValue(a+'/'+b,q.answer),q.id);
   if(q.choices){
    const choices=q.prompt.split('\n').slice(-3).map(line=>line.split('：')[1]);
    assert.equal(new Set(choices).size,3,q.id);
    assert.ok(choices.every(Boolean),q.id);
    assert.ok(Object.values(q.predictions).every(v=>q.choices.includes(v)),q.id);
    if(f.code==='PICTEQ'){
     const expected=(q.prompt.match(/●/g)||[]).length+' ＋ '+(q.prompt.match(/▲/g)||[]).length;
     assert.equal(choices[Number(q.answer)-1],expected,q.id);
    }
   }
  }
 }
});

test('the hypotheses choose useful contrasts and a guess or lone correct answer does not establish mastery',()=>{
 for(const f of primaryComplete){
  const anchor=f.items[0];
  const guessed=run();guessed.act('start',{code:f.code});guessed.act('answer',{value:anchor.answer,reason:'guess'});
  assert.equal(engine.observation(bank,guessed.state,f.code,now).status,'unseen');
  const one=run();one.act('start',{code:f.code});one.act('answer',{value:anchor.answer});
  assert.equal(engine.observation(bank,one.state,f.code,now).status,'more');
  for(const [rule,value] of Object.entries(anchor.predictions)){
   assert.ok(!engine.equalValue(value,anchor.answer),anchor.id);
   const fast=run(),slow=run();
   fast.act('start',{code:f.code});slow.act('start',{code:f.code});
   fast.act('answer',{value},now+1);slow.act('answer',{value},now+3600000);
   assert.equal(fast.item.id,slow.item.id);
   assert.ok(!engine.equalValue(fast.item.answer,fast.item.predictions[rule]),fast.item.id);
   assert.ok(!Object.hasOwn(fast.state.answers[0],'cause'));
  }
 }
});

test('practice resumes into fresh independent questions and delayed confirmation',()=>{
 for(const f of primaryComplete){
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

test('a pre-update pause survives and the expanded survey stops at twelve per run',()=>{
 const prior=run(engine.create(),base);prior.act('start',{code:'GROUPALL'});
 prior.act('answer',{value:prior.item.answer,reason:'guess'});prior.act('practice',{code:'GROUPALL'});prior.act('pause');
 const resumed=run(JSON.parse(JSON.stringify(prior.state)));resumed.act('resume');
 assert.deepEqual(resumed.state.answers,prior.state.answers);
 assert.equal(resumed.state.step,'practice');
 const r=run();r.act('start',{grade:6});const lengths=[];
 do{
  const before=r.state.answers.length;
  while(r.item)r.act('answer',{value:r.item.answer});
  lengths.push(r.state.answers.length-before);
  if(r.state.queue.length)r.act('survey');
    else if(r.state.routing?.deferred?.length)r.act('survey',{includeLower:true});
 }while(r.item);
 assert.equal(lengths.reduce((sum,n)=>sum+n,0),118);
  assert.ok(lengths.every(n=>n>0&&n<=12));
});
