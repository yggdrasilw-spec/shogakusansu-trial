// Each row specifies [context, task, choices, correct, first response pattern,
// second response pattern, purpose, optional figure]. Keys are one-based.
// A dash (0) means that this probe says nothing about the other pattern.
const plans={
 G4B3PLANE:{
  cues:['指定した面の上にある辺を選んだ場合','指定した面に垂直な辺を選んだ場合'],
  guides:['その面を指で一周しましょう。今なぞった辺は面にふくまれます。','辺を長くのばしたとき、その面にぶつかるかを見ましょう。'],
  scope:'直方体の図で辺を選ぶ問題です。実物での見え方は別に確かめます。',
  tasks:[
   ['底と辺','下の面 ABCD と平行で、その面にふくまれない辺は？',['辺 AB','辺 EF','辺 AE'],2,1,3],
   ['上の面の外','上の面 EFGH と平行で、その面にふくまれないのは？',['辺 AB','辺 EF'],1,2,0,'上の面に変えて、二つの辺を比べます。'],
   ['立つ辺と横の辺','下の面 ABCD と平行なのは？',['辺 BF','辺 FG'],2,0,1,'下の面から見て、辺の向きを比べます。'],
   ['左側の面','左の面 ADHE と平行で、その面にふくまれない辺は？',['辺 AB','辺 DH','辺 BC'],3,2,1]],
 },
 G4B3DIAG:{
  cues:['二本の対角線の長さだけを比べた場合','一本だけ真ん中ならよいとした場合'],
  guides:['AC 全体と BD 全体は同じ長さでなくてもかまいません。O の両側を比べましょう。','AC だけでなく、BD でも O の両側が等しいか見ましょう。'],
  bridge:'ひし形で対角線を調べる練習です。',
  tasks:[
   ['二本を半分に','O が AC と BD の両方の真ん中になるのは？（長さは cm）',['AO 2、OC 6\nBO 3、OD 5','AO 3、OC 3\nBO 5、OD 5','AO 3、OC 3\nBO 4、OD 6'],2,1,3],
   ['二本の長さが同じとき','AC と BD はどちらも 10 cm。AO は 4 cm、BO は 6 cm。二本とも O で半分になっていますか。',['なっていない','なっている'],1,2,0,'二本の長さが同じとき、交わる位置を調べます。'],
   ['もう一本','AO と OC は 3 cm ずつ。O が二本とも真ん中になるには？',['BO と OD は何 cm でもよい','BO と OD も同じ長さにする'],2,0,1,'一本の長さを決めて、もう一本を考えます。'],
   ['交点の位置','O が AC と BD の両方の真ん中になるのは？（長さは cm）',['AO 5、OC 5\nBO 4、OD 4','AO 2、OC 4\nBO 4、OD 4','AO 3、OC 7\nBO 4、OD 6'],1,3,2]],
 },
 G4B3INVAR:{
  cues:['わられる数だけを変えた場合','わる数だけを変えた場合'],
  guides:['全部の数が 2 倍なら、ひと組の数も 2 倍にすると、組の数は同じです。','ひと組の数を半分にするときは、全部の数も半分にして比べましょう。'],
  local:true,lesson:['division','何組できるかを図で見る'],
  tasks:[
   ['同じ商','36 ÷ 6 と答えが同じ式は？',['72 ÷ 6','36 ÷ 12','72 ÷ 12'],3,1,2],
   ['全部を倍に','18 ÷ 3 と 36 ÷ □ の答えを同じにします。□ は？',['6','3'],1,2,0,'初めの数を変えたときの □ を考えます。'],
   ['組の大きさを倍に','40 ÷ 5 と □ ÷ 10 の答えを同じにします。□ は？',['40','80'],2,0,1,'わる数を変えたときの □ を考えます。'],
   ['小さい数で同じ商','84 ÷ 14 と答えが同じ式は？',['84 ÷ 7','42 ÷ 7','42 ÷ 14'],2,3,1]],
 },
 G4B4DIST:{
  cues:['後ろの数を一組分だけにした場合','前の数を一組分だけにした場合'],
  guides:['一組のうち、後ろの数の分も組の数だけあります。引くときも同じです。','一組のうち、前の数の分も組の数だけあります。引くときも同じです。'],
  stages:['calculation-rules/12','calculation-rules/12'],
  tasks:[
   ['二つに分ける','(8 ＋ 3) × 4 と答えが同じ式は？',['8 × 4 ＋ 3 × 4','8 ＋ 3 × 4','8 × 4 ＋ 3'],1,3,2],
   ['後ろの色','赤 7 本と青 2 本の組を 3 組作ります。青は全部で？',['2 本','6 本'],2,1,0,'色を分けて、青だけを数えます。'],
   ['前の色','赤 5 本と青 3 本の組を 4 組作ります。赤は全部で？',['20 本','5 本'],1,0,2,'色を分けて、赤だけを数えます。'],
   ['引く分を分ける','(24 − 3) × 5 と答えが同じ式は？',['24 − 3 × 5','24 × 5 − 3','24 × 5 − 3 × 5'],3,2,1]],
 },
 G4B4EXPLAIN:{
  cues:['まわりの長さで面積を判断した場合','一辺だけで面積を判断した場合'],
  guides:['ひもで囲む長さと、内側にしきつめる正方形の数を分けましょう。','同じ長さの辺があっても、もう一辺をのばすと広くなります。'],
  bridge:'長方形の面積の式を選ぶ練習です。式の意味も自分の言葉で言ってみましょう。',
  tasks:[
   ['広さの根拠','長方形 A と B です。\nA　たて 2 cm、横 6 cm\nB　たて 3 cm、横 4 cm\n面積の比べ方で正しいのは？',['まわりが長いので A が広い','たてが長いので B が広い','どちらも 12 cm² で同じ'],3,1,2],
   ['まわりをそろえる','2 cm × 8 cm と 4 cm × 6 cm の長方形。まわりはどちらも 20 cm。面積は？',['ちがう','同じ'],1,2,0,'まわりが同じ二枚で広さを比べます。'],
   ['一辺をそろえる','たては両方 3 cm。横は 4 cm と 7 cm の長方形です。面積は？',['同じ','ちがう'],2,0,1,'一辺が同じ二枚で広さを比べます。'],
   ['大小を説明する','長方形 A と B です。\nA　たて 9 cm、横 1 cm\nB　たて 4 cm、横 5 cm\n面積の比べ方で正しいのは？',['たてが長いので A が広い','9 cm² と 20 cm² で B が広い','まわりが長いので A が広い'],2,3,1]],
 },
 G4B4MODEL:{
  cues:['最初の一箱だけで決めた場合','箱の見た目で中の数を決めた場合'],
  guides:['一箱だけ開けても、残りの箱に同じ数があるかは分かりません。','同じ大きさの箱でも、中の数はちがうことがあります。'],
  lesson:['times','一つ分といくつ分を図で見る'],
  tasks:[
   ['一箱分の条件','箱が 4 個あります。玉の合計が必ず 6 × 4 個になるのは？',['最初の箱に 6 個。ほかは不明','どの箱にも 6 個ずつ','同じ大きさの箱が 4 個'],2,1,3],
   ['残りは不明','3 箱のうち最初の箱に 5 個。残りはまだ見ていません。全部で 15 個と言い切れますか。',['まだ分からない','言い切れる'],1,2,0,'開けていない箱がある場合を考えます。'],
   ['大きさと中身','同じ大きさの箱が二つ。中を見なくても、玉の数が同じと言い切れますか。',['言い切れる','まだ分からない'],2,0,1,'箱の大きさから分かることを確かめます。'],
   ['式に合う箱','3 箱の中のカードは、全部で必ず 8 × 3 枚。そう言えるのは？',['三つとも同じ形の箱','一箱目に 8 枚。あとは不明','一箱ごとに 8 枚ずつ'],3,2,1]],
 },
 G4B4REFLECT:{
  cues:['残りからもう一度引いた場合','初めの数に足した場合'],
  guides:['使った分を元に戻すと、残りは増えますか、減りますか。','使う前の数を確かめます。残りに、使った分を戻しましょう。'],
  topic:'tb-o2-addsub-properties',stage:'diagram/6',bridge:'減る前の数に戻る練習です。戻った数が初めの数と合うか見ましょう。',
  tasks:[
   ['引き算の確かめ','64 − 28 の答えを 36 としました。逆の計算で確かめる式は？',['36 ＋ 28','36 − 28','64 ＋ 28'],1,2,3],
   ['元に戻す向き','9 枚使って残りは 15 枚。使う前の枚数は？',['15 − 9','15 ＋ 9'],2,1,0,'使う前の枚数を考えます。'],
   ['戻す相手','50 円から 12 円使い、38 円残りました。12 円を足して初めの金額に戻すには、何円に足しますか。',['50 円','38 円'],2,0,1,'使った分をどの金額に戻すか考えます。'],
   ['答えを点検','91 − 34 の答えを 67 としました。逆の計算で、初めの数に戻るかを調べる式は？',['91 ＋ 34','67 ＋ 34','67 − 34'],2,3,1]],
 },
 G4B4GENERAL:{
  cues:['たてと横を足した場合','横を初めの長さに固定した場合'],
  guides:['1 cm² の正方形が、横に何枚、たてに何段あるか見ましょう。','横が変われば、一段に並ぶ正方形の数も変わります。'],
  tasks:[
   ['横を変える','初めは横 5 cm の長方形です。たても横も変えて使える面積の式は？',['たて × 5','たて × 横','たて ＋ 横'],2,3,1],
   ['一段と段数','1 cm² の正方形を一段に 6 枚ずつ、4 段並べます。全部の枚数を求める式は？',['6 ＋ 4','6 × 4'],2,1,0,'正方形を並べたときの数を考えます。'],
   ['横だけ変える','たて 3 cm のまま、横を 4 cm から 7 cm に変えました。今の面積を求める式は？',['3 × 7','3 × 4'],1,0,2,'横だけが変わったときの式を考えます。'],
   ['別の紙にも使う','横 9 cm の長方形の面積を、たて × 9 で求めました。次の紙はたて 5 cm、横 7 cm。面積を求める式は？',['5 ＋ 7','5 × 9','5 × 7'],3,1,2]],
 },
 G5MULMEAN:{
  cues:['もとの量のままとした場合','1 より小さい数をかけて大きくした場合'],
  guides:['もとの長さと同じなのは 1 倍です。帯を 0.1 倍ずつのばして比べましょう。','0.5 倍は半分です。1 倍の長さに届くか見ましょう。'],
  stages:['decimal-times/2','decimal-times/3'],
  tasks:[
   ['小数をかける','14 × 0.35 の答えを 14 と比べると？',['同じ','大きい','小さい'],3,1,2],
   ['一倍をこえる','10 cm のひもを 1.5 倍にすると？',['15 cm','10 cm','5 cm'],1,2,0,'1.5 倍にした長さを確かめます。'],
   ['0.5 倍の長さ','8 cm のテープを 0.5 倍にすると、もとの長さと比べて？',['長い','短い','同じ'],2,0,1,'0.5 倍にした長さを確かめます。'],
   ['長さの変化','30 cm の線を 0.8 倍にすると、もとの線より？',['長い','短い','同じ長さ'],2,3,1]],
 },
 G5DIVISOR:{
  cues:['全部の数と一組分を逆にした場合','両方が偶数なら分け切れるとした場合'],
  guides:['全部の数を、一組に入れる数でわってみましょう。','両方が偶数でも、30 個を 4 個ずつにすると 2 個余ります。'],
  stages:['number-groups/4','number-groups/3'],lesson:['division','全部と一組分の関係を図で見る'],
  scope:'分け切れる理由と余りを確かめます。約数を全部見つける力は別に確かめます。',
  tasks:[
   ['余らない理由','24 個を 6 個ずつにすると余りません。理由として正しいのは？',['6 は 24 の倍数だから','24 は 6 の倍数だから','偶数どうしなら必ず余らないから'],2,1,3],
   ['組数を求める','21 個を 7 個ずつ分けます。組の数を求める式は？',['21 ÷ 7','7 ÷ 21'],1,2,0,'何組できるかを求める式を選びます。'],
   ['偶数どうし','30 個を 4 個ずつ分けると？',['余らない','2 個余る'],2,0,1,'別の偶数の組で余りを調べます。'],
   ['人数で考える','40 人を 8 人ずつにすると余りません。いつでも使える確かめ方は？',['両方が偶数ならよい','8 ÷ 40 の余りを見る','40 ÷ 8 の余りを見る'],3,2,1]],
 },
 G5B2SOLID:{
  cues:['円が一つだけの形を選んだ場合','同じ四角形が向かい合う形を選んだ場合'],
  guides:['先がとがった形と比べて、同じ大きさの円が両方のはしにあるかを見ましょう。','向かい合う二つの面が、円か四角形かを見ましょう。'],
  stages:['prisms-cylinders/1','prisms-cylinders/2'],
  scope:'図で円柱を選び、別問では面の説明から形を選びます。実物での確認は別です。',
  tasks:[
   ['立てた形','円柱はどれですか。',['ア','イ','ウ'],3,1,2,null,['cone','box','cylinder']],
   ['二つのはし','円柱はどちらですか。',['ア','イ'],1,2,0,'丸い面のある二つを見比べます。',['cylinder','cone']],
   ['向かい合う面','円柱はどちらですか。',['ア','イ'],2,0,1,'両はしの面の形に注目して比べます。',['box','cylinder']],
   ['横に置いた形','横に置きました。円柱はどれですか。',['ア','イ','ウ'],1,2,3,null,['cylinder','cone','box']]],
 },
 G5B4PARITY:{
  cues:['0 を偶数から外した場合','十の位で偶数を選んだ場合'],
  guides:['0 個なら二つずつの組が 0 組で、余りも 0 個です。','10 個のまとまりはいつも 2 個ずつに分け切れます。一の位を見ましょう。'],
  lesson:['packs','まとまりで数えるところから見る'],
  tasks:[
   ['0 と二けた','0、25、12 の中で、偶数を全部選んだのは？',['0 と 12','12 だけ','0 と 25'],1,2,3],
   ['0 の分類','0 は偶数の仲間に入りますか。',['入らない','入る'],2,1,0,'0 だけを取り出して考えます。'],
   ['十と一','偶数はどちらですか。',['52','47'],1,0,2,'二けたの数を二つ比べます。'],
   ['別の組','0、34、63 の中で、偶数を全部選んだのは？',['0 と 63','0 と 34','34 だけ'],2,3,1]],
 },
};

export function withRefutations(f){
  const plan=plans[f.code];
  if(!plan)return f;
  const {tasks,cues,scope,...review}=plan;
  const items=f.items.map((previous,i)=>{
    if(i>=4)return previous;
    const [context,prompt,labels,key,a,b,purpose,solids]=tasks[i];
    const predictions={};
    if(a)predictions.H1=String(a);
    if(b)predictions.H2=String(b);
    return {...previous,previous,edition:3,context,prompt,labels,choices:labels.map((_,j)=>String(j+1)),
      args:[key],answer:String(key),predictions,...(i===0?{contrast:{[a]:2,[b]:3}}:{}),
      ...(purpose?{purpose,component:true}:{}),...(solids?{solids,sideways:i===3}:{})};
  });
  return {...f,items,review,hypotheses:cues,observedScope:scope||f.observedScope};
}

// Never substitute an unrelated first stage when a reviewed target is missing.
export function reviewLink(f,tip,registry,task){
  const r=f.review||f.quantityReview;
  const index=f.hypotheses.indexOf(tip);
  const part=task?.oracle==='onCommonGrid'||task?.practiceFigure?.partial||task?.triangle?.run<0||(task?.elapsed||task?.mean||task?.exchange||task?.decimalProduct||task?.decimalQuotient||task?.fractionDivisor||task?.fractionProduct||task?.mixedNumber||task?.fractionDecimal||task?.benchmark||task?.bandTask||task?.pairTask||task?.barTask||task?.lineRead||task?.spreadTask||task?.modeTask||task?.frequency||task?.plotTask||task?.equalRatio||task?.inverseTask||task?.percentBase||task?.densityTask||task?.tripTask||task?.speedTask||task?.netTask||task?.prismTask||task?.diameterTask||task?.cubicUnits||task?.volumeBox||task?.splitAngle)&&task.role==='transfer'?r.transfer:null;
  const topic=part?.topic||r.topics?.[index]||r.topic||f.topic,stage=part?.stage||r.stages?.[index]||r.stage||f.stage;
  const step=r.local?null:registry?.steps.find(([id,,...topics])=>id===stage&&topics.includes(topic));
  return {topic,step,guide:part?.guide||r.guides[index]||f.practice};
}

// Only these four reviewed quantity series use a single field first. The
// presentation is fixed by family, never by inspecting the correct answer.
const quantities={
 G6CIRCLE:{
  title:'円の面積を求める',
  practice:'円の内側の広さを調べます。直径が分かっているときは、まず中心からふちまでの長さを確かめましょう。',
  cues:['円のまわりの長さを求めた場合','直径をそのまま半径に使った場合'],
  review:{stages:['circle-area/3','circle-area/4'],guides:[
   '円のふちの長さは cm、内側の広さは cm² です。内側の広さを求める式を、図から見直しましょう。',
   '中心からふちまでが半径です。直径の線を中心で二つに分けてから、面積を考えましょう。']},
  scope:'直径や半径が書かれた図で、面積を求める問題です。自分で長さを測る力は別に確かめます。',
  probes:[['直径から面積へ','別の直径で、円の面積を確かめます。'],['半径から面積へ','今度は半径が分かっている円で確かめます。']],
  repeat:'もう一度、直径が分かっている円で試します。',
  order:[3,2],
  build(q,i){
    // At diameter 4, area and circumference both give 12.56.
    const change=i===1?{prompt:q.prompt.replace('直径は 4 cm','直径は 6 cm'),answer:'2826/100',
      args:[2826,100],predictions:{H1:'1884/100',H2:'11304/100'}}:{};
    const [,kind,n]=(change.prompt||q.prompt).match(/(直径|半径)は (\d+) cm/);
    return {...change,circle:{kind,n},display:'円の面積は何 cm² ですか。\n円周率は 3.14 とします。'};
  },
 },
 G6PROP:{
  title:'同じ速さで進む道のりを求める',
  practice:'1 分で進む道のりを求め、何分ぶんかを考えましょう。時間と道のりは、表の上下を一組で読みます。',
  cues:['時間の差をそのまま道のりに足した場合','時間の比を逆に使った場合'],
  review:{guides:['3 分長く進んでも、3 m 長く進むとは限りません。1 分で何 m 進むか見直しましょう。',
   '同じ速さなら、時間が長いほど道のりも長くなります。時間の変わり方と道のりの変わり方を比べましょう。']},
  scope:'時間と道のりの表から、同じ速さで進む距離を求める問題です。比例の式を自分で作る力は別に確かめます。',
  probes:[['長く進むとき','時間を長くしたときの道のりを確かめます。'],['短く進むとき','時間を短くしたときの道のりを確かめます。']],
  repeat:'別の速さでも、表から道のりを求めてみましょう。',
  order:[2,3],
  build(q,i){
    // A rate of 1 or an unchanged time lets addition or copying succeed.
    const [t,d,u]=i===1?[2,12,6]:i===2?[6,24,3]:q.prompt.match(/(\d+) 分で (\d+) m 進みます。(\d+) 分/).slice(1).map(Number);
    const scene=['台車','おもちゃの車','模型の電車','模型の車','ベルト','糸','材料'][i];
    const display=scene+'が同じ速さで進みます。'+u+' 分で進む道のりは何 m ですか。';
    return {display,prompt:scene+'が '+t+' 分で '+d+' m 進みます。同じ速さで '+u+' 分で進む道のりは何 m ですか。',
      table:{xLabel:'時間（分）',yLabel:'道のり（m）',x:[t,u],y:[d,'？']},
      ...([1,2].includes(i)?{answer:d*u+'/'+t,args:[d*u,t],predictions:{H1:String(d+u-t),H2:d*t+'/'+u}}:{})};
  },
 },
 G6SURVEY:{
  title:'縮尺から実際の長さを求める',
  practice:'まず、地図の 1 cm が実際の何 cm かを見ます。実際の長さを求めたら、答える単位も確かめましょう。',
  cues:['cm の数をそのまま m の欄に書いた場合','図の数をそのまま使った場合'],
  review:{guides:['実際の長さを cm で求めたら、100 cm が 1 m になることを使って単位を直します。',
    '縮尺 1：250 の図で、図の 1 cm は実際の 250 cm です。図の長さが何 cm かを見て、何個分か考えましょう。']},
  scope:'図の長さから実際の長さを求める問題です。地図上の距離を自分で測る力は別に確かめます。',
  probes:[['実際の長さを cm で','今度は実際の長さを cm で答えます。'],['実際の長さを m で','違う縮尺でも、実際の長さを m で確かめます。']],
  repeat:'別の図でも、答える長さの単位に注目しましょう。',
  order:[3,2],
  build(q,i){
    // At 1:100, copying the cm numeral happens to give the right metres.
    const change=i===2?{prompt:q.prompt.replace('1：100 ','1：300 '),answer:'2700/100',
      args:[2700,100],predictions:{H1:'2700',H2:'9'}}:{};
    const [,ratio,length,unit]=(change.prompt||q.prompt).match(/縮尺 1：(\d+) の図で (\d+) cm です。実際の長さは何 (cm|m) /);
    return {...change,display:'縮尺　1：'+ratio+'\n図の長さ　'+length+' cm\n実際の長さは何 '+unit+' ですか。'};
  },
 },
 G6RSCALE:{
  title:'実際の長さから図の長さを求める',
  practice:'実際の長さと図の長さを、表の上下で一組ずつ見ます。実際の長さが 2 倍なら、図の長さはどうなるでしょう。',
  cues:['実際の数をそのまま図に使った場合','実際と図で同じ数だけ増減させた場合'],
  review:{guides:['実際の長さは m、図の長さは cm です。図の何 cm が実際の何 m に当たるか、一組を確かめましょう。',
    '実際の長さが 2 倍なら図の長さも 2 倍です。何倍になったかを比べましょう。']},
  scope:'実際と図の長さが一組分かっているときの問題です。縮尺から実際の長さを求める問題は別です。',
  probes:[['長い道を図にする','実際の道が長くなる場合を、別の図で確かめます。'],['短い道を図にする','今度は実際の道が短くなる場合を考えます。']],
  repeat:'別の図でも、実際の長さに合う図の長さを求めます。',
  order:[2,3],
  build(q,i){
    const [m,cm,u]=i===1?[10,2,30]:i===2?[12,8,9]:q.prompt.match(/実際の (\d+) m が図の (\d+) cm に当たります。実際の (\d+) m/).slice(1).map(Number);
    return {prompt:'実際の '+m+' m が図の '+cm+' cm に当たります。実際の '+u+' m は同じ図で何 cm になりますか。',
      display:'実際に '+u+' m ある道は、この図では何 cm になりますか。',
      table:{xLabel:'実際（m）',yLabel:'図（cm）',x:[m,u],y:[cm,'？']},
      ...([1,2].includes(i)?{answer:u*cm+'/'+m,args:[u*cm,m],predictions:{H1:String(u),H2:String(cm+u-m)}}:{})};
  },
 },
};

