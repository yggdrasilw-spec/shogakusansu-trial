import {prefix,groups} from './order.mjs';
import {DAY,equalValue,observation,rational} from '../checkup/engine.mjs';
import {supplements} from './neutral-probes.mjs';

// The teacher-facing rule names are never included in a student card.
const anchors={
 NCOUNT:['黒い丸4個の数','一目で4と認識できる','一対一操作、0、数の保存'],
 ALIGN:['起点の異なる長さの選択','目で見積もる、二択','同じ単位の反復やものさし'],
 FEATURE:['机に平面が接する物の数','球だけを除外','筒を寝かせた接地と面の個数'],
 PICT:['指定行の丸の個数','行を位置で覚える','分類や表の作成'],
 MATCH:['一つずつ対応した残り','7−4で直接計算','実際の一対一操作'],
 PLACE:['十の空位を含む305の合成','聞いた数字を並べる','NEARHの100の次や十進交換'],
 TRIQUAD:['向きの違う三角形を数える','形全体で照合','開いた図形、辺と頂点'],
 CAPCAL:['LとdLの加算','2と4を並べて24としても通る','REPEAT、CAPMATCHの異単位比較'],
 CHARTCOPY:['二群の表と図の照合','片方の行だけで消去可能','表作成、目盛りと作図'],
 ADDUNDO:['増加前の数','11から引く、または足し上げる','XGEXPRの□の位置と自作式'],
 DFACT:['32÷8の商','九九の記憶','KUKU全段、DIVの場面選択'],
 G3CIRCLE:['直径12から半径','12の半分を計算','半径を作図する操作'],
 G3B3TICKS:['図の目盛り間の長さ','端点の差の計算','起点や目盛り幅の異なる器具'],
 G3BAR:['二本の棒の人数差','差の区間だけ数える','一本の値、1目盛り、作図'],
 G3B2BOX:['減った後から初めの数','逆算の暗算','式を自作することと読解全般'],
 A:['4×7の長方形の面積','整数の積で通る','G4B2AREAの平方単位換算と周長'],
 G4DECUNIT:['0.4の中の0.001の個数','0を二つ補う','G3DMEANの等分図、単位を逆に構成'],
 G4B4DIFF:['差と倍の組の選択','片方だけで候補を削る','独立に立式することと分数倍'],
 G4LINE:['2点間の増加量','段差と倍率の積','軸を単独で読むこと、作図'],
 G4B4ORDER:['与式の計算結果','偶然や検算で一致','計算順の説明、文章から式を作ること'],
 G5B2MULT:['6の第8正倍数','九九または累加','公倍数、九九の流暢性'],
 G5B4AREA:['示された三角形の面積','半長方形を視認、公式代入','Aの別場面、底辺に対する高さの作図'],
 R:['部分を百分率で表す','4分の1を25％と記憶','G5RATIOの基準量の逆算と100％超'],
 G5MEAN:['記録された値の平均','均したり差を相殺したりする','欠測と0の区別、平均の逆算'],
 G5B2EXPR:['一袋分と袋数から総数の式を選ぶ','7と4を使う積を選ぶ','転移立式と乗数の意味'],
 G6FMULINT:['分数×整数の値','同分母の反復加算','MULとG3FUNITの意味や分数倍の立式'],
 G6PRISM:['底面積既知の三角柱体積','底面積×高さを代入','G5B2SOLIDの形の同定、G5BOXの一層と段数'],
 P:['入力2倍での比例値','2倍だけに対応','G5PROPの非整数倍率、比例判定'],
 D:['奇数個の中央値','極端な値を除去','偶数個、代表値の選択'],
 G6SUBST:['xに数を入れた式の値','記号を数字に置換','G5B2EXPR・G6LETTERの量の意味づけ']
};
export function reviewPlan(graph,grade,until=false){
 const all=prefix(grade,until);
 return all.slice(0,5).map((code,i)=>{
   const f=graph.find(x=>x.code===code);
   const [observed,other,unknown]=anchors[code];
   const strand=Object.keys(groups[grade]).find(k=>groups[grade][k].split(' ').includes(code));
   return {code,grade,strand,position:i+1,id:f.primary,concept:f.concept,observed,other,unknown,
    predecessors:f.incoming.filter(([,kind])=>kind==='hard').map(([from])=>from),infer:[],skipAncestors:[]}
 })
}
// Never infer mastery from a higher node. Only reuse one matching representative
// from a short, explicit, single-learner snapshot. No permanent waived nodes.
const eligible=['NCOUNT','PLACE','DFACT','A','G5B2MULT','G6FMULINT'];
function reusable(bank,f,h,now){
 if(h?.version!=='checkup/1'||!Number.isFinite(now)||![h.answers,h.seen,h.practice].every(Array.isArray)||
    h.answers.some(x=>!x)||h.practice.some(x=>!x||x.code===f.code))return false;
 const items=[f.items[0],...f.items.slice(4,7)];
 const ids=new Set([...f.items,...(f.retryPair||[])].map(q=>q.id));
 const rows=h.answers.filter(r=>r.code===f.code||ids.has(r.item));
 if(rows.length!==4||h.seen.filter(id=>ids.has(id)).length!==4)return false;
 const clean=rows.every((r,i)=>{
   const q=items[i];
   return r.item===q.id&&h.seen.includes(q.id)&&r.code===f.code&&r.context===q.context&&q.target===f.target&&
    q.role===['anchor','independent','transfer','delayed'][i]&&r.phase===['diagnostic','independent','independent','delayed'][i]&&
    !q.choices&&!q.component&&q.scope!=='component'&&r.result==='correct'&&!r.reason&&!r.component&&
    !r.assisted&&!r.afterHelp&&!r.help&&!r.supported&&!r.cued&&!r.afterFeedback&&!r.matches?.length&&
    Number.isSafeInteger(r.revision)&&Number.isFinite(r.at)&&r.at<=now&&now-r.at<=7*DAY&&
    (r.edition??0)===(q.edition??0)&&(!i||r.at>rows[i-1].at&&r.revision>rows[i-1].revision)
 });
 return clean&&now-rows[3].at<2*DAY&&rows[3].at-rows[2].at>=2*DAY&&
   observation(bank,h,f.code,now).status==='delayed'
}
export function broad(bank,graph,grade,{history,now=Date.now(),until=false,sameLearner=false,force=[],uncertain=[]}={}){
 const rows=reviewPlan(graph,grade,until);
 for(const r of rows){
   const f=bank.families.find(x=>x.code===r.code);
   const delayed=eligible.includes(r.code)&&sameLearner===true&&!force.includes(r.code)&&!uncertain.includes(r.code)&&
     reusable(bank,f,history,now);
   r.mode=delayed?'recent-direct':'ask';
   r.evidence=delayed?[f.items[0],...f.items.slice(4,7)].map(i=>i.id):[];
   r.today='unseen';
   const seen=sameLearner&&Array.isArray(history?.seen)?history.seen:[];
   const unshown=f.items.find(q=>['anchor','replicate'].includes(q.role)&&!q.component&&q.target===f.target&&!seen.includes(q.id));
   r.present=delayed?null:unshown?.id??null;
   if(!delayed&&!r.present)r.mode='needs-new-form';
   r.reason=delayed?'この問題と別の2問、日をおいた1問を自分で解いた記録があります。今も試せます。':r.present?'この内容を一つ直接確かめます。':'別の問題が必要です。まだ確認できていません。'
 }
 return {rows,ask:rows.filter(r=>r.mode==='ask').map(r=>r.present),pending:rows.filter(r=>r.mode==='needs-new-form').map(r=>r.code),precise:prefix(grade,until).slice(5),calibrated:false}
}
// One neutral contrast at a time. Return the observed answer, not a diagnosis.
// The caller retains the original graded result. No mutation of the bank.
export function offer(bank,row){
 if(!Object.hasOwn(supplements,row?.code))return null;
 const pack=supplements[row.code];
 const f=bank.families.find(x=>x.code===row.code),q=f?.items[0];if(!q)return null;
 if(row.item!==q.id||(row.edition??0)!==(q.edition??0)||row.reason||row.component||row.cued||
    row.assisted||row.afterHelp||row.supported||row.afterFeedback||row.help||!['correct','wrong'].includes(row.result)||
    row.phase!=='diagnostic'||!equalValue(row.value,row.value))return null;
 // Equivalent value and requested form are separate in the published scorer.
 // A fully reduced correct answer must never trigger the unfinished-form path.
 if(q.oracle==='lowestTerms'){
   if(q.reduction==null||row.code!=='G5REDUCE'||row.result!=='wrong'||row.sameValue!==true||
      row.matches?.length!==1||row.matches[0]!=='H2'||!equalValue(row.value,q.answer))return null;
   const raw=rational(row.value),expected=rational(q.predictions.H2);
   if(!expected||!raw||raw[0]!==expected[0]||raw[1]!==expected[1])return null;
   return {code:f.code,anchor:q.id,reason:'equal-unfinished',alternatives:pack.alternatives.slice(),
     matched:['H2'],next:pack.items[0].id,action:'offer-only',mastery:null}
 }
 if(row.sameValue||equalValue(row.value,q.answer)!==(row.result==='correct'))return null;
 const hits=Object.entries(q.predictions).filter(([,v])=>equalValue(v,row.value)).map(([k])=>k);
 if(!(hits.length>=2||hits.length&&row.result==='correct'))return null;
 return {code:f.code,anchor:q.id,reason:row.result==='correct'?'possible-shortcut':'shared-response',
    alternatives:pack.alternatives.slice(),matched:hits,next:pack.items[0].id,action:'offer-only',mastery:null};
}
// Published history omits raw response values. Read only the graded result
// and matched codes when exact edition and item are present. Do not write back.
export function fromHistory(bank,row){
 if(!row||!Object.hasOwn(supplements,row.code))return null;
 const q=bank.families.find(f=>f.code===row.code)?.items[0];
 if(!q)return null;
 if(row.value!=null)return offer(bank,row);
 if(q.oracle==='lowestTerms')return offer(bank,{...row,value:q.predictions.H2});
 if(row.result==='correct')return offer(bank,{...row,value:q.answer});
 if(!Array.isArray(row.matches)||new Set(row.matches).size<2||
    row.matches.some(h=>!Object.hasOwn(q.predictions,h)||!equalValue(q.predictions[h],q.predictions[row.matches[0]])))return null;
 return offer(bank,{...row,value:q.predictions[row.matches[0]]})
}
// A caller keeps these IDs in the local session. Never add a second branch
// to a contrast already chosen in the main flow or replay an exposed pair.
export function optionalCheck(bank,row,{seen,covered=false}={}){
 if(!Array.isArray(seen)||covered)return null;
 const candidate=fromHistory(bank,row);
 if(!candidate||supplements[candidate.code].items.some(q=>seen.includes(q.id)))return null;
 const f=bank.families.find(f=>f.code===candidate.code);
 if([...f.items.slice(1),...(f.retryPair||[])].some(q=>seen.includes(q.id)))return null;
 return candidate
}
export function start(code){
 if(!Object.hasOwn(supplements,code))throw Error('unknown');
 return {code,at:0,rows:[],screen:'question'}
}
const item=s=>supplements[s.code].items[s.at];
export function restore(code,snapshot){
 if(snapshot?.version!==1||!Array.isArray(snapshot.rows)||snapshot.rows.length>2||
    !['question','feedback','return'].includes(snapshot.screen))throw Error('snapshot');
 const s=start(code);
 for(const [i,row] of snapshot.rows.entries()){
   if(i)advance(s,true);
   answer(s,row.id,row.given,row.hold)
 }
 if(snapshot.rows.length&&snapshot.screen!=='feedback')advance(s,snapshot.screen==='question');
 if(s.screen!==snapshot.screen||s.at!==snapshot.at)throw Error('snapshot');
 return s
}
export function student(s){
 if(s.screen!=='question')return null;
 const {id,ask,visual,options,unit}=item(s);
 const view=visual?.type==='redistribute'?{type:visual.type,before:visual.before}:visual?.type==='lengths'?null:visual;
 return {id,ask,visual:view,options,unit}
}
export function answer(s,id,value,hold=''){
 if(s.screen!=='question'||item(s).id!==id)throw Error('stale');
 const q=item(s),raw=String(value??'').trim(),x=q.options.length?raw:raw.normalize('NFKC');
 if(!['','input','reading','guess','unlearned','support'].includes(hold))throw Error('reason');
 if(!hold&&(q.options.length?!q.options.includes(x):!/^\d+(?:\.\d+)?$/.test(x)))throw Error('input');
 const correct=q.options.length?q.key===x:equalValue(q.key,x);
 const row={id,given:hold?'':x,hold,result:hold?'held':correct?'correct':'wrong',
   afterProbeFeedback:s.at>0,diagnosticEvidence:false,mastery:null};
 s.rows.push(row);s.screen='feedback';
 return row
}
export function feedback(s){
 if(s.screen!=='feedback')return null;
 const q=item(s),r=s.rows.at(-1);
 if(r.hold&&r.hold!=='support')return {result:'held'};
 const stillReducible=s.code==='G5REDUCE'&&r.result==='wrong'&&equalValue(r.given,q.key);
 return {result:r.result,key:q.key,why:q.why,...(stillReducible?{stillReducible:true}:{})}
}
export function advance(s,more=false){
 if(s.screen!=='feedback')throw Error('feedback first');
 if(more&&s.at===0&&(!s.rows[0].hold||s.rows[0].hold==='support')){s.at=1;s.screen='question'}
 else s.screen='return';
 return s.screen
}
