import {appendUniqueFamilies} from './grade3.mjs';
import {reviewedChoices} from './reviewed-choices.mjs';
import {bandCount,medianPair,proportionalGraph} from './refutation-items.mjs';
import {withContrasts} from './contrast-items.mjs';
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
  ['EQSCENE',{target:'x1-read-expression',topic:'tb-x1-read-expression',stage:'equation-scene/1'}],
  ['EQSETS',{target:'m-equalgroups',topic:'tb-m-equalgroups',stage:'g2-factor-pairs/1'}],
  ['ITERATE',{target:'m-iteration',topic:'tb-m-iteration',stage:'g2-equal-jumps/1'}],
  ['ADDEST',{target:'n2-add-estimate',topic:'tb-n2-add-estimate',stage:'g2-add-estimate/1'}],
  ['RANGESEL',{target:'n2-classify-number',topic:'tb-n2-classify-number',stage:'g2-number-range/1'}],
  ['GROUPSTRAT',{target:'n2-group-count-strategy',topic:'tb-n2-group-count-strategy',stage:'g2-group-count/1'}],
  ['COUNT100',{target:'n2-relative',topic:'tb-n2-relative',stage:'g2-hundreds-rest/1'}],
  ['G3B3UNDO',{target:'m-inverse-operation',topic:'tb-m-inverse-operation',stage:'grade-three-operations/1'}],
  ['G3B3EXPR',{target:'m-represent',topic:'tb-m-represent',stage:'grade-three-operations/2'}],
  ['G3B3METRIC',{target:'me3-metric-structure',topic:'tb-me3-metric-structure',stage:'grade-three-operations/3'}],
  ['G3B3EST',{target:'o3-estimate',topic:'tb-o3-estimate',stage:'grade-three-operations/4'}],
  ['REPEAT',{target:'me1-arbitrary-unit',topic:'tb-me1-arbitrary-unit',stage:'measure-tiles/1'}],
  ['AREAG',{target:'me1-area-compare',topic:'tb-me1-area-compare',stage:'cover-colour/1'}],
  ['UNITPACK',{target:'m-unitize',topic:'tb-m-unitize',stage:'make-units/1'}],
  ['POSROW',{target:'g1-position',topic:'tb-g1-position',stage:'ordinal/1'}],
  ['SHAREEQ',{target:'n1-equal-share',topic:'tb-n1-equal-share',stage:'division/1'}],
  ['G3B3KILO',{target:'me3-metric-prefix',topic:'tb-me3-metric-prefix',stage:'weight/6'}],
  ['G3B3CHECK',{target:'o3-check-strategy',topic:'tb-o3-check-strategy',stage:'division-remainder/4'}],
  ['A',{target:'me4-area-rect',topic:'s4-area',stage:'area-measure/3'}],
  ['B',{target:'o2-addsub-column',topic:'s2-sub-column',stage:'strategy/6'}],
  ['R',{target:'r5-percent',topic:'s5-percent',stage:'percentage-ratio/3'}],
  ['G3FSUM',{target:'f3-frac-addsub',topic:'c-same',stage:'fraction-add-sub/1'}],
  ['G3B2SORO',{target:'o3-soroban',topic:'tb-o3-soroban',stage:'soroban-g3/1'}],
  ['G3B2BOX',{target:'x3-box-expression',topic:'tb-x3-box-expression',stage:'unknown-equation/2'}],
  ['G3B2REM',{target:'o3-div-rem',topic:'b-ceiling',stage:'division-remainder/5'}],
  ['G3B3TAPE',{target:'x3-diagram-expression',topic:'tb-x3-diagram-expression',stage:'unknown-equation/4'}],
  ['G4B2TREND',{target:'m-covariation',topic:'tb-m-covariation',stage:'change-patterns/2'}],
  ['G4B2REASON',{target:'m-reasonableness',topic:'tb-m-reasonableness',stage:'concept-bridges/3'}],
  ['G4B4GRAPH',{target:'r4-linegraph-relation',topic:'tb-r4-linegraph-relation',stage:'line-graph/13'}],
  ['G4B4EXPLAIN',{target:'x-all-communicate',topic:'tb-x-all-communicate',stage:'concept-bridges/1'}],
  ['G4B4MODEL',{target:'x-all-model',topic:'tb-x-all-model',stage:'calculation-rules/6'}],
  ['G4B4REFLECT',{target:'x-all-reflect',topic:'tb-x-all-reflect',stage:'concept-bridges/3'}],
  ['G4B4FORM',{target:'x4-formula',topic:'tb-x4-formula',stage:'area-measure/3'}],
  ['G4B4GENERAL',{target:'x4-formula-generalize',topic:'tb-x4-formula-generalize',stage:'concept-bridges/1'}],
  ['G4B4SYM',{target:'x4-symbol-expression',topic:'tb-x4-symbol-expression',stage:'concept-bridges/2'}],
  ['G5B2EXPR',{target:'x5-quantity-expression',topic:'tb-x5-quantity-expression',stage:'simple-proportion/8'}],
  ['G5B2MEASURE',{target:'m-equivalence',topic:'tb-m-equivalence',stage:'unit-speed/10'}],
  ['G5B3CONCLUDE',{target:'d5-stat-conclude',topic:'tb-d5-stat-conclude',stage:'g5-ratio-two-bases/1'}],
  ['G5B3FRACORDER',{target:'f5-frac-order-diffden',topic:'tb-f5-frac-order-diffden',stage:'fraction-add-subtract/8'}],
  ['G5B4EXPRREAD',{target:'x5-expression-read-general',topic:'tb-x5-expression-read-general',stage:'simple-proportion/9'}],
  ['G6FRULE',{target:'o6-frac-properties',topic:'tb-o6-frac-properties',stage:'fraction-distributive/1'}],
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
  const additions=upper.flat().map(family=>reviewedChoices({...family,stagePolicy:'verified'}));
  const bank=appendUniqueFamilies(withPrimaryComplete(original,grade3),additions);
  return {...bank,families:bank.families.map(withVerifiedStage)};
}

