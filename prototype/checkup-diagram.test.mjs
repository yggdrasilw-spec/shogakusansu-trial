import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {diagramFor} from './checkup/diagram-data.mjs';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from './checkup/batches.mjs';
const read=file=>JSON.parse(fs.readFileSync(new URL('./checkup/'+file,import.meta.url)));
const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
const all=[...bank.families.flatMap(f=>f.items),...Object.values(bank.recovery)];
const figured=all.flatMap(q=>{const f=diagramFor(q);return f?[{q,...f}]:[];});
const kind=t=>figured.filter(f=>f.data.type===t);
test('bank and intended diagram coverage, without synthetic prompt markup',()=>{
 assert.equal(bank.families.length,260);assert.equal(all.length,1823);assert.equal(figured.length,140);
 assert.deepEqual(Object.fromEntries(['blocks','bar','scale','ruler','tape','line','points','percent','composition','dots'].map(t=>[t,kind(t).length])),
  {blocks:35,bar:21,scale:14,ruler:7,tape:7,line:21,points:7,percent:7,composition:14,dots:7});
 for(const {q,prompt} of figured)assert.ok(prompt&&prompt.length<=q.prompt.length,q.id);
 assert.ok(!all.filter(q=>q.id.startsWith('G3B3BARMAKE')).some(diagramFor));
});
test('numeric geometry agrees with the assessment, including the zero bar and origin offsets',()=>{
 for(const {q,data:d} of figured){
   const label=q.id,ans=Number(q.answer);
   if(d.type==='line'){
     const y=(s,x)=>d.series[s].find(p=>p[0]===x)[1];
     assert.ok(d.series.every(s=>s.length===3),label);
     const query=q.prompt.split('\n').at(-1);
     const x=(query.match(/([ABC])で|([ABC])の 点/)||[]).slice(1).find(Boolean);
     if(q.lineRead?.change){
       const [left,right]=query.split('までに')[0].split('から').map(s=>d.labels.indexOf(s.replace('曜日','')));
       assert.equal(d.unit,'cm',label);
       assert.ok(left>=0&&right===left+1,label);
       const delta=y(0,right)-y(0,left);
       assert.ok(query.includes(delta>0?'深く':'浅く'),label);
       assert.equal(Math.abs(delta),ans,label);
     }else if(q.lineRead){
       const [,when]=/^([月火水]|\d+時)(?:曜日)?は何 cm/.exec(query);
       assert.equal(d.unit,'cm',label);
       assert.equal(d.labels.indexOf(when),q.lineRead.column,label);
       assert.equal(y(0,d.labels.indexOf(when)),ans,label);
     }else if(q.id.startsWith('G4LINE')){
       const [,a,b]=/([AB]) から ([BC]) まで/.exec(query);
       assert.equal(y(0,'ABC'.indexOf(b))-y(0,'ABC'.indexOf(a)),ans,label);
     }else if(q.id.startsWith('G4B2TWO'))assert.equal(Math.abs(y(0,'ABC'.indexOf(x))-y(1,'ABC'.indexOf(x))),ans,label);
     else assert.equal(y(0,'ABC'.indexOf(x)),ans,label);
   }else if(d.type==='bar'){
     if(q.id.startsWith('CHARTCOPY')){
       const [a,b]=q.args;
       if(d.rows.length===3)assert.deepEqual(d.rows[ans-1][1],[a,b],label);
       else assert.deepEqual(d.rows[0][1],[a,b],label);
     }else if(q.barTask){
       const scale=Number(/1目もりは (\d+) 人/.exec(q.prompt)[1]);
       const counts=q.prompt.split('\n').slice(-2).map(line=>line.match(/■/g).length);
       assert.equal(d.unitPerTick,scale,label);
       assert.deepEqual(d.rows[0][1],counts,label);
       const [a,b]=counts.map(n=>n*scale);
       assert.equal(q.prompt.includes('あわせる')?a+b:Math.abs(a-b),ans,label);
     }else if(q.id.startsWith('G3BAR')){
       const scale=Number(/■1こ分は\s*(\d+)/.exec(q.prompt)[1]);
       const [a,b]=d.rows[0][1].map(n=>n*scale);
       assert.equal(q.prompt.includes('合計')?a+b:Math.abs(a-b),ans,label);
     }else assert.equal(d.rows[0][1][0]*q.args[0],ans,label);
   }else if(d.type==='ruler'||d.type==='scale'){
     const [a,b]=d.bounds.map(s=>parseInt(s,10)),step=(b-a)/(d.marks.length-1);
     const result=d.type==='ruler'?(d.marks.indexOf('B')-d.marks.indexOf('A'))*step:
       d.vertical?step:a+d.marks.indexOf('▲')*step;
     assert.equal(result,ans,label);
   }else if(d.type==='tape'){
     assert.equal(d.whole-d.known,ans,label);
     assert.equal(d.labels.filter(x=>x.includes('□')).length,1,label);
     assert.equal(parseInt(d.labels[d.leftKnown?0:1],10),d.known,label);
   }else if(d.type==='percent')assert.equal(d.end-d.start,ans,label);
   else if(d.type==='composition'&&d.parts.length===1)assert.equal(Math.round(d.parts[0].ratio*100),ans,label);
   else if(d.type==='composition'){
     const [a,b]=d.parts.map(p=>Math.round(p.total*p.ratio));
     const expected=a===b?'同じ':a>b?'Aの方が多い':'Bの方が多い';
     assert.ok(q.prompt.includes(ans+'：'+expected),label);
   }else if(d.type==='dots'){
     const asked=Number(/記録が\s*(\d+)/.exec(q.prompt)[1]);
     assert.equal(d.rows.find(([v])=>v===asked)[1],ans,label);
   }else if(d.type==='blocks'&&q.id.startsWith('LENDIFF')){
     const [a,b]=d.rows.map(([,cells])=>[...cells].filter(c=>c==='■').length);
     assert.equal(Math.abs(a-b),ans,label);
   }
 }
});
