// Conservative QA contract only. A match is a cue to review, never a skill grant.
export const hitotsuRevision='ada2c952a353e4ada42f185b5c6df4587e085b54';
export const reviewed={
 KEEP:{topic:'tb-m-conservation',routes:['keep-count/1','keep-count/2'],similar:{
  'keep-count/1':['KEEP1','KEEP3'],'keep-count/2':['KEEP2']},
  check:'位置だけの変化と出入りのある変化。上下で石の形・大きさを変えない。',sameFacet:[5]},
 ATTRIBUTE:{topic:'tb-me1-quantity-attribute',routes:['what-measure/1','what-measure/2'],
  check:'空の重さ、高さ、満水までのかさを分ける。背の低い方が多く入る例。',sameFacet:[7]},
 BOXPAREN:{topic:'tb-x2-parens-box',routes:['parentheses-box/1','parentheses-box/2'],
  similar:{'parentheses-box/1':['BOXPAREN1']},reject:['strategy/1'],
  check:'残りをよけ、取ったまとまりから既知分を除く。括弧と□の位置を記録。',sameFacet:[5,7]},
 G4B4REFLECT:{topic:'tb-x-all-reflect',routes:['subtraction-check/1','subtraction-check/2'],reject:['concept-bridges/3'],
  check:'引いた数を戻す式の選択。誤った答えを検算で退ける判断は別。',sameFacet:[5,7]},
 G5B3CYCLE:{topic:'tb-d5-stat-cycle',routes:['stat-study-steps/1','stat-study-steps/2'],
  check:'問いから調べ方へ進む判断。別段階の選択だけでは再確認できない。',sameFacet:[]},
 G5B3PROBLEM:{topic:'tb-d5-stat-problem',routes:['stat-questions/1','stat-questions/2'],
  check:'記録した対象や項目から答えられる問いを選ぶ。問いの作成は別。',sameFacet:[5,6,7]},
 G5B3PLAN:{topic:'tb-d5-stat-plan',routes:['fair-study-plan/1','fair-study-plan/2'],
  check:'対象と測り方をそろえる。正答語の繰り返しを避けた問いでも確認。',sameFacet:[5,6,7]},
 G5B3ANALYZE:{topic:'tb-d5-stat-analyze',routes:['stat-record-analysis/1','stat-record-analysis/2'],reject:['part-graphs/7'],
  check:'前日差を調べる方法の選択。平均・割合の計算とは別。',sameFacet:[7]},
 G4B2REASON:{topic:'tb-m-reasonableness',routes:['rounding/15','rounding/16'],reject:['concept-bridges/3'],
  check:'正確な積を含む区間の選択まで。両端の見積もりは別。',sameFacet:[5,6,7]},
 G3B3SPHERE:{topic:'tb-g3-sphere',routes:['circle/8','circle/9'],reject:['circle/6','circle/7'],
  check:'名前と形の説明を読んで選ぶ。図だけの見分けは別。',sameFacet:[5,6,7]}
};
// Only actually seen examples may contaminate a test. A visit alone has no effect.
// When the practice app reports a route but not the example, flag for review.
export function exposure(code,route,kind){
 if(!['visit','worked'].includes(kind))throw Error('unknown event');
 const spec=reviewed[code];
 if(!spec?.routes.includes(route))throw Error('unreviewed practice');
 return {possibleOverlapIds:kind==='visit'?[]:[...(spec.similar?.[route]||[])],
  needsContentReview:kind==='worked'};
}

/** Gate for the review of a post-support item. Eligibility still requires regular scoring checks. */
export function afterSupportEvidence(code,{id,slot},events=[]){
 if(id.startsWith('REVIEW-'))return 'review-only';
 const spec=reviewed[code];
 if(!spec)throw Error('unreviewed goal');
 const exposures=events.map(({route,kind})=>exposure(code,route,kind));
 if(exposures.some(event=>event.possibleOverlapIds.includes(id)))return 'possible-repeat';
 if(!spec.sameFacet.includes(slot))return 'different-facet';
 if(exposures.some(event=>event.needsContentReview))return 'needs-content-review';
 return 'eligible-facet'
}