// Each task gives exactly one measurement. Put the two bars only on the
// targeted probes and in practice. The independent tasks have no diagram.
const factors={
 G6FMULMEAN:{
  inverse:false,title:'分数倍したあとの量を求める',
  cues:['もとの量を分数で割った場合','分子だけをかけた場合'],
  practice:'上の帯は 45 cm です。5 等分した一つ分の長さを求めてから、下の帯が何個分か見ましょう。',
  review:{stages:['fraction-multiples/1','fraction-multiples/2'],guides:[
   '45 cm を 1 倍としたとき、3/5 倍はそれより短くなります。上の帯のどこまでが 1 倍か、指で追いましょう。',
   '45 cm の帯を 5 等分すると、一つ分は 9 cm です。下の帯には、その一つ分が何個ありますか。']},
  scope:'分数倍したあとの量を求める問題です。もとの量に戻せるかは別に確かめます。',
  rows:[
   ['リボン',45,3,5,'cm','赤いリボンは 45 cm。青いリボンは赤の 3/5 倍の長さです。青は何 cm ですか。'],
   ['ひも',24,2,3,'cm','上のひもは 24 cm です。下のひもは上の 2/3 倍です。下は何 cm ですか。'],
   ['テープ',20,5,4,'cm','上のテープは 20 cm です。下のテープは上の 5/4 倍です。下は何 cm ですか。'],
   ['水',44,5,4,'mL','小さいカップに水が 44 mL 入っています。大きいカップの水はその 5/4 倍です。大きいカップの水は何 mL ですか。'],
   ['道のり',81,2,9,'m','家から駅まで 81 m です。家から公園までの道のりはその 2/9 倍です。家から公園までは何 m ですか。'],
   ['高さ',48,7,6,'cm','高さ 48 cm の台を、高さがもとの 7/6 倍になるように直しました。今の高さは何 cm ですか。'],
   ['板',63,8,7,'cm','板の長さは 63 cm です。この板の 8/7 倍の長さの板がほしいとき、何 cm 必要ですか。'],
   ['布',36,5,6,'cm','白い布は 36 cm。緑の布の長さは白の 5/6 倍です。緑の布は何 cm ですか。'],
   ['重さ',28,9,7,'g','箱の重さは 28 g です。中身を入れると重さは空のときの 9/7 倍です。中身を入れた箱は何 g ですか。']],
 },
 G6DIVMEAN:{
  inverse:true,title:'分数倍する前の量を求める',
  cues:['分数倍したあとの量にもう一度同じ分数をかけた場合','分子で割って一つ分だけを答えた場合'],
  practice:'下の帯の 3 個分が 21 cm です。一つ分の長さを求めてから、上の帯で何個分が必要か見ましょう。',
  review:{stages:['fraction-multiples/6','fraction-multiples/5'],guides:[
   '下の帯が 3/4 倍で、上の帯が 1 倍です。求めたいのはどちらの長さですか。21 cm より長くなるか、確かめましょう。',
   '下の帯の 3 個分が 21 cm なら、一つ分は 7 cm です。上の帯は、その一つ分が何個並んでいますか。']},
  scope:'分数倍したあとの量から、もとの量を求める問題です。何倍かを求める力は別に確かめます。',
  rows:[
   ['リボン',21,3,4,'cm','青いリボンは赤の 3/4 倍の長さで、21 cm です。赤いリボンは何 cm ですか。'],
   ['ひも',12,2,3,'cm','下のひもは上の 2/3 倍の長さで、12 cm です。上のひもは何 cm ですか。'],
   ['テープ',45,5,3,'cm','下のテープは上の 5/3 倍の長さで、45 cm です。上のテープは何 cm ですか。'],
   ['水',42,7,5,'mL','水を足すと、量はもとの 7/5 倍になりました。今は 42 mL です。足す前は何 mL ですか。'],
   ['棒',24,4,7,'cm','棒を切ると、長さはもとの 4/7 倍になりました。今は 24 cm です。切る前は何 cm ですか。'],
   ['道のり',45,9,5,'m','遠回りした道のりは 45 m です。これは近道の 9/5 倍です。近道は何 m ですか。'],
   ['ひも',63,7,9,'cm','ひもを使った残りは 63 cm で、もとの長さの 7/9 倍です。使う前は何 cm ですか。'],
   ['布',20,4,5,'cm','黄色い布は白い布の 4/5 倍の長さで、20 cm です。白い布は何 cm ですか。'],
   ['重さ',54,9,4,'g','中身を入れた箱は 54 g で、空の箱の 9/4 倍の重さです。空の箱は何 g ですか。']],
 },
};

function withFactors(f,plan){
  const {inverse,rows,title,practice,cues,review,scope}=plan;
  const tasks=rows.map(([context,known,n,d,unit,prompt],i)=>{
    const retry=i>=7,probe=i===1||i===2;
    const base=f.items[retry?i-3:i];
    const args=inverse?[known*d,n]:[known*n,d];
    const predictions=i<4?{H1:inverse?known*n+'/'+d:known*d+'/'+n,H2:inverse?known+'/'+n:String(known*n)}:{};
    const band={known,n,d,unit,inverse};
    const question={...base,edition:5,quantity:true,context,prompt,display:prompt,answer:args.join('/'),args,predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base}),
      ...(probe?{component:true,band,context:i===1?'図で 1 倍より小さい倍を読む':'図で 1 倍より大きい倍を読む',
        purpose:inverse?'図で、もとの長さがどちらか確かめます。':'図で、分数倍した長さを確かめます。'}:{}),
      ...(i===3?{purpose:'次は図を使わず、水の量で確かめます。'}:{})};
    if(i===0){
      question.contrast={[predictions.H1]:2,[predictions.H2]:3};
      question.practiceBand={...band,ribbons:true};
    }
    return question;
  });
  return {...f,title,practice,hypotheses:cues,quantityReview:review,observedScope:scope,
    items:tasks.slice(0,7),retryPair:tasks.slice(7)};
}

// Keep numeric answers and explanations tied to the same labelled quantities.
// The new pair is separate from both the first pair and the delayed task.
const ratioPlans={
 G6RUNIT:{
  title:'重さは何倍か',
  cues:['もとにする重さと比べる重さを逆にした場合','kg を g に直さず、書いてある数を使った場合'],
  scope:'重さをそろえて何倍かを求める問題です。単位の換算だけの正答は分けて記録します。',
  practice:'赤い箱の重さが 1 倍です。赤と青の重さをどちらも g で表してから、青が赤の何倍かを考えましょう。',
  review:{stages:['ratio/3','weight/6'],topics:['tb-r6-ratio-meaning','s3-weight'],guides:[
   '赤が 1 倍です。青のほうが重いので、答えは 1 倍より大きくなります。青の重さを赤の重さで割って確かめましょう。',
   '1 kg は 1000 g です。赤の 2 kg を g で表すといくつですか。二つの重さを同じ単位にしてから比べましょう。']},
  tasks:[
   weight('箱','赤',2,'kg','青',5200,'g'),
   weight('袋','白',500,'g','黒',800,'g'),
   {context:'kg を g で表す',prompt:'米の袋の重さは 4 kg です。何 g ですか。',args:[4000,1],
    predictions:{H2:'4'},figure:{kind:'bags',kg:4},purpose:'まず kg を g で表せるか確かめます。'},
   weight('荷物','A',4,'kg','B',1600,'g'),
   weight('箱','黄',4,'kg','緑',7000,'g'),
   weight('袋','白',2500,'g','黒',2,'kg',true),
   weight('荷物','A',3200,'g','B',2,'kg'),
   weight('箱','青',5,'kg','赤',3500,'g',true),
   weight('荷物','B',1250,'g','A',3,'kg')],
 },
 G6RSHARE:{
  title:'比と片方の量',
  cues:['全部をもう一方の量と見て比を使った場合','求める側と反対の量を答えた場合'],
  scope:'合計から分ける問題と、片方の量からもう一方を求める問題があります。',
  practice:'帯の一つ分には同じ数ずつ入ります。70 個は帯の全部です。赤は何区切り分でしょう。',
  review:{stages:['ratio/7','ratio/2'],topics:['tb-r6-ratio','tb-r6-ratio-meaning'],guides:[
   '70 個は青だけの数でしょうか。赤の 2 つ分と青の 5 つ分を合わせた 7 つ分です。まず一つ分を求めましょう。',
   '求めるのは赤の数です。赤と青の順に比を読み、赤の 2 つ分を指でたどりましょう。'],
   transfer:{topic:'s6-ratio',stage:'ratio/6',guide:'今回は片方の量だけが分かっています。分かっている側の区切りを数え、一つ分を求めましょう。'}},
  tasks:[
   share('玉','赤','青',2,5,70,'個'),
   share('ボール','白','黒',2,3,45,'個'),
   share('玉','赤','青',3,4,84,'個',true),
   share('テープ','赤','青',4,5,90,'cm'),
   share('シール','星','月',5,4,72,'個',true),
   share('ひも','白','黒',7,3,27,'cm',false,true),
   share('ビー玉','白','青',5,6,99,'個'),
   share('リボン','赤','白',3,5,64,'cm'),
   share('玉','黄','緑',4,7,20,'個',true,true)],
 },
};

function weight(object,base,x,u,other,y,v,reverse=false){
  const a=x*(u==='kg'?1000:1),b=y*(v==='kg'?1000:1);
  const facts=[base+'は '+x+' '+u,other+'は '+y+' '+v];
  const prompt='二つの'+object+'の重さです。\n'+(reverse?facts.reverse():facts).join('、')+'。\n'+other+'は'+base+'の何倍ですか。';
  const predictions={H1:a+'/'+b};
  if(u!==v)predictions.H2=y+'/'+x;
  return {context:object,prompt,args:[b,a],predictions,figure:{kind:'weight',base,other,a,b,x,u,y,v},
    purpose:'同じ単位で、どちらを 1 倍にするか確かめます。'};
}
function share(object,left,right,a,b,value,unit,askRight=false,partial=false){
  const [want,known,n,m]=askRight?[right,left,b,a]:[left,right,a,b];
  const measure=unit==='cm'?'長さ':'数';
  const prompt=object+'の'+measure+'の比は\n'+left+'：'+right+' ＝ '+a+'：'+b+' です。\n'+
    (partial?known+'は':'合わせて')+' '+value+' '+unit+' です。\n'+want+'は何'+unit+'ですか。';
  const predictions=partial?{}:{H1:value*n+'/'+m,H2:value*m+'/'+(n+m)};
  return {context:object,prompt,args:[value*n,partial?m:n+m],predictions,
    figure:{kind:'share',left,right,a,b,value,unit,askRight,partial},
    purpose:askRight?'図で、求める側がどちらか確かめます。':'図で、合わせた数がどこまでか確かめます。'};
}
function withRatioTasks(f,plan){
  const {title,cues,scope,practice,review}=plan;
  const tasks=plan.tasks.map(({context,prompt,args,predictions,figure,purpose},i)=>{
    const retry=i>=7,probe=i===1||i===2;
    const base=f.items[retry?i-3:i];
    const display=prompt.replace(/(\d) (kg|g|cm|個)/gu,'$1\u00a0$2');
    const q={...base,edition:6,quantity:true,ratioTask:true,context,prompt,display,args,answer:args.join('/'),
      predictions:i<4?predictions:{},...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0){
      q.contrast={[predictions.H1]:2,[predictions.H2]:3};
      q.practiceFigure=figure;
    }
    if(probe)Object.assign(q,{component:true,ratioFigure:figure,purpose,context:figure.kind==='bags'?context:
      figure.kind==='weight'?'同じ単位で何倍かを求める':figure.askRight?'図で求める側を選ぶ':'図で全体を確かめる'});
    if(i===3)q.purpose='今度は図を使わず、別の数で確かめます。';
    if(figure.partial)q.practiceFigure=figure;
    return q;
  });
  return {...f,title,practice,hypotheses:cues,quantityReview:review,observedScope:scope,items:tasks.slice(0,7),retryPair:tasks.slice(7)};
}

// Signed run is measured from the end of the base next to the labelled side.
// A negative run puts the foot on the extension. A reflection changes no lengths.
function withTriangleArea(f){
  const shapes=[
    [12,6,8,10,false,'紙の三角形'],
    [9,6,0,null,false,'長方形の中の三角形'],
    [14,12,5,13,false,'高さを読み取る'],
    [16,9,12,15,true,'向きの違う三角形'],
    [14,8,6,10,false,'三角のカード'],
    [8,12,-5,13,false,'高さが外にある旗'],
    [15,12,5,13,true,'別の日の三角形'],
    [11,6,8,10,true,'三角のシール'],
    [13,8,-6,10,true,'高さが外にある型紙'],
  ];
  const tasks=shapes.map(([b,h,run,side,mirror,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const half=i===1,height=i===2;
    const args=height?[h,1]:[b*h,2];
    const prompt=half?'長方形を切りました。色のついた三角形の面積は何 cm² ですか。':
      height?'下の辺を底辺にします。三角形の高さは何 cm ですか。':'三角形の面積は何 cm² ですか。';
    const predictions=half?{H1:String(b*h)}:height?{H2:String(side)}:
      i<4?{H1:String(b*h),H2:b*side+'/2'}:{};
    const q={...base,context,quantity:true,edition:7,triangle:{b,h,run,side,mirror,half},
      prompt,display:prompt.replace('。','。\n').trim().replace(' cm','\u00a0cm').replace('面積は何','面積は\n何'),predictions,args,answer:args.join('/'),
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(half||height){
      q.component=true;
      q.purpose=half?'長方形の中の三角形で確かめます。':'面積を出す前に、高さだけ確かめます。';
    }
    if(i===3)q.purpose='別の三角形で面積を確かめます。';
    return q;
  });
  return {...f,title:'三角形の面積',items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses:['底辺と高さをかけたままにした場合','斜めの辺を高さにして面積を求めた場合'],
    observedScope:'底辺と直角の印がある図で確かめます。自分で高さを引く力は別に確かめます。',
    practice:'直角の印がある線が高さです。底辺と高さをかけたあと、三角形 1 枚分にしましょう。',
    quantityReview:{stage:'polygon-area/5',stages:['polygon-area/4','polygon-area/1'],guides:[
      '同じ三角形を 2 枚合わせると、平行四辺形になります。色のついた 1 枚分の面積は、全体のどれだけでしょう。',
      '底辺と直角に交わる線をたどりましょう。10 cm と 6 cm のどちらが高さですか。'],
      transfer:{topic:f.topic,stage:'polygon-area/1',guide:'底辺を点線の先までのばします。直角の印から頂点までが高さです。のばした分は底辺の長さに足しません。'},
      skipRectangleForHeight:true}};
}

// Elapsed minutes are measured between instants. A point on the line is not a duration.
function withElapsed(f){
  const rows=[
    ['工作',8,48,9,13], ['読書',9,15,9,45], ['見学',10,40,11,0],
    ['そうじ',9,52,10,21], ['さんぽ',7,42,8,26], ['発表会',9,14,10,32],
    ['図書室の当番',8,36,9,8], ['花だんの手入れ',9,47,10,18], ['遠足のバス',8,24,9,35],
  ];
  const tasks=rows.map(([event,h,m,k,n],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],component=i===1||i===2;
    const start=60*h+m,end=60*k+n;
    const from=h+'時'+m+'分',to=k+'時'+(n?n+'分':'ちょうど');
    const prompt=event+'（午前）\n'+(base.role==='transfer'?
      (retry?'出発　':'始まり　')+from+'\n'+(retry?'到着　':'終わり　')+to:
      from+' から\n'+to+' まで。')+'\n全部で 何分ですか。';
    const predictions=component?(i===1?{H2:String(n)}:{H1:String(100-m)}):
      i<4?{H1:String(100-m+n),H2:String(n)}:{};
    const q={...base,edition:8,quantity:true,elapsed:{start,end},context:event,prompt,display:prompt,
      args:[start,end],answer:String(end-start),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:3,[predictions.H2]:2};
    if(component)Object.assign(q,{component:true,context:i===1?'同じ時の中の時間':'次の時までの時間',
      purpose:i===1?'同じ時の中で、始まりから終わりまでを見ます。':'次の時ちょうどまでを見ます。'});
    if(i===3)q.purpose='次は、別の時こくで何分たったかを確かめます。';
    return q;
  });
  return {...f,title:'何分たったかな',items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses:['1 時間を 100 分として計算した場合','終わりの時こくの「分」をそのまま答えた場合'],
    observedScope:'数字で書かれた時こくから、何分たったかを求めます。時計の針を読む力は別に確かめます。',
    practice:'9時のところで分けます。9時までの時間と、そのあとの時間を合わせましょう。',
    quantityReview:{stage:'time-calc/3',stages:['time-calc/7','time-calc/1'],
      guides:['1 時間は 60 分です。\n8時48分から 9時まで、あと何分でしょう。そこに 13 分をたしましょう。',
        '9時13分は終わりの時こくです。13 分は図の右側だけです。始まりから9時までの時間もあります。'],
      lesson:['elapsed','動く説明「何分たったかな」'],
      unitLesson:['hours','動く説明「時間と分」'],
      transfer:{topic:f.topic,stage:'time-calc/3',guide:'下の線は 1 時間分です。上の線は、それより何分長いでしょう。60 分と合わせてみましょう。'}}};
}

// Keep measured zero as a value. A missing observation has no bar or share.
const meanPlans={
 G5MEAN:{
  title:'記録の平均',
  scope:'0 と記録なしがあるときの平均を確かめます。記録の数だけを答えたときは別に記録します。',
  hypotheses:['0 の記録も外して割った場合','記録のない回も数えて割った場合'],
  practice:'0 は調べた結果です。「記録なし」の回は、いくつだったか分かりません。記録がある回だけで、同じ数にならしましょう。',
  review:{stage:'average/4',stages:['average/4','average/4'],guides:[
   '2 回目は玉が 0 個でした。0 でも記録はあります。2 回目にも玉を分けると、何回分になりますか。',
   '3 回目は記録がありません。0 個だったとは分かりません。数字のある回だけを数えましょう。']},
  rows:[
   ['箱に入った玉','個',[10,0,null,14]],
   ['当たった矢','本',[6,0,12,10]],
   ['集めたカード','枚',[6,null,12,9]],
   ['紙の船が進んだ長さ','cm',[21,null,12,0,27]],
   ['取ったカード','枚',[null,0,8,null,10]],
   ['玉が進んだ長さ','cm',[null,0,10,6,2]],
   ['拾ったどんぐり','個',[6,null,0,18,20,null]],
   ['箱に入ったボール','個',[null,12,0,9]],
   ['車のおもちゃが進んだ長さ','cm',[8,0,null,16,6]],
  ],
 },
 G6MEAN:{
  title:'平均とデータの見方',
  scope:'すべての値を使って平均を求める問題です。どの代表値がよいかを選ぶ力は別に確かめます。',
  hypotheses:['小さい順に並べて真ん中の値を答えた場合','最小と最大の 2 つだけで平均を出した場合'],
  practice:'長さを全部合わせて、同じ長さの 5 本に分けると、1 本は何 cm でしょう。',
  review:{stage:'data-investigation/4',stages:['data-investigation/4','average/1'],topics:['tb-d6-center','s5-average'],guides:[
   '真ん中の 7 cm は中央値です。平均では、5 本の合計を変えずに、全部を同じ長さにします。',
   '3 cm と 16 cm の間にも、テープがあります。短いものも長いものも、5 本すべてを使ってならしましょう。']},
  rows:[
   ['テープの長さ','cm',[3,3,7,11,16]],
   ['テープの長さ','cm',[3,3,7,11,21]],
   ['テープの長さ','cm',[3,8,7,11,16]],
   ['拾った石の数','個',[8,19,2,4,17]],
   ['苗の高さ','cm',[14,6,21,9,10]],
   ['水','mL',[2,4,8,20]],
   ['集めた切手の数','枚',[1,17,5,9,18]],
   ['ひもの長さ','cm',[12,6,21,9,7]],
   ['砂','g',[8,16,1,5]],
  ],
 },
};
function withMean(f,plan){
  const countRecords=f.code==='G5MEAN';
  const tasks=plan.rows.map(([context,unit,values],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const data=values.filter(n=>n!==null),sum=data.reduce((a,b)=>a+b,0),count=data.length;
    const sorted=data.slice().sort((a,b)=>a-b);
    const mean={values,unit,countRecords};
    const countOnly=countRecords&&probe;
    const args=countOnly?[count,1]:[sum,count];
    let prompt=context+'（'+unit+'）\n平均は何 '+unit+' ですか。';
    if(countRecords)prompt=context+'（'+unit+'）\n'+(probe?'平均を出すのに、何回分の記録を使いますか。':'記録のある回の平均は何 '+unit+' ですか。');
    else if(probe){
      const j=values.findIndex((v,k)=>v!==plan.rows[0][2][k]);
      mean.changed=j;
      prompt='テープを 1 本だけかえました。\n'+plan.rows[0][2][j]+' cm → '+values[j]+' cm\n今の平均は何 cm ですか。';
    }else if(base.role==='transfer'){
      prompt='4 つのカップの'+context+'を、同じ量ずつに分け直します。\n1 つ分は何 '+unit+' ですか。';
    }
    let predictions={};
    if(i<4){
      if(countOnly)predictions=i===1?{H1:String(data.filter(n=>n>0).length)}:{H2:String(values.length)};
      else if(countRecords)predictions={H1:sum+'/'+data.filter(n=>n>0).length,H2:sum+'/'+values.length};
      else predictions={H1:String(sorted[2]),H2:(sorted[0]+sorted.at(-1))+'/2'};
    }
    const q={...base,edition:9,quantity:true,mean,context,prompt,display:prompt.replace(/(何|\d) (cm|個|枚|g|mL)/gu,'$1\u00a0$2'),
      args,answer:args.join('/'),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,context:countRecords?'記録の数':'1 本かえたときの平均',
      purpose:countRecords?'まず、記録があるのは何回分か確かめます。':'1 本だけかえて、平均を確かめます。'});
    if(i===3)q.purpose='次は、別の記録で平均を確かめます。';
    return q;
  });
  return {...f,title:plan.title,items:tasks.slice(0,7),retryPair:tasks.slice(7),hypotheses:plan.hypotheses,
    observedScope:plan.scope,practice:plan.practice,quantityReview:{...plan.review,lesson:['mean','動く説明「平均」'],
      transfer:{topic:'s5-average',stage:'average/5',guide:countRecords?
        '数字のある 4 回分の長さを合わせます。4 等分すると、何 cm でしょう。小数でも答えられます。':
        '4 つのカップの中身を全部合わせます。4 等分すると、1 つ分はいくつでしょう。小数でも答えられます。'}}};
}

// A single length conversion does not yet count the rows in a square.
// Keep the same pair of units in the two contrasts and reverse it in transfer.
function withSquareUnits(f){
  const rows=[
    ['マット',3],['正方形の面積',1],['小さな正方形の数',1],['花だん',7],
    ['かべ',12],['シート',6],['畑',8],['ゆか',5],['じゅうたん',9],
  ];
  const tasks=rows.map(([context,n],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const reverse=base.role==='transfer',cm2=n*10000;
    const prompt=i===1?'1 辺が 100 cm の正方形です。\n面積は何 cm² ですか。':
      i===2?'正方形の紙（1 m²）を、\n1 cm² の正方形に切ります。\n全部で何枚できますか。':
      context+'の面積は '+(reverse?cm2+' cm² です。\n何 m² ですか。':n+' m² です。\n何 cm² ですか。');
    const predictions=i===1?{H1:'100'}:i===2?{H2:'1'}:i<4?{H1:String(100*n),H2:String(n)}:{};
    const q={...base,edition:10,quantity:true,squareUnits:{edge:i===1?'100 cm':i===2?'1 m':null,reverse},
      context,prompt,display:prompt.replace(/(何|\d) (cm²?|m²?)/gu,'$1\u00a0$2'),
      oracle:reverse?'div':'mul',args:reverse?[cm2,10000]:probe?[100,100]:[n,10000],
      answer:String(reverse?n:cm2),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:i===1?'たてと横の長さから、広さを確かめます。':'小さな正方形がいくつ分かを考えます。'});
    if(i===3)q.purpose='別の面積で、単位の直し方を確かめます。';
    return q;
  });
  return {...f,title:'面積の単位',items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses:['1 m² を 100 cm² と見た場合','小さな正方形で数え直しても同じ数にした場合'],
    observedScope:'m² と cm² の間で、面積を表し直す問題です。ほかの単位は別に確かめます。',
    practice:'横に 100 こ、たてに 100 だん。100 × 100 ＝ 10000 です。10000 cm² をひとまとまりにすると 1 m² です。',
    quantityReview:{stage:'area-measure/10',stages:['area-measure/3','area-measure/1'],topics:['s4-area',f.topic],
      guides:['横の 100 こは、いちばん上の 1 だん分です。たてにも 100 だんあります。1 m² には全部で何こ入りますか。',
        '紙の広さは同じです。小さい正方形で数え直すと、1 だんだけでも 100 こ入ります。全部で何こでしょう。'],
      lesson:['squareunit','動く説明「1 cm² の広さ」'],unitLesson:['rectangle','動く説明「長方形の面積」']}};
}

