import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank} from './checkup/batches.mjs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const previousEngine=execFileSync('git',['show','bdba3cf:docs/checkup/engine.mjs'],{cwd:fileURLToPath(new URL('../',import.meta.url))});
const old=await import('data:text/javascript;base64,'+previousEngine.toString('base64'));
import * as next from './checkup/engine.mjs';

const load=file=>JSON.parse(fs.readFileSync(new URL('./checkup/'+file,import.meta.url)));
const bank=withPublishedBank(load('bank.json'),grade3BatchFiles.map(load),upperBatchFiles.map(load));
const baselineLoad=file=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+file,import.meta.url)));
const publicBank=withPublishedBank(baselineLoad('bank.json'),grade3BatchFiles.map(baselineLoad),upperBatchFiles.map(baselineLoad));
const time=Date.UTC(2026,11,27);
const family=(code,b=bank)=>b.families.find(f=>f.code===code);
const wrong=q=>q.choices?.find(v=>!next.equalValue(v,q.answer))||
  Object.values(q.predictions||{}).find(v=>!next.equalValue(v,q.answer))||
  (next.equalValue(q.answer,'0')?'1':'0');
function replay(engine=next,b=bank,initial=engine.create()){
  let state=initial;
  return {
    get state(){return state;},get q(){return engine.current(b,state);},
    act(action,args={},at=time){state=engine.transition(b,state,action,{revision:state.revision,...args},at);},
    own(){this.act('answer',{value:this.q.answer});},
    progress(){return engine.surveyProgress(b,state,time);}
  };
}
const datum=(run,target)=>run.progress().concepts.find(c=>c.target===target);
function correctTrace(engine,b,grade){
  const run=replay(engine,b);
  run.act('start',{grade});
  const trace=[];
  while(run.q){
    trace.push({id:run.q.id,grade:family(run.state.focus,b).grade});
    run.own();
  }
  return {run,trace};
}

test('the public entrance reproduces the grade 6 to unrelated grade 1 drop; new surveys are bounded and ordered',()=>{
  assert.deepEqual(bank,publicBank);
  assert.equal(bank.families.length,260);
  assert.equal(bank.families.flatMap(f=>f.items).length,1820);
  assert.equal(Object.keys(bank.recovery).length,3);
  const publicResult=correctTrace(old,publicBank,6);
  assert.deepEqual(publicResult.trace.slice(0,9).map(q=>q.id),['T1','B1','L1','A1','F1','R1','P1','D1','NCOUNT1']);
  for(let cap=1;cap<=6;cap++){
    const {run,trace}=correctTrace(next,bank,cap);
    const grades=trace.map(q=>q.grade);
    assert.equal(grades[0],1);
    assert.ok(grades.every((grade,i)=>grade<=cap&&(i===0||grade>=grades[i-1])));
    assert.equal(trace.length,12);
    assert.equal(run.progress().direct,12);
    assert.equal(run.progress().answeredThisRound,12);
    assert.ok(run.progress().withoutDirect>0);
    assert.ok(run.progress().concepts.every(c=>c.state!=='independent'));
    if(cap===6){
      assert.equal(grades.at(-1),6);
      const domains=new Set(run.progress().concepts.filter(c=>c.directCorrect).map(c=>c.domain));
      assert.ok(domains.size>=4);
      run.act('survey');
      assert.equal(family(run.state.focus).grade,6);
    }
  }
});

test('right, ordinary error, reading, input and guess choose different routes without changing answer status',()=>{
  const runs=new Map(['correct','wrong','reading','input','guess'].map(kind=>{
    const run=replay();run.act('start',{grade:6});
    const anchor=run.q;
    run.act('answer',kind==='correct'?{value:anchor.answer}:kind==='wrong'?{value:wrong(anchor)}:
      {reason:kind,...(kind==='guess'?{value:anchor.answer}:{})});
    return [kind,run];
  }));
  assert.equal(runs.get('correct').q.role,'anchor');
  assert.equal(runs.get('wrong').q.role,'probe');
  assert.equal(runs.get('wrong').progress().nextReason.kind,'contrast');
  assert.equal(runs.get('wrong').progress().suggestedPractice,null);
  for(const kind of ['reading','input']){
    const run=runs.get(kind);
    assert.equal(run.progress().nextReason.kind,'access-deferred');
    assert.equal(run.progress().nextReason.heldReason,kind);
    assert.equal(run.progress().direct,0);
    run.own();
    assert.equal(run.q.role,'anchor');
  }
  assert.equal(runs.get('guess').progress().direct,0);
  assert.equal(runs.get('guess').q.role,'anchor');
  assert.equal(runs.get('guess').state.answers[0].result,'held');
});

