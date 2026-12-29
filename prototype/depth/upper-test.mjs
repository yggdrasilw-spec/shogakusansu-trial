import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
import {pilot,days} from './engine.mjs';
import {cards,clean,mark,fresh,observe,next,canFocus,phases} from './upper-stories.mjs';
import {audit,later} from './upper-review.mjs';
import {points,labelsFor} from './upper-visual.mjs';
import {examples,answerUnit,displayAnswer,questionReason} from './upper-guides.mjs';
const t=1800000000000;
function complete(p,s){
 const list=[];
 for(let i=0;i<40;i++){
   if(s.stopped)p.resume(s);
   const q=p.plan(s,t);
   if(!q)break;
   list.push(q.id);assert.equal(p.answer(s,q.id,p.q(q.id).answer,'',t).kind,'correct',q.id)
 }
 assert.ok(list.length<40);assert.equal(list.length,new Set(list).size);return list
}
// Independent arithmetic check of the authored strings only. No input is executed.
function value(str){
 let a=clean(str).replace(/\((\d+)\+(\d+)\)/g,(_,m,n)=>String(+m + +n));
 const parts=a.split(/([×÷+])/);
 const num=n=>{assert.match(n,/^\d+(?:\/[1-9]\d*)?$/);const [r,s=1]=n.split('/');return +r/+s};
 let n=num(parts.shift());
 while(parts.length){const op=parts.shift(),m=num(parts.shift());n=op==='×'?n*m:op==='÷'?n/m:n+m}
 return n
}
test('16 stories and novel bare calculations, including equivalences and false matches',()=>{
 assert.equal(cards.length,16);
 for(const c of cards){
   for(const expr of c.forms){
     if(expr.includes('□')){
       const [left,right]=expr.replace('□',c.value).split('=');
       const lhs=left.includes('-')?left.split('-').reduce((u,v)=>+u- +v):value(left);
       assert.ok(Math.abs(lhs-value(right))<1e-9,expr)
     }else assert.ok(Math.abs(value(expr)-Number(c.value))<1e-9,expr);
     assert.equal(mark(c,'form',expr).kind,'correct');
   }
   assert.notEqual(value(c.foil),+c.value);assert.equal(mark(c,'form',c.foil).kind,'contrast');
   assert.equal(value(c.check),+c.result);assert.equal(mark(c,'check',c.result).kind,'correct');
   assert.equal(mark(c,'check','999').kind,'contrast');
   assert.equal(mark(c,'form',c.value).kind,'review');
   assert.equal(mark(c,'form',c.forms[0]+'＝□').kind,'correct');
   assert.equal(mark(c,'form',c.forms[0]+'＝999').written,'contrast');
   assert.equal(mark(c,'form','999＝'+c.forms[0]).kind,'correct');
   assert.equal(mark(c,'form',c.forms[0]+'==').kind,'review');
   assert.ok(c.grade===6||!c.forms.some(f=>f.includes('/')));
 }
 assert.equal(cards[0].forms[0],cards[1].forms[0]);
 assert.notEqual(cards[0].meaning[0],cards[1].meaning[0])
});
test('collision is not an error label and never turned into an omission',()=>{
 assert.equal(audit.length,172);assert.equal(later.length,78);assert.ok(!later.some(r=>r.indistinct));
 assert.ok(!later.some(r=>r.tier==='P1'||[4,6].includes(r.grade)||r.collision.length));
 assert.equal(audit.filter(r=>r.collision.length).length,8);
 for(const r of audit){
   assert.equal(r.defer,false);
   if(r.deskReview)assert.ok(r.skill&&r.alternative&&r.test)
 }
});
test('symmetry on original lattice, option order varies',()=>{
 for(const q of pilot(bank,6).family('G6SYM').items){
   const pts=points(q);
   const matches=fn=>pts.every(([x,y])=>pts.some(([a,b])=>6-x===a&&fn(y)===b));
   const flip=matches(y=>y),rotate=matches(y=>6-y);
   assert.equal(labelsFor(q)[Number(q.answer)-1],flip?(rotate?'縦の線でも、半回転でも重なる':'縦の線で折るときだけ重なる'):(rotate?'半回転するときだけ重なる':'どちらでも重ならない'))
 }
});
for(const g of [4,6]){
 const p=pilot(bank,g),code=g===4?'A':'G6FMULINT';
 test(g+' coverage, extensions, unseen predecessors and clean history only',()=>{
   for(const until of [false,true]){
     const s=p.start(until,'wide',t),ids=complete(p,s);
     assert.deepEqual(ids.slice(0,5).map(id=>p.of.get(id)),g===4?['A','G4DECUNIT','G4B4DIFF','G4LINE','G4B4ORDER']:['G6FMULINT','G6PRISM','P','D','G6SUBST']);
     assert.ok(ids.length>=13);assert.equal(ids.some(id=>p.of.get(id)==='G4PART'),false);
     assert.equal(ids.some(id=>p.family(p.of.get(id)).grade<g),until);
     for(const c of new Set([...ids.map(i=>p.of.get(i)),...Object.values(p.config.back)]))assert.ok(examples[c],c);
     assert.equal(p.status(s,g===4?'G4PART':'G6SCALE'),'unknown');
   }
   const postpone=g===4?'G4B2DIV':'G6FDIV';
   for(const change of [null,{at:t-days},{result:'wrong'},{reason:'reading'},{phase:'supported'},{edition:89}]){
     const s=p.start(false,'wide',t),answers=p.family(postpone).items.slice(4,6).map((q,i)=>({item:q.id,code:postpone,at:t-100+i,phase:'independent',result:'correct',edition:q.edition}));
     Object.assign(answers[0],change);p.importHistory(s,{version:'checkup/1',answers},t);
     assert.equal(complete(p,structuredClone(s)).includes(p.anchor(postpone)),!!change);
     if(!change){p.resume(s);assert.equal(p.plan(s,t+days).stage,'later')}
   }
 });
 test(g+' real branch selected before explanation, input and assisted non-evidence, pair and delayed',()=>{
   for(const why of ['input','reading','unsure','support','']){
     const s=p.start(false,'wide',t),q=p.q(p.anchor(code));
     const row=p.answer(s,q.id,why?'':q.predictions.H1,why,t);
     if(!why){assert.equal(row.kind,'wrong');assert.ok(s.offer.branch);p.decide(s,'check',t);assert.equal(p.plan(s,t).stage,'probe');continue}
     assert.deepEqual(row.matches,[]);
     if(why!=='support'){assert.equal(row.kind,'held');p.decide(s,'later',t);assert.deepEqual(s.focus,[]);continue}
     assert.equal(row.kind,'help');p.decide(s,'learn',t);p.leaveLesson(s,t);
     for(const i of [4,5]){
       const item=p.family(code).items[i];assert.equal(p.plan(s,t).id,item.id);
       p.answer(s,item.id,item.answer,'',t)
     }
     assert.equal(s.due[code],t+days);p.resume(s);
     assert.equal(p.plan(s,t+days).id,p.family(code).items[6].id)
   }
 });
 test(g+' first lesson retains three other stories, no second use of a shown question',()=>{
   const w=fresh(g),alt=fresh(g,true);assert.equal(new Set([...w.ids,...alt.ids]).size,8);
   const id=next(w).id;observe(w,'','support');delete w.lesson;
   for(let i=0;i<3;i++)assert.equal(observe(w,cards[next(w).id].forms[0]).afterHelp,true);
   assert.ok(!canFocus(w,id));assert.equal(w.ids.filter(x=>canFocus(w,x)).length,3);
   w.focus=w.ids[1];observe(w,'','support');delete w.lesson;
   assert.equal(w.ids.filter(x=>canFocus(w,x)).length,2);
   w.focus=w.ids[2];const c=cards[w.focus];
   for(const k of phases.slice(1)){
     assert.equal(next(w).phase,k);
     assert.equal(observe(w,k==='check'?c.result:k==='value'?c.value:c[k][0]).kind,'correct')
   }
   assert.equal(next(w),null);assert.ok(!canFocus(w,w.ids[2]))
 });
}

