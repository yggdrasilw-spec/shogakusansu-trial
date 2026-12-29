import fs from 'node:fs';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank} from '../checkup/batches.mjs';
import {evidenceForItem,chooseProbe,equalValue} from '../checkup/engine.mjs';
import {groups,split,prefix,order} from './order.mjs';
import {rules,Q,back,extras} from './q.mjs';
const file=p=>new URL(p,import.meta.url);
const read=p=>JSON.parse(fs.readFileSync(file(p),'utf8'));
const get=f=>read('../checkup/'+f);
export const bank=withPublishedBank(get('bank.json'),grade3BatchFiles.map(get),upperBatchFiles.map(get));
const fam=bank.families;
const items=f=>[...f.items,...(f.retryPair||[])];
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const source=process.argv[2]||file('../../../shogakusansuDB/concept-map/index.json');
 const bytes=fs.readFileSync(source),db=JSON.parse(bytes);
 const byTarget=new Map(fam.map(f=>[f.target,f.code])), active=db.nodes.filter(n=>n.active&&n.kind==='concept');
 assert.equal(active.length,260);assert.equal(byTarget.size,260);
 assert(active.every(n=>byTarget.has(n.id)));
 const pack=read('../../docs/browser-pack.json');
 const topics=Object.values(pack.topics);
 assert.equal(topics.length,281);assert(topics.every(t=>byTarget.has(t.owner)));
 const codes=new Map(fam.map(f=>[f.code,f]));
 const strand={};
 for(const [grade,row] of Object.entries(groups))for(const [k,l] of Object.entries(row))for(const code of split(l)){
   assert(!strand[code],code);strand[code]=k;
   assert.equal(codes.get(code).grade,grade==='extra'?null:+grade);
 }
 assert.equal(Object.keys(strand).length,260);
 const itemRows=fam.flatMap(f=>items(f).map(q=>({id:q.id,code:f.code,role:q.role,edition:q.edition||0,
   access:q.choices?'choice':q.format,component:!!q.component,related:evidenceForItem(q.id)||null,
   target:q.target,predictions:q.predictions||{},samePrediction:q.predictions?.H1!=null&&q.predictions?.H2!=null&&equalValue(q.predictions.H1,q.predictions.H2),collision:Object.entries(q.predictions||{}).filter(([,v])=>equalValue(v,q.answer)).map(([k])=>k)})));
 const scope=Array.from({length:6},(_,i)=>i+1).flatMap(grade=>[false,true].map(cumulative=>{
   const list=order(grade,cumulative),quick=prefix(grade,cumulative);
   assert.equal(list.length,fam.filter(f=>f.grade&&(cumulative?f.grade<=grade:f.grade===grade)).length);
   assert.equal(new Set(quick.slice(0,5).map(c=>strand[c])).size,5);
   for(const c of quick){assert(Q[c],c);assert(codes.get(c).grade<=grade)}
   return {grade,cumulative,quick:quick.map(c=>codes.get(c).items[0].id),queue:list,firstStop:5,limit:quick.length};
 }));
 const edges=db.edges.filter(e=>byTarget.has(e.source)&&byTarget.has(e.target));
 const graph=fam.map(f=>{
   const q=f.items[0],incoming=edges.filter(e=>e.target===f.target);
   return {code:f.code,concept:f.target,grade:f.grade,strand:strand[f.code],title:f.title,
     topics:topics.filter(t=>t.owner===f.target).map(t=>t.id),practice:f.stage||null,
     incoming:incoming.map(e=>[byTarget.get(e.source),e.type,e.min_state||null]),
     hypotheses:f.hypotheses||f.models||[],primary:q.id,refute:f.items[3].id,confirm:f.items.slice(4,6).map(x=>x.id),later:f.items[6].id,
     probes:Object.fromEntries(Object.entries(q.predictions||{}).map(([h,x])=>[h,f.code==='F'&&equalValue(x,'2/5')?'F2':chooseProbe(f,x)?.id||null])),
     reviewedBack:back[f.code]||null};
 });
 const matrix=Object.entries(Q).map(([code,q])=>{
   const f=codes.get(code),a=f.items[0];
   return {id:a.id,code,target:f.target,...q,choices:a.choices?.length||0,observation:f.hypotheses||f.models,
     legacyEvidence:evidenceForItem(a.id)||null,potential:rules.filter(r=>r.need.includes(a.id)).map(r=>r.id)};
 });
 const collisions=itemRows.filter(i=>i.collision.length);
 for(const row of matrix)row.indistinguishable=collisions.find(i=>i.id===row.id)?.collision||[];
 const meta={samePrediction:itemRows.filter(i=>i.samePrediction).length,collisions:collisions.length,anchorCollisions:collisions.filter(i=>i.role==='anchor').map(i=>i.id),source:createHash('sha256').update(bytes).digest('hex'),nodes:graph.length,topicCount:topics.length,
   linked:graph.filter(g=>g.topics.length).length,edges:edges.length,rawEdges:db.edges.length,questions:itemRows.length,
   anchors:matrix.length,approvedRelated:itemRows.filter(i=>i.related).length,calibrated:false};
 assert.equal(new Set(itemRows.map(i=>i.id)).size,itemRows.length);
 for(const [name,obj] of Object.entries({'catalog.json':{meta,graph,scope},'items.json':itemRows,'matrix.json':{matrix,rules,extras}}))
   fs.writeFileSync(file(name),JSON.stringify(obj)+'\n');
 const out=['学年範囲\t位置\t領域\t系列\t概念\t初問\t仮説1\t仮説2\t反証再現\t別問\t後日\t直接対応教材\t候補扱い'];
 const lookup=new Map(graph.map(r=>[r.code,r]));
 for(const row of scope)row.queue.forEach((c,i)=>{
   const v=lookup.get(c);
   out.push([row.grade+(row.cumulative?'まで':'のみ'),i+1,v.strand,c,v.concept,v.primary,v.probes.H1,v.probes.H2,v.refute,v.confirm.join(' '),v.later,v.topics.join(' '),i<row.limit?'横断':'精密候補'].join('\t'));
 });
 fs.writeFileSync(file('order.tsv'),out.join('\n')+'\n');
 const table=['初問\t確認する問い\t想定経路の技能\t別解や近道\t未確認\t同じ数になる仮説\t省略候補ルール'];
 for(const a of matrix)table.push([a.id,codes.get(a.code).title,a.need.join('・'),a.alternative,a.excluded,a.indistinguishable.join(',')||'—',a.potential.join(',')||'なし'].join('\t'));
 fs.writeFileSync(file('matrix.tsv'),table.join('\n')+'\n');
 const list=['# 横断する順番（案）','','先頭5問で各領域に触れ、休憩や精密確認に入れる。残りは余力があるとき。表の数字は出題枠。保留があれば未確認のまま残す。'];
 for(const row of scope)list.push('','## 小'+row.grade+(row.cumulative?'まで':'のみ')+'　候補 '+row.queue.length+' 系列','',...row.quick.map((id,i)=>{const v=graph.find(r=>r.primary===id);return (i+1)+'. '+v.strand+'　'+v.title+'　`'+id+'`'}));
 fs.writeFileSync(file('order-summary.md'),list.join('\n')+'\n');
 console.log(meta,scope.map(x=>x.queue.length));
}
