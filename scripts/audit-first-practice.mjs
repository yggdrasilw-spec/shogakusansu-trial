import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url)));
const pack=read('../docs/browser-pack.json');
const db=JSON.parse(fs.readFileSync(process.argv[2]));
const active=new Set(db.nodes.filter(node=>node.active&&node.kind==='concept').map(node=>node.id));
const ui=fs.readFileSync(new URL('../docs/relearning-ui.js',import.meta.url),'utf8');
const examples=new Set([...ui.matchAll(/^ '([a-z0-9-]+)':\{cue:/gm)].map(m=>m[1]));
const grade=process.argv.includes('--g2')?2:process.argv.includes('--g3')?3:process.argv.includes('--g4')?4:process.argv.includes('--g5')?5:process.argv.includes('--g6')?6:null;
if(grade){
 console.log('topic_id\tconcept_id\ttrial_prerequisites\tdb_hard_prerequisites\tpractice_resource\tfirst_hint');
 for(const t of Object.values(pack.topics).filter(topic=>topic.grade===grade)){
  const row=ui.split('\n').find(line=>line.startsWith(" '"+t.id+"':{"))||'';
  const cue=/cue:'([^']*)'/.exec(row)?.[1];
  const step=/step:'([^']*)'/.exec(row)?.[1];
  const hard=db.edges.filter(edge=>edge.type==='hard'&&edge.target===t.owner).map(edge=>edge.source).sort();
  console.log([t.id,t.owner,t.prerequisites.join(','),hard.join(','),
   step?'さんすうひとつずつ:'+step:cue?'算数ステップ:個別見本':'未対応',cue||'—'].join('\t'));
 }
 process.exit(0);
}

const owners=new Set();
const rows=pack.topic_order.map(id=>{
 const t=pack.topics[id];
 owners.add(t.owner);
 const pool=read('../docs/'+t.pool.url).rows;
 assert.equal(pool.length,t.pool.rows,id);
 const works=pool.filter(r=>r.worked_steps?.length).length;
 const diagrams=pool.filter(r=>r.storyboard?.frames?.length).length;
 const visual=pool.filter(r=>r.prompt.includes('図データ：')).length;
 const hasConcrete=/置|動|つま|書|線|丸|ます|数え|そろ|指|囲|配|並|目盛/.test(t.guidance);
 const priority=examples.has(id)?'implemented':t.grade===1?'next-g1':t.grade===2?'next-g2':'later';
 return [id,t.owner,t.grade??'',pool.length,works,diagrams,visual,hasConcrete?'action-words':'manual-review',
   priority,t.guidance.replace(/\s+/g,' '),pool[0].semantic_fingerprint].join('\t');
});
assert.equal(rows.length,281);
assert.equal(active.size,260);
console.error("DB-only:",[...active].filter(id=>!owners.has(id)));
assert.equal([...owners].filter(id=>!active.has(id)).length,0);
console.log(['topic','concept','grade','pool_rows','worked_rows','storyboard_rows','diagram_rows','guidance_screen','priority','existing_guidance','representative_fingerprint'].join('\t'));
console.log(rows.join('\n'));
