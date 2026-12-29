import {bank} from './catalog.mjs';
import {pilot,days} from './engine.mjs';
import {order} from './order.mjs';
import {rules,extras} from './q.mjs';
import fs from 'node:fs';
const p=pilot(bank), t=1_800_000_000_000;
const profiles=[
 ['ready',[]],['area',['G5B4AREA']],['many',['G5B2MULT','R','G5MEAN','G5B2MUL','F']],
 ['unseen',['G5B3NET']],['lucky choice',['G5SPEED'],{'G5SPEED-1':'lucky'}],
 ['slip',[],{R1:'slip'}],['other solution',['G4EQUIV'],{F1:'shortcut'}],
 ['inconsistent',['G4PART'],{'G5B3CONCLUDE-1':'slip'}],
 ['hold',[],{R1:'input',F1:'reading'}],['guess',[],{'G5MEAN-1':'guess'}],
 ['retention',['R'],{},'forget']
];
const cost=id=>p.q(id).choices?20:p.q(id).format==='fraction'?48:32;
// Deterministic stress tests. Weak families miss their anchor. Follow-up
// after the simulated intervention succeeds by construction except on day 2.
const results=[];
for(const [name,holes,exceptions={},late] of profiles)for(const experimental of [false,true]){
 const s=p.start(true,'wide',t);
 s.experimental=experimental;
 const reaction=id=>exceptions[id]||(holes.includes(p.of.get(id))?'miss':'ok');
 const fixed=order(5,true).map(p.anchor);
 const same=[...s.broad,...extras,...rules.map(r=>r.omit)];
 if(!experimental)for(const [policy,ids] of [['all',fixed],['same',same]]){
   const hits=ids.filter(i=>['miss','slip'].includes(reaction(i)));
   const seconds=ids.reduce((a,id)=>a+cost(id),0);
   const first=hits.length?ids.slice(0,ids.indexOf(hits[0])+1).reduce((a,id)=>a+cost(id),0):null;
   const flags=new Set(hits.map(p.of.get.bind(p.of)));
   results.push({name,policy,count:ids.length,seconds,first,offer:hits.length?seconds:null,
     offerIfImmediate:first,
     waitIfImmediate:hits.length?50+cost(p.family(p.of.get(hits[0])).items[4].id)+cost(p.family(p.of.get(hits[0])).items[5].id):null,
     waitToPair:hits.length?seconds-first+50+cost(p.family(p.of.get(hits[0])).items[4].id)+cost(p.family(p.of.get(hits[0])).items[5].id):null,
     missed:holes.filter(c=>!flags.has(c)),unneeded:[...flags].filter(c=>!holes.includes(c)),correctBasics:ids.filter(i=>rules.some(r=>r.omit===i)&&!holes.includes(p.of.get(i))).length});
 }
 let seconds=0,first=null,offer=null,waitToPair=null,blocks=1;
 let firstCode;
 for(let k=0;k<60;k++){
   if(s.offer){
     if(s.offer.kind==='wrong'&&p.reserve(s,s.offer.c,'repair').length){
       if(offer===null)offer=seconds;
       p.decide(s,'learn',t+seconds*1000);seconds+=50;p.leaveLesson(s,t+seconds*1000);
     }else p.decide(s,'later',t+seconds*1000);
   }
   if(s.stopped){p.resume(s,s.mode);blocks++}
   let task=p.plan(s,t+seconds*1000);
   if(!task&&s.mode==='wide'){p.resume(s);blocks++;task=p.plan(s,t+seconds*1000)}
   if(!task)break;
   const id=task.id,q=p.q(id),r=task.stage==='repair'?'ok':reaction(id);
   const miss=['miss','slip'].includes(r);
   const reason=['reading','guess','input'].includes(r)?r:'';
   seconds+=cost(id);
   if(miss&&first===null){first=seconds;firstCode=p.of.get(id)}
   const v=miss?(q.choices?.find(x=>x!==q.answer)||'99'):q.answer;
   p.answer(s,id,v,reason,t+1000*seconds,cost(id));
   if(waitToPair===null&&s.due[firstCode])waitToPair=seconds-first;
 }
 const flags=new Set(s.log.filter(x=>x.kind==='wrong').map(x=>x.c));
 const report={name,policy:experimental?'unsafe':'two',count:s.log.length,seconds,blocks,first,offer,waitToPair,
   missed:holes.filter(c=>!flags.has(c)),unneeded:[...flags].filter(c=>!holes.includes(c)),
   correctBasics:s.log.filter(x=>rules.some(r=>r.omit===x.id)&&!holes.includes(x.c)).length,
   deferred:p.deferred(s,t+seconds*1000).map(r=>r.omit),path:s.log.map(x=>x.id)};
 if(late){
   const now=t+days+seconds*1000;
   p.resume(s);
   const next=p.plan(s,now);
   p.answer(s,next.id,'99','',now);
   report.day2=[next.id,p.status(s,'R',now)];
 }
 results.push(report);
}
fs.writeFileSync(new URL('simulation.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
console.table(results.filter(x=>x.policy==='two'||x.name==='area').map(({name,policy,count,seconds,first,offer,waitToPair,missed,unneeded,correctBasics})=>[name,policy,count,seconds,first,offer,waitToPair,missed.join(),unneeded.join(),correctBasics]));
