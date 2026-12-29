import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank} from './checkup/batches.mjs';
import * as engine from './checkup/engine.mjs';
import * as published from '../docs/checkup/engine.mjs';

const project=fileURLToPath(new URL('../',import.meta.url));
const baselineSource=execFileSync('git',['show','da67b11:prototype/checkup/engine.mjs'],{cwd:project});
const baseline=await import('data:text/javascript;base64,'+baselineSource.toString('base64'));
const load=(name,base='./checkup/')=>JSON.parse(fs.readFileSync(new URL(base+name,import.meta.url)));
const assemble=base=>withPublishedBank(load('bank.json',base),
  grade3BatchFiles.map(file=>load(file,base)),upperBatchFiles.map(file=>load(file,base)));
const bank=assemble('./checkup/');
const bankItems=new Map(bank.families.flatMap(f=>f.items.map(q=>[q.id,{q,f}])));
const accepted=new Map([
  ['CAPCAL1','me2-capacity-units'],['CAPCAL6','me2-capacity-units'],
  ['R1','r5-ratio-meaning'],['R6','r5-ratio-meaning'],
  ['G5B3BAND-1','r5-percent'],['G5B3BAND-6','r5-percent'],
  ['G5B3CONCLUDE-1','r5-ratio-meaning'],['G5B3CONCLUDE-7','r5-ratio-meaning'],
  ['G6RUNIT-1','me3-weight-gkg'],['G6RUNIT-7','me3-weight-gkg'],
  ['G3B3KILO-1','me3-weight-gkg'],['G3B3KILO-7','me3-weight-gkg'],
  ['G3B3METRIC-1','me2-length-cm-mm-m'],['G3B3METRIC-7','me2-length-cm-mm-m']
]);
const directOnly={
  'G3BAR-1':'d3-bar-read','G3BAR-6':'d3-bar-read',
  'G4LINE-1':'d4-line-read','G4LINE-6':'d4-line-read','G4B2TWO-1':'d4-line-read','G4B2TWO-6':'d4-line-read',
  'G4B4CHANGE-1':'m-corresponding-pairs','G4B4CHANGE-6':'m-corresponding-pairs',
  'G4PART-1':'r4-base-comparison','G4PART-6':'r4-base-comparison','G5FEQ-1':'f4-equivalent-frac'
};

test('34 reviewed IDs preserve the old 20 and both engine copies use identical data',()=>{
  let unchanged=0;
  for(const [id,{q}] of bankItems){
    const old=baseline.evidenceForItem(id);
    const now=engine.evidenceForItem(id);
    assert.deepEqual(now,published.evidenceForItem(id),id);
    if(accepted.has(id)){
      assert.equal(old,null,id);
      assert.equal(now.target,q.target,id);
      assert.deepEqual(now.paths,[[accepted.get(id)]],id);
      assert(now.basis.length>0,id);
    }else {
      if(old)unchanged++;
      assert.deepEqual(now,old,id);
    }
  }
  assert.equal(unchanged,20);
  assert.equal(engine.surveyProgress(bank,engine.create()).reviewedItems,34);
  assert.deepEqual(bank,assemble('../docs/checkup/'));
  assert.equal(bank.families.length,260);
  assert.equal(bankItems.size,1820);
  assert.equal(Object.keys(bank.recovery).length,3);
});

const now=Date.UTC(2026,11,27);
const scope=bank.families.map(f=>f.code);
function respond(id,args={},prior=engine.create()){
  const {f,q}=bankItems.get(id);
  const question={...prior,scope,step:'question',focus:f.code,active:id,activeEdition:q.edition};
  assert.equal(engine.current(bank,question),q,id);
  return engine.transition(bank,question,'answer',{revision:question.revision,value:q.answer,...args},now);
}
const result=(state,target)=>engine.surveyProgress(bank,state,now).concepts.find(c=>c.target===target);

test('alternative routes keep all 11 rejected items at direct-only',()=>{
  for(const [id,skill] of Object.entries(directOnly)){
    const s=respond(id);
    assert.equal(result(s,bankItems.get(id).q.target).state,'direct-correct',id);
    assert.equal(result(s,skill).state,'unconfirmed',id);
    assert.deepEqual(result(s,skill).evidence,[],id);
  }
});

test('superficially equivalent variants with a shortcut add no related evidence',()=>{
  const exclusions={
    CAPCAL3:'me2-capacity-units',R2:'r5-ratio-meaning','G5B3BAND-2':'r5-percent',
    'G5B3CONCLUDE-2':'r5-ratio-meaning','G5B3CONCLUDE-5':'r5-ratio-meaning','G5B3CONCLUDE-6':'r5-ratio-meaning',
    'G6RUNIT-3':'me3-weight-gkg','G6RUNIT-6':'me3-weight-gkg','G3B3KILO-2':'me3-weight-gkg',
    'G3B3KILO-6':'me3-weight-gkg','G3B3METRIC-2':'me2-length-cm-mm-m',
    'G3B3METRIC-5':'me2-length-cm-mm-m','G3B3METRIC-6':'me2-length-cm-mm-m'
  };
  for(const [id,skill] of Object.entries(exclusions)){
    assert.equal(engine.evidenceForItem(id),null,id);
    assert.equal(result(respond(id),skill).state,'unconfirmed',id);
  }
});

