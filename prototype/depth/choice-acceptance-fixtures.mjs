import {readFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';

export const depth=process.env.CHECKUP_CANDIDATE_ROOT
 ?pathToFileURL(resolve(process.env.CHECKUP_CANDIDATE_ROOT,'prototype/depth')+sep)
 :new URL('.',import.meta.url);
export const {bank}=await import(new URL('catalog.mjs',depth));
export const {create,transition,DAY}=await import(new URL('../checkup/engine.mjs',depth));
export const {childPilot}=await import(new URL('choice-flow.mjs',depth));
export const {reviewPlan}=await import(new URL('neutral-routes.mjs',depth));
export const graph=JSON.parse(await readFile(new URL('catalog.json',depth),'utf8')).graph;
export const grades=[1,2,3,4,5,6];
export const scopes=[false,true];

export function oldRecord(grade,until,now){
 const plan=reviewPlan(graph,grade,until),family=bank.families.find(f=>f.code===plan[0].code);
 let state=create();
 const act=(action,days,value)=>{
   state=transition(bank,state,action,{revision:state.revision,code:family.code,value},now-days*DAY)
 };
 act('start',6);
 act('answer',5,family.items[0].answer);
 act('independent',4.5);
 act('answer',4,family.items[4].answer);
 act('answer',3,family.items[5].answer);
 act('delayed',.6);
 act('answer',.5,family.items[6].answer);
 return {family,state}
}

export function firstCheckpoint(p,s,now,{help=false}={}){
 if(help){
  const task=p.plan(s,now);
  p.answer(s,task.id,'','support',now);
  p.decide(s,'learn',now);
  p.leaveLesson(s,now)
 }
 for(let i=0;i<12;i++){
  const task=p.plan(s,now);
  if(!task)return s;
  p.answer(s,task.id,p.q(task.id).answer,'',now+i+1)
 }
 throw Error('no short checkpoint in first 12 responses')
}

export function visitedStrands(plan,state){
 const seen=new Set(state.log.map(row=>row.c));
 return plan.filter(x=>seen.has(x.code)).map(x=>x.strand)
}
