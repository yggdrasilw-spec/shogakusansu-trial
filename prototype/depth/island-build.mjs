// Read-only bridge to the existing topic / tutor registers. Run after integrating a lecture batch.
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import links from '../../docs/sansu-db-links.js';
import {resolvedPracticeStep} from '../checkup/batches.mjs';
const file=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const coverage=new Map(file('../../tutor-lab/LECTURE-COVERAGE.tsv').trim().split(/\r?\n/).slice(1).map(r=>{
 const cols=r.split('\t');return [cols[0],cols[9]?.split(/\s*／\s*/).filter(Boolean)||[]]
}));
const html=file('../../docs/tutor-lab/index.html');
export function register(){
 const rows={};
 for(const f of bank.families){
   const r=rows[f.code]={};
   const step=resolvedPracticeStep(f,links);
   if(step&&links.exerciseSteps.some(([id,,...topics])=>id===step[0]&&topics.includes(f.topic))){
     const url=new URL(links.appUrl(step[0],f.topic));
     url.searchParams.set('via','map');r.practice=[url.href,step[1]]
   }
   if(!coverage.has(f.target))throw Error(f.code);
   for(const film of coverage.get(f.target)){
     if(!/^[a-z0-9_-]+$/.test(film)||!new RegExp("['\"]"+film+"['\"]\\s*,\\s*['\"]"+f.target+"['\"]").test(html))throw Error(film);
     (r.films??=[]).push(film)
   }
 }
 return rows
}
export const serialize=rows=>'{\n'+Object.entries(rows).map(([k,v])=>'  '+JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n';
if(process.argv.includes('--write'))writeFileSync(new URL('island-links.json',import.meta.url),serialize(register()));