// Only the completed quotient is evidence on the full task. The middle
// column and the next partial dividend are observations of separate steps.
function withDivisionWork(f){
  const rows=[[624,6],[432,4],[749,7],[918,3],[814,2],[896,7],[954,9],[654,6],[936,8]];
  const tasks=rows.map(([a,b],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const phase=i===1?'tens':i===2?'drop':'whole';
    const quotient=a/b,first=Math.floor(quotient/100),ones=a%10;
    const prompt=a+' ÷ '+b+'\n'+(i===1?'十の位の 3 をおろしました。\n商の □ に何を書きますか。':
      i===2?'一の位の 9 をおろします。\n？ に入る数は何ですか。':'商を答えましょう。');
    // H1 closes the gap, H2 uses the last digit without the remaining tens.
    const predictions=i===1?{H1:String(quotient%10)}:i===2?{H2:String(ones)}:i<4?
      {H1:String(first*10+quotient%10),H2:String(first*100+Math.floor(ones/b))}:{};
    const q={...base,edition:11,quantity:true,divisionWork:{a,b,phase},context:a+' ÷ '+b,
      prompt,display:prompt,oracle:i===1?'columnTens':i===2?'columnDrop':'div',args:[a,b],
      answer:String(i===1?Math.floor(quotient/10)%10:i===2?a%(10*b):quotient),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,context:i===1?'商の十の位':'おろしたあとの数',
      purpose:i===1?'今回は、商の十の位だけを見ます。':'今回は、おろしてできる数だけを見ます。'});
    if(i===3)q.purpose='別の筆算で、商の全体を確かめます。';
    return q;
  });
  const hypotheses=['商の十の位をとばして、数字をつめた場合','十の位に残った数を使わず、一の位だけをわった場合'];
  return {...f,title:'わり算の筆算',items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),process:'商を同じ位の列に書き、残った数の右へ次の数字をおろす。',
    observedScope:'途中の位に気をつけて商を求める問題です。答えだけでは、どんな手順で計算したかは分かりません。',
    practice:'今見ているのは何の位でしょう。商を書く場所と、次におろす数字の場所を指でたどりましょう。',
    quantityReview:{stage:'division-column/5',stages:['division-column/5','division-column/3'],
      guides:['おろした 2 に、8 は何回入りますか。次の 4 をおろす前に、商のどの列に書くかを確かめましょう。',
        '十の位には 2 が残っています。一の位の 4 を同じ列におろすと、次に 8 でわる数はいくつでしょう。'],
      lesson:['inverse','動く説明「かけ算で商を確かめる」'],unitLesson:['emptyplace','動く説明「空いた位の書き方」'],
      example:{a:824,b:8,phase:'tens'}}};
}

// The two probes separate reading the offset row from combining two
// already computed amounts. Neither counts as a complete multiplication.
function withColumnProduct(f){
  const rows=[[52,12],[54,23],[51,13],[64,13],[32,52],[57,20],[52,14],[61,23],[29,60]];
  const tasks=rows.map(([a,b],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const tens=Math.floor(b/10),first=a*(b%10),second=a*tens*10;
    const story=base.role==='transfer',phase=i===1?'shift':i===2?'sum':story?'story':'whole';
    const context=story?(retry?'シール':'折り紙'):a+' × '+b;
    const prompt=i===1?'54 × 23 の筆算です。\n色のついた 2 だん目は、\nいくつを表していますか。':
      i===2?'51 × 13 の筆算です。\n2 つのだんをたすと、\n答えはいくつですか。':
      story?context+'が 1 ふくろに\n'+a+' まいずつ入っています。\n'+b+' ふくろで何まいですか。':
      context+' を計算しましょう。';
    const predictions=i===1?{H1:String(second/10)}:i===2?{H2:String(first)}:i<4?
      {H1:String(first+second/10),H2:String(first)}:{};
    const q={...base,edition:12,quantity:true,columnProduct:{a,b,phase},context,prompt,
      display:prompt.replace(/(\d) (まい|ふくろ)/gu,'$1\u00a0$2'),
      oracle:i===2?'add':'mul',args:i===2?[first,second]:[a,i===1?tens*10:b],
      answer:String(i===1?second:a*b),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,context:i===1?'2 だん目が表す数':'2 つのだんの合計',
      purpose:i===1?'2 だん目が表す数を確かめます。':'今回は、書いてある 2 つの数を使います。'});
    if(i===3)q.purpose='別のかけ算で、全体の答えを確かめます。';
    return q;
  });
  const hypotheses=['十の位も一の位と同じところから書いた場合','1 だん目だけを答えにした場合'];
  return {...f,title:'かけ算の筆算',items:tasks.slice(0,7),retryPair:tasks.slice(7),hypotheses,models:hypotheses.join('／'),
    observedScope:'2 けたをかける計算です。答えだけでは、どんな手順で計算したかは分かりません。',
    practice:'12 を一の位と十の位に分けてみましょう。2 だん目の右はしは、何の位にありますか。',
    quantityReview:{stage:'written-multiply/7',stages:['written-multiply/7','written-multiply/8'],
      guides:['12 の十の位の 1 は、10 を表します。2 だん目の 1 は何の位にありますか。このだん全体でいくつでしょう。',
        '51 が 12 こあります。1 だん目は 2 こ分、2 だん目は 10 こ分です。12 こ分にするには、どの数を合わせますか。'],
      lesson:['mulpen','くり上がりを見直す（一けたのかけ算）'],example:{a:51,b:12,phase:'shift'}}};
}

// Isolate the two exchanges before subtraction. The story separately
// checks whether the learner can combine two amounts with carrying.
function withZeroExchange(f){
  const pairs=[[4603,278],[504,0],[702,0],[3802,457],[6501,327],[2468,1756],[8704,568],[9302,175],[3567,2845]];
  const items=pairs.map(([a,b],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],story=base.role==='transfer';
    const phase=i===1?'hundreds':i===2?'tens':story?'story':'whole';
    const probe=i===1||i===2,source=i===1?Math.floor(a/100):10;
    const answer=probe?source-1:story?a+b:a-b;
    const prompt=i===1?a+' の百を 1 こ、\n十にくずします。\n百は 何こ のこりますか。':
      i===2?a+' の百を 1 こくずして、十が 10 こになりました。\nその十を 1 こ、一にくずします。\n十は 何こ のこりますか。':
      story?(retry?'青い紙が '+a+' まい、\n赤い紙が '+b+' まいあります。':'切手を集めました。\nきのうは '+a+' まい、\n今日は '+b+' まいです。')+'\n合わせて何まいですか。':
      a+' − '+b+' はいくつ？';
    const predictions=i===1?{H1:String(source)}:i===2?{H2:String(source)}:i<4?
      {H1:String(answer+100),H2:String(answer+10)}:{};
    const context=probe?(i===1?'のこった百のまとまり':'のこった十のまとまり'):story?'合わせたまい数':a+' − '+b;
    const q={...base,edition:13,quantity:true,exchange:{a,b,phase},context,prompt,
      display:prompt.replace(/(\d) (まい|こ)/gu,'$1\u00a0$2'),
      oracle:story?'add':'sub',args:probe?[source,1]:[a,b],answer:String(answer),
      predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:'ひく前に、'+context+'が何こかを確かめます。'});
    if(i===3)q.purpose='別のひき算で、全体の答えを確かめます。';
    return q;
  });
  const hypotheses=['百をくずしても百の数をへらさなかった場合','十をくずしても十の数をへらさなかった場合'];
  const title='大きい数のひき算とたし算';
  const practice='305 から 148 をひきます。一がたりません。十が 0 のときは、どの位からくずせばよいでしょう。';
  return {...f,title,claim:title,items:items.slice(0,7),retryPair:items.slice(7),hypotheses,models:hypotheses.join('／'),
    observedScope:'ひき算では、十の位が 0 の数を使います。答えだけでは、筆算のしかたまでは分かりません。',
    practice,process:practice,
    quantityReview:{stage:'written/7',stages:['written/7','written/7'],
      guides:['百を 1 こくずすと、十が 10 こできます。もとの百の数はどう変わりますか。',
        '十を 1 こくずすと、一が 10 こふえます。十がいくつのこるか、確かめましょう。'],
      lesson:['subpen','くずし方を小さな数で見る'],
      transfer:{stage:'written/8',guide:'午前に 135 まい、午後に 87 まいの紙を集めました。合わせた数を求めるには、どんな式になりますか。',
        lesson:['addpen','くり上がりを小さな数で見る']},
      example:{a:305,b:148,phase:'hundreds'}}};
}

// Keep the operands as written. The number of places on EACH side
// changes across items. Only the integer coefficients are multiplied.
function withDecimalProduct(f){
  const pairs=[['0.34','0.6'],['0.7','0.23'],['0.8','0.47'],['1.6','0.32'],
    ['5.7','0.4'],['0.8','1.35'],['0.9','0.06'],['0.7','5.4'],['1.6','0.75']];
  const items=pairs.map(([left,right],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const phase=i===1?'scale':i===2?'restore':base.role==='transfer'?'mass':'whole';
    const [a,b]=[left,right].map(s=>Number(s.replace('.','')));
    const [x,y]=[left,right].map(s=>10**s.split('.')[1].length);
    const product=a*b,factor=x*y;
    const formula=left+' × '+right;
    const prompt=i===1?formula+' を\n'+a+' × '+b+' に変えました。\n答えはもとの何倍ですか。':
      i===2?a+' × '+b+' ＝ '+product+' です。\n'+formula+' の答えは、\n'+product+' を何でわると求められますか。':
      phase==='mass'?'1 m あたり '+left+' kg の\n'+(retry?'棒':'ロープ')+'があります。\n'+right+' m は何 kg ですか。':
      formula+' はいくつ？';
    const predictions=i===1?{H1:String(x)}:i===2?{H2:String(y)}:i<4?
      {H1:String(product/x),H2:String(product/y)}:{};
    const context=i===1?'整数に変えたときの積の倍率':i===2?'もとの積に戻すときのわる数':phase==='mass'?'長さと重さ':formula;
    const q={...base,edition:14,quantity:true,decimalProduct:{left,right,phase},context,prompt,
      display:prompt.replace(/(\d) (m|kg)\b/gu,'$1\u00a0$2'),format:probe?'integer':'decimal',
      oracle:probe?'mul':'ratio',args:probe?[x,y]:[product,factor],answer:String(probe?factor:product/factor),
      predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:i===1?'今回は、答えの大きさがどう変わるかを見ます。':'今回は、整数で計算した答えをもとに戻します。'});
    if(i===3)q.purpose='別のかけ算で、全体の答えを確かめます。';
    return q;
  });
  const hypotheses=['左の数を何倍にしたかだけで積を戻した場合','右の数を何倍にしたかだけで積を戻した場合'];
  const title='小数どうしのかけ算';
  const practice='整数にするために、左の数と右の数をそれぞれ何倍にしましたか。答えをもとに戻すにはどうしますか。';
  return {...f,title,claim:title,items:items.slice(0,7),retryPair:items.slice(7),hypotheses,models:hypotheses.join('／'),
    observedScope:'小数どうしのかけ算です。答えだけでは、小数点をどう決めたかは分かりません。',
    practice,process:practice,
    quantityReview:{stage:'decimal-multiplication/1',stages:['decimal-multiplication/1','decimal-multiplication/4'],
      guides:['左を整数にしたあと、右の 0.3 も 3 に変えました。右を変えた分だけ、積はさらに何倍になりますか。',
        '右の数を整数にした分を戻すとき、左の 0.24 を 24 にした分はどうしますか。'],
      transfer:{stage:'decimal-multiplication/5',guide:'1 m で 0.24 kg のひもです。0.3 m は 1 m より短いですね。重さは 0.24 kg より重くなりますか、軽くなりますか。'},
      lesson:['mulpen','整数のくり上がりを見直す'],
      example:{left:'0.24',right:'0.3',phase:'guide'}}};
}

// Dividing after removing both decimal points has opposite effects
// when the longer decimal switches sides. Scale the two operands together.
function withDecimalQuotient(f){
  const rows=[['5.46','0.7'],['2.16','0.4'],['4.5','0.18'],['4.2','0.15'],
    ['3.78','0.9'],['3.6','0.15'],['0.84','1.2'],['4.48','0.8'],['4.5','0.25']];
  const tasks=rows.map(([left,right],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const phase=i===1?'divisor':i===2?'dividend':base.role==='transfer'?'pieces':'whole';
    const [a,b]=[left,right].map(s=>Number(s.replace('.','')));
    const [x,y]=[left,right].map(s=>10**s.split('.')[1].length);
    const formula=left+' ÷ '+right;
    const context=probe?(i===1?'商を変えないわる数':'商を変えないわられる数'):phase==='pieces'?'同じ長さに切る':formula;
    const prompt=probe?'上下の式の答えが同じに\nなるように、□ に入る数を\n答えましょう。':
      phase==='pieces'?left+' m の'+(retry?'ひも':'リボン')+'を\n'+right+' m ずつに切ります。\n何本できますか。':formula+' はいくつ？';
    const args=i===1?[b*x,y]:i===2?[a*y,x]:[a*y,b*x];
    const predictions=i===1?{H1:String(b)}:i===2?{H2:left}:i<4?
      {H1:String(a/b),H2:String(a/(x*b))}:{};
    const q={...base,edition:15,quantity:true,decimalQuotient:{left,right,phase},context,prompt,
      display:prompt.replace(/(\d) m/gu,'$1\u00a0m'),format:phase==='pieces'?'integer':'decimal',
      oracle:'quot',args,answer:String(args[0]/args[1]),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:'今回は、'+(i===1?'右':'左')+'の数をどう変えるかを見ます。'});
    if(i===3)q.purpose='別のわり算で、全体の答えを確かめます。';
    return q;
  });
  const hypotheses=['両方の小数点をそのまま取った場合','わる数だけを整数にした場合'];
  const title='小数でわる計算';
  const practice='わる数を整数に変えるとき、わられる数はどう変えますか。二つの矢印を見くらべましょう。';
  return {...f,title,claim:title,items:tasks.slice(0,7),retryPair:tasks.slice(7),hypotheses,models:hypotheses.join('／'),
    observedScope:'小数でわる計算です。答えだけでは、小数点をどう動かしたかは分かりません。',
    practice,process:practice,
    quantityReview:{stage:'decimal-division/1',stages:['decimal-division/1','decimal-division/2'],
      guides:['0.6 を 10 倍して 6 にします。左も 10 倍です。もし 2.46 の小数点を消して 246 にしたら、何倍になるでしょう。',
        '0.24 を 100 倍して 24 にします。左の 3.6 は 10 倍した 36 で止めてよいでしょうか。もう 10 倍するとどうなりますか。'],
      transfer:{stage:'decimal-division/1',guide:'1.05 m のひもを 0.35 m ずつに切ります。全部の長さと 1 本分を両方とも cm で表すと、本数は変わるでしょうか。'},
      lesson:['restunit','同じ単位で数え直す（整数の例）'],
      examples:[{left:'2.46',right:'0.6',phase:'guide'},{left:'3.6',right:'0.24',phase:'guide'},{left:'1.05',right:'0.35',phase:'length'}]}};
}

// A reversed quotient can also be a swapped numerator and denominator.
// Check the order separately before suggesting a practice example.
function withFractionDivisor(f){
  const rows=[[6,11,3,4],[7,12,3,5],[5,13,2,3],[10,7,6,5],
    [9,14,3,7],[5,14,5,8],[7,12,5,4],[4,9,8,15],[8,15,2,5]];
  const tasks=rows.map(([a,b,c,d],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const phase=i===1?'factor':i===2?'check':base.role==='transfer'?'length':'whole';
    const left=a+'/'+b,right=c+'/'+d,formula=left+' ÷ '+right;
    const context=i===1?'かける分数':i===2?'商の確かめ方':phase==='length'?'テープの長さ':formula;
    const display=i===1?'上と下の式の答えが同じになるように、□ に入る数を書きましょう。':
      i===2?'商は、上のわり算の答えです。確かめの式の □ に入るのは、上の二つの分数のどちらですか。':
      phase==='length'?'下のテープの長さを 1 本分とします。上のテープは何本分の長さですか。':'このわり算の答えはいくつですか。';
    const prompt=display+'\n'+(phase==='length'?'上 '+left+' m、下 '+right+' m':formula+
      (i===1?' ＝ '+left+' × □':i===2?'。商 × □ ＝ もう一方の数':''));
    const args=i===1?[d,c]:i===2?[c,d]:[a*d,b*c];
    const predictions=i===1?{H1:right}:i===2?{H2:left}:i<4?
      {H1:(a*c)+'/'+(b*d),H2:(b*c)+'/'+(a*d)}:{};
    const q={...base,quantity:true,edition:16,context,display,prompt,format:'fraction',
      fractionDivisor:{a,b,c,d,phase},oracle:'ratio',args,answer:args.join('/'),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:'今回は、'+context+'を見ます。'});
    if(i===3)q.purpose='別のわり算で、答え全体を確かめます。';
    return q;
  });
  const title='分数でわる計算';
  const hypotheses=['二つの分数をそのままかけた場合','左右の数の役割を逆にした場合'];
  const practice='わる数を 1 にすると、計算しやすくなります。上下の式で、左右の数にそれぞれ何をかけたか見てみましょう。';
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'分数でわる計算です。答えだけでは、計算のしかたや分子と分母の入れまちがいまでは分かりません。',
    hypotheses,models:hypotheses.join('／'),
    quantityReview:{stage:'fraction-divide/4',stages:['fraction-divide/4','fraction-divide/5'],
      guides:['水色の式で、わる数を 1 にしました。商を変えないために、左の 10 分の 3 にも何をかけましたか。',
        '商にわる数をかけると、わられる数に戻ります。上の式のどの数に戻ったか見てみましょう。'],
      transfer:{stage:'fraction-divide/7',guide:'下のテープを 1 本分とします。下を 3 等分したうちのいくつ分が、上の長さと同じですか。'},
      examples:[{a:3,b:10,c:2,d:5,phase:'scale'},{a:5,b:12,c:5,d:6,phase:'inverse'},
        {a:4,b:15,c:2,d:5,phase:'strips'}]}};
}

// Both shortcuts change the value. The second probe changes two factors,
// so a guessed common denominator alone cannot explain all three responses.
function withFractionProduct(f){
  const rows=[[3,10,7,16],[2,11,3,5],[1,10,3,8],[2,15,8,21],
    [4,15,9,10],[5,12,3,4],[9,14,5,12],[5,12,8,15],[7,10,4,3]];
  const tasks=rows.map(([a,b,c,d],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const phase=i===1?'bottom':i===2?'change':base.role==='transfer'?'mass':'whole';
    const left=a+'/'+b,right=c+'/'+d,formula=left+' × '+right;
    const context=i===1?'分母の作り方':i===2?'分母を両方変えたとき':phase==='mass'?'長さと重さ':formula;
    const display=i===1?'等しい式になるように、□ に入る分母を書きましょう。':
      i===2?'下の式の答えは、上の式の答えの何倍ですか。':
      phase==='mass'?'同じ太さの鉄の針金です。下の針金の重さは何 kg ですか。':'このかけ算の答えはいくつですか。';
    const prompt=display+'\n'+(phase==='mass'?'上 1 m で '+left+' kg、下 '+right+' m':formula+
      (i===1?' ＝ '+(a*c)+'/□':i===2?'。下 '+a+'/'+(b/2)+' × '+c+'/'+(d/2):''));
    const args=i===1?[b*d,1]:i===2?[b*d,(b/2)*(d/2)]:[a*c,b*d];
    const common=i===0?2:3;
    const predictions=i===1?{H1:String(b+d)}:i===2?{H2:'1'}:i<4?
      {H1:(a*c)+'/'+(b+d),H2:(a*c)+'/'+((b/common)*(d/common))}:{};
    const q={...base,quantity:true,edition:17,context,display,prompt,format:i===1?'integer':'fraction',
      fractionProduct:{a,b,c,d,phase},oracle:'ratio',args,answer:i===1?String(b*d):args.join('/'),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'今回は分母だけを確かめます。':'二つの式の答えの大きさを比べます。'});
    if(i===3)q.purpose='別のかけ算で、答え全体を確かめます。';
    return q;
  });
  const title='分数どうしのかけ算';
  const hypotheses=['分子をかけて分母を足した場合','分母どうしを同じ数でわってからかけた場合'];
  const practice='長方形を横に 11 等分、縦に 3 等分しました。全部で何ますですか。色のついた部分は何ますですか。';
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'分数どうしのかけ算です。答えからは、途中の式や約分のしかたまでは分かりません。',
    hypotheses,models:hypotheses.join('／'),
    quantityReview:{stage:'fraction-multiply/4',stages:['fraction-multiply/4','fraction-multiply/5'],
      guides:[practice,'分母の 14 と分子の 7 を 7 でわると、左は 7 倍、右は 7 分の 1 倍です。もし分母の 14 と 10 を両方 2 でわると、左右の数はどうなりますか。'],
      transfer:{stage:'fraction-multiply/7',guide:'1 m の針金を 3 等分しました。下の長さはその 2 つ分です。重さは 1 m のときの何倍でしょう。'},
      examples:[{a:2,b:11,c:2,d:3,phase:'grid'},{a:3,b:14,c:7,d:10,phase:'cancel'},
        {a:3,b:11,c:2,d:3,phase:'wire'}]}};
}

