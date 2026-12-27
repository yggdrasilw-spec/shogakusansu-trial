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
    case 'sub': return [a-b,1n];
    case 'gap': return [b-a,1n];
    case 'area': case 'mul': case 'tile': case 'array': return [a*b,1n];
    case 'fractionOrder': return [a*d===c*b?1n:a*d<c*b?2n:3n,1n];
    case 'frac': return [a*d+c*b,b*d];
    case 'pct': case 'conv': return [100n*a,b];
    case 'ratio': case 'div': return [a,b];
    case 'prop': return [b*c,a];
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
  return hypotheses.flatMap((a,i)=>hypotheses.slice(i+1).filter(b=>!equalValue(values[a],values[b]))).length;
};
export function chooseProbe(family, answer) {
  const matching=Object.keys(family.items[0].predictions).filter(h=>equalValue(family.items[0].predictions[h],answer));
  const priority=['ordinary',...matching];
  const all=['ordinary','H1','H2'];
  return family.items.filter(q=>q.role==='probe').sort((a,b)=>split(b,priority)-split(a,priority)||split(b,all)-split(a,all))[0];
}

export const create = () => ({
  version,revision:0,step:'scope',scanCount:0,active:null,focus:null,scope:[],queue:[],followups:{},seen:[],answers:[],practice:[],
});
const phaseFor = q => ['anchor','probe','replicate'].includes(q.role) ? 'diagnostic' : q.role==='delayed' ? 'delayed' : 'independent';
export const inGradeScope=(family,grade)=>Number.isInteger(family.grade)&&family.grade<=grade;
const familyFor = (bank,code) => bank.families.find(f=>f.code===code);
const reserveFor = (bank,code) => bank?.recovery?.[code];
export const current = (bank,s) => {
  const reserve=reserveFor(bank,s.focus);
  return familyFor(bank,s.focus)?.items.find(q=>q.id===s.active) ||
    (reserve && reserve.id===s.active ? reserve : null);
};
function summary(s) { s.active=null; s.step='summary'; }
function show(s,q) {
  if (!q || s.seen.includes(q.id)) {summary(s);return false;}
  s.active=q.id;s.step='question';s.seen.push(q.id);return true;
}
function advanceSurvey(bank,s) {
  while(s.queue.length) {
    s.focus=s.queue.shift();
    const f=familyFor(bank,s.focus);
    const q=f.items.find(item=>item.id===s.followups?.[s.focus])||f.items[0];
    if(s.followups) delete s.followups[s.focus];
    if(!s.seen.includes(q.id)) return show(s,q);
  }
  summary(s);
}

export function nextCheck(family,s,bank) {
  const standard=family.items.find(q=>['independent','transfer'].includes(q.role)&&!s.seen.includes(q.id));
  if(standard) return standard;
  const reserve=reserveFor(bank,family.code);
  if(!reserve||s.step!=='practice'||s.seen.includes(reserve.id)) return undefined;
  const missed=s.answers.find(e=>e.item===family.items[4].id&&['held','wrong'].includes(e.result));
  if(missed&&s.practice.some(e=>e.code===family.code&&e.kind!=='link_opened'&&e.revision>missed.revision)) return reserve;
  return undefined;
}

export function observation(bank,s,code,now) {
  const f=familyFor(bank,code);
  const rows=s.answers.filter(e=>e.code===code);
  const practice=s.practice.filter(e=>e.code===code);
  const first=rows.find(e=>e.item===f.items[4].id&&e.result==='correct');
  const transfer=rows.find(e=>e.item===f.items[5].id&&e.result==='correct');
  const reserve=rows.find(e=>e.item===reserveFor(bank,code)?.id&&e.result==='correct');
  // A replacement can follow the transfer item. Both roles still require uncued correct answers.
  const firstContext=first&&transfer&&first.revision<transfer.revision ? first : reserve;
  const pair=firstContext&&transfer&&firstContext.context!==transfer.context;
  const due=pair ? Math.max(firstContext.at,transfer.at)+2*DAY : null;
  const delayed=pair && rows.find(e=>e.phase==='delayed'&&e.result==='correct'&&e.at>=due);
  const delayedAttempt=rows.find(e=>e.phase==='delayed');
  const pendingDate=pair && !s.seen.includes(f.items[6].id) ? due : null;
  const observed=rows.filter(e=>e.result==='correct'||e.result==='wrong');
  const disagreement=rows.filter(e=>e.result==='wrong').length;
  const relatedItems=rows.filter(e=>f.items.some(q=>q.id===e.item&&q.target!==f.target)).length;
  const supported=rows.filter(e=>e.result==='supported_correct'||e.result==='supported_wrong');
  const held=rows.filter(e=>e.result==='held');
  const supportCorrect=supported.filter(e=>e.result==='supported_correct').length;
  const status=delayed ? 'delayed' : pair ? 'independent' : supported.length||practice.length ? 'supported' : observed.length ? 'more' : 'unseen';
  return {status,attempts:observed.length,correct:observed.filter(e=>e.result==='correct').length,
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
    case 'start': {
      if(input.step!=='scope') throw Error('wrong_screen');
      const choice=bank.families.filter(f=>args.code ? f.code===args.code
        : args.crossGrade ? f.grade===null : inGradeScope(f,args.grade));
      if(!choice.length) throw Error('empty_scope');
      s.scope=choice.map(f=>f.code);s.queue=[...s.scope];s.scanCount=0;
      advanceSurvey(bank,s);return s;
    }
    case 'summary':
      if(!['practice','summary'].includes(input.step)) throw Error('wrong_screen');
      summary(s);return s;
    case 'survey': {
      if(input.step!=='summary') throw Error('wrong_screen');
      s.scanCount=0;advanceSurvey(bank,s);return s;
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
      const reason=['reading','input','skip','guess','support'].includes(args.reason)?args.reason:null;
      const value=rational(args.value);
      const scored=!reason||reason==='support';
      if((scored||reason==='guess')&&(!value||old.choices&&!old.choices.some(choice=>equalValue(choice,args.value)))) throw Error('invalid_input');
      const correct=equal(value,oracle(old));
      const result=scored ? (reason==='support'?'supported_':'')+(correct?'correct':'wrong') : 'held';
      const phase=phaseFor(old);
      s.answers.push({code:s.focus,item:old.id,context:old.context,phase,result,reason,revision:s.revision,at:now});
      if(phase==='diagnostic') {
        const followup=old.role==='anchor'&&result==='wrong' ? chooseProbe(family,args.value)
          : old.role==='probe'&&['correct','wrong'].includes(result) ? family.items.find(q=>q.role==='replicate') : null;
        if(++s.scanCount>=12) {
          if(followup) {
            (s.followups??={})[s.focus]=followup.id;
            s.queue.unshift(s.focus);
          }
          summary(s);
        } else if(followup) show(s,followup);
        else advanceSurvey(bank,s);
      } else if(old.id===family.items[4].id&&result==='correct') show(s,nextCheck(family,s));
      else summary(s);
      return s;
    }
    default: throw Error('unknown_action');
  }
}
