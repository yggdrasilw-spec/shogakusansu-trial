// URLs only. Never send a profile, result or child ID to a practice app.
const root='https://yggdrasilw-spec.github.io/';
export const drills=[
 ['足し算忍者','suji-ninshiki/tashizan_ninja.html','ADD'],
 ['引き算幻獣ハンター','keisan2/hikizan_hunter.html','SUB'],
 ['たし算の筆算','suji-ninshiki/tashizan_hissan.html','CAL3'],
 ['ひき算の筆算','suji-ninshiki/hikizan_hissan.html','B'],
 ['かけ算の筆算','suji-ninshiki/3nen_kakezan_hissan.html','G3MCOL'],
 ['わり算の筆算','suji-ninshiki/warizan_renshu_hint.html','G4B2DIV'],
 ['かずの芽ラボ','sonohoka/dopaclone/app/index.html',null]
].map(([name,path,code])=>({name,url:root+path,code,evidence:'practice_only'}));
export const help={
 G5B2MULT:'4 の倍数は 4、8、12 …。4 を 1 番目として、4 ずつ増やすと 3 番目は 12 です。',
 R:'40 枚のうち 10 枚。全体を 100％ とすると、半分が 50％、その半分が 25％。10 ÷ 40 ＝ 0.25 と同じ割合です。',
 G5MEAN:'3 個、0 個、記録なし、6 個。0 個も調べた 1 回です。3 回分をならすと 9 ÷ 3 ＝ 3 個。',
 G5B4AREA:'底辺 8 cm、高さ 3 cm の直角三角形を 2 枚合わせると長方形。8 × 3 ＝ 24。1 枚はその半分の 12 cm² です。',
 F:'1/2 と 1/5 をたすとき、同じ長さの帯を 10 等分。5 こ分と 2 こ分で 7/10 になります。',
 G5B2EXPR:'1 箱に 5 個ずつ、3 箱。5 ＋ 5 ＋ 5 と同じ数を 5 × 3 で表せます。',
 G5B3FRACMEAN:'6 m のうち 1 m は 1/6。2 m なら、その 2 こ分で 2/6 です。',
 G5B2MUL:'0.2 × 0.3。両方を 10 倍すると、積は 100 倍。2 × 3 の答えの 6 を 100 でわって 0.06 です。',
 G5RATIO:'20％ が 8 cm。100％ は 20％ が 5 こ分。8 × 5 で元は 40 cm です。',
 G5B3CONCLUDE:'5 人中 2 人と、10 人中 3 人。最初の班は同じ割合で 10 人にすると 4 人。全体をそろえて比べます。',
 G5SPEED:'80 m を 2 分、90 m を 3 分。1 分に進む道のりは 40 m と 30 m です。',
 G5B3BAND:'50 人のうち 7 人。全体が 100 人になるように両方を 2 倍すると 14 人。割合は 14％ です。',
 G5COMMON:'分母が 6 と 9 のとき、6、12、18 … と 9、18 …。はじめに重なるのは 18 です。',
 G5REDUCE:'12/20 は、上も下も 4 でわると 3/5。これ以上、同じ整数で小さくできません。',
 G5B2INTFRAC:'1 は 3/3。2 はその 2 つ分で 6/3 です。',
 G4PART:'全体の 16 個を 1 と見たら、4 個は 4/16 倍です。',
 G4EQUIV:'1/3 を 9 等分の帯で見ると、1 こ分が 3 こに分かれます。1/3 と 3/9 は同じ大きさです。'
};
export const practiceUrl=f=>f.stage?root+'sansu-hitotsuzutsu/?topic='+encodeURIComponent(f.topic)+'#'+f.stage:null;
