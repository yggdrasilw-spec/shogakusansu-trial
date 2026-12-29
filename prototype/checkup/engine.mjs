/* Local checkup. Diagnostic observations and practice exposure are separate records. */
export const DAY = 86_400_000;
export const version = 'checkup/1';
export function rational(raw) {
  if (typeof raw !== 'string' || raw.length > 32) return null;
  const m = /^(\d{1,12})(?:\/(\d{1,12})|\.(\d{1,12}))?$/.exec(raw.normalize('NFKC').trim());
  if (!m) return null;
  if (m[2]) return +m[2] === 0 ? null : [BigInt(m[1]),BigInt(m[2])];
  return m[3] ? [BigInt(m[1]+m[3]),10n**BigInt(m[3].length)] : [BigInt(m[1]),1n];
}
const equal = (a,b) => a && b && a[0]*b[1] === b[0]*a[1];
export const equalValue = (a,b) => !!equal(rational(a),rational(b));
// Only lowest-terms tasks ask for a particular written fraction.
function matchesForm(q,expected,actual){
  if(q.oracle!=='lowestTerms')return equalValue(expected,actual);
  const a=rational(expected),b=rational(actual);
  return !!a&&!!b&&a[0]===b[0]&&a[1]===b[1];
}
export function oracle({oracle:op,args}) {
  const values = args.map(BigInt);
  const [a,b,c,d] = values;
  switch (op) {
    case 'tens': return [10n*a+b,1n];
    case 'stated': case 'marks': case 'hollow': return [a,1n];
    case 'add': case 'rows': return [a+b,1n];
    case 'unpaired': return [a>b?a-b:b-a,1n];
    case 'max': return [a>b?a:b,1n];
    case 'min': return [a<b?a:b,1n];
    case 'place': return [100n*a+10n*b+c,1n];
    case 'collection': return [a+b,1n];
    case 'sumThree': return [a+b+c,1n];
    case 'estimateAdd': return [((a+5n)/10n+(b+5n)/10n)*10n,1n];
    // The reading times are nonnegative. -1 omits one side of a probe.
    case 'classFrequency': return [BigInt(values.slice(2).filter(v=>(a<0n||a<=v)&&(b<0n||v<b)).length),1n];
    case 'bandWidth': case 'bandCount': {
      if(a<0n||b>100n||b<=a)throw Error('invalid_band');
      if(op==='bandWidth')return [b-a,1n];
      if(c<=0n||a*c%100n||b*c%100n)throw Error('fractional_headcount');
      return [(b-a)*c/100n,1n];
    }
    case 'evenMedian': {
      if(!values.length||values.length%2)throw Error('expected_even_count');
      const sorted=values.slice().sort((a,b)=>a<b?-1:a>b?1:0),j=values.length/2;
      return [sorted[j-1]+sorted[j],2n];
    }
    case 'dataRange': {
      if(!values.length)throw Error('empty_data');
      let min=a,max=a;
      for(const n of values){if(n<min)min=n;if(n>max)max=n;}
      return [max-min,1n];
    }
    case 'singleMode': {
      const counts=[...new Set(values)].map(n=>[n,values.filter(v=>v===n).length]).sort((a,b)=>b[1]-a[1]);
      if(!counts.length||counts[0][1]===counts[1]?.[1])throw Error('ambiguous_mode');
      return [counts[0][0],1n];
    }
    case 'rangeCount': return [BigInt(values.slice(2).filter(n=>n>a&&n<b).length),1n];
    case 'place4': return [1000n*a+100n*b+10n*c+d,1n];
    case 'groupChange': return [a*(b>c?b-c:c-b),1n];
    case 'segmentCompare': {
      const left=b-a,right=d-c;
      const report=[left===right?3n:left>right?1n:2n,left>right?left-right:right-left,left,left===right?3n:left<right?1n:2n];
      return [report[Number(values[4])],1n];
    }
    case 'chartCopy': {
      const i=[0,1,2].find(index=>values[2+index*2]===a&&values[3+index*2]===b);
      return [BigInt(i+1),1n];
    }
    case 'piece': return [b,a];
    case 'flatCount': return [BigInt(values.slice(1).filter(kind=>(kind===1n||kind===2n)===Boolean(a)).length),1n];
    case 'clockPart': return [c===0n?a:b,1n];
    case 'ordinal': return [c===0n?b:a+1n-b,1n];
    case 'picRead': return [[a,b,a+b,a>b?a-b:b-a][Number(c)],1n];
    case 'gridCount': {
      const left=values.slice(2,2+Number(b)),right=values.slice(2+Number(b));
      const sum=rows=>rows.reduce((total,row)=>{
        for(let bit=row;bit>0n;bit>>=1n)total+=bit&1n;
        return total;
      },0n);
      const first=sum(left),second=sum(right);
      return [[first>second?1n:2n,first,first>second?first-second:second-first,BigInt(left.length)*4n-first][Number(a)],1n];
    }
    case 'gridJoin': {
      const rows=values.slice(1,1+Number(a));
      const isFull=rows.every(mask=>mask===rows[0])&&/^1+0*$/.test(rows[0].toString(2));
      return [isFull?1n:2n,1n];
    }
    case 'expression': {
      const index=[0,1,2].find(i=>values[2+i*3]===1n&&values[3+i*3]===a&&values[4+i*3]===b);
      return [BigInt(index+1),1n];
    }
    case 'leastGrid': case 'onCommonGrid': {
      let x=a,y=b;
      while(y)[x,y]=[y,x%y];
      const m=a/x*b;
      return op==='leastGrid'?[m,1n]:[c*m/d,m];
    }
    case 'groupsOf': return [a/b,1n];
    case 'lowestTerms': {
      let x=a,y=b;
      while(y)[x,y]=[y,x%y];
      return [a/x,b/x];
    }
    case 'mixedRemainder': return [a%b,1n];
    case 'units': return [a*b+c,1n];
    case 'balance': return [a+b-c,1n];
    case 'countSides': return [BigInt(values.slice(1).filter(s=>s===a).length),1n];
    case 'largerAmount': return [a*b>c*d?1n:2n,1n];
    case 'equalShare': {
      const size=values.length/3;
      const index=[0,1,2].find(i=>new Set(values.slice(i*size,(i+1)*size)).size===1);
      return [BigInt(index+1),1n];
    }
    case 'digit': return [a/b%10n,1n];
    case 'quot': return [a,b];
    case 'columnTens': return [a/b/10n%10n,1n];
    case 'columnDrop': return [a%(10n*b),1n];
    case 'sub': return [a-b,1n];
    case 'gap': return [b-a,1n];
    case 'area': case 'mul': case 'tile': case 'array': return [a*b,1n];
    case 'angleRemainder': return [values.slice(1).reduce((whole,known)=>whole-known,a),1n];
    case 'equalNumerator': return [a*c,b];
    case 'fractionOrder': return [a*d===c*b?1n:a*d<c*b?2n:3n,1n];
    case 'frac': return [a*d+c*b,b*d];
    case 'pct': case 'conv': return [100n*a,b];
    case 'fractionType': return [a<b?1n:2n,1n];
    case 'compareParts': return [a*b===c*d?2n:a*b>c*d?1n:3n,1n];
    case 'ratio': case 'div': return [a,b];
    case 'prop': return [b*c,a];
    case 'proportionalTable': {
      const [x1,x2,x3,y1,y2,y3]=values;
      if(values.length!==6||!(0n<x1&&x1<x2&&x2<x3))throw Error('invalid_table');
      return [x1*y2===x2*y1&&x1*y3===x3*y1?1n:2n,1n];
    }
    case 'med': {
      const ordered=[...values].sort((x,y)=>x<y?-1:x>y?1:0);
      const mid=Math.floor(ordered.length/2);
      return ordered.length%2 ? [ordered[mid],1n] : [ordered[mid-1]+ordered[mid],2n];
    }
    default: throw Error('unknown_oracle');
  }
}

