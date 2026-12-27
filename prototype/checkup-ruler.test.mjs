import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank,responseUnit,rulerFigure} from './checkup/batches.mjs';
import {oracle} from './checkup/engine.mjs';

const read=file=>JSON.parse(fs.readFileSync(new URL('./checkup/'+file,import.meta.url)));
const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
const items=bank.families.flatMap(f=>f.items);
const all=[...items,...Object.values(bank.recovery)];
test('only the seven direct endpoint problems get ruler figures with their exact input coordinates',()=>{
  assert.equal(bank.families.length,260);
  assert.equal(items.length,1820);
  assert.equal(all.length,1823);
  assert.deepEqual(all.filter(rulerFigure).map(q=>q.id),['L1','L2','L3','L4','L5','L6','L7']);
  for(const q of all.filter(rulerFigure)){
    const {min,max,start,end}=rulerFigure(q);
    assert.deepEqual([start,end],q.args);
    assert.ok(min<=start&&start<end&&end<=max);
    assert.equal(BigInt(end-start),oracle(q)[0]);
  }
});
test('fixed units rely on an explicit single numeric request, with no conversion of numeric answers',()=>{
  const q=id=>all.find(x=>x.id===id);
  for(const [id,unit] of Object.entries({
    L1:'cm',LENMM1:'mm',A1:'cm²','G6PRISM-1':'cm³',R1:'%',
    'G3B2GKG-1':'g','G5B4CAP-3':'L','G5B4SPEED-3':'m/s',
    'G3B2ELAP-1':'分','G5B2TRI-1':'度',
  }))assert.equal(responseUnit(q(id)),unit,id);
  assert.equal(responseUnit({...q('L1'),prompt:'何 kg ですか。'}),'kg');
  assert.equal(responseUnit({...q('L1'),prompt:'何 cm と 何 mm ですか。'}),null);
  assert.equal(responseUnit({...q('L1'),prompt:'どの単位ですか。'}),null);
  assert.equal(responseUnit({...q('L1'),prompt:'80 cmの紙はいくつですか。'}),null);
  assert.equal(responseUnit({...q('L1'),choices:['8','9']}),null);
  assert.equal(responseUnit({...q('L1'),format:'fraction'}),null);
  for(const item of all.filter(x=>responseUnit(x)==='%')){
    const [num,den]=oracle(item);
    assert.equal(Number(num)/Number(den),Number(item.answer),item.id);
  }
});
