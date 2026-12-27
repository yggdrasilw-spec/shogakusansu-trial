import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';

import {grade3BatchFiles,upperBatchFiles,withPrimaryComplete,withReleaseBank,registeredGrade3Step,resolvedPracticeStep} from './checkup/batches.mjs';
import {coverage} from './checkup-coverage.mjs';
import * as engine from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const readBank=file=>read(new URL('./checkup/'+file,import.meta.url));
const original=readBank('bank.json');
const grade3=grade3BatchFiles.map(readBank);
const upper=upperBatchFiles.map(readBank);
const baseline=withPrimaryComplete(original,grade3);
const prior=withReleaseBank(original,grade3,upper.slice(0,2));
const release=withReleaseBank(original,grade3,upper);
const additions=release.families.slice(baseline.families.length);
const publication=process.env.CHECKUP_PUBLICATION_ROOT||'docs';
const pack=read(path.join(publication,'browser-pack.json'));
const registry=vm.runInNewContext(fs.readFileSync(path.join(publication,'sansu-db-links.js'),'utf8')+'\nSansuDbLinks',{URL});
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const roles=['anchor','probe','probe','replicate','independent','transfer','delayed'];

test('all upper-grade batches extend the existing bank without ID collisions or coverage changes below grade 4',()=>{
  const omitRoute=({stage,stagePolicy,...family})=>family;
  assert.deepEqual(release.families.slice(0,118).map(omitRoute),baseline.families.map(omitRoute));
  assert.deepEqual(release.families.slice(0,145),prior.families);
  assert.deepEqual(upper.map(batch=>batch.length),[12,15,15,12,12,14,14,10,8,13,13]);
  assert.equal(release.families.length,256);
  assert.equal(release.families.flatMap(f=>f.items).length,1792);
  assert.throws(()=>withReleaseBank(original,grade3,[...upper,upper[0]]));
  const rows=coverage(release,db,pack,{all:true});
  assert.equal(rows.length,260);
  assert.equal(rows.filter(row=>row.evidence==='family-target').length,256);
  const byGrade=grade=>rows.filter(row=>row.grade===grade&&row.evidence==='family-target').length;
  assert.deepEqual([1,2,3,4,5,6].map(byGrade),[30,37,46,52,56,35]);
  assert.ok(rows.filter(row=>row.grade!==null).every(row=>row.evidence==='family-target'));
  assert.deepEqual(rows.filter(row=>row.evidence!=='family-target').map(row=>row.id).sort(),
    ['n1-number-as-sumdiff','o1-add-meaning','o1-addsub-expression','o1-sub-meaning']);
});

test('all authored upper-grade items score exactly with the existing scorer and use valid trial topics and verified routes',()=>{
  for(const f of additions){
    assert.equal(pack.topics[f.topic]?.owner,f.target,f.code);
    assert.equal(pack.topics[f.topic]?.grade,f.grade,f.code);
    assert.equal(f.stagePolicy,'verified');
    assert.deepEqual(f.items.map(q=>q.role),roles);
    assert.equal(new Set(f.items.map(q=>q.prompt)).size,7);
    const stage=registeredGrade3Step(f,registry);
    if(stage)assert.equal(new URL(registry.appUrl(stage[0],f.topic)).searchParams.get('topic'),f.topic);
    assert.equal(registeredGrade3Step(f,{steps:[['unconfirmed',null,f.topic]]}),undefined);
    for(const q of f.items){
      const [n,d]=engine.oracle(q);
      assert.ok(engine.equalValue(n+'/'+d,q.answer),q.id);
      if(q.choices)assert.equal(q.choices.filter(value=>engine.equalValue(value,q.answer)).length,1,q.id);
    }
  }
  console.log('Upper-grade direct stages:', additions.filter(f=>registeredGrade3Step(f,registry)).length);
});