const split = (q,hypotheses) => {
  const values={ordinary:q.answer,...q.predictions};
  const known=hypotheses.filter(h=>rational(values[h]));
  return known.flatMap((a,i)=>known.slice(i+1).filter(b=>!matchesForm(q,values[a],values[b]))).length;
};
function gridEvidence(q,value,expected){
  if(!q.commonGrid||!value)return null;
  const fraction=q.oracle==='onCommonGrid',den=fraction?value[1]:value[0];
  if(fraction&&den===expected[1])return 'unit';
  if(fraction&&!equal(value,expected))return null;
  const [b,d]=q.args.map(BigInt);
  if(den>0n&&den%b===0n&&den%d===0n)return 'multiple';
  return fraction?'size':null;
}
export function chooseProbe(family, answer) {
  // A reviewed contrast varies just the part implicated by this response.
  const plan=family.items[0].contrast;
  // Any unfinished equivalent answer warrants a check of when to stop.
  // The halving hypothesis still requires the specific written pair.
  const anchor=family.items[0];
  if(anchor.commonGrid){
    const v=rational(answer);
    if(v&&v[1]===1n&&!equal(v,oracle(anchor))){
      const common=gridEvidence(anchor,v,oracle(anchor));
      return family.items[common==='multiple'?1:2];
    }
  }
  if(anchor.reduction&&equalValue(anchor.answer,answer)&&!matchesForm(anchor,anchor.answer,answer))return family.items[2];
  const contrast=plan&&Object.entries(plan).find(([v])=>matchesForm(family.items[0],v,answer));
  if(contrast&&family.items[contrast[1]-1]?.role==='probe')return family.items[contrast[1]-1];
  const matching=Object.keys(family.items[0].predictions).filter(h=>matchesForm(family.items[0],family.items[0].predictions[h],answer));
  const priority=['ordinary',...matching];
  const all=['ordinary','H1','H2'];
  return family.items.filter(q=>q.role==='probe').sort((a,b)=>split(b,priority)-split(a,priority)||split(b,all)-split(a,all))[0];
}

export const create = () => ({
  version,revision:0,step:'scope',scanCount:0,active:null,focus:null,scope:[],queue:[],followups:{},seen:[],answers:[],practice:[],
});
const phaseFor = q => ['anchor','probe','replicate'].includes(q.role) ? 'diagnostic' : q.role==='delayed' ? 'delayed' : 'independent';
export const inGradeScope=(family,grade)=>Number.isInteger(family.grade)&&family.grade<=grade;
export const selectableFamilies = bank => bank.focusChecks ? [...bank.families,...bank.focusChecks] : bank.families;
const familyFor = (bank,code) => bank.families.find(f=>f.code===code)??bank.focusChecks?.find(f=>f.code===code);
const reserveFor = (bank,code) => bank?.recovery?.[code];
export const current = (bank,s) => {
  const reserve=reserveFor(bank,s.focus);
  const f=familyFor(bank,s.focus);
  const q=f?.items.find(q=>q.id===s.active)||f?.retryPair?.find(q=>q.id===s.active)||
    (reserve && reserve.id===s.active ? reserve : null);
  // Never change the question or the meaning of a radio button mid-draft.
  if(q?.previous&&s.activeEdition===q.previous.edition)return q.previous;
  if(q?.legacy&&!s.activeEdition)return q.legacy;
  // Fewer rows are an alternative direct reading after a reading hold.
  // After a wrong number the same graph is only a contrast.
  if((q?.pollTask||q?.lineRead||q?.barTask)&&q.component&&(s.routing?.why??s.questionReason)?.kind==='accessible')
    return {...q,component:false};
  return q;
};
function summary(s) { s.active=null; s.step='summary'; delete s.questionReason; }
function show(s,q) {
  if (!q || s.seen.includes(q.id)) {summary(s);return false;}
  delete s.questionReason;
  if(q.edition)s.activeEdition=q.edition;
  else delete s.activeEdition;
  s.active=q.id;s.step='question';s.seen.push(q.id);return true;
}
function advanceSurvey(bank,s,last,heldReason) {
  while(s.queue.length) {
    s.focus=s.queue.shift();
    const f=familyFor(bank,s.focus);
    const pending=pendingFollowup(s,f);
    if(s.followups) delete s.followups[s.focus];
    if(pending) return showFollowup(s,f,pending.question,pending.reason);
    const q=f.items[0];
    if(!s.seen.includes(q.id)){
      return heldReason?showRoute(s,f,q,'access-deferred',last,heldReason):show(s,q);
    }
  }
  summary(s);
}

/* concept-map/index.json 4.4-final upstream 1fc1bddfeaf9fa9d3f4aa124936bb2b69dd7c85ac4656efce53a04a151602866; active hard edges only. */

/* Curriculum hard edges select a possible prerequisite. Only reviewed item-path rows
 * below can contribute indirect evidence. Neither map changes a direct result. */