// Distinguish losing the unit inside each whole from stopping at the
// last whole. Neither a zero whole nor a zero remainder can test both.
function withMixedNumber(f){
  const rows=[[2,4,7],[4,0,5],[2,2,5],[3,2,9],[3,2,5],[3,4,7],[2,4,9],[4,3,8],[3,5,6]];
  const tasks=rows.map(([w,r,d],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],n=w*d+r;
    const phase=i===1?'units':i===2?'end':base.role==='transfer'?'reverse':'whole';
    const reverse=phase==='reverse',probe=i===1||i===2;
    const mixed=w+' と '+r+'/'+d;
    const display=i===1?'上の帯 4 本を、どれも 5 等分します。全部で 何こ できますか。':
      i===2?'0 から ● までに、5 分の 1 は 何こ分 ありますか。':
      '同じ大きさに なるように、□ に 入る数を 書きましょう。';
    const context=i===1?'整数の中の小さいまとまり':i===2?'2 をこえたところまで':reverse?'仮分数から帯分数へ':mixed;
    const prompt=display+'\n'+(i===1?'1 の帯が 4 本。1 こ分は 1/5。':i===2?'● は '+mixed+'。':
      reverse?n+'/'+d+' ＝ '+w+' と □/'+d:mixed+' ＝ □/'+d);
    const predictions=i===1?{H1:String(w)}:i===2?{H2:String(w*d)}:
      i<4?{H1:String(w+r),H2:String(w*d)}:{};
    const q={...base,quantity:true,edition:18,context,display,prompt,format:'integer',
      mixedNumber:{w,r,d,phase},oracle:reverse?'mixedRemainder':'units',args:reverse?[n,d]:[w,d,r],
      answer:String(reverse?r:n),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:i===1?'1 の帯を 同じ長さに 分けます。':'数直線で 大きさを 確かめます。'});
    if(i===3)q.purpose='別の数で、もう一度 確かめます。';
    return q;
  });
  const title='帯分数と 仮分数';
  const hypotheses=['まるごとの 1 も、小さい 1 こ分として数えた場合','整数の分だけを数えて、はしの分を入れなかった場合'];
  const practice='上と下は 同じ長さです。まるごとの 1 を 7 等分しました。はしの 2 こも 合わせると、全部で 何こですか。';
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'帯分数と仮分数で 同じ大きさを表す問題です。答えだけでは、どこを数えたかは分かりません。',
    hypotheses,models:hypotheses.join('／'),
    quantityReview:{stage:'fraction-meaning/7',stages:['fraction-meaning/7','fraction-meaning/5'],
      guides:[practice,'0 から 1 までと、1 から ● までに 分けて見ます。6 分の 1 ずつ、あと 何回 進みますか。'],
      transfer:{stage:'fraction-meaning/6',guide:'9 こで 1 になります。13 こから 1 のまとまりを 作ると、何こ 残りますか。'},
      lesson:['unbundle','「帯分数を 仮分数へ」を見る'],
      examples:[{w:1,r:2,d:7,phase:'split'},{w:1,r:5,d:6,phase:'steps'},{w:1,r:4,d:9,phase:'group'}]}};
}

// Equivalent values and finished reductions are separate observations.
// The two branches compare written numerators and denominators, not ratios.
function withReduction(f){
  const specs=[
    [30,72,6],[10,15,5],[24,54,6],[42,70,14],[25,40,5],
    [10,25,5],[24,66,6],[30,42,6],[15,20,5],
  ];
  const tasks=specs.map(([n,d,g],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const phase=i===1?'groups':i===2?'continue':base.role==='transfer'?'strip':'reduce';
    const display=i===1?'色の部分を 5 こずつ まとめると 2 組です。帯全体を 同じように まとめると 何組ですか。':
      i===2?'一度、2 で わりました。最後の答えを 分数で 書きましょう。まだ約分できれば 続けます。':
      phase==='strip'?'色の部分は 帯全体の どれだけですか。これ以上 約分できない 分数で 書きましょう。':
      '大きさを 変えずに、これ以上 約分できない 分数に しましょう。';
    const context=i===1?'帯全体の組の数':i===2?'一度わった後の分数':(phase==='strip'?'帯の色の部分 ':'')+n+'/'+d;
    const prompt=display+'\n'+(phase==='strip'||i===1?d+' 等分したうち '+n+' こに色がついています。':
      n+'/'+d+(i===2?' ＝ '+n/2+'/'+d/2:''));
    const predictions=i===1?{H1:String(d)}:i===2?{H2:n/2+'/'+d/2}:
      i<4?{H1:n/2+'/'+d,H2:n/2+'/'+d/2}:{};
    const q={...base,quantity:true,edition:19,context,display,prompt,predictions,
      reduction:{n,d,phase},format:i===1?'integer':'fraction',
      oracle:i===1?'groupsOf':'lowestTerms',args:i===1?[d,g]:[n,d],answer:i===1?String(d/g):n/g+'/'+d/g,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:i===1?'色のない部分も ふくめて 数えます。':'途中の式から 考えます。'});
    if(i===3)q.purpose='別の分数でも 確かめます。';
    return q;
  });
  const title='分数の約分';
  const hypotheses=['分子を半分にして、分母をもとのまま残した場合','一度 2 でわったところで止めた場合'];
  const practice='上と下の帯は 同じ長さです。2 こずつ まとめると、色の部分は 何組、帯全体は 何組ですか。';
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),
    observedScope:'同じ大きさを保つことと、最後まで約分することを確かめます。答えだけで理由は決まりません。',
    quantityReview:{stage:'fraction-add-subtract/2',
      guides:[practice,'2 こずつ まとめた下の帯を見ます。色の部分も 帯全体も、もう一度 同じ数ずつ まとめられますか。'],
      lesson:['reduce','「約分」の説明を見る'],
      examples:[{n:6,d:16,phase:'pair'},{n:16,d:20,phase:'again'}]}};
}

function withCommonDenominator(f){
  // All given fractions are in lowest terms. Reducing one first cannot
  // lead to a smaller correct grid. Only probes ask about unshaded strips.
  const specs=[
    [5,8,3,10,40],[0,2,0,8,8],[0,4,0,14,28],[7,15,5,6,30],[3,8,9,14,56],
    [2,3,7,10,30,'top'],[5,12,3,10,60,'left'],[7,12,5,16,48],[5,11,3,5,55,'bottom'],
  ];
  const tasks=specs.map(([a,b,c,d,m,side],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],probe=i===1||i===2;
    const phase=i===1?'nested':i===2?'offset':side||'minimum';
    const pair=a+'/'+b+' と '+c+'/'+d;
    const context=probe?b+' 等分と '+d+' 等分':pair;
    const which=side==='top'?'上の色の部分':side==='bottom'?'下の色の部分':'左の分数';
    const display=probe?'同じ長さの帯です。今の切れ目を残して、上下を同じ幅の小片にします。いちばん少なくて、1 本を何等分しますか。':
      side?'いちばん小さい共通の分母で 通分します。'+which+'だけを、通分した分数で書きましょう。':
      'この 2 つの分数を通分します。共通にできる いちばん小さい分母は いくつですか。';
    const predictions=i===1?{H1:String(b*d)}:i===2?{H2:String(d)}:
      i<4?{H1:String(b*d),H2:String(Math.max(b,d))}:{};
    const [n,k]=side==='bottom'?[c,d]:[a,b];
    const q={...base,quantity:true,edition:20,context,display,prompt:display+'\n'+context,
      commonGrid:{a,b,c,d,phase},format:side?'fraction':'integer',
      oracle:side?'onCommonGrid':'leastGrid',args:side?[b,d,n,k]:[b,d],
      answer:side?n*m/k+'/'+m:String(m),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(probe)Object.assign(q,{component:true,purpose:'帯の切れ目で確かめます。'});
    if(i===3)q.purpose='別の分母でも確かめます。';
    return q;
  });
  const title='通分',practice='6 等分の線で、上の帯の真ん中にも切れ目が入ります。12 等分も使えます。切れ目が少ないのは どちらですか。';
  const hypotheses=['使える分母のうち、2 つの分母をかけた数を選んだ場合','もとの分母の大きい方にそろえた場合'];
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),
    observedScope:'同じ幅にできることと、いちばん小さい分母を選ぶことを分けて見ます。',
    quantityReview:{stage:'fraction-add-subtract/3',
      guides:[practice,'5 等分の線だけでは、上の帯の真ん中を通りません。点線を足すと、上下で小片の幅はどうなりますか。'],
      transfer:{stage:'fraction-add-subtract/1',guide:'点線を足しても、色の長さは同じです。上の色の部分は、小片の何こ分になりましたか。'},
      lesson:['common','「通分」の説明を見る'],
      examples:[{a:0,b:2,c:0,d:6,grid:6},{a:0,b:2,c:0,d:5,grid:10},{a:1,b:3,c:3,d:5,grid:15}]}};
}

function withFractionDecimal(f){
  // Both inverses on the two cards terminate, so a reversed quotient
  // can be entered exactly. The probes change representation and size.
  const specs=[[5,8],[5,4],[7,100],[8,25],[17,25],[9,8],[29,25],[31,50],[23,20]];
  const tasks=specs.map(([n,d],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const phase=i===1?'share':i===2?'grid':base.role==='transfer'?'line':'card';
    const context=i===1?'5 L を 4 人で分ける':i===2?'100 マスのうち 7 マス':n+'/'+d;
    const display=i===1?'5 L の水を 4 人で同じ量ずつ分けます。1 人分は何 L ですか。小数で書きましょう。':
      i===2?'正方形全体を 1 とします。色のついた部分の大きさを 小数で書きましょう。':
      phase==='line'?'1 目もりは 1/'+d+' です。● の位置を 小数で書きましょう。':
      'この分数を 小数で書きましょう。';
    const predictions=i===1?{H1:String(d/n)}:i===2?{H2:String(n/10)}:
      i<4?{H1:String(d/n),H2:String(n/10)}:{};
    const q={...base,quantity:true,edition:21,context,display,prompt:display+'\n'+context,
      fractionDecimal:{n,d,phase,start:i===8?1:0},format:'decimal',oracle:'quot',args:[n,d],
      answer:String(n/d),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'分ける場面で確かめます。':'マスの図で確かめます。'});
    if(i===3)q.purpose='別の分数でも確かめます。';
    return q;
  });
  const title='分数を小数に直す',practice='3 L を 8 人で分けます。全部の量が 3 L、下の帯の色の部分が 1 人分です。わられる数は 量と人数のどちらでしょう。';
  const hypotheses=['わられる数とわる数を逆にした場合','上の数やマスの数を、0.1 の個数と見た場合'];
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),
    observedScope:'分数を小数に直し、数直線の目もりも小数で読めるか確かめます。',
    quantityReview:{stage:'number-representations/4',
      stages:['number-representations/2','number-representations/4'],topics:['tb-f5-div-as-frac',f.topic],
      guides:[practice,'全体が 1 です。横 1 列で 0.1、その中の 1 マスで 0.01 です。色の部分は 0.01 が何こ分ですか。'],
      lesson:['quotient','「わり算と分数」を見る'],hundredthsLesson:['hundredths','「0.01 の大きさ」を見る'],
      transfer:{stage:'number-representations/1',topic:'tb-f5-frac-meaning-integrate',
        guide:'1 から 2 までを 4 等分しました。1 目もりを小数に直して、1 から ● まで進んだ分を足してみましょう。',
        lesson:['point','「小数と分数」を見る']},
      examples:[{phase:'share',n:3,d:8},{phase:'grid',n:6,d:100},{phase:'line',n:6,d:4,start:1}]}};
}

function withFractionBenchmark(f){
  // The two cards differ by the same additive shift on top and bottom.
  // Reverse the larger side on the repeat. A selected tie requires a
  // generated numerator on a fresh pair before suggesting a pattern.
  const specs=[[3,7,5,9],[3,8,null,16],[6,8,3,4],[5,8,2,5],[4,5,null,15],
    [5,6,7,9],[4,9,6,11],[2,7,null,14],[4,6,8,12]];
  const tasks=specs.map(([a,b,c,d],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],blank=c===null;
    const phase=blank?'missing':i===2?'strips':base.role==='transfer'?'line':'cards';
    const context=blank?a+'/'+b+' ＝ □/'+d:a+'/'+b+' と '+c+'/'+d;
    const display=blank?'左右の分数を同じ大きさにします。□ に入る数はいくつですか。':
      phase==='strips'?'同じ長さの帯です。色の部分の長さを比べましょう。':
      phase==='line'?'数直線の点 A が表す数と、分数 B を比べましょう。':'A と B の大きさを比べましょう。';
    // fractionOrder returns 1 for equality, 2 for B larger, 3 for A larger.
    const labels=['同じ大きさ','B の方が大きい','A の方が大きい'];
    const predictions=i===1?{H1:String(a+d-b)}:i===2?{H2:'2'}:
      i<4?{H1:'1',H2:b<d?'3':'2'}:{};
    const q={...base,edition:22,context,display,benchmark:{a,b,c,d,phase},predictions,
      prompt:display+'\n'+context,format:'integer',
      ...(blank?{quantity:true,choices:undefined,oracle:'equalNumerator',args:[a,b,d],answer:String(a*d/b)}:
        {labels,legend:'一つ選びましょう',choices:['3','1','2'],oracle:'fractionOrder',args:[a,b,c,d],
          answer:a*d===c*b?'1':a*d<c*b?'2':'3'}),
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:blank?'同じ大きさの分数を作ります。':'今度は帯で確かめます。'});
    if(i===3)q.purpose='別の分数で確かめます。';
    return q;
  });
  const title='分数の大きさを比べる',practice='どちらの帯も全体が 1 です。点線は半分の場所です。色の端は、点線の左ですか、右ですか。';
  const hypotheses=['分子と分母に同じ数を足すと大きさが変わらないと考えた場合','分母が小さい方をいつも大きいと考えた場合'];
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),
    observedScope:'分数の大小と、同じ大きさへの書きかえを確かめます。比べ方は答えだけでは分かりません。',
    quantityReview:{stage:'g5-compare-converted/1',stages:['fraction-add-subtract/1','g5-compare-converted/1'],
      guides:['上の帯のどの 1 切れも、下では 3 つに分けました。色の端は動きません。色の切れ数は何倍になりましたか。',practice],
      unitLesson:['redivide','「等しい分数」を見る'],
      transfer:{stage:'number-representations/1',topic:'tb-f5-frac-meaning-integrate',
        guide:'0 から 1 までの区切りを数えましょう。0 から A までいくつ進みますか。A を分数に直したら、B と同じ分母にそろえて比べられます。'},
      examples:[{a:1,b:5,c:3,d:15,phase:'strips'},{a:3,b:8,c:6,d:10,phase:'half'},{a:3,b:5,c:7,d:10,phase:'line'}]}};
}

function withSplitAngles(f){
  // Parts follow the rays counterclockwise. Only the unknown is null.
  // Straight-angle practice already covers every single given from 10 to 170.
  const specs=[
    [180,0,[32,null,38]], [180,-90,[null]], [90,0,[26,28,null]],
    [180,0,[null,34,29]], [180,0,[68,47,null]], [90,90,[null,42]],
    [180,0,[39,null,44]], [180,0,[54,null,38]], [90,0,[58,null]],
  ];
  const tasks=specs.map(([total,start,parts],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],known=parts.filter(n=>n!==null);
    const sum=known.reduce((a,b)=>a+b,0),whole=i===1;
    const frame=total===180?'一直線の角':'直角';
    const context=whole?'一直線の角全体':frame+'（'+parts.map(n=>n===null?'？':n+'°').join('、')+'）';
    const display=whole?'一直線の上に点があります。点の右側に色をぬった角は何度ですか。':
      (i===2?'90° の直角':frame)+'を '+parts.length+' つに分けました。？ の角は何度ですか。';
    const predictions=whole?{H1:'90'}:i===2?{H2:String(sum)}:
      i<4?{H1:String(90-sum),H2:String(sum)}:{};
    const q={...base,quantity:true,edition:23,context,display,prompt:display+'\n'+context,
      splitAngle:{total,start,parts},format:'integer',oracle:'angleRemainder',args:[total,...known],
      answer:String(total-sum),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:whole?'分ける前の角を確かめます。':'全体の角度が分かる図で確かめます。'});
    if(i===3)q.purpose='線の位置を変えて、もう一度確かめます。';
    return q;
  });
  const title='直線や直角を分けた残りの角',practice='一直線の角です。？ と、分かっている角を全部合わせると、直角いくつ分になりますか。';
  const hypotheses=['一直線の角を 90° として計算した場合','分かっている角の合計を答えた場合'];
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),
    observedScope:'図から残りの角を求めます。分度器で測る力は、別に確かめます。',
    quantityReview:{stage:'angle-size/4',stages:['angle-size/4','angle-size/9'],
      guides:['直角を 2 つつなぐと、一直線になります。合わせて何度になりますか。',
        '直角の中で、30° と 35° を合わせたのはどの部分ですか。？ はその残りです。練習では、見本の次に角を重ねて残りを探します。'],
      transfer:{stage:'angle-size/4',guide:'この角全体は直角です。？ と 40° を合わせると、何度になるでしょう。'},
      examples:[{total:180,start:0,parts:[90,90]},{total:90,start:90,parts:[null,30,35]},
        {total:180,start:0,parts:[35,null,45]},{total:90,start:0,parts:[null,40]}]}};
}

function withBoxVolume(f){
  // Front is width × height. A bottom layer is width × depth.
  // Keep the full solids outside the ordinary 1..9 cm generator.
  const specs=[
    ['solid',11,3,2],['stack',7,2,3],['top',6,4,1],
    ['solid',10,2,4],['solid',10,4,3],['stack',7,3,4],
    ['solid',12,3,2],['solid',11,4,2],['stack',6,3,3],
  ];
  const tasks=specs.map(([view,w,d,h],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],layer=w*d,front=w*h;
    const top=view==='top',stack=view==='stack',component=i===1||i===2;
    const context=top?'上から見た 1 段。横に '+w+' こ、奥に '+d+' 列。':
      stack?'1 段に '+layer+' こずつ、全部で '+h+' 段。':
      '横 '+w+' cm、奥行き '+d+' cm、高さ '+h+' cm。';
    const display=top?'立方体を横に '+w+' こずつ、奥に '+d+' 列ならべました。この 1 段には全部で何こありますか。':
      stack?'1 cm³ の立方体が、1 段に '+layer+' こずつあります。'+h+' 段重ねました。'+(component?'全部で何こですか。':'できた直方体の体積は何 cm³ ですか。'):
      '1 cm³ の立方体をすき間なく積みました。この直方体の体積は何 cm³ ですか。';
    const predictions=top?{H2:String(w)}:component?{H1:String(layer)}:
      i<4?{H1:String(layer),H2:String(front)}:{};
    const q={...base,quantity:true,edition:24,context,display,prompt:display+'\n'+context,
      volumeBox:{view,w,d,h},format:'integer',oracle:'mul',args:top?[w,d]:[layer,h],
      answer:String(layer*h),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(component)Object.assign(q,{component:true,purpose:top?'上から見た図で、奥の列まで確かめます。':'1 段の数が分かる図で確かめます。'});
    if(i===3)q.purpose='別の直方体で、全体の体積を確かめます。';
    return q;
  });
  const title='直方体の体積と立方体の数',practice='下の 1 段に、奥の列まで何こありますか。同じ段がいくつ重なっていますか。';
  const hypotheses=['下の 1 段だけを数えた場合','手前の 1 列分だけを各段で数えた場合'];
  return {...f,title,claim:title,practice,process:practice,items:tasks.slice(0,7),retryPair:tasks.slice(7),
    hypotheses,models:hypotheses.join('／'),
    observedScope:'1 cm³ の立方体でできた直方体の体積を求めます。単位の換算や箱の内のりは別に確かめます。',
    quantityReview:{stage:'box-volume/4',stages:['box-volume/3','box-volume/2'],
      guides:['下の 1 段を指でたどりましょう。上に同じ段を重ねると、全部で何段になりますか。',
        '手前の 1 列から、奥へ指を動かしましょう。1 段をうめるには何列いりますか。'],
      transfer:{stage:'box-volume/3',guide:'横に長い四角が 1 段を表します。同じ数の立方体が何段分ありますか。'},
      examples:[{view:'solid',w:4,d:2,h:3},{view:'top',w:5,d:3,h:1},
        {view:'solid',w:5,d:2,h:4},{view:'stack',w:4,d:3,h:2}]}};
}

function withCubicUnits(f){
  // The ordinary pool asks 1..9 m³. Practice starts at 20 m³.
  const specs=[['forward',12],['edge',4],['face',5],['inverse',15],
    ['group',14],['inverse',17],['forward',16],['group',11],['inverse',13]];
  const tasks=specs.map(([view,n],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],component=i===1||i===2,inverse=view==='inverse';
    const amount=inverse?n*1000000:n;
    const unit=component?'こ':inverse?'m³':'cm³';
    const display=view==='edge'?'1 辺が 25 cm の立方体をすき間なく積んで、図の形を作りました。小さな立方体は全部で何こですか。':
      view==='face'?'1 辺が 20 cm の立方体で、1 辺が 1 m の立方体を作ります。1 段に 25 こずつ、5 段重ねると何こですか。':
      view==='group'?'1 こが 1 m³ の立方体が '+n+' こあります。合わせて何 cm³ ですか。':
      inverse?amount.toLocaleString('en-US')+' cm³ は何 m³ ですか。':n+' m³ は何 cm³ ですか。';
    const context=view==='edge'?'小さな立方体を 1 列から全体へ':view==='face'?'1 段の数から全体へ':display;
    const predictions=view==='edge'?{H1:String(n)}:view==='face'?{H2:String(n*n)}:
      i<4?{H1:String(inverse?amount/100:n*100),H2:String(inverse?amount/10000:n*10000)}:{};
    const q={...base,quantity:true,edition:25,context,prompt:display,display,cubicUnits:{view,n,unit},
      format:'integer',oracle:inverse?'quot':'mul',args:component?[n*n,n]:[amount,1000000],
      answer:String(component?n**3:inverse?n:n*1000000),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(component)Object.assign(q,{component:true,purpose:view==='edge'?'小さな立方体の数で確かめます。':'1 段の数が分かる図で確かめます。'});
    if(i===3)q.purpose='単位を変える向きを逆にして確かめます。';
    return q;
  });
  const hypotheses=['長さと同じ 100 倍で考えた場合','面積と同じ 10,000 倍で考えた場合'];
  const title='体積の単位（m³ と cm³）',practice='1 辺が 1 m の立方体を、1 cm³ の立方体でうめます。横に何こ、奥に何列、高さは何段になりますか。';
  return {...f,title,claim:title,practice,process:practice,hypotheses,models:hypotheses.join('／'),
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'m³ と cm³ の間で、整数になる換算を確かめます。式の理由や、L への換算は別に確かめます。',
    quantityReview:{stage:'box-volume/6',stages:['box-volume/6','box-volume/3'],
      topics:[f.topic,'s5-volume'],lesson:['buildbox','1 段から積み重ねる説明を見る'],
      guides:['1 列に 100 こです。奥まで並べると何列になりますか。さらに何段重ねますか。',
        '下の 1 段だけで 100 × 100 こです。高さ 1 cm の段を、1 m になるまで何段重ねますか。'],
      transfer:{stage:'box-volume/6',guide:'1 m³ に 1 cm³ が何こ入るか考えましょう。その数で何組できるかを調べると、m³ に戻せます。'}}};
}

