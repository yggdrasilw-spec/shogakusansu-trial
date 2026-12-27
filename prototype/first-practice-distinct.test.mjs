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