const hardPrerequisites = {
  "d3-bar-create":["d3-bar"],
  "d3-bar-read":["d3-bar"],
  "d3-bar-scale":["d3-bar"],
  "d4-line-create":["d4-line"],
  "d4-line-read":["d4-line"],
  "d4-multiseries":["d4-line"],
  "d4-two-criteria":["d3-classify-table"],
  "d5-pie-band-create":["d5-pie-band"],
  "d5-pie-band-read":["d5-pie-band"],
  "d6-cases-systematic":["d6-cases"],
  "d6-center":["d5-average","d6-median","d6-mode"],
  "d6-critical":["d6-stat-choice"],
  "d6-stat-choice":["d5-stat-cycle"],
  "f2-simple-frac":["n1-equal-share"],
  "f3-dec-addsub":["f3-dec-meaning"],
  "f3-dec-frac-tenth":["f3-dec-unit","f3-unit-frac"],
  "f3-dec-meaning":["f3-dec-unit"],
  "f3-frac-addsub":["f3-unit-frac"],
  "f3-frac-comparable":["f3-unit-frac"],
  "f3-frac-meaning":["n1-equal-share"],
  "f3-unit-frac":["f3-frac-meaning"],
  "f4-dec-addsub":["f4-dec-relative"],
  "f4-dec-div-int":["f4-dec-relative","o3-div-meaning"],
  "f4-dec-mul-int":["f4-dec-relative","o2-mul-meaning"],
  "f4-dec-relative":["f3-dec-meaning"],
  "f4-dec-times":["f4-dec-relative"],
  "f4-equivalent-frac":["f3-frac-comparable"],
  "f4-frac-mixed":["f3-frac-addsub","f4-fraction-types"],
  "f4-fraction-types":["f3-unit-frac"],
  "f5-common-denom":["f5-frac-equivalence-order"],
  "f5-dec-div":["f5-dec-div-meaning","o4-div-column"],
  "f5-dec-div-meaning":["f4-dec-times"],
  "f5-dec-mul":["f5-dec-mul-meaning","o3-mul-column"],
  "f5-dec-mul-meaning":["f4-dec-times"],
  "f5-div-as-frac":["f3-frac-meaning","o3-div-meaning"],
  "f5-frac-addsub-diffden":["f3-frac-addsub","f5-common-denom"],
  "f5-frac-equivalence-order":["f4-equivalent-frac"],
  "f5-frac-meaning-integrate":["f3-frac-meaning","f5-div-as-frac"],
  "f5-frac-number-rel":["f3-dec-meaning","f3-frac-meaning"],
  "f5-frac-order-diffden":["f5-frac-equivalence-order"],
  "f5-frac-to-dec":["f5-div-as-frac"],
  "f5-reduce":["f5-frac-equivalence-order"],
  "f6-frac-dec-mix":["f5-frac-number-rel"],
  "f6-frac-div":["f6-frac-div-meaning","f6-frac-mul"],
  "f6-frac-div-int":["f3-unit-frac","o3-div-meaning"],
  "f6-frac-div-meaning":["f5-dec-div-meaning"],
  "f6-frac-mul":["f6-frac-mul-meaning"],
  "f6-frac-mul-int":["f3-unit-frac","o2-mul-meaning"],
  "f6-frac-mul-meaning":["f5-dec-mul-meaning"],
  "g2-elements":["g2-tri-quad"],
  "g2-rect-square-righttri":["g2-elements","g2-tri-quad"],
  "g3-isosceles-equilateral":["g2-tri-quad"],
  "g4-lines-planes":["g4-cube-cuboid"],
  "g4-net-view":["g4-cube-cuboid"],
  "g4-quad-properties":["g4-quadrilaterals"],
  "g4-quadrilaterals":["g4-parallel-perp"],
  "g5-angle-sum-quad":["g5-angle-sum-tri"],
  "g5-circumference-diameter":["g5-pi"],
  "g5-pi":["g3-circle-elements"],
  "g5-polygons":["g2-tri-quad"],
  "g5-regular-polygon":["g5-polygons"],
  "g6-scale-correspondence":["g6-scale-shape"],
  "g6-scale-survey":["g6-scale-correspondence"],
  "g6-symmetry-properties":["g6-symmetry"],
  "i5-gcd":["i5-divisor"],
  "i5-lcm":["i5-multiple"],
  "me2-capacity":["me1-arbitrary-unit","me1-capacity-compare"],
  "me2-capacity-units":["me2-capacity"],
  "me2-length-cm-mm-m":["me2-length-unit"],
  "me2-length-unit":["me1-arbitrary-unit"],
  "me3-length-km":["me2-length-cm-mm-m"],
  "me3-length-measure":["me2-length-unit"],
  "me3-second":["me2-time-units"],
  "me3-timecalc":["me2-time-units"],
  "me3-weight-gkg":["me3-weight-measure"],
  "me4-angle-measure":["g3-angle"],
  "me4-area-rect":["me4-area-unit"],
  "me5-area-polygons":["me4-area-rect"],
  "me5-volume-box":["me5-volume-unit"],
  "me5-volume-capacity":["me5-volume-unit"],
  "me6-area-circle":["g5-pi"],
  "me6-volume-prism":["g5-prism-cylinder","me5-volume-box"],
  "n1-orderline":["n1-compare"],
  "n1-three-digit-simple":["n1-tens-unit"],
  "n1-two-digit":["n1-tens-unit"],
  "n2-four-digit":["n1-three-digit-simple"],
  "n2-placevalue":["n1-three-digit-simple"],
  "n2-relative":["n2-placevalue"],
  "n2-unit-ten-hundred-thousand":["n2-placevalue"],
  "n3-hundred-million":["n3-man"],
  "n3-man":["n2-four-digit"],
  "n3-times10":["n3-man"],
  "n4-estimate":["n4-round"],
  "n4-purposeful-rounding":["n4-round-meaning"],
  "n4-round":["n4-round-meaning"],
  "n5-scale10":["n3-times10"],
  "o1-add-basic":["o1-compose10"],
  "o1-add-meaning":["n1-count"],
  "o1-addsub-2digit-simple":["o1-add-basic","o1-sub-basic"],
  "o1-addsub-expression":["o1-add-meaning","o1-sub-meaning"],
  "o1-compose10":["n1-tens-unit"],
  "o1-sub-meaning":["n1-count"],
  "o2-addsub-3simple":["o2-addsub-column"],
  "o2-addsub-column":["o1-addsub-2digit-simple"],
  "o2-addsub-properties":["o1-addsub-expression"],
  "o2-kuku":["o2-mul-meaning"],
  "o2-mul-expression":["o2-mul-meaning"],
  "o2-mul-properties":["o2-mul-expression"],
  "o2-tens-mul":["o2-kuku"],
  "o3-addsub-large":["o2-addsub-3simple"],
  "o3-distributive":["o2-mul-properties"],
  "o3-div-basic":["o2-kuku","o3-div-meaning"],
  "o3-div-relations":["o3-div-meaning"],
  "o3-div-rem":["o3-div-basic"],
  "o3-mul-column":["o2-kuku"],
  "o4-div-column":["o3-div-basic"],
  "o4-div-invariance":["o4-div-properties"],
  "o4-div-properties":["o3-div-relations"],
  "o4-soroban":["o3-soroban"],
  "r4-change-feature":["r4-find-related-quantity"],
  "r4-linegraph-relation":["r4-covary"],
  "r4-simple-ratio":["r4-base-comparison"],
  "r4-table-expression":["r4-covary"],
  "r5-per-unit":["r5-unitize-per1"],
  "r5-percent":["r5-ratio-meaning"],
  "r5-percent-expression":["r5-ratio-meaning"],
  "r5-ratio-meaning":["r4-base-comparison","r4-simple-ratio"],
  "r5-simple-prop":["r4-table-expression"],
  "r5-speed":["r5-per-unit"],
  "r5-speed-three":["r5-speed"],
  "r6-prop-apply":["r6-proportion"],
  "r6-proportion":["r5-simple-prop"],
  "r6-ratio":["r6-ratio-equivalent","r6-ratio-meaning"],
  "r6-ratio-equivalent":["r6-ratio-meaning"],
  "r6-scale":["r6-ratio"],
  "x4-symbol-expression":["x3-box-expression"],
  "x6-letter-expression":["x5-quantity-expression","x6-letter-meaning"],
  "x6-letter-meaning":["x5-quantity-expression"]
};
const qRows = [
  {items:['F1','F5','F6','F7'], target:'f5-frac-addsub-diffden',
    paths:[['f4-equivalent-frac'],['f4-equivalent-frac','f5-common-denom']],
    basis:'式と量の回答が、異なる分母でも同じ大きさを保つ扱いと整合する。通分の手順は回答から特定できない。'},
  {items:['P1','P5','P6','P7'], target:'r6-proportion',
    paths:[['r5-simple-prop'],['r5-simple-prop','r4-simple-ratio']],
    basis:'対応する量を同じ倍率で変えた答え。何を一つ分にしたか、使った手順までは不明。'},
  {items:['A1','A5','A6','A7'], target:'me4-area-rect',
    paths:[['me4-area-unit','o2-kuku'],['me4-area-unit'],[]],
    basis:'敷き詰め・かけ算・公式の暗記で同じ答えになり得る。面積単位やかけ算は必要に応じて別に確かめる。'},
  {items:['G3DUNIT-1','G3DUNIT-5','G3DUNIT-6','G3DUNIT-7'], target:'f3-dec-unit',
    paths:[['f3-dec-meaning'],['f3-dec-meaning','m-unitize']],
    basis:'0.1の個数と量の答えが対応した。具体的にまとまりを作ったかは分からない。'},
  {items:['G4DECUNIT-1','G4DECUNIT-5','G4DECUNIT-6','G4DECUNIT-7'], target:'f4-dec-relative',
    paths:[['f3-dec-meaning','f3-dec-unit'],[]],
    basis:'位の関係を使う方法と、位を機械的に動かす方法がある。土台の理解は別問で確かめる。'},
  {items:['CAPCAL1','CAPCAL6'], target:'me2-capacity',
    paths:[['me2-capacity-units']],
    basis:'混合単位の量をdLで答えるにはLとdLの関係を使う。加減のやり方や実測の操作は分からない。'},
  {items:['R1','R6'], target:'r5-percent',
    paths:[['r5-ratio-meaning']],
    basis:'全体を基準にした部分の大きさを扱う。百分率の出し方や、割合から全体を逆算できるかは別に確認する。'},
  {items:['G5B3BAND-1','G5B3BAND-6'], target:'d5-pie-band-create',
    paths:[['r5-percent']],
    basis:'100人でない集団の人数から百分率を求める。帯の境界を描いた証拠はない。'},
  {items:['G5B3CONCLUDE-1','G5B3CONCLUDE-7'], target:'d5-stat-conclude',
    paths:[['r5-ratio-meaning']],
    basis:'大きさの違う集団を比べるため、各集団の全体を基準にする。人数の大小だけでは正解できない。'},
  {items:['G6RUNIT-1','G6RUNIT-7'], target:'r6-ratio-meaning',
    paths:[['me3-weight-gkg']],
    basis:'異なる単位で示された質量を比べるため、gとkgの関係を使う。どちらの単位にそろえたかは分からない。'},
  {items:['G3B3KILO-1','G3B3KILO-7'], target:'me3-metric-prefix',
    paths:[['me3-weight-gkg']],
    basis:'gとkgの換算を伴う質量の比較。長さの単位関係や割り算のやり方は確認していない。'},
  {items:['G3B3METRIC-1','G3B3METRIC-7'], target:'me3-metric-structure',
    paths:[['me2-length-cm-mm-m']],
    basis:'同じ長さをcmとmm、またはmとcmで表す。一問で確認できるのはその二つの単位の関係まで。'},
];
const itemEvidence=new Map(qRows.flatMap(row=>row.items.map(id=>[id,row])));
export const evidenceForItem=id=>itemEvidence.has(id)?structuredClone(itemEvidence.get(id)):null;
const strand=f=>f.target.match(/^[a-z]+/)?.[0]||'other';
const domain=f=>({g:'geometry',me:'measurement',d:'data',r:'relations',x:'relations'})[strand(f)]||'number';
const diagnosticAnswer=row=>row.phase==='diagnostic'&&['correct','wrong'].includes(row.result);
const newRouting=(grade,revision,frontier=1)=>({grade,revision,frontier,tallies:{},seenDomains:{},detours:0,why:null,practice:null});