function withPercentBase(f){
  // Keep known lengths on the requested part of the tape. At 50% a swap
  // would be invisible, at 100% multiplying would also recover the base.
  const rows=[
    ['cut',40,30,'切った部分から全体へ','テープ全体の 40% を切り取りました。切り取ったのは 30 cm です。切る前は何 cm ですか。'],
    ['scale',120,60,'1 倍の長さ','拡大した線は 60 cm です。これは、もとの線の 1.2 倍です。もとの線は何 cm ですか。'],
    ['left',30,null,'残った割合','リボンの 30% を切り取りました。残ったのは、切る前の何 % ですか。'],
    ['table',75,48,'残った部分から全体へ','紙テープが 48 cm 残っています。これは、切る前の長さの 75% です。切る前は何 cm ですか。'],
    ['pair',80,44,'短くした線からもとへ','線をもとの長さの 80% に縮めたら 44 cm になりました。もとの線は何 cm ですか。'],
    ['table',125,32,'拡大した線','長さ 32 cm の線を、もとの長さの 125% にします。何 cm になりますか。'],
    ['table',120,72,'拡大前の長さ','コピーした線の長さは 72 cm です。これは、もとの長さの 120% です。もとの線は何 cm ですか。'],
    ['table',150,63,'長くした線からもとへ','線をもとの長さの 150% に伸ばしたら 63 cm になりました。もとの線は何 cm ですか。'],
    ['pair',35,80,'縮めた線','長さ 80 cm の線を、もとの長さの 35% にします。何 cm になりますか。'],
  ];
  const tasks=rows.map(([view,p,known,context,display],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],forward=base.role==='transfer',left=view==='left';
    const multiply=known*p/100;
    const predictions=i===0||i===3?{H1:String(multiply),H2:String(known*100/(100-p))}:
      i===1?{H1:String(multiply)}:left?{H2:String(p)}:{};
    const q={...base,edition:32,quantity:true,context,prompt:display,display,format:'decimal',
      percentBase:{view,p,known,forward},predictions,
      oracle:left?'unpaired':'quot',args:left?[100,p]:forward?[known*p,100]:[known*100,p],
      answer:String(left?100-p:forward?multiply:known*100/p),
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(i===1||left)Object.assign(q,{component:true,purpose:left?'残った部分の割合を確かめます。':'今度は倍で表した問題です。'});
    if(i===3)q.purpose='今度は、残っている長さから考えます。';
    return q;
  });
  const title='割合から、もとの長さと変えた後の長さを求める';
  const hypotheses=['分かっている長さに、そのまま割合をかけた場合','切った部分と残った部分の割合を入れ替えた場合'];
  const practice='20% 分が 8 cm です。100% の長さには、8 cm がいくつ入りますか。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'分かっている長さに対応する割合を指し、求めるのが 100% の長さか、変えた後の長さかを聞く。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'長さと割合を対応させる問題です。100% をこえる場合もあります。途中の式や、歩合への直し方は別に確かめます。',
    quantityReview:{stage:'percentage-ratio/6',stages:['percentage-ratio/6','percentage-ratio/7'],topics:[f.topic,'s5-part'],
      guides:[practice,'切った部分は 60% です。左の 3 つ分を切り取ると、右に何 % 残りますか。'],
      transfer:{stage:'percentage-ratio/5',topic:'s5-part',guide:'今度は 100% の長さが分かっています。25 cm を 5 等分すると、20% は何 cm ですか。140% はそのいくつ分ですか。'}}};
}

function withDensity(f){
  // Three locations let the largest total, smallest area and highest density
  // point to three distinct answers. Four on transfer avoid a middle-rank rule.
  const rows=[
    ['本','花だんの苗',[[8,24],[3,6],[5,20]]],
    ['本','同じ本数の苗',[[4,12],[6,12]],'A=B'],
    ['本','同じ広さの花だん',[[5,10],[5,15]],'=AB'],
    ['人','立ち見の場所',[[3,9],[4,16],[9,18]]],
    ['人','待合室の人数',[[7,21]]],
    ['本','畑の苗',[[6,30],[9,36],[4,8],[2,6]]],
    ['本','学校の花だん',[[8,32],[5,30],[4,12],[7,35]]],
    ['本','花だんの苗の本数',[[9,45]]],
    ['人','広場の人の集まり',[[9,27],[7,14],[2,2],[3,12]]],
  ];
  const tasks=rows.map(([unit,context,plots,order],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],people=unit==='人',single=plots.length===1;
    const display=single?(people?'待合室に人がいます。1 m² あたり平均何人ですか。':'花だんに苗を植えました。1 m² あたり平均何本ですか。'):
      people?'人が集まっています。1 m² あたりの人数がいちばん多いのはどこですか。':
      i===1||i===2?'二つの花だんに苗を植えました。1 m² あたりの本数を比べましょう。':
      '苗を植えました。1 m² あたりの本数がいちばん多いのはどこですか。';
    const densityTask={unit,plots,table:i===3||i===5||i===6,sameArea:i===2};
    const q={...base,edition:31,context,prompt:display,display,densityTask,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(single){
      const [[area,count]]=plots;
      delete q.choices;
      Object.assign(q,{quantity:true,format:'decimal',oracle:'quot',args:[count,area],answer:String(count/area),predictions:{}});
    }else{
      order??='ABCD'.slice(0,plots.length);
      const pick=fn=>{
        const scores=plots.map(([area,count])=>fn(area,count)),best=Math.max(...scores);
        const key=scores.indexOf(best)===scores.lastIndexOf(best)?'ABCD'[scores.indexOf(best)]:'=';
        return String(order.indexOf(key)+1);
      };
      const answer=pick((area,count)=>count/area),total=pick((_,count)=>count),small=pick(area=>-area);
      Object.assign(q,{legend:people?'1 m² あたりの人数は？':'1 m² あたりの本数は？',
        labels:[...order].map(k=>k==='='?'1 m² あたりは同じ':k+(plots.length===2?' の方が多い':' がいちばん多い')),
        choices:[...order].map((_,j)=>String(j+1)),oracle:'stated',args:[Number(answer)],answer,
        predictions:i===1?{H1:total}:i===2?{H2:small}:i<4?{H1:total,H2:small}:{}});
      if(i===0)q.contrast={[total]:2,[small]:3};
      if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'全部の本数が同じ場合です。':'面積が同じ場合です。'});
      if(i===3)q.purpose='今度は表で人のこみぐあいを比べます。';
    }
    return q;
  });
  const title='1 m² あたりの本数や人数で比べる';
  const hypotheses=['全部の数だけで比べた場合','面積だけを見て比べた場合'];
  const practice='同じ広さで比べるために、人数をますに同じ数ずつ分けました。色のついた 1 m² ずつを比べてみましょう。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'1 m² にそろえたか、同じ面積の倍数にそろえたか、比べた数の単位を聞く。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'1 m² あたりの平均を比べます。1 人あたりの広さや、面積の単位の換算は別に確かめます。',
    quantityReview:{stage:'unit-speed/2',stages:['unit-speed/2','unit-speed/1'],
      guides:['全部の人数はどちらも 6 人です。同じ数ずつ分けると、色のついた 1 m² に何人ずついますか。',
        'どちらも 3 m² です。同じ広さのますに何人ずつ入っているか、色のついたところで比べましょう。'],
      transfer:{stage:'unit-speed/1',guide:'人数を同じ数ずつ分けました。それぞれ 1 m² の人数を取り出してから比べましょう。'}}};
}

function withTripTime(f){
  // Numbers are given quantities only. Two directions of division are both
  // plausible expressions; one record intentionally lasts less than one minute.
  const rows=[
    ['time','秒',42,6,'模型の車が進む時間','MCR'],
    ['groups','分',200,40,'1 分の道のりが何こ分か','CRM'],
    ['rate','秒',32,8,'1 秒に進む道のり'],
    ['time','分',35,70,'歩く時間','RMC'],
    ['time','秒',80,8,'ラジコンカーが進む時間'],
    ['distance','分',60,4,'歩いた道のり'],
    ['time','秒',6,8,'短いコースを走る時間'],
    ['time','分',270,45,'坂道を歩く時間'],
    ['distance','秒',5,9,'走った道のり'],
  ];
  const tasks=rows.map(([view,unit,a,b,context,order],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],distance=view==='distance',rate=view==='rate';
    const tripTask={view,unit,a,b,line:i===3||i===6};
    const display=[
      '模型の車は 1 秒に 6 m 進みます。42 m 進むのに何秒かかるか、式を選びましょう。',
      '1 分に 40 m ずつ歩きます。200 m は 40 m のいくつ分ですか。□ を求める式を選びましょう。',
      '32 m を 8 秒で走りました。秒速何 m ですか。',
      '35 m 先の門まで分速 70 m で歩きます。何分かかるか、式を選びましょう。',
      'ラジコンカーが 80 m 進みます。秒速 8 m なら何秒かかりますか。',
      '分速 60 m で 4 分歩きます。何 m 進みますか。',
      '秒速 8 m で 6 m 走ります。何秒かかりますか。小数で答えましょう。',
      '分速 45 m で坂道を 270 m 歩きます。何分かかりますか。',
      '9 秒間、秒速 5 m で走ります。何 m 進みますか。',
    ][i];
    const q={...base,edition:30,context,prompt:display,display,tripTask,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(order){
      const index=k=>String(order.indexOf(k)+1);
      const expr={M:a+' × '+b,C:a+' ÷ '+b,R:b+' ÷ '+a};
      Object.assign(q,{format:'integer',choices:['1','2','3'],labels:[...order].map(k=>expr[k]),
        legend:i===1?'□ を求める式':'かかる時間を求める式',oracle:'stated',args:[Number(index('C'))],answer:index('C'),
        predictions:i===1?{H1:index('M')}:{H1:index('M'),H2:index('R')}});
      if(i===0)q.contrast={[index('M')]:2,[index('R')]:3};
    }else{
      Object.assign(q,{quantity:true,format:'decimal',oracle:distance?'mul':'quot',args:[a,b],
        answer:String(distance?a*b:a/b),predictions:rate?{H2:String(b/a)}:{}});
    }
    if(i===1||rate)Object.assign(q,{component:true,purpose:rate?'今度は、1 秒に進む道のりを確かめます。':'1 分に進む道のりをひとまとまりにします。'});
    if(i===3)q.purpose='今度は、門まで歩く時間を考えます。';
    return q;
  });
  const title='速さから、かかる時間や進む道のりを求める';
  const hypotheses=['時間や何こ分かを求めるときに、かけた場合','わり算で二つの数を逆にした場合'];
  const practice='1 秒分の道のりをいくつつなぐとゴールに着きますか。上の道のりと下の時間を一緒にたどりましょう。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'秒や分をそろえた問題です。式を選ぶことと、数で答えることを分けて確かめます。速さの単位の換算は含みません。',
    quantityReview:{stage:'unit-speed/8',stages:['unit-speed/8','unit-speed/5'],topics:[f.topic,'s5-speed'],
      guides:['全部で 20 m です。1 秒分の 5 m を何こつなぐと 20 m になりますか。5 × □ ＝ 20 の □ を考えましょう。',
        '全部で 18 m を 3 秒で進みます。道のりを 3 等分すると、1 秒で何 m 進みますか。'],
      transfer:{stage:'unit-speed/7',guide:'今度は道のりを求めます。1 秒分の 7 m を、時間の数だけつなぎましょう。'}}};
}

function withSpeedComparison(f){
  // When one record is both longer and slower to finish, the two shortcuts
  // point in opposite directions. Only equal rates can refute both at once.
  const rows=[
    ['歩いた記録','分',180,3,300,5,'ABE'],
    ['同じ道のりを歩いた記録','分',240,4,240,6,'EAB'],
    ['同じ時間を走った記録','秒',28,7,42,7,'AEB'],
    ['走った記録','秒',96,16,54,9,'EAB'],
    ['歩いた記録（別問）','分',150,3,200,5,'AEB'],
    ['走った記録','秒',36,9,60,12,'EAB'],
    ['歩いた記録','分',210,3,320,4,'ABE'],
    ['走った記録','秒',35,7,80,10,'ABE'],
    ['歩いた記録','分',140,2,250,5,'AEB'],
  ];
  const compare=(a,b)=>a>b?'A':a<b?'B':'E';
  const tasks=rows.map(([context,unit,d1,t1,d2,t2,order],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],component=i===1||i===2;
    const index=k=>String(order.indexOf(k)+1);
    const answer=index(compare(d1*t2,d2*t1));
    const distance=index(compare(d1,d2)),time=index(compare(t2,t1));
    const display='A さんと B さんが'+(unit==='秒'?'走った':'歩いた')+'記録です。平均の速さを比べましょう。';
    const q={...base,edition:29,context,prompt:display,display,
      speedTask:{unit,records:[[d1,t1],[d2,t2]],table:[3,5,8].includes(i),sameTime:i===2},
      labels:[...order].map(k=>({A:'A さんの方が速い',B:'B さんの方が速い',E:'同じ速さ'})[k]),
      legend:'平均の速さは？',choices:['1','2','3'],oracle:'stated',args:[Number(answer)],answer,
      predictions:i===1?{H1:distance}:i===2?{H2:time}:i<4?{H1:distance,H2:time}:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(i===0)q.contrast={[distance]:2,[time]:3};
    if(component)Object.assign(q,{component,purpose:i===1?'同じ道のりで確かめます。':'同じ時間で確かめます。'});
    if(i===3)q.purpose='今度は表の記録で確かめます。';
    return q;
  });
  const title='道のりと時間から平均の速さを比べる';
  const hypotheses=['道のりだけで比べた場合','時間だけで比べた場合'];
  const practice='時間がちがうときは、同じ長さの時間にそろえます。図のひと区切りは 1 秒分です。どちらが 1 秒で長く進みますか。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'秒どうし、分どうしで平均の速さを比べます。速さを表す式や、秒と分の直し方は別に確かめます。',
    quantityReview:{stage:'unit-speed/5',stages:['unit-speed/5','unit-speed/4'],
      guides:['道のりはどちらも 12 m です。1 秒分ずつに分けたとき、ひと区切りが長いのはどちらですか。',
        '時間はどちらも 3 秒です。同じ時間に長く進んだのは、どちらですか。'],
      transfer:{stage:'unit-speed/5',guide:'表の時間と道のりを、1 人ずつ組にします。時間を 1 秒または 1 分にそろえて、道のりを比べましょう。'}}};
}

function withPrismNet(f){
  // The four cards cross two independent decisions. A combined miss is ambiguous.
  // The permutations refer to correct, one base, extra side, both, in that order.
  const rows=[
    ['shape',5,0,[1,3,0,2]],['cap',6,6],['rim',8,0],['solid',3,0,[0,2,3,1]],
    ['solid',8,0,[2,0,1,3]],['stock',6,2,[3,1,2,0]],['shape',9,0,[2,1,0,3]],
    ['shape',10,0,[1,2,3,0]],['stock',5,2,[0,3,2,1]],
  ];
  const tasks=rows.map(([view,n,ready,order],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],cap=view==='cap',rim=view==='rim',stock=view==='stock';
    const name='〇一二三四五六七八九十'[n]+'角柱',context=name+({cap:'の開いた方',rim:'の側面',solid:'の見取り図',shape:'の底面',stock:'の残りの面'})[view];
    const prompt=cap?'六角柱の展開図を作る途中です。側面の帯に底面を 1 枚つけました。箱を閉じるには底面があと何枚いりますか。':
      rim?'この八角形を底面にした箱です。周りを囲む長方形の側面は、全部で何枚ですか。':
      stock?name+'の箱を作ります。底面 1 枚と側面 '+ready+' 枚があります。閉じた箱にするには、あと何枚ずついりますか。':
      name+'の閉じた箱を作ります。展開図に底面と側面は、それぞれ何枚いりますか。';
    const q={...base,edition:28,context,prompt,display:prompt,netTask:{view,n,ready},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(cap||rim){
      delete q.choices;
      Object.assign(q,{component:true,quantity:true,oracle:'stated',args:[cap?1:n],answer:String(cap?1:n),
        predictions:cap?{H1:'0'}:{H2:String(n+1)},
        purpose:cap?'底面だけを確かめます。':'側面だけを確かめます。'});
    }else{
      const index=k=>order.indexOf(k)+1;
      const counts=order.map(k=>[2-Number(stock)-(k%2),n-ready+Number(k>=2)]);
      Object.assign(q,{counts,labels:counts.map(([a,b])=>'底面 '+a+' 枚　側面 '+b+' 枚'),
        legend:stock?'あと必要な枚数を選ぶ':'必要な枚数を選ぶ',choices:['1','2','3','4'],
        oracle:'stated',args:[index(0)],answer:String(index(0)),
        predictions:i<4?{H1:String(index(1)),H2:String(index(2))}:{}});
      if(i===0)q.contrast={[index(1)]:2,[index(2)]:3};
      if(i===3)q.purpose='今度は箱の図で確かめます。';
    }
    return q;
  });
  const title='角柱の展開図で底面と側面を数える';
  const hypotheses=['底面を 1 枚だけと数えた場合','側面を底面の辺より 1 枚多く数えた場合'];
  const practice='側面の帯を折って、ぐるっと一周させます。どこから箱の中が見えますか。そこをふさぐ面を考えましょう。';
  const stage='prisms-cylinders/5';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'閉じた角柱の箱に必要な面を数えます。実際に折って組み立てられるかは、練習で確かめます。',
    quantityReview:{stage,stages:['prisms-cylinders/4','prisms-cylinders/3'],
      topics:[f.topic,'tb-g5-prism-cylinder'],
      guides:['帯を折って筒にしたとき、底面をつけた方と反対の端はどうなりますか。',
        '底面の辺を、印から一周たどります。辺ごとに側面を 1 枚ずつ合わせ、最初の辺に戻ったら止めましょう。'],
      transfer:{stage:'prisms-cylinders/4',guide:'まず閉じた箱に必要な面を数えます。もうある面を、底面と側面に分けて取りのぞきましょう。'}}};
}

function withPrismVolume(f){
  // Two perpendicular legs of the triangular base and the distance between bases.
  // Only one of the legs is labelled. The other is used to project a possible solid.
  const specs=[
    ['side',8,12,6],['layers',8,4,3],['height',6,8,9],['upright',9,10,10],
    ['upright',7,12,8],['side',11,10,9],['side',8,11,7],
    ['upright',10,10,12],['side',9,12,6],
  ];
  const tasks=specs.map(([view,edge,depth,h],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],area=edge*depth/2;
    const height=view==='height',layers=view==='layers',component=height||layers;
    const context=height?'横にした三角柱の高さ':layers?'同じ形の板を重ねた体積':
      (view==='side'?'横にした':'立てた')+'三角柱（底面積 '+area+' cm²）';
    const display=height?'横にした三角柱です。三角柱の高さは何 cm ですか。':
      layers?'1 枚の体積が '+area+' cm³ の板を '+h+' 枚、すき間なく重ねます。全部で何 cm³ ですか。':
      '底面積が '+area+' cm² の三角柱です。体積は何 cm³ ですか。';
    const predictions=height?{H2:String(edge)}:layers?{H1:String(area+h)}:
      i<4?{H1:String(area+h),H2:String(area*edge)}:{};
    const q={...base,quantity:true,edition:27,context,display,prompt:display,
      prismTask:{view,edge,depth,h,area},format:'integer',oracle:'mul',args:[height?1:area,h],
      answer:String(height?h:area*h),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(component)Object.assign(q,{component:true,purpose:height?'図から長さを選ぶところを確かめます。':'同じものを重ねたときの体積を確かめます。'});
    if(i===3)q.purpose='立てた三角柱でも確かめます。';
    return q;
  });
  const title='底面積から三角柱の体積を求める';
  const hypotheses=['1 つ分の数と重ねる数を足した場合','底面の辺を三角柱の高さに使った場合'];
  const practice='三角形の面から、向かいの三角形の面まで、同じ形を重ねます。どちらの長さが重ねる向きにありますか。';
  const stages=['prism-volume/1','prism-volume/7'];
  return {...f,title,claim:title,practice,process:practice,hypotheses,models:hypotheses.join('／'),
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'底面積が分かっている三角柱で確かめます。三角形の面積の計算や、円柱の体積は別に確かめます。',
    quantityReview:{stage:stages[1],stages,guides:[
      '厚さ 1 cm の板を重ねます。1 枚増やすたびに、体積はどれだけ増えますか。',
      '底面は向かい合う二つの三角形です。底面の辺と、底面からもう一つの底面にまっすぐ届く辺を見比べましょう。'],
      unitLesson:['morelayers','箱を重ねて体積の変わり方を見る'],
      transfer:{stage:stages[1],guide:practice}}};
}

function withDiameter(f){
  // All circumferences are hundredths of a cm, so the scoring oracle never rounds.
  const specs=[
    ['rim',15700],['radius',13],['tapes',72],['wheel',23550],
    ['rim',12560],['wheel',5495],['rim',9420],['rim',10990],['wheel',7065],
  ];
  const tasks=specs.map(([view,n],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],component=i===1||i===2;
    const length=component?n:n/100;
    const display=view==='radius'?'円の中心からふちまでの長さは '+n+'\u00a0cm です。直径は何 cm ですか。':
      view==='tapes'?'同じ長さのテープ 4 本を、すき間なく横につなぐと '+n+' cm です。1 本は何 cm ですか。':
      (view==='wheel'?'車輪がすべらずに 1 回転して '+length+' cm 進みました。車輪の直径は何 cm ですか。':
       '円周が '+length+' cm の円です。直径は何 cm ですか。')+'\n円周率は 3.14 とします。';
    const context=view==='radius'?'中心からふちまでの長さと直径':view==='tapes'?'同じ長さのテープ 1 本分':
      view==='wheel'?'1 回転で '+length+' cm 進む車輪':'円周 '+length+' cm の円';
    const predictions=view==='radius'?{H1:String(n)}:view==='tapes'?{H2:String(n*4)}:
      i<4?{H1:String(n/628),H2:String(n*314/10000)}:{};
    const q={...base,quantity:true,edition:26,context,display,prompt:display,diameterTask:{view,length},
      format:'decimal',oracle:view==='radius'?'mul':'quot',args:[n,view==='radius'?2:view==='tapes'?4:314],
      answer:String(view==='radius'?n*2:view==='tapes'?n/4:n/314),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(component)Object.assign(q,{component:true,purpose:view==='radius'?'中心からふちまでの線と、直径を見比べます。':'いくつか分から 1 つ分を求めるところを確かめます。'});
    if(i===3)q.purpose='車輪が 1 回転する場面で確かめます。';
    return q;
  });
  const hypotheses=['直径の半分を答えた場合','1 つ分を求めるときに、何倍かをかけた場合'];
  const title='円周から直径を求める',practice='円のふちを 1 周した長さは、直径の約 3.14 倍です。直径と円周ではどちらが短くなりますか。';
  return {...f,title,claim:title,practice,process:practice,hypotheses,models:hypotheses.join('／'),
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'円周や車輪が 1 回転で進む長さから直径を求めます。式の選び方と小数の計算は、答えだけでは分けられません。',
    quantityReview:{stage:'circle-perimeter/6',stages:['circle-perimeter/3','circle-perimeter/4'],
      topics:[f.topic,'tb-g5-pi'],
      guides:['中心からふちまでが半径です。中心を通ってふちから反対のふちまで進むと、半径いくつ分になりますか。',
        '円周をまっすぐにのばすと、直径の約 3.14 倍です。長い方から短い方へ戻す計算を考えましょう。'],
      transfer:{stage:'circle-perimeter/4',topic:'tb-g5-pi',guide:'車輪の印がもう一度地面に着くまでに、円のふちがちょうど 1 周します。この長さと直径を比べましょう。'}}};
}

