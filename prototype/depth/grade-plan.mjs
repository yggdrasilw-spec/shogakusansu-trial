import fs from 'node:fs';
import {bank} from './catalog.mjs';
import {tracks,combined,review} from './courses.mjs';
import {Q} from './q.mjs';
import {pilot} from './engine.mjs';
import assert from 'node:assert/strict';
const source=path=>new URL(path,import.meta.url);
const {graph}=JSON.parse(fs.readFileSync(source('catalog.json')));
const p=pilot(bank,3),time=1800000000000;
const reviewed=Object.entries(review).map(([code,[needs,other,excluded,contrast]])=>{
 const row=graph.find(n=>n.code===code);
 assert(row&&!Q[code]);
 const anchor=p.q(row.primary);
 return {code,grade:row.grade,id:row.primary,concept:row.concept,title:row.title,needs,other,excluded,contrast,
  answer:anchor.answer,predictions:anchor.predictions,probe:row.probes,confirmation:row.confirm};
});
const order=[
 ['P1', '話や数が読めずに止まる・教具を使って戻る','SHAREEQ PARTS PICTEQ EQSCENE NCMP TWOFORM WORDOP EQSETS UNITPACK MULEX MULREAD TRADE10 LENUNIT CAPUNIT G3B2REL G3B3UNDO G3B3MODEL G3FUNIT G3DMEAN G3B3BARMAKE G3B2KM G3B2GKG'],
 ['P2', '上級でも頻用する位・単位・等値・関係','G3DECOP G3B2TENTH G3FCMP G3FWHOLE G4B2DECOPS G4B3INVAR G4FRACFORM G4B2RELATED G4B2AREA G5DIVMEAN G5MULMEAN G5FEQ G5B3FRACDEC G5B4PERAREA G6LETTER'],
 ['P3', '未確認に残る領域・代表から遠い接続を点検','G3B3SPHERE G3B2TRI G4B3NET G4LINEPAIR G5B3NET G5B4CAP G6DOT G6REP G6CRIT']
];
const pending=graph.filter(x=>!Q[x.code]&&!review[x.code]).map(x=>{
 const tier=order.find(([, ,codes])=>codes.split(' ').includes(x.code));
 return {code:x.code,grade:x.grade,id:x.primary,tier:tier?.[0]||'未順位',reviewed:false};
});
const probes=[
 ['すべて一致',{}],['読みづらい',{'G3B3TICKS-1':'reading'}],['入力に困る',{'G3BAR-1':'input'}],
 ['棒が違う',{'G3BAR-1':'14'}],['幅を答える',{[combined.id]:'5'}],['段を数えた',{[combined.id]:'3'}],
 ['推測を申告',{[combined.id]:'guess'}],['一見一致して幅に穴',{},'G3B3BARSCALE-1']
];
const runs=probes.map(([name,answers,blind])=>{
 const s=p.start(false,'wide',time);
 s.experimental=true; // Preserve the counterexamples for the research policy.
 for(let i=0;i<45;i++){
  if(s.offer)p.decide(s,'later',time);
  if(s.stopped||!p.plan(s,time))p.resume(s,'fine');
  const t=p.plan(s,time);if(!t)break;
  const v=answers[t.id],reason=['guess','input','reading'].includes(v)?v:'';
  p.answer(s,t.id,reason?p.q(t.id).answer:v??p.q(t.id).answer,reason,time,10)
 }
 const deferred=p.deferred(s,time).map(r=>r.omit);
 return {name,path:s.log.map(x=>x.id),count:s.log.length,deferred,missed:blind&&deferred.includes(blind)?blind:null,
   firstOffer:s.log.findIndex(r=>r.kind!=='correct')+1||null};
});
const json={version:'g3-pilot/1',calibrated:false,tracks,combined,reviewed,priority:order.map(([id,why])=>({id,why})),pending,runs};
fs.writeFileSync(source('grade-plan.json'),JSON.stringify(json,null,2)+'\n');
const tsv=['学年\t系列\t初問\t名称\t要求\t別解\t未確認\t誤答の反証案'];
for(const r of reviewed)tsv.push([r.grade,r.code,r.id,r.title,r.needs,r.other,r.excluded,r.contrast].join('\t'));
fs.writeFileSync(source('added.tsv'),tsv.join('\n')+'\n');
console.log(Object.fromEntries(['P1','P2','P3','未順位'].map(k=>[k,pending.filter(p=>p.tier===k).length])));
for(const r of runs)console.log(r.name,r.count,r.deferred.join(','),r.missed);
console.log(runs[0].path.join(' '));
