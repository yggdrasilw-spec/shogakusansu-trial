import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';

const read = file => readFileSync(new URL('../docs/' + file, import.meta.url), 'utf8');
const ui = read('relearning-ui.js');
const pack = JSON.parse(read('browser-pack.json'));
const context = vm.createContext({});
vm.runInContext(ui.slice(ui.indexOf('const firstExamples={'),ui.indexOf('function exampleResource(')),context);

test('grade three worked examples swap the numbers when the assigned problem coincides', () => {
 const cases = [
  ['c-same',[1,7,2,7],'5/7'],
  ['c-unit',[1,4,3],'2/5'],
  ['s3-dec-unit',[0,1,54],'3.2'],
  ['tb-f3-dec-frac-tenth',[5,10],'7/10＝0.7'],
  ['tb-f3-dec-meaning',[1,10,7],'0.4 L'],
  ['s3-seconds',[2,57],'103秒'],
  ['tb-me3-metric-prefix',[2],'3km＝3000m'],
  ['tb-me3-metric-structure',[2],'3kg＝3000g'],
 ];
 for(const [topic,signature,ending] of cases){
  const rows=JSON.parse(read(pack.topics[topic].pool.url)).rows;
  const numbers=prompt=>[...prompt.split('\n図データ：')[0].matchAll(/\d+/g)].map(match=>+match[0]);
  const item=rows.find(row=>numbers(row.prompt).join()===signature.join());
  assert.ok(item,topic+' collision case exists');
  context.assignment={topic,item};
  const model=vm.runInContext('firstExample(assignment)',context);
  assert.equal(model.frames.at(-1)[0],ending,topic);
 }
});

test('all grade four topics have a separate three-step worked example', () => {
 const topics=Object.values(pack.topics).filter(topic=>topic.grade===4);
 assert.equal(topics.length,52);
 for(const {id,pool} of topics){
  const item=JSON.parse(read(pool.url)).rows[0];
  context.assignment={topic:id,item};
  const model=vm.runInContext('firstExample(assignment)',context);
  assert.equal(model.frames.length,3,id);
  assert.equal(new Set(model.frames.map(([diagram])=>diagram)).size,3,id);
 }
});

test('grade four numeric worked results differ from the assigned answers', () => {
 const outcomes = {
  's4-dec-div':8.4/2,'s4-dec-mul':0.14*3,'s4-div-column':1272/6,
  's4-div-invariance':138/6,'s4-order':24+12*8,'s4-round':1040,
  'tb-d4-line':21-13,'tb-d4-line-create':13+9,'tb-d4-line-read':24,
  'tb-d4-multiseries':23-16,'tb-d4-two-criteria':12+8,
  'tb-f4-dec-addsub':(7+12)/100,'tb-f4-dec-relative':4,'tb-f4-dec-times':3.7,
  'tb-f4-equivalent-frac':3*3,'tb-f4-frac-mixed':7+5,
  'tb-g4-cube-cuboid':10*12,'tb-g4-position-coordinate':10+3,
  'tb-m-corresponding-pairs':36/3,'tb-m-covariation':13*3,
  'tb-me4-area-a-ha':10*100,'tb-me4-area-unit':50*100,
  'tb-n4-estimate':110*6,'tb-n4-oku-cho':10000,'tb-n4-round-meaning':125,
  'tb-o4-div-properties':144/12,'tb-o4-four-properties':12*8,'tb-o4-soroban':0.26,
  'tb-r4-base-comparison':1/11,'tb-r4-change-feature':19-12,'tb-r4-covary':13*4,
  'tb-r4-find-related-quantity':15*4,'tb-r4-linegraph-relation':60-8,
  'tb-r4-simple-ratio':42/6,'tb-r4-table-expression':12*5,
  'tb-x4-formula':7*8,'tb-x4-formula-generalize':11*7,'tb-x4-symbol-expression':12+6,
 };
 for(const [topic,value] of Object.entries(outcomes)){
  const rows=JSON.parse(read(pack.topics[topic].pool.url)).rows;
  for(const {answer} of rows){
   const numeric=typeof answer==='object'?answer.n/answer.d:answer;
   assert.ok(Math.abs(value-numeric)>1e-10,topic+' example coincides with '+numeric);
  }
 }
 for(const topic of ['s4-angle','s4-area']){
  for(const item of JSON.parse(read(pack.topics[topic].pool.url)).rows){
   context.assignment={topic,item};
   const model=vm.runInContext('firstExample(assignment)',context);
   const workedResult=Number(/＝(\d+)/.exec(model.frames[2][0])[1]);
   assert.notEqual(workedResult,item.answer,topic+' '+item.prompt);
  }
 }
});

