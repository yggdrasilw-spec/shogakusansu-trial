import {withNextPrimary} from './next-primary.mjs';

export function withGrade3(original,grade3){
  return appendUniqueFamilies(withNextPrimary(original),grade3);
}

export function appendUniqueFamilies(base,extra){
  const families=[...base.families,...extra];
  const codes=new Set(),targets=new Set(),items=new Set();
  for(const family of families){
    if(codes.has(family.code)||targets.has(family.target))throw Error('Duplicate checkup family '+family.code);
    codes.add(family.code);
    targets.add(family.target);
    for(const item of family.items){
      if(items.has(item.id))throw Error('Duplicate checkup item '+item.id);
      items.add(item.id);
    }
  }
  return {...base,families};
}
