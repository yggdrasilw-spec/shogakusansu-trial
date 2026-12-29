// Only these specific, printed arithmetic forms count towards the four samples.
// No inference from the topic, story result, chosen strategy or elapsed time.
const cards={
 4:[['＋','小数のたし算','G4B2DECOPS-1'],['−','小数のひき算','G4B2DECOPS-4'],['×','小数×整数','G4B3DMUL-1'],['÷','整数のわり算','G4B2DIV-1']],
 5:[['＋','分母がちがうたし算','F1'],['−','分母がちがうひき算','diff-a'],['×','小数のかけ算','G5B2MUL-1'],['÷','小数のわり算','G5DIVCALC-1']],
 6:[['＋','5年の分数のたし算','F1'],['−','5年の分数のひき算','diff-a'],['×','分数×整数','G6FMULINT-1'],['÷','分数のわり算','G6FDIV-1']]
};
export const differences=[
 {id:'diff-a',prompt:'5/6 − 1/4',answer:'7/12',why:'12分のいくつに そろえます。10/12 − 3/12 ＝ 7/12。'},
 {id:'diff-b',prompt:'7/8 − 1/3',answer:'13/24',why:'24分のいくつに そろえます。21/24 − 8/24 ＝ 13/24。'}
];
export const signs={correct:'○ この問は正解',wrong:'↺ 見直し',held:'Ⅱ 保留',help:'＋ 説明を見た',outside:'今回の外',seen:'前に見た・今回はまだ',unseen:'まだ'};
export function samples(a){
 return (cards[a.gradeLevel]||[]).map(([op,title,id],i)=>{
   const outside=a.gradeLevel===6&&!a.until&&i<2;
   const standalone=id==='diff-a';
   const history=standalone?a.differences||[]:a.log.filter(x=>x.id===id);
   const last=history.at(-1);
   const state=outside?'outside':last?.kind||(a.history?.used.includes(id)?'seen':'unseen');
   // Keep the observed state on the tile. Only the menu points to the unshown card.
   const resume=standalone&&!outside&&history.length===1&&last.id===differences[0].id;
   if(resume){id=differences[1].id;title+='（べつの数）'}
   const available=(resume||state==='unseen'&&!a.queue.length&&!a.focus.length)&&!a.offer&&!a.lesson;
   return {op,title,id,standalone,state,available,label:signs[state],history}
 })
}
export function choose(p,a,id){
 const sample=samples(a).find(x=>x.id===id&&x.available);
 if(!sample||!p.initialDone(a))throw Error('not_available');
 if(sample.standalone)return 'difference';
 if(p.calculation(a)?.id===id)p.chooseCalculation(a);
 else{
   const code=p.of.get(id);
   if(!code||a.due[code])throw Error('not_available');
   p.resume(a);a.queue.unshift({id,stage:'manual',origin:code,why:'自分で選んだ計算'});a.limit=1
 }
 return 'run'
}
export function markDifference(a,value,reason=''){
 const q=differences[a.differences?.length||0];
 if(!q||a.gradeLevel<5||a.gradeLevel===6&&!a.until)throw Error('not_available');
 const parts=/^(\d{1,8})\/([1-9]\d{0,7})$/.exec(value);
 if(!reason&&!parts)throw Error('input');
 const [n,d]=q.answer.split('/').map(Number);
 const kind=reason==='support'?'help':reason?'held':Number(parts[1])*d===Number(parts[2])*n?'correct':'wrong';
 const row={kind,id:q.id,reason,cued:true,afterExample:(a.differences||[]).some(x=>x.kind!=='held'),mastery:null};
 (a.differences??=[]).push(row);return row
}
