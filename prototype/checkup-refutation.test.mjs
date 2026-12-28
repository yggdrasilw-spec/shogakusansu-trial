import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
import {reviewLink} from '../docs/checkup/refutation-items.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+f,import.meta.url)));
const bank=M.withPublishedBank(read('bank.json'),M.grade3BatchFiles.map(read),M.upperBatchFiles.map(read));
const families=bank.families.filter(f=>f.review);
const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks',{URL});
const pack=read('../browser-pack.json');
const t=Date.UTC(2026,11,28);
function run(f){
  let s=E.create();
  const act=(action,args={})=>{s=E.transition(bank,s,action,{...args,revision:s.revision},t);};
  act('start',{code:f.code});
  return {act,get s(){return s;},get q(){return E.current(bank,s);},get tip(){return E.contrastTip(f,s);},
    get o(){return E.observation(bank,s,f.code,t);},get concept(){return E.surveyProgress(bank,s,t).concepts.find(c=>c.code===f.code);},
    answer(value,reason){act('answer',{value,reason});}};
}
// Independent expected texts in item order; not copied from answer keys.
const answers={
 G4B3PLANE:['辺 EF','辺 AB','辺 FG','辺 BC'],
 G4B3DIAG:['AO 3、OC 3\nBO 5、OD 5','なっていない','BO と OD も同じ長さにする','AO 5、OC 5\nBO 4、OD 4'],
 G4B3INVAR:['72 ÷ 12','6','80','42 ÷ 7'],
 G4B4DIST:['8 × 4 ＋ 3 × 4','6 本','20 本','24 × 5 − 3 × 5'],
 G4B4EXPLAIN:['どちらも 12 cm² で同じ','ちがう','ちがう','9 cm² と 20 cm² で B が広い'],
 G4B4MODEL:['どの箱にも 6 個ずつ','まだ分からない','まだ分からない','一箱ごとに 8 枚ずつ'],
 G4B4REFLECT:['36 ＋ 28','15 ＋ 9','38 円','67 ＋ 34'],
 G4B4GENERAL:['たて × 横','6 × 4','3 × 7','5 × 7'],
 G5MULMEAN:['小さい','15 cm','短い','短い'],
 G5DIVISOR:['24 は 6 の倍数だから','21 ÷ 7','2 個余る','40 ÷ 8 の余りを見る'],
 G5B2SOLID:['ウ','ア','イ','ア'],
 G5B4PARITY:['0 と 12','入る','52','0 と 34'],
};
test('48 reviewed tasks have exact choice labels, unique keys, and the cylinder follows the drawing',()=>{
  assert.deepEqual(families.map(f=>f.code).sort(),Object.keys(answers).sort());
  for(const f of families){
    const tasks=f.items.slice(0,4);
    assert.deepEqual(tasks.map(q=>q.labels[Number(E.oracle(q)[0])-1]),answers[f.code]);
    for(const q of tasks){
      assert.equal(q.edition,3);
      assert.equal(new Set(q.labels).size,q.labels.length);
      const expected=[...Object.values(q.predictions),q.answer];
      assert.equal(new Set(expected).size,expected.length);
      assert.ok(expected.every(key=>q.choices.includes(key)));
      if(!q.component)assert.equal(q.choices.length,expected.length);
      if(q.solids)assert.equal(q.solids[+q.answer-1],'cylinder');
    }
    const r=run(f);r.answer(r.q.answer);
    assert.equal(r.s.step,'summary');assert.equal(r.o.status,'more');assert.equal(r.tip,null);
  }
});
test('every independent anchor/probe/replicate path, including contradictions and constant position',()=>{
  let positives=0;
  for(const f of families)for(const [i,k] of ['H1','H2'].entries()){
    const a=f.items[0],p=f.items[i+1],d=f.items[3];
    assert.notEqual(a.predictions[k],d.predictions[k]);
    assert.equal(E.chooseProbe(f,a.predictions[k]),p);
    for(const v of p.choices)for(const w of d.choices){
      const r=run(f);r.answer(a.predictions[k]);assert.equal(r.q,p);assert.equal(r.tip,null);
      r.answer(v);assert.equal(r.q,d);assert.equal(r.tip,null);
      r.answer(w);
      const match=v===p.predictions[k]&&w===d.predictions[k];
      if(match)positives++;
      assert.equal(r.tip,match?f.hypotheses[i]:null,f.code);
      assert.equal(r.o.focusAttempts,2);
      assert.equal(r.o.focusCorrect,Number(w===d.answer));
      assert.equal(r.concept.directCorrect,r.o.focusCorrect);
      assert.equal(r.concept.hypotheses.length,Number(match));
      assert.equal(r.o.status,'more');
      r.act('independent',{code:f.code});r.answer(r.q.answer);
      assert.equal(r.tip,null);assert.equal(r.o.status,'more');
      r.answer(r.q.answer);assert.equal(r.o.status,'independent');assert.equal(r.o.canDelay,false);
    }
  }
  assert.equal(positives,24);
});
test('grade routing counts two whole tasks, never the probe, and abstains after counterevidence',()=>{
  for(const f of families)for(const key of ['H1','H2'])for(const counter of [false,true]){
    const subset={...bank,families:[f]};
    let s=E.create();
    s=E.transition(subset,s,'start',{grade:f.grade,revision:s.revision},t);
    for(let i=0;i<3;i++){
      const q=E.current(subset,s);
      const value=i===1&&counter?q.answer:q.predictions[key];
      s=E.transition(subset,s,'answer',{value,revision:s.revision},t);
    }
    const suggestion=E.surveyProgress(subset,s,t).suggestedPractice;
    if(counter)assert.equal(suggestion,null);
    else assert.deepEqual(suggestion,{code:f.code,kind:'repeated-disagreement',errors:2,contexts:2});
  }
});
test('support, guessing, reading, deferral and unsure cannot confirm a response pattern at any step',()=>{
  for(const f of families)for(const k of ['H1','H2'])for(const reason of ['support','guess','reading','input','skip','unsure','hint']){
    for(let step=0;step<3;step++){
      const r=run(f);
      for(let i=0;i<step;i++)r.answer(r.q.predictions[k]);
      if(reason==='hint')r.act('hint');
      else r.answer(r.q.predictions[k],reason);
      assert.equal(r.tip,null);
      assert.equal(r.s.answers.at(-1).result,reason==='support'?'supported_wrong':'held');
      assert.equal(r.o.focusWrong,Number(step>0));assert.equal(r.o.focusCorrect,0);
      assert.equal(r.concept.hypotheses.length,0);
    }
  }
});
test('reloaded editions 1 and 2 retain the displayed problem and cannot contribute to edition 3 tips',()=>{
  for(const f of families)for(const edition of [1,2]){
    for(const key of ['H1','H2']){
      for(let i=0;i<3;i++){
        const r=run(f);
        for(let j=0;j<i;j++)r.answer(r.q.predictions[key]);
        if(edition===1)delete r.s.activeEdition;else r.s.activeEdition=2;
        const q=f.items.find(q=>q.id===r.s.active);
        assert.equal(r.q,edition===1?q.legacy:q.previous);
        r.answer(r.q.answer);
        assert.equal(r.s.answers.at(-1).result,'correct');assert.equal(r.tip,null);
        if(i===0){
          const old=run(f);
          if(edition===1)delete old.s.activeEdition;else old.s.activeEdition=2;
          old.answer(old.q.choices.find(c=>c!==old.q.answer));
          assert.equal(old.q,f.items[3]);old.answer(old.q.predictions[key]);assert.equal(old.tip,null);
        }
      }
    }
  }
});
test('practice is registered by topic and exact stage or stays local, including subtraction and quotient invariance',()=>{
  for(const f of families)for(const tip of [null,...f.hypotheses]){
    const {topic,step,guide}=reviewLink(f,tip,registry);
    assert.ok(pack.topics[topic]&&guide);
    if(f.code==='G4B3INVAR'){assert.equal(topic,'s4-div-invariance');assert.equal(step,null);}
    else assert.ok(step&&step.slice(2).includes(topic),f.code);
    if(f.code==='G4B4REFLECT'){assert.equal(topic,'tb-o2-addsub-properties');assert.equal(step[0],'diagram/6');}
    assert.ok(!reviewLink(f,tip,{steps:[['other/1','wrong',topic],[step?.[0],'wrong','unrelated']]}).step);
    if(f.review.lesson)assert.ok(fs.readFileSync(new URL('../docs/tutor-lab/index.html',import.meta.url),'utf8').includes("'"+f.review.lesson[0]+"'"));
  }
});
