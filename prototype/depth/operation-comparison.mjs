// Question and feedback clock as in scenario.mjs. No child observations.
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {samples,choose,markDifference,differences} from './operation-samples.mjs';
import {study} from './scenario.mjs';
const graph=JSON.parse(readFileSync(new URL('catalog.json',import.meta.url))).graph;
const now=1800000000000;
const seconds=q=>(q.choices?18:q.format==='fraction'?42:26)+(q.prompt.length>=44?10:0);
const policies=['stop5','six','fill-gap','all'];
export function compare(){
 const results=[];
 for(const g of [4,5,6])for(const until of [false,true]){
   const p=childPilot(bank,g,graph);
   const targets=samples(p.start(until)).filter(x=>x.state!=='outside');
   for(const policy of policies)for(const pace of [.65,1,1.8])for(const sample of targets)for(const condition of ['wrong','hold','guess','help','clean']){
     const a=p.start(until,'wide',now),path=[];
     let elapsed=0;
     const add=sec=>elapsed+=Math.round(sec*pace);
     function ask(id){
       const other=id==='diff-a';
       const q=other?{...differences[0],format:'fraction'}:p.q(id);
       const probe=id===sample.id;
       const reason=probe?({hold:'reading',guess:'guess',help:'support'}[condition]||''):'';
       const value=reason?'':probe&&condition==='wrong'?q.format==='fraction'?'1/99':'999':q.answer;
       add(reason?12:seconds(q));
       const row=other?markDifference(a,value,reason):p.answer(a,id,value,reason,now+elapsed*1000);
       path.push({id,kind:row.kind,at:elapsed});
       add(row.kind==='correct'?6:10);
       // Stop at the first intervention, including an access issue.
       return row.kind==='correct'
     }
     let keep=true;
     while(keep&&p.plan(a,now))keep=ask(p.plan(a,now).id);
     const recommendation=p.calculation(a);
     const todo=policy==='all'?[...targets].sort((x,y)=>Number(y.id===recommendation?.id)-Number(x.id===recommendation?.id)):
       policy==='stop5'||policy==='fill-gap'&&samples(a).some(x=>x.state==='correct')?[]:[recommendation];
     for(const x of todo){
       if(!keep||!x||path.some(y=>y.id===x.id))continue;
       add(5);choose(p,a,x.id);
       if(!x.standalone&&p.plan(a,now)?.id!==x.id)throw Error('order');
       keep=ask(x.id)
     }
     const spot=path.findIndex(x=>x.id===sample.id);
     results.push({g,scope:until?'through':'year',policy,pace,op:sample.op,condition,asked:path.length,seconds:elapsed,
       first:spot===-1?0:spot+1,signal:spot===-1?'unseen':path[spot].kind,offerSec:spot===-1?0:path[spot].at,
       direct:samples(a).filter(x=>['correct','wrong'].includes(x.state)).length,mastery:p.summary(a,now).mastered.length,
       path:path.map(x=>x.id).join(' ')})
   }
 }
 return results
}
export function aggregate(rows){
 const all=[];
 for(const g of [0,4,5,6])for(const policy of policies)for(const pace of [.65,1,1.8]){
   const set=rows.filter(x=>(!g||x.g===g)&&x.policy===policy&&x.pace===pace);
   const wrong=set.filter(x=>x.condition==='wrong'),clean=set.filter(x=>x.condition==='clean');
   // Weight each grade/scope once, independent of number of nominated targets.
   const unique=[...new Map(clean.map(x=>[x.g+x.scope,x])).values()];
   const range=k=>[Math.min(...unique.map(x=>x[k])),Math.max(...unique.map(x=>x[k]))].join('–');
   const hits=wrong.filter(x=>x.first);
   all.push({grade:g||'4-6',policy,pace,cleanN:range('asked'),seconds:range('seconds'),targets:wrong.length,exposed:hits.length,
     missed:wrong.length-hits.length,latestOfferSec:hits.length?Math.max(...hits.map(x=>x.offerSec)):'-'})
 }
 return all
}
export const tsv=rows=>[Object.keys(rows[0]),...rows.map(x=>Object.values(x))].map(row=>row.join('\t')).join('\n')+'\n';
if(process.argv.includes('--compare')){
 const set=compare(),agg=aggregate(set);
 console.table(agg.filter(x=>x.pace===1&&x.grade==='4-6'));
 writeFileSync(new URL('./operation-results.tsv',import.meta.url),tsv(agg));
 const old=study(childPilot).runs.filter(x=>x.profile==='arithmetic'&&x.pace==='mid');
 console.log('original 12, missed at block and after chosen exercise',old.filter(r=>!r.earlyCalc&&r.incorrect.n>r.firstStop.n).length,old.filter(r=>r.earlyCalc&&r.incorrect.n>6).length)
}
