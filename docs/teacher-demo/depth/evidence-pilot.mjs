import {statistics} from './stat-contrasts.mjs';
import {childPilot} from './choice-flow.mjs';

// Original ids still suppress repeat presentation. A new edition must not
// inherit a previous version's answers, option positions or causal matches.
import {reviewed} from './anchor-acceptance.mjs';
// Delayed/transfer forms must preserve the focus of the anchor. Earlier
// editions are still readable but cannot prove this narrower facet.
const replacements={
 KEEP6:['ふたつの さらが あるよ。たまの かずが かわらないのは どっち？',
  ['あの さら','いの さら'],2,'いは よせた だけ。あは 1こ へったね。',[['さら','したこと'],['あ','1こ とった'],['い','よせた だけ']]],
 KEEP7:['ボタン 10こを わに ならべたよ。ふやさず へらさず、2れつに したよ。ぜんぶで なんこ？',
  null,10,'どの ボタンも そのまま あるから 10こだよ。'],
 ATTRIBUTE5:['びんに いっぱい はいる みずを くらべたい。どれを つかう？',
  ['びんの ねだん','からの びんの おもさ','おなじ コップで いれた はいすう'],3,'おなじ りょうずつ いれて、いっぱいに なるまで なんばいか みるよ。'],
 ATTRIBUTE6:['どちらの なべに たくさん はいるかな。なにを くらべる？',
  ['いっぱいに した みずの かさ','なべの そこまでの ふかさ','とっての ながさ'],1,'ふかくても ほそい なべも あるね。いっぱいまで いれた みずで くらべよう。'],
 BOXPAREN6:['23まいから（□まい と 6まい）を とると、10まい のこりました。□は 何まい？',
  null,7,'とったのは 23−10で 13まい。13−6で 7まい。'],
 'G4B4REFLECT-6':['76−39 の答えを 47 としました。引いた分をもどして確かめる式は？',
  ['76＋39','47＋39','47−39'],2,'47に39をもどすと86。76にもどらないので見なおそう。正しくは37だよ。']
};
function replaceForm(q){
 const [prompt,labels,key,why,table]=replacements[q.id];
 const choices=labels?.map((_,i)=>String(i+1));
 const calc=q.id==='BOXPAREN6'?['sub',[13,6],'まい']:['balance',[10,0,0],'こ'];
 const [oracle,args,unit]=labels?['stated',[key],'']:calc;
 return {...q,context:prompt,edition:3,prompt,labels,choices,answer:String(key),oracle,args,unit,why,table,predictions:{}}
}

const covered=new Set(Object.keys(reviewed));
const diagrams={
 'G3B3SPHERE-2':[['形','上から','横から'],['ア','四角','四角'],['イ','円','四角'],['ウ','円','円']]
};
function revise(f,q,i){
 if(replacements[q.id])return replaceForm(q);
 const set=statistics[f.code];
 if(set){
  const [prompt,labels,why,table]=set.rows[i],key=set.order[i], [a,b]=set.wrong.map(String);
  const probe=i===0?{contrast:{[a]:2,[b]:3}}:{};
  return {...q,context:prompt,prompt,labels,why,table,answer:String(key),args:[key],
    ...(f.code==='G5B3ANALYZE'&&i===3?{scope:'component'}:{}),
    edition:3,predictions:i?{}:{H1:a,H2:b},...probe};
 }
 if(q.id==='KEEP2')return {...q,edition:3,context:'近づけて1個足す',
  prompt:'いしが 8こ。ちかくに よせた あと、もう 1こ いれたよ。いま なんこ？',
  args:[8,1,0],answer:'9',predictions:{},why:'よせても 8こ。1こ ふえたから 9こだよ。'};
 if(q.id==='G3B3SPHERE-2')return {...q,edition:3,context:'上と横から見た外の形',
  prompt:'箱と、立てた かんと、球が あります。球は どれ？',table:diagrams[q.id],
  labels:['ア','イ','ウ'],choices:['1','2','3'],answer:'3',args:[3],predictions:{H1:'2',H2:'1'},
  why:'イは 上からだけ 円。ウは 上からも 横からも 円だよ。'};
 // A right response compatible with a distractor is a correct answer,
 // but not sufficient evidence of the underlying strategy.
 const ties=Object.keys(q.predictions).filter(h=>q.predictions[h]===q.answer);
 if(!ties.length&&q.id!=='G3B3SPHERE-1')return q;
 const predictions=Object.fromEntries(Object.entries(q.predictions).filter(([k])=>!ties.includes(k)));
 const contrast=q.id==='KEEP1'?{'8':2}:q.id==='G3B3SPHERE-1'?{'1':2}:undefined;
 return {...q,predictions,limited:!!ties.length,...contrast?{contrast}:{}};
}
export function contrastBank(bank){
 return {...bank,families:bank.families.map(f=>!covered.has(f.code)?f:{
  ...f,items:f.items.map((q,i)=>revise(f,q,i)),practice:statistics[f.code]?.lesson||f.practice
 }),exclusions:workedBefore,evidenceGate};
}

