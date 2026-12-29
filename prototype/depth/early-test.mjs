import test from 'node:test';
import assert from 'node:assert/strict';
import {bank} from './catalog.mjs';
import {pilot,days} from './engine.mjs';
import {arrange,distribute,assess,workedArrangement} from './early-lab.mjs';
import {stories,pack,guides} from './early-content.mjs';
import {mark} from './mixed.mjs';
const t=1e12;
function sweep(p,s,now=t){
 const ids=[];
 for(let i=0;i<35;i++){
   if(s.stopped)p.resume(s,'fine');
   const next=p.plan(s,now);
   if(!next)break;
   ids.push(next.id);
   assert.equal(p.answer(s,next.id,p.q(next.id).answer,'',now).kind,'correct');
 }
 return ids
}
for(const year of [1,2]){
 const p=pilot(bank,year);
 test(year+' breadth precedes further samples and no inference propagates',()=>{
   for(const until of [false,true]){
     const a=p.start(until,'wide',t);
     const ids=sweep(p,a);
     assert.equal(ids.length,new Set(ids).size);
     const codes=ids.map(id=>p.of.get(id));
     assert.deepEqual(codes.slice(0,5),year===1?['NCOUNT','ALIGN','FEATURE','PICT','MATCH']:['PLACE','TRIQUAD','CAPCAL','CHARTCOPY','ADDUNDO']);
     for(const c of codes){
       assert.ok(guides[c],c);
       assert.ok(p.family(c).grade===year||until&&p.family(c).grade<year,c);
     }
     assert.equal(a.log.length,ids.length);
     assert.ok(codes.includes(year===1?'CLOCKH':'TIMEU'));
     assert.ok(codes.includes(year===1?'LENDIFF':'LENMM'));
     assert.equal(p.status(a,'NCMP'),'unknown');
     assert.throws(()=>pilot(bank,3-year).plan(a),/wrong_grade/);
   }
 });
 test(year+' empty support differs from input hold and from incorrect; new pair plus delayed',()=>{
   for(const why of ['reading','input','unsure','support']){
     const a=p.start(false,'wide',t),id=p.plan(a).id,c=p.of.get(id);
     const row=p.answer(a,id,'',why,t);
     assert.deepEqual(row.matches,[]);
     if(why!=='support'){
       assert.equal(row.kind,'held');p.decide(a,'later',t);assert.deepEqual(a.focus,[]);continue
     }
     assert.equal(row.kind,'help');p.decide(a,'learn',t);p.leaveLesson(a,t);
     for(const i of [4,5]){
       const q=p.family(c).items[i];assert.equal(p.plan(a,t).id,q.id);p.answer(a,q.id,q.answer,'',t)
     }
     assert.equal(a.due[c],t+days);p.resume(a);
     assert.notEqual(p.plan(a,t+days-1)?.stage,'later');
     assert.equal(p.plan(a,t+days).id,p.family(c).items[6].id)
   }
 });
 test(year+' objects count one physical token only once; holds unscored',()=>{
   assert.equal(assess(workedArrangement(year)).kind,'correct');
   for(const i of [0,1]){
     const x=arrange(year,i);
     assert.throws(()=>assess(x));assert.throws(()=>distribute(x,0));
     x.selected=0;distribute(x,1);x.selected=0;distribute(x,0);
     assert.equal(assess(x).kind,'review');assert.equal(assess(x).remaining,x.n-1);
     assert.equal(assess(x,'input').kind,'held');
     for(let j=1;j<(year===1?x.trays:x.n);j++){x.selected=j;distribute(x,j%x.trays)}
     assert.equal(assess(x).kind,'correct');assert.equal(assess(x).remaining,year===1?x.n-x.trays:0);
     if(year===1){x.selected=x.n-1;distribute(x,0);assert.equal(assess(x).kind,'review')}
   }
 });
 test(year+' first expressions cannot leak or imply later subskills; disjoint sets',()=>{
   const ids=[...pack(year,0),...pack(year,1)];assert.equal(new Set(ids).size,6);
   for(const id of ids){
     const c=stories[id];assert.equal(c.year,year);
     assert.doesNotMatch(c.story,/[＋−×÷=]/);
     if(year===1)assert.doesNotMatch(c.expression+c.other,/[×÷]/);
     assert.equal(mark(c,'form',c.expression+'＝□').result,'match');
     const m=mark(c,'form',c.expression+'＝99');assert.equal(m.result,'match');assert.equal(m.writtenResult,'contrast');
     assert.equal(mark(c,'form',c.answer).result,'review');assert.equal(mark(c,'form',c.foil).result,'contrast');
     assert.equal(mark(c,'form','','input').result,'held');
     for(const k of ['target','meaning','relation']){
       assert.equal(mark(c,k,c[k][0]).result,'match');assert.equal(mark(c,k,c[k][1]).result,'contrast')
     }
     assert.notEqual(c.expression,c.other);
     for(const alt of c.also)assert.equal(mark(c,'form',alt).result,'match');
   }
 })
}
test('one total may reflect repeated addition or reversed notation',()=>{
 assert.equal(mark(stories[7],'form','5＋5＋5').notation,'repetition');
 assert.equal(mark(stories[7],'form','3×5').notation,'factorOrder');
 assert.equal(mark(stories[7],'form','5×3').notation,'direct')
});
test('postpone own anchor only for recent edition-matched clean pair; allow explicit inspection',()=>{
 for(const [year,c] of [[1,'NCOUNT'],[1,'T'],[2,'B'],[2,'PLACE'],[2,'CHARTCOPY']]){
   const p=pilot(bank,year),a=p.anchor(c);
   const pair=p.family(c).items.slice(4,6).map((q,i)=>({code:c,item:q.id,edition:q.edition,phase:'independent',at:t-10+i,result:'correct'}));
   for(const bad of [null,{at:t-days},{at:t-9},{reason:'guess'},{component:true},{result:'wrong'},{edition:100},{phase:'supported'}]){
     const s=p.start(false,'wide',t);
     const h=p.importHistory(s,{version:'checkup/1',answers:[{...pair[0],...bad},pair[1]]},t);
     const ok=!bad&&['NCOUNT','T','B'].includes(c);
     assert.deepEqual(h.recent,ok?[c]:[]);
     assert.equal(sweep(p,structuredClone(s)).includes(a),!ok,c);
     if(ok){p.inspect(s,c);assert.equal(p.plan(s,t).id,a)}
   }
 }
});
test('grade 3 normal route needs both direct observations even when first questions all succeed',()=>{
 const p=pilot(bank,3),s=p.start(true,'wide',t),ids=sweep(p,s);
 assert.ok(!ids.includes('V3-D-01'));for(const c of ['G3B3BARREAD','G3B3BARSCALE'])assert.ok(ids.includes(p.anchor(c)),c)
});
import {reviewed,remaining} from './early-review.mjs';
test('17 reviewed first items partition the previous queue without turning on any new skip',()=>{
 assert.equal(reviewed.length,17);assert.equal(reviewed.filter(r=>r.tier==='P1').length,14);
 assert.equal(remaining.length,172);
 assert.equal(new Set([...reviewed,...remaining].map(r=>r.code)).size,189);
 for(const row of reviewed){
   assert.equal(row.defer,false);assert.equal(row.calibrated,false);
   assert.equal(pilot(bank,row.grade).anchor(row.code),row.id)
 }
 const q=pilot(bank,2).q('LENUNIT1');
 assert.equal(q.predictions.H2,q.answer);
});
test('wrong answer offers one contrast, held rows do not schedule it',()=>{
 for(const year of [1,2]){
  const p=pilot(bank,year),s=p.start(false,'wide',t);
  const id=p.plan(s).id;
  const row=p.answer(s,id,p.q(id).predictions.H1,'',t);
  assert.equal(row.kind,'wrong');assert.ok(s.offer.branch);
  p.decide(s,'check',t);
  const probe=p.plan(s,t);assert.equal(probe.stage,'probe');
  assert.equal(p.answer(s,probe.id,p.q(probe.id).answer,'',t).part,true);
  assert.equal(p.plan(s,t).stage,'return');assert.deepEqual(s.due,{})
 }
});
import {view} from './early-pictures.mjs';
test('seven illustrated families: derive the answer from the displayed quantities, not option position',()=>{
 const previous=globalThis.document;
 globalThis.document={createElementNS:()=>({style:{},setAttribute(k,v){this[k]=v}})};
 try{
  for(const c of ['CHARTCOPY','FEATURE','NCOUNT','PICT','CLOCKH','TRIQUAD','ALIGN']){
   const items=pilot(bank,2).family(c).items;
   for(const q of items){
    const {fig,prompt,options}=view(c,q),alt=fig['aria-label'],[a,b,k,d]=q.args;
    const times=(s,token)=>s.split(token).length-1;
    const symbols=alt.split('、');
    let n;
    if(c==='CHARTCOPY'){
      const counts=x=>x['aria-label'].split('。B は ').length===2?
        x['aria-label'].split('。B は ').map(r=>times(r,'ます')):x['aria-label'].match(/\d+/g).map(Number);
      assert.deepEqual(counts(fig),[a,b]);
      const matches=options.filter(o=>String(counts(o.fig))===String([a,b]));
      assert.equal(matches.length,1);n=+matches[0].value
    }
    if(c==='FEATURE')n=symbols.filter(t=>['はこ','さいころ','たてた つつ'].includes(t)!==prompt.includes('いない')).length;
    if(c==='NCOUNT')n=times(alt,prompt.includes('しろ')?'しろ':'くろ');
    if(c==='PICT'){assert.equal(times(alt,'まる'),a+b);n=[a,b,a+b,Math.abs(a-b)][k]}
    if(c==='CLOCKH'){assert.ok(alt.includes('ながい はりは '+(b===30?6:12)));n=k?b:a}
    if(c==='TRIQUAD')n=times(alt,prompt.includes('さんかく')?'3ぼんで とじ':'4ほんで とじ');
    if(c==='ALIGN'){const longer=b-a>d-k; n=longer!==prompt.includes('みじかい')?1:2}
    assert.equal(n,+q.answer,q.id)
   }
  }
 }finally{if(previous)globalThis.document=previous;else delete globalThis.document}
});

test('the comparison specifies a common start and the new sharing amount per tray changes',()=>{
 const previous=globalThis.document;
 globalThis.document={createElementNS:()=>({style:{},setAttribute(){}})};
 try{
   for(const q of pilot(bank,1).family('ALIGN').items)assert.match(view('ALIGN',q).prompt,/ひだりの はしを そろえて/);
 }finally{if(previous)globalThis.document=previous;else delete globalThis.document}
 const tasks=[arrange(2,0),workedArrangement(2),arrange(2,1)];
 assert.deepEqual(tasks.map(x=>x.n/x.trays),[2,3,4]);
});
