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
 const [mark,standard]=states[key];
 const label=key==='star'&&['G5B4SPEED','G3B3BIGCALC','G5RATIO','G6RSHARE'].includes(r.code)?'別問と 後日で正解':standard;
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
// Each row is a reviewed anchor, not a diagnosis. Keep it in the existing
// browser module so the trial needs no additional runtime asset.
// code, item, edition, topic, predicted responses, default exercise,
// then the two exercise IDs and the child-facing reasons and vetted film.
const routes=[
 ["ADDSWAP","ADDSWAP1",48,"tb-o2-add-exchange",["9","6"],"g2-inverse-parts/1","g2-inverse-parts/1","□は ひとつの まとまりの 数だよ。入れかえた あとを 見よう。","g2-inverse-parts/1","すでに ある 数に しるしを つけて、もう 一つの まとまりを うごかそう。",["swapadd","足す 順番を かえる"]],
 ["G3B2KM","G3B2KM-1",0,"s3-km",["540","2000"],"measure-length/6","measure-length/6","100 m を 10こ つなぐと、1 km だよ。","measure-length/6","km を m に 直したら、のこりの m も 合わせよう。",["roadkm","道のりの kmと m"]],
 ["T","T1",0,"s1-tens",["7","43"],"early-tens/2","early-tens/1","たばを 1つ ひらいて、何本か 見よう。","early-tens/2","たばの 数と ばらの 数を、くらいに あわせよう。",["bundle","10の まとまり"]],
 ["PLACE","PLACE1",0,"s2-place",["35","503"],"place/5","place/5","十が ひとつも ない ところにも、くらいが あるよ。","place/4","百の たばから じゅんに、数字を おこう。",["emptyplace","からの くらいに 0"]],
 ["MUL","MUL1",0,"tb-o2-mul-meaning",["7","4"],"kuku/1","kuku/1","1ふくろに ある 数を、ふくろの 数だけ ならべよう。","kuku/1","1ふくろだけでなく、ぜんぶの ふくろを 見よう。",["times","かけ算の いみ"]],
 ["MULEX","MULEX1",0,"tb-o2-mul-expression",["1","3"],"multiply/1","multiply/1","入れかえても 答えは 同じ。ここでは 1さらに ある 数を 左に 書こう。","kuku/1","「ずつ」は、おなじ 数の まとまりが いくつも ある しるしだよ。",["roweq","絵から かけ算へ"]],
 ["MULREAD","MULREAD1",0,"tb-x2-mul-expression-read",["1","3"],"multiply/2","multiply/2","左の 数で 1ふくろを つくって、右の 数だけ ならべよう。","multiply/2","ちがう 数を あわせる ときと、おなじ 数ずつの ときを くらべよう。",["readtray","式から まとまりへ"]],
 ["WORDOP","WORDOP1",0,"tb-x2-word-op-choice",["1","3"],"choose-operation/1","diagram/8","赤と 青を あわせる 図と、とる 図を くらべよう。","choose-operation/1","2つの 色の 数と、1組の 数と 組の 数を くらべよう。",["storyop","お話から 式へ"]],
 ["KUKU","KUKU1",0,"s2-kuku",["21","11"],"kuku/8","kuku/8","7の だんで、ひと組 ふえると 7つ ふえるよ。","kuku/8","7こを ひと組に して、組を ふやそう。",[]],
 ["DIV","DIV1",0,"b-group",["3","12"],"division/5","division/2","1ふくろに 入れる 数と、できた ふくろの 数を 分けて 見よう。","division/10","同じ 数ずつ とり分ける たびに、ふくろを 1つ かぞえよう。",["division","わり算の いみ"]],
 ["G3B2INV","G3B2INV-1",0,"b-inverse",["30","5"],"division/6","division/10","何回 とり分けると なくなるか、数えてみよう。","division/6","1組の 数に、組の 数を かけて、全部に もどるか 見よう。",["inverse","わり算を たしかめる"]],
 ["G3B2REL","G3B2REL-1",0,"tb-m-relative",["8","12"],"times-comparison/3","times-comparison/2","長さの ちがいと、もとの 長さの 何こ分かを くらべよう。","times-comparison/1","どちらを 1倍に するか、まず 帯で 決めよう。",["countunits","差と 何倍の ちがい"]],
 ["G3B2REM","G3B2REM-1",0,"b-ceiling",["4","3"],"division-remainder/5","division-remainder/5","満員の 車に のれなかった 人の 分も、車が いるよ。","division-remainder/5","のこった 人数と、いる 車の 台数を 分けて かぞえよう。",["lastbox","あまりと はこの 数"]],
 ["G3B3CHECK","G3B3CHECK-1",0,"tb-o3-check-strategy",["35","15"],"division-remainder/4","division-remainder/4","組に できた 分に、あまった 分も もどそう。","division-remainder/4","1組の 数と 組の 数を かけてから、あまりを たそう。",["putback","あまりも もどす"]],
 ["G3B2BOX","G3B2BOX-1",46,"tb-x3-box-expression",["8","14"],"unknown-equation/1","g3-substitute/1","わたした 分を のこりに もどして、式の □に 入れてみよう。","unknown-equation/1","はじめと のこりの どちらが □か、図で 見よう。",["boxstory","□は どこの 数？"]],
 ["L","L1",0,"tb-me3-length-measure",["11","9"],"measure-length/5","measure-length/5","右はしの 数から、左はしまでの 分を ひこう。","measure-length/5","線の 本数と、線と 線の 間の 数を くらべよう。",["offset","とちゅうから はかる"]],
 ["G3B2ELAP","G3B2ELAP-1",8,"s3-elapsed",["65","13"],"time-calc/3","time-calc/7","1時間は 60分。ちょうどの 時こくで 2つに 分けよう。","time-calc/1","おわりの 時こくと、はじめからの 時間を くらべよう。",["elapsed","何分 たったかな"]],
 ["G3B3BIGCALC","G3B3BIGCALC-1",13,"tb-o3-addsub-large",["4425","4335"],"written/7","written/7","十の位が 0 だね。百を 1つ ほどいた あとの 百の 数を 見よう。","written/7","十を 一の位へ 1つ わたしたら、十が いくつ のこるか 見よう。",["pastzero","0を またいで ひく"]],
 ["G4B3MIX","G4B3MIX-1",18,"tb-f4-frac-mixed",["6","14"],"fraction-meaning/7","fraction-meaning/7","1を 小さな ひと切れに 分けて、整数の 分を 数えよう。","fraction-meaning/5","整数の ところから、はみ出た 分も 数直線で 進もう。",["unbundle","帯分数を 仮分数へ"]],
 ["G5DIVCALC","G5DIVCALC-1",15,"s5-dec-div",["78","0.78"],"decimal-division/1","decimal-division/1","小数点を 消す前に、左右を 同じ 倍に しよう。","decimal-division/2","わる数を 10倍に したら、わられる数も 10倍に しよう。",["bothmove","小数 わる 小数"]],
 ["G5COMMON","G5COMMON-1",20,"c-common",["80","10"],"fraction-add-subtract/3","fraction-add-subtract/3","使える 分母だね。もっと 小さい 共通の 倍数を さがそう。","fraction-add-subtract/3","両方の 分母の 倍数が 重なる ところを 見よう。",["common","通分"]],
 ["G5REDUCE","G5REDUCE-1",19,"c-reduce",["15/72","15/36"],"fraction-add-subtract/2","fraction-add-subtract/2","大きさを 保つには、分母も 分子も 同じ 数で わるよ。","fraction-add-subtract/2","大きさは 同じだね。もう一度 両方を われる 数を さがそう。",["reduce","約分"]],
 ["G5B3FRACMEAN","G5B3FRACMEAN-1",0,"tb-f5-frac-meaning-integrate",["9/4","0"],"number-representations/8","number-representations/8","全体を 1 としたら、使った 部分は 1 より 小さくなるよ。","number-representations/8","1 より 小さい 部分も、分数で 表せるよ。帯で 見よう。",["threeways","長さ・わり算・割合"]],
 ["R","R1",0,"s5-percent",["0.25","400"],"percentage-ratio/3","percentage-ratio/4","小数で 表した 割合と、％で 表した 割合を 並べよう。","percentage-ratio/3","全体の 枚数を 100％に して、青い 部分を 見よう。",["goalpct","100％の 目じるし"]],
 ["G5RATIO","G5RATIO-1",32,"s5-base",["12","50"],"percentage-ratio/6","percentage-ratio/6","分かっている 長さは 一部分。100％まで 帯を のばそう。","percentage-ratio/6","切った 部分と 残った 部分の どちらに 長さが 書いてあるか 見よう。",["findbase","100％に もどす"]],
 ["G5B4SPEED","G5B4SPEED-1",30,"tb-r5-speed-three",["1","3"],"unit-speed/8","unit-speed/8","1秒分の 道のりが 何こ 入るかを 式に しよう。","unit-speed/8","全部の 道のりを、1秒分の 道のりで 区切ってみよう。",["triptime","何秒で つくのかな"]],
 ["G5B4PERAREA","G5B4PERAREA-1",31,"s5-unit",["1","2"],"unit-speed/2","unit-speed/2","全部の 本数から、1平方メートルぶんだけ 取り出そう。","unit-speed/1","広さを そろえてから、本数を くらべよう。",["yardrate","広さを そろえる"]],
 ["G5B4AREA","G5B4AREA-1",7,"s5-triangle",["72","120/2"],"polygon-area/4","polygon-area/4","同じ 三角形を 2まい 合わせたら、1まい分に もどそう。","polygon-area/1","底辺と 直角に なる 高さを さがそう。",["tilehalf","三角形を 2まい 合わせる"]],
 ["G5MEAN","G5MEAN-1",9,"s5-average",["24/2","24/4"],"average/4","average/4","0個だった 回にも 記録が あるよ。回数に 入れよう。","average/4","はからなかった 回と、0個だった 回を 分けよう。",["mean","平均"]],
 ["G6FMULMEAN","G6FMULMEAN-1",5,"tb-f6-frac-mul-meaning",["225/3","135"],"fraction-multiples/2","fraction-multiples/1","もとの 長さを 1倍の 帯に して、ほしい 部分を 見よう。","fraction-multiples/2","分母の 数に 等分した ひと切れを、分子の 数だけ 集めよう。",["ofset","分数倍の いみ"]],
 ["G6DIVMEAN","G6DIVMEAN-1",5,"tb-f6-frac-div-meaning",["63/4","21/3"],"fraction-multiples/5","fraction-multiples/5","分かっているのは 変えた あとの 長さ。1倍の 長さに もどそう。","fraction-multiples/5","ひと切れの 長さが 出たら、何切れで 1倍かを 見よう。",[]],
 ["G6FMUL","G6FMUL-1",17,"s6-frac-mul",["21/26","21/40"],"fraction-multiply/4","fraction-multiply/4","たてと 横に 分けた ますの 数を かけて、分母に しよう。","fraction-multiply/5","約分するのは、分子と 分母の 組だよ。計算の 途中を 見よう。",["crossgrid","分数の かけ算"]],
 ["G6FDIV","G6FDIV-1",16,"s6-frac-div",["18/44","33/24"],"fraction-divide/4","fraction-divide/4","わる数を 1 に するには、何を かけるかを 見よう。","fraction-divide/5","商に わる数を かけると、わられる数に もどるよ。",["flipunit","わる数を 逆数にする わけ"]],
 ["G6RSHARE","G6RSHARE-1",6,"tb-r6-ratio",["140/5","350/7"],"ratio/7","ratio/7","合わせた 数は、赤と 青の 何組分かを 見よう。","ratio/7","1組の 数が 出たら、求める 色の 組だけ 集めよう。",["splitpool","ぜんぶを 比で 分ける"]],
 ["G6PRISM","G6PRISM-1",27,"s6-prism",["54","384"],"prism-volume/3","prism-volume/1","厚さ 1 cm の 層が 何段 あるかを 数えよう。","prism-volume/7","底面の 辺と、底面から もう一つの 底面までの 高さを 見分けよう。",["tripile","三角柱を 重ねて みる"]],
 ["G6CIRCLE","G6CIRCLE-1",4,"s6-circle",["2512/100","20096/100"],"circle-area/4","circle-area/3","まわりの 長さと、内側の 広さを 図で くらべよう。","circle-area/4","直径の 半分が 半径。式に 入れる 長さを 見よう。",["fanstrip","円を 切って ならべる"]],
 ["D","D1",0,"tb-d6-median",["8","9"],"data-investigation/5","data-investigation/5","全部を ならす 方法と、順に 並べて 真ん中を 選ぶ 方法を くらべよう。","data-investigation/5","書いてある 順ではなく、小さい 順に 並べて 真ん中を 見よう。",["midpair","中央の 記録"]],
];
const titles={
 "g2-inverse-parts/1":"図を うごかして たし算と ひき算",
 "measure-length/6":"kmと mを 入れかえる",
 "early-tens/2": "かずを たばと ばらで つくる",
 "early-tens/1": "10こを えらんで ひとたばに",
 "place/5": "空の くらいに 0を おこう",
 "place/4": "まとまりから 数字へ",
 "kuku/1": "一つ分と いくつ分",
 "multiply/1": "一つ分の 列を えらんで 式にする",
 "multiply/2": "式に 合う まとまりを 作る",
 "choose-operation/1": "お話に 合う 計算を えらぶ",
 "diagram/8": "お話に あわせて 図と 式を",
 "kuku/8": "7の段を 一組ずつ",
 "division/5": "同じ 式で 何を もとめるか",
 "division/2": "同じ 数の 玉で 組を 作る",
 "division/10": "同じ 数を ひいて、できた 組を 数える",
 "division/6": "かけ算で 答えを たしかめる",
 "times-comparison/3": "何倍かを わり算で 求める",
 "times-comparison/2": "同じ 長さずつ 区切る",
 "times-comparison/1": "1倍に する 方を えらぶ",
 "division-remainder/5": "あまりを どうするか 決める",
 "division-remainder/4": "かけ算と たし算で たしかめる",
 "unknown-equation/1": "□に する 量を えらぶ",
 "g3-substitute/1": "□に 数を 入れて 式を たしかめる",
 "measure-length/5": "途中の 目盛りから 長さを はかる",
 "time-calc/3": "時を またぐ 時間を 分けて はかる",
 "time-calc/7": "時間と 分を 入れかえる",
 "time-calc/1": "時こくと 時間を 見分ける",
 "written/7": "0の 位を またいで くり下げる",
 "fraction-meaning/7": "帯分数を 同じ 小片に かえる",
 "fraction-meaning/5": "数直線で 1を こえるところまで 進む",
 "decimal-division/1": "二つの数を同じ倍率で動かす",
 "decimal-division/2": "商が変わらない式を選ぶ",
 "fraction-add-subtract/3": "一番小さい共通の分母",
 "fraction-add-subtract/2": "同じ広さをまとめて約分する",
 "number-representations/8": "一つの 分数で 長さ・商・割合を 表す",
 "percentage-ratio/3": "くらべる 量から 割合を 求める",
 "percentage-ratio/4": "小数と 百分率を 行き来する",
 "percentage-ratio/6": "割合から もとの 量を 求める",
 "unit-speed/8": "道のりと 速さから 時間を 求める",
 "unit-speed/2": "1 m²あたりの 人数",
 "unit-speed/1": "同じ 広さに そろえて くらべる",
 "polygon-area/4": "三角形を 2枚 合わせる",
 "polygon-area/1": "底辺に 直角な 高さを さがす",
 "average/4": "0の 記録と 未測定を 分ける",
 "fraction-multiples/2": "一つ分を取り、1より小さい倍を作る",
 "fraction-multiples/1": "もとにする量を一つの帯にする",
 "fraction-multiples/5": "比べる量から、もとの量へ戻す",
 "fraction-multiply/4": "分子の積と分母の積を分ける",
 "fraction-multiply/5": "計算の途中で約分する",
 "fraction-divide/4": "割る数だけ逆数にする",
 "fraction-divide/5": "かけ算で商を確かめる",
 "ratio/7": "合わせた量を比で分ける",
 "prism-volume/3": "三角柱の底面積を先に求める",
 "prism-volume/1": "同じ底面を一層ずつ重ねる",
 "prism-volume/7": "向きが変わっても、底面と高さの役割は同じ",
 "circle-area/4": "直径から半径を求める",
 "circle-area/3": "並べた図から式を作る",
 "data-investigation/5": "順に並べて中央値を求める"
};
export const gaps={
 "BOXPAREN": "まとめて取った後の未知数に「何十を作る」は不一致",
 "G4B2REASON": "積の範囲にわり算の検算は不一致",
 "G4B4FORM": "単価と購入個数に長方形のますは不一致",
 "G4B4REFLECT": "ひき算の逆算にわり算の検算は不一致",
 "G5B2POLY": "一周の辺と頂点の数に正多角形の判定は不一致",
 "G5B4VOL": "高さ固定と底面固定の取り違えを避ける",
 "G3B3SPHERE": "向きによる見え方と切り口を区別する",
 "G5B2PERONE": "一人あたりの枚数と面積あたりの人数の違い",
 "G4B4MODEL": "同じ数ずつの条件と括弧を含む立式の違い"
};
export const scopeNotes={
 "G3B3SPHERE":"名前と見え方の文を読んで球を選ぶ課題。図だけで見分けたかは未確認。",
 "G4B2REASON":"積が入る範囲を選んだことまで。上下の限度を自分で見積もったかは未確認。",
 "G3B3BIGCALC": "別問の一つは加法。0をまたぐ減法の反復は未確認。",
 "G5RATIO": "別問の一つは比較量を求める。基準量の逆算を繰り返したとは限らない。",
 "G5B4SPEED": "別問は数値で答える。自力の立式と式の選択は別に確認する。",
 "G6RSHARE": "片方の量から求める別問も含む。全体の分割だけの結果ではない。",
 "G4B2DIV": "別問には途中に0がない計算も含む。筆算の各段の書き方は未確認。",
 "MUL": "全体の数だけを確認する。式の選択やかけ算の表記は未確認。",
 "DIV": "袋の数と一人分を求める場面を含む。数値だけで意味の理解を断定しない。",
 "G6FMUL": "積と別場面の数値を確認する。式を自力で作ったかは未確認。",
 "G6FDIV": "商と別場面の数値を確認する。何倍かの意味や式の作成は未確認。",
 "G6DIVMEAN": "もとの量を求めた数値を確認する。分数のわり算の手順は未確認。",
 "G6FMULMEAN": "倍した量の数値を確認する。分数どうしの計算手順は未確認。",
 "G5COMMON": "共通の分母と分子の書き換えを分けて観察する。",
 "G5REDUCE": "等しい分数でも約分を続けられる場合がある。値の理解と仕上げを分ける。",
 "G3B2REM": "必要な台数と余りの解釈が中心。筆算の手順は未確認。"
};
const groups={
 "計算手順": "B F ADD SUB KUKU DFACT SHIFT CAPCAL CAL3 G3FSUM G3MCOL G3DECOP G3B2INV G3B3BIGCALC G3B3CHECK TENSOP ADDTRIO TENPRODUCT G4DECTIMES G4B2DIV G4B2DECOPS G4B2DECDIV G4B3DMUL G4B3MIX G4B4ORDER G5DIVCALC G5COMMON G5REDUCE G5B2MUL G6MIX G6FMUL G6FDIV G6FDIVINT G6FMULINT G5B3FRACDEC G5B4SCALE G6SUBST",
 "式の選択": "MULEX WORDOP PICTEQ G3B3EXPR G3B3MODEL G4RULE G4B4DIST G4B4GRAPH G4B4EXPLAIN G4B4REFLECT G4B4GENERAL G4B4SYM G5B2EXPR G6FRULE G5B4LAW G5B4SPEED",
 "式の意味": "EQSCENE MULREAD G3B2BOX G3B3DIST BOXPAREN ADDASSOC ADDSWAP MULSWAP G4B4MODEL G6LETTER G5B4EXPRREAD XGEXPR",
 "場面と数量": "MUL DIV PARTS SHAREEQ MULSTEP G3B2REL G3B2REM G3B3UNDO G3B3REL G3B3TAPE ADDUNDO G4PART G4SWAP G4B2RELATED G4B4DIFF G4B4FORM G5B2PERONE G5B2BASE G5RATIO R P G6RUNIT G6RSHARE G6DIVMEAN G6FMULMEAN G5PROP G5SPEED G6INV G6PROP G5B3FRACMEAN G5B4PERAREA G5B4VOL G5B4PROPASSUME G5B4CAP XGADD XGSUB XGSUMDIFF",
 "図表とデータ": "D PICT G3BAR G3CLASS CHARTCOPY G3B3BARMAKE G3B3BARREAD G3B3BARSCALE PRODUCTVIEW G4LINE G4COVARY G4B2PAIRS G4B2TREND G4B2PLOT G4B2READ G4B2TWO G4B2CROSS G4B4CHANGE G6PAIR G6MODE G6REP G6LIST G6MEAN G5MEAN G5CHART G5B2GRAPHTOTAL G6CRIT G6SPREAD G6DOT G6HIST G5B3BAND G5B3ANALYZE G5B3CONCLUDE G5B3CYCLE G5B3PLAN G5B3PROBLEM",
 "図形・測定": "L A REPEAT CAPMATCH TRIQUAD TIMEU EDGES LENMM LENUNIT AREAG JOINSH POSROW FEATURE CLOCKH G3CIRCLE ALIGN TRACE LENDIFF G3B2ANG G3B2SCALE G3B2TRI G3B2ELAP G3B2KM G3B2GKG G3B3SPHERE G3B3TICKS G3B3KILO G3B3METRIC G3B3SEC ATTRIBUTE BOXFACES RIGHTFORM CAPUNIT UNITFIT G4EDGES G4LINEPAIR G6SCALE G6CORR G6SYM G4B2QUAD G4B2AREA G4B3PLANE G4B3NET G4B3POS G4B3DIAG G4B3ANGLE G4B3AREAS G5CUBUNIT G5BOX G5B2CIRCLE G5B2TRI G5B2POLY G5B2SOLID G5B2MEASURE G6SURVEY G6AXIS G6APPROX G6CIRCLE G6PRISM G6RSCALE G5B3QUAD G5B3DIAM G5B3CONGR G5B3NET G5B4CENTER G5B4AREA",
 "数の構造・関係": "T NCOUNT MATCH NCMP TEN PLACE NEARH KEEP KILO ITERATE UNITPACK G3FUNIT G3FWHOLE G3DMEAN G3DUNIT G3FCMP G3MAN EQSETS EQUALPIECE G3B2SORO G3B2TENTH G3B3OKU G3B3EST GROUPALL ORDERNUM TWOFORM ADDEST RANGESEL GROUPSTRAT COUNT100 TRADE10 G4DECUNIT G4RANGE G4EQUIV G4FRACFORM G6REQ G4B2ROUND G4B2DIVPROP G4B2REASON G4B3EST G4B3OKU G4B3PURPOSE G4B3INVAR G4B4BEAD G5DIVMEAN G5MULMEAN G5FEQ G5DIVISOR G5B2DIVFRAC G5B2INTFRAC G5B2MULT G5B2LCM G5B3FRACORDER G5B4PARITY G5B4GCD G5B4PERCENT"
};
export const evidenceAxes=new Map(Object.entries(groups).flatMap(([axis,list])=>list.split(' ').map(c=>[c,axis])));
const bounds={
 '計算手順':'答えのみ。筆算の途中、流暢さや文章からの立式は未確認。',
 '式の選択':'選択肢で確認。式を自分で書くことや計算は別に見る。',
 '式の意味':'式と数量の対応を確認。自力での立式や計算は別に見る。',
 '場面と数量':'数量関係を含む応答。文の読み、立式、計算のどこで迷ったかは未確定。'
};
export function scopeNote(c){
 return scopeNotes[c]||bounds[evidenceAxes.get(c)]||'この課題での応答。解き方や他の課題への応用は未確認。'
}
for(const [c,id,edition,topic,expected,stage,h1,a,h2,b,base] of routes){
 const row=(key,why)=>[null,null,key,titles[key],why];
 reviewedStops[c]={id,edition,topic,expected,stage,base,cases:{H1:row(h1,a),H2:row(h2,b)}}
}
function validated(spec,f){
 if(!spec?.expected)return spec;
 const q=f.items[0];
 return f.topic===spec.topic&&q.id===spec.id&&(q.edition||0)===spec.edition&&
   ['H1','H2'].every((k,i)=>q.predictions[k]===spec.expected[i])?spec:null
}
export function guide(p,a,c,entry,key,now=Date.now()){
 const f=p.family(c),reviewed=reviewedStops[c],spec=validated(reviewed,f),r=a.log.findLast(x=>x.c===c);
 // A transfer item can change the operation or the unknown. Do not recycle
 // an anchor-specific remedy when the child is looking at a different task.
 const different=r&&reviewed?.expected&&r.id!==reviewed.id&&['KUKU','G3B3BIGCALC','G5RATIO','G5B4SPEED','G6RSHARE','G3B2BOX','G3B2REM'].includes(c);
 const supported=a.events.findLast(e=>e.c===c&&isSupport(e)&&e.source==='map-support'&&
   (e.offset!=null?e.offset>a.log.findLastIndex(x=>x.c===c):!r||e.at>r.at));
 const match=r?.kind==='wrong'&&r.matches?.length===1&&!r.part&&r.id===spec?.id&&r.edition===spec.edition&&
   (p.q(r.id)?.edition||0)===spec.edition?spec.cases?.[r.matches[0]]:null;
 const hint=match?.[0]?match:(c==='CAPUNIT'&&r&&p.q(r.id)?.prompt?.includes('mL')?['milli','mLと dL']:spec?.base);
 const ids=different||reviewed?.base?.length===0?[]:entry?.films||[];
 const film=hint?hint[0]:ids.length===1?ids[0]:null;
 const watch=film&&ids.includes(film)?[film,hint?.[1]||entry.names?.[ids.indexOf(film)]||f.title]:null;
 // Only the matching new stage can supersede the gap. Cached legacy links stay hidden.
 const targetStage={"KEEP":"keep-count/1","ATTRIBUTE":"what-measure/1","BOXPAREN":"parentheses-box/1","G4B4REFLECT":"subtraction-check/1","G5B3CYCLE":"stat-study-steps/1","G5B3PROBLEM":"stat-questions/1","G5B3PLAN":"fair-study-plan/1","G5B3ANALYZE":"stat-record-analysis/1","G4B2REASON":"rounding/15","G3B3SPHERE":"circle/8","PARTS":"group/4","SHAREEQ":"share-equally/1","UNITPACK":"make-units/1","ADDEST":"g2-add-estimate/1","G3B3EXPR":"grade-three-operations/2","G3B3UNDO":"grade-three-operations/1","G4B3POS":"solid-space/8","G6AXIS":"shape-symmetry/2","G6SYM":"shape-symmetry/7","SHIFT":"multiply/9","G3B3EST":"grade-three-operations/4","G4B2DIVPROP":"division-column/11","G4B4FORM":"g4-buy-now/1","G4B4MODEL":"g4-every-box/1","FEATURE":"solid/2","EDGES":"review/3","RANGESEL":"g2-number-range/1","G3B3MODEL":"multiply/2","G4B4EXPLAIN":"concept-bridges/1","G5B2MEASURE":"unit-speed/10","G4B2RELATED":"multiples/1","G3B2REL":"times-comparison/3","G4PART":"multiples/10","G5B4EXPRREAD":"simple-proportion/9","G5B3DIAM":"circle-perimeter/6","G6PROP":"proportional-change/3"}[c];
 const exactGoal=entry?.goal===f.target&&entry?.practice&&new URL(entry.practice[0]).searchParams.get('topic')===f.target;
 const wrongTarget=targetStage ? !entry?.practice || new URL(entry.practice[0]).hash!=='#'+targetStage : gaps[c]&&!exactGoal;
 let practice=different||wrongTarget?null:entry?.practice;
 const step=match?.[2]||spec?.stage;
 if(step&&practice&&(spec?.expected||f.quantityReview?.stages?.includes(step))){
   const url=new URL(practice[0]);
   if(url.searchParams.get('topic')===f.topic){url.hash=step;practice=[url.href,titles[step]||match[3]]}
   else practice=null
 }
 const route=checkRoute(p,a,c,now);
 const choice=(action,why)=>({action,why,watch,practice,route,relatedFilms:ids,specific:!!match});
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
   if(practice)return choice('practice',match?.[4]||'ひとつずつで やり方を 見ながら 練習しよう。');
 }
 if(route)return choice('check',route==='manual'?'まず 1問。こまったら「おしえて」を おしてね。':
   route==='pair'?'ちがう 2問でも ためしてみよう。':'つづきの 問題に もどれるよ。');
 if(watch)return choice('watch','やり方を お手本で 見られるよ。');
 if(practice)return choice('practice','ひとつずつで 練習できるよ。');
 return choice('back','今は ここまで。きろくから つづけよう。')
}

