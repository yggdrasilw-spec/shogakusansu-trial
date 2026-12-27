import fs from 'node:fs';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from '../docs/checkup/batches.mjs';
const read=name=>JSON.parse(fs.readFileSync(new URL('../docs/'+name,import.meta.url),'utf8'));
const pack=read('browser-pack.json');
const terms=/(?:囲[むみもっめ]|丸[でを]く|まる[でを]かこ|かこ[むみもっめ])/u;
const out=(...columns)=>console.log(columns.map(value=>String(value??'').replace(/\s+/g,' ')).join('\t'));
out('surface','content_id','concept_id','prompt_rows','guidance_hits','explanation_rows','representative');
for(const t of Object.values(pack.topics)){
 const rows=read(t.pool.url).rows;
 const prompt=rows.filter(r=>terms.test(r.prompt));
 const explanation=rows.filter(r=>terms.test(JSON.stringify([r.worked_steps,r.storyboard])));
 const guidance=+terms.test(t.guidance);
 if(prompt.length||explanation.length||guidance)out('practice',t.id,t.owner,prompt.length,guidance,explanation.length,
  prompt[0]?.semantic_fingerprint||explanation[0]?.semantic_fingerprint||'guidance');
}
const ck=file=>read('checkup/'+file);
const bank=withPublishedBank(ck('bank.json'),grade3BatchFiles.map(ck),upperBatchFiles.map(ck));
for(const f of bank.families){
 const items=f.items.filter(q=>terms.test(q.prompt));
 if(items.length||terms.test(f.practice))out('checkup',f.code,f.target,items.length,+terms.test(f.practice),0,items.map(i=>i.id).join(',')||'practice-guidance');
}
const ui=fs.readFileSync(new URL('../docs/relearning-ui.js',import.meta.url),'utf8');
for(const line of ui.split('\n').filter(l=>/^ '([a-z0-9-]+)':\{cue:/.test(l)&&terms.test(l))){
 const id=/^ '([^']+)'/.exec(line)[1];
 out('example',id,pack.topics[id]?.owner,0,+terms.test(line.split('frames:')[0]),+terms.test(line.split('frames:')[1]||''),'worked example');
}
