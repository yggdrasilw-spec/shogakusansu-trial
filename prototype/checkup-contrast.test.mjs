import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
import {opposite} from '../docs/checkup/contrast-items.mjs';
import {diagramFor} from '../docs/checkup/diagram-data.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+f,import.meta.url)));
const bank=M.withPublishedBank(read('bank.json'),M.grade3BatchFiles.map(read),M.upperBatchFiles.map(read));
const family=code=>bank.families.find(f=>f.code===code);
const revised=bank.families.filter(f=>f.items[4].edition===2&&f.items[4].legend);
const t=Date.UTC(2026,11,28);
function start(code){
  let s=E.create();
  function act(action,args={}){s=E.transition(bank,s,action,{...args,revision:s.revision},t);}
  act('start',{code});
  return {get s(){return s;},get q(){return E.current(bank,s);},act,
    answer(value,reason){act('answer',{value,reason});},
    report(){return E.observation(bank,s,code,t);},
    tip(){return E.contrastTip(family(code),s);}};
}
const keys={
 G4FRACFORM:['仮分数','真分数'],G4B3NET:['F','E'],G4B3POS:['横 4、たて 2、高さ 3','横 1、たて 3、高さ 2'],
 G4B3PLANE:['辺 DH','辺 CG'],G4B3DIAG:['AO＝OC、BO＝OD','BO 6 cm、OD 6 cm'],
 G4B3INVAR:['72 個','48 ÷ 6'],G4B4DIST:['9 × 5 ＋ 4 × 5','(25 − 5) × 4'],
 G4B4DIFF:['36 cm 長い、5倍','8 cm 長い、3倍'],G4B4GRAPH:['本数 × 4','本数 × 2 ＋ 4'],
 G4B4EXPLAIN:['2 × 12 も 4 × 6 も 24','5 × 5 は 25、4 × 6 は 24'],
 G4B4MODEL:['どの袋にも 7 個ずつ','8 × 4 ＋ 3'],G4B4REFLECT:['47 ＋ 26','82 に戻らないので見直す'],
 G4B4GENERAL:['たて × 横','たて 6 cm、横 3 cm'],G5MULMEAN:['大きい','短い'],
 G5DIVISOR:['余りが出る','余らずに分け切れる'],G5B2GRAPHTOTAL:['Aの方が多い','同じ'],
 G5B2SOLID:['角柱','どちらでもない'],G5B4PARITY:['両方','103 人'],
};
test('18 revisions preserve old item identities and expose reviewed names on choices',()=>{
  assert.deepEqual(revised.map(f=>f.code).sort(),Object.keys(keys).sort());
  for(const f of revised){
    const [a,b]=f.items.slice(4);
    assert.equal(a.legacy.answer,b.legacy.answer);
    assert.notEqual(a.answer,b.answer);
    assert.notEqual(a.legacy.answer,b.answer);
    assert.notEqual(a.context,b.context);
    assert.deepEqual([a,b].map(q=>q.labels[Number(E.oracle(q)[0])-1]),keys[f.code],f.code);
    for(const q of f.items){
      assert.equal(q.id,q.legacy.id);assert.equal(q.target,f.target);assert.equal(q.role,q.legacy.role);
      assert.ok(q.prompt.trim()&&q.labels.length===q.choices.length&&q.labels.every(label=>label.trim()));
      assert.equal(new Set(q.labels).size,q.labels.length);
      assert.equal(q.answer,String(E.oracle(q)[0]),q.id);
      assert.ok(Object.values(q.predictions).every(v=>q.choices.includes(v)),q.id);
    }
  }
});
test('constant choices, reported difficulty and supported answers cannot complete the pair',()=>{
  for(const f of revised){
    const check=reason=>{
      const r=start(f.code);r.answer(r.q.answer);r.act('independent');r.answer(r.q.answer);
      r.answer(reason?r.q.answer:f.items[4].answer,reason);
      assert.equal(r.report().pendingDate,null,f.code);
      if(reason==='unsure'){assert.equal(r.report().focusWrong,0);assert.equal(r.report().held.length,1);}
    };
    for(const reason of [null,'unsure','guess','support','reading','input'])check(reason);
    const r=start(f.code);r.answer(r.q.answer);r.act('independent');r.answer(r.q.answer);r.answer(r.q.answer);
    assert.equal(r.report().pendingDate,t+2*E.DAY);
  }
});
test('separate probes for a neighbour vs a distant face, axis order vs counting from one, difference vs times',()=>{
  for(const [code,a,b] of [['G4B3NET','1','3'],['G4B3POS','1','2'],['G4B4DIFF','1','3'],['G4B4GRAPH','3','1'],['G5B2GRAPHTOTAL','2','1']]){
    for(const [value,index] of [[a,2],[b,3]]){
      const r=start(code);r.answer(value);assert.equal(r.q.id,code+'-'+index);
      assert.equal(r.tip(),null);r.answer(r.q.answer);r.answer(r.q.answer);
      assert.equal(r.tip(),null);
    }
  }
});
test('the same 7/7 error can mean opposite readings or be contradicted',()=>{
  for(const [probe,index] of [['1',0],['2',1]]){
    const r=start('G4FRACFORM');r.answer('1');assert.equal(r.q.id,'G4FRACFORM-2');
    r.answer(probe);assert.equal(r.tip(),null);r.answer('1');
    assert.equal(r.tip(),family('G4FRACFORM').hypotheses[index]);
    r.act('independent');r.answer(r.q.answer);assert.equal(r.tip(),null);
  }
  for(const reason of [null,'support','guess','unsure']){
    const r=start('G4FRACFORM');r.answer('1');r.answer('2',reason);if(r.q)r.answer('2');assert.equal(r.tip(),null);
  }
});
test('an old draft uses its original answer key without inferring a new contrast',()=>{
  const r=start('G4B3POS');delete r.s.activeEdition;
  assert.equal(r.q.answer,'2');r.answer('1');assert.equal(r.q.role,'replicate');
  assert.equal(r.report().legacyChoices,true);assert.equal(r.tip(),null);
  const progress=E.surveyProgress(bank,r.s,t);assert.deepEqual(progress.concepts[0].hypotheses,[]);
});
test('all net orientations, chart points, coordinates and percentage comparisons agree with their figures',()=>{
  const answers=['C','E','E','D','F','E','C'];
  for(const [i,q] of family('G4B3NET').items.entries()){
    const {rows,face}=q.net;
    assert.equal(q.labels[q.answer-1],answers[i]);
    assert.equal(opposite(rows,answers[i]),face);
  }
  assert.throws(()=>opposite(['ABCDEF'],'B'));
  for(const q of family('G4B3POS').items){
    assert.deepEqual(q.labels[q.answer-1].match(/\d+/g).map(Number),q.point);
    assert.ok(q.point.every(n=>n>=0&&n<=4));
  }
  for(const q of family('G4B4GRAPH').items){
    const points=diagramFor(q).data.series[0];
    const fit=q.labels.filter(s=>points.every(([x,y])=>x*Number(/× (\d+)/.exec(s)?.[1]||1)+Number(/＋ (\d+)/.exec(s)?.[1]||0)===y));
    assert.deepEqual(fit,[q.labels[q.answer-1]]);
  }
  for(const q of family('G5B2GRAPHTOTAL').items){
    const [a,b]=diagramFor(q).data.parts.map(p=>Math.round(p.total*p.ratio));
    assert.equal(q.answer,a>b?'1':a===b?'2':'3');
  }
});