function withInverse(f){
  // x groups of y objects (or x cm by y cm), redistributed to n groups.
  // Keep n distinct from BOTH x and y. Otherwise preserving the sum can pass.
  const rows=[
    ['bags',3,10,6,'カードを分け直す'],
    ['bags',10,8,5,'袋を半分にする'],
    ['table',4,12,6,'袋を二つ増やす'],
    ['table',8,12,4,'袋を減らす'],
    ['table',5,14,7,'別の袋数に分け直す'],
    ['area',9,10,6,'たてを短くする'],
    ['table',7,12,6,'日をあけて分け直す'],
    ['bags',6,9,3,'半分の袋に分け直す'],
    ['area',4,18,8,'たてを長くする'],
  ];
  const tasks=rows.map(([view,x,y,n,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],area=view==='area';
    const display=area?'たて '+x+' cm、横 '+y+' cm の長方形です。面積を変えずに、たてを '+n+' cm にすると、横は何 cm ですか。':
      'カードを '+x+' 袋に '+y+' 枚ずつ入れました。同じカードを全部、'+n+' 袋に同じ枚数ずつ分け直します。1 袋に何枚入りますか。';
    const sameFactor=String(y*n/x),sameSum=String(y+x-n);
    const predictions=i===0||i===3?{H1:sameFactor,H2:sameSum}:i===1?{H1:sameFactor}:i===2?{H2:sameSum}:{};
    const q={...base,edition:33,quantity:true,context,display,prompt:display,inverseTask:{view,x,y,n},
      format:'integer',oracle:'quot',args:[x*y,n],answer:String(x*y/n),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[sameFactor]:2,[sameSum]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'今度は、袋を少なくします。':'今度は、袋が 2 袋増えるときです。'});
    if(i===3)q.purpose='表で別の組を確かめます。';
    return q;
  });
  const title='同じ枚数を分け直すときの反比例';
  const hypotheses=['袋の数と同じ倍に、1 袋の枚数も変えた場合','袋が増えた数だけ枚数を引き、減った数だけ足した場合'];
  const practice='袋の数を変えても、カードは全部で何枚ですか。その枚数を新しい袋に等しく分けてみましょう。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'袋の数と 1 袋分をそれぞれ指し、分ける前と後の総数をどう確かめたか聞く。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'全部の枚数や面積が変わらないときの反比例です。表から反比例かどうかを見分ける力や、グラフの読み方は別に確かめます。',
    quantityReview:{stage:f.stage,stages:[f.stage,f.stage],
      guides:['同じカードを、少ない袋に分け直します。1 袋に入る枚数は増えますか、減りますか。帯の 1 区切りを比べましょう。',
        '袋は 2 袋増えました。1 袋の枚数は何枚減りましたか。上下の帯で、左はしの 1 袋にある線を数えましょう。'],
      transfer:{stage:f.stage,guide:'たての長さを半分にしました。横には、もとの 5 cm がいくつ並びますか。面積が同じか、たて × 横で確かめましょう。'}}};
}

function withEquivalentRatios(f){
  // The known part and the number of copies must be distinguishable.
  // Equal terms make adding the difference a correct shortcut.
  const rows=[
    ['cards',3,4,9,false,'赤の枚数から青を求める'],
    ['tape',2,5,6,false,'リボンの図で比べる'],
    ['groups',4,null,20,false,'何組できるか'],
    ['ratio',7,2,8,true,'比の左を求める'],
    ['cards',5,6,15,false,'別の組で青を求める'],
    ['ratio',21,12,4,true,'両方を割って左を求める'],
    ['ratio',8,5,15,true,'日をあけて等しい比を作る'],
    ['cards',4,5,25,true,'青の枚数から赤を求める'],
    ['ratio',15,24,5,false,'両方を割って右を求める'],
  ];
  const tasks=rows.map(([view,a,b,n,left,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],groups=view==='groups';
    const [known,other]=left?[b,a]:[a,groups?1:b];
    const [given,want]=left?['青','赤']:['赤','青'];
    const display=groups?'赤いカード '+a+' 枚で 1 組です。全部で '+n+' 枚あります。何組できますか。':
      view==='tape'?'赤と青のリボンの長さの比は、赤：青 ＝ '+a+'：'+b+' です。赤が '+n+' cm のとき、青は何 cm ですか。':
      view==='cards'?'カードの枚数の比は、赤：青 ＝ '+a+'：'+b+' です。'+given+'が '+n+' 枚のとき、'+want+'は何枚ですか。':
      '等しい比になるように、□ に入る数を求めましょう。';
    const add=String(other+n-known),multiply=String(other*n);
    const predictions=i===0||i===3?{H1:add,H2:multiply}:i===1?{H1:add}:groups?{H2:String(n)}:{};
    const expr=a+'：'+b+' ＝ '+(left?'□：'+n:n+'：□');
    const q={...base,edition:34,quantity:true,context,display,prompt:view==='ratio'?display+' '+expr:display,
      equalRatio:{view,a,b,n,left},format:'integer',oracle:'quot',args:[other*n,known],
      answer:String(other*n/known),predictions,...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[add]:2,[multiply]:3};
    if(i===1||groups)Object.assign(q,{component:true,purpose:groups?'今度は、組の数だけを考えます。':'リボンの図で、同じ比を確かめます。'});
    if(i===3)q.purpose='今度は、左の数を求めます。';
    return q;
  });
  const title='等しい比の □ に入る数';
  const hypotheses=['片方に足した数を、もう片方にも足した場合','変えた後の数を、そのまま倍率に使った場合'];
  const practice='赤が 3 枚、青が 5 枚で 1 組です。赤が 6 枚なら何組できますか。青も同じ組数で考えましょう。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'分かっている側の 1 組分と全部の数を指し、もう片方をどう求めたか聞く。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'片方の数から等しい比を作る問題です。比の値を求めたり、合計を比で分けたりする力は別に確かめます。',
    quantityReview:{stage:f.stage,stages:[f.stage,'ratio/6'],
      guides:['赤を 2 枚から 4 枚にすると、同じ組が二つできます。青も 2 枚増やすと、二つの組に足りますか。図で数えましょう。',
        '赤は全部で 12 枚。1 組に 3 枚ずつなら、何組できますか。青の 2 枚にかけるのは、赤の枚数と組の数のどちらでしょう。'],
      transfer:{stage:'ratio/5',guide:'赤 8 枚、青 12 枚を 4 組に等しく分けます。1 組に赤と青がそれぞれ何枚あるか、線の間を見ましょう。'}}};
}

// A separately selected graph reading task for the existing r6-proportion
// concept. It must not change the grade survey or share evidence with P.
export function proportionalGraph(){
  const code='G6PLOT',target='r6-proportion',topic='s6-proportion',stage='proportional-change/4';
  const rows=[
    ['water',2,5,1,3,'水の量を読む'],
    ['axis',5,3,1,3,'縦の数字が全部あるグラフ'],
    ['scale',0,4,0,4,'水の量の目盛りだけを読む'],
    ['water',4,3,1,6,'目盛りを変えて水の量を読む'],
    ['water',3,4,1,2,'別のグラフで水の量を読む'],
    ['time',3,2,2,5,'時間を読む'],
    ['water',3,5,1,4,'日をあけて水の量を読む'],
    ['water',4,5,1,5,'水の量をもう一度読む'],
    ['time',5,4,2,3,'時間をもう一度読む'],
  ];
  const roles=['anchor','probe','probe','replicate','independent','transfer','delayed','independent','transfer'];
  const tasks=rows.map(([view,col,row,dx,dy,context],i)=>{
    const time=view==='time',component=i===1||i===2;
    const display=view==='scale'?'水の量を表す目盛りです。点 A は何 L ですか。':
      '空の水そうに、一定の速さで水を入れます。点 A のとき、'+(time?'水を入れ始めてから何分ですか。':'水は何 L 入っていますか。');
    const predictions=i===0||i===3?{H1:String(col*dx),H2:String(row)}:
      i===1?{H1:String(col*dx)}:i===2?{H2:String(row)}:{};
    const q={id:code+(i>=7?'-retry-'+(i-6):'-'+(i+1)),target,role:roles[i],context,
      scope:'focus',load:component?'reduced':'core',edition:35,quantity:true,
      display,prompt:display,plotTask:{view,col,row,dx,dy},format:'integer',oracle:'mul',
      args:time?[col,dx]:[row,dy],answer:String(time?col*dx:row*dy),predictions};
    if(!i)q.contrast={[predictions.H1]:2,[predictions.H2]:3};
    if(component)Object.assign(q,{component:true,purpose:i===1?'今度は、目盛りを変えて確かめます。':'水の量の目盛りだけを見ます。'});
    if(i===3)q.purpose='別のグラフで確かめます。';
    return q;
  });
  const title='比例のグラフで水の量と時間を読む';
  const hypotheses=['水の量の代わりに時間を読んだ場合','1 目盛りを 1 L として数えた場合'];
  const practice='点 A から左にたどると水の量、下にたどると時間が分かります。0 から次の数字までに、何目盛りありますか。';
  return {code,grade:6,target,topic,stage,stagePolicy:'verified',title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'点からどちらの軸にたどったか、1 目盛りの大きさをどう決めたか聞く。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'比例のグラフに示された点を読む問題です。比例の式を作る力や、比例するか見分ける力は別に確かめます。',
    quantityReview:{stage,stages:[stage,'line-graph/6'],topics:[topic,'tb-d4-line-read'],
      guides:['同じ点から左にたどると L、下にたどると分です。水の量を聞かれたら、どちらを読みますか。',
        '0 L から 10 L までは 2 目盛りです。1 目盛りは何 L ですか。まず、目盛りを読む練習から始めましょう。'],
      transfer:{stage,guide:'時間は横の軸です。点 A から下にたどって、横の 1 目盛りが何分かも見ましょう。'}}};
}

function withFrequency(f){
  // Two one-sided checks isolate the boundary words. In the full problems,
  // unequal multiplicities keep the reversed half-open interval distinct.
  const rows=[
    ['cards',12,16,[11,12,13,14,16,16,17],'読書時間を分ける'],
    ['upper',null,25,[21,24,25,25,26],'「未満」だけで数える'],
    ['lower',18,null,[16,18,18,19],'「以上」だけで数える'],
    ['cards',24,28,[23,24,24,25,26,27,28,29],'境目を変えて数える'],
    ['cards',15,20,[13,15,16,18,19,20,20,22],'別の記録を数える'],
    ['dots',8,12,[7,8,8,9,10,10,11,12,13],'点の図から数える'],
    ['cards',30,35,[29,30,30,31,32,32,33,34,35,36],'日をあけて数える'],
    ['cards',20,24,[19,20,20,21,24,26],'別の組の記録を数える'],
    ['dots',10,14,[9,10,11,12,12,13,14,14,15],'別の組の点から数える'],
  ];
  const tasks=rows.map(([view,lo,hi,values,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],lower=view==='lower',upper=view==='upper';
    const range=[lo!==null&&lo+'分以上',hi!==null&&hi+'分未満'].filter(Boolean).join(' ');
    const display='読書時間を調べました。\n'+(view==='dots'?'点1つが1人分です。\n':'カード1枚が1人分です。\n')+
      range+'の人は何人ですか。';
    const interior=values.filter(v=>(upper||v>lo)&&(lower||v<hi)).length;
    const answer=interior+values.filter(v=>v===lo).length;
    const right=String(answer+values.filter(v=>v===hi).length),left=String(interior);
    const predictions=i===0||i===3?{H1:right,H2:left}:upper?{H1:right}:lower?{H2:left}:{};
    const q={...base,edition:36,quantity:true,context,display,prompt:display+' 記録（分）'+values.join('、'),
      frequency:{view,lo,hi,values},format:'integer',oracle:'classFrequency',
      args:[lo??-1,hi??-1,...values],answer:String(answer),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[right]:2,[left]:3};
    if(lower||upper)Object.assign(q,{component:true,purpose:lower?'「以上」だけを見ます。':'「未満」だけを見ます。'});
    if(i===3)q.purpose='別の組の記録で、両方の境目を確かめます。';
    return q;
  });
  const title='「以上」「未満」で人数を数える';
  const hypotheses=['「未満」の境目の人も数えた場合','「以上」の境目の人を外した場合'];
  return {...f,title,claim:title,hypotheses,models:hypotheses.join('／'),
    practice:'8 分以上 12 分未満の棒を見ましょう。8 分の 2 人はこの棒、12 分の人は右となりの棒に入ります。',
    process:'境目の記録をどの棒に入れたか、同じ時間の人を一人ずつ数えたか確かめる。',
    observedScope:'記録を指定の範囲に分けて数える問題です。グラフを作る力や分布を比べる力は別に確かめます。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,stages:[f.stage,'data-investigation/2'],
      guides:['12 分未満に、ちょうど 12 分の人は入りません。12 分の人を右となりの棒に入れると、二重に数えずにすみます。',
        '8 分以上には、ちょうど 8 分の人も入ります。8 分の 2 人と 9 分の 1 人で、真ん中の棒は 3 人です。'],
      transfer:{stage:'data-investigation/2',guide:'点 1 つが 1 人です。8 分以上 12 分未満なら、8 分の 2 つの点と、9 分の点を数えます。12 分の点は次の階級です。'}}};
}

// Optional evidence for an even number of observations. Keep D and its
// existing grade survey/records independent of this extra item family.
export function medianPair(){
  const code='G6EVENMED',target='d6-median',topic='tb-d6-median',stage='data-investigation/5';
  const rows=[
    ['cards',[8,6,22,4,2,12],'6人の読書時間'],
    ['sorted',[3,9,13,31],'小さい順の4人の記録'],
    ['cards',[10,2,6,26],'4人の記録'],
    ['cards',[11,6,18,21,14,8],'別の組の6人の記録'],
    ['cards',[16,7,23,5,10,3],'別のカードで確かめる'],
    ['dots',[4,5,5,6,8,9],'点の図を読む'],
    ['cards',[9,28,4,15,19,3],'日をあけて確かめる'],
    ['cards',[8,30,5,15,3,11],'別のカードでやり直す'],
    ['dots',[10,11,14,15,15,16],'別の点の図を読む'],
  ];
  const roles=['anchor','probe','probe','replicate','independent','transfer','delayed','independent','transfer'];
  const tasks=rows.map(([view,values,context],i)=>{
    const sorted=values.slice().sort((a,b)=>a-b),j=values.length/2;
    const a=sorted[j-1],b=sorted[j],answer=(a+b)/2;
    const raw=(values[j-1]+values[j])/2;
    const mean=values.reduce((sum,n)=>sum+n,0)/values.length;
    if(!Number.isInteger(j)||new Set([a,b,answer,mean,...(view==='cards'?[raw]:[])]).size!==(view==='cards'?5:4))throw Error('ambiguous_median');
    const cue=view==='dots'?'点1つが1人分です。':view==='sorted'?'小さい順に並べました。':'カード1枚が1人分です。';
    const display=values.length+'人の読書時間です。\n'+cue+'\n中央値は何分ですか。';
    const predictions=i===0||i===3?{H1:String(a),H2:String(raw)}:i===1?{H1:String(a)}:i===2?{H2:String(raw)}:{};
    const component=i===1||i===2;
    const q={id:code+(i>=7?'-retry-'+(i-6):'-'+(i+1)),target,role:roles[i],context,
      scope:'focus',load:component?'reduced':'core',edition:38,quantity:true,
      display,prompt:display+' 記録（分）'+values.join('、'),pairTask:{view,values},
      format:'decimal',oracle:'evenMedian',args:values,answer:String(answer),predictions};
    // H1 includes either middle value. Exactly one is not enough.
    if(predictions.H1)q.pairTask.otherMiddle=String(b);
    if(!i)q.contrast={[a]:2,[b]:2,[raw]:3};
    if(component)Object.assign(q,{component:true,purpose:i===1?'順に並んだ札で確かめます。':'今度は 4 人の記録です。'});
    if(i===3)q.purpose='別の組の記録で確かめます。';
    return q;
  });
  const title='偶数個の記録の中央値';
  const hypotheses=['小さい順の中央の 2 枚から片方だけを選んだ場合','並べ替える前の中央の 2 枚を平均した場合'];
  const practice='小さい順にすると、中央は 5 分と 8 分です。この 2 つの平均は（5 ＋ 8）÷ 2 で 6.5 分です。';
  return {code,target,grade:6,topic,stage,stagePolicy:'verified',title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'どの順に並べ、どの 2 人の時間を使ったか聞く。全員の平均と、中央の 2 人の平均を区別する。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'記録が偶数個で、中央の 2 つが異なる場合を確かめます。奇数個の中央値や代表値の選び方は別に確かめます。',
    quantityReview:{stage,guides:[
      '中央には 5 分と 8 分が残ります。2 つのちょうど真ん中は（5 ＋ 8）÷ 2 で 6.5 分です。',
      '上の札のままでは、中央は 12 分と 4 分です。小さい順に並べ直すと 5 分と 8 分です。この 2 つを平均します。'],
      transfer:{stage,guide:'同じ時間の点も 1 人ずつ数えます。左から 3 番目と 4 番目は 5 分と 8 分。その平均が中央値です。'}}};
}

// Line charts. Keep a shorter version available for a reading hold.
function withLineReading(f){
  // cm per grid space, top row, heights in grid spaces, selected column, context
  const rows=[
    [2,8,[2,5,6],1,'火曜日の水の深さ'],
    [3,6,[4,2,5],0,'左の点で目盛りを読む'],
    [2,6,[5,4,3],2,'短い目盛りで水曜日を読む'],
    [5,8,[7,5,3],2,'別の週の水曜日'],
    [4,6,[3,5,6],1,'別の週の火曜日'],
    [2,8,[8,2,7],2,'時刻のグラフを読む'],
    [3,8,[5,2,7],2,'日をあけて確かめる'],
    [4,8,[7,3,6],2,'新しい曜日のグラフ'],
    [4,8,[5,7,3],1,'新しい時刻のグラフ'],
  ];
  const tasks=rows.map(([unit,top,heights,column,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],time=base.role==='transfer';
    const labels=time?['9時','10時','11時']:['月','火','水'];
    const level=heights[column],answer=level*unit,previous=heights[column-1]*unit;
    if(heights.some(h=>h<=0||h>top)||new Set([level,unit,answer,...(column?[previous]:[])]).size!==(column?4:3))throw Error('ambiguous_reading');
    const predictions=i===0||i===3?{H1:String(level),H2:String(previous)}:i===1?{H1:String(level)}:i===2?{H2:String(previous)}:{};
    const display='水そうの水の深さです。\n'+labels[column]+(time?'':'曜日')+'は何 cm ですか。';
    const lineRead={unit,top,heights,column,labels,time,allTicks:i===1||i===2};
    const grid=Array.from({length:top+1},(_,k)=>(top-k)*unit+'｜'+heights.map(h=>h===top-k?'●':'・').join(' ・ '));
    const prompt=['水そうの水の深さ。単位は cm 。',...grid,labels.join('　'),display.split('\n')[1]].join('\n');
    const q={...base,edition:41,quantity:true,context,display,prompt,lineRead,
      format:'integer',oracle:'mul',args:[level,unit],answer:String(answer),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[level]:2,[previous]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'左の点で確かめます。':'目盛りの数字を全部書いた図です。'});
    if(i===3)q.purpose='別の週のグラフで確かめます。';
    return q;
  });
  const title='折れ線の点と目盛りを読む';
  const hypotheses=['たてのますの数をそのまま深さにした場合','一つ前の曜日の点を読んだ場合'];
  return {...f,title,claim:title,hypotheses,models:hypotheses.join('／'),
    practice:'火曜日から上にたどり、点から左へ。0 から 4 までが 2 ますで、1 ますは 2 cm。火曜日は 4 ます分の 8 cm です。',
    process:'指定した曜日と点を順に指し、1 ますは何 cm か聞く。読み間違いと目盛りの大きさの混同を分ける。',
    observedScope:'1 本の折れ線で、指定した曜日や時刻の点の高さを読みます。ふえた量や 2 本の比較は別に確かめます。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,stages:[f.stage,'line-graph/3'],
      guides:['0 から 4 までが 2 ますです。1 ますは 2 cm。火曜日は 4 ます分なので、2 × 4 で 8 cm です。',
        '月曜日の点は 2 cm。火曜日は「火」から上にたどり、点から左に進みます。火曜日の深さは 8 cm です。'],
      transfer:{stage:f.stage,guide:'10 時の上の点から左へ。0 から 4 までが 2 ますなので、1 ますは 2 cm。10 時は 4 ます分で 8 cm です。'}}};
}

// Replace the two zero-information contrasts, retaining unfinished old items.
function withSpread(f){
  const rows=[
    ['dots',[11,13,13,14,17,19],10,'読書時間の範囲'],
    ['ends',[16,21],null,'最小値と最大値から差を求める'],
    ['dots',[13,13,14,14,14,17,17],11,'重なる点がある記録の差'],
    ['dots',[15,18,18,20,22],12,'別の組の範囲'],
    ['dots',[13,15,15,18,20,22],12,'別の点の図で確かめる'],
    ['cards',[18,14,25,16,14,23],null,'カードで確かめる'],
    ['dots',[15,15,16,16,17,18,18],11,'日をあけて範囲を求める'],
    ['dots',[17,18,18,20,20,21,21,23],13,'新しい点の図で確かめる'],
    ['cards',[19,24,12,21,10,23],null,'新しいカードで確かめる'],
  ];
  const tasks=rows.map(([view,values,start,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const high=Math.max(...values),low=Math.min(...values),answer=high-low;
    if(new Set([answer,low,high,values.length]).size!==4||values.includes(answer))throw Error('ambiguous_spread');
    const display=view==='ends'?'読書時間の記録です。\n最大値と最小値の差は何分ですか。':
      '読書時間の記録です。\n'+(view==='cards'?'カード1枚が1人分です。':'点1つが1人分です。')+'\n'+
      (i===2?'最も長い時間と最も短い時間の差は何分ですか。':'範囲は何分ですか。');
    const predictions=i===0||i===3?{H1:String(high),H2:String(values.length)}:
      i===1?{H1:String(high)}:i===2?{H2:String(values.length)}:{};
    const q={...base,edition:40,quantity:true,context,display,
      prompt:display+' '+(view==='ends'?'最小値と最大値':'記録')+'（分）'+values.join('、'),
      spreadTask:{view,values,start},format:'integer',oracle:'dataRange',args:values,answer:String(answer),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[high]:2,[values.length]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'両はしの値だけで確かめます。':'今度は時間の差を確かめます。'});
    if(i===3)q.purpose='別の組の記録で確かめます。';
    return q;
  });
  const title='記録の範囲を求める';
  const hypotheses=['最大値をそのまま範囲とした場合','時間の差の代わりに人数を答えた場合'];
  return {...f,title,claim:title,hypotheses,models:hypotheses.join('／'),
    practice:'範囲は最大値と最小値の差です。点があるのは 5 分から 15 分まで。15 − 5 で 10 分です。',
    process:'両端の点とその値を指してもらう。範囲という言葉、目盛りの読み、人数と時間、ひき算を分けて聞く。',
    observedScope:'読書時間の最大値と最小値の差を確かめます。集団の比べ方や散らばり全体の説明は別に確かめます。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,
      guides:['15 分は最も長い時間です。範囲は最も短い 5 分からの差。15 − 5 で 10 分です。',
        '点は 7 つで、7 人分です。範囲は時間の差です。両はしの点の下を見ると 5 分と 15 分。15 − 5 で 10 分です。'],
      transfer:{stage:f.stage,guide:'カードの中で最も短いのは 5 分、最も長いのは 15 分。範囲は 15 − 5 で 10 分です。'}}};
}

