// The original two rows in the release JSON are the read-only fallback for
// questions already on screen when the learner saved a checkup/1 session.
const proportions=[
  ['箱の数（箱）','重さ（g）',[2,4,6],[70,110,150]],
  ['袋の数（袋）','玉の数（個）',[3,6,9],[15,30,45]],
  ['時間（分）','水の量（L）',[1,2,3],[8,13,18]],
  ['長さ（m）','代金（円）',[4,8,12],[120,240,360]],
  ['棚の数（段）','本の数（冊）',[5,10,15],[20,40,56]],
  ['列の数（列）','苗の数（本）',[7,14,21],[28,56,84]],
  ['時間（分）','進んだ距離（m）',[6,12,18],[400,700,1000]],
];
function proportion(q,i){
  const [xLabel,yLabel,x,y]=proportions[i];
  const labels=['比例している','比例していない'];
  const table={xLabel,yLabel,x,y};
  const args=[...x,...y];
  const answer=y.every((v,k)=>v*x[0]===y[0]*x[k])?'1':'2';
  return edition(q,{table,labels,args,answer,oracle:'proportionalTable',
    prompt:'この表では、'+yLabel.split('（')[0]+'は'+xLabel.split('（')[0]+'に比例していますか。',
    // H1 treats constant additions as sufficient. H2 always rejects tables
    // whose first x is not one. Only use H2 where that prediction is defined.
    predictions:i<4?{H1:'1',...(x[0]!==1?{H2:'2'}:{})}:{}});
}

// Keep the data and the proposed question about it together. Competing
// methods must be meaningful on these same records, even when off target.
const analyses=[
  ['図書室が貸し出した本の数','月曜8冊、火曜15冊、水曜12冊。','前の日より貸し出しが減った日を調べます。','曜日の順に冊数を比べる','3日間の平均冊数を出す','月曜の冊数を3日間の合計で割る','trend'],
  ['好きな遊びを一人一つ選んだ結果','おにごっこ24人、なわとび16人、ドッジボール10人。','なわとびを選んだ人の割合を小数で求めます。','人数の多い順に並べる','3種類の平均人数を出す','なわとびの人数を全体の人数で割る','share'],
  ['花だんの水やり','月曜2回、火曜4回、水曜3回。','3日分を同じ回数ずつにすると、1日に何回？','曜日の順に回数を比べる','3日間の合計を3で割る','各日の回数を合計で割る','mean'],
  ['駅の入り口を通った人数','8時台36人、9時台21人、10時台29人。','何時台から何時台にかけて人数が増えた？','時間の順に人数を比べる','3時間分の平均人数を出す','8時台の人数を合計で割る','trend'],
  ['集めた空き缶','月曜18本、火曜12本、水曜30本。','3日間のうち、火曜に集めた分は全体の何％？','曜日の順に本数を比べる','3日間の合計を3で割る','火曜の本数を合計で割り、100をかける','share'],
  ['運動した時間','月曜20分、火曜10分、水曜15分、木曜35分。','4日分をならすと、1日に何分運動したことになる？','曜日の順に時間を比べる','4日間の合計を4で割る','木曜の時間を合計で割る','mean'],
  ['売れたパンの数','金曜18個、土曜24個、日曜22個。','土曜と日曜のうち、前の日より売れた数が少ないのはどちら？','曜日の順に個数を比べる','3日間の平均個数を出す','土曜の個数を3日間の合計で割る','trend'],
];
function analysis(q,i){
  const [name,record,question,trend,mean,share,method]=analyses[i];
  const labels=[trend,mean,share];
  const answer=String(['trend','mean','share'].indexOf(method)+1);
  return edition(q,{labels,answer,args:[Number(answer)],oracle:'stated',
    prompt:name+'\n'+record+'\n'+question,
    predictions:i<4?{H1:'2',H2:'3'}:{}});
}
function edition(old,fields){
  return {...old,...fields,context:fields.table?fields.table.xLabel+'と'+fields.table.yLabel:fields.prompt.split('\n')[0],edition:2,legacy:old};
}
export function reviewedChoices(f){
  if(f.code==='G5B4PROPASSUME')return {...f,title:'表を見て比例するかを考える',
    practice:'箱が2箱から4箱になると、数は2倍です。重さも70gの2倍ですか。6箱のときの重さも、70gの3倍か確かめましょう。',
    items:f.items.map(proportion)};
  if(f.code==='G5B3ANALYZE')return {...f,title:'記録の調べ方を選ぶ',
    practice:'知りたいのは、いつ変わったか、全体のうちどれだけか、ならすといくつか。まず問いを読み直してから、記録のどの数を使うか選びましょう。',
    items:f.items.map(analysis)};
  return f;
}
