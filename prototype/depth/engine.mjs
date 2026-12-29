import {course,combined} from './courses.mjs';
import {create,transition,chooseProbe,equalValue,DAY} from '../checkup/engine.mjs';

export const days=2*DAY;
// Older map visits used the practice type. They only record navigation.
export const isSupport=event=>event.type==='practice'&&event.source!=='map-open';
export const labels={correct:'この問で正答',wrong:'もう一度',held:'保留',help:'支援あり',choicePair:'別問で選択を確認',pair:'別問で確認',mixed:'結果に違い',later:'後日も正答',unknown:'未確認',inferred:'関連から推定'};
export const lanes={A:'数と計算',B:'図形',C:'変化と関係',D:'データ',X:'式と場面'};
export function pilot(bank,gradeLevel=5){
 const config=course(gradeLevel),{rules,back,wideCap,fineCap,softSeconds}=config;
 const extra=[...config.extraIds,...config.extensions.map(c=>bank.families.find(f=>f.code===c).items[0].id)];
 const families=new Map(bank.families.map(f=>[f.code,f]));
 const items=new Map(),of=new Map();
 for(const f of families.values())for(const q of [...f.items,...(f.retryPair||[])]){
   items.set(q.id,q);of.set(q.id,f.code);
 }
 if(gradeLevel===3){items.set(combined.id,combined);of.set(combined.id,combined.owner)}
 const q=id=>items.get(id),family=c=>families.get(c),anchor=c=>family(c).items[0].id;
 const ruleFor=id=>rules.find(r=>r.omit===id);
 const allowed=(s,c)=>Number.isInteger(family(c)?.grade)&&(s.until?family(c).grade<=gradeLevel:family(c).grade===gradeLevel);
 const excluded=(s,id)=>!!bank.exclusions?.(s,of.get(id),q(id));
 const seen=(s,id)=>s.history?.used.includes(id)||s.log.some(x=>x.id===id)||excluded(s,id);
 // A supported example can be in a deferred branch, not just the broad route.
 function refresh(s){
   if(!bank.exclusions)return;
   const fresh=t=>!excluded(s,t.id);
   s.focus=s.focus.filter(fresh);
   s.queue=s.queue.filter(fresh);
   if(s.offer?.branch&&!fresh(s.offer.branch))s.offer.branch=null;
   if(s.survey)s.survey=s.survey.filter(id=>!excluded(s,id));
   for(const c of Object.keys(s.due))if(excluded(s,family(c).items[6].id))delete s.due[c];
 }
 const trail=(s,c)=>s.log.filter(x=>x.c===c);
 const weak=x=>x.kind!=='correct';
 function grade(id,value,reason){
   const item=q(id),c=of.get(id);
   if(!item||!['','input','reading','unsure','support','guess'].includes(reason))throw Error('invalid_input');
   // Asking to see an example before attempting is not a scored answer.
   if(config.repeatEvidence&&reason==='support'&&!value)return {kind:'help',reason,matches:[]};
   if(item===combined){
     const x=String(value).normalize('NFKC').trim();
     if(!reason&&!/^\d+$/.test(x))throw Error('invalid_input');
     return {kind:reason==='support'?'help':reason?'held':Number(x)===item.max/item.intervals*item.height?'correct':'wrong',
       reason,matches:reason?[]:Object.keys(item.predictions).filter(k=>Number(x)===+item.predictions[k])};
   }
   let state=transition(bank,create(),'start',{revision:0,code:c},1);
   // An isolated grading transaction. No pilot queue is written to the original engine.
   state={...state,step:'question',active:id,focus:c,activeEdition:item.edition};
   const out=transition(bank,state,'answer',{revision:state.revision,value,reason:reason||undefined},2);
   const row=out.answers.at(-1);
   if(row.item!==id)throw Error('wrong_item');
   return {kind:reason==='support'?'help':reason?'held':row.result,reason,matches:reason?[]:row.matches||[]};
 }
 function start(until=true,mode='wide',now=Date.now()){
   if(!['wide','fine'].includes(mode))throw Error('mode');
   const quick=config.routes[+until].sequence.map(anchor);
   return {v:2,gradeLevel,until,mode,started:now,log:[],events:[],queue:[],due:{},broad:quick,focus:[],bookmarks:[],
     stopped:false,used:0,spent:0,limit:mode==='wide'?Math.min(quick.length,wideCap):fineCap,offer:null};
 }
 function record(s,c){
   const t=trail(s,c),a=t.filter(x=>!x.part);
   const tail=a.at(-1);
   if(!tail&&t.length)return t.at(-1).kind==='held'?'held':t.at(-1).kind==='help'?'help':'unknown';
   if(!tail)return s.history?.blocked.includes(c)?'mixed':s.history?.recent.includes(c)?'pair':'unknown';
   if(tail.kind!=='correct'&&a.some(x=>x.kind==='correct')&&tail.kind==='wrong')return 'mixed';
   if(tail.kind!=='correct')return tail.kind;
   if(tail.stage==='later')return 'later';
   if(s.due[c]&&tail.stage!=='audit')return a.slice(-2).some(x=>q(x.id).choices)?'choicePair':'pair';
   if(a.some(x=>x.kind==='wrong'))return 'mixed';
   return 'correct';
 }
 function decision(s,r,now){
   if(!allowed(s,of.get(r.omit))||seen(s,r.omit))return 'outside';
   if(r.audit&&!s.experimental)return 'audit';
   if(s.bookmarks.includes(r.omit))return 'requested';
   const codes=[...r.need.map(id=>of.get(id)),...r.watch,of.get(r.omit)];
   if(s.history?.blocked.some(c=>codes.includes(c))||s.log.some(x=>codes.includes(x.c)&&weak(x))||s.events.some(x=>isSupport(x)&&codes.includes(x.c)))return 'reopen';
   const proof=r.need.map(id=>s.log.find(x=>x.id===id));
   if(proof.some(x=>!x||x.kind!=='correct'||x.reason||x.cued||(x.part&&x.id!==combined.id)||q(x.id)?.choices||
     x.edition!==(q(x.id)?.edition||0)||x.at>now||now-x.at>=days))return 'missing';
   if(new Set(proof.map(x=>x.c)).size!==proof.length)return 'dependent';
   return 'defer';
 }
 function status(s,c,now=Date.now()){
   const direct=record(s,c);
   if(direct!=='unknown')return direct;
   return rules.some(r=>r.omit===anchor(c)&&decision(s,r,now)==='defer')?'inferred':'unknown';
 }
 const deferred=(s,now)=>rules.filter(r=>decision(s,r,now)==='defer');
 const node=(id,stage,why,origin)=>({id,stage,why,origin});
 function enqueue(s,list){
   const ids=new Set();
   s.queue=[...list,...s.queue].filter(t=>{
     if(!t.id||!allowed(s,of.get(t.id))||seen(s,t.id)||ids.has(t.id))return false;
     ids.add(t.id);return true;
   });
 }
 function reserve(s,c,stage){
   const f=family(c);
   const pair=[f.items.slice(4,6),f.retryPair].find(p=>p?.length===2&&p.every(x=>!seen(s,x.id)));
   if(!pair)return [];
   return pair.map((a,i)=>node(a.id,stage,i?'場面を変えて、もう一度':'別の問題を自分で',c));
 }
 function plan(s,now=Date.now()){
   if(s.offer||s.stopped||s.lesson)return null;
   if(s.gradeLevel!=null&&s.gradeLevel!==gradeLevel)throw Error('wrong_grade');
   const queued=s.queue.find(x=>!seen(s,x.id));
   if(queued)return queued;
   if(s.mode==='wide')return s.broad.filter(id=>!seen(s,id)).map(id=>node(id,'wide','別の内容も見てみよう'))[0]||null;
   for(const [c,due] of Object.entries(s.due))if(due<=now&&!seen(s,family(c).items[6].id))
     return node(family(c).items[6].id,'later','前にできたことを、別の数で');
   // A late audit is a direct question, not proof of forgetting. Start with
   // the width: the joint item can be solved by a ratio without naming it.
   if(gradeLevel===3&&s.experimental&&s.log.some(x=>x.id===combined.id&&x.kind==='correct'&&now-x.at>=days)){
     for(const r of [...rules].reverse())if(!seen(s,r.omit)&&!s.due[of.get(r.omit)])
       return node(r.omit,'audit','前に とばした ところを、べつの 図で');
   }
   // A shared item costs one response. Only offer it if both independent
   // screens are still due and both prior contexts have clean evidence.
   if(gradeLevel===3&&!seen(s,combined.id)&&rules.every(r=>
      !s.due[of.get(r.omit)]&&decision(s,{...r,need:r.need.slice(0,2)},now)==='defer'))
     return node(combined.id,'bridge','べつの 図を 見てみよう');
   const candidates=[...s.bookmarks,...s.broad,...extra,...rules.map(r=>r.omit)];
   for(const id of candidates){
     if(!allowed(s,of.get(id))||seen(s,id))continue;
     if(config.repeatEvidence&&s.history?.recent.includes(of.get(id))&&s.due[of.get(id)]>now&&!trail(s,of.get(id)).length)continue;
     const rule=ruleFor(id);
     if(rule&&decision(s,rule,now)==='defer')continue;
     return node(id,'fine',rule?'省略せず、この内容を直接確認':'まだ見ていない内容を確認');
   }
   return null;
 }
 function pauseIfNeeded(s){
   const broad=s.log.filter(x=>x.stage==='wide');
   if(s.used>=s.limit||s.spent>=(s.mode==='wide'?softSeconds[0]:softSeconds[1])||
      (s.mode==='wide'&&broad.length>=5&&broad.filter(weak).length>=3&&!s.extended))s.stopped=true;
 }
 function resume(s,mode='fine'){
   if(s.offer||s.lesson)throw Error('resolve_offer');
   if(!['wide','fine'].includes(mode))throw Error('mode');
   refresh(s);
   s.mode=mode;s.stopped=false;s.used=0;s.spent=0;s.limit=mode==='wide'?Math.min(s.broad.length,wideCap):fineCap;s.extended=true;
   // A child can defer a suggested detour, but never loses its reason.
   if(mode==='fine'&&s.focus.length){
     enqueue(s,s.focus.splice(0));
   }
 }
 function nextBranch(c,item,value,row){
   const f=family(c);
   if(item===combined&&row.kind==='wrong'){
     const target=row.matches.includes('one')?'G3B3BARREAD':'G3B3BARSCALE';
     return family(target).items[0];
   }
   if(item.role!=='anchor'||row.kind==='help')return null;
   if(row.kind==='held'){
     // Only use a verified accessibility contrast. No claim from a shorter task.
     if(row.reason==='reading'&&c==='G5B3CONCLUDE')return f.items[1];
     return null;
   }
   if(c==='F'&&equalValue(value,'2/5'))return f.items[1];
   return chooseProbe(f,value);
 }
 function answer(s,id,value='',reason='',now=Date.now(),seconds=0){
   const task=plan(s,now);
   if(!task||task.id!==id||seen(s,id))throw Error('stale');
   const item=q(id),c=of.get(id),f=family(c);
   const graded=grade(id,value,reason);
   const row={...graded,id,c,cued:task.stage==='manual',at:now,stage:task.stage,edition:item.edition||0,
     part:item===combined||!!item.component||item.scope==='component'||item.role==='probe'||task.stage==='access'};
   const barrier=bank.evidenceGate?.(s,f,item);
   if(barrier&&['correct','wrong'].includes(row.kind)){
     row.part=true;row.evidenceHold=barrier;row.matches=[];
   }
   if(item.limited&&row.kind==='correct'){
     row.limited=true;row.part=true
   }
   if(bank.evidenceGate&&['fresh','repair','later'].includes(task.stage)){
     const priorIndex=s.log.findLastIndex(r=>r.c===c),prev=s.log[priorIndex];
     const interrupted=!!prev&&s.events.some(e=>isSupport(e)&&e.c===c&&
       (Number.isInteger(e.offset)?e.offset>priorIndex:e.at>=prev.at));
     const changed=prev?.c===c&&prev.edition!==(q(prev.id)?.edition||0);
     if((interrupted||changed)&&(item.role==='transfer'||task.stage==='later')){
       row.part=true;row.interrupted=true;delete s.due[c]
     }
   }
   s.log.push(row);s.queue=s.queue.filter(x=>x.id!==id);
   s.used++;s.spent+=Number.isFinite(seconds)?Math.max(0,seconds):0;
   if(task.stage==='later'||weak(row))delete s.due[c];
   const ok=row.kind==='correct';
   if(['fresh','repair'].includes(task.stage)){
     const prev=s.log.at(-2);
     if(ok&&(!bank.evidenceGate||(!row.part&&!prev?.part))&&prev?.c===c&&prev.stage===task.stage&&!weak(prev)&&
       item.role==='transfer'&&q(prev.id).role==='independent'&&!seen(s,f.items[6].id))
       s.due[c]=now+days;
     if(!ok)s.queue=s.queue.filter(t=>t.origin!==c);
   }
   if(task.stage==='probe'||task.stage==='access'){
     if(!['held','help'].includes(row.kind))
       enqueue(s,[node(f.items[3].id,'return','回り道のあと、元の考え方を確認',c)]);
   }
   if(task.stage==='back'){
     const origin=task.origin;
     enqueue(s,reserve(s,origin,'fresh'));
   }
   if(row.limited&&!row.evidenceHold&&item.role==='anchor'){
     const contrast=f.items.find(x=>x.role==='probe'&&!x.limited&&!seen(s,x.id));
     if(contrast)s.offer={c,id,kind:'contrast',branch:node(contrast.id,'probe','ちがう ときも ためす',c)}
   }else if(!ok&&task.stage!=='back'){
     const follow=row.evidenceHold?null:nextBranch(c,item,value,row);
     const repeated=trail(s,c).filter(x=>x.kind==='wrong'&&!x.part).length>=2;
     const earlier=back[c];
     const branch=follow&&(!bank.exclusions||!seen(s,follow.id))?node(follow.id,item===combined?'isolate':row.kind==='held'?'access':'probe',row.kind==='held'?'読みやすい別の形で':'考え方を一つずつ確認',c):
       repeated&&earlier&&allowed(s,earlier)&&!seen(s,anchor(earlier))?
       node(anchor(earlier),'back','関係する前の内容を一つだけ',c):null;
     s.offer={c,id,branch,kind:row.kind,at:now};
   }else if(task.stage==='return'&&ok&&record(s,c)==='mixed'){
     s.offer={c,id,kind:'mixed',branch:null,at:now};
   }
   pauseIfNeeded(s);
   return row;
 }
 function decide(s,action,now=Date.now()){
   const o=s.offer;if(!o)throw Error('no_offer');
   const {c,branch}=o;
   if(action==='check'&&branch)enqueue(s,[branch]);
   else if(action==='learn'){
     const fresh=reserve(s,c,'repair');
     if(!fresh.length)throw Error('no_fresh_items');
     s.events.push({type:'practice',c,at:now, ...(bank.evidenceGate?{source:'pilot-example',review:3}:{})});s.lesson=c;s.queue=s.queue.filter(t=>t.origin!==c||t.stage==='back');
     enqueue(s,fresh);
   }else if(action==='later'){
     if(o.kind==='contrast'){s.offer=null;return}
     if(branch)s.focus.push(branch);
     else if(!(gradeLevel!==5&&['held','help'].includes(o.kind))&&!['probe','access'].includes(s.log.at(-1)?.stage))s.focus.push(...reserve(s,c,'fresh'));
   }else throw Error('action');
   s.offer=null;refresh(s);
 }
 function leaveLesson(s,now=Date.now()){
   if(!s.lesson)throw Error('no_lesson');
   s.events.push({type:'return',c:s.lesson,at:now});
   s.lesson=null;
   if(s.stopped)resume(s,s.mode);
 }
 function available(s,c){
   return allowed(s,c)&&!seen(s,anchor(c))&&!s.queue.some(r=>r.id===anchor(c));
 }
 function inspect(s,c){
   if(s.offer||s.lesson||!available(s,c))throw Error('not_available');
   resume(s);enqueue(s,[node(anchor(c),'manual','自分で選んだ内容を確認')]);
 }
 function request(s,id){
   if(s.lesson||!q(id)||!allowed(s,of.get(id))||s.offer||seen(s,id)||!rules.some(r=>r.omit===id))throw Error('invalid_request');
   s.bookmarks.push(id);resume(s);
   enqueue(s,[node(id,'audit','自分で選んだ確認')]);
 }
 // Opt-in, read-only snapshot. Only an intact consecutive independent pair
 // from this exact edition can postpone its own family. No graph propagation.
 function importHistory(s,source,now=Date.now()){
   if(s.log.length||s.history||source?.version!=='checkup/1'||!Array.isArray(source.answers))throw Error('history');
   s.history={recent:[],blocked:[],used:[],next:{}};
   const h=s.history;
   for(const c of families.keys()){
     if(!allowed(s,c))continue;
     const rows=source.answers.filter(r=>r?.code===c&&of.get(r.item)===c);
     if(!rows.length)continue;
     const recent=rows.filter(r=>Number.isFinite(r.at)&&r.at<=now&&now-r.at<days);
     h.used.push(...recent.map(x=>x.item));
     const [a,b]=recent.slice(-2),f=family(c);
     const clean=r=>r&&r.phase==='independent'&&r.result==='correct'&&!r.reason&&!r.component&&
       !q(r.item).choices&&(r.edition||0)===(q(r.item).edition||0);
     const pair=clean(a)&&clean(b)&&a.at<=b.at&&rows.at(-1)===b&&[f.items.slice(4,6),f.retryPair].some(p=>p?.[0]?.id===a.item&&p?.[1]?.id===b.item);
     if(pair&&(!config.repeatEvidence||(
       config.repeatEvidence.includes(c)&&f.items[4].id===a.item&&f.items[5].id===b.item&&
       a.at<b.at&&rows.every(r=>Number.isFinite(r.at)&&r.at<=now)&&
       recent.every(r=>!r.reason&&r.result==='correct'&&(r.edition||0)===(q(r.item).edition||0))
     ))&&!recent.some(r=>r.result!=='correct')){
       h.recent.push(c);h.next[c]=b.at+days;s.due[c]=b.at+days;
     }else if(rows.at(-1).result!=='correct')h.blocked.push(c);
   }
   // An old anchor by itself is not a fresh sample. Prefer its unseen replicate.
   s.broad=s.broad.flatMap(id=>{
     const c=of.get(id);
     if(h.recent.includes(c))return [];
     if(!h.used.includes(id))return [id];
     const alt=family(c).items[3].id;
     if(!h.used.includes(alt))return [alt];
     return reserve(s,c,'fresh').map(t=>t.id);
   });
   return h;
 }
 return {config,refresh,excluded,inspect,available,q,of,family,anchor,start,grade,plan,answer,decide,resume,status,decision,deferred,request,reserve,importHistory,leaveLesson};
}