test('exact arithmetic and contextual units in fourteen fraction-of-length and capacity items',()=>{
 const p=pilot(bank,6);
 const cases=[
   ['G6FMULMEAN',[27,16,25,55,18,56,72],['cm','cm','cm','mL','m','cm','cm']],
   ['G6DIVMEAN',[28,18,27,30,42,25,81],['cm','cm','cm','mL','cm','m','cm']],
 ];
 for(const [code,whole,units] of cases){
   for(const [i,q] of p.family(code).items.entries()){
     assert.equal(answerUnit(q),units[i],q.id);
     assert.equal(displayAnswer(q),String(whole[i]),q.id);
     assert.match(questionReason(q),new RegExp('＝ '+whole[i]+' '+units[i]+' です。$'),q.id);
   }
 }
 assert.equal(displayAnswer(p.q('G6FMULINT-1')),'15/14');
});
test('seven difference and times explanations use the quantities and operation asked',()=>{
 const p=pilot(bank,4);
 const pairs=[[12,3],[null,4],[7,null],[16,3],[36,5],[8,3],[24,5]];
 for(const [i,q] of p.family('G4B4DIFF').items.entries()){
   const [diff,times]=pairs[i], explanation=questionReason(q);
   const option=labelsFor(q)[q.choices.indexOf(q.answer)];
   if(diff===null)assert.doesNotMatch(explanation,/差は/);
   else {assert.match(explanation,new RegExp('＝ '+diff+' cm'));assert.match(option,new RegExp(diff+'\\s*cm'))}
   if(times===null)assert.doesNotMatch(explanation,/倍です/);
   else {assert.match(explanation,new RegExp('＝ '+times+' 倍'));assert.match(option,new RegExp(times+'\\s*倍'))}
 }
});
test('a grouped numeric fraction is valid while an alternate divisor stays distinguishable',()=>{
 const c=cards[9];
 assert.equal(mark(c,'form','24÷(3/4)').kind,'correct');
 assert.equal(mark(c,'form','24÷(3/4)=32').written,'correct');
 assert.equal(mark(c,'form','24×(3/4)').kind,'contrast');
 assert.equal(mark(c,'form','24÷(3+4)').kind,'review');
});
test('a previously held story identifies calculation with a supplied formula',()=>{
 const w=fresh(6);
 for(let i=0;i<4;i++)assert.equal(observe(w,'','reading').kind,'held');
 w.focus=w.ids[0];const c=cards[w.focus];
 assert.equal(observe(w,c.target[0]).afterHelp,false);
 assert.equal(observe(w,c.relation[0]).afterHelp,false);
 assert.equal(observe(w,c.value).afterHelp,true);
 assert.equal(observe(w,c.meaning[0]).afterHelp,true);
 assert.equal(observe(w,c.result).afterHelp,false);
});
