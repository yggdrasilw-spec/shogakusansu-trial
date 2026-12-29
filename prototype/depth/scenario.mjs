import {calculationFirstAfterBreadth,entryPlan,postpone} from './scenario-policy.mjs';
// Deterministic curriculum stress test. No user data, real clock, random answers,
// storage, or network. The virtual clock is a sensitivity assumption only.
import {bank} from './catalog.mjs';
import {pilot,days} from './engine.mjs';
import {optionalCheck} from './neutral-routes.mjs';
import {supplements} from './neutral-probes.mjs';
import {create,transition,equalValue} from '../checkup/engine.mjs';
import {stories} from './early-content.mjs';
import * as lower from './mixed.mjs';
import * as upper from './upper-stories.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
const epoch=1800000000000;
const grades=[1,2,3,4,5,6];
const get=(g,list)=>list.split(' ')[g-1];
// One concrete response for each stress condition. Errors are observations,
// not a claim that the actual solver used that strategy.
export function targets(g){
 const calc=get(g,'ADD B DFACT G4B2DIV G5B2MUL G6FMULINT');
 const concept=get(g,'FEATURE ADDUNDO G3CIRCLE G4DECUNIT R P');
 const reading=get(g,'MATCH ADDUNDO G3B2BOX G4B4DIFF G5B3CONCLUDE G6SUBST');
 return {calc,concept,reading,calcValue:get(g,'8 36 5 14 2.04 5/14'),conceptValue:get(g,'2 14 12 40 0.25 16')}
}
export const profiles=['clean','slip','arithmetic','concept','reading','stop','resume','recovery','retention','forget','chance','support','uncertain'];
const policies={short:.65,mid:1,long:1.8};
function duration(q){
 return (q.choices?18:q.format==='fraction'?42:26)+(q.prompt.length>=44?10:0)
}
const positive=['pair','choicePair','later'];
export function run(g,until,profile,pace='mid',earlyCalc=false,waitOnHold=false,factory=pilot){
 assert.ok(grades.includes(g)&&profiles.includes(profile)&&Object.hasOwn(policies,pace));
 const p=factory(bank,g,graph),{calc,concept,reading,calcValue,conceptValue}=targets(g);
 let s=p.start(until,'wide',epoch);
 if(earlyCalc&&!p.chooseCalculation)calculationFirstAfterBreadth(s,p.anchor(calc));
 const target=['arithmetic','slip'].includes(profile)?calc:profile==='reading'?reading:profile==='clean'?null:concept;
 const path=[],blocks=[],faults=[];
 let active=0,now=epoch,block=0,firstLesson=null,pairAt=null,firstStop=null,restart=null,recall=null;
 const add=seconds=>{const n=Math.round(seconds*policies[pace]);active+=n;now+=n*1000;return n};
 const finishBlock=why=>{
   if(block>=path.length)return;
   blocks.push({end:path.length,active,why});
   if(!firstStop)firstStop={n:path.length,active,ids:path.map(x=>x.id)};
   block=path.length
 };
 const respond=(task,value,reason='')=>{
   const item=p.q(task.id),code=p.of.get(task.id);
   const seconds=add(reason?12:duration(item));
   const row=p.answer(s,item.id,value,reason,now,seconds);
   const status=p.status(s,code,now);
   path.push({id:item.id,code,stage:task.stage,result:row.kind,status,seconds,active,offer:s.offer?.kind??null});
   if(reason&&row.kind!==(reason==='support'?'help':'held'))faults.push('support/hold misgraded '+task.id);
   if(positive.includes(status)){
     const rows=s.log.filter(x=>x.c===code);
     // R4 may be screened between R5/R6 and recall. It adds no new pair.
     const prereq=rows.filter(r=>['repair','fresh'].includes(r.stage)).slice(-2);
     if(prereq.length!==2||prereq.some((r,i)=>r.kind!=='correct'||r.reason||r.part||r.cued||
        p.q(r.id).role!==['independent','transfer'][i]||!['repair','fresh'].includes(r.stage))||
        new Set(prereq.map(r=>r.id)).size!==2)faults.push('unsupported pair '+item.id);
     if(status==='later'&&(task.stage!=='later'||now-prereq.at(-1).at<days||row.kind!=='correct'))faults.push('unsupported delayed '+item.id);
     if(code===target&&pairAt==null)pairAt={n:path.length,active}
   }
   add(row.kind==='correct'?6:10); // feedback and learner's Next action
   return row
 };
 for(let k=0;k<65;k++){
   const task=p.plan(s,now);
   if(!task){
     assert.ok(!s.offer&&!s.lesson);
     finishBlock(s.stopped?'limit':'end');
     if(s.mode==='fine'&&!s.stopped)break;
     if(earlyCalc&&p.calculation?.(s)?.code===calc)p.chooseCalculation(s);
     else p.resume(s,'fine');
     if(!p.plan(s,now))break;
     add(5);
     continue
   }
   const item=p.q(task.id),code=p.of.get(task.id);
   let value=item.answer,reason='';
   const initial=code===target&&item.role==='anchor';
   if(['arithmetic','slip'].includes(profile)&&initial)value=calcValue;
   if(initial&&['concept','recovery','retention','forget'].includes(profile))value=conceptValue;
   if(initial&&['reading','support','uncertain'].includes(profile))reason=profile==='uncertain'?'unsure':profile;
   if(path.length===1&&['stop','resume'].includes(profile))reason='input';
   if(['arithmetic','concept'].includes(profile)&&!initial&&code===target){
     // Simulate a persistent difficulty on the compound/whole task. A partial
     // probe may succeed. No explanation of an individual's reasoning follows.
     const miss=Object.values(item.predictions||{}).find(v=>v&&!equalValue(v,item.answer));
     if(item.role==='probe')value=miss||item.answer;
     else if(item.role==='replicate')value=miss||'97';
     else value=profile==='arithmetic'?get(g,'11 44 4 47 22.8 4/13'):get(g,'0 1 11 35 0.5 24');
     if(item.role!=='probe'&&equalValue(value,item.answer))value=item.choices?.find(x=>!equalValue(x,item.answer))??'97';
     if(item.choices&&!item.choices.includes(value))value=item.choices.find(x=>!equalValue(x,item.answer))
   }
   // Mirror this candidate's UI: G3 teaches via unsure, G5 records
   // the learner's assisted answer; other grades allow blank teach requests.
   if(reason==='support'&&g===3)reason='unsure';
   respond(task,reason&&!(reason==='support'&&g===5)?'':value,reason);
   if(s.offer){
     if(initial&&['recovery','retention','forget','support'].includes(profile)){
       if(s.stopped)finishBlock('limit-before-support');
       p.decide(s,'learn',now);firstLesson={n:path.length,active};
       add(65);p.leaveLesson(s,now)
     }else if(initial&&profile==='concept'&&s.offer.branch)p.decide(s,'check',now);
     else if(waitOnHold&&!p.chooseCalculation)postpone(p,s);
     else p.decide(s,'later',now)
   }
   if(path.length===2&&['stop','resume'].includes(profile)){
     const pending=p.plan(s,now)?.id;
     finishBlock('exit');
     if(profile==='stop')break;
     s=JSON.parse(JSON.stringify(s));now+=15*60*1000;add(5);
     restart={pending,next:p.plan(s,now)?.id}
   }
   if(k===64)throw Error('loop '+g+' '+profile)
 }
 finishBlock('end');
 if(['retention','forget'].includes(profile)){
   const due=s.due[target];assert.ok(due&&pairAt&&firstLesson);
   s=JSON.parse(JSON.stringify(s));p.resume(s);
   assert.notEqual(p.plan(s,due-1)?.stage,'later');
   now=due;
   const check=p.plan(s,now);assert.equal(check?.stage,'later');assert.equal(p.of.get(check.id),target);
   const q=p.q(check.id),value=profile==='retention'?q.answer:(q.choices||['97','98']).find(x=>!equalValue(x,q.answer));
   const r=respond(check,value);
   recall={id:q.id,result:r.kind,status:p.status(s,target,now),gapMs:r.at-s.log.find(x=>x.c===target&&x.stage==='repair'&&p.q(x.id).role==='transfer').at};
   finishBlock('day2')
 }
 const observed=new Set(path.map(x=>x.code));
 const scope=bank.families.filter(f=>until?f.grade<=g:f.grade===g);
 const unknown=[],inferred=[];
 for(const f of scope){
   const status=p.status(s,f.code,now);
   if(status==='unknown')unknown.push(f.code);
   if(status==='inferred')inferred.push(f.code);
   if(!observed.has(f.code)&&!['unknown','inferred'].includes(status))faults.push('unseen promotion '+f.code)
 }
 const first=fn=>{const i=path.findIndex(fn);return i<0?null:{n:i+1,active:path[i].active}};
 const incorrect=first(x=>x.result==='wrong');
 const offer=first(x=>!!x.offer);
 const firstTarget=first(x=>x.code===target);
 const extra=path.filter(x=>['probe','return','repair','fresh','back','later','access'].includes(x.stage)).length;
 assert.ok(firstStop);
 return {grade:g,until,profile,pace,earlyCalc,waitOnHold,target,firstStop,total:path.length,active,extra,blocks,firstTarget,
   incorrect,offer,firstLesson,pairAt,recall,restart,held:path.filter(x=>x.result==='held').length,
   final:target?p.status(s,target,now):null,unknown:unknown.length,inferred,scope:scope.length,
   deferred:p.deferred(s,now).map(r=>r.omit),faults,path}
}
// Compare import paths without changing the existing application. Every row
// comes from the checkup/1 scorer before deliberate corruption of one flag.
export function replay(g){
 const p=pilot(bank,g);
 const code=p.config.repeatEvidence?.find(c=>p.start(false).broad.includes(p.anchor(c)))??p.config.routes[0].sequence[0];
 const f=p.family(code);
 let src=create();
 const push=(action,age,value)=>{src=transition(bank,src,action,{code,revision:src.revision,value},epoch-days*age)};
 push('start',.50);push('answer',.49,f.items[0].answer);
 push('independent',.45);push('answer',.40,f.items[4].answer);push('answer',.30,f.items[5].answer);
 const cases=[];
 for(const condition of ['pairOnly','assisted','cued','late','practice','missingAnchor','held']){
   const h=structuredClone(src),r=h.answers.at(-1);
   if(condition==='missingAnchor')h.answers.shift();
   if(condition==='practice')h.practice.push({code,at:epoch-1,revision:h.revision+1,kind:'guidance'});
   if(condition==='late')r.at=epoch+1;
   if(condition==='held')r.result='held';
   if(['assisted','cued'].includes(condition))r[condition]=true;
   const s=p.start(false,'wide',epoch);
   const raw=p.importHistory(s,h,epoch);
   const strict=entryPlan(bank,graph,g,{history:h,sameLearner:true,now:epoch});
   cases.push({condition,legacyPair:raw.recent.includes(code),legacyStatus:p.status(s,code,epoch),
     strictReuse:strict.previous.length>0})
 }
 return {g,code,cases}
}
// Stress a boundary the item bank cannot resolve by observing the final
// number alone. Positive display states remain observation-specific.
export function checkAmbiguity(){
 const rows=[];
 for(const [code,pack] of Object.entries(supplements)){
   const f=bank.families.find(x=>x.code===code),q=f.items[0];
   const trial=value=>{
     const s=transition(bank,create(),'start',{revision:0,code},epoch);
     return transition(bank,s,'answer',{revision:s.revision,value},epoch+10).answers[0]
   };
   const choice=[q.answer,...Object.values(q.predictions)].map(trial).find(r=>optionalCheck(bank,r,{seen:[q.id]}));
   const o=optionalCheck(bank,choice,{seen:[q.id]});
   rows.push({code,kind:o.reason,original:choice.result,mastery:o.mastery,
    forced:o.action!=='offer-only',duplicate:!!optionalCheck(bank,choice,{seen:[q.id,pack.items[0].id]})})
 }
 return rows
}
// One controlled six-step story replay per available grade and perturbation.
// No claim that a lesson, or this order of steps, is mandatory.
export function storiesReplay(g){
 // This isolated G5 fixture exercises the common grader, not a deployed pack.
 const unit={id:'fixture-G5',skill:'単位量あたり',story:'7 m²の畑でトマトを84個とりました。1 m²あたり平均何個ですか。',
    expression:'84÷7',also:['□×7=84'],foil:'84×7',answer:'12',
    target:['1 m²あたりの個数','畑全体の個数'],relation:['7 m²分で84個','1 m²分で84個'],
    meaning:['1 m²あたり12個','畑全体で12個'],other:'72÷8',check:'9'};
 const high=g===4||g===6;
 const c=g===5?unit:high?upper.cards.find(x=>x.grade===g):g===3?lower.cards[0]:stories.find(x=>x.year===g);
 const phases=high?upper.phases:lower.phases;
 const runs={};
 for(const condition of ['baseline','reading','target','relation','form','calculation','meaning']){
   const results={};
   for(const step of phases){
     let v=step==='form'?(high?c.forms[0]:c.expression):step==='check'&&high?c.result:Array.isArray(c[step])?c[step][0]:c[step];
     if(condition===step)v=step==='form'?c.foil:c[step][1];
     if(condition==='calculation'&&['answer','value','check'].includes(step))v='987';
     const hold=condition==='reading'&&step==='form'?'reading':'';
     const x=(high?upper:lower).mark(c,step,hold?'':String(v),hold);
     results[step]=high?x.kind:x.result==='match'?'correct':x.result
   }
   runs[condition]=results
 }
 return {g,id:c.id,skill:c.skill,available:g!==5,fixture:g===5,runs}
}
// Exhaustive single hidden-hole counterfactual: the learner would fail exactly
// the named anchor, every earlier answer matches the clean path. Up to that
// first difference the route is identical, so this does not require fabricated
// probabilities or another separate sessions. A non-anchor form is not counted.
export function visibility(clean){
 const scope=bank.families.filter(f=>clean.until?f.grade<=clean.grade:f.grade===clean.grade);
 const hidden=[],inferredOnly=[],visible=[];
 for(const f of scope){
   const i=clean.path.findIndex(x=>x.id===f.items[0].id);
   if(i<0){
     hidden.push(f.code);
     if(clean.inferred.includes(f.code))inferredOnly.push(f.code)
   }else visible.push({code:f.code,at:i+1})
 }
 return {grade:clean.grade,until:clean.until,possible:scope.length,visible,hidden,inferredOnly,
  first:visible.filter(x=>x.at<=clean.firstStop.n).length,
  unsupportedIfCleanMeansAll:visible.length?hidden.length:null}
}
export function study(factory=pilot){
 const exercise=(g,u,k,pace='mid',early=false,hold=false)=>run(g,u,k,pace,early,hold,factory);
 const runs=[];
 for(const g of grades)for(const until of [false,true]){
   for(const scenario of profiles)runs.push(exercise(g,until,scenario));
   for(const pace of ['short','long'])runs.push(exercise(g,until,'clean',pace));
   runs.push(exercise(g,until,'arithmetic','mid',true),exercise(g,until,'resume','mid',false,true));
 }
 return {version:1,calibrated:false,epoch,policies,runs,visibility:runs.filter(r=>r.profile==='clean'&&r.pace==='mid').map(visibility),imports:grades.map(replay),stories:grades.map(storiesReplay),ambiguous:checkAmbiguity()}
}
export function tabulate(study){
 const rows=[['grade','scope','profile','pace','proposal','firstBlockN','firstBlockSec','totalN','activeSec','firstWrongN','firstWrongSec','firstOfferN','firstOfferSec','lessonSec','newPairSec','repairSecFromWrong','heldN','addedStages','targetAtEnd','unseen','inferred','guardViolations','stopAfter','path']];
 for(const r of study.runs){
   rows.push([r.grade,r.until?'through':'year',r.profile,r.pace,r.earlyCalc?'calc6':r.waitOnHold?'hold':'base',
    r.firstStop.n,r.firstStop.active,r.total,r.active,r.incorrect?.n,r.incorrect?.active,r.offer?.n,r.offer?.active,
    r.firstLesson?.active,r.pairAt?.active,r.firstLesson&&r.incorrect&&r.pairAt?r.pairAt.active-r.incorrect.active:null,r.held,r.extra,r.final,r.unknown,
    r.inferred.join(','),r.faults.length,r.blocks.map(x=>x.end).join(','),r.path.map(x=>x.id+'='+x.result).join(' ')])
 }
 return rows.map(row=>row.map(x=>x??'-').join('\t')).join('\n')+'\n'
}
if(process.argv.includes('--scenarios'))process.stdout.write(tabulate(study()));
if(process.argv.includes('--trace'))console.log(JSON.stringify(study(),null,2));