function resumeLegacyRouting(bank,s,active) {
  if(Object.hasOwn(s,'routing'))return;
  const chosen=bank.families.filter(f=>s.scope.includes(f.code));
  const grade=Math.max(0,...chosen.map(f=>f.grade||0));
  const full=grade&&bank.families.filter(f=>inGradeScope(f,grade)).map(f=>f.code);
  if(!full||full.length!==s.scope.length||full.some(code=>!s.scope.includes(code)))return;
  s.routing=newRouting(grade,s.revision,active?.role==='anchor'?familyFor(bank,s.focus).grade||1:1);
  const shown=new Set(s.seen);
  const latest=chosen.filter(f=>shown.has(f.items[0].id)).reduce((max,f)=>Math.max(max,f.grade),1);
  s.routing.frontier=Math.max(s.routing.frontier,latest);
}
const accessHold=reason=>reason==='reading'||reason==='input';

// Reviewed pairs with fewer graph rows and the same reading task.
// A shorter prompt or reduced maths load alone does not qualify.
// The short picture for ADDUNDO stays component evidence, even on access holds.
const readingAlternatives={
  'G3B2BOX-1':'G3B2BOX-2',
  'G3B3TICKS-1':'G3B3TICKS-2',
  CAPCAL1:'CAPCAL2',
  LENDIFF1:'LENDIFF2',
  ADDTRIO1:'ADDTRIO2',
  ADDSWAP1:'ADDSWAP2',
  ADDUNDO1:'ADDUNDO2',
  'G5B3CONCLUDE-1':'G5B3CONCLUDE-2',
  'G3BAR-1':'G3BAR-2',
  'G4LINE-1':'G4LINE-2',
  'G4B2READ-1':'G4B2READ-3',
  'G4B2TWO-1':'G4B2TWO-3',
};
function isAccessAlternative(original,item,reason) {
  return original&&item?.role==='probe'&&item.target===original.target&&
    (reason==='reading'?item.id===readingAlternatives[original.id]:!original.choices?.length&&Boolean(item.choices?.length));
}
function accessibleProbe(f,q,reason,seen) {
  return f.items.find(item=>!seen.includes(item.id)&&isAccessAlternative(q,item,reason));
}
function pendingFollowup(s,f) {
  const id=s.followups?.[f.code];
  if(!id)return null;
  const question=f.items.find(item=>item.id===id&&!s.seen.includes(id));
  if(!question)return null;
  const last=s.answers.findLast(row=>row.code===f.code&&row.phase==='diagnostic');
  if(last?.result!=='held'||!accessHold(last.reason))return {question};
  const source=f.items.find(item=>item.id===last.item);
  return isAccessAlternative(source,question,last.reason)?{question,reason:last.reason}:null;
}
function showFollowup(s,f,q,reason) {
  return showRoute(s,f,q,reason?'accessible':q.role==='replicate'?'replicate':'contrast',f,reason);
}

