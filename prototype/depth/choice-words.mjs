import {stories} from './early-content.mjs';
import * as low from './mixed.mjs';
import * as high from './upper-stories.mjs';
// Grade five: vary the unknown, not just the nouns. The same quantities
// occur in two different structures. Never show the operation before form.
const fifth=[
 ['unit','7 m²の畑でトマトを84個とりました。1 m²あたり平均何個ですか。','84÷7|□×7=84|7×□=84','84×7','12','1 m²あたりの個数|畑全体の個数','7 m²分で84個|1 m²分で84個','1 m²あたり12個|畑全体で12個','72÷8','9'],
 ['product','トマトを1箱に84個ずつ、7箱に詰めました。全部で何個ですか。','84×7|7×84|84+84+84+84+84+84+84','84÷7','588','全部の個数|1箱の個数','84個が7箱分|84個で7箱分','全部で588個|1箱に588個','36×8','288'],
 ['diff','赤いテープは4.8 m。青いテープは赤より1.2 m短いです。青は何 mですか。','4.8-1.2|□+1.2=4.8|1.2+□=4.8','4.8+1.2','3.6','青の長さ|長さの差','1.2 mは長さの差|1.2 mが青の長さ','青は3.6 m|青は3.6 m短い','7.3-2.6','4.7'],
 ['unit','本を5段の棚に全部で95冊並べました。1段あたり平均何冊ですか。','95÷5|5×□=95|□×5=95','95×5','19','1段あたりの冊数|全部の冊数','95冊は5段分|95冊は1段分','1段あたり19冊|全部で19冊','96÷6','16'],
 ['product','本が1箱に95冊ずつ入っています。5箱では何冊ですか。','95×5|5×95|95+95+95+95+95','95÷5','475','全部の冊数|1箱の冊数','95冊が5箱分|95冊で5箱分','全部で475冊|1箱に475冊','25×6','150'],
 ['diff','木の板の長さは6.2 m。ひもは板より2.7 m短いです。ひもは何 mですか。','6.2-2.7|□+2.7=6.2|2.7+□=6.2','6.2+2.7','3.5','ひもの長さ|長さの差','2.7 mは長さの差|2.7 mがひもの長さ','ひもは3.5 m|ひもは3.5 m短い','8.5-3.8','4.7']
].map(([skill,text,forms,foil,value,target,relation,meaning,check,result],id)=>({
 grade:5,id,skill,text,forms:forms.split('|'),foil,value,target:target.split('|'),relation:relation.split('|'),meaning:meaning.split('|'),check,result
}));
export function deck(g){
 if(g<=2)return stories.filter(c=>c.year===g);
 if(g===3)return low.cards;
 return g===5?fifth:high.cards.filter(c=>c.grade===g)
}
export function beginWords(g,random=Math.random){
 const cards=deck(g);
 return {g,queue:low.shuffle(cards.slice(0,cards.length/2).map(c=>c.id),random),rows:[],focus:null,phase:0}
}
export function wordQuestion(w){
 const id=w.focus??w.queue[0];
 if(id==null)return null;
 const c=deck(w.g).find(x=>x.id===id),upper=w.g>3;
 const step=(upper?high:low).phases[w.phase];
 const prompt=step==='check'?(upper?c.check:c.other):step==='answer'||step==='value'?(upper?c.forms[0]:c.expression):c.story??c.text;
 const labels={form:'お話に あう 式は？',target:'きかれたのは どれ？',relation:'お話に あうのは どれ？',answer:'この式の 答えは？',value:'この式の 答えは？',meaning:'答えの いみは？',check:'べつの 式の 答えは？'};
 return {id,step,prompt,label:labels[step],choices:Array.isArray(c[step])?[...c[step]]:null}
}
export function markWord(w,value,reason=''){
 const q=wordQuestion(w);
 if(!q||w.feedback)throw Error('stale');
 const c=deck(w.g).find(x=>x.id===q.id),highGrade=w.g>3;
 if(!reason&&(!value?.trim()||q.choices&&!q.choices.includes(value)))throw Error('input');
 const m=(highGrade?high:low).mark(c,q.step,value,reason);
 const result=reason==='support'?'help':reason?'held':highGrade?m.kind:m.result==='match'?'correct':m.result;
 const expression=highGrade?c.forms[0]:c.expression;
 const key=q.step==='form'?expression:q.choices?q.choices[0]:q.step==='check'&&highGrade?c.result:c[q.step];
 const row={id:q.id,step:q.step,result,reason,notation:m.notation,written:m.written??m.writtenResult,
   afterExplanation:w.rows.some(x=>x.id===q.id&&x.result!=='held'),
   earlierFeedback:w.rows.some(x=>x.result!=='held'),newAfterSupport:w.rows.some(x=>x.result==='help'),mastery:null};
 const why=q.step==='check'||['value','answer'].includes(q.step)?q.prompt+' ＝ '+key:
   q.step==='meaning'?c.meaning[0]:q.step==='target'?c.target[0]:c.relation[0];
 row.evidence=result==='held'?'held':result==='help'?'help':row.afterExplanation?'same-explained':
   row.newAfterSupport?'new-after-help':row.earlierFeedback?'other-explained':'first';
 row.assisted=['help','same-explained','new-after-help','other-explained'].includes(row.evidence);
 w.rows.push(row);
 w.feedback={row,key,why,computed:c.answer??c.value,value:reason?'':value};
 if(q.step==='form')w.queue.shift();
 else if(++w.phase===6){w.phase=0;w.focus=null}
 return row
}
export function followWord(w,action='continue'){
 if(!w.feedback)throw Error('missing');
 const {row}=w.feedback;
 if(action==='details'){
   if(row.step!=='form'||['held','help'].includes(row.result))throw Error('closed');
   w.focus=row.id;w.phase=1
 }else if(action==='alternate'){
   const cards=deck(w.g),c=cards.find(x=>x.id===row.id);
   const alt=cards.slice(cards.length/2).find(x=>x.skill===c.skill&&!w.rows.some(r=>r.id===x.id));
   if(!alt||row.step!=='form'||row.result==='held'||w.queue.includes(alt.id))throw Error('closed');
   w.queue.unshift(alt.id)
 }
 delete w.feedback
}