function withMode(f){
  const rows=[
    ['cards',[6,10,6,8,9,6,8],'読んだ冊数の最頻値'],
    ['table',[7,8,8,8,8,9,9,10,10,11,11,11],'冊数と人数の表で読む'],
    ['dots',[10,11,12,13,14,14,15,16],'同じ冊数の人を見つける'],
    ['cards',[14,11,12,11,13,8,15],'別の組の最頻値'],
    ['cards',[14,16,12,15,12,14,12,13],'新しいカードを調べる'],
    ['dots',[5,5,6,7,7,8,9,9,9,10,10],'点の図から最頻値を読む'],
    ['cards',[11,13,16,13,16,17,13,18],'日をあけて最頻値を求める'],
    ['cards',[7,5,5,6,7,5,8,9],'別のカードから最頻値を求める'],
    ['dots',[4,4,4,5,6,6,7,8,8],'別の点の図から最頻値を読む'],
  ];
  const tasks=rows.map(([view,values,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const counts=new Map();
    for(const n of values)counts.set(n,(counts.get(n)||0)+1);
    const [[mode,height],runner]=[...counts].sort((a,b)=>b[1]-a[1]);
    const max=Math.max(...values);
    if(!runner||runner[1]===height||new Set([mode,height,max]).size!==3)throw Error('ambiguous_mode');
    const cue=view==='cards'?'カード1枚が1人分です。':view==='dots'?'点1つが1人分です。':'冊数ごとの人数の表です。';
    const display='1か月に読んだ本の数です。\n'+cue+'\n'+
      (i===2?'同じ冊数の人がいちばん多いのは、\n何冊のところですか。':'最頻値は何冊ですか。');
    const predictions=i===0||i===3?{H1:String(height),H2:String(max)}:
      i===1?{H1:String(height)}:i===2?{H2:String(max)}:{};
    const q={...base,edition:37,quantity:true,context,display,prompt:display+' 記録（冊）'+values.join('、'),
      modeTask:{view,values},format:'integer',oracle:'singleMode',args:values,answer:String(mode),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[height]:2,[max]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'今度は人数を表にまとめました。':'点の図で確かめます。'});
    if(i===3)q.purpose='別の組のカードで確かめます。';
    return q;
  });
  const title='最頻値を冊数で答える';
  const hypotheses=['冊数の代わりに、その冊数の人数を答えた場合','いちばん多く読んだ人の冊数を答えた場合'];
  return {...f,title,claim:title,hypotheses,models:hypotheses.join('／'),
    practice:'点がいちばん多い列を見ます。7 冊のところに 3 人います。最頻値は、この列の下にある 7 冊です。',
    process:'一番多い列の人数と、その列が表す冊数をそれぞれ指してもらう。',
    observedScope:'最頻値が一つの記録です。同じ人数で並ぶ場合や、どの代表値が適切かは別に確かめます。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,
      guides:['7 冊の人は 3 人。点の数は人数です。最頻値を答えるときは、この列の下の 7 冊を読みます。',
        'いちばん右の 9 冊は 2 人。7 冊は 3 人です。最頻値は、同じ冊数の人がいちばん多い 7 冊です。'],
      transfer:{stage:'data-investigation/3',topic:'tb-d6-dotplot',guide:'点 1 つが 1 人です。いちばん高い列の点は 3 つ。その列の下にある 7 冊が最頻値です。'}}};
}

// Read two adjacent points. The first-to-last change and the value at the
// requested end are distinct even when another segment changes direction.
function withLineChange(f){
  const rows=[
    [2,[1,5,8],0,'月曜日から火曜日の変化'],
    [3,[4,1,6],1,'後ろの区間を読む'],
    [3,[6,4,1],0,'浅くなった分を読む'],
    [2,[7,8,3],1,'別の週の変化'],
    [4,[8,5,1],0,'曜日と変化'],
    [3,[4,5,7],1,'時刻と変化'],
    [4,[2,6,7],0,'日をあけて確かめる'],
    [3,[8,3,2],0,'新しい週の変化'],
    [4,[3,2,7],1,'新しい時刻の変化'],
  ];
  const tasks=rows.map(([unit,heights,column,context],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],time=base.role==='transfer';
    const labels=time?['9時','10時','11時']:['月','火','水'];
    const when=j=>labels[j]+(time?'':'曜日');
    const allTicks=i===1||i===2,top=allTicks?6:8;
    const values=heights.map(h=>h*unit),start=values[column],end=values[column+1];
    const whole=Math.abs(values[2]-values[0]),other=Math.abs(values[2-2*column]-values[1]);
    const answer=Math.abs(end-start),rise=end>start;
    if(new Set([...values,whole,other,answer]).size!==6||!answer||heights.some(h=>h<=0||h>top)||
       [whole,end,answer].some(n=>n===unit||n===answer/unit))throw Error('ambiguous_change');
    const predictions=i===0||i===3?{H1:String(whole),H2:String(end)}:i===1?{H1:String(whole)}:i===2?{H2:String(end)}:{};
    const ask=when(column)+'から'+when(column+1)+'までに、何 cm '+(rise?'深く':'浅く')+'なりましたか。';
    const grid=Array.from({length:top+1},(_,k)=>(top-k)*unit+'｜'+heights.map(h=>h===top-k?'●':'・').join(' ・ '));
    const prompt=['水そうの水の深さ。単位は cm 。',...grid,labels.join('　'),ask].join('\n');
    const display='水そうの水の深さです。\n'+ask.replace('、','、\n');
    const lineRead={change:true,unit,top,heights,column,labels,time,allTicks,rise};
    const q={...base,edition:42,quantity:true,context,display,prompt,lineRead,
      format:'integer',oracle:'sub',args:[Math.max(start,end),Math.min(start,end)],answer:String(answer),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[whole]:2,[end]:3};
    if(allTicks)Object.assign(q,{component:true,purpose:'目盛りに数字のある図で確かめます。'});
    if(i===3)q.purpose='別の週のグラフで確かめます。';
    return q;
  });
  const title='折れ線で、変わった分を読む';
  const hypotheses=['グラフの最初と最後の差を求めた場合','たずねた区間の終わりの深さを答えた場合'];
  return {...f,title,claim:title,hypotheses,models:hypotheses.join('／'),
    practice:'月曜日は 4 cm、火曜日は 10 cm。深くなった分は、10 − 4 で 6 cm です。',
    process:'どの二つの点を使ったか指してもらう。両方の深さと、変わった分を分けて聞く。',
    observedScope:'指定した二つの点の高さの差を読みます。深くなったか浅くなったかは、問題文に書いてあります。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,
      guides:['月曜日から火曜日までを見ます。水曜日の点は使いません。4 cm から 10 cm なので、10 − 4 で 6 cm 深くなりました。',
        '火曜日は 10 cm、次の水曜日は 6 cm。6 cm は水曜日の深さです。浅くなった分は、10 − 6 で 4 cm です。'],
      transfer:{stage:f.stage,guide:'10 時は 10 cm、11 時は 6 cm。点の高さの差は、10 − 6 で 4 cm。4 cm 浅くなりました。'}}};
}

// Difference and total use the same chart conventions. Only a difference
// can contrast the sum with the larger count. A sum never votes for H2.
function withBarCompare(f){
  // people per space, class 1 and class 2 in grid spaces, horizontal
  const rows=[[2,3,7,false],[3,5,2,false],[4,2,5,true],[3,8,3,false],
    [2,7,2,false],[3,3,7,true],[4,1,5,true],[4,3,8,true],[2,7,4,false]];
  const tasks=rows.map(([unit,a,b,horizontal],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],sum=base.role==='transfer';
    const top=i===1||i===2?6:8,allTicks=top===6;
    const hi=Math.max(a,b)*unit,lo=Math.min(a,b)*unit,total=hi+lo,gap=hi-lo;
    if(Math.max(a,b)>top||!lo||!gap||(sum&&total<=top*unit)||new Set([hi,lo,total,gap]).size!==4||
       [hi,gap,total].some(n=>[a,b,a+b,Math.abs(a-b),unit].includes(n)))throw Error('ambiguous_bar');
    const ask=sum?'1組と 2組を あわせると、\n何人ですか。':
      i===1||i===2||i===4||i===7?(a>b?'1組は 2組より、':'2組は 1組より、')+'\n何人 多いですか。':
      '1組と 2組の 人数の ちがいは\n何人ですか。';
    const display='図書室に 来た 人数です。\n'+ask;
    const barTask={unit,levels:[a,b],top,allTicks,horizontal,sum};
    const context=(horizontal?'横の棒で':'たての棒で')+(sum?'合計を求める':ask.includes('多い')?'多い分を求める':'ちがいを求める');
    const predictions=i===0||i===3?{H1:String(hi),H2:String(total)}:i===1?{H1:String(hi)}:i===2?{H2:String(total)}:{};
    const prompt=display+'\n1目もりは '+unit+' 人。\n1組 '+'■'.repeat(a)+'\n2組 '+'■'.repeat(b);
    const q={...base,edition:43,quantity:true,context,prompt,display,barTask,
      format:'integer',oracle:sum?'add':'sub',args:[hi,lo],answer:String(sum?total:gap),predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[hi]:2,[total]:3};
    if(allTicks)Object.assign(q,{component:true,purpose:i===1?'多い分をたずねる問題です。':'横にのびる棒で確かめます。'});
    if(i===3)q.purpose='別の日のグラフです。';
    return q;
  });
  const title='棒グラフで、ちがいと合計を求める';
  const hypotheses=['長い棒の人数をそのまま答えた場合','ちがいを聞かれて、二つの人数を合わせた場合'];
  const practice='1組は 10 人、2組は 4 人。ちがいは、長い棒がはみ出した分です。10 − 4 で 6 人です。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'二つの棒の人数を聞いてから、どの部分がちがいか指してもらう。目盛りの読み、言葉の意味、計算を分ける。',
    observedScope:'二つの組の人数を読み、ちがいや合計を求める問題です。棒グラフをかく力は別に確かめます。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,
      guides:['10 人は 1組の人数です。2組の 4 人と同じ高さまでをのぞくと、10 − 4 で 6 人多いです。',
        '1組は 10 人、2組は 4 人。ちがいは、右に出ている分です。10 − 4 で 6 人です。'],
      transfer:{stage:f.stage,guide:'1組は 10 人、2組は 4 人。あわせるときは、両方の棒をぜんぶ使います。10 ＋ 4 で 14 人です。'}}};
}

function withPollComparison(f){
  // A selected / A surveyed, B selected / B surveyed. Keep the response
  // meanings fixed. Neither always choosing the smaller group nor always
  // choosing the larger count can pass an independent pair.
  const rows=[
    [8,10,8,20,'読書','dots'],[5,10,10,20,'工作','table'],[3,15,6,10,'合唱','table'],
    [9,30,9,15,'手芸','table'],[12,30,10,20,'料理','dots'],[6,15,10,25,'読書','table'],
    [14,20,18,30,'工作','table'],[6,10,12,20,'合唱','table'],[15,20,5,10,'手芸','dots']
  ];
  const labels=['A班の割合が高い','同じ割合','B班の割合が高い'];
  const compare=(a,b)=>a>b?'1':a===b?'2':'3';
  const tasks=rows.map(([a,b,c,d,activity,view],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],answer=compare(a*d,c*b);
    const selected=compare(a,c),whole=compare(b,d);
    // In the equal-rate probe, both shortcuts lead to B. Count it only
    // on the selected-count path, between two distinct equal-count checks.
    const predictions=i===0||i===3?{H1:selected,H2:whole}:i===1?{H1:selected}:i===2?{H2:whole}:{};
    if([a,b,c,d].some(x=>!Number.isInteger(x)||x<1||x>30)||a>=b||c>=d||b===d||
      Object.values(predictions).includes(answer)||(i===0||i===3)&&selected===whole)throw Error('ambiguous_poll');
    const pollTask={view,groups:[[a,b],[c,d]]};
    const display=activity+'を 希望した人の割合を\nこの2つの班で 比べます。';
    const context=activity+'の希望を'+(view==='dots'?'点の図':'表')+'で比べる';
    const prompt=display+'\nA班 '+b+' 人中 '+a+' 人、B班 '+d+' 人中 '+c+' 人。\n'+labels.map((s,i)=>(i+1)+'：'+s).join('\n');
    const q={...base,edition:44,context,prompt,display,pollTask,labels,legend:'どれが 言えますか。',
      oracle:'compareParts',args:[a,d,c,b],answer,predictions,
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(!i)q.contrast={[selected]:2,[whole]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:'今度は、表の人数から比べます。'});
    if(i===3)q.purpose='別の調査でも確かめます。';
    return q;
  });
  const title='人数のちがう二つの班で、割合を比べる';
  const hypotheses=['希望した人数だけで比べた場合','班全体の人数が多い方を選んだ場合'];
  const practice='A班は 5 ÷ 10 で 50％、B班は 6 ÷ 20 で 30％。班全体を同じ長さにすると、希望した人の割合は A班の方が高いです。';
  return {...f,title,claim:title,hypotheses,practice,models:hypotheses.join('／'),
    process:'各班で何人を100％としたかを聞く。人数の読み、計算、希望した割合と希望しなかった割合の取り違えを分ける。',
    observedScope:'調べた二つの班で、希望した人の割合を比べる問題です。割合の計算方法や、ほかの班でも言えるかを説明する力は別に確かめます。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,guides:[
      '希望したのは A班が 5 人、B班が 6 人。班全体のうち、A班は 5 ÷ 10 で 50％、B班は 6 ÷ 20 で 30％。人数が少ない A班の方が、割合は高いです。',
      'A班の 10 人も、B班の 20 人も、その班の 100％ です。希望したのは、A班は半分の 50％、B班は半分より少ない 30％ です。']}};
}

function withUndoStory(f){
  // Keep a change, the resulting whole and the starting part distinct.
  // Only the two equation-selection checks show the starting amount.
  const rows=[
    [11,3,'flow','はこに たまを 3こ 入れたら、\nぜんぶで 11こに なりました。\n入れる まえは なんこ？'],
    [8,2,'flow','はじめの □ は なんこ？'],
    [8,5,'pick','いま たまが 8こ。\nこのうち 5こは あとから 入れました。\nはじめは なんこ？'],
    [10,6,'story','はこに たまが 10こ あります。\nそのうち 6こは あとから 入れました。\n入れる まえは なんこ？'],
    [14,5,'undo','たまが 9こ。5こ 入れて 14こ。\nはじめの 9こに もどす しきは？'],
    [13,7,'story','ふくろに あめを 7こ 入れたら、\nぜんぶで 13こに なりました。\n入れる まえは なんこ？'],
    [15,8,'story','かごに みかんが 15こ あります。\nあとから 入れた 8こも 入っています。\nはじめは なんこ？'],
    [11,7,'undo','たまが 4こ。7こ 入れて 11こ。\nはじめの 4こに もどす しきは？'],
    [16,4,'story','はこに つみきを 4こ 入れたら、\nぜんぶで 16こに なりました。\n入れる まえは なんこ？']
  ];
  const tasks=rows.map(([now,added,view,display],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],first=now-added;
    if(first<=0||first===added)throw Error('ambiguous_start');
    const undoTask={now,added,view};
    const context=['たまを入れる前','絵ではじめを読む','入れた分と前の数','今の数から読む','たまを元にもどす式','ふくろのあめ','かごのみかん','入れた方が多いときの式','はこのつみき'][i];
    const q={...base,edition:45,context,undoTask,display,prompt:display,format:'integer',
      oracle:'sub',args:[now,added],answer:String(first),predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(view==='undo'||view==='pick'){
      const pick=view==='pick';
      q.labels=pick?[now+added,first,added].map(n=>n+'こ'):
        [now+' − '+first,now+' ＋ '+added,now+' − '+added];
      if(retry)q.labels.reverse();
      q.legend=pick?'はじめの かずを えらぼう':'しきを ひとつ えらぼう';
      q.choices=['1','2','3'];
      q.prompt+='\n'+q.labels.map((label,k)=>(k+1)+'：'+label).join('\n');
      q.oracle='stated';
      q.answer=String(q.labels.indexOf(pick?first+'こ':now+' − '+added)+1);
      q.args=[Number(q.answer)];
    }else{
      delete q.choices;
      q.quantity=true;
      if(i===1)q.prompt+='\nはじめ □こ、'+added+'こ 入れた、いま '+now+'こ。';
    }
    if(i===0||i===3)q.predictions={H1:String(now+added),H2:String(added)};
    if(!i)q.contrast={[now+added]:2,[added]:3};
    if(i===1||i===2)Object.assign(q,{component:true,
      predictions:i===1?{H1:String(now+added)}:{H2:String(q.labels.indexOf(added+'こ')+1)},
      purpose:i===1?'みじかい 文と 絵で たしかめます。':'今度は かずを えらびます。'});
    if(i===3)q.purpose='べつの お話で たしかめます。';
    return q;
  });
  const title='ふえる まえの かずに もどす';
  const hypotheses=['今の数に、入れた分をもう一度たした場合','入れた分を、はじめの数として答えた場合'];
  const practice='いまの 9こから、あとで 入れた 4こを 出します。9 − 4 ＝ 5。はじめは 5こ。5 ＋ 4 ＝ 9 で たしかめられます。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    observedScope:'ふえる前の数を求める問題です。式を選ぶことと、自分で式を書けることは分けて確かめます。',
    process:'今、入れた分、はじめを指してもらう。ことばの理解、入力、計算、どの数を求めるかを別々に確かめる。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,guides:[
      'いまの 9この 中に、あとで 入れた 4こも 入っています。その 4こを 出すと、9 − 4 ＝ 5。はじめは 5こです。',
      'あとで 入れたのは 4こ。はじめから あったのは、のこった 5こです。5 ＋ 4 ＝ 9 で たしかめましょう。']}};
}

function withBoxStory(f){
  // A role choice never counts as having computed the missing quantity.
  // Rows give the two numbers the learner sees, not the hidden value.
  const rows=[
    [6,14,'map','カードを 6まい わたすと、\n14まい のこりました。'],
    [4,9,'map','□ に 入る 数は いくつですか。'],
    [5,11,'role','カードを わたした お話です。'],
    [9,15,'line','シールが 15まい のこりました。9まい 使った あとの数です。'],
    [13,22,'gainRole','カードを もらった お話です。'],
    [7,16,'story','色紙を 7まい 使うと、\n16まい のこりました。'],
    [8,19,'line','はがきを 8まい くばると、\n19まい のこりました。'],
    [3,13,'role','シールを わたした お話です。'],
    [18,25,'gain','カードが 18まい ありました。\n何まいか もらって、\n25まいに なりました。']
  ];
  const tasks=rows.map(([n,end,view,story],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const gain=view.startsWith('gain'),select=view==='role'||view==='gainRole';
    const equation=gain?n+' ＋ □ ＝ '+end:'□ − '+n+' ＝ '+end;
    const ask=select?'□ は どの数ですか。':gain?'もらったのは 何まいですか。':'はじめは 何まいですか。';
    const context=['わたす前のカード','図で読むはじめの数','カードをわたす式の□','のこりから読むシール','もらった分と□','使う前の色紙','くばる前のはがき','シールをわたす式の□','カードがふえた分'][i];
    const display=[story,...(view==='map'||view==='story'?[]:[equation]),...(i===1?[]:[ask])].join('\n');
    const prompt=view==='map'?display+'\n'+equation:display;
    const boxTask={n,end,view};
    const q={...base,context,edition:46,boxTask,prompt,display,format:'integer',predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(select){
      const start='はじめの 数',after=gain?'もらった あとの 数':'のこった 数',change=gain?'もらった 数':'わたした 数';
      q.labels=gain?[start,change,after]:retry?[start,change,after]:[change,after,start];
      q.choices=['1','2','3'];q.legend='数の いみを 選びましょう';
      q.answer=String(q.labels.indexOf(gain?change:start)+1);
      q.oracle='stated';q.args=[Number(q.answer)];
      q.prompt+='\n'+q.labels.map((s,k)=>(k+1)+'：'+s).join('\n');
      if(i===2)q.predictions={H2:String(q.labels.indexOf(after)+1)};
    }else{
      delete q.choices;
      q.quantity=true;q.oracle=gain?'sub':'add';q.args=[end,n];q.answer=String(gain?end-n:end+n);
      if(i===0||i===3)q.predictions={H1:String(end-n),H2:String(end)};
      if(i===1)q.predictions={H1:String(end-n)};
    }
    if(!i)q.contrast={[end-n]:2,[end]:3};
    if(i===1||i===2)Object.assign(q,{component:true,purpose:i===1?'文を短くして、図と式で確かめます。':'計算せず、□ が何を表すかだけを確かめます。'});
    if(i===3)q.purpose='今度は、のこりの数から始まるお話です。';
    return q;
  });
  const title='お話の式で、□ が表す数を考える';
  const hypotheses=['のこりから、わたした分をもう一度ひいた場合','□ を、のこりの数と考えた場合'];
  const practice='はじめの数は、のこった 8まいと わたした 4まいを 合わせた 12まい。□ に 12 を入れると、12 − 4 ＝ 8 です。';
  return {...f,title,claim:title,hypotheses,practice,models:hypotheses.join('／'),
    observedScope:'□ がどの数かを選ぶことと、わからない数を求めることを確かめます。自分で式をかく力は別に見ます。',
    process:'はじめ、わたした分、のこりを指してもらう。引き算の記号につられたか、等号の右を写したか、計算で迷ったかを一つの答えから決めない。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    quantityReview:{stage:f.stage,guides:[
      '8まいは、もう 4まい わたした あとの数です。4まいを もどすと、8 ＋ 4 ＝ 12。はじめは 12まいです。',
      '＝ の右の 8 は、のこりの数です。□ は わたす前の数。12 を入れると、12 − 4 ＝ 8 になります。']}};
}

function withTrio(f){
  // Each arrival is nonzero. Dropping either end must change the total.
  const rows=[
    [4,2,3,'cards','カードが 4まい あります。\n2まい もらって、\nまた 3まい もらいました。\nいま なんまい？'],
    [2,1,4,'cards','ぜんぶで なんまい？'],
    [1,3,6,'pick','シールが 1まい。\n3まい もらって、\nまた 6まい もらいました。\nいま なんまい？'],
    [5,2,1,'sum','5 ＋ 2 ＋ 1 は いくつ？'],
    [2,3,1,'next','カードが 2まい。\n3まい もらって 5まい。\nまた 1まい もらいます。\nさいごの かずを だす しきは？'],
    [5,1,1,'story','おりがみが 5まい あります。\n1まい もらって、\nまた 1まい もらいました。\nいま なんまい？'],
    [1,3,4,'story','はこに カードが 1まい。\n3まい いれて、\nまた 4まい いれました。\nはこの なかは なんまい？'],
    [4,2,2,'next','カードが 4まい。\n2まい もらって 6まい。\nまた 2まい もらいます。\nさいごの かずを だす しきは？'],
    [2,5,3,'story','シールが 2まい あります。\n5まい もらって、\nまた 3まい もらいました。\nいま なんまい？']
  ];
  const tasks=rows.map(([start,first,last,view,display],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],mid=start+first,gain=first+last,total=mid+last;
    if(Math.min(start,first,last)<1||mid===gain||total>10)throw Error('ambiguous_trio');
    const context=['カードを2回もらう','絵の3組','シールの枚数を選ぶ','三つの数の式','途中の5枚から1枚','おりがみ','箱に2回入れる','途中の6枚から2枚','シールをもらう'][i];
    const q={...base,edition:47,context,trioTask:{start,first,last,view},display,prompt:display,
      format:'integer',oracle:'sumThree',args:[start,first,last],answer:String(total),predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(view==='next'||view==='pick'){
      const pick=view==='pick';
      q.labels=pick?[gain,total,mid].map(n=>n+'まい'):
        [start+' ＋ '+first,first+' ＋ '+last,mid+' ＋ '+last];
      if(retry)q.labels=[mid+' ＋ '+last,first+' ＋ '+last,mid+' ＋ '+start];
      q.legend=pick?'かずを えらぼう':'しきを ひとつ えらぼう';
      q.choices=['1','2','3'];
      q.prompt+='\n'+q.labels.map((v,k)=>(k+1)+'：'+v).join('\n');
      q.oracle='stated';q.answer=pick?'2':retry?'1':'3';q.args=[Number(q.answer)];
    }else{
      delete q.choices;
      q.quantity=view!=='sum';
      if(i===1)q.prompt+='\nはじめ 2まい、1まい もらう、4まい もらう。';
    }
    if(i===0||i===3)q.predictions={H1:String(mid),H2:String(gain)};
    if(!i)q.contrast={[mid]:2,[gain]:3};
    if(i===1||i===2)Object.assign(q,{component:true,
      predictions:i===1?{H1:String(mid)}:{H2:'1'},
      purpose:i===1?'えで たしかめます。':'こんどは かずを えらびます。'});
    if(i===3)q.purpose='しきで たしかめます。';
    return q;
  });
  const title='3つの かずを たす';
  const hypotheses=['1回目のあとで数えるのを止めた場合','もらった分だけを数えた場合'];
  const practice='2 ＋ 2 ＝ 4\nつぎは 4まいから。\n4 ＋ 3 ＝ 7\nぜんぶで 7まいです。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    observedScope:'3つの数のたし算です。途中に続く式を選ぶことと、最後の数を求めることを分けて確かめます。',
    process:'はじめの分と、2回もらった分を指してもらう。どこまで数えたか、式、計算、読みと入力を別々に確かめる。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),quantityReview:{stage:f.stage,guides:[
      '4まいは とちゅうの かず。\nもう 3まい もらいます。\n4 ＋ 3 ＝ 7\nさいごは 7まいです。',
      'もらった 2まいと 3まいで\n5まい。はじめの 2まいも\nいっしょに かぞえます。\n2 ＋ 5 ＝ 7\nぜんぶで 7まいです。']}};
}

