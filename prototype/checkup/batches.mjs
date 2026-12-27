import {appendUniqueFamilies} from './grade3.mjs';
import {withPrimaryGaps} from './primary-gaps.mjs';
import {lowerPriority} from './lower-priority.mjs';
import {crossGrade} from './cross-grade.mjs';
import {primaryComplete} from './primary-complete.mjs';

export const grade3BatchFiles=Object.freeze(['g3-families.json','g3-families-02.json','g3-families-03.json']);

export const upperBatchFiles=Object.freeze([
  'g4-families.json','g6-families.json',
  'g4-families-02.json','g4-families-03.json','g4-families-04.json',
  'g5-families.json','g5-families-02.json','g6-families-02.json','g6-families-03.json',
  'g5-families-03.json','g5-families-04.json',
]);

const establishedStages=new Map([
  ['P',{target:'r6-proportion',topic:'s6-proportion',stage:'proportional-change/2'}],
  ['D',{target:'d6-median',topic:'tb-d6-median',stage:'data-investigation/5'}],
  ['G4EQUIV',{target:'f4-equivalent-frac',topic:'tb-f4-equivalent-frac',stage:'fraction-meaning/9'}],
  ['G4FRACFORM',{target:'f4-fraction-types',topic:'tb-f4-fraction-types',stage:'fraction-meaning/10'}],
  ['G4B2DECOPS',{target:'f4-dec-addsub',topic:'tb-f4-dec-addsub',stage:'grade-four-decimal-add-sub/1'}],
]);

function withVerifiedStage(family){
  const route=establishedStages.get(family.code);
  if(!route||route.target!==family.target||route.topic!==family.topic)return family;
  return {...family,stage:route.stage,stagePolicy:'verified'};
}

export function withReleaseBank(original,grade3,upper){
  const additions=upper.flat().map(family=>({...family,stagePolicy:'verified'}));
  const bank=appendUniqueFamilies(withPrimaryComplete(original,grade3),additions);
  return {...bank,families:bank.families.map(withVerifiedStage)};
}

export function withPublishedBank(original,grade3,upper){
  return appendUniqueFamilies(withReleaseBank(original,grade3,upper),crossGrade);
}

export function withCheckupBatches(original,[first,...later]){
  return appendUniqueFamilies(withPrimaryGaps(original,first),later.flat());
}

export function withLowerPriority(original,batches){
  return appendUniqueFamilies(withCheckupBatches(original,batches),lowerPriority);
}

export function withPrimaryComplete(original,batches){
  return appendUniqueFamilies(withLowerPriority(original,batches),primaryComplete);
}

export function registeredGrade3Step(family,registry){
  if(!family.stage)return undefined;
  return registry?.steps.find(([id,,...topics])=>id===family.stage&&topics.includes(family.topic));
}
