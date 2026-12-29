import {withRefutations,withQuantities} from './refutation-items.mjs';
// Publish explicit revised editions without changing the meaning of an open legacy draft.
// Numbered choices are storage keys only. Labels and illustrations carry the task.
function item(q,context,prompt,labels,key,extra={}){
  const choices=labels.map((_,i)=>String(i+1));
  if(!labels[key-1]||new Set(labels).size!==labels.length)throw Error(q.id+' invalid options');
  return {...q,legacy:q,edition:2,context,prompt,labels,choices,legend:'答えを一つ選ぶ',
    oracle:'stated',args:[key],answer:String(key),predictions:{},...extra};
}
const map=(labels,guess)=>Object.fromEntries(guess.flatMap((g,k)=>labels.includes(g)?[['H'+(k+1),String(labels.indexOf(g)+1)]]:[]));

// Each square carries an outward normal and two directions when folded.
// The opposite square has the negative normal of the reference square.
export function opposite(rows,face){
  const cells=new Map();
  rows.forEach((row,y)=>[...row].forEach((f,x)=>{if(f!=='.')cells.set(x+','+y,f);}));
  const start=[...cells].find(([,f])=>f===face);
  if(!start||cells.size!==6||new Set(cells.values()).size!==6)throw Error('invalid_net');
  const pending=[[...start[0].split(',').map(Number),1,2,3]],normals=new Map();
  for(const [x,y,n,e,s] of pending){
    const f=cells.get(x+','+y);
    if(!f)continue;
    if(normals.has(f)){
      if(normals.get(f)!==n)throw Error('inconsistent_net');
      continue;
    }
    normals.set(f,n);
    pending.push([x+1,y,e,-n,s],[x-1,y,-e,n,s],[x,y+1,s,e,-n],[x,y-1,-s,e,n]);
  }
  if(new Set(normals.values()).size!==6)throw Error('overlapping_net');
  return [...normals].find(([,n])=>n===-1)[0];
}
const nets=[
  [['.E','ABCD','.F'],'A','BCD','B','D','横の列の端'],
  [['.C','DAFB','.E'],'C','AFE','A',null,'列の外の二面'],
  [['B','CDEA','...F'],'C','FEB','B','F','両端に別の面'],
  [['.F','ABE','.D','.C'],'F','CDB','B','C','たての列の端'],
  [['.B','AC','.E','.DF'],'A','CEF',null,null,'左の面から折る'],
  [['ABC','..DEF'],'B','AED',null,null,'段のある展開図'],
  [['.E','BCAD','..F'],'D','CAE',null,null,'ずらした二面'],
];
function net(q,i){
  const [rows,face,opts,adjacent,far,context]=nets[i];
  const correct=opposite(rows,face);
  const labels=[...opts];
  return item(q,context,'折って立方体を作ります。'+face+' の向かいの面はどれですか。',labels,labels.indexOf(correct)+1,
    {net:{rows,face},predictions:map(labels,[adjacent,far]),...(i===0?{contrast:{1:2,3:3}}:{})});
}
const positions=[
  [2,4,1,'sta','床の上のボール'],[0,3,2,'ats','たての軸の上'],[2,2,1,'hat','横とたてが同じ'],
  [3,1,2,'tas','箱の中の目印'],[4,2,3,'ast','たなの中のライト'],[1,3,2,'sha','空中の風船'],[3,2,4,'tah','空中の目印'],
];
function position(q,i){
  const [x,y,z,order,context]=positions[i];
  const options={a:[x,y,z],s:[y,x,z],t:[x+1,y+1,z+1],h:[x,z,y]};
  const label=([u,v,w])=>'横 '+u+'、たて '+v+'、高さ '+w;
  const labels=[...order].map(k=>label(options[k]));
  return item(q,context,'左は上から見た図、右は高さです。● の位置を選びましょう。',labels,order.indexOf('a')+1,
    {point:[x,y,z],predictions:i<4?map(labels,[x!==y?label(options.s):null,label(options.t)]):{},
      ...(i===0?{contrast:{1:2,2:3}}:{})});
}
function fractionType(q,i){
  const [n,d,context]=[[7,7,'1と同じ'],[11,8,'1より大きい'],[3,7,'1より小さい'],[9,9,'別の分母で1'],
    [6,6,'1本分のテープ'],[5,8,'水の量'],[12,5,'単位分数の集まり']][i];
  const leads=['','','','','テープの長さは 6/6 m です。','水が 5/8 L あります。',''];
  const prompt=(leads[i]||'')+n+'/'+d+' はどちらですか。';
  return item(q,context,prompt,['真分数','仮分数'],n<d?1:2,{oracle:'fractionType',args:[n,d],
    predictions:i<4?{H1:n<d?'2':'1',H2:n<=d?'1':'2'}:{},...(i===0?{contrast:{1:2}}:{})});
}
function band(q,i){
  const [a,p,b,r]=[[20,70,40,40],[30,60,30,40],[30,50,40,50],[30,60,60,20],
    [40,30,50,20],[50,40,80,25],[80,30,50,40]][i];
  const pick=(m,n)=>m===n?2:m>n?1:3;
  const labels=['Aの方が多い','同じ','Bの方が多い'];
  const name=['登校','遠足','通学','見学会','駅まで','会場まで','図書館まで'][i];
  const ask=(['登校で','遠足で','通学で','見学会で'][i]||name)+'、歩いた人数を比べましょう。';
  const raw=(i===1||i===5?'円グラフ':'帯グラフ')+'。Aは全体 '+a+' 人、その '+p+'% が徒歩。Bは全体 '+b+' 人、その '+r+'% が徒歩。';
  return item(q,name,raw+'\n'+ask+'\n'+labels.map((s,k)=>(k+1)+'：'+s).join('\n'),labels,pick(a*p,b*r),{
    display:ask,oracle:'compareParts',args:[a,p,b,r],predictions:i<4?{H1:String(pick(p,r)),H2:String(pick(a,b))}:{},
    ...(i===0?{contrast:{1:3,2:2}}:{})});
}
function difference(q,i){
  const [a,b,name]=[[6,18,'テープ'],[5,20,'ひも'],[7,14,'紙'],[8,24,'板'],[9,45,'布'],[4,12,'リボン'],[6,30,'木の棒']][i];
  const start=name+'の長さは A が '+a+' cm、B が '+b+' cm です。';
  const d=b-a,m=b/a;
  if(i===1)return item(q,name,start+'B は A の何倍ですか。',['15倍','4倍','5倍'],2,{predictions:{H1:'1'}});
  if(i===2)return item(q,name,start+'B は A より何 cm 長いですか。',['14 cm','2 cm','7 cm'],3,{predictions:{H2:'2'}});
  const pair=(u,v)=>u+' cm 長い、'+v+'倍';
  const correct=pair(d,m);
  const labels=({0:[pair(d,d),correct,pair(m,m)],3:[pair(m,m),pair(d,d),correct],
    4:[correct,pair(d,m+1),pair(d-1,m)],5:[pair(d+1,m),correct,pair(d,m-1)],6:[pair(d,m-1),pair(d+1,m),correct]})[i];
  return item(q,name,start+'B は A より何 cm 長く、A の何倍ですか。',labels,labels.indexOf(correct)+1,{
    predictions:i<4?map(labels,[pair(d,d),pair(m,m)]):{},...(i===0?{contrast:{1:2,3:3}}:{})});
}
function relation(q,i){
  const [start,step,variants]=[
    [3,2,[[0,2],[3,2],[3,1]]],[0,3,[[3,3],[0,1],[0,3]]],
    [2,1,[[2,1],[2,2],[0,1]]],[1,3,[[1,1],[1,3],[0,3]]],
    [0,4,[[4,1],[0,4],[0,3]]],[4,2,[[2,4],[4,3],[4,2]]],
    [2,3,[[0,3],[2,1],[2,3]]],
  ][i];
  const noun=['棒','紙','板','ひも','テープ','針金','リボン'][i];
  const ask=noun+'をつなぎます。横の数は、つないだ本数です。3点すべてに合う長さの式はどれですか。';
  const rows=Array.from({length:start+step*2+1},(_,n)=>n+'｜'+[0,1,2].map(x=>start+x*step===n?'●':'・').join(' ')).reverse();
  const formula=([a,b])=>'本数'+(b===1?'':' × '+b)+(a?' ＋ '+a:'');
  const labels=variants.map(formula);
  const key=variants.findIndex(([a,b])=>a===start&&b===step)+1;
  return item(q,noun,ask+' 単位は cm。\n'+rows.join('\n'),labels,key,{
    display:'横は、あとからつないだ'+noun+'の本数です。全体の長さ（cm）を表す式はどれですか。',
    predictions:i<4?map(labels,[start?formula([0,step]):null,step!==1?formula([start,1]):null]):{},
    ...(i===0?{contrast:{1:3,3:2}}:{})});
}

