import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {bank as full} from './catalog.mjs';
import {choiceBankFiles,loadChoiceBank} from './choice-bank.mjs';
import {childPilot} from './choice-flow.mjs';

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const {graph}=read('./catalog.json');
const now=1800000000000;

test('the scoped bank preserves all families and both entry plans for each grade',async()=>{
 for(let grade=1;grade<=6;grade++){
   const requests=[];
   const scoped=await loadChoiceBank(path=>{requests.push(path.split('/').at(-1));return read(path)},graph,grade);
   assert.deepEqual(requests,choiceBankFiles(grade));
   assert.deepEqual(scoped.families.filter(f=>f.grade<=grade),full.families.filter(f=>f.grade<=grade));
   const a=childPilot(scoped,grade,graph),b=childPilot(full,grade,graph);
   for(const until of [true,false])assert.deepEqual(a.start(until,'wide',now),b.start(until,'wide',now))
 }
});

test('a missing or empty grade-six file cannot launch a grade-six diagnosis',async()=>{
 const missing='../checkup/g6-families-03.json';
 await assert.rejects(loadChoiceBank(path=>path===missing?Promise.reject(Error('404')):read(path),graph,6),/404/);
 await assert.rejects(loadChoiceBank(path=>path===missing?[]:read(path),graph,6),/Incomplete choice bank/);
 await loadChoiceBank(path=>{
   assert.ok(!path.includes('g6-'),path);
   return read(path)
 },graph,1);
});
