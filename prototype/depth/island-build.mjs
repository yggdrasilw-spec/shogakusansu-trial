// Keep routes tied to the actual player. Read literal fields only, never run page script.
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import links from '../../docs/sansu-db-links.js';
import {resolvedPracticeStep} from '../checkup/batches.mjs';
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const sources=()=>({
 html:file('../../docs/tutor-lab/index.html'),
 tsv:file('../../tutor-lab/LECTURE-COVERAGE.tsv')
});
export function register({html,tsv}=sources()){
 const sets=new Map(bank.families.map(f=>[f.target,[]])),titles=new Map();
 const series=html.split('const shows=[')[1]?.split('].map(([id,concept,')[0];
 if(!series||!series.trim())throw Error('missing player catalogue');
 for(const line of series.trim().split(/\r?\n/)){
   if(!line.trim()||line.trim().startsWith('//'))continue;
   const match=line.trim().match(/^\[\s*['"]([a-z0-9_-]+)['"],\s*['"]([a-z0-9_-]+)['"],\s*['"]([^'"]+)['"],\s*['"]([^'"]+)['"]/);
   if(!match)throw Error('unknown catalogue layout '+line.slice(0,42));
   const [,id,concept,title,sub]=match;
   if(titles.has(id)||!sets.has(concept))throw Error('ambiguous or unregistered '+id);
   titles.set(id,title+' ・ '+sub);sets.get(concept).push(id)
 }
 if(tsv){
   const seen=new Set();
   for(const row of tsv.trim().split(/\r?\n/).slice(1)){
     const cols=row.split('\t'),concept=cols[0];
     const declared=(cols[9]||'').split(/\s*／\s*/).filter(Boolean);
     if(seen.has(concept)||JSON.stringify(declared)!==JSON.stringify(sets.get(concept)))throw Error('check lecture coverage for '+concept);
     seen.add(concept)
   }
   if(seen.size!==sets.size)throw Error('incomplete inventory')
 }
 const rows={};
 for(const f of bank.families){
   const r=rows[f.code]={};
   const direct={...{"KEEP":"keep-count/1","ATTRIBUTE":"what-measure/1","BOXPAREN":"parentheses-box/1","G4B4REFLECT":"subtraction-check/1","G5B3CYCLE":"stat-study-steps/1","G5B3PROBLEM":"stat-questions/1","G5B3PLAN":"fair-study-plan/1","G5B3ANALYZE":"stat-record-analysis/1","G4B2REASON":"rounding/15","G3B3SPHERE":"circle/8","PARTS":"group/4","SHAREEQ":"share-equally/1","UNITPACK":"make-units/1","ADDEST":"g2-add-estimate/1","G3B3EXPR":"grade-three-operations/2","G3B3UNDO":"grade-three-operations/1","G4B3POS":"solid-space/8","G6AXIS":"shape-symmetry/2","G6SYM":"shape-symmetry/7","SHIFT":"multiply/9","G3B3EST":"grade-three-operations/4","G4B2DIVPROP":"division-column/11","G4B4FORM":"g4-buy-now/1","G4B4MODEL":"g4-every-box/1","FEATURE":"solid/2","EDGES":"review/3","RANGESEL":"g2-number-range/1","G3B3MODEL":"multiply/2","G4B4EXPLAIN":"concept-bridges/1","G5B2MEASURE":"unit-speed/10","G4B2RELATED":"multiples/1","G3B2REL":"times-comparison/3","G4PART":"multiples/10","G5B4EXPRREAD":"simple-proportion/9","G5B3DIAM":"circle-perimeter/6","G6PROP":"proportional-change/3"},ADDSWAP:'g2-inverse-parts/1',G3B2KM:'measure-length/6'}[f.code];
   const primary=links.gradeOneGoal?.(f.code,f.target);
   const topic=primary?.topic||f.topic;
   const step=primary?.step || (direct?links.exerciseSteps.find(([id,,...topics])=>id===direct&&topics.includes(f.topic)):resolvedPracticeStep(f,links));
   if(step&&links.exerciseSteps.some(([id,,...topics])=>id===step[0]&&topics.includes(topic))){
     const url=new URL(links.appUrl(step[0],topic));
     url.searchParams.set('via','map');r.practice=[url.href,step[1]]
   }
   if(primary&&r.practice){
     if(!titles.has(primary.lecture))throw Error('unknown related lecture '+primary.lecture);
     r.goal=primary.topic;
     r.related=[primary.lecture,titles.get(primary.lecture)];
   }
   const films=sets.get(f.target);
   if(films.length){r.films=films;r.names=films.map(x=>titles.get(x))}
 }
 return rows
}
export const serialize=rows=>'{\n'+Object.entries(rows).map(([k,v])=>'  '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n';

export const total=rows=>Object.values(rows).reduce((s,x)=>s+(x.films?.length||0),0);
if(process.argv.includes('--write')||process.argv.includes('--check')){
 const next=register();
 const old=JSON.parse(file('island-links.json'));
 const count=total(next);
 if(count<total(old))throw Error('refusing to silently remove registered lectures');
 const encoded=serialize(next);
 if(process.argv.includes('--write'))writeFileSync(new URL('island-links.json',import.meta.url),encoded);
 else if(serialize(old)!==encoded)throw Error('stale learning map');
 console.log('map lectures',count,'concepts with explanations',Object.values(next).filter(x=>x.films).length)
}
