import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {days} from './engine.mjs';
import {network,badge,areas,area,checkRoute,beginCheck,recommendation} from './island-model.mjs';
import lectures from '../../tutor-lab/lecture-data.js';
import {serialize,register} from './island-build.mjs';
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8').replaceAll('\r','');
const {graph}=JSON.parse(read('catalog.json')),net=network(graph),t=1800000000000;
test('map edges are real and the neighbourhood uses only tested grades; no invented line for isolated cards',()=>{
 assert.equal(net.by.size,260);
 assert.equal(graph.reduce((n,x)=>n+x.incoming.length,0),419);
 for(let g=1;g<=6;g++)for(const through of [false,true]){
   const p=childPilot(bank,g,graph),a=p.start(through,'wide',t);
   const scope=new Set(p.summary(a,t).rows.map(r=>r.code));
   assert.ok(scope.has(recommendation(p,a,t).code));
   assert.equal(scope.size,graph.filter(n=>n.grade&&(through?n.grade<=g:n.grade===g)).length);
   for(const c of scope){
     const n=net.by.get(c),{edges,peers}=net.local(c,scope);
     assert.ok(n.grade&&areas[area(n)]);assert.equal(n.concept,p.family(c).target);
     const codes=[c,...edges.map(e=>e.code),...peers];
     assert.ok(codes.length>=5&&codes.length<=7&&codes.every(x=>scope.has(x)));
     assert.equal(codes.length,new Set(codes).size);
     for(const e of edges)assert.ok(net.by.get(e.to).incoming.some(([from,k])=>e.from===from&&e.kind===k));
     for(const x of peers)assert.ok(!net.near.get(c).some(e=>e.code===x))
   }
 }
 assert.equal(net.near.get('ADDTRIO').length,0)
});
test('resources match the existing registered topic, lecture inventory and deployed player',()=>{
 const links=register();assert.equal(read('island-links.json'),serialize(links));
 assert.equal(Object.values(links).filter(x=>x.practice).length,260);
 const expectedFilms = {};
 for (const lecture of lectures) (expectedFilms[lecture.concept] ??= []).push(lecture.id);
 const actualFilms = {};
 for (const family of bank.families) {
   if (links[family.code].films) actualFilms[family.target] = links[family.code].films;
 }
 assert.deepEqual(actualFilms, expectedFilms);
 for(const n of graph){
   const entry=links[n.code];
   if(entry.practice){
     const url=new URL(entry.practice[0]);assert.equal(url.hostname,'yggdrasilw-spec.github.io');
     const family=bank.families.find(f=>f.code===n.code);
     assert.equal(url.searchParams.get('topic'),entry.goal||family.topic);
     if(entry.goal){
       assert.equal(entry.goal,family.target);
       assert.ok(lectures.some(l=>l.id===entry.related[0]));
       assert.deepEqual(entry.films,[{"XGSUMDIFF":"reachsix","XGADD":"picksum","XGSUB":"whichleft","XGEXPR":"blanktime"}[n.code]]);
     }
     assert.ok(url.hash.length>2)
   }
 }
});
test('each graded concept can be requested; never promote manual entry to an ancestor or an independent pair',()=>{
 const p=childPilot(bank,6,graph);
 for(const n of graph){
   const a=p.start(true,'wide',t);
   if(!n.grade){assert.equal(checkRoute(p,a,n.code,t),null);continue}
   beginCheck(p,a,n.code,t);
   const q=p.q(p.plan(a,t).id);assert.equal(q.id,n.primary);
   const row=p.answer(a,q.id,q.answer,'',t);
   assert.equal(row.kind,'correct');assert.equal(row.cued,true);
   assert.deepEqual(a.due,{});
   const res=p.summary(a,t);assert.equal(res.direct,1);
   assert.ok(!res.rows.some(x=>x.status==='inferred'));
   assert.equal(badge(p,a,res.rows.find(x=>x.code===n.code),t).key,'correct')
 }
});
test('prior, inference, help, hold and a later clean observation remain distinct',()=>{
 const p=childPilot(bank,1,graph),a=p.start(),c='NCOUNT';
 const state=(s,now=t+days+10)=>badge(p,s,p.summary(s,now).rows.find(x=>x.code===c),now);
 for(const status of ['inferred','unknown','held','help','wrong','mixed','part','prior']){
   const mark=badge(p,a,{code:c,status:['part','prior'].includes(status)?'unknown':status,prior:status==='prior',partial:status==='part'});
   assert.equal(mark.key,status);assert.ok(!mark.bloom)
 }
 a.events.push({type:'practice',source:'map-support',at:t,c});
 assert.equal(state(a).key,'help');
 beginCheck(p,a,c,t+1);
 const hit=at=>{const q=p.q(p.plan(a,at).id);return p.answer(a,q.id,q.answer,'',at)};
 hit(t+2);hit(t+3);assert.equal(state(a).key,'pair');
 assert.equal(checkRoute(p,a,c,t+days+2),null);
 beginCheck(p,a,c,t+days+4);hit(t+days+4);
 assert.equal(state(a).key,'star');
 for(const breakProof of [s=>s.log[0].cued=true,s=>s.log[1].part=true,s=>s.log[1].edition++,
   s=>s.log[2].at=t+days,s=>s.log[2].id=s.log[1].id,s=>s.events.push({type:'practice',at:t+4,c})]){
   const copy=structuredClone(a);breakProof(copy);assert.notEqual(state(copy).key,'star')
 }
});

test('map visits in both formats preserve the route, flower, delayed star and learner evidence',()=>{
 const p=childPilot(bank,1,graph),a=p.start(),c='NCOUNT';
 const now=t+3*days;
 const facts=s=>{
   const row=p.summary(s,now).rows.find(r=>r.code===c);
   return {row,badge:badge(p,s,row,now),route:checkRoute(p,s,c,now),next:recommendation(p,s,now),
     due:s.due,log:s.log};
 };
 const assertVisits=s=>{
   for(const type of ['practice','visit']){
     const copy=structuredClone(s);
     for(const via of ['watch','practice'])copy.events.push({type,source:'map-open',via,c,at:now-1});
     assert.deepEqual(facts(JSON.parse(JSON.stringify(copy))),facts(s),type);
   }
 };
 assertVisits(a);
 a.events.push({type:'practice',source:'map-support',c,at:t});
 beginCheck(p,a,c,t+1);
 const hit=at=>{const q=p.q(p.plan(a,at).id);p.answer(a,q.id,q.answer,'',at)};
 hit(t+2);hit(t+3);
 assert.equal(facts(a).badge.key,'pair');
 assertVisits(a);
 beginCheck(p,a,c,t+days+4);hit(t+days+4);
 assert.equal(facts(a).badge.key,'star');
 assert.equal(facts(a).badge.bloom,true);
 assertVisits(a);
 const supported=structuredClone(a);
 supported.events.push({type:'practice',source:'map-support',c,at:now-1});
 assert.equal(facts(supported).badge.key,'help');
 assert.equal(facts(supported).badge.bloom,false);
 assert.deepEqual(supported.log,a.log);
});