test('Published route metadata keeps existing items and retains the canonical fallback on missing routes',()=>{
  for(const code of ['P','D','G4EQUIV','G4FRACFORM','G4B2DECOPS']){
    const f=release.families.find(f=>f.code===code);
    const authored=[...baseline.families,...upper.flat()].find(f=>f.code===code);
    assert.deepEqual(f.items,authored.items);
    assert.ok(f.stage);
    assert.equal(f.stagePolicy,'verified');
    assert.equal(registeredGrade3Step(f,{steps:[[f.stage,'Same stage, different topic','other']]}),undefined);
  }
  const directStages = {
    G4B2TREND:'change-patterns/2', G4B2REASON:'concept-bridges/3', G4B4GRAPH:'line-graph/13',
    G4B4EXPLAIN:'concept-bridges/1', G4B4MODEL:'calculation-rules/6', G4B4REFLECT:'concept-bridges/3',
    G4B4FORM:'area-measure/3', G4B4GENERAL:'concept-bridges/1', G4B4SYM:'concept-bridges/2',
    G5B2EXPR:'simple-proportion/8', G5B2MEASURE:'unit-speed/10',
    G5B3FRACORDER:'fraction-add-subtract/8', G5B4EXPRREAD:'simple-proportion/9',
    G6FRULE:'fraction-distributive/1',
  };
  for (const [code,stage] of Object.entries(directStages)) {
    const family=release.families.find(f=>f.code===code);
    const original=upper.flat().find(f=>f.code===code);
    assert.deepEqual(family.items,original.items,code);
    assert.equal(family.topic,original.topic,code);
    assert.ok(pack.topics[family.topic],code);
    assert.equal(family.stagePolicy,'verified',code);
    assert.equal(registeredGrade3Step(family,registry)?.[0],stage,code);
    const withoutBinding={steps:registry.steps.filter(([id])=>id!==stage)};
    assert.equal(registeredGrade3Step(family,withoutBinding),undefined,code);
  }
});

test('practice opens the measured topic and falls back rather than borrowing another topic',()=>{
  const synced={
    EQSCENE:'equation-scene/1',
    EQSETS:'g2-factor-pairs/1',
    ITERATE:'g2-equal-jumps/1',
    ADDEST:'g2-add-estimate/1',
    RANGESEL:'g2-number-range/1',
    GROUPSTRAT:'g2-group-count/1',
    COUNT100:'g2-hundreds-rest/1',
    G3B3UNDO:'grade-three-operations/1',
    G3B3EXPR:'grade-three-operations/2',
    G3B3METRIC:'grade-three-operations/3',
    G3B3EST:'grade-three-operations/4',
    REPEAT:'measure-tiles/1', AREAG:'cover-colour/1', UNITPACK:'make-units/1',
    POSROW:'ordinal/1', SHAREEQ:'division/1', G3B3CHECK:'division-remainder/4', G3B3KILO:'weight/6',
    A:'area-measure/3', B:'strategy/6', R:'percentage-ratio/3',
    G3FSUM:'fraction-add-sub/1', G3B2SORO:'soroban-g3/1',
    G3B2BOX:'unknown-equation/2', G3B2REM:'division-remainder/5',
    G3B3TAPE:'unknown-equation/4',
  };
  for(const [code,stage] of Object.entries(synced)){
    const family=release.families.find(f=>f.code===code);
    const selected=resolvedPracticeStep(family,registry);
    assert.equal(selected?.[0],stage,code);
    assert.ok(selected.slice(2).includes(family.topic),code);
    assert.equal(resolvedPracticeStep(family,{steps:[[stage,'other skill','unrelated']]}),undefined,code);
  }
  const addedCodes=['EQSCENE','EQSETS','ITERATE','ADDEST','RANGESEL','GROUPSTRAT','COUNT100','G3B3UNDO','G3B3EXPR','G3B3METRIC','G3B3EST'];
  for (const code of addedCodes) {
    const family=release.families.find(f=>f.code===code);
    const withoutStage={steps:registry.steps.filter(([id])=>id!==family.stage)};
    assert.equal(resolvedPracticeStep(family,withoutStage),undefined,code);
  }
});

test('adding the batches preserves a saved pre-release question and the 12-item limit',()=>{
  const start=(bank,state,action,args={})=>engine.transition(bank,state,action,{revision:state.revision,...args},1800000000000);
  let active=start(prior,engine.create(),'start',{code:'G6RUNIT'});
  const pending=engine.current(prior,active);
  active=start(prior,active,'pause');
  active=start(release,JSON.parse(JSON.stringify(active)),'resume');
  assert.deepEqual(engine.current(release,active),pending);
  let survey=start(release,engine.create(),'start',{grade:6});
  for(let i=0;i<12;i++)survey=start(release,survey,'answer',{reason:'skip'});
  assert.equal(survey.scanCount,12);
  assert.equal(survey.step,'summary');
  assert.ok(survey.queue.length>0);
});