// A support event must describe practice, not navigation. Match the arithmetic
// of the task, including copies with different ids. When the exact example
// isn't recorded, conservatively exclude the known examples for that family.
// KEEP: initial, added, removed. BOXPAREN: group removed, known part.
const operations={
 KEEP:{'keep-count/1':['4,0,0','7,0,0','6,1,0','8,0,1'],'keep-count/2':['5,1,0','9,0,1','8,0,0']},
 BOXPAREN:{'parentheses-box/1':['7,3','8,3','7,2','7,4'],'parentheses-box/2':['8,2','9,5','9,6']}
};
export function workedBefore(s,c,q){
 const routes=operations[c];
 if(!routes||!q?.args||q.choices)return false;
 const signature=q.args.join(',');
 return s.events.some(e=>{
  if(e.c!==c||e.type!=='practice'||e.source==='map-open')return false;
  if(e.source==='pilot-example'&&e.review===3)return false;
  if(Array.isArray(e.workedArgs)&&e.workedArgs.length===q.args.length&&e.workedArgs.every(Number.isSafeInteger))return e.workedArgs.join(',')===signature;
  // Both stages are reachable from a single link. Only use a narrower
  // filter when the completed stage itself was recorded.
  if(Object.hasOwn(routes,e.completedStage))return routes[e.completedStage].includes(signature);
  return Object.values(routes).some(xs=>xs.includes(signature));
 });
}
export function evidencePilot(bank,grade,graph){
 const api=childPilot(contrastBank(bank),grade,graph);
 return {...api,
 feedbackForm(row){
   const current=api.q(row.id);
   if((current.edition||0)===(row.edition||0))return current;
   return bank.families.find(f=>f.code===row.c)?.items.find(q=>q.id===row.id)||current
 },
 refresh(s){
   api.refresh(s);
   for(const r of s.log){
     if(!covered.has(r.c)||!['correct','wrong'].includes(r.kind))continue;
     const q=api.q(r.id);
     if(!q)continue;
     if((q.edition||0)!==(r.edition||0)){
       r.part=true;r.evidenceHold='different-edition';r.matches=[];
       if(s.log.at(-1)===r&&s.offer?.id===r.id)s.offer.branch=null;
     }else if(q.limited&&r.kind==='correct'){r.part=true;r.limited=true}
   }
   for(const c of Object.keys(s.due)){
     if(covered.has(c)&&s.log.filter(r=>r.c===c).slice(-2).some(r=>r.part))delete s.due[c];
   }
 },
 leaveLesson(s,now=Date.now()){
   const c=s.lesson;
   api.leaveLesson(s,now);
   if(covered.has(c)&&s.queue[0]?.stage==='repair'&&s.queue[0].origin===c)
     s.limit=s.used+s.queue.filter(t=>t.origin===c&&t.stage==='repair').length;
 },
 decide(s,action,now=Date.now()){
   const selected=action==='check'&&s.stopped&&covered.has(s.offer?.c)&&s.offer?.branch;
   api.decide(s,action,now);
   // A choice after a one-question map check explicitly requests this probe.
   if(selected&&s.queue.some(t=>t.id===selected.id)){
     s.stopped=false;s.used=0;s.spent=0;s.limit=1;
   }
 }}
}

// All listed practice payloads are local and versioned. No claim about
// an external lesson on a link click or on an unrecognised practice log.
function reviewedWorkedExample(e,code){
 return e.source==='map-support'&&e.review===3&&
   reviewed[code].routes.includes(e.completedStage)&&Array.isArray(e.workedArgs)&&
   e.workedArgs.every(Number.isSafeInteger)&&
   !!operations[code]?.[e.completedStage]?.includes(e.workedArgs.join(','))
}
export function evidenceGate(s,f,item){
 if(item.id.startsWith('REVIEW-'))return 'review-only';
 if(!covered.has(f.code))return null;
 const events=s.events.filter(e=>e.type==='practice'&&e.c===f.code&&e.source!=='map-open');
 if(!events.length)return null;
 if(workedBefore(s,f.code,item))return 'possible-repeat';
 const i=f.items.findIndex(q=>q.id===item.id)+1;
 if(![5,6,7].includes(i))return 'not-independent';
 // Explicitly reviewed replacements for formerly different facets.
 const revised=item.edition===3&&(replacements[item.id]||
    ['G5B3CYCLE','G5B3ANALYZE'].includes(f.code)&&item.why);
 if(!revised&&!reviewed[f.code].sameFacet.includes(i))return 'different-facet';
 if(f.items[i-1].edition!==item.edition||item.target!==f.target)return 'different-edition';
 if(events.some(e=>!(e.source==='pilot-example'&&e.review===3)&&
  !reviewedWorkedExample(e,f.code)))return 'needs-content-review';
 return null;
}