export function nextQuestionReason(bank,s) {
  const info=s.routing?.why??s.questionReason;
  if(s.step!=='question'||s.active!==info?.item)return null;
  if(info.kind!=='accessible')return info;

  // Preserve a displayed question and its draft when opening a pre-fix save.
  // Explain what that question actually checks, even if its old label was wrong.
  const family=familyFor(bank,info.from);
  const held=s.answers.findLast(row=>row.code===info.from&&row.result==='held'&&accessHold(row.reason));
  const source=family?.items.find(item=>item.id===held?.item);
  const active=current(bank,s);
  if(held&&isAccessAlternative(source,active,held.reason))return info;
  return {...info,kind:active?.target===source?.target?'access-held':'access-deferred'};
}
function showRoute(s,f,q,kind,from,heldReason) {
  if(!show(s,q))return false;
  const route=s.routing;
  const why={kind,from:from?.code||null,to:f.code,item:q.id,...(heldReason?{heldReason}:{})};
  if(!route){
    if(heldReason)s.questionReason=why;
    return true;
  }
  route.why=why;
  if(q.role==='anchor'&&kind!=='prerequisite'){
    route.frontier=Math.max(route.frontier,f.grade);
    (route.tallies[f.grade]??={anchors:0,correct:0}).anchors++;
    const key=domain(f);
    route.seenDomains[key]=(route.seenDomains[key]||0)+1;
  }
  return true;
}
function adaptiveAdvance(bank,s,last,result,heldReason) {
  const route=s.routing;
  if(!route)return advanceSurvey(bank,s,last,heldReason);
  const available=s.queue.map(code=>familyFor(bank,code)).filter(Boolean);
  for(const f of available){
    if(!s.followups?.[f.code])continue;
    const pending=pendingFollowup(s,f);
    delete s.followups[f.code];
    if(!pending)continue;
    s.queue=s.queue.filter(code=>code!==f.code);
    s.focus=f.code;
    return showFollowup(s,f,pending.question,pending.reason);
  }
  const possible=available.filter(f=>f.grade>=route.frontier&&!s.seen.includes(f.items[0].id));
  if(!possible.length){
    route.deferred=[...new Set([...(route.deferred||[]),...s.queue])].filter(code=>{
      const f=familyFor(bank,code);
      return f&&!s.seen.includes(f.items[0].id);
    });
    s.queue=[];summary(s);return;
  }
  const tally=route.tallies[route.frontier];
  const advance=!route.coverage&&result==='correct'&&tally?.anchors>=2&&tally.correct>0;
  const wanted=advance&&possible.some(f=>f.grade>route.frontier)?route.frontier+1:route.frontier;
  const grade=Math.min(...possible.filter(f=>f.grade>=wanted).map(f=>f.grade));
  const support=f=>result==='correct'&&last&&hardPrerequisites[f.target]?.includes(last.target)?0:1;
  const ranked=possible.filter(f=>f.grade===grade).sort((a,b)=>
    (route.seenDomains[domain(a)]||0)-(route.seenDomains[domain(b)]||0)||
    support(a)-support(b)||
    Number(last&&strand(b)===strand(last))-Number(last&&strand(a)===strand(last)));
  const next=ranked[0];
  s.queue=s.queue.filter(code=>code!==next.code);
  s.focus=next.code;
  const kind=heldReason?'access-deferred':route.coverageStart?'coverage-restart':!last?'start':grade>route.frontier?'step-up':'breadth';
  delete route.coverageStart;
  return showRoute(s,next,next.items[0],kind,last,heldReason);
}
const targetErrors=(s,f)=>s.answers.filter(row=>!row.component&&row.code===f.code&&row.result==='wrong'&&row.phase==='diagnostic'&&
  f.items.some(q=>q.id===row.item&&q.target===f.target&&q.edition===row.edition));
function considerPractice(bank,s,f) {
  if((f.review||f.quantityReview)&&!contrastTip(f,s))return false;
  const route=s.routing;
  const errors=targetErrors(s,f).filter(row=>row.revision>=route.revision);
  if(new Set(errors.map(row=>row.context)).size<2)return false;
  if(!route.practice||errors.length>=route.practice.errors)route.practice={
    code:f.code,kind:'repeated-disagreement',errors:errors.length,contexts:new Set(errors.map(row=>row.context)).size
  };
  if(route.detours||s.scanCount>=11||route.why?.kind==='prerequisite')return false;
  // Copying the end minute does not by itself suggest a problem converting hours.
  if(f.items[0].elapsed&&contrastTip(f,s)!==f.hypotheses[0])return false;
  // A height-selection pattern does not justify a detour to rectangle multiplication.
  if(f.quantityReview?.skipRectangleForHeight&&contrastTip(f,s)===f.hypotheses[1])return false;
  // This task checks averaging, not mode or median calculation. The grade 5
  // missing-observation check probes a separate issue and is not a proxy.
  if(f.items[0].mean)return false;
  // Neither position nor bringing a digit down is a test of division facts.
  if(f.items[0].divisionWork)return false;
  // Supplied products do not test fact recall. Exchanging a unit across
  // zero does not establish a gap in simpler three-digit calculations.
  if(f.items[0].columnProduct||f.items[0].exchange)return false;
  // A scale error alone does not establish a gap in integer arithmetic or division meaning.
  if(f.items[0].decimalProduct||f.items[0].decimalQuotient)return false;
  // Reversing the quotient or using a product need not imply a multiplication gap.
  if(f.items[0].fractionDivisor)return false;
  // A product alone does not establish a need to relearn fraction meaning.
  if(f.items[0].fractionProduct)return false;
  // Counting the fractional pieces does not test addition or classification.
  if(f.items[0].mixedNumber)return false;
  // Unfinished simplification is not evidence of a fraction comparison error.
  if(f.items[0].reduction)return false;
  // A decimal response alone cannot establish a gap in representing equal shares as fractions.
  if(f.items[0].fractionDecimal)return false;
  // Comparison can fail even when equivalence is understood.
  if(f.items[0].benchmark)return false;
  // A turn or subtraction error is not evidence about comparing ray lengths.
  if(f.items[0].splitAngle)return false;
  // A single layer or a front slice says nothing about m³ ↔ cm³ conversion.
  if(f.items[0].volumeBox)return false;
  // Neither a half-length nor multiplying to recover one share proves a forward pi gap.
  if(f.items[0].diameterTask)return false;
  // The orientation of a prism and equal layers do not test solid classification.
  if(f.items[0].prismTask)return false;
  // A missing panel does not establish a prism identification gap.
  if(f.items[0].equalRatio||f.items[0].inverseTask||f.items[0].percentBase||f.items[0].densityTask||f.items[0].tripTask||f.items[0].speedTask||f.items[0].netTask)return false;
  // A usable nonminimal denominator does not establish a comparison gap.
  if(f.items[0].commonGrid)return false;
  const allowed=hardPrerequisites[f.target]||[];
  const candidates=bank.families.filter(p=>allowed.includes(p.target)&&s.queue.includes(p.code)&&
    !s.seen.includes(p.items[0].id)&&p.grade<=f.grade&&p.grade>=f.grade-2);
  const inferred=currentObservations(bank,s).indirect;
  const corroboration=f=>new Set((inferred.get(f.target)||[]).filter(e=>e.common).map(e=>e.source+'/'+e.context)).size;
  const prior=candidates.sort((a,b)=>Number(corroboration(a)>=2)-Number(corroboration(b)>=2)||b.grade-a.grade)[0];
  if(!prior)return false;
  route.detours++;
  s.queue=s.queue.filter(code=>code!==prior.code);
  s.focus=prior.code;
  return showRoute(s,prior,prior.items[0],'prerequisite',f);
}

