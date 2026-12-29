import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {beginCheck,badge} from './island-model.mjs';
import {days} from './engine.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const data=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const {graph}=data('catalog.json'), t=1800000000000;
export const goals=data('goal-priority.json');
export function trace(g){
 const c=g.code, f=bank.families.find(x=>x.code===c), [q]=f.items;
 assert.equal(q.id,g.anchor);
 assert.equal(f.target,g.concept);
 assert.equal(g.topic,'tb-'+f.target);
 const p=childPilot(bank,f.grade,graph);
 function start(v='',why=''){
   const a=p.start(true,'wide',t);
   beginCheck(p,a,c,t);
   p.answer(a,q.id,v,why,t+1);
   return a;
 }
 function path(model){
   const a=start(q.predictions[model]);
   return [a.log[0].kind,a.log[0].matches,a.offer?.branch?.id];
 }
 const a=start('','support');
 assert.equal(a.log[0].kind,'help');
 if(a.offer)p.decide(a,'later',t+2);
 a.events.push({type:'practice',source:'map-support',offset:a.log.length,c,at:t+3});
 beginCheck(p,a,c,t+4);
 const answers=[];
 assert.equal(a.due[c],undefined);
 const label=now=>badge(p,a,{code:c,status:p.status(a,c,now),correct:a.log.filter(x=>x.kind==='correct').length},now).key;
 let afterTwo;
 for(const dt of [5,6,days+8]){
   if(dt>days)beginCheck(p,a,c,t+dt);
   const task=p.plan(a,t+dt),item=p.q(task.id);
   assert.ok(!a.log.some(x=>x.id===item.id));
   assert.equal(item.target,f.target);
   assert.equal(task.stage,dt>days?'later':'repair');
   assert.equal(p.answer(a,item.id,item.answer,'',t+dt).kind,'correct');
   answers.push(item.id);
   if(dt===5){
     assert.equal(a.due[c],undefined);
     assert.deepEqual(p.reserve(a,c,'repair'),[],'partial pair must never recycle '+c);
   }
   if(dt===6){
     afterTwo=label(t+6);
     assert.ok(!['later','star'].includes(afterTwo));
     assert.equal(a.due[c],t+6+days);
   }
 }
 const matches=f.items.flatMap(item=>Object.entries(item.predictions).filter(([,v])=>p.grade(item.id,v,'').kind==='correct').map(([h])=>item.id+'='+h));
 for(const reason of ['reading','input','guess','unsure']){
   const r=start('',reason).log[0];assert.equal(r.kind,'held');assert.deepEqual(r.matches,[]);
 }
 const afterDelay=label(t+days+8);
 assert.equal(afterDelay,f.items[6].choices?'later':'star');
 return {c,answers,afterTwo,afterDelay,matches,H1:path('H1'),H2:path('H2')};
}
