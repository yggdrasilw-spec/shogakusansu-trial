import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank} from './checkup/batches.mjs';

export function coverage(bank,db,pack,{all=false}={}) {
  const active=new Set(db.nodes.filter(n=>n.active&&n.kind==='concept').map(n=>n.id));
  const families=new Map(bank.families.map(f=>[f.target,f]));
  const targets=new Set(families.keys());
  const tested=new Set(bank.families.flatMap(f=>f.items.map(q=>q.target)));
  const association=new Set(bank.families.map(f=>f.related));
  if(bank.source!==db.version || [...targets,...tested,...association].some(id=>!active.has(id))) {
    throw Error('Bank version or concept IDs do not match the database');
  }
  const direct=Object.values(pack.topics);
  const rows=[...active].map(id=>{
    const topics=direct.filter(t=>t.owner===id);
    const grades=[...new Set(topics.map(t=>t.grade))].sort((a,b)=>a-b);
    const outgoing=db.edges.filter(e=>e.source===id&&active.has(e.target));
    const dependencies=type=>new Set(outgoing.filter(e=>e.type===type&&!targets.has(e.target)).map(e=>e.target)).size;
    return {
      id,
      grade:grades.length===1?grades[0]:null,
      mapped_grades:grades.join(','),
      diagnostic_scope:families.has(id)?(families.get(id).grade===null?'cross-grade':'grade'):'',
      grade_mapping:!grades.length?'unmapped':grades.length===1?'single-grade':'cross-grade',
      label:topics.map(t=>t.label).join('／'),
      trial_topics:topics.map(t=>t.id).join(','),
      evidence:targets.has(id)?'family-target':tested.has(id)?'contrast-only':'no-item',
      linked_practice:association.has(id),
      hard_dependents:dependencies('hard'),
      bridge_neighbors:dependencies('bridge'),
    };
  });
  // Grade-balanced queues. Within each grade, use mapped direct hard edges first.
  // Bridge is only a tie-break. Missing grade is left for separate verification.
  const compare=(a,b)=>(b.evidence==='contrast-only')-(a.evidence==='contrast-only') ||
    b.hard_dependents-a.hard_dependents||b.bridge_neighbors-a.bridge_neighbors||a.id.localeCompare(b.id,'en');
  const groups=Map.groupBy(rows.filter(r=>r.evidence!=='family-target'),r=>r.grade);
  for(const group of groups.values()) group.sort(compare);
  const order=[1,2,3,4,5,6,null];
  const gapRows=Array.from({length:Math.max(...[...groups.values()].map(g=>g.length),0)},
    (_,i)=>order.flatMap(grade=>{
      const row=groups.get(grade)?.[i];
      return row?[{priority_within_grade:i+1,...row}]:[];
    })).flat();
  if(!all)return gapRows;
  const covered=rows.filter(r=>r.evidence==='family-target').sort((a,b)=>a.grade-b.grade||a.id.localeCompare(b.id,'en'));
  return [...covered.map(r=>({priority_within_grade:null,...r})),...gapRows];
}

if(process.argv[1]&&pathToFileURL(path.resolve(process.argv[1])).href===import.meta.url) {
  const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
  const [dbRoot,output]=process.argv.slice(2).filter(arg=>arg!=='--gaps');
  const db=read(path.join(dbRoot||process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
  const bank=read(new URL('./checkup/bank.json',import.meta.url));
  const pack=read(process.env.CHECKUP_PUBLICATION_ROOT
    ?path.join(process.env.CHECKUP_PUBLICATION_ROOT,'browser-pack.json')
    :new URL('../docs/browser-pack.json',import.meta.url));
  const grade3=grade3BatchFiles.map(file=>read(new URL('./checkup/'+file,import.meta.url)));
  const rows=coverage(withPublishedBank(bank,grade3,upperBatchFiles.map(file=>read(new URL('./checkup/'+file,import.meta.url)))),db,pack,{all:!process.argv.includes('--gaps')});
  const fields=Object.keys(rows[0]||{id:''});
  const tsv=[fields.join('\t'),...rows.map(r=>fields.map(k=>String(r[k]??'').replace(/[\t\r\n"]/g,' ')).join('\t'))].join('\n')+'\n';
  if(output) fs.writeFileSync(output,tsv,'utf8');
  else process.stdout.write(tsv);
}
