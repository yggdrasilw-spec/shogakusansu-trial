// Teacher-only inventory. Validate the trigger against the real graded record,
// not simply the equality of two numbers. No student history is read or written.
import {bank} from './catalog.mjs';
import {create,transition,equalValue} from '../checkup/engine.mjs';
import {fromHistory} from './neutral-routes.mjs';
import {supplements} from './neutral-probes.mjs';
export function inspectAnchors(source=bank){
 const list=[];
 for(const f of source.families){
   const q=f.items[0],p=Object.values(q.predictions??{});
   const gold=p.some(v=>equalValue(v,q.answer));
   const shared=p.some((v,i)=>p.slice(i+1).some(w=>equalValue(v,w)));
   if(!gold&&!shared)continue;
   const examples=[...new Set([q.answer,...p])].map(value=>{
     const s=transition(source,create(),'start',{code:f.code,revision:0},1000);
     const row=transition(source,s,'answer',{revision:s.revision,value},2000).answers[0];
     const suggestion=fromHistory(source,row);
     return {value,result:row.result,equalUnfinished:!!row.sameValue,matches:row.matches??[],reason:suggestion?.reason??null}
   });
   const pack=supplements[f.code],reasons=[...new Set(examples.map(x=>x.reason).filter(Boolean))];
   list.push({grade:f.grade,code:f.code,target:f.target,title:f.title,id:q.id,edition:q.edition??0,context:q.context,
     exampleAnswers:examples,reason:reasons.length===1?reasons[0]:null,
     contrasts:pack?.alternatives,checks:pack?.items.map(x=>({id:x.id,ask:x.ask,key:x.key,routes:x.routes})),
     infer:[],calibrated:false})
 }
 return list.sort((a,b)=>a.grade-b.grade||a.code.localeCompare(b.code))
}
if(process.argv.includes('--neutral-report'))console.log(JSON.stringify(inspectAnchors(),null,2));
export function teacherTable(){
 const headings={'possible-shortcut':'正答・別解可','shared-response':'誤答が共通','equal-unfinished':'同値・未完'};
 const out=['# 中立確認の対象一覧','',
 '初問の反応例。選択式は元の選択肢番号または値。リンクは教材点検用。二つの見方は別問を設計するための例で、本人の考えを決める根拠には使わない。正答はそのまま記録する。既存の確認問題を見たらこの追加組は勧めない。','',
 '|学年|系列と教材|初問|反応例|確認する理由|別問で比べる二つの見方|',
 '|---|---|---|---|---|---|'];
 for(const r of inspectAnchors()){
   const values=r.exampleAnswers.filter(x=>x.reason).map(x=>x.value).join(' または ');
   out.push('|'+[r.grade,'['+r.code+' '+r.title+'](neutral.html?code='+r.code+')',r.id,values,headings[r.reason],r.contrasts.join(' ／ ')].join('|')+'|')
 }
 return out.join('\n')+'\n'
}
if(process.argv.includes('--teacher-table'))process.stdout.write(teacherTable());
