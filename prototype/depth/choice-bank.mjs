import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from '../checkup/batches.mjs';

export function choiceBankFiles(grade){
  return ['bank.json',...(grade>=3?grade3BatchFiles:[]),
    ...upperBatchFiles.filter(file=>Number(file.charAt(1))<=grade)]
}

export async function loadChoiceBank(read,graph,grade){
  const [original,...batches]=await Promise.all(choiceBankFiles(grade).map(file=>read('../checkup/'+file)));
  if(!Array.isArray(original?.families)||batches.some(batch=>!Array.isArray(batch)||!batch.length)){
    throw Error('Incomplete choice bank: file contents')
  }
  const grade3=grade>=3?batches.slice(0,grade3BatchFiles.length):[[]];
  const upper=grade>=3?batches.slice(grade3BatchFiles.length):[];
  const bank=withPublishedBank(original,grade3,upper);
  const families=new Map(bank.families.map(f=>[f.code,f]));
  for(const node of graph){
    if(node.grade==null||node.grade>grade)continue;
    const family=families.get(node.code);
    const ids=new Set(family?.items.map(item=>item.id));
    if(family?.target!==node.concept||family.grade!==node.grade||
       [node.primary,node.refute,...node.confirm,node.later].some(id=>id&&!ids.has(id))){
      throw Error('Incomplete choice bank: '+node.code)
    }
  }
  return bank
}