function currentObservations(bank,s) {
  const items=new Map(bank.families.flatMap(f=>f.items.map(q=>[q.id,q])));
  for(const f of bank.families)for(const q of f.retryPair||[])items.set(q.id,q);
  for(const q of Object.values(bank.recovery||{}))items.set(q.id,q);
  const direct=new Map(),hints=new Map(),indirect=new Map(),sourceMiss=new Map(),presented=new Set();
  for(const id of s.seen){const q=items.get(id);if(q)presented.add(q.target);}
  for(const row of s.answers){
    const q=items.get(row.item);
    if(!q||row.component)continue;
    if(row.result==='correct'||row.result==='wrong'){
      const records=direct.get(q.target)||[];
      records.push(row);direct.set(q.target,records);
      if(row.result==='wrong')sourceMiss.set(q.target,row.revision);
    }else{
      const records=hints.get(q.target)||[];
      records.push(row);hints.set(q.target,records);
    }
  }
  for(const row of s.answers){
    const q=items.get(row.item),review=itemEvidence.get(row.item);
    if(row.component||row.result!=='correct'||!review||q?.target!==review.target||row.revision<=(sourceMiss.get(q.target)??-1))continue;
    for(const skill of new Set(review.paths.flat())){
      const records=indirect.get(skill)||[];
      records.push({item:row.item,source:q.target,context:row.context,
        common:review.paths.every(path=>path.includes(skill)),basis:review.basis,revision:row.revision});
      indirect.set(skill,records);
    }
  }
  return {direct,hints,indirect,presented};
}

export function surveyProgress(bank,s,now=Date.now()) {
  // Optional tasks share a concept with a grade item, not its direct evidence.
  const focused=bank.focusChecks?.find(f=>s.scope.length===1&&s.scope[0]===f.code);
  if(focused)bank={...bank,families:[focused]};
  const evidence=currentObservations(bank,s);
  const scoped=bank.families.filter(f=>s.scope.includes(f.code));
  const concepts=scoped.map(f=>{
    const own=evidence.direct.get(f.target)||[],help=evidence.hints.get(f.target)||[];
    const lastWrong=own.filter(row=>row.result==='wrong').at(-1);
    const from=(evidence.indirect.get(f.target)||[]).filter(row=>!lastWrong||row.revision>lastWrong.revision);
    const common=new Set(from.filter(row=>row.common).map(row=>row.source+'/'+row.context));
    const correct=own.filter(row=>row.result==='correct').length, wrong=own.length-correct;
    const established=observation(bank,s,f.code,now);
    const trailingWrong=own.slice(1+own.findLastIndex(row=>row.result==='correct')).filter(diagnosticAnswer);
    // H1/H2 are local to a family. A component can contribute a direct
    // response for another target, never that other family's hypothesis.
    const localErrors=trailingWrong.filter(row=>row.code===f.code&&row.edition===f.items.find(q=>q.id===row.item)?.edition);
    const hypotheses=(f.review||f.quantityReview)&&!contrastTip(f,s)?[]:[...new Set(localErrors.flatMap(row=>row.matches||[]))].map(key=>({
      key,contexts:new Set(localErrors.filter(row=>row.matches?.includes(key)).map(row=>row.context)).size
    }));
    const disputed=lastWrong&&own.some(row=>row.result==='correct')&&lastWrong.revision>own.filter(row=>row.result==='correct').at(-1).revision;
    const observationState=disputed?'mixed':established.status==='delayed'?'delayed':established.status==='independent'?'independent':
      correct&&wrong?'mixed':wrong?'check-again':correct?'direct-correct':
      help.some(row=>row.result.startsWith('supported_'))||established.status==='supported'?'supported':
      help.length?'held':common.size>=2?'indirect-consistent':from.length?'check-again':'unconfirmed';
    return {code:f.code,target:f.target,grade:f.grade,domain:domain(f),state:observationState,directCorrect:correct,
      directWrong:wrong,presented:evidence.presented.has(f.target),held:help.filter(row=>row.result==='held').length,
      supported:help.filter(row=>row.result.startsWith('supported_')).length,
      evidence:from,hypotheses,canDelay:established.canDelay,pendingDate:established.pendingDate};
  });
  return {scopeCount:concepts.length,reviewedItems:[...itemEvidence.keys()].filter(id=>bank.families.some(f=>f.items.some(q=>q.id===id))).length,
    presented:concepts.filter(c=>c.presented).length,direct:concepts.filter(c=>c.directCorrect||c.directWrong).length,
    withoutDirect:concepts.filter(c=>!c.directCorrect&&!c.directWrong).length,remaining:s.queue.length,
    deferred:s.routing?.deferred?.length??0,
    answeredThisRound:s.scanCount,limit:12,frontierGrade:s.routing?.frontier??null,
    nextReason:nextQuestionReason(bank,s),
    suggestedPractice:s.routing?.practice??null,concepts};
}


// A supported, held or missed attempt cannot complete a two-item check.
// Start the replacement pair together and never join answers across pairs.
function checkPair(f,s){
  const standard=f.items.slice(4,6);
  // Never combine one old response with one item of a redesigned pair.
  if((standard[0].boxTask||standard[0].waterChange||standard[0].scaleSpan||standard[0].lengthGap||standard[0].trioTask||standard[0].undoTask||standard[0].swapTask||standard[0].pollTask||standard[0].barTask||standard[0].lineRead||standard[0].spreadTask||standard[0].modeTask||standard[0].frequency)&&s.answers.some(r=>r.item===standard[0].id&&!r.edition)&&
    !s.answers.some(r=>r.item===standard[1].id))return f.retryPair;
  if(f.retryPair&&s.answers.some(r=>r.code===f.code&&r.result!=='correct'&&standard.some(q=>q.id===r.item)))return f.retryPair;
  return standard;
}
export function nextCheck(family,s,bank) {
  if(family.retryPair){
    const [first,transfer]=checkPair(family,s);
    if(!s.seen.includes(first.id))return first;
    if(!s.seen.includes(transfer.id)&&s.answers.some(r=>r.item===first.id&&r.result==='correct'))return transfer;
    return undefined;
  }
  const standard=family.items.find(q=>['independent','transfer'].includes(q.role)&&!s.seen.includes(q.id));
  if(standard) return standard;
  const reserve=reserveFor(bank,family.code);
  if(!reserve||s.step!=='practice'||s.seen.includes(reserve.id)) return undefined;
  const missed=s.answers.find(e=>e.item===family.items[4].id&&['held','wrong'].includes(e.result));
  if(missed&&s.practice.some(e=>e.code===family.code&&e.kind!=='link_opened'&&e.revision>missed.revision)) return reserve;
  return undefined;
}

// A practice choice is a suggestion based on an observed sequence, not a
// diagnosis. A component alone cannot establish a repeated difficulty.
export function percentPractice(s){
  const rows=s.answers.filter(r=>r.code==='R');
  const anchor=rows.find(r=>r.item==='R1'&&r.result==='wrong');
  const repeat=rows.find(r=>r.item==='R4'&&r.result==='wrong');
  if(!anchor||!repeat||repeat.revision<=anchor.revision||
    rows.some(r=>r.revision>repeat.revision&&r.result==='correct'))return null;
  for(const [probe,key,stage] of [['R2','H1','percentage-ratio/4'],['R3','H2','percentage-ratio/3']]){
    const check=rows.find(r=>r.item===probe&&r.result==='wrong'&&r.revision>anchor.revision&&r.revision<repeat.revision);
    if(check&&[anchor,check,repeat].every(r=>r.matches?.includes(key)))return {probe,stage};
  }
  return null;
}

