import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
import {reviewLink} from '../docs/checkup/refutation-items.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+f,import.meta.url)));
const bank=M.withPublishedBank(read('bank.json'),M.grade3BatchFiles.map(read),M.upperBatchFiles.map(read));
const t=Date.UTC(2026,11,28);
function run(f){
  let s=E.create();
  function act(action,args={}){s=E.transition(bank,s,action,{revision:s.revision,...args},t);}
  act('start',{code:f.code});
  return {act,get s(){return s;},get q(){return E.current(bank,s);},get tip(){return E.contrastTip(f,s);},
    get o(){return E.observation(bank,s,f.code,t);},answer(value,reason){act('answer',{value,reason});}};
}
const f=bank.families.find(f=>f.code==='G3B3TICKS'),code=f.code;
import {diagramFor} from '../docs/checkup/diagram-data.mjs';
test('each interval, endpoint and independent choice can be checked from the printed scale',()=>{
  const tasks=[...f.items,...f.retryPair];
  assert.equal(tasks.length,9);
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  const pictures=new Set();
  for(const [i,q] of tasks.entries()){
    const {lo,step,n,a,b,view}=q.scaleSpan;
    const [,start,high]=q.prompt.match(/(\d+) cm、.はし (\d+) cm/).map(Number);
    const marks=q.prompt.split('\n').find(s=>s.startsWith('│')).split(' ');
    const width=(high-start)/(marks.length-1);
    const pos=m=>start+width*marks.indexOf(m);
    const answer=pos('B')-pos('A'),count=marks.indexOf('B')-marks.indexOf('A');
    assert.deepEqual([start,width,marks.length-1,marks.indexOf('A'),marks.indexOf('B')],[lo,step,n,a,b]);
    assert.ok(width>1&&a>0&&a<b&&b<n&&Number.isInteger(width));
    assert.equal(new Set([answer,pos('B'),count]).size,3);
    assert.equal(q.answer,String(answer));
    assert.notEqual(answer,10,'worked example stays separate');
    assert.equal(view==='up',[5,8].includes(i));
    assert.deepEqual(q.args,[count,width]);assert.equal(q.oracle,'mul');
    if(q.predictions.H1)assert.equal(q.predictions.H1,String(pos('B')));
    if(q.predictions.H2)assert.equal(q.predictions.H2,String(count));
    if(q.choices)assert.deepEqual(new Set(q.choices.map(Number)),new Set([answer,pos('B'),count]));
    if(i<7)assert.deepEqual(diagramFor(q).data.marks,marks);
    pictures.add([start,high,marks.join('')].join(':'));
  }
  assert.equal(pictures.size,9);
  assert.notEqual(tasks[4].choices.indexOf(tasks[4].answer),tasks[7].choices.indexOf(tasks[7].answer));
});
test('a related measuring tool is linked only with a matching topic, preserving the original DB target',()=>{
  const topic='tb-me3-length-measure';
  const registry={steps:[['measure-length/3','step',topic],['measure-length/5','offset',topic]]};
  assert.equal(f.target,'me3-instrument');assert.equal(f.topic,'s3-tick-visual');
  assert.equal(f.stage,'large-number/5');
  for(const [i,tip] of [...f.hypotheses,null].entries()){
    const r=reviewLink(f,tip,registry);
    assert.equal(r.step[0],i===0?'measure-length/5':'measure-length/3');
    assert.equal(r.topic,topic);
    assert.equal(reviewLink(f,tip,{steps:[[r.step[0],'other','other']]}).step,undefined);
  }
});
test('shorter pictures and answer selection separate reading and input holds from mathematical errors',()=>{
  for(const reason of ['reading','input']){
    const r=run(f);r.answer('',reason);
    assert.equal(r.q,f.items[reason==='reading'?1:2]);
    assert.equal(r.q.component,true);
    r.act('pause');r.act('resume');r.answer(r.q.answer);
    assert.equal(r.s.step,'summary');assert.equal(r.o.held[0].reason,reason);
    assert.equal(r.o.focusAttempts,0);assert.equal(r.o.component.result,'correct');
    assert.equal(r.o.pendingDate,null);assert.equal(r.tip,null);
  }
});
test('old tapes still grade and one old result cannot start the new pair',()=>{
  const r=run(f);delete r.s.activeEdition;assert.equal(r.q,f.items[0].legacy);
  r.answer('8');assert.equal(r.s.answers.at(-1).result,'correct');assert.equal(r.tip,null);
  const m=run(f);m.answer('12');m.act('independent',{code});delete m.s.activeEdition;
  assert.equal(m.q,f.items[4].legacy);m.answer('16');
  assert.equal(m.q,f.retryPair[0]);assert.equal(m.o.pendingDate,null);
  m.answer('6');m.answer('18');assert.equal(m.o.status,'independent');
});
test('reporting the end mark or the unscaled gap count need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['18',1,'10','35'],['4',2,'2','3']]){
    for(const probe of i===1?['10','4','2','6']:['2','8','12'])for(const repeat of ['35','3','15','25','4']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      r.answer(probe);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      assert.equal(r.q,f.items[3]);r.answer(repeat);
      assert.equal(r.o.focusAttempts,2);
      assert.equal(r.tip,probe===b&&repeat===c?f.hypotheses[i-1]:null);
    }
    for(const mode of ['hint','input','reading','skip','unsure','support','guess']){
      const r=run(f);r.answer(a);
      if(mode==='hint')r.act('hint');else r.answer(b,mode);
      assert.equal(r.tip,null);
      if(r.q)r.answer(c);
      assert.equal(r.tip,null);
    }
  }
});
test('choosing a difference and measuring vertical tapes need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('12');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('9');
    for(const bad of ['9cm','20cm','２０㎝','20/1','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'25':'3');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'１６',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