export function withPublishedBank(original,grade3,upper){
  const bank=appendUniqueFamilies(withReleaseBank(original,grade3,upper),crossGrade);
  const supplements={
    ADDEST:{
      prompt:'二つの組は 27点と 46点です。それぞれ いちばん近い10のまとまりにして たすと、見当は何点？',
      oracle:'estimateAdd',args:[27,46],answer:'80',
    },
    G3B3CHECK:{
      prompt:'色えんぴつを 6本ずつ 分けたら、4組できて、3本 あまりました。かけ算と あまりで かくにんします。はじめは 何本 ありましたか。',
      oracle:'units',args:[6,4,3],answer:'27',
    },
    G5B3FRACORDER:{
      prompt:'3/8 と 5/14 を比べると？\n1：等しい\n2：右の分数が大きい\n3：左の分数が大きい',
      oracle:'fractionOrder',args:[3,8,5,14],answer:'3',choices:['1','2','3'],
    },
  };
  const recovery=Object.fromEntries(bank.families.filter(f=>Object.hasOwn(supplements,f.code)).map(f=>[
    f.code,{...f.items[4],...supplements[f.code],id:f.code+'-reserve-first-1'},
  ]));
  return {...bank,families:bank.families.map(withContrasts),focusChecks:[proportionalGraph(),medianPair(),bandCount()],recovery};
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

const preferred={T:'early-tens/1',L:'measure-length/7',F:'frac-addsub/1'};

export function resolvedPracticeStep(family,registry){
  // Preserve the original stage on stored families, but practise folding instead of cylinder width.
  if(family.items?.[0]?.netTask)return registeredGrade3Step({...family,stage:family.quantityReview.stage},registry);
  if(family.code.startsWith('G3')||family.stagePolicy==='verified')return registeredGrade3Step(family,registry);
  const candidates=registry?.steps.filter(([, ,...topics])=>topics.includes(family.topic))||[];
  return candidates.find(([id])=>id===(family.stage||preferred[family.code]))||candidates[0];
}

const unitSymbols=new Map(Object.entries({
  mm2:'mm²',cm2:'cm²',m2:'m²',km2:'km²',cm3:'cm³',m3:'m³',
  平方ミリメートル:'mm²',平方センチメートル:'cm²',平方メートル:'m²',平方キロメートル:'km²',
  立方センチメートル:'cm³',立方メートル:'m³',キログラム:'kg',グラム:'g',
  ミリリットル:'mL',デシリットル:'dL',リットル:'L',ml:'mL',dl:'dL',l:'L',
  キロメートル:'km',ミリメートル:'mm',センチメートル:'cm',メートル:'m',パーセント:'%',
}));
const unitRequest=/(?:(秒速|分速|時速)\s*)?(?:何|なん)\s*(平方ミリメートル|平方センチメートル|平方メートル|平方キロメートル|立方センチメートル|立方メートル|キログラム|グラム|ミリリットル|デシリットル|リットル|キロメートル|ミリメートル|センチメートル|メートル|パーセント|km2|cm2|mm2|m2|cm3|m3|km\/h|m\/s|m\/分|km|cm|mm|mL|ml|dL|dl|L|l|kg|g|ha|m|t|a|%|円|分|秒|時間|度|倍|点)(?=\s*(?:ぐらい|くらい|分|に|で|を|と|か|でしょう|です|ある|あれば|あります|必要|[？?。！!、]|$))/gu;

export function responseUnit(q){
  if(q.choices||!['integer','decimal'].includes(q.format))return null;
  if(q.bandTask)return q.bandTask.total===null?'％':'人';
  if(q.pairTask)return '分';
  if(q.boxTask)return 'まい';
  if(q.waterChange)return 'dL';
  if(q.scaleSpan)return 'cm';
  if(q.lengthGap)return 'こぶん';
  if(q.trioTask)return q.trioTask.view==='sum'?'':'まい';
  if(q.swapTask)return null;
  if(q.undoTask)return 'こ';
  if(q.barTask)return '人';
  if(q.lineRead)return 'cm';
  if(q.spreadTask)return '分';
  if(q.modeTask)return '冊';
  if(q.frequency)return '人';
  if(q.plotTask)return q.plotTask.view==='time'?'分':'L';
  if(q.equalRatio)return {groups:'組',cards:'枚',tape:'cm'}[q.equalRatio.view]||null;
  if(q.inverseTask)return q.inverseTask.view==='area'?'cm':'枚';
  if(q.percentBase)return q.percentBase.view==='left'?'%':'cm';
  if(q.densityTask)return q.densityTask.unit;
  if(q.tripTask)return q.tripTask.view==='rate'?'m/s':q.tripTask.view==='distance'?'m':q.tripTask.unit;
  if(q.netTask)return '枚';
  if(q.prismTask)return q.prismTask.view==='height'?'cm':'cm³';
  if(q.diameterTask)return 'cm';
  if(q.cubicUnits)return q.cubicUnits.unit;
  if(q.volumeBox)return q.component?'こ':'cm³';
  if(q.splitAngle)return '°';
  if(q.benchmark)return null;
  if(q.fractionDecimal)return q.fractionDecimal.phase==='share'?'L':null;
  if(q.commonGrid)return q.component?'等分':null;
  if(q.reduction)return q.reduction.phase==='groups'?'組':null;
  if(q.mixedNumber)return q.component?'こ':null;
  if(q.fractionProduct)return {mass:'kg',change:'倍'}[q.fractionProduct.phase]||null;
  if(q.fractionDivisor)return q.fractionDivisor.phase==='length'?'本分':null;
  if(q.decimalQuotient)return q.decimalQuotient.phase==='pieces'?'本':null;
  if(q.decimalProduct)return {scale:'倍',mass:'kg'}[q.decimalProduct.phase]||null;
  if(q.exchange)return q.exchange.phase==='story'?'まい':q.component?'こ':null;
  if(q.columnProduct?.phase==='story')return 'まい';
  if(q.squareUnits&&q.prompt.includes('何枚'))return '枚';
  if(q.ratioTask&&q.prompt.endsWith('何個ですか。'))return '個';
  if(q.mean){
    if(q.prompt.includes('何回分'))return '回';
    if(['個','枚','本'].includes(q.mean.unit)&&q.prompt.includes('何 '+q.mean.unit+' '))return q.mean.unit;
  }
  const asks=[...q.prompt.normalize('NFKC').matchAll(unitRequest)];
  if(asks.length!==1)return null;
  const [,rate,token]=asks[0];
  const unit=unitSymbols.get(token)||token;
  if(rate&&!['m','km','cm','mm'].includes(unit))return null;
  return rate ? unit+({秒速:'/s',分速:'/分',時速:'/h'}[rate]) : unit;
}

const rulerWindows=Object.freeze({
  L1:[0,12,'テープ'],L2:[0,8,'ひも'],L3:[0,10,'紙'],L4:[0,14,'線'],
  L5:[0,15,'鉛筆'],L6:[24,41,'色をぬった部分',5],L7:[5,21,'板',5],
});

export function rulerFigure(q){
  if(q.oracle!=='gap'||q.target!=='me3-length-measure'||!Object.hasOwn(rulerWindows,q.id))return null;
  const [min,max,object,labelEvery=1]=rulerWindows[q.id];
  const [start,end]=q.args;
  if(!Number.isInteger(start)||!Number.isInteger(end)||start<min||end>max||start>=end)return null;
  return {min,max,start,end,object,labelEvery};
}