// The probe can refute a reading of the anchor. A held or assisted response
// cannot corroborate it. A later independent response supersedes the tip.
export function contrastTip(f,s){
  if(!f.items[0].contrast||!f.hypotheses)return null;
  const rows=s.answers.filter(r=>r.code===f.code);
  if(rows.length!==3||rows.some(r=>r.phase!=='diagnostic'||!['correct','wrong'].includes(r.result)))return null;
  const qs=rows.map(r=>f.items.find(q=>q.id===r.item&&q.edition===r.edition));
  if(qs.some(q=>!q)||qs.map(q=>q.role).join()!=='anchor,probe,replicate')return null;
  if((f.review||f.quantityReview)&&(rows.some(r=>r.result!=='wrong'||r.matches?.length!==1)||
    chooseProbe(f,qs[0].predictions[rows[0].matches[0]])!==qs[1]))return null;
  const fits=['H1','H2'].filter(key=>rows.every((r,i)=>r.result==='wrong'?r.matches?.includes(key):
    matchesForm(qs[i],qs[i].predictions[key],qs[i].answer)));
  return fits.length===1&&new Set(rows.filter(r=>r.result==='wrong').map(r=>r.context)).size>=2?
    f.hypotheses[fits[0]==='H1'?0:1]:null;
}
export function observation(bank,s,code,now) {
  const f=familyFor(bank,code);
  const rows=s.answers.filter(e=>e.code===code);
  const practice=s.practice.filter(e=>e.code===code);
  const [firstTask,transferTask]=checkPair(f,s);
  const first=rows.find(e=>e.item===firstTask.id&&e.result==='correct');
  const transfer=rows.find(e=>e.item===transferTask.id&&e.result==='correct');
  const reserve=rows.find(e=>e.item===reserveFor(bank,code)?.id&&e.result==='correct');
  // A replacement can follow the transfer item. Both roles still require uncued correct answers.
  const firstContext=first&&transfer&&first.revision<transfer.revision ? first : reserve;
  const pair=firstContext&&transfer&&firstContext.context!==transfer.context;
  const delayedAttempt=rows.find(e=>e.phase==='delayed');
  // A worked example or another visit to practice restarts the spacing
  // interval. Later visits cannot invalidate a completed delayed observation.
  const beforeCheck=e=>!delayedAttempt||e.revision<delayedAttempt.revision;
  const lastSupport=practice.filter(beforeCheck).reduce((last,e)=>Math.max(last,e.at),0);
  const due=pair ? Math.max(firstContext.at,transfer.at,lastSupport)+2*DAY : null;
  const delayed=pair&&delayedAttempt?.result==='correct'&&delayedAttempt.at>=due;
  const pendingDate=pair && !s.seen.includes(f.items[6].id) ? due : null;
  const observed=rows.filter(e=>e.result==='correct'||e.result==='wrong');
  const isFocus=e=>!e.component&&!f.items.some(q=>q.id===e.item&&q.target!==f.target);
  const own=observed.filter(isFocus);
  const disagreement=rows.filter(e=>e.result==='wrong').length;
  const relatedItems=rows.filter(e=>f.items.some(q=>q.id===e.item&&q.target!==f.target)).length;
  const supported=rows.filter(e=>e.result==='supported_correct'||e.result==='supported_wrong');
  const held=rows.filter(e=>e.result==='held');
  const supportCorrect=supported.filter(e=>e.result==='supported_correct').length;
  const focusSupport=supported.filter(isFocus);
  const status=delayed ? 'delayed' : pair ? 'independent' : supported.length||practice.length ? 'supported' : observed.length ? 'more' : 'unseen';
  return {status,attempts:observed.length,correct:observed.filter(e=>e.result==='correct').length,
    focusAttempts:own.length,focusCorrect:own.filter(e=>e.result==='correct').length,
    ...(f.items[0].commonGrid?{gridProgress:own.filter(e=>e.gridEvidence).map(e=>e.gridEvidence)}:{}),
    ...(f.items[0].reduction?{unfinished:own.filter(e=>e.sameValue).length}:{}),
    component:rows.find(e=>e.component),
    focusWrong:own.filter(e=>e.result==='wrong').length,
    focusSupported:focusSupport.length,focusSupportedCorrect:focusSupport.filter(e=>e.result==='supported_correct').length,
    recentPractice:!!pair&&lastSupport>Math.max(firstContext.at,transfer.at),
    legacyChoices:rows.some(e=>!e.edition&&f.items.some(q=>q.id===e.item&&q.edition&&((q.waterChange||q.scaleSpan||q.lengthGap||q.swapTask||q.boxTask||q.densityTask||q.tripTask||q.netTask||q.benchmark)?q.legacy?.choices:q.choices))),
    disagreement,held,relatedItems,supportCorrect,supportAttempts:supported.length,delayedResult:delayedAttempt?.result,
    pendingDate,canDelay:pendingDate!==null&&now>=pendingDate};
}