test('all 61 grade five topics have their own three-step worked example', () => {
 const topics=Object.values(pack.topics).filter(topic=>topic.grade===5);
 assert.equal(topics.length,61);
 for(const {id,pool} of topics){
  context.assignment={topic:id,item:JSON.parse(read(pool.url)).rows[0]};
  const model=vm.runInContext('firstExample(assignment)',context);
  assert.equal(model.frames.length,3,id);
  assert.equal(new Set(model.frames.map(([diagram])=>diagram)).size,3,id);
 }
});

test('grade five numeric examples have different answers from the complete question pools', () => {
 const outcomes = {
  "c-add": 0.4230769230769231,
  "c-common": 0.3076923076923077,
  "c-equivalent": 0.38461538461538464,
  "c-mixed-add": 3.1153846153846154,
  "c-mixed-sub": 1.8076923076923077,
  "c-reduce": 0.23076923076923078,
  "c-sub": 0.6538461538461539,
  "s5-average": 15,
  "s5-base": 500,
  "s5-dec-div": 63,
  "s5-dec-mul": 0.094,
  "s5-gcd": 42,
  "s5-lcm": 272,
  "s5-multiple": 115,
  "s5-part": 72,
  "s5-percent": 0.125,
  "s5-scale-tenth": 0.247,
  "s5-speed": 67.5,
  "s5-tri-angle": 150,
  "s5-triangle": 210,
  "s5-unit": 78,
  "s5-volume": 792,
  "tb-d5-pie-band": 100,
  "tb-d5-pie-band-create": 0.35,
  "tb-d5-pie-band-read": 65,
  "tb-f5-dec-div-meaning": 60,
  "tb-f5-dec-mul-meaning": 7.2,
  "tb-f5-div-as-frac": 0.7692307692307693,
  "tb-f5-frac-meaning-integrate": 0.5384615384615384,
  "tb-f5-frac-number-rel": 78,
  "tb-f5-frac-order-diffden": 0.19230769230769232,
  "tb-f5-frac-to-dec": 0.875,
  "tb-g5-angle-sum-quad": 160,
  "tb-g5-circumference-diameter": 14,
  "tb-g5-congruence": 13,
  "tb-g5-pi": 50.24,
  "tb-g5-polygons": 9,
  "tb-g5-prism-net": 7,
  "tb-g5-regular-polygon": 36,
  "tb-m-equivalence": 12,
  "tb-m-reference-unit": 7,
  "tb-me5-volume-capacity": 750,
  "tb-me5-volume-prop": 72,
  "tb-me5-volume-unit": 500000,
  "tb-o5-dec-properties": 62.5,
  "tb-r5-percent-expression": 127.5,
  "tb-r5-simple-prop": 264,
  "tb-r5-speed-three": 72,
  "tb-r5-unitize-per1": 13,
  "tb-x5-expression-read-general": 77,
  "tb-x5-quantity-expression": 7
};
 for(const [topic,value] of Object.entries(outcomes)){
  for(const {answer} of JSON.parse(read(pack.topics[topic].pool.url)).rows){
   const numeric=typeof answer==='object'?answer.n/answer.d:answer;
   assert.ok(Math.abs(value-numeric)>1e-10,topic+' example coincides with '+numeric);
  }
 }
 const parity=JSON.parse(read(pack.topics['s5-parity'].pool.url)).rows;
 assert.ok(parity.every(({prompt})=>!/^(102|103)は/.test(prompt)));
 const divisor=JSON.parse(read(pack.topics['s5-divisor'].pool.url)).rows;
 assert.ok(divisor.every(({prompt})=>!prompt.startsWith('6は46の')));
});