// Each pair changes a mathematical condition. An authored explanation choice
// only tests recognition, never an independently produced explanation.
const pairs={
 G4B3PLANE:[
  ['右の面と辺','右の面 BCGF にふくまれず、この面と平行な辺は？',['辺 DH','辺 CG','辺 AB'],1,{box:true}],
  ['側面と辺','手前の面 ABFE にふくまれず、この面と平行な辺は？',['辺 BC','辺 BF','辺 CG'],3,{box:true}]],
 G4B3DIAG:[
  ['二本の中点','対角線 AC と BD が O で交わります。両方とも O が必ず真ん中になる条件は？',['AO＝OC、BO＝OD','AO＝BO、OC＝OD','AO＝OC、BO は OD より長い'],1],
  ['片方を反証','対角線の交点は O です。AO と OC はどちらも 4 cm です。O が BD の真ん中にもなるのは？',['BO 3 cm、OD 5 cm','BO 6 cm、OD 6 cm','BO 4 cm、OD 6 cm'],2]],
 G4B3INVAR:[
  ['箱の数を保つ','24 個を 6 個ずつ入れます。同じ箱数で、1箱に 18 個ずつ入れると全部で何個？',['72 個','36 個','24 個'],1],
  ['小さい数で割る','96 ÷ 12 と答えが同じ式はどれですか。',['48 ÷ 12','48 ÷ 6','96 ÷ 6'],2]],
 G4B4DIST:[
  ['二色を分ける','赤 9 本と青 4 本の組を 5 組作ります。色ごとに数えて足す式は？',['9 × 5 ＋ 4 × 4','9 × 4 ＋ 4 × 5','9 × 5 ＋ 4 × 5'],3],
  ['引く部分を戻す','25 × 4 − 5 × 4 と同じ答えになる式は？',['(25 − 4) × 5','(25 − 5) × 4','(25 − 5) × 5'],2]],
 G4B4EXPLAIN:[
  ['面積が同じ根拠','2 cm と 12 cm、4 cm と 6 cm の長方形です。面積が同じと言える理由は？',['2 × 12 も 4 × 6 も 24','2 ＋ 12 は 4 ＋ 6 より大きい','どちらも角が四つある'],1],
  ['面積が違う根拠','一辺 5 cm の正方形と 4 cm × 6 cm の長方形。面積が違うと言える理由は？',['まわりはどちらも 20 cm','辺の長さが違う','5 × 5 は 25、4 × 6 は 24'],3]],
 G4B4MODEL:[
  ['同じ数の組','袋が 5 つあります。全部の個数を 7 × 5 で求めてよいのは？',['5袋とも同じ大きさ','1袋だけ 7 個で、ほかは不明','どの袋にも 7 個ずつ'],3],
  ['一つだけ違う組','箱が 5 つ。4箱に 8 枚ずつ、残る 1 箱に 3 枚あります。全部の枚数を求める式は？',['8 × 5 ＋ 3','8 × 4 ＋ 3','(8 ＋ 3) × 4'],2]],
 G4B4REFLECT:[
  ['引いた分を戻す','73 − 26 の答えが 47 でした。引いた分を戻して確かめる式は？',['47 ＋ 26','73 ＋ 26','47 − 26'],1],
  ['元の数と照合','82 − 37 の答えを 55 としました。55 ＋ 37 は 92 です。どう判断しますか。',['92 は 82 より大きいので正しい','82 に戻らないので見直す','足し算ができたので正しい'],2]],
 G4B4GENERAL:[
  ['幅を変えた場合','長方形の横が 8 cm なら、面積は たて × 8。横が変わっても使える式は？',['たて × 横','たて × 8','横 × 8'],1],
  ['決まった数への反例','「長方形の面積はいつも たて × 6」。この式が使えない例はどれですか。',['たて 3 cm、横 6 cm','たて 6 cm、横 6 cm','たて 6 cm、横 3 cm'],3]],
 G5MULMEAN:[
  ['1を少しこえる','25 × 1.02 の答えを 25 と比べます。',['小さい','大きい','同じ'],2],
  ['1より小さい倍','長さ 40 cm の線を 0.75 倍にします。もとの線と比べると？',['短い','長い','同じ'],1]],
 G5DIVISOR:[
  ['偶数どうし','28 個の玉を 6 個ずつ袋に入れると？',['余らずに分け切れる','余りが出る'],2],
  ['奇数どうし','27 人で 9 人ずつの組を作ると？',['余らずに分け切れる','余りが出る'],1]],
 G5B2SOLID:[
  ['底面を横向きに','左右に同じ形と大きさの五角形が平行にあり、ほかの 5 面は長方形です。この立体は？',['円柱','どちらでもない','角柱'],3],
  ['半径の異なる二面','上は半径 2 cm、下は半径 4 cm の円で、この二面は平行です。側面は曲がっています。この立体は？',['円柱','どちらでもない','角柱'],2]],
 G5B4PARITY:[
  ['0の分類','0 と 42 のうち、偶数はどれですか。',['両方','42 だけ','0 だけ'],1],
  ['一の位と十の位','二人ずつ組むと、一人余るのはどれですか。',['130 人','103 人','132 人'],2]],
};
const series={
 G4FRACFORM:[fractionType,'真分数と仮分数を見分ける','分数 4/4 は 1 です。1 より小さいものが真分数で、1 と同じか大きいものが仮分数です。',['分子と分母の大小を逆に見た場合','1 ちょうどを真分数に含めた場合']],
 G4B3NET:[net,'立方体で向かい合う面を選ぶ','色のついた面を底と考えます。辺でつながる面は横に立ちます。ふたになるのはどの面でしょう。',['図で辺を共有する面を選んだ場合','平面上でいちばん遠い面を選んだ場合']],
 G4B3POS:[position,'点の位置と高さを読み取る','左の図の ● から下にたどると横の数、左にたどるとたての数です。高さは右の目盛りを読みます。',['横とたてを入れ替えた場合','0 のところを 1 と数えた場合']],
 G4B4DIFF:[difference,'長さの差と倍を考える','「何 cm 長い」は長い方から短い方を引きます。「何倍」は短い方の何本分かを考えます。'],
 G4B4GRAPH:[relation,'点のグラフに合う式を選ぶ','0 本のときの長さと、1 本増やすごとに増える長さを別々に読みます。',['初めの長さを入れない場合','1 本で 1 cm 増えると見た場合']],
 G5B2GRAPHTOTAL:[band,'割合から人数を比べる','帯全体の人数は同じでしょうか。A と B のそれぞれで、全体の人数に徒歩の割合を小数に直してかけます。'],
};
const scopes={
 G4B3NET:'図から向かい合う面を選ぶ問題です。自分で展開図をかく力は、別に確かめます。',
 G4B3POS:'上から見た図と高さの読み取りです。自分で位置を図に表す力は、別に確かめます。',
 G4B3DIAG:'対角線の真ん中を見分ける問題です。四角形の性質すべては確かめていません。',
 G4B4EXPLAIN:'示された理由を選ぶ問題です。自分の言葉で説明する力は、別に確かめます。',
 G4B4REFLECT:'引き算の確かめ方を選ぶ問題です。ふだん自分から見直すかは分かりません。',
 G4B4MODEL:'数のまとまりと式の関係を選ぶ問題です。自分で条件を整理して式を作る力は、別に確かめます。',
 G4B4GENERAL:'長方形の面積の式を選ぶ問題です。自分で式を見つけられるかは、別に確かめます。',
 G5B2SOLID:'面の説明を読んで形を選ぶ問題です。実物で底面や側面を指せるかは、別に確かめます。',
 G5B2GRAPHTOTAL:'割合と全体の人数から、部分の人数を比べる問題です。グラフをかく力は、別に確かめます。',
};
// Retain the previously reviewed option keys for the remaining diagnostic
// items. Expose the choices directly on controls rather than copying numbers.
function labelled(f,q,i){
  const [stem,...labels]=q.prompt.split(/\n[123]：/);
  if(labels.length!==q.choices.length)throw Error('missing choice '+q.id);
  let prompt=stem;
  if(f.code==='G4B3PLANE')prompt=stem.split('\n').at(-1);
  if(f.code==='G4B4DIST'&&i===3){
    // Keep every candidate within grade 4 arithmetic.
    prompt='(35 − 4) × 6 と同じ値の式はどれですか。';
    labels.splice(0,3,'35 − 4 × 6','35 × 6 − 4','35 × 6 − 4 × 6');
  }
  if(f.code==='G4B4MODEL')prompt=stem.replace('針の ない クリップ','クリップ');
  if(f.code==='G5B2SOLID')prompt=stem.split('\n').slice(1).join('\n');
  return item(q,q.context,prompt,labels,Number(q.answer),{predictions:q.predictions,box:f.code==='G4B3PLANE'});
}
export function withContrasts(f){
  const row=series[f.code];
  if(row){
    const [build,title,practice,hypotheses=f.hypotheses]=row;
    return {...f,title,practice,hypotheses,observedScope:scopes[f.code],items:f.items.map(build)};
  }
  const pair=pairs[f.code];
  if(!pair)return withQuantities(f);
  return withRefutations({...f,observedScope:scopes[f.code],items:f.items.map((q,i)=>{
    const revised=pair[i-4]?item(q,...pair[i-4]):labelled(f,q,i);
    if(f.code==='G4B3DIAG')revised.diagonals=true;
    return revised;
  })});
}