export function transition(bank,input,action,args={},now=Date.now()) {
  if (input.version!==version||input.revision!==args.revision) throw Error('stale');
  const s=structuredClone(input);
  s.revision++;
  const old=current(bank,input), family=familyFor(bank,s.focus);
  const goPractice=(code,kind)=>{
    const f=familyFor(bank,code);
    if(!f) throw Error('unknown_family');
    s.focus=code; s.step='practice'; s.active=null;
    if(kind) s.practice.push({code,kind,revision:s.revision,at:now});
  };
  switch(action) {
    case 'pause':
      if (!['question','practice','summary'].includes(input.step)) throw Error('wrong_screen');
      s.resumeStep=input.step;s.step='paused';return s;
    case 'resume':
      if (input.step!=='paused') throw Error('wrong_screen');
      s.step=s.resumeStep;delete s.resumeStep;return s;
    case 'scope': s.step='scope';s.active=null;return s;
    case 'finish':
      if(!['question','summary'].includes(input.step)) throw Error('wrong_screen');
      summary(s);return s;
    case 'start': {
      if(input.step!=='scope') throw Error('wrong_screen');
      const choice=(args.code?selectableFamilies(bank):bank.families).filter(f=>args.code ? f.code===args.code
        : args.crossGrade ? f.grade===null : inGradeScope(f,args.grade));
      if(!choice.length) throw Error('empty_scope');
      s.scope=choice.map(f=>f.code);s.queue=[...s.scope];s.scanCount=0;
      s.followups={};
      s.routing=!args.code&&!args.crossGrade?newRouting(args.grade,s.revision):null;
      adaptiveAdvance(bank,s,null,null);return s;
    }
    case 'summary':
      if(!['practice','summary'].includes(input.step)) throw Error('wrong_screen');
      summary(s);return s;
    case 'survey': {
      if(input.step!=='summary') throw Error('wrong_screen');
      resumeLegacyRouting(bank,s,null);
      if(args.includeLower&&s.routing?.deferred?.length){
        s.queue=[...new Set([...s.queue,...s.routing.deferred])];
        s.routing.frontier=Math.min(...s.queue.map(code=>familyFor(bank,code).grade));
        s.routing.deferred=[];s.routing.coverage=true;s.routing.coverageStart=true;
      }
      s.scanCount=0;if(s.routing)s.routing.detours=0;
      const last=s.answers.at(-1);
      const held=last?.phase==='diagnostic'&&last.result==='held'&&accessHold(last.reason)&&s.seen.at(-1)===last.item?last:null;
      adaptiveAdvance(bank,s,held?familyFor(bank,held.code):family,null,held?.reason);return s;
    }
    case 'practice':
      if(input.step!=='summary') throw Error('wrong_screen');
      goPractice(args.code,'guidance');return s;
    case 'external':
      if(input.step!=='practice') throw Error('wrong_screen');
      s.practice.push({code:s.focus,kind:'link_opened',revision:s.revision,at:now});
      return s;
    case 'hint':
      if(input.step!=='question'||!old) throw Error('wrong_screen');
      s.answers.push({code:s.focus,item:old.id,context:old.context,phase:phaseFor(old),result:'held',reason:'hint',revision:s.revision,at:now});
      if(old.edition)s.answers.at(-1).edition=old.edition;
      if(old.component)s.answers.at(-1).component=true;
      if(phaseFor(old)==='diagnostic') s.scanCount++;
      goPractice(s.focus,'hint');return s;
    case 'independent':
    case 'delayed': {
      const f=familyFor(bank,args.code||s.focus);
      if(!f||!['practice','summary'].includes(input.step)) throw Error('wrong_screen');
      if(action==='delayed'&&!observation(bank,input,f.code,now).canDelay) throw Error('not_due');
      s.focus=f.code;
      const q=action==='independent'?nextCheck(f,s,bank):f.items.find(item=>item.role==='delayed');
      if(!show(s,q)) throw Error('exhausted');
      return s;
    }
    case 'answer': {
      if(input.step!=='question'||!old) throw Error('wrong_screen');
      const reason=['reading','input','skip','guess','unsure','support'].includes(args.reason)?args.reason:null;
      const wholeNumber=!!old.boxTask||!!old.waterChange||!!old.scaleSpan||!!old.lengthGap||!!old.trioTask||!!old.undoTask||old.swapTask||!!old.bandTask||!!old.barTask||!!old.lineRead||!!old.spreadTask||!!old.modeTask||!!old.frequency||!!old.plotTask||!!old.equalRatio||!!old.inverseTask||!!old.netTask||!!old.prismTask||!!old.cubicUnits||!!old.volumeBox||!!old.splitAngle||old.oracle==='equalNumerator'||old.oracle==='leastGrid'||old.reduction?.phase==='groups'||!!old.mixedNumber||old.columnProduct||old.exchange||(old.decimalProduct&&old.component)||old.decimalQuotient?.phase==='pieces'||old.fractionProduct?.phase==='bottom';
      if(wholeNumber&&typeof args.value==='string'){
        const digits=args.value.normalize('NFKC').trim();
        if(/^\d{1,3}(,\d{3})+$/.test(digits))args={...args,value:digits.replaceAll(',','')};
      }
      if((old.pairTask||old.decimalProduct||old.decimalQuotient||old.fractionDecimal)&&!wholeNumber&&typeof args.value==='string'){
        const digits=args.value.normalize('NFKC').trim();
        if(/^\.\d+$/.test(digits))args={...args,value:'0'+digits};
        if(digits.includes('/'))throw Error('invalid_input');
      }
      const value=rational(args.value);
      const scored=!reason||reason==='support';
      if((old.percentBase||old.densityTask||old.tripTask||old.diameterTask)&&(scored||reason==='guess')&&typeof args.value==='string'&&args.value.normalize('NFKC').includes('/'))throw Error('invalid_input');
      if(wholeNumber&&(scored||reason==='guess')&&value&&!/^\d+$/.test(args.value.normalize('NFKC').trim()))throw Error('invalid_input');
      if((old.elapsed||old.squareUnits)&&(scored||reason==='guess')&&value&&value[0]%value[1]!==0n)throw Error('invalid_input');
      if(old.divisionWork&&(scored||reason==='guess')&&value){
        const digits=args.value.normalize('NFKC').trim();
        const limit={tens:1,drop:2,whole:12}[old.divisionWork.phase];
        if(!/^\d+$/.test(digits)||digits.length>limit)throw Error('invalid_input');
      }
      if((scored||reason==='guess')&&(!value||old.choices&&!old.choices.some(choice=>equalValue(choice,args.value)))) throw Error('invalid_input');
      const simplify=old.oracle==='lowestTerms';
      const exactForm=simplify||old.oracle==='onCommonGrid';
      if(exactForm&&(scored||reason==='guess')&&!args.value.normalize('NFKC').includes('/'))throw Error('invalid_input');
      const expected=oracle(old),same=equal(value,expected);
      const correct=same&&(!exactForm||value[1]===expected[1]);
      const grid=scored&&!correct?gridEvidence(old,value,expected):null;
      const result=scored ? (reason==='support'?'supported_':'')+(correct?'correct':'wrong') : 'held';
      const phase=phaseFor(old);
      const matches=result==='wrong'?Object.keys(old.predictions||{}).filter(key=>
        matchesForm(old,old.predictions[key],args.value)||
        (key==='H1'&&old.pairTask?.otherMiddle&&equalValue(old.pairTask.otherMiddle,args.value))):[];
      s.answers.push({code:s.focus,item:old.id,context:old.context,phase,result,reason,revision:s.revision,at:now,
        ...(old.edition?{edition:old.edition}:{}),
        ...(scored&&simplify&&same&&!correct?{sameValue:true}:{}),
        ...(grid?{gridEvidence:grid}:{}),
        ...(old.component?{component:true}:{}),
        ...(matches.length?{matches}:{})});
      if(phase==='diagnostic') {
        resumeLegacyRouting(bank,s,old);
        const route=s.routing, wasDetour=route?.why?.kind==='prerequisite';
        const wasAccessible=(route?.why??s.questionReason)?.kind==='accessible';
        if(route&&old.role==='anchor'&&result==='correct'&&!wasDetour){
          (route.tallies[family.grade]??={anchors:1,correct:0}).correct++;
        }
        const heldReason=accessHold(reason)?reason:null;
        const adapted=!wasDetour&&old.role==='anchor'&&heldReason;
        const followup=adapted?accessibleProbe(family,old,reason,s.seen):!wasDetour&&old.role==='anchor'&&result==='wrong'?
          (old.edition!==family.items[0].edition?family.items[3]:chooseProbe(family,args.value))
          : !wasAccessible&&old.role==='probe'&&['correct','wrong'].includes(result)?family.items.find(q=>q.role==='replicate'):null;
        if(++s.scanCount>=12) {
          if(followup) {
            (s.followups??={})[s.focus]=followup.id;
            s.queue.unshift(s.focus);
          }
          if(route&&old.role==='replicate'&&result==='wrong')considerPractice(bank,s,family);
          summary(s);
        } else if(followup) showFollowup(s,family,followup,adapted?reason:null);
        else if(!(route&&old.role==='replicate'&&result==='wrong'&&considerPractice(bank,s,family))){
          adaptiveAdvance(bank,s,family,wasDetour?null:result,heldReason);
        }
      } else if((old.id===family.items[4].id||old.id===family.retryPair?.[0].id)&&result==='correct') show(s,nextCheck(family,s,bank));
      else {
        if(result==='correct'&&s.routing?.practice?.code===s.focus&&
          ['independent','delayed'].includes(observation(bank,s,s.focus,now).status))s.routing.practice=null;
        summary(s);
      }
      return s;
    }
    default: throw Error('unknown_action');
  }
}
