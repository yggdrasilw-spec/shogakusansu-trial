// These actions are separate observations. Never generate an arithmetic pass.
export const labs={
 1:[{n:5,trays:4},{n:4,trays:2},{n:6,trays:3}],
 2:[{n:6,trays:3},{n:8,trays:2},{n:6,trays:2}]
};
export function arrange(year,index){
 const {n,trays}=labs[year][index];
 return {year,index,n,trays,placed:Array(n).fill(-1),selected:null};
}
export function distribute(x,j){
 if(!Number.isInteger(x.selected)||x.selected<0||x.selected>=x.n||!Number.isInteger(j)||j< -1||j>=x.trays)throw Error('select');
 x.placed[x.selected]=j;x.selected=null
}
export function groupsOf(x){
 return Array.from({length:x.trays},(_,j)=>x.placed.filter(t=>t===j).length)
}
export function assess(x,hold=''){
 if(hold)return {kind:'held',hold,index:x.index};
 const counts=groupsOf(x);
 if(counts.every(n=>!n))throw Error('no_attempt');
 const ok=counts.every(n=>n===(x.year===1?1:x.n/x.trays));
 return {index:x.index,kind:ok?'correct':'review',counts,remaining:x.placed.filter(t=>t<0).length}
}
export function workedArrangement(year){
 const x=arrange(year,2);x.placed=x.placed.map((_,i)=>year===1?(i<3?i:-1):i%2);
 return x
}
