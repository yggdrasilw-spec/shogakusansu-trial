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
const f=bank.families.find(f=>f.code==='G5B3CONCLUDE'),code=f.code;
test('the poll compares shares, even for equal shares and when head counts disagree',()=>{
  const tasks=[...f.items,...f.retryPair];
  const rates=[[80,40],[50,50],[20,60],[30,60],[40,50],[40,40],[70,60],[60,60],[75,50]];
  const keys=new Set(['5,10,6,20','3,5,4,10','3,5,6,10','3,5,8,10','12,20,15,30','14,20,32,40','9,15,21,35']);
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  for(const [i,q] of tasks.entries()){
    const [[a,b],[c,d]]=q.pollTask.groups;
    assert.ok(!keys.has([a,b,c,d].join())&&!keys.has([c,d,a,b].join()));
    keys.add([a,b,c,d].join());
    assert.deepEqual([100*a/b,100*c/d],rates[i]);
    const [x,y]=rates[i];
    assert.equal(q.answer,String(2-Math.sign(x-y)));
    assert.deepEqual(E.oracle(q),[BigInt(q.answer),1n]);
    assert.equal(q.labels[q.answer-1],x>y?'A班の割合が高い':x===y?'同じ割合':'B班の割合が高い');
    assert.ok(!Object.values(q.predictions).includes(q.answer));
    if(q.predictions.H1)assert.equal(q.predictions.H1,String(2-Math.sign(a-c)));
    if(q.predictions.H2)assert.equal(q.predictions.H2,String(2-Math.sign(b-d)));
    assert.equal(q.edition,44);
    assert.equal(q.format,'integer');
  }
  for(const pair of [tasks.slice(4,6),f.retryPair]){
    assert.notEqual(pair[0].answer,pair[1].answer);
    assert.notEqual(pair[0].pollTask.view,pair[1].pollTask.view);
    for(const shortcut of [(a,b)=>a,(a,b)=>b,(a,b)=>-b,(a,b)=>b-a,(a,b)=>a-b]){
      assert.ok(pair.some(q=>{
        const [u,v]=q.pollTask.groups.map(g=>shortcut(...g));
        return q.answer!==String(2-Math.sign(u-v));
      }));
    }
  }
  const registry={steps:[[f.stage,'practice',f.topic]]};
  for(const h of f.hypotheses){
    assert.equal(reviewLink(f,h,registry).step[0],'g5-ratio-two-bases/1');
    assert.equal(reviewLink(f,h,{steps:[[f.stage,'other','wrong']]}).step,undefined);
  }
});
test('a compact table after a reading hold is direct evidence only when not used as a contrast',()=>{
  for(const access of [true,false]){
    const r=run(f);if(access)r.answer('', 'reading');else r.answer('2');
    assert.equal(r.q.id,'G5B3CONCLUDE-2');assert.equal(r.q.component,!access);
    assert.equal(r.q.pollTask.view,'table');
    r.act('pause');r.act('resume');assert.equal(r.q.component,!access);
    r.answer('2');assert.equal(r.tip,null);
    assert.equal(r.o.focusCorrect,access?1:0);
    assert.equal(r.o.pendingDate,null);
    if(access)assert.equal(r.s.step,'summary');else assert.equal(r.q.id,'G5B3CONCLUDE-4');
  }
});
test('old prompts remain gradable but cannot complete a mixed edition pair',()=>{
  const r=run(f);delete r.s.activeEdition;
  assert.equal(r.q,f.items[0].legacy);
  r.answer('1');assert.equal(r.tip,null);
  assert.equal(r.s.answers.at(-1).result,'correct');
  for(const item of [f.items[0],f.items[5]])for(const q of [item,item.legacy]){
    const state={...E.create(),scope:bank.families.map(f=>f.code),step:'question',focus:code,active:q.id,activeEdition:q.edition};
    assert.equal(E.current(bank,state),q);
    const saved=E.transition(bank,state,'answer',{revision:state.revision,value:q.answer},t);
    const obs=E.surveyProgress(bank,saved,t).concepts;
    assert.equal(obs.find(c=>c.target==='d5-stat-conclude').state,'direct-correct');
    assert.equal(obs.find(c=>c.target==='r5-percent').state,'unconfirmed');
  }
  const partial=run(f);partial.answer('1');partial.act('independent',{code});
  delete partial.s.activeEdition;assert.equal(partial.q,f.items[4].legacy);
  partial.answer('3');assert.equal(partial.q,f.retryPair[0]);
  assert.equal(partial.o.pendingDate,null);
  partial.answer('2');assert.equal(partial.q,f.retryPair[1]);partial.answer('1');
  assert.equal(partial.o.status,'independent');
  const prior=run(f);prior.answer('1');prior.act('independent',{code});
  prior.answer('3');prior.answer('2');
  for(const row of prior.s.answers)delete row.edition;
  assert.equal(prior.o.pendingDate,t+2*E.DAY);
});
test('selected and total count shortcuts need three consistent independent responses',()=>{
  for(const [a,i,b,c] of [['2',1,'3','2'],['3',2,'1','1']]){
    for(const probe of ['1','2','3'])for(const repeat of ['1','2','3']){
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
test('count plot and table need independent replies before returning two days later',()=>{
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('1');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('3');
    for(const bad of ['0','4','６人','A','1.5'])assert.throws(()=>r.answer(bad),/invalid_input/);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'3':'2');else r.answer(r.q.answer,mode);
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
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'1',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