// Reviewed examples only. No child/session/answer data in the outgoing URL.
// Exact menu labels are part of the route. These apps have no scene URLs.
export const portfolio={
 KUKU: {"id":"KUKU1","edition":0,"topic":"s2-kuku","expected":["21","11"],"file":"kuku_1to9.html","title":"7のだん","how":"はじめる → 7のだん → 7ほんずつ ふやす","advice":["3組から もう 1組 ふやすと、7本 ふえるよ。","7本ずつを 4組 作るよ。4本 つけたすのとは ちがうね。"]},
 SHIFT: {"id":"SHIFT1","edition":0,"topic":"s3-times10","expected":["33","2300"],"file":"10bai.html","title":"お金で 10倍","how":"お金の まま「つぎへ」","advice":["同じ お金を 10組に するよ。10円を たす時と くらべよう。","10組に すると、位は 一つだけ 左に 動くよ。"]},
 G3B2REL: {"id":"G3B2REL-1","edition":0,"topic":"tb-m-relative","expected":["8","12"],"file":"wariai-lab/index.html","title":"何倍の 図","how":"じぶんで 考える → 問題で「2 ・ 割合（何倍か）」","advice":["長さの ちがいは cm。何倍かは、もとの 長さが いくつ分かだよ。","長い方の cmの 数を、もとの 長さの 何こ分かに 直そう。"]},
 G3B3MODEL: {"id":"G3B3MODEL-1","edition":0,"topic":"tb-m-model","expected":["1","3"],"file":"tape-diagram/index.html","title":"一皿分と 皿の数","how":"同じ一つ分 → はじめの まとまりを 見る","advice":["合計が 同じでも、どの 皿も 同じ 数ずつか 見てね。","皿の 数だけ 一皿分を くり返すよ。皿は あめに 数えないよ。"]},
 G4B2DIVPROP: {"id":"G4B2DIVPROP-1","edition":0,"topic":"tb-o4-div-properties","expected":["1","3"],"file":"waru_zero_keshi.html","title":"商が 変わらない 例","how":"「つぎへ」で 100の まとまりを 見る","advice":["わる数を 小さくしたら、わられる数も 同じ数で わるよ。","わられる数だけでなく、わる数も 同じ数で わるよ。"]},
 G4B2RELATED: {"id":"G4B2RELATED-1","edition":0,"topic":"tb-r4-find-related-quantity","expected":["3","1"],"file":"wariai-lab/index.html","title":"1倍の 長さ","how":"じぶんで 考える → 文・基準","advice":["一番 長いものが いつも 1倍とは かぎらないよ。文の「もと」を 見よう。","一番 短いものが いつも 1倍とは かぎらないよ。文の「もと」を 見よう。"]},
 G4B4DIST: {"id":"G4B4DIST-1","edition":3,"topic":"tb-o4-four-properties","expected":["3","2"],"file":"kakezan_wakeyou.html","title":"分けた あとの 列","how":"「ヒント」で 青い わくを 見る","advice":["分けた あとの 小さい 方にも、同じ 列数を かけるよ。","分けた あとの 大きい 方にも、同じ 列数を かけるよ。"]},
 G4B4MODEL: {"id":"G4B4MODEL-1","edition":3,"topic":"tb-x-all-model","expected":["1","3"],"file":"kakezan_bunshodai_zukai.html","title":"同じ 数ずつの 図","how":"画面を 横にして「くらべてみる」で みかんの 皿を 見る","advice":["1箱だけで 決めずに、どの 箱にも 同じ 数ずつ 入っているか 見よう。","箱の 大きさが 同じでも、中の 数は ちがうかも。1箱分の 数を そろえるよ。"]},
 G5B2PERONE: {"id":"G5B2PERONE-1","edition":0,"topic":"tb-r5-unitize-per1","expected":["4/36","36"],"file":"tape-diagram/index.html","title":"全体と 一つ分","how":"同じ一つ分 → 聞きたい量で「一皿分」→ はじめの まとまりを 見る","advice":["全部の 枚数を 人数で わるよ。皿の 図でも、全部を 皿の 数で わるよ。","全部を 同じ 数ずつに 分けた 一つ分を 見よう。"]},
 G5B2EXPR: {"id":"G5B2EXPR-1","edition":0,"topic":"tb-x5-quantity-expression","expected":["2","3"],"file":"tape-diagram/index.html","title":"一つ分から 全部へ","how":"同じ一つ分 → はじめの まとまりを 見る","advice":["一つ分を 組の 数だけ 並べるよ。組の 数は 中身に 足さないよ。","一つ分を 組の 数だけ くり返すと、全部の 数になるよ。"]},
 G5B2MEASURE: {"id":"G5B2MEASURE-1","edition":0,"topic":"tb-m-equivalence","expected":["3","3"],"file":"tan_i_master.html","title":"長さの 単位","how":"「2年 長い長さ (m, cm)」を 選ぶ","advice":["1 m は 100 cm。どちらも cm に そろえてから 比べよう。"]},
 G5B4VOL: {"id":"G5B4VOL-1","edition":0,"topic":"tb-me5-volume-prop","expected":["72","432"],"file":"taiseki_koushiki.html","title":"高さを 変えずに 比べる","how":"横だけ ＋ で 変え、「次へ進む」で 段を 見る","advice":["底の 1段で 増えた分は、上の どの段でも 増えるよ。","底面積は もう 1段分だよ。そこに 段の 数だけを かけよう。"]},
 G6MEAN: {"id":"G6MEAN-1","edition":9,"topic":"tb-d6-center","expected":["7","19/2"],"file":"heikin_narasu.html","title":"玉を ならす","how":"「おてほんを ひとつ」で 玉を 移す","advice":["真ん中の 値は 中央値。平均は 全部の 玉を 同じ 高さに ならすよ。","一番 高い 棒と 低い 棒だけでなく、全部の 玉を ならすよ。"]},
 G4B4FORM: {"id":"G4B4FORM-1","edition":0,"topic":"tb-x4-formula","expected":["49","90"],"file":"kakezan_bunshodai.html","title":"買う 分の 代金","how":"画面を 横にして「7 ねだん」→「ヒント」で、買う 分の 代金を 見る","advice":["1この ねだんを 買う 数だけ くり返すよ。円と 個数は 足さないよ。","もう 持っている 分は 代金に 入れないよ。今 買う 数を 使おう。"]}
};
export function portfolioGuide(p,a,c,entry,key,now=Date.now()){
 const g=guide(p,a,c,entry,key,now),s=portfolio[c];
 if(!s||g.action==='back'||!['wrong','help','mixed'].includes(key))return g;
 const i=a.log.findLastIndex(x=>x.c===c),r=a.log[i];
 if(!r||r.part||r.reason||!['wrong','help'].includes(r.kind)||
   r.id!==s.id||r.edition!==s.edition||!validated(s,p.family(c)))return g;
 // Do not displace a pending confirmation or offer the teaching example
 // again following an explicit return. A visit alone changes nothing.
 if(a.due[c]||a.queue.some(t=>p.of.get(t.id)===c&&['fresh','repair','later'].includes(t.stage))||
   a.events.some(e=>e.c===c&&isSupport(e)&&e.source==='map-support'&&
     (e.offset!=null?e.offset>i:e.at>r.at)))return g;
 // A manually chosen topic is cued. It may guide practice but never awards credit.
 const single=r.kind==='wrong'&&r.matches?.length===1&&s.expected[0]!==s.expected[1];
 const hint=single?s.advice[['H1','H2'].indexOf(r.matches[0])]:null;
 const why=hint||(s.advice.length===1?s.advice[0]:'別の 例で やり方を 見よう。');
 const app=['https://yggdrasilw-spec.github.io/sonohoka/'+s.file,s.title,s.how];
 // Same-topic direct practice is preferable to a detour through menus.
 // For the volume comparison the linked film varies the OTHER dimension.
 if(g.practice||g.watch&&c!=='G5B4VOL')return {...g,app,why:g.specific?g.why:why,specific:g.specific||!!hint};
 if(c==='G5B4VOL')return {...g,app,action:'app',why,specific:!!hint,watch:null,
   relatedFilms:g.relatedFilms.filter(id=>id!=='morelayers')};
 return {...g,app,action:'app',why,specific:!!hint}
}
