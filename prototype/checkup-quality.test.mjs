import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+f,import.meta.url)));
const bank=M.withPublishedBank(read('bank.json'),M.grade3BatchFiles.map(read),M.upperBatchFiles.map(read));
const family=c=>bank.families.find(f=>f.code===c);
const prop='G5B4PROPASSUME', analysis='G5B3ANALYZE';
const t=Date.UTC(2026,11,27);
test('answers match the displayed pairs and the intended data questions',()=>{
  const tables=family(prop).items;
  assert.deepEqual(tables.map(q=>q.answer),['2','1','2','1','2','1','2']);
  for(const q of tables){
    const {x,y}=q.table;
    assert.deepEqual(q.args,[...x,...y]);
    const ratios=new Set(x.map((v,k)=>y[k]/v));
    assert.equal(q.labels[q.answer-1],ratios.size===1?'比例している':'比例していない');
    assert.deepEqual(E.oracle(q),[BigInt(q.answer),1n]);
  }
  assert.equal(tables[2].predictions.H2,undefined);
  // The independent example specifically rejects testing only the first two pairs.
  const {x,y}=tables[4].table;
  assert.equal(y[0]/x[0],y[1]/x[1]);
  assert.notEqual(y[0]/x[0],y[2]/x[2]);
  const methods=family(analysis).items;
  const expected=['曜日の順に冊数を比べる','なわとびの人数を全体の人数で割る','3日間の合計を3で割る',
    '時間の順に人数を比べる','火曜の本数を合計で割り、100をかける','4日間の合計を4で割る','曜日の順に個数を比べる'];
  assert.deepEqual(methods.map(q=>q.labels[Number(E.oracle(q)[0])-1]),expected);
});
test('an active legacy question keeps its old meaning, subsequent questions use the new edition',()=>{
  const r=start(prop);
  r.answer('1');r.answer('2');
  assert.equal(r.q.role,'replicate');
  assert.equal(r.q.answer,'1');
  delete r.s.activeEdition;
  assert.equal(r.q.answer,'2');
  r.answer('2');assert.equal(r.s.answers.at(-1).result,'correct');
  assert.equal(r.report().legacyChoices,true);
  r.act('independent');assert.equal(r.q.edition,2);
  r.act('hint');assert.equal(r.s.answers.at(-1).edition,2);
});
test('supported answers to a multiplier question stay separate from supported percent answers',()=>{
  const r=start('R');r.answer('400');r.answer('0.25','support');
  assert.equal(r.report().supportAttempts,1);
  assert.equal(r.report().focusSupported,0);
  assert.equal(r.report().focusAttempts,1);
  assert.equal(E.percentPractice(r.s),null);
});
function start(code){
  let s=E.create();
  function act(action,args={},at=t){s=E.transition(bank,s,action,{...args,revision:s.revision},at);}
  act('start',{code});
  return {get s(){return s;},get q(){return E.current(bank,s);},act,
    answer(value,reason,at){act('answer',{value,reason},at);},
    report(at=t){return E.observation(bank,s,code,at);}};
}
for(const code of [analysis,prop]){
  test(code+' always choosing one position cannot pass both new tasks',()=>{
    const f=family(code);
    for(const value of f.items[0].choices){
      const r=start(code);
      while(r.q)r.answer(value);
      r.act('independent');
      while(r.q)r.answer(value);
      assert.equal(r.report().pendingDate,null);
    }
  });
}
test('a late hint or practice visit reopens the two-day gap, including after restore',()=>{
  const r=start('R');
  r.answer('25');r.act('independent');r.answer('50');r.answer('40');
  r.act('practice',{code:'R'},t+2*E.DAY);
  r.act('external',{},t+2*E.DAY+123);
  r.act('summary',{},t+2*E.DAY+150);
  const when=t+4*E.DAY+123;
  assert.equal(r.report().pendingDate,when);
  assert.throws(()=>r.act('delayed',{},when-1),/not_due/);
  const s=JSON.parse(JSON.stringify(r.s));
  assert.equal(E.observation(bank,s,'R',when).canDelay,true);
  r.act('delayed',{},when);r.answer('35',null,when);
  assert.equal(r.report(when).status,'delayed');
  r.act('practice',{code:'R'},when+10);
  assert.equal(r.report(when+10).status,'delayed');
});
test('the multiplier probe belongs to a separate skill and cannot lend H2 to its own family',()=>{
  const r=start('R');r.answer('400');assert.equal(r.q.id,'R3');r.answer('4');r.answer('20');
  const b=family('R').items[2].target;
  const progress=E.surveyProgress(bank,{...r.s,scope:bank.families.map(f=>f.code)},t);
  const other=progress.concepts.find(c=>c.target===b);
  assert.equal(other.directWrong,1);
  assert.deepEqual(other.hypotheses,[]);
  assert.equal(r.report().focusAttempts,2);
  assert.equal(r.report().focusCorrect,1);
  assert.equal(r.report().relatedItems,1);
});
test('percent conversion recommendation needs converging independent results',()=>{
  for(const reason of [undefined,'support','guess','skip']){
    const r=start('R');r.answer('0.25');
    assert.equal(E.percentPractice(r.s),null);
    assert.equal(r.q.id,'R2');r.answer('0.6',reason);
    if(r.q)r.answer('0.2');
    assert.equal(E.percentPractice(r.s)?.stage??null,reason?null:'percentage-ratio/4');
  }
  const r=start('R');r.answer('400');r.answer('4');r.answer('500');
  assert.equal(E.percentPractice(r.s)?.stage,'percentage-ratio/3');
  r.act('practice',{code:'R'});r.act('independent');r.answer('50');r.answer('40');
  assert.equal(E.percentPractice(r.s),null);
});
