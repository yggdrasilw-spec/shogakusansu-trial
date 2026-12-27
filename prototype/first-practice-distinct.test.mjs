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
