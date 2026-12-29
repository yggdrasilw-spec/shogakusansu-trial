import {reviewPlan} from './neutral-routes.mjs';
import {pilot,isSupport} from './engine.mjs';
import {entryPlan,postpone} from './scenario-policy.mjs';

// A pilot adapter shared by the child screen and the simulation. No writes
// to the production answers, no experimental graph shortcuts.
const priority=['ADD','B','G3FSUM','G4B2DIV','G5B2MUL','G6FDIV'];
const titles=['たしざん','くり下がりの ひき算','分母が同じ分数のたし算','わり算の筆算','小数のかけ算','分数のわり算'];
const stages=['repair','fresh','later'];
const used=(s,id)=>s.history?.used.includes(id)||s.log.some(x=>x.id===id);
export function childPilot(bank,grade,graph){
 const base=pilot(bank,grade);
 function start(until=true,mode='wide',now=Date.now(),{history,sameLearner=false,force=[],uncertain=[]}={}){
   const s=base.start(until,mode,now);
   const prior=sameLearner&&history?.version==='checkup/1'&&Array.isArray(history.seen)&&
     Array.isArray(history.practice)&&Array.isArray(history.answers)&&
     history.seen.every(x=>typeof x==='string')&&history.answers.every(x=>x&&history.seen.includes(x.item));
   const plan=entryPlan(bank,graph,grade,{until,now,history:prior?history:null,sameLearner:!!prior,force,uncertain});
   s.previous=plan.previous;s.pending=plan.pending;s.survey=plan.ids;
   if(prior){
     const seen=[...new Set(history.seen.filter(id=>base.q(id)))];
     s.history={used:seen,recent:[],blocked:[],next:{}};
     // A missing or disqualified record can suppress an exposed item,
     // never a concept. Keep unanswered concepts in the visible ledger.
     for(const id of s.broad.slice(5))if(seen.includes(id)&&!s.pending.includes(base.of.get(id)))s.pending.push(base.of.get(id));
   }
   if(prior&&bank.exclusions){
     for(const e of history.practice){
       if(e&&['guidance','hint'].includes(e.kind)&&base.family(e.code))
         s.events.push({type:'practice',source:'prior-support',c:e.code,at:e.at,offset:0})
     }
     base.refresh(s);
   }
   s.broad=[...s.survey,...s.broad.slice(5)];
   if(mode==='wide')s.limit=s.survey.length;
   if(!s.limit)s.stopped=true;
   return s
 }
 function initialDone(s){return s.survey.every(id=>used(s,id))}
 function calculation(s){
   if(!initialDone(s)||s.lesson||s.offer||s.queue.some(t=>stages.includes(t.stage))||s.picked)return null;
   const code=priority[grade-1],id=base.anchor(code);
   if(!s.broad.includes(id)||used(s,id)||s.queue.some(t=>t.id===id))return null;
   return {id,code,title:titles[grade-1]}
 }
 function resume(s,mode='fine'){
   base.resume(s,mode);
   if(mode==='wide')s.limit=Math.min(5,s.broad.filter(id=>!used(s,id)).length||5)
 }
 function chooseCalculation(s){
   const t=calculation(s);if(!t)throw Error('not_available');
   resume(s,'fine');s.picked=t.id;
   s.queue.unshift({id:t.id,stage:'manual',origin:t.code,why:'えらんだ けいさん'});
   s.limit=1
 }
 function answer(s,id,value='',reason='',now=Date.now(),seconds=0){
   // Empty teach requests are not guesses. The G3/G5 legacy scorer needs
   // an unscored hold rather than an invented input to open the lesson.
   const request=reason==='support'&&!value&&!base.config.repeatEvidence;
   const row=base.answer(s,id,value,request?'unsure':reason==='guess'?'unsure':reason,now,seconds);
   if(request){row.kind='help';row.reason='support';s.offer.kind='help'}
   if(reason==='guess')row.reason='guess';
   if(s.mode==='wide'&&s.survey.includes(id)&&initialDone(s)&&!s.crossed){s.crossed=true;s.stopped=true}
   return row
 }
 function decide(s,action,now=Date.now()){
   if(action==='later'&&s.offer?.kind==='held'){
     const n=s.focus.length;
     postpone(base,s);
     // Reading/access contrast remains available via "check", never forced
     // after the learner has explicitly requested a deferral.
     s.focus.splice(n);return
   }
   base.decide(s,action,now)
 }
 function leaveLesson(s,now=Date.now()){
   base.leaveLesson(s,now);
   if(s.mode==='wide')s.limit=Math.min(5,s.limit)
 }
 function reach(s){
   const names={A:'数と計算',B:'図形',C:grade<=3?'測定':'変化と関係',D:'データ',X:'式と場面'};
   const rows=reviewPlan(graph,grade,s.until).map(({strand,code})=>{
     const log=s.log.filter(x=>x.c===code);
     const answers=log.filter(x=>!x.part&&['correct','wrong'].includes(x.kind));
     const previous=s.previous.some(x=>x.code===code);
     const held=log.some(x=>x.kind==='held'),help=log.some(x=>x.kind==='help');
     return {strand,code,name:names[strand],visited:!!log.length,direct:!!answers.length,
       correct:answers.some(x=>x.kind==='correct'),wrong:answers.some(x=>x.kind==='wrong'),
       held,help,previous,needsNew:!log.length&&s.pending.includes(code)}
   });
   const remaining=s.survey.filter(id=>!used(s,id));
   const count=key=>rows.filter(x=>x[key]).length;
   return {rows,visited:count('visited'),direct:count('direct'),held:count('held'),help:count('help'),
     unseen:rows.length-count('visited'),remaining,shown:s.log.length,answered:s.log.filter(x=>['correct','wrong'].includes(x.kind)).length}
 }
 function continueSurvey(s){
   const {remaining}=reach(s);
   if(!remaining.length||s.queue.length||s.offer||s.lesson)throw Error('not_available');
   // Leave optional detours bookmarked. Resume only unseen representatives.
   resume(s,'wide');s.limit=remaining.length
 }
 function summary(s,now=Date.now()){
   const scope=bank.families.filter(f=>Number.isInteger(f.grade)&&(s.until?f.grade<=grade:f.grade===grade));
   const rows=scope.map(f=>{
     const log=s.log.filter(r=>r.c===f.code);
     const status=base.status(s,f.code,now);
     const prior=s.previous.some(r=>r.code===f.code);
     return {code:f.code,title:f.title,prior,status,
       direct:log.filter(r=>!r.part&&['correct','wrong'].includes(r.kind)).length,
       correct:log.filter(r=>!r.part&&r.kind==='correct').length,
       wrong:log.filter(r=>r.kind==='wrong').length,
       partial:log.some(r=>r.part),chosen:log.some(r=>r.cued),
       held:log.filter(r=>r.kind==='held').map(r=>r.reason),
       support:log.some(r=>r.kind==='help')||s.events.some(r=>r.c===f.code&&isSupport(r))}
   });
   const direct=rows.filter(r=>r.direct).length;
   return {rows,direct,total:rows.length,notDirect:rows.length-direct,mastered:[]}
 }
 // Suppress the old importer altogether. Only start() accepts external history.
 const {importHistory,...api}=base;
 return {...api,reach,continueSurvey,start,resume,answer,decide,leaveLesson,summary,calculation,chooseCalculation,initialDone}
}
