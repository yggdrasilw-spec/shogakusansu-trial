import {renderQuestionDiagram} from '../checkup/diagram-svg.mjs';
const el=(k,t='')=>{const e=document.createElement(k);e.textContent=t;return e};
export function points(q){
 const rows=q.prompt.split('\n').filter(s=>/^[0-6]｜/.test(s));
 if(rows.length!==7)throw Error('grid');
 const data=[];
 for(const row of rows){
   const cells=row.slice(2).trim().split(/\s+/);
   if(cells.length!==7)throw Error('columns');
   cells.forEach((v,x)=>{if(v==='●')data.push([x,Number(row[0])])})
 }
 return data
}
export function labelsFor(q){
 const lines=q.prompt.split('\n');
 return q.labels||q.choices?.map(v=>lines.find(l=>l.startsWith(v+'：'))?.slice(v.length+1)||v)
}
export function diagram(q){
 const d=renderQuestionDiagram(q);
 if(q.choices&&labelsFor(q).every((t,i)=>t!==q.choices[i]))d.prompt=d.prompt.split('\n').filter(l=>!/^\d+：/.test(l)).join('\n');
 if(q.id.startsWith('G6SYM-')){
   const pts=points(q),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 300 218');svg.setAttribute('role','img');
   svg.setAttribute('aria-label','点の位置。'+pts.map(([x,y])=>'横'+x+' 縦'+y).join('、')+'。中心は横3、縦3');
   const x=n=>60+30*n,y=n=>190-30*n;
   svg.innerHTML=Array.from({length:7},(_,i)=>'<path stroke="#92a6b5" d="M60 '+y(i)+'h180 M'+x(i)+' 10v180"/><text x="'+x(i)+'" y="211" text-anchor="middle">'+i+'</text><text x="38" y="'+(y(i)+6)+'">'+i+'</text>').join('')+
    '<path stroke="#853a13" stroke-width="3" stroke-dasharray="5 4" d="M150 5v190"/><circle cx="150" cy="100" r="11" stroke="#853a13" fill="none" stroke-width="2"/>'+
    pts.map(([a,b])=>'<circle cx="'+x(a)+'" cy="'+y(b)+'" r="7" fill="#153144"/>').join('');
   return {svg,prompt:'黒い点すべてが重なるのは、点線で折るとき？ 中央の輪を中心に半回転するとき？'}
 }
 return d
}
function blocks(values,highlight=[]){
 const line=el('div');line.className='strip';
 values.forEach((v,i)=>line.append(el(highlight.includes(i)?'strong':'span',v)));
 return line
}
function bars(rows){
 const d=el('div'),max=Math.max(...rows.map(r=>r[1]));
 for(const [label,n,per] of rows){
   const row=el('div');row.className='segments';row.style.gridTemplateColumns='5em repeat('+max+',1fr)';row.append(el('span',label));
   for(let i=0;i<n;i++)row.append(el('b',per));
   d.append(row)
 }
 return d
}
export function aid(q,c,step){
 if(c){
   if(step==='check')return blocks([c.check,'＝',c.result],[2]);
   const [a,b]=(c.forms[0].match(/\d+/g)||[]).map(Number),n=Number(c.value);
   if(['share','pack'].includes(c.skill))return blocks(Array(c.skill==='share'?b:n).fill(c.skill==='share'?n:b));
   if(c.skill==='times')return bars([[c.id===2?'青':'妹',1,a],[c.id===2?'赤':'兄',b,a]]);
   if(c.skill==='back')return blocks([a,'＋',b,'→',n],[2,4]);
   if(c.skill==='total'||c.skill==='given'){
     const [m,k]=c.id<12?[3,4]:[2,7];
     return bars([[c.id<12?'赤':'短い方',m,n/m],[c.id<12?'青':'長い方',k,n/m]])
   }
   const den=c.id<12?4:5,num=den===4?3:2,part=c.skill==='part'?a/den:n/den;
   return bars([['もと',den,part],['その一部',num,part]])
 }
 if(/^A\d$/.test(q.id)){
   const [a,b]=q.id==='A6'?[...q.args].reverse():q.args,d=el('div');d.className='squares';
   d.style.gridTemplateColumns='repeat('+b+',1fr)';
   for(let i=0;i<a*b;i++)d.append(el('i'));
   d.setAttribute('role','img');d.setAttribute('aria-label','横'+b+'こが'+a+'列');return d
 }
 if(/^D\d$/.test(q.id)){
   const a=[...q.args].sort((x,y)=>x-y);return blocks(a,[Math.floor((a.length-1)/2),Math.floor(a.length/2)])
 }
 if(/^G4B4DIFF-/.test(q.id)){
   const [a,b]=q.prompt.match(/\d+(?=\s*cm)/g)?.map(Number)||[];
   if(a&&b&&b%a===0&&b/a<=6)return bars([['A',1,a],['B',b/a,a]])
 }
 if(/^G6FMULINT-/.test(q.id)){
   const m=q.prompt.match(/(\d+\/\d+)\s*×\s*(\d+)/);
   if(m&&+m[2]<=8)return blocks(Array(+m[2]).fill(m[1]))
 }
 if(/^G4B2DIV-/.test(q.id)&&q.oracle==='div')return blocks(q.answer.split('').map((n,i)=>['百','十','一'][i]+'の位 '+n),[1]);
 if(/^G4DECUNIT-/.test(q.id)){
   const [a,b]=q.prompt.match(/0\.\d+/g)||[];
   if(a&&b)return blocks([b,'×',q.answer,'＝',a],[2])
 }
 if(/^G6SUBST-/.test(q.id)){
   const m=q.prompt.match(/(\d+)\s*×\s*x\s*＋\s*(\d+).*x に (\d+)/);
   if(m)return blocks([m[1],'×',m[3],'＋',m[2]],[2])
 }
 if(/^P\d$/.test(q.id)&&q.oracle==='prop'){
   const [x,y,z]=q.args;return blocks(['x = '+x,'y = '+y,'→','x = '+z,'y = '+q.answer],[4])
 }
 if(/^G4B2READ-/.test(q.id)||/^G6PRISM-/.test(q.id)&&q.oracle==='mul')return blocks([q.args[0],'×',q.args[1],'＝',q.answer],[4]);
 if(q.choices)return blocks([labelsFor(q)[q.choices.indexOf(q.answer)]],[0]);
 return blocks([q.context,'→',q.answer],[2])
}