test('all 281 contents have a distinct three-step example and any linked stage owns that topic', () => {
 const require=createRequire(import.meta.url);
 const registry=require('../docs/sansu-db-links.js');
 const stages=new Map(registry.steps.map(([stage,,...topics])=>[stage,topics]));
 const topics=Object.values(pack.topics);
 assert.equal(topics.length,281);
 for(const {id,pool} of topics){
  const item=JSON.parse(read(pool.url)).rows[0];
  context.assignment={topic:id,item};
  const model=vm.runInContext('firstExample(assignment)',context);
  assert.ok(model,id);
  assert.equal(model.frames.length,3,id);
  assert.equal(new Set(model.frames.map(([diagram,caption])=>diagram+'\n'+caption)).size,3,id);
  assert.ok(model.frames.every(([diagram])=>diagram.trim()!==item.prompt.split('\n図データ：')[0].trim()),id);
  if(model.step)assert.ok(stages.get(model.step)?.includes(id),id+' '+model.step);
 }
});
test('grade six numerical worked results stay outside the complete assigned pools', () => {
 const outcomes={
  "s6-frac-div": 0.717948717948718,
  "s6-frac-mul": 0.40384615384615385,
  "s6-inverse": 54,
  "s6-letter": 324,
  "s6-proportion": 270,
  "s6-ratio": 88,
  "s6-scale": 2000,
  "tb-f6-frac-dec-mix": 1.4038461538461537,
  "tb-f6-frac-div-int": 0.022727272727272728,
  "tb-f6-frac-div-meaning": 56,
  "tb-f6-frac-mul-int": 0.7692307692307693,
  "tb-f6-frac-mul-meaning": 6,
  "tb-o6-frac-properties": 2.3076923076923075,
  "tb-r6-prop-apply": 120,
  "tb-r6-ratio": 0.2777777777777778,
  "tb-r6-ratio-meaning": 28,
  "tb-r6-scale": 8,
  "tb-x6-letter-meaning": 77,
  "s6-circle": 1384.74,
  "s6-prism": 900,
  "tb-d6-cases": 56,
  "tb-d6-cases-systematic": 56,
  "tb-d6-center": 20,
  "tb-d6-distribution": 11,
  "tb-d6-dotplot": 8,
  "tb-d6-histogram": 3,
  "tb-d6-median": 21,
  "tb-d6-mode": 14,
  "tb-g6-scale-correspondence": 1.5,
  "tb-g6-scale-shape": 60,
  "tb-g6-symmetry-properties": 14,
  "tb-me6-approx-area": 16
};
 for(const [topic,value] of Object.entries(outcomes)){
  const rows=JSON.parse(read(pack.topics[topic].pool.url)).rows;
  for(const {answer} of rows){
   const numeric=typeof answer==='object'?answer.n/answer.d:answer;
   assert.ok(Math.abs(value-numeric)>1e-10,topic+' repeats '+numeric);
  }
 }
});

test('a worked frame does not repeat an assigned arithmetic expression', () => {
 const firstExample=vm.runInContext('firstExample',context);
 const equation=text=>text.normalize('NFKC').replaceAll('−','-').replace(/\s/g,'')
  .match(/^(\d+(?:[./]\d+)?(?:[+\-×÷]\d+(?:[./]\d+)?)+)(?==|$)/)?.[1];
 let checked=0;
 for(const topic of Object.values(pack.topics)){
  for(const item of JSON.parse(read(topic.pool.url)).rows){
   const target=equation(item.prompt.split('\n')[0]);
   if(!target)continue;
   assert.ok(firstExample({topic:topic.id,item}).frames.every(([figure])=>equation(figure)!==target),topic.id+' repeats '+target);
   checked++;
  }
 }
 assert.ok(checked>1000);
});
