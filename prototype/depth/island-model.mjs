import {days,isSupport} from './engine.mjs';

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
 const events=r?a.events.filter(x=>x.c===r.code&&isSupport(x)):[];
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
function preview(p,a,c){
 const copy=structuredClone(a);
 // A map visit must not pull a different postponed item in front of an
 // unfinished pair, or silently continue into another node.
 if(copy.queue.length)copy.focus=[];
 else if(c)copy.focus=copy.focus.filter(t=>p.of.get(t.id)===c);
 p.resume(copy);return copy
}
export function recommendation(p,a,now=Date.now()){
 const copy=preview(p,a);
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
 const copy=preview(p,a,c);
 const t=p.plan(copy,now);
 // A child may revisit an actual prerequisite without consuming postponed
 // probes in another family. Never interrupt a pair already in progress.
 if(!a.queue.length&&!a.due[c]&&a.events.some(e=>e.c===c&&isSupport(e))&&p.reserve(a,c,'repair').length)return 'pair';
 if(t&&p.of.get(t.id)===c&&(['later','repair','fresh'].includes(t.stage)||copy.queue.length))return 'resume';
 if(a.queue.length||a.due[c])return null;

 if(p.available(a,c))return 'manual';
 if(p.reserve(a,c,'fresh').length)return 'pair';
 return null
}
export function beginCheck(p,a,c,now=Date.now()){
 const route=checkRoute(p,a,c,now);
 if(!route)throw Error('not_available');
 // A deferred probe answered after the worked example cannot refute an
 // earlier hypothesis. Keep its audit trail, not a redundant scheduled probe.
 const pending=[],deferred=a.focus.splice(0);
 for(const t of deferred){
   if(route==='resume'&&!a.queue.length&&p.of.get(t.id)===c)a.focus.push(t);
   else pending.push(t)
 }
 for(const t of pending)if(route==='pair'&&t.origin===c)
   a.events.push({c,at:now,type:'replaced-by-pair',id:t.id});
 if(route==='manual'){p.inspect(a,c);a.limit=1}
 else{
   p.resume(a);
   if(route==='pair'){
     const kind=a.events.some(e=>e.c===c&&isSupport(e))?'repair':'fresh';
     a.queue.unshift(...p.reserve(a,c,kind));a.limit=2
   }else a.limit=Math.max(1,a.queue.length)
 }
 a.focus.push(...pending.filter(t=>route!=='pair'||t.origin!==c))
}
// The branch is a suggested place to look, never a misconception label.
// Only the reviewed, versioned anchor can select an error-specific resource.
export const reviewedStops={
 G4B2DIV:{id:'G4B2DIV-1',edition:11,base:['midzero','商の とちゅうの 0'],cases:{
  H1:['midzero','商の とちゅうの 0','division-column/5','商の 途中や 最後に 0を 書く','商の 十の位に 0を 書くところを 見よう。'],
  H2:['divpen','わり算の 筆算','division-column/3','あまりの 右へ 次の 数を おろす','十の位の あまりと、つぎに おろす 数を いっしょに 見よう。']}},
 G3MCOL:{id:'G3MCOL-1',edition:12,base:['tensrow','2だん目の ばしょ'],cases:{
  H1:['tensrow','2だん目の ばしょ','written-multiply/7','十の位の 段を 一つ 左から 書く','十の位を かけた 数を 書く ばしょを 見よう。'],
  H2:['addrows','2だんを 足すわけ','written-multiply/8','二つの 部分積を 足す','1だん目と 2だん目を 合わせる わけを 見よう。']}},
 G5B2MUL:{id:'G5B2MUL-1',edition:14,base:['tinysquare','小数 かける 小数'],cases:{
  H1:['tinysquare','小数 かける 小数','decimal-multiplication/1','整数にしてかけ、積の位を戻す','右の数を 何倍にしたかも 見てみよう。'],
  H2:['tinysquare','小数 かける 小数','decimal-multiplication/4','積の小数点の位置を決める','左の数の 小数点を 動かした分も 見てみよう。']}},
 B:{id:'B1',edition:0,base:['subpen','ひき算の ひっ算'],cases:{
  H1:['subpen','ひき算の ひっ算',null,null,'一のくらいで ひけない ときは、十のたばを 1つ ほどくよ。'],
  H2:['subpen','ひき算の ひっ算',null,null,'十のたばを 1つ ほどくと、のこりは 何たばかな。図で 見よう。']}},
 F:{id:'F1',edition:0,base:['fraction','分数の たし算'],cases:{
  H1:['fraction','分数の たし算',null,null,'同じ 大きさの ひと切れに そろえる 図を 見よう。'],
  H2:['fraction','分数の たし算',null,null,'線を ふやすと、何こ分に なるかも 変わるよ。']}},
 // The registered videos cover 0/1 division and crossing 10, not 32÷8 and 6+3.
 DFACT:{base:[]},ADD:{base:[]},
 CAPUNIT:{base:['litre','1Lと dL']}
};
export function guide(p,a,c,entry,key,now=Date.now()){
 const f=p.family(c),spec=reviewedStops[c],r=a.log.findLast(x=>x.c===c);
 const supported=a.events.findLast(e=>e.c===c&&isSupport(e)&&e.source==='map-support'&&
   (e.offset!=null?e.offset>a.log.findLastIndex(x=>x.c===c):!r||e.at>r.at));
 const match=r?.kind==='wrong'&&r.matches?.length===1&&!r.part&&r.id===spec?.id&&r.edition===spec.edition&&
   (p.q(r.id)?.edition||0)===spec.edition?spec.cases?.[r.matches[0]]:null;
 const hint=match||(c==='CAPUNIT'&&r&&p.q(r.id)?.prompt?.includes('mL')?['milli','mLと dL']:spec?.base);
 const ids=entry?.films||[];
 const film=hint?hint[0]:ids.length===1?ids[0]:null;
 const watch=film&&ids.includes(film)?[film,hint?.[1]||entry.names?.[ids.indexOf(film)]||f.title]:null;
 let practice=entry?.practice;
 if(match?.[2]&&practice&&f.quantityReview?.stages?.includes(match[2])){
   const url=new URL(practice[0]);
   if(url.searchParams.get('topic')===f.topic){url.hash=match[2];practice=[url.href,match[3]]}
 }
 const route=checkRoute(p,a,c,now);
 const choice=(action,why)=>({action,why,watch,practice,route,specific:!!match});
 if(key==='outside')return choice('back','今回は 学年の 範囲外です。');
 if(route==='resume'&&a.queue.some(t=>p.of.get(t.id)===c&&['fresh','repair'].includes(t.stage)))
   return choice('check','べつの 問題の つづきだよ。自分で ためしてみよう。');
 if(supported&&route)return choice('check',route==='pair'?'お手本を 見たら、べつの 2問で ためそう。':'教材から もどったら、つづきの 問題を ためそう。');
 if(key==='held'||r?.kind==='held')return choice('back','今は あとまわしで いいよ。まちがいには 入りません。');
 if(key==='star'||key==='later')return choice('back','日を おいても できたね。今日は ここまででも いいよ。');
 if(a.due[c]>now)return choice('back','べつの 2問が できたよ。つぎは '+new Date(a.due[c]).toLocaleDateString('ja-JP')+' に 見なおそう。');
 if(route==='resume'&&a.due[c]<=now)return choice('check','日を おいて もう1問。お手本を 見る前に ためせるよ。');
 if(['wrong','mixed','help'].includes(key)||r?.kind==='wrong'){
   if(watch)return choice('watch',match?.[4]||'まず お手本で やり方を 見よう。');
   if(practice)return choice('practice','ひとつずつで やり方を 見ながら 練習しよう。');
 }
 if(route)return choice('check',route==='manual'?'まず 1問。こまったら「おしえて」を おしてね。':
   route==='pair'?'ちがう 2問でも ためしてみよう。':'つづきの 問題に もどれるよ。');
 if(watch)return choice('watch','やり方を お手本で 見られるよ。');
 if(practice)return choice('practice','ひとつずつで 練習できるよ。');
 return choice('back','今は ここまで。きろくから つづけよう。')
}