test('demonstrated difficulty can visit one registered prerequisite, then returns to the forward route',()=>{
  const required=family('G4RANGE');
  const table=bank.families.find(f=>f.grade===1&&f.target.startsWith('d1-'));
  const mini={...bank,families:[family('T'),table,family('G4B2ROUND'),required]};
  const run=replay(next,mini);run.act('start',{grade:4});
  run.own();run.own();
  assert.equal(run.state.focus,'G4B2ROUND');
  for(let i=0;i<3;i++)run.act('answer',{value:wrong(run.q)});
  assert.equal(run.state.focus,required.code);
  assert.equal(run.progress().nextReason.kind,'prerequisite');
  assert.equal(run.progress().nextReason.from,'G4B2ROUND');
  assert.equal(run.progress().suggestedPractice.code,'G4B2ROUND');
  assert.equal(datum(run,required.target).directCorrect,0);
  run.act('answer',{value:wrong(run.q)});
  assert.ok(!run.q||family(run.state.focus,mini).grade>=4);
  assert.equal(run.state.routing.detours,1);
});

test('Q rows are item specific and tentative; two contexts strengthen common evidence; a later counterexample weakens it',()=>{
  const db=JSON.parse(fs.readFileSync(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'),'utf8'));
  const active=new Set(db.nodes.filter(n=>n.active&&n.kind==='concept').map(n=>n.id));
  let reviewed=0;
  for(const f of bank.families)for(const q of f.items){
    const e=next.evidenceForItem(q.id);
    if(!e)continue;
    reviewed++;
    assert.equal(e.target,q.target,q.id);
    assert.ok(e.paths.flat().every(id=>active.has(id)),q.id);
  }
  assert.equal(reviewed,34);
  const run=replay();run.act('start',{grade:6});run.act('finish');run.act('practice',{code:'F'});
  run.act('independent',{code:'F'});
  run.own();
  assert.equal(datum(run,'f4-equivalent-frac').state,'check-again');
  assert.equal(datum(run,'f4-equivalent-frac').directCorrect,0);
  run.own();
  assert.equal(datum(run,'f4-equivalent-frac').state,'indirect-consistent');
  assert.equal(datum(run,'f5-common-denom').state,'check-again');
  run.act('delayed',{code:'F'},time+2*next.DAY);
  run.act('answer',{value:wrong(run.q)},time+2*next.DAY);
  assert.equal(datum(run,'f4-equivalent-frac').state,'unconfirmed');
  assert.equal(datum(run,'f5-frac-addsub-diffden').state,'mixed');
  const noEvidence=replay();
  noEvidence.act('start',{grade:3});noEvidence.act('finish');
  noEvidence.act('practice',{code:'B'});noEvidence.act('independent',{code:'B'});
  noEvidence.own();
  assert.equal(datum(noEvidence,'o1-addsub-2digit-simple').state,'unconfirmed');
});

test('early finish and restores preserve the active item and all recorded events, including legacy saves',()=>{
  const prev=replay(old,publicBank);prev.act('start',{grade:6});
  for(let i=0;i<8;i++)prev.own();
  assert.equal(prev.q.id,'NCOUNT1');
  prev.act('pause');
  const legacy=replay(next,bank,JSON.parse(JSON.stringify(prev.state)));
  legacy.act('resume');
  assert.equal(legacy.q.id,'NCOUNT1');
  legacy.act('answer',{reason:'skip'});
  assert.ok(family(legacy.state.focus).grade>=6);
  assert.deepEqual(legacy.state.answers.slice(0,8),prev.state.answers);
  const one=replay();one.act('start',{grade:4});one.own();
  const deferred=one.q.id;
  one.act('pause');
  const reopened=replay(next,bank,JSON.parse(JSON.stringify(one.state)));
  reopened.act('resume');assert.equal(reopened.q.id,deferred);
  assert.deepEqual(reopened.progress().nextReason,one.state.routing.why);
  reopened.act('finish');
  assert.equal(reopened.state.answers.length,1);
  assert.equal(reopened.progress().direct,1);
  assert.equal(reopened.progress().nextReason,null);
  assert.ok(reopened.progress().withoutDirect>1);
});

test('elapsed time does not select a skill; single-topic and cross-grade starts keep their prior contract',()=>{
  const trace=[10,3_600_000].map(delta=>{
    const run=replay();run.act('start',{grade:6});run.act('answer',{value:wrong(run.q)},time+delta);
    const {at,...answer}=run.state.answers.at(-1);
    return [answer,run.q.id,run.progress().nextReason];
  });
  assert.deepEqual(trace[0],trace[1]);
  for(const args of [{code:'F'},{crossGrade:true}]){
    const a=replay(old,publicBank),b=replay();
    a.act('start',args);b.act('start',args);
    assert.equal(a.q.id,b.q.id);
  }
});



test('a measured 3–11 cm span can defer the ruler item without implying column subtraction',()=>{
  const ruler=family('L'),subtract=family('B');
  const sample={...ruler,items:[{...ruler.items[0],id:'example-ruler-3-to-11',prompt:'ものさしの3 cmから11 cmまでの長さは何cm？',
    oracle:'gap',args:[3,11],answer:'8'},...ruler.items.slice(1)]};
  const data={...bank,families:[sample,subtract]};
  const run=replay(next,data);
  run.act('start',{grade:3});
  assert.equal(run.state.focus,subtract.code);
  run.act('answer',{reason:'skip'});
  assert.equal(run.q.id, sample.items[0].id);
  run.act('answer',{value:'8'});
  assert.equal(run.q,null);
  assert.equal(run.state.answers.length,2);
  assert.equal(datum(run,ruler.target).state,'direct-correct');
  assert.equal(datum(run,subtract.target).state,'held');
  assert.equal(datum(run,subtract.target).directCorrect,0);
  assert.deepEqual(datum(run,subtract.target).evidence,[]);
});

test('3/6 is accepted for 1/3 + 1/6; a method or reduced form has not been observed',()=>{
  const fraction=family('F');
  const sample={...fraction,items:[{...fraction.items[0],id:'example-thirds-and-sixths',
    prompt:'1/3 ＋ 1/6 はいくつ？',oracle:'frac',args:[1,3,1,6],answer:'1/2'},...fraction.items.slice(1)]};
  const data={...bank,families:[sample,family('G4EQUIV'),bank.families.find(f=>f.target==='f5-common-denom')]};
  const run=replay(next,data);
  run.act('start',{code:'F'});
  run.act('answer',{value:'3/6'});
  assert.equal(run.state.answers[0].result,'correct');
  assert.equal(datum(run,fraction.target).state,'direct-correct');
  assert.equal(next.evidenceForItem('example-thirds-and-sixths'),null);
  const overview=replay(next,data,{...run.state,scope:data.families.map(f=>f.code)});
  assert.equal(datum(overview,'f5-common-denom').state,'unconfirmed');
  assert.equal(datum(overview,'f4-equivalent-frac').state,'unconfirmed');
  assert.equal(overview.progress().suggestedPractice,null);
  assert.deepEqual(run.state.practice,[]);
});

test('reading or input holds after a harder question do not force an unrelated easy question',()=>{
  for(const reason of ['reading','input']){
    const run=replay();run.act('start',{grade:6});
    while(family(run.state.focus).grade<5)run.own();
    const harder=run.state.focus;
    const grade=family(harder).grade;
    run.act('answer',{reason});
    assert.notEqual(run.state.focus,harder);
    assert.equal(run.progress().nextReason.kind,'access-deferred');
    assert.equal(run.state.answers.at(-1).result,'held');
    assert.equal(datum(run,family(harder).target).directWrong,0);
    run.own();
    assert.ok(family(run.state.focus).grade>=grade);
  }
});

test('published access holds used unrelated probes for A, F and P; candidate marks those anchors held',()=>{
  const source=execFileSync('git',['show','fa378ee:docs/checkup/engine.mjs'],{cwd:fileURLToPath(new URL('../',import.meta.url))});
  return import('data:text/javascript;base64,'+source.toString('base64')).then(published=>{
    for(const [code,fallback,previousId] of [['A','G4DECUNIT','A2'],['F','R','F2'],['P','D','P2']]){
      const first=family(code),other=family(fallback);
      const data={...bank,families:[first,other]};
      for(const reason of ['reading','input']){
        const prior=replay(published,data);prior.act('start',{grade:first.grade});prior.act('answer',{reason});
        assert.equal(prior.q.id,previousId,code+' '+reason);
        assert.equal(prior.progress().nextReason.kind,'accessible');
        const run=replay(next,data);run.act('start',{grade:first.grade});
        assert.equal(run.q.id,first.items[0].id);
        run.act('answer',{reason,value:first.items[0].answer});
        assert.equal(run.q.id,other.items[0].id);
        assert.equal(run.progress().nextReason.kind,'access-deferred');
        assert.equal(run.progress().nextReason.heldReason,reason);
        assert.equal(datum(run,first.target).state,'held');
        assert.equal(run.state.answers.at(-1).reason,reason);
        assert.equal(run.progress().direct,0);
        assert.equal(run.progress().suggestedPractice,null);
      }
      const wrongRun=replay(next,data);wrongRun.act('start',{grade:first.grade});
      const input=wrong(wrongRun.q);
      wrongRun.act('answer',{value:input});
      assert.equal(wrongRun.q.id,next.chooseProbe(first,input).id);
      assert.equal(wrongRun.progress().nextReason.kind,'contrast');
    }
  });
});

test('only reviewed same-concept reading alternatives replace the held question',()=>{
  for(const code of ['G4B2READ','G4B2TWO']){
    const first=family(code),other=family('G4LINE');
    const data={...bank,families:[first,other]};
    const run=replay(next,data);run.act('start',{grade:4});
    run.act('answer',{reason:'reading'});
    assert.equal(run.q.id,code+'-3');
    assert.equal(run.q.target,first.target);
    const chartRows=q=>q.prompt.split('\n').filter(line=>/^\d+｜/.test(line)).length;
    assert.ok(chartRows(run.q)<chartRows(first.items[0]));
    assert.equal(run.progress().nextReason.kind,'accessible');
    run.act('pause');
    const restored=replay(next,data,JSON.parse(JSON.stringify(run.state)));
    restored.act('resume');
    assert.equal(restored.q.id,code+'-3');
    assert.equal(restored.progress().nextReason.kind,'accessible');
    restored.own();
    assert.equal(datum(restored,first.target).directCorrect,1);
    assert.equal(restored.q.id,other.items[0].id);
    const input=replay(next,data);input.act('start',{grade:4});input.act('answer',{reason:'input'});
    assert.equal(input.q.id,other.items[0].id);
    assert.equal(input.progress().nextReason.kind,'access-deferred');
  }
  const t=replay(next,{...bank,families:[family('T'),family('NCOUNT')]});
  t.act('start',{grade:1});t.act('answer',{reason:'reading'});
  assert.equal(t.q.id,'NCOUNT1'); // T2 changes the numbers, leaving the wording burden.
  assert.equal(t.progress().nextReason.kind,'access-deferred');
});

test('a constructed response can lead to an existing same-target selection on an input hold',()=>{
  const t=family('T');
  const [a,p,...rest]=t.items;
  const choices=[p.answer,String(Number(p.answer)+1)];
  const topic={...t,items:[a,{...p,choices},...rest]};
  const data={...bank,families:[topic,family('NCOUNT')]};
  const run=replay(next,data);run.act('start',{code:'T'});run.act('answer',{reason:'input'});
  assert.equal(run.q.id,p.id);
  assert.equal(run.progress().nextReason.kind,'accessible');
  assert.throws(()=>run.act('answer',{value:'not a choice'}),/invalid_input/);
  run.own();
  assert.equal(run.state.step,'summary');
  assert.equal(datum(run,t.target).directCorrect,1);
  const noChoice=replay(next,{...bank,families:[t]});
  noChoice.act('start',{code:'T'});noChoice.act('answer',{reason:'input'});
  assert.equal(noChoice.state.step,'summary');
  assert.equal(datum(noChoice,t.target).state,'held');
});

test('round-boundary and legacy saves never schedule an invalid access probe',()=>{
  for(const [code,expected] of [['G4B2READ','G4B2READ-3'],['A','G4LINE-1']]){
    const data={...bank,families:[family(code),family('G4LINE')]};
    const starter=replay(next,data);starter.act('start',{grade:4});
    const run=replay(next,data,{...starter.state,scanCount:11});
    run.act('answer',{reason:'reading'});
    assert.equal(run.state.step,'summary');
    assert.equal(run.state.scanCount,12);
    const restored=replay(next,data,JSON.parse(JSON.stringify(run.state)));
    restored.act('survey');
    assert.equal(restored.q.id,expected);
    assert.equal(restored.progress().nextReason.kind,code==='A'?'access-deferred':'accessible');
    if(code!=='A')continue;

    const legacy={...run.state,queue:['A','G4LINE'],followups:{A:'A2'},
      routing:{...run.state.routing,deferredReason:'reading'}};
    const pending=replay(next,data,legacy);pending.act('survey');
    assert.equal(pending.q.id,'G4LINE-1');
    assert.equal(pending.progress().nextReason.kind,'access-deferred');
    const active=replay(next,data,{...legacy,step:'paused',resumeStep:'question',active:'A2',seen:['A1','A2'],
      routing:{...legacy.routing,why:{kind:'accessible',from:'A',to:'A',item:'A2',heldReason:'reading'}}});
    active.act('resume');
    assert.equal(active.q.id,'A2'); // An already-displayed question and its draft remain resumable.
    assert.equal(active.progress().nextReason.kind,'access-deferred');
    assert.equal(datum(active,family('A').target).state,'held');
  }
});
