import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {badge,guide,beginCheck,recommendation,checkRoute} from './island-model.mjs';
import {days} from './engine.mjs';
import lessons from '../../tutor-lab/lecture-data.js';
import registry from '../../docs/sansu-db-links.js';

const json=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const {graph}=json('catalog.json'),links=json('island-links.json'),now=1800000000000;
const p=childPilot(bank,6,graph);
function answer(c,value,reason=''){
 const a=p.start(true,'wide',now);
 beginCheck(p,a,c,now);
 const r=p.answer(a,p.anchor(c),value,reason,now+1);
 if(a.offer)p.decide(a,'later',now+2);
 return {a,r}
}
function show(a,c,entry=links[c],t=now+5){
 const r=p.summary(a,t).rows.find(x=>x.code===c);
 return guide(p,a,c,entry,badge(p,a,r,t).key,t)
}
const cases=[
 ['G4B2DIV','14','100','midzero','divpen','division-column/5','division-column/3'],
 ['G3MCOL','156','104','tensrow','addrows','written-multiply/7','written-multiply/8'],
 ['G5B2MUL','2.04','20.4','tinysquare','tinysquare','decimal-multiplication/1','decimal-multiplication/4'],
 ['B','36','34','subpen','subpen','strategy/6','strategy/6'],
 ['F','2/5','2/6','fraction','fraction','fraction-add-subtract/4','fraction-add-subtract/4']
];
for(const [c,...expected] of cases)test(c+' — two actual responses match the registered lecture and exercise',()=>{
 const f=p.family(c),why=new Set();
 for(const i of [0,1]){
   const {a,r}=answer(c,expected[i]);
   assert.equal(r.kind,'wrong');assert.deepEqual(r.matches,['H'+(i+1)]);
   const snap=structuredClone(a),g=show(a,c);
   assert.equal(g.specific,true);assert.equal(g.action,'watch');
   assert.equal(g.watch[0],expected[i+2]);
   const lesson=lessons.find(x=>x.id===g.watch[0]);
   assert.equal(lesson.concept,f.target);assert.equal(lesson.topic,f.topic);
   const url=new URL(g.practice[0]),id=url.hash.slice(1);
   assert.equal(id,expected[i+4]);assert.equal(url.searchParams.get('topic'),f.topic);
   assert.ok(registry.exerciseSteps.some(([step,name,...topics])=>step===id&&topics.includes(f.topic)&&g.practice[1]===name),id);
   assert.deepEqual(a,snap);
   why.add(g.why);
   r.matches.push('other');assert.equal(show(a,c).specific,false);
   r.matches.pop();r.edition++;assert.equal(show(a,c).specific,false);
   r.edition--;r.part=true;assert.equal(show(a,c).specific,false);
 }
 assert.equal(why.size,2)
});
test('links are not fabricated and unobserved, inferred and previous evidence remain distinct',()=>{
 const a=p.start(true,'wide',now);
 for(const n of graph){
   const c=n.code,entry=links[c],g=show(a,c);
   if(g.watch)assert.ok(entry.films?.includes(g.watch[0]),c);
   if(n.grade){
     assert.equal(g.action,'check',c);
     for(const state of ['prior','inferred']){
       assert.equal(guide(p,a,c,entry,state,now).action,'check');
       assert.equal(badge(p,a,{code:c,status:state,correct:0},now).bloom,false)
     }
   }
 }

 assert.deepEqual(a.events,[]);assert.deepEqual(a.log,[])
});
test('avoid adjacent but different lecture topics and do not infer an error from an access hold',()=>{
 for(const [c,wrong] of [['DFACT','24'],['ADD','8']]){
   const {a}=answer(c,wrong);const g=show(a,c);
   assert.equal(g.action,'practice');assert.ok(!g.watch);assert.equal(g.specific,false);
   assert.equal(show(a,c,{}).action,'check')
 }
 for(const reason of ['reading','input']){
   const {a,r}=answer('G4B2DIV','',reason);
   assert.equal(r.kind,'held');assert.equal(show(a,r.c).action,'back');
   assert.equal(show(a,r.c).specific,false)
 }
});
test('a visit to a prerequisite does not swallow a probe or count a link as success',()=>{
 const c='G4B2DIV',{a}=answer(c,'100'),focus=structuredClone(a.focus);
 assert.ok(focus.length);beginCheck(p,a,'DFACT',now+3);
 p.answer(a,p.anchor('DFACT'),'4','',now+4);assert.deepEqual(a.focus,focus);
 a.events.push({c,type:'practice',source:'map-support',via:'watch',offset:a.log.length,at:now+5});
 assert.equal(show(a,c).route,'pair');assert.equal(show(a,c).action,'check');
 assert.equal(a.log.length,2);assert.equal(a.log[0].kind,'wrong');
 beginCheck(p,a,c,now+6);assert.equal(a.focus.length,0);
 assert.equal(a.events.filter(x=>x.type==='replaced-by-pair').length,focus.length);
 assert.deepEqual(a.queue.map(t=>t.id),['G4B2DIV-5','G4B2DIV-6']);
 assert.equal(show(a,'DFACT').route,null);
 const id=p.plan(a,now+7).id;p.answer(a,id,p.q(id).answer,'',now+7);
 assert.equal(show(a,c,links[c],now+8).route,'resume');
 assert.equal(show(a,c,links[c],now+8).action,'check');
 assert.deepEqual(a.queue.map(t=>t.id),['G4B2DIV-6'])
});
test('a deferred probe cannot jump ahead of the second item on a neighbouring card',()=>{
 const {a}=answer('G4B2DIV','100'),focus=structuredClone(a.focus);
 const c='DFACT';a.events.push({c,type:'practice',source:'map-support',via:'practice',offset:a.log.length,at:now+5});
 beginCheck(p,a,c,now+6);
 const first=a.queue[0].id,second=a.queue[1].id;
 p.answer(a,first,p.q(first).answer,'',now+7);a.stopped=true;
 const saved=JSON.parse(JSON.stringify(a));
 assert.equal(show(saved,c,links[c],now+8).route,'resume');
 assert.equal(show(saved,'G4B2DIV',links.G4B2DIV,now+8).route,null);
 beginCheck(p,saved,c,now+9);
 assert.equal(p.plan(saved,now+9).id,second);assert.deepEqual(saved.focus,focus);
 p.answer(saved,second,p.q(second).answer,'',now+10);
 assert.ok(saved.due[c]);assert.deepEqual(saved.focus,focus)
});
test('lesson defaults follow the actual unit, not the first item in a multi-topic registration',()=>{
 const c='CAPUNIT',{a}=answer(c,'2000');
 assert.equal(show(a,c).watch[0],'litre');
 const q=p.family(c).items[4];assert.match(q.prompt,/mL/);
 a.log.push({id:q.id,c,kind:'wrong',at:now+4,stage:'fresh'});
 assert.equal(show(a,c).watch[0],'milli');
 assert.equal(show(a,c).specific,false)
});
// Compare behaviour, not just the text in the map. A visit is neither help
// nor evidence of completion, including between the two direct attempts.
function snapshot(api,a,c,time){
 const s=structuredClone(a);api.resume(s);
 const rows=api.summary(a,time).rows,r=rows.find(x=>x.code===c),z=badge(api,a,r,time);
 const route=checkRoute(api,a,c,time),copy=structuredClone(a);
 if(route)beginCheck(api,copy,c,time);
 return {r,z,route,choice:guide(api,a,c,links[c],z.key,time),
   recommendation:recommendation(api,a,time),next:api.plan(s,time),
   direct:api.plan(copy,time),queue:copy.queue,focus:copy.focus,
   due:copy.due,omitted:api.deferred(a,time)}
}
function visits(api,a,c,time){
 const expected=snapshot(api,a,c,time);
 for(const type of ['visit','practice']){
   const copy=JSON.parse(JSON.stringify(a));
   copy.events.push({c,at:time,source:'map-open',via:'watch',type,offset:a.log.length});
   assert.deepEqual(snapshot(api,copy,c,time),expected,type+' '+expected.z.key)
 }
}
test('a visit in either history format has no effect on an unasked, deferred or held route',()=>{
 const c='G4B2DIV';
 visits(p,p.start(true,'wide',now),c,now+10);
 visits(p,answer(c,'100').a,c,now+10);
 const {a}=answer(c,'','reading');assert.equal(show(a,c).action,'back');
 visits(p,a,c,now+10);
 const api=childPilot(bank,5,graph),s=api.start(true,'wide',now);
 const rule=api.config.rules.find(x=>!x.audit);assert.ok(rule);
 for(const id of rule.need)s.log.push({id,c:api.of.get(id),kind:'correct',edition:api.q(id).edition||0,at:now,stage:'wide'});
 assert.equal(api.decision(s,rule,now+1),'defer');
 const omitted=api.of.get(rule.omit);visits(api,s,omitted,now+10);
 s.events.push({c:omitted,type:'practice',source:'map-support',at:now+10});
 assert.equal(api.decision(s,rule,now+11),'reopen')
});
test('new and legacy visits preserve the pair, due date, star, blossom and next task, even on reload',()=>{
 const c='G4B2DIV',{a}=answer(c,'100');
 a.events.push({c,type:'practice',source:'map-support',at:now+4,offset:a.log.length});
 beginCheck(p,a,c,now+5);
 const solve=at=>{const id=p.plan(a,at).id;p.answer(a,id,p.q(id).answer,'',at)};
 solve(now+6);visits(p,a,c,now+7);
 a.events.push({c,type:'practice',source:'map-open',at:now+7});
 solve(now+8);assert.equal(a.due[c],now+8+days);visits(p,a,c,now+9);
 const at=a.due[c];visits(p,a,c,at);
 beginCheck(p,a,c,at);solve(at);
 const s=snapshot(p,a,c,at+1);assert.equal(s.z.key,'star');assert.equal(s.z.bloom,true);
 visits(p,a,c,at+2);
 a.events.push({c,type:'practice',source:'map-support',at:at+2,offset:a.log.length});
 assert.equal(snapshot(p,a,c,at+3).z.key,'help');
 assert.equal(a.log.filter(r=>r.c===c&&r.kind==='correct').length,3)
});
