import {days} from './engine.mjs';

export const areas={A:'数と計算',B:'図形',M:'測定',C:'変化と関係',D:'データ',X:'式と場面'};
export const area=n=>n.strand==='C'&&n.grade<=3?'M':n.strand;
export const ties={hard:['土台','この先'],support:['ヒント','生かせる'],bridge:['つながり','つながり'],sequence:['前の内容','次の内容'],transfer:['もと','応用'],contrast:['くらべる','くらべる']};
export function network(graph){
 const by=new Map(graph.map(n=>[n.code,n]));
 const near=new Map(graph.map(n=>[n.code,[]]));
 for(const n of graph)for(const [from,kind,gate] of n.incoming){
   const to=n.code;
   if(!by.has(from)||!ties[kind])throw Error(from+' / '+kind);
   near.get(to).push({code:from,from,to,kind,gate,label:ties[kind][0]});
   near.get(from).push({code:to,from,to,kind,gate,label:ties[kind][1]})
 }
 function local(code,scope){
   const n=by.get(code),kept=new Set([code]),edges=[],peers=[];
   const rank=e=>Object.keys(ties).indexOf(e.kind)*10+Math.abs(by.get(e.code).grade-n.grade);
   for(const e of [...near.get(code)].sort((a,b)=>rank(a)-rank(b))){
     if(!scope.has(e.code)||kept.has(e.code))continue;
     kept.add(e.code);edges.push(e);
     if(edges.length===6)break
   }
   // A neighbouring card is not a prerequisite. No line is drawn to a peer.
   const distance=m=>(area(m)===area(n)?0:10)+Math.abs(m.grade-n.grade);
   for(const m of [...graph].sort((a,b)=>distance(a)-distance(b))){
     if(kept.size>=5)break;
     if(!scope.has(m.code)||kept.has(m.code))continue;
     peers.push(m.code);kept.add(m.code)
   }
   return {edges,peers}
 }
 return {by,near,local}
}
const states={
 unknown:['・','まだ'],held:['Ⅱ','あとで'],help:['△','練習中'],wrong:['△','もう一度'],mixed:['↺','見直し'],
 correct:['○','正解あり'],pair:['◎','別問で正解'],choicePair:['◎','選んで正解'],inferred:['◇','推定'],prior:['▧','前の記録'],
 later:['○','後日も正解'],star:['★','習得の目安'],outside:['–','範囲外'],part:['◐','一部だけ']
};
export function badge(p,a,r,now=Date.now()){
 let key=r?.status||'outside';
 if(key==='unknown')key=r.partial?'part':r.support?'help':r.prior?'prior':key;
 const events=r?a.events.filter(x=>x.c===r.code&&x.type==='practice'):[];
 const log=r?a.log.filter(x=>x.c===r.code):[];
 const opened=events.at(-1);
 if(opened&&(!log.length||opened.at>log.at(-1).at))key='help';
 if(key==='later'){
   const f=p.family(r.code),last=log.slice(-3),[x,y,z]=last;
   // No credit for a label alone, a multiple-choice guess, or intervening help.
   if(last.length===3&&last.every(v=>v.kind==='correct'&&!v.reason&&!v.cued&&!v.part&&
     !p.q(v.id)?.choices&&v.edition===(p.q(v.id)?.edition||0))&&
     [f.items.slice(4,6),f.retryPair].some(pair=>pair?.[0].id===x.id&&pair?.[1].id===y.id)&&
     ['fresh','repair'].includes(x.stage)&&x.stage===y.stage&&z.stage==='later'&&z.id===f.items[6].id&&
     x.at<=y.at&&z.at-y.at>=days&&z.at<=now&&!events.some(e=>e.at>=x.at))key='star'
 }
 const [mark,label]=states[key];
 return {key,mark,label,bloom:['correct','pair','choicePair','later','star'].includes(key)&&r.correct>0}
}
export function recommendation(p,a,now=Date.now()){
 const copy=structuredClone(a);p.resume(copy);
 const next=p.plan(copy,now);
 if(next&&['later','repair','fresh'].includes(next.stage))return {code:p.of.get(next.id),why:next.why};
 const trouble=a.log.findLast(v=>['wrong','help'].includes(v.kind)&&!a.log.some(x=>x.c===v.c&&x.at>=v.at&&x.kind==='correct'));
 if(trouble)return {code:trouble.c,why:'いっしょに 見なおせるよ'};
 const calc=p.calculation(a);
 if(calc)return {code:calc.code,why:'計算を ひとつ ためせるよ'};
 if(next)return {code:p.of.get(next.id),why:next.why};
 return {code:a.log.at(-1)?.c||a.previous[0]?.code||p.of.get(a.broad[0]),why:'ここまでの ふりかえり'}
}
export function checkRoute(p,a,c,now=Date.now()){
 if(a.offer||a.lesson||!p.family(c)?.grade||!(a.until?p.family(c).grade<=a.gradeLevel:p.family(c).grade===a.gradeLevel))return null;
 const copy=structuredClone(a);p.resume(copy);
 const t=p.plan(copy,now);
 if(t&&p.of.get(t.id)===c&&(['later','repair','fresh'].includes(t.stage)||copy.queue.length))return 'resume';
 if(a.queue.length||a.focus.length||a.due[c])return null;
 if(a.events.some(e=>e.c===c&&e.type==='practice')&&p.reserve(a,c,'repair').length)return 'pair';
 if(p.available(a,c))return 'manual';
 if(p.reserve(a,c,'fresh').length)return 'pair';
 return null
}
export function beginCheck(p,a,c,now=Date.now()){
 const route=checkRoute(p,a,c,now);
 if(!route)throw Error('not_available');
 if(route==='manual'){p.inspect(a,c);a.limit=1}
 else{
   p.resume(a);
   if(route==='pair'){
     const kind=a.events.some(e=>e.c===c&&e.type==='practice')?'repair':'fresh';
     a.queue.unshift(...p.reserve(a,c,kind));a.limit=2
   }else a.limit=Math.max(1,a.queue.length)
 }
}
