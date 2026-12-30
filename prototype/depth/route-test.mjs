import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {audit} from './route-audit.mjs';
import {bank} from './catalog.mjs';
import {childPilot} from './choice-flow.mjs';
import {guide,reviewedStops,beginCheck,evidenceAxes,badge} from './island-model.mjs';
const read=f=>JSON.parse(readFileSync(new URL(f,import.meta.url)));
const p=childPilot(bank,6,read('catalog.json').graph),reg=read('island-links.json');
const now=1800000000000;
test('all anchors, prediction overlap, registered exercise targets and unused support returns',()=>{
 const {n}=audit();
 assert.equal(n.families,260);assert.equal(n.rows,520);
 assert.equal(n.single,460);assert.equal(n.shared,50);assert.equal(n['correct-overlap'],10);
 assert.equal(n.pairs,256);assert.equal(n.specificFamilies,42);assert.equal(n.reviewed,84);
 assert.equal(n.notGraded,8)
});
function respond(c,v,reason=''){
 const a=p.start(true,'wide',now);beginCheck(p,a,c,now);
 const r=p.answer(a,p.anchor(c),v,reason,now+1);
 if(a.offer)p.decide(a,'later',now+2);
 const result=()=>guide(p,a,c,reg[c],r.kind,now+3);
 return {a,r,result}
}
test('exercise suggestions stay bound to one answer on one edition and never score practice',()=>{
 for(const [c,f] of Object.entries(reviewedStops)){
   if(!f.expected)continue;
   const why=new Set();
   for(const [i,v] of f.expected.entries()){
     const {a,r,result}=respond(c,v),g=result();why.add(g.why);
     assert.equal(g.specific,true,c);assert.equal(a.log.length,1);
     assert.equal(new URL(g.practice[0]).hash,'#'+f.cases['H'+(i+1)][2]);
     r.edition++;assert.equal(result().specific,false);r.edition--;
     r.matches=['H1','H2'];assert.equal(result().specific,false);
     assert.deepEqual(p.summary(a).mastered,[])
   }
   assert.equal(why.size,2);
   for(const reason of ['reading','input']){
     const {r,result}=respond(c,'',reason);
     assert.equal(r.kind,'held');assert.equal(result().specific,false);assert.equal(result().action,'back')
   }
 }
});
test('an incomplete reduction is different from changing a fraction; a multiple can be common without being least',()=>{
 assert.equal(15*72,30*36);assert.notEqual(15*72,30*72);
 assert.match(respond('G5REDUCE','15/36').result().why,/同じ/);
 assert.match(respond('G5REDUCE','15/72').result().why,/分母も/);
 assert.equal(80%8+80%10,0);assert.equal(Array.from({length:80},(_,i)=>i+1).find(v=>!(v%8||v%10)),40);
 assert.match(respond('G5COMMON','80').result().why,/使える/);
 assert.match(respond('G5COMMON','10').result().why,/両方/)
});
test('calculation, equation choice, reading an equation and modelling the same quantities are different evidence',()=>{
 assert.equal(3*4,4*3);
 assert.equal(new Set(['KUKU','MULEX','MULREAD','MUL'].map(c=>evidenceAxes.get(c))).size,4);
 assert.match(respond('MULEX','1').result().why,/答えは 同じ/);
 assert.equal(respond('G6DIVMEAN','7').result().action,'practice');
 assert.ok(!respond('G6DIVMEAN','7').result().watch);
 assert.ok(reg.G6DIVMEAN.films.includes('howmany'));
 assert.deepEqual(respond('G6DIVMEAN','7').result().relatedFilms,[]);
 assert.deepEqual(respond('DFACT','24').result().relatedFilms,[]);
 assert.match(respond('G6FDIV','18/44').result().practice[0],/#fraction-divide\/4$/);
 assert.match(respond('G6DIVMEAN','7').result().practice[0],/#fraction-multiples\/5$/);
 assert.match(respond('DIV','12').result().practice[0],/#division\/10$/);
 assert.match(respond('DIV','3').result().practice[0],/#division\/2$/);
 assert.equal(respond('G5DIVMEAN','1').result().specific,false);
 assert.equal(respond('G5B4CAP','28').r.kind,'correct')
});
test('targeted goals recommend only their own films and exercises',()=>{
 for(const [c,[film,route]] of Object.entries({"KEEP":["stonepath","keep-count/1"],"ATTRIBUTE":["whattool","what-measure/1"],"BOXPAREN":["innercard","parentheses-box/1"],"G4B4REFLECT":["restorecheck","subtraction-check/1"],"G5B3CYCLE":["votesteps","stat-study-steps/1"],"G5B3PROBLEM":["canask","stat-questions/1"],"G5B3PLAN":["fairtime","fair-study-plan/1"],"G5B3ANALYZE":["chooseview","stat-record-analysis/1"],"G4B2REASON":["twobounds","rounding/15"],"G3B3SPHERE":["sphereview","circle/8"],"PARTS":["inout","group/4"],"SHAREEQ":["dishturn","share-equally/1"],"UNITPACK":["fullset","make-units/1"],"ADDEST":["nearsum","g2-add-estimate/1"],"G3B3EXPR":["readmove","grade-three-operations/2"],"G3B3UNDO":["rewindtwo","grade-three-operations/1"],"G4B3POS":["floorpin","solid-space/8"],"G6AXIS":["axisgap","shape-symmetry/2"],"G6SYM":["foldspin","shape-symmetry/7"],"SHIFT":["tenshift","multiply/9"],"G3B3EST":["betweenprod","grade-three-operations/4"],"G4B2DIVPROP":["unitquot","division-column/11"],"FEATURE":["faceprint","solid/2"],"EDGES":["edgewalk","review/3"],"RANGESEL":["twoends","g2-number-range/1"],"G3B3MODEL":["fairtray","multiply/2"],"G4B4EXPLAIN":["provearea","concept-bridges/1"],"G5B2MEASURE":["matchscale","unit-speed/10"],"G4B2RELATED":["namebase","multiples/1"],"G3B2REL":["countunits","times-comparison/2"],"G4PART":["bluepart","multiples/10"],"G5B4EXPRREAD":["beadformula","simple-proportion/9"],"G5B3DIAM":["rimback","circle-perimeter/6"],"G6PROP":["predictpath","proportional-change/3"]})){
   const g=respond(c,p.q(p.anchor(c)).predictions.H1).result();
   assert.equal(g.watch?.[0],film,c);
   assert.equal(new URL(g.practice[0]).hash,'#'+route);
   assert.equal(new URL(g.practice[0]).searchParams.get('topic'),p.family(c).topic);
 }
});
test('no rectangle-area lesson for a purchase or division check for subtraction; prioritize the named measurement',()=>{
 for(const c of ['G4B4FORM','G4B4MODEL']){
   const g=respond(c,p.q(p.anchor(c)).predictions.H1).result();
   assert.equal(g.watch[0],c==='G4B4FORM'?'pricecard':'everybox');assert.equal(new URL(g.practice[0]).hash,c==='G4B4FORM'?'#g4-buy-now/1':'#g4-every-box/1');assert.equal(g.action,'watch')
 }
 assert.equal(11-3,8);
 assert.match(respond('L','11').result().practice[0],/#measure-length\/5$/);
 assert.match(respond('G5B4AREA','72').result().practice[0],/#polygon-area\/4$/);
 assert.match(respond('G5B4AREA','60').result().practice[0],/#polygon-area\/1$/);
 assert.match(respond('G6PRISM','54').result().practice[0],/#prism-volume\/1$/)
});
test('do not prescribe subtraction with regrouping for the addition transfer task',()=>{
 const c='G3B3BIGCALC',{a}=respond(c,'4425');
 a.events.push({type:'practice',source:'map-support',c,at:now+3,offset:a.log.length});beginCheck(p,a,c,now+4);
 const [x,y]=p.family(c).items.slice(4,6);
 p.answer(a,x.id,x.answer,'',now+5);
 assert.match(y.prompt,/合わせて/);p.answer(a,y.id,'0','',now+6);p.decide(a,'later',now+7);
 const r=p.summary(a).rows.find(x=>x.code===c),g=guide(p,a,c,reg[c],badge(p,a,r).key,now+8);
 assert.ok(!g.specific&&!g.watch&&!g.practice);
 assert.deepEqual(g.relatedFilms,[])
});
