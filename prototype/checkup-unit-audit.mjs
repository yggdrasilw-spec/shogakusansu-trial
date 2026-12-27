import fs from 'node:fs';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank,responseUnit} from './checkup/batches.mjs';

const read=file=>JSON.parse(fs.readFileSync(new URL('./checkup/'+file,import.meta.url),'utf8'));
const bank=withPublishedBank(read('bank.json'),grade3BatchFiles.map(read),upperBatchFiles.map(read));
const items=[...bank.families.flatMap(f=>f.items),...Object.values(bank.recovery||{})];
const candidates=[],held=[];
for(const q of items){
  const unit=responseUnit(q);
  if(unit)candidates.push({id:q.id,unit,oracle:q.oracle,prompt:q.prompt,answer:q.answer});
  else if(/(?:\b(?:cm|mm|km|mL|dL|kg|L|m|g)\b|平方|立方|単位|目盛|何時|何割|円|角度|倍|％|%)/u.test(q.prompt)){
    held.push({id:q.id,reason:q.choices?'選択式':q.format==='fraction'?'分子・分母':'答えの単位を明示する定型を確認できない'});
  }
}
if(process.argv.includes('--json'))console.log(JSON.stringify({candidates,held}));
else {
  const rows=process.argv.includes('--held') ? held : candidates;
  console.log(Object.keys(rows[0]).join('\t'));
  for(const row of rows)console.log(Object.values(row).map(s=>s.replace(/\n/g,' ')).join('\t'));
}