test('evidence is tentative and distinguishable from direct success, support, and access holds',()=>{
  const id='G3B3KILO-1', target='me3-weight-gkg';
  const first=respond(id);
  assert.equal(result(first,target).state,'check-again');
  assert.equal(result(first,target).directCorrect,0);
  assert.equal(result(first,target).evidence[0].item,id);
  const twice=respond('G3B3KILO-7',{},first);
  const indirect=result(twice,target);
  assert.equal(indirect.state,'indirect-consistent');
  assert.equal(indirect.directCorrect,0);
  assert.equal(new Set(indirect.evidence.map(e=>e.context)).size,2);
  assert(indirect.evidence.every(e=>e.basis));
  for(const args of [{reason:'reading'},{reason:'input'},{reason:'support'},{value:'0'}]){
    assert.deepEqual(result(respond(id,args),target).evidence,[]);
  }
  const refuted=respond('G3B3KILO-4',{value:'0'},twice);
  assert.equal(result(refuted,target).state,'unconfirmed');
});

const probeTable=process.env.CHECKUP_EVIDENCE_PROBES;
test('26 probe decisions cite actual distinct bank items and explicitly flag observation',{skip:!probeTable},()=>{
  const text=fs.readFileSync(probeTable,'utf8');
  const rows=text.trim().split(/\r?\n/).slice(1).map(line=>line.split('\t'));
  assert.equal(rows.length,26);
  assert.equal(rows.filter(([kind])=>kind==='要確認').length,14);
  assert.equal(rows.filter(([kind])=>kind==='経路確認').length,12);
  assert.equal(rows.filter(([,priority])=>priority==='P0').length,1);
  assert.equal(new Set(rows.map(row=>row.join('|'))).size,26);
  for(const [,,kind,anchor,probes,decision] of rows){
    assert(bankItems.has(anchor),anchor);
    for(const probe of probes.split(' ')){
      assert(bankItems.has(probe),probe);
      assert.notEqual(probe,anchor);
    }
    assert(kind.length&&decision.length,anchor);
  }
});

test('positive candidates agree with independently derived answers and nontrivial unit conditions',()=>{
  for(const [id,n] of [['CAPCAL1',1*10+2+3],['CAPCAL6',3*10+4-8]]){
    assert.equal(bankItems.get(id).q.legacy.answer,String(n));
  }
  const numeric=new Map([
    ['CAPCAL1',[2*10+4+3,1]],['CAPCAL6',[3*10+4-6,1]],
    ['R1',[20*100,80]],['R6',[60*100,150]],
    ['G5B3BAND-1',[9*100,30]],['G5B3BAND-6',[32*100,80]],
    ['G6RUNIT-1',[5200,2*1000]],['G6RUNIT-7',[2*1000,3200]],
    ['G3B3KILO-1',[2*1000,4]],['G3B3KILO-7',[7*1000,5]],
    ['G3B3METRIC-1',[8*10,1]],['G3B3METRIC-7',[5*100,1]]
  ]);
  for(const [id,[a,b]] of numeric){
    assert(engine.equalValue(bankItems.get(id).q.answer,a+'/'+b),id);
  }
  for(const [id,a,b,c,d] of [['G5B3CONCLUDE-1',8,10,8,20],['G5B3CONCLUDE-7',14,20,18,30]]){
    const q=bankItems.get(id).q;
    assert.deepEqual(q.pollTask.groups,[[a,b],[c,d]]);
    const comparison=Math.sign(a*d-c*b);
    assert.notEqual(comparison,Math.sign(a-c));
    const selected=q.prompt.split('\n').find(line=>line.startsWith(q.answer+'：'));
    assert(selected.endsWith(comparison>0?'A班の割合が高い':'同じ割合'));
  }
  assert.equal(numeric.size+2,accepted.size);
});

function trace(implementation,grade,mode){
  let s=implementation.create();
  const advance=(type,args={})=>{
    s=implementation.transition(bank,s,type,{revision:s.revision,...args},now);
  };
  advance('start',{grade});
  const ids=[];
  let item;
  while((item=implementation.current(bank,s))){
    ids.push(item.id);
    if(ids.length>12)assert.fail('round exceeded budget');
    const wrongValue=item.choices?.find(choice=>!implementation.equalValue(choice,item.answer))??(item.answer==='0'?'99':'0');
    const reaction=mode==='mixed'&&ids.length%4===2?{reason:'skip'}:
      mode==='mixed'&&ids.length%4===3?{value:wrongValue}:{value:item.answer};
    advance('answer',reaction);
  }
  return {ids,state:s};
}

test('all-correct and mixed routes with ordinary skips preserve item order and stored state',()=>{
  for(let grade=1;grade<=6;grade++){
    for(const mode of ['correct','mixed']){
      const expected=trace(baseline,grade,mode);
      // da67b11 predates edition-specific draft recovery. Only enrich
      // expected observations whose exact bank item declares an edition.
      for(const row of expected.state.answers){
        const q=bankItems.get(row.item).q;
        if(q.edition)row.edition=q.edition;
      }
      // The last presented edition stays on the state after the round ends.
      const last=expected.state.answers.at(-1);
      if(last?.edition)expected.state.activeEdition=last.edition;
      assert.deepEqual(trace(engine,grade,mode),expected,grade+' '+mode);
    }
  }
});
