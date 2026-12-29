// id | conjunctive demands of the intended method | alternative route | not licensed
// These are local task analyses, not fitted statistical parameters.
export const Q=Object.fromEntries(`
NCOUNT|一対一・最後の数|一目で四つを見る|大きな集合
ALIGN|両端・共通の起点|頭で平行移動|ものさし操作
FEATURE|面・曲面の識別|物の名前を記憶|展開図
PICT|指定行・記号対応|形のまとまり|目盛りの倍率
MATCH|一対一・余り|数の差|全ての減法
T|十の束・ばら|数字の連結|空位
ADD|和・一桁|指で数える|繰上がりと速さ
LENDIFF|単位の反復・差|ずらして重ねる|途中起点の目盛り
PLACE|百十一・空位|順に数字を写す|繰上がり
TRIQUAD|辺の数・向き|見慣れた形|分類理由
CAPCAL|LとdL・増加|数字連結後たす|mL・交換操作
CHARTCOPY|項目対応・数量比較|一列で消去|作図
ADDUNDO|変化前・加減逆|順に試す|減る前
MUL|同数群・総数|繰り返したす|九九の流暢性
B|差・十の交換|補数から足し上げ|筆算の手順
TIMEU|時と分・合算|時計の想起|時刻をまたぐ経過
DFACT|等分・商|九九の逆|余り
G3CIRCLE|中心・直径の半分|12の半分を想起|作図
G3B3TICKS|区間幅・両端の差|区間数を掛ける|実測
G3BAR|目盛り倍率・差|先に差を取る|作図
G3B2BOX|減少・初めの数量|足し戻す|未知の減数
G3DUNIT|小数・0.1の反復|点を消す|0.01の反復
G3FSUM|同じ単位分数・和|分子だけたす規則|通分
G3B2REM|余り・切上げ|乗れる人数を列挙|切捨ての場面
G3B2ELAP|60分・経過|時を区切って加算|日をまたぐ
A|長方形の縦横・敷詰め|積だけ計算|周囲・単位変換
G4DECUNIT|0.001・十進の位|桁ずらし|実物の小数
G4PART|全体を1・部分の比|数字を分母分子へ|逆算
G4LINE|時点・目盛り・差|変化した区間数|グラフ作成
G4B4ORDER|括弧・演算順|各段を個別処理|分配法則
G4B2DIV|商の位・空位|600と24に分ける|筆算動作
G4B3ANGLE|一直線・差|残りを順に引く|分度器操作
G4EQUIV|等値・分母の拡大|交差積|通分の最小性
G4RULE|同じ列の対応・式|選択肢の消去|式の一般化
G5B2MULT|正の倍数・順番|6の段を暗唱|倍数と約数の説明
G5B4AREA|底辺と垂直な高さ・半分|直角印を拾い公式|同底等積の説明
R|部分と全体・百分率|四分の一の暗記|基準量の逆算
G5MEAN|0と欠測・総和・回数|均す|データの妥当性
G5B2EXPR|一つ分と組数・式|文中の数字を並べる|自力立式と九九
F|量を保つ・同じ単位で和|既知の和や交差積|最小公倍数・通分の説明
G5B3CONCLUDE|二つの全体・同じ部分の比較|人数の少ない班を選ぶ|一般の割合比較
G5B2MUL|整数積・小数点|桁数を暗記|筆算の速さ・積の意味
G5RATIO|40%の基準・元の量|10%から積む|100%超・補割合
G5SPEED|道のりと時間・同率|両方の増え方を見る|速さの単位換算
G5B3FRACMEAN|全体・部分・量の分数|数を写す|逆算・割合の一般化
G5REDUCE|同じ数で割る・既約|既知の組|分母の拡大
G5B2INTFRAC|整数単位・分割数|二数を掛ける|任意の分数の拡大
G5B3BAND|母数・部分・百分率|三倍して見積もる|帯の作図
G5COMMON|二分母・最小の共通倍数|倍数を並べる|分子変換
G6FMULINT|分数単位・整数倍|反復加算|分数倍
G6PRISM|底面積・柱の高さ|数の積|三角形の面積
P|一定の倍率・対応|倍にするだけ|比例判定
D|並べ替え・中央|候補消去|偶数個
G6SUBST|代入・乗加の順|場面で数える|文字式作成
G6FDIV|分数除法・逆数を掛ける|通分して分子を割る|逆数の説明
G6HIST|以上と未満・度数|該当者を列挙|ヒストグラム作成
G6REQ|両項の同倍率|一つ分で積む|比で分ける
G6SYM|線対称・点対称|形を直観で選ぶ|作図
G6PAIR|順序と重複・二つ選ぶ|組を列挙|場合分けの説明
`.trim().split('\n').map(row=>{
 const [code,need,alternative,excluded]=row.split('|');
 return [code,{need:need.split('・'),alternative,excluded}];
}));

// Omit one named SCREEN only. No mastery propagation. No closure over graph edges.
export const rules=[
 {id:'part',omit:'G4PART-1',need:['R1','G5B3FRACMEAN-1'],watch:['G5B3CONCLUDE','G5RATIO','G5B3BAND'],
  label:'全体のうちのいくつ分',why:'カードで百分率、リボンで分数を自力で表した',risk:'25％の暗記と分数への転記でも通る。全体を1とする説明は未確認。'},
 {id:'equiv',audit:true,omit:'G4EQUIV-1',need:['F1','G5REDUCE-1','G5B2INTFRAC-1'],watch:['G5COMMON'],
  label:'分数の大きさを保つ',why:'異分母の和・約分・整数の分数表示を自力で解いた',risk:'交差積と機械的な操作でも通る。指定分母への拡大は要監査。'},
 {id:'percent',omit:'R4',need:['R1','G5B3BAND-1','G5RATIO-1'],watch:['G5B3CONCLUDE','G5B3FRACMEAN','G4PART'],
  label:'部分を％で表す別例',why:'全体の違う二つの割合と、元の量を自力で求めた',risk:'20%を同じように扱えるとは限らない。作図・100％超は対象外。'}
];
export const extras=['G5REDUCE-1','G5B3BAND-1','G5COMMON-1','G5B2INTFRAC-1'];
// Each pointer is a question to ask, never a deduction that a prerequisite failed.
export const back={
 G5B2MULT:'KUKU',G5B4AREA:'A',R:'G4PART',G5MEAN:'DIV',G5B2EXPR:'MUL',
 F:'G4EQUIV',G5B3FRACMEAN:'G4PART',G5B2MUL:'G4DECUNIT',G5RATIO:'G4B2RELATED',
 G5B3CONCLUDE:'G4PART',G5SPEED:'G5B2PERONE',G5REDUCE:'G5DIVISOR',G5COMMON:'G5B2MULT',
 G5B2INTFRAC:'G3FUNIT',G5B3BAND:'R'
};
