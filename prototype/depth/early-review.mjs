// Manual review of the anchor only. Not an approval for inference or deployment.
import {readFileSync} from 'node:fs';
const plan=JSON.parse(readFileSync(new URL('grade-plan.json',import.meta.url),'utf8'));
const notes={
 NCMP:['数字の大小を選ぶ','二択。小さい方を選んでも読み違いと大小の逆転は区別不能','数の順を変え、点の多い方→同じ数字の対応'],
 SHAREEQ:['合計を保ち同数の分け方を選ぶ','同じ数字を探すだけで通る。H1/H2が同じ選択肢','余りのない実物操作で、配り残しと偏りを別記録'],
 PARTS:['全体と既知部分から残り','12は全体の転記、5は既知部分の転記かもしれない','伏せた5個と見える2個で全体を問う。次に全体から伏せた部分'],
 LENUNIT:['単位長の違う反復を比べる','3枚側は長い単位だけでも正解。H2が正答2に衝突','2cm×5と3cm×3を実際につなぐ。長い単位側が短い例'],
 MULEX:['一つ分を先に書く規約','3×4でも総数が正しく、意味の誤りは確定できない','どちらが皿の数か確認し、等しいまとまりと記法を分離'],
 UNITPACK:['束と余りを合算する','12ならばらを見落とす以外に、問いを束の合計と読んだ可能性','束の中だけ→ばらを加えた全体。束の本数と束数を交替'],
 EQSETS:['全箱が同数の例を選ぶ','数字がそろう見た目でも通る。H1/H2共通','玉を動かして等しくする操作。×表記を要求しない'],
 TWOFORM:['十の位置を指定して2桁を合成','38は読み順コピーでも起こる。11は加算かもしれない','カードの提示順と指定位置を独立に変え、束でも確認'],
 CAPUNIT:['LをdLに直す','2000はmLへの換算なら正しい。単位の見分けが必要','求めた単位を指す→1Lに入る1dLの杯数→逆向き'],
 PICTEQ:['絵2群の合計を表す式を選ぶ','5＋3は個数の数え誤りでも起こる','群ごとの数を別確認。絵を外した場面で自作式'],
 EQSCENE:['加法式から話を選ぶ','数字だけで一部を排除できる。自発的な立式ではない','同じ数字を使う増減の話から式を自作'],
 TRADE10:['十の束を百に交換する','30は交換前の個数コピー。商の手順を使えるとは限らない','10の束を10本で囲む。百から十へ逆変換'],
 MULREAD:['規約付きの式を具体場面に戻す','交換しても積は同じ。MULEXと同数のため別証拠にしない','数を変えた皿に一つ分を置く。皿の数は別に尋ねる'],
 WORDOP:['合併で加法式を選ぶ','全部でを手がかりにでき、乗法でも使う語','合併と同数グループで同じ問い方にし、手掛かりなしの自作式'],
 SUB:['一桁の減法を実行','6は開始点を1と数える、入力、事実想起のいずれもあり得る','物を取り去る様子→別数の裸式。引く意味と計算を分ける'],
 CLOCKH:['半時の時を読む','6は長針の転記、5は次の時刻への丸めの可能性','長針だけを確認し、別の半時で短針が過ぎた数を聞く'],
 LENMM:['cmとmmの複名数をmmへ','7は単位を無視した合算、304は100倍か連結か不明','1cmのmm目盛数→単名換算→別の複名数']
};
export const reviewed=plan.pending.filter(x=>notes[x.code]).map(({code,id,tier,grade})=>{
 const [claim,alternative,contrast]=notes[code];
 return {code,id,tier,grade,claim,alternative,contrast,defer:false,calibrated:false}
});
export const remaining=plan.pending.filter(x=>!notes[x.code]).sort((a,b)=>
 Number(b.tier==='P1')-Number(a.tier==='P1')||a.grade-b.grade);
if(process.argv.includes('--report'))console.log(JSON.stringify({reviewed,remaining},null,2));