function withSwap(f){
  // When the first slot is blank it receives the old right group, and vice versa.
  const rows=[
    [3,6,'picture',false,'玉の まとまりを 入れかえます。\n下の しきの □ は いくつ？'],
    [3,5,'picture',true,'下の □ は いくつ？'],
    [6,2,'pick',false,'6 ＋ 2 の 数を 入れかえます。\n2 ＋ □\n□ に 入る 数は？'],
    [7,4,'equal',true,'7 ＋ 4 ＝ □ ＋ 7\n□ は いくつ？'],
    [4,9,'choose',false,'4 ＋ 9 の 二つの 数を\nそのまま 入れかえた しきは？'],
    [8,3,'story',false,'赤 8こ、白 3こを 合わせます。\n白から 先に たすと、\n3 ＋ □\n□ は いくつ？'],
    [6,7,'equal',true,'6 ＋ 7 ＝ □ ＋ 6\n□ は いくつ？'],
    [3,7,'choose',false,'3 ＋ 7 の 二つの 数を\nそのまま 入れかえた しきは？'],
    [5,4,'story',true,'まる 5こ、しかく 4こを 合わせます。\nしかくから 先に たすと、\n□ ＋ 5\n□ は いくつ？']
  ];
  const tasks=rows.map(([a,b,view,left,display],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i],missing=left?b:a,shown=left?a:b;
    if(a<=0||b<=0||a===b)throw Error('ambiguous_swap');
    const context=['玉のまとまり','先に入る数の図','あとの数を選ぶ','等しい式の左の数','同じ合計と同じ組','白から先にたす','後日の等式','同じ組で式を選ぶ','しかくを先にたす'][i];
    const q={...base,edition:48,context,swapTask:{a,b,view,left},display,prompt:display,format:'integer',
      oracle:'stated',args:[missing],answer:String(missing),predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    delete q.choices;delete q.labels;delete q.legend;
    if(view==='choose'||view==='pick'){
      const pick=view==='pick';
      q.labels=pick?[String(shown),String(missing),String(a+b)]:
        [b+' − '+a,(b+1)+' ＋ '+(a-1),b+' ＋ '+a];
      if(retry)q.labels.reverse();
      q.legend=pick?'数を えらぼう':'しきを ひとつ えらぼう';
      q.choices=['1','2','3'];
      q.prompt+='\n'+q.labels.map((v,k)=>(k+1)+'：'+v).join('\n');
      q.answer=pick?'2':retry?'1':'3';q.args=[Number(q.answer)];
    }else if(view==='picture'){
      q.prompt+='\n'+a+' ＋ '+b+' を 入れかえると '+(left?'□ ＋ '+a:b+' ＋ □')+'。';
    }
    if(!q.choices)q.quantity=true;
    if(i===0||i===3)q.predictions={H1:String(a+b),H2:String(shown)};
    if(!i)q.contrast={[a+b]:2,[shown]:3};
    if(i===1||i===2)Object.assign(q,{component:true,
      predictions:i===1?{H1:String(a+b)}:{H2:'1'},
      purpose:i===1?'□ の 場所を かえて たしかめます。':'こんどは 数を えらびます。'});
    if(i===3)q.purpose='＝ の 左と 右を くらべます。';
    return q;
  });
  const title='たす 順番を 入れかえる',stage='g2-inverse-parts/1';
  const hypotheses=['たす数の場所に合計を入れた場合','すでにある数をもう一度入れた場合'];
  const practice='4こ と 2こを 入れかえると、\n2こ と 4こです。\n4 ＋ 2 ＝ 2 ＋ 4\nどちらも ぜんぶで 6こです。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    observedScope:'同じ二つの数を入れかえる問題です。式を選ぶことと、入れかえた数を自分で書くことを分けて確かめます。',
    process:'左右を入れかえた各まとまりと合計を指してもらう。□や等号の読み、数字の写し違い、計算も別に確かめる。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),quantityReview:{stage,guides:[
      '6こは ぜんぶの 数です。\n2 ＋ □ の □ は、\nうごかした 4この ほうです。\n2 ＋ 4 ＝ 6',
      '2こは もう 左に あります。\n右に うつるのは 4こです。\n4 ＋ 2 ＝ 2 ＋ 4']}};
}

function withLengthGap(f){
  // A tape occupies [start,end). Keep every space on the same unit grid.
  const rows=[
    [0,7,4,8,'tapes','テープの ながさは\nなんこぶん ちがう？\nひとますが 1こぶんです。'],
    [4,6,0,6,'tapes','ながさは なんこぶん ちがう？'],
    [3,8,0,5,'tapes','ながさの ちがいは なんこぶん？',[3,0,5]],
    [3,6,0,8,'tapes','うえと したの テープは\nなんこぶん ながさが ちがう？'],
    [0,5,3,7,'tapes','ながさの ちがいは なんこぶん？',[5,2,1]],
    [2,5,0,7,'upright','たての テープの ながさは\nなんこぶん ちがう？'],
    [0,2,1,3,'tapes','テープの ながさは なんこぶん ちがう？'],
    [0,8,4,9,'tapes','ながさの ちがいは なんこぶん？',[3,8,1]],
    [0,7,4,6,'upright','たての テープの ながさは\nなんこぶん ちがう？']
  ];
  const tasks=rows.map(([x,u,y,v,view,question,options],i)=>{
    // The convention for equal lengths must not identify the two zero answers.
    const display=question+'\nおなじ なら 0 です。';
    const retry=i>=7,base=f.items[retry?i-3:i],a=u-x,b=v-y;
    const gap=Math.abs(a-b),longer=Math.max(a,b),edge=Math.abs(u-v);
    if(Math.min(a,b)<1||new Set([gap,longer,edge]).size!==3)throw Error('ambiguous_length_gap');
    const cells=(l,r)=>Array.from({length:Math.max(u,v)},(_,j)=>j>=l&&j<r?'■':'□').join(' ');
    const labels=view==='upright'?['ひだり（したから）','みぎ（したから）']:['うえ','した'];
    const context=['ずれたテープ','右はしが同じ','場所だけちがう','下が長い','横の差を選ぶ','たてに並べて書く','後日、長さが同じ','もう一組から選ぶ','たての別の組'][i];
    const q={...base,edition:49,context,lengthGap:{x,u,y,v,view},display,
      prompt:display+'\n'+labels[0]+'：'+cells(x,u)+'\n'+labels[1]+'：'+cells(y,v),
      oracle:'segmentCompare',args:[x,u,y,v,1],answer:String(gap),format:'integer',predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    delete q.choices;
    if(options){
      q.choices=options.map(String);
      q.legend='なんこぶんか えらぼう';
    }else q.quantity=true;
    if(i===0||i===3)q.predictions={H1:String(longer),H2:String(edge)};
    if(i===0)q.contrast={[longer]:2,[edge]:3};
    if(i===1||i===2)Object.assign(q,{component:true,
      predictions:i===1?{H1:String(longer)}:{H2:String(edge)},
      purpose:i===1?'みぎの はしが そろった ときです。':'こんどは すうじを えらびます。'});
    if(i===3)q.purpose='べつの 2ほんでも みてみよう。';
    return q;
  });
  const title='ながさの ちがい',stage='length/3';
  const hypotheses=['長いほうをぜんぶ数えた場合','右はしのずれをそのまま数えた場合'];
  const practice='ひだりの はしを そろえよう。\nおなじ ところを かくすと、\nでているのは 6こぶん。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    observedScope:'同じ大きさのますで、二つの長さのちがいを調べます。数を選ぶ問題と、向きを変えて自分で書く問題があります。',
    process:'端をそろえる前とあとで、どこからどこまでを数えたかを指してもらう。ますの数え方、ずれ、0の意味、引き算も別に確かめる。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),quantityReview:{stage,guides:[
      'ながい ほうは 8こぶん。\nふたつとも ある 2こぶんを かくすと、\nでているのは 6こぶん。',
      'したの テープを ひだりに うごかそう。\nながさは かわりません。\nはしを そろえると、6こぶん でています。']}};
}

function withScaleSpan(f){
  // From the number at the first mark, advance by step for each gap.
  // a and b are positions in gaps, never the measured values themselves.
  const rows=[
    [0,3,7,2,6,'ends','テープ'],
    [0,2,6,3,5,'labels','テープ'],
    [0,4,5,1,3,'labels','テープ',[2,8,12]],
    [10,5,6,2,5,'ends','リボン'],
    [5,3,6,1,4,'ends','テープ',[17,3,9]],
    [0,5,7,1,5,'up','紙テープ'],
    [6,4,7,2,6,'ends','リボン'],
    [0,2,7,2,5,'ends','リボン',[6,10,3]],
    [10,6,6,1,4,'up','紙テープ']
  ];
  const tasks=rows.map(([lo,step,n,a,b,view,name,options],i)=>{
    const high=lo+n*step,end=lo+b*step,gaps=b-a,answer=gaps*step;
    if(!(step>1&&0<a&&a<b&&b<n)||new Set([answer,end,gaps]).size!==3)throw Error('ambiguous_scale_span');
    const retry=i>=7,base=f.items[retry?i-3:i];
    const display=(view==='labels'?'':'目もりの 間は 同じです。\n')+
      name+'は Aから Bまで。\n長さは 何cm？';
    const bounds=(view==='up'?'下':'左')+'はし '+lo+' cm、'+(view==='up'?'上':'右')+'はし '+high+' cm';
    const marks=Array.from({length:n+1},(_,j)=>j===a?'A':j===b?'B':'│').join(' ');
    const context=['目もりの間とテープ','数字をつけた目もり','長さを選ぶ','途中の数から始まる図','横向きの目もり','たての紙テープ','後日のリボン','別の横向きの図','別のたての図'][i];
    const q={...base,edition:50,context,scaleSpan:{lo,step,n,a,b,view},display,
      prompt:display+'\n'+bounds+'\n'+marks+(view==='labels'?'\nAは '+(lo+a*step)+' cm、Bは '+end+' cm。':''),
      oracle:'mul',args:[gaps,step],answer:String(answer),predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(options){
      q.choices=options.map(String);q.legend='長さを 選ぼう（cm）';
    }else q.quantity=true;
    if(i===0||i===3)q.predictions={H1:String(end),H2:String(gaps)};
    if(!i)q.contrast={[end]:2,[gaps]:3};
    if(i===1||i===2)Object.assign(q,{component:true,
      predictions:i===1?{H1:String(end)}:{H2:String(gaps)},
      purpose:i===1?'数字の ある 図で 確かめます。':'今度は 数を 選びます。'});
    if(i===3)q.purpose='はしの 数を 変えて 確かめます。';
    return q;
  });
  const title='目もりの 間と テープの 長さ';
  const hypotheses=['Bの位置の数をそのまま答えた場合','AからBまでの間の数をそのまま答えた場合'];
  const practice='0から 25までに 間が 5つ。ひと目もりは 25 ÷ 5 ＝ 5cm。\nAから Bまでは 2つ分で、5 × 2 ＝ 10cm。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    observedScope:'目もりの間が何cmかを使って、途中から始まるテープの長さを求めます。横の図で選び、たての図で数字を書きます。',
    process:'両端の数、線と間のどちらを数えたか、AとBの位置を指してもらう。目盛りの読み、引き算、掛け算、単位や入力の負担も確認する。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),quantityReview:{
      topic:'tb-me3-length-measure',stage:'measure-length/3',stages:['measure-length/5','measure-length/3'],
      guides:['Bは 15cmの ところ。Aは 5cmの ところです。\nテープは Aから 始まるので、15 − 5 ＝ 10cm。',
        '線は 6本。線と線の 間は 5つ。ひと目もりは 25 ÷ 5 ＝ 5cm。\nテープは 2つ分で、5 × 2 ＝ 10cm。']}};
}

function withWaterChange(f){
  // Litres, remaining decilitres, signed change in decilitres and optional responses.
  // Probe 2 removes the change. Probe 3 removes the need to convert.
  const rows=[
    [2,4,3], [3,2,0], [0,7,4,[3,11,7]], [3,5,-2],
    [1,8,6,[15,12,24]], [3,4,-6], [4,3,-5],
    [2,6,5,[31,13,21]], [2,5,-6]
  ];
  const tasks=rows.map(([l,d,change,options],i)=>{
    const retry=i>=7,base=f.items[retry?i-3:i];
    const amount=l*10+d,answer=amount+change;
    const flat=l+d+change,reverse=amount-change;
    if(l&&change&&new Set([flat,reverse,answer]).size!==3)throw Error('ambiguous_water_change');
    const initial=(l?l+'L ':'')+d+'dL',size=Math.abs(change);
    const context=['水を入れる','同じ水をdLで','水を合わせる','水を使う','水を足す','花に水をやる','水をくみ出す','水をつぎ足す','水を分ける'][i];
    const act=['入れます','','合わせます','使います','足します','花に あげます','くみ出します','つぎ足します','人に あげます'][i];
    const display=!change?'水は ぜんぶで 何dL？':
      size+'dL '+act+'。\n'+(change>0?'ぜんぶで':'のこりは')+' 何dL？';
    const q={...base,edition:51,context,waterChange:{l,d,change},display,
      prompt:'はじめに '+initial+'の 水が あります。\n'+display,
      oracle:'units',args:[l,10,d+change],answer:String(answer),predictions:{},
      ...(retry?{id:f.code+'-retry-'+(i-6)}:{legacy:base})};
    if(options){
      q.choices=options.map(String);q.legend='水の かさを えらぼう（dL）';
    }else q.quantity=true;
    if(i===0||i===3)q.predictions={H1:String(flat),H2:String(reverse)};
    if(!i)q.contrast={[flat]:2,[reverse]:3};
    if(i===1||i===2)Object.assign(q,{component:true,
      predictions:i===1?{H1:String(flat)}:{H2:String(reverse)},
      purpose:i===1?'水の かさだけを 見ます。':'どちらも dLです。'});
    if(i===3)q.purpose='今度は 水を 使います。';
    return q;
  });
  const title='かさの たし算と ひき算';
  const hypotheses=['LとdLを同じ大きさで数えた場合','入れるときに引き、使うときに足した場合'];
  const practice='1Lは 10dL。1L 6dLは 16dLです。\n2dL 入れると 水が ふえます。16 ＋ 2 ＝ 18dL。';
  return {...f,title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    observedScope:'L と dL で表した水を、増やしたり減らしたりした後のかさを dL で答えます。',
    process:'初めの水をdLで言い直し、次に水が増えるか減るか説明してもらう。容器の読み、大小文字、足し引きの計算も別に確かめる。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),quantityReview:{
      stage:'water/5',stages:['water/3','water/4'],topics:['s2-capacity-dl',f.topic],
      guides:['1Lを 10dLに かえます。\n10 ＋ 6 ＝ 16dL。\n2dL 入れると 18dLです。',
        '1L 6dLは 16dL。3dL 使うと 水が へります。\nのこりは 16 − 3 ＝ 13dL。']}};
}

export function withQuantities(f){
  if(f.code==='CAPCAL')return withWaterChange(f);
  if(f.code==='G3B3TICKS')return withScaleSpan(f);
  if(f.code==='LENDIFF')return withLengthGap(f);
  if(f.code==='ADDTRIO')return withTrio(f);
  if(f.code==='ADDSWAP')return withSwap(f);
  if(f.code==='G3B2BOX')return withBoxStory(f);
  if(f.code==='ADDUNDO')return withUndoStory(f);
  if(f.code==='G5B3CONCLUDE')return withPollComparison(f);
  if(f.code==='G3BAR')return withBarCompare(f);
  if(f.code==='G4LINE')return withLineChange(f);
  if(f.code==='G4B2READ')return withLineReading(f);
  if(f.code==='G6SPREAD')return withSpread(f);
  if(f.code==='G6MODE')return withMode(f);
  if(f.code==='G6HIST')return withFrequency(f);
  if(f.code==='G6REQ')return withEquivalentRatios(f);
  if(f.code==='G6INV')return withInverse(f);
  if(f.code==='G5RATIO')return withPercentBase(f);
  if(f.code==='G5B4PERAREA')return withDensity(f);
  if(f.code==='G5B4SPEED')return withTripTime(f);
  if(f.code==='G5SPEED')return withSpeedComparison(f);
  if(f.code==='G5B3NET')return withPrismNet(f);
  if(f.code==='G6PRISM')return withPrismVolume(f);
  if(f.code==='G5B3DIAM')return withDiameter(f);
  if(f.code==='G5CUBUNIT')return withCubicUnits(f);
  if(f.code==='G5BOX')return withBoxVolume(f);
  if(f.code==='G4B3ANGLE')return withSplitAngles(f);
  if(f.code==='G5FEQ')return withFractionBenchmark(f);
  if(f.code==='G5B3FRACDEC')return withFractionDecimal(f);
  if(f.code==='G5COMMON')return withCommonDenominator(f);
  if(f.code==='G5REDUCE')return withReduction(f);
  if(f.code==='G4B3MIX')return withMixedNumber(f);
  if(f.code==='G6FMUL')return withFractionProduct(f);
  if(f.code==='G6FDIV')return withFractionDivisor(f);
  if(f.code==='G5DIVCALC')return withDecimalQuotient(f);
  if(f.code==='G5B2MUL')return withDecimalProduct(f);
  if(f.code==='G3B3BIGCALC')return withZeroExchange(f);
  if(f.code==='G3MCOL')return withColumnProduct(f);
  if(f.code==='G4B2DIV')return withDivisionWork(f);
  if(meanPlans[f.code])return withMean(f,meanPlans[f.code]);
  if(f.code==='G4B2AREA')return withSquareUnits(f);
  if(f.code==='G3B2ELAP')return withElapsed(f);
  if(f.code==='G5B4AREA')return withTriangleArea(f);
  if(ratioPlans[f.code])return withRatioTasks(f,ratioPlans[f.code]);
  if(factors[f.code])return withFactors(f,factors[f.code]);
  const plan=quantities[f.code];
  if(!plan)return f;
  const [a,b]=plan.order;
  const items=f.items.map((q,i)=>{
    const task={...q,...plan.build(q,i),legacy:q,edition:4,quantity:true};
    if(i===0)task.contrast={[q.predictions.H1]:a,[q.predictions.H2]:b};
    if(q.role==='probe'){
      [task.context,task.purpose]=plan.probes[i-1];
      task.component=true;
    }
    if(q.role==='replicate')task.purpose=plan.repeat;
    return task;
  });
  return {...f,items,title:plan.title,practice:plan.practice,hypotheses:plan.cues,
    quantityReview:plan.review,observedScope:plan.scope};
}

export function bandDescription({total,cuts,colors}){
  const marks=[0,...cuts,100];
  return '帯グラフ。'+(total===null?'全体で100％。':'全体で'+total+'人。')+
    [...colors].map((c,i)=>c+'は'+marks[i]+'%から'+marks[i+1]+'%まで').join('、')+'。';
}

// Read an interior interval, then convert its share to a headcount.
// Keep the separate grade item G5CHART and its observations unchanged.
export function bandCount(){
  const code='G5BANDCOUNT',target='d5-pie-band-read',topic='tb-d5-pie-band-read',stage='part-graphs/3';
  const rows=[
    [60,[20,55],'赤青黄','青','帯の途中の人数'],
    [null,[25,65],'青赤黄','赤','帯の幅だけを読む'],
    [50,[40],'青黄','青','割合から人数へ'],
    [80,[30,75],'黄赤青','赤','別の調査の人数'],
    [40,[20,45],'青黄赤','黄','3 色から選ぶ'],
    [60,[20,40,65],'黄赤緑青','緑','4 色から選ぶ'],
    [90,[50,80],'赤黄青','黄','日をあけて確かめる'],
    [120,[40,75],'黄青赤','青','別の 3 色の帯'],
    [40,[20,55,75],'緑赤青黄','赤','別の 4 色の帯'],
  ];
  const roles=['anchor','probe','probe','replicate','independent','transfer','delayed','independent','transfer'];
  const tasks=rows.map(([total,cuts,colors,chosen,context],i)=>{
    const marks=[0,...cuts,100],j=colors.indexOf(chosen),lo=marks[j],hi=marks[j+1],width=hi-lo;
    const answer=total===null?width:total*width/100;
    const end=total===null?hi:total*hi/100;
    if(marks.length!==colors.length+1||j<0||marks.some((m,k)=>k&&(m<=marks[k-1]||(total!==null&&total*m%100))))throw Error('invalid_band');
    const predictions=i===0||i===3?{H1:String(end),H2:String(width)}:i===1?{H1:String(end)}:i===2?{H2:String(width)}:{};
    if(Object.values(predictions).includes(String(answer)))throw Error('ambiguous_band');
    const bandTask={total,cuts,colors,chosen};
    const display='1人1色ずつ選びました。\n'+chosen+(total===null?'の割合は何％ですか。':'を選んだ人は何人ですか。');
    const component=i===1||i===2;
    const q={id:code+(i>=7?'-retry-'+(i-6):'-'+(i+1)),target,role:roles[i],context,
      scope:'focus',load:component?'reduced':'core',edition:39,quantity:true,display,bandTask,
      prompt:display+' '+bandDescription(bandTask),format:'integer',oracle:total===null?'bandWidth':'bandCount',
      args:total===null?[lo,hi]:[lo,hi,total],answer:String(answer),predictions};
    if(!i)q.contrast={[end]:2,[width]:3};
    if(component)Object.assign(q,{component:true,purpose:total===null?'今度は割合だけを読みます。':'今度は左はしから始まる部分です。'});
    if(i===3)q.purpose='別の帯で人数を確かめます。';
    return q;
  });
  const title='帯グラフから人数を求める';
  const hypotheses=['右はしの目盛りをその部分の割合にした場合','割合の数字をそのまま人数にした場合'];
  const practice='青は 25％ から 55％ まで。幅は 30％ です。全体の 80 人に 0.3 をかけると、青は 24 人です。';
  return {code,target,grade:5,topic,stage,stagePolicy:'verified',title,claim:title,practice,hypotheses,models:hypotheses.join('／'),
    process:'どこからどこまでがその色か、100％ は何人か、順に聞く。目盛りの読み違いや計算ミスも考える。',
    items:tasks.slice(0,7),retryPair:tasks.slice(7),
    observedScope:'帯の途中の幅と全体の人数を使う問題です。円グラフや、2 組を比べる問題は別に確かめます。',
    quantityReview:{stage,stages:[stage,'percentage-ratio/5'],topics:[topic,'s5-part'],
      guides:['55％ には左の赤も入っています。青だけなら 55 − 25 で 30％。80 人の 30％ は 80 × 0.3 で 24 人です。',
        '青の 30％ は、全体の 80 人の 0.3 倍ということです。80 × 0.3 で 24 人です。次の練習では長さで同じ考え方を使います。'],
      transfer:{stage,topic,guide:'緑の両はしは 40％ と 70％。緑の幅は 30％ です。この帯の全体は 40 人なので、40 × 0.3 で 12 人です。'}}};
}
