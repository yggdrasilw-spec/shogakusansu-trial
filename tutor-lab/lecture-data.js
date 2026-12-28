// Concept, follow-up topic, optional concrete practice, and explanation only.
// Numerical examples are authored separately from the independent check pools.
const shows=[
 ['match','m-correspondence','ひとつに ひとつ','りんごと しるし','s1-match-visual','group/1',[3,4],'りんごに印を一つずつ運ぶ。大きさを変えても印の数は変えない。','app-68'],
 ['count','n1-count','かぞえる','さいごの かず','s1-count-visual','group/3',[4,3,0],'指す位置と数詞を合わせ、最後の数で全体を示す。空の場合も見せる。','app-15 app-68'],
 ['compare','n1-compare','どちらが おおい？','はしを そろえる','s1-compare-visual','group/5',[[4,3],[3,4],[3,3]],'列の長さを変えてから一対一に結び、余りで多少と同数を説明する。','app-68'],
 ['bundle','n1-tens-unit','10の まとまり','たばと ばら','s1-tens','early-tens/1',[14,17],'10本にひもをかけ、束を動かして十の位の1とばらの本数を対応させる。','app-30'],
 ['ten','o1-compose10','10を つくる','あきの かず','a-complement','make-ten/1',[7,6],'十枠の空きだけに丸を重ね、埋める前後の数を式にする。','app-68'],
 ['together','n1-group-count','あわせて いくつ','つづきから かぞえる','s1-group-visual','combine/1',[[3,2,false],[2,3,true],[2,4,true]],'2種類の果物を1列に集め、種類が変わっても数詞を続ける。最初の部分を隠しても全体は同じ。','app-15'],
 ['packs','n2-group-count-strategy','まとめて かぞえる','ふたつずつ・みっつずつ','tb-n2-group-count-strategy','g2-group-count/1',[[2,3,0],[2,3,1],[3,2,1]],'散らばったボタンを同数ずつ囲った後、端数を1個として足す。同じ7個を別の束にする。','app-61'],
 ['times','o2-mul-meaning','かけ算の いみ','ひとさらに いくつ','tb-o2-mul-meaning','kuku/1',[[2,3],[3,2],[3,4]],'1皿の量を固定し、同じ量が何皿あるかを見る。2と3を逆にした皿、同じ3個で皿だけ増やした例を対照。','app-61'],
 ['carry','o1-add-basic','くりあがり','10に うつす','as-add-transfer','carry/1',[[8,4],[6,5]],'後の数を空きと残りに分け、動かしても合計が変わらないことを見せる。','meaning-motion CarryData'],
 ['division','o3-div-meaning','わり算の いみ','わける・まとめる','b-share','division/1',[[3,4],[2,3]],'同じ式で人数を先に決める配布と1組分を先に決める組作りを実演。数える対象を照らす。','app-11 meaning-motion'],
 ['fraction','f5-frac-addsub-diffden','分数の たし算','ひと切れの はば','c-add','fraction-add-subtract/1',[[1,3,1,6],[1,2,1,5]],'帯の長さを変えずに線を増やし、同じ幅の小片だけを移して数える。','app-97 GradeFiveDivisionFraction'],
 ['pour','me1-capacity-compare','かさくらべ','いれものを そろえる','tb-me1-capacity-compare','capacity/1',[[1,2],[2,2],[3,2]],'高さだけで決めず、同じ容器へ移す。小さいコップで何杯かにも置き換える。','CapacityData'],
 ['litre','me2-capacity-units','1Lと dL','10はいで 1L','s2-capacity-dl','water/3',[9,10,12],'1dLずつ同じ目盛りまで入れ、10杯分と残りを読み替える。','app-8 app-36'],
 ['mean','d5-average','平均','同じ数に ならす','s5-average','average/1',[[6,2,4],[8,0,4],[8,null,4]],'合計を変えずに動かし、記録のある日だけでならす。0と記録なしを対比する。','app-129'],
 ['milli','me2-capacity-units','mLと dL','同じ 水を はかる','s2-capacity-ml','water/3',[1,5,10],'同じ水面でdLとmLを対応させる。100mLのコップ10杯を1Lとつなぐ。','app-8 app-36'],
 ['tenths','f3-dec-unit','0.1の 大きさ','1を 10こに 分ける','s3-dec-unit','decimal-meaning/1',[1,4,10],'1Lの目盛りを10等分。1dLを0.1Lと読み、集めて1に戻す。別例は1mの帯。','app-118 ReviewDecimalData'],
 ['parts','f3-unit-frac','分数の 一つ分','分けた 数と とった 数','c-unit','fraction-three/2',[[1,4],[3,4],[3,5]],'紙1枚を等分し、一つ分を重ねず並べる。取る数だけ、次に分ける数だけを変える。','DecimalFractionData app-87'],
 ['point','f3-dec-frac-tenth','小数と 分数','同じ ところに しるし','tb-f3-dec-frac-tenth','decimal-meaning/7',[2,5,8],'0と1の間を10等分し、進んだ点を動かさず二通りに読む。帯の端でも見比べる。','app-87 ReviewDecimalData'],
 ['farther','f3-frac-comparable','分数の 大きさ','同じ はばで くらべる','tb-f3-frac-comparable','fraction-three/5',[[1,3,5],[4,3,5],[3,3,5]],'下の3/5を残し、上の帯だけ変える。起点と一つ分をそろえて端を追う。','app-87 DecimalFractionData'],
 ['join','f3-frac-addsub','分母が 同じ たし算','一つ分を つなげる','c-same','fraction-three/7',[[1,2,6],[2,1,6],[2,4,6]],'1/6の切れ端をつなぎ、動かした分だけ長くなる様子を数直線でもたどる。','DecimalFractionData app-97'],
 ['redivide','f4-equivalent-frac','等しい 分数','線を ふやしても 同じ','tb-f4-equivalent-frac','g4-fraction-build/1',[[1,3,2],[1,3,3],[2,3,3]],'ぬった所の端を固定してすべての区画に同じ数の仕切りを足す。面積でも確かめる。','app-99 onaji_okisa_bunsuu.html g4-fraction-build'],
 ['ribbon','f3-frac-meaning','分数で 表す 長さ','はしを 0に そろえる','tb-f3-frac-meaning','fraction-three/3',[[0,2],[2,2],[2,3]],'1 mの5等分を固定し、途中から置いたリボンを0に戻す。点の位置と区間の長さを分ける。','app-87 DecimalFractionData'],
 ['boundary','f4-fraction-types','真分数と 仮分数','1に とどく ところ','tb-f4-fraction-types','fraction-meaning/10',[3,4,5],'同じ大きさの板を4等分。1枚に足りない、ぴったり、こえる場面と分子・分母を結ぶ。','GradeFourFractionModel app-87'],
 ['unbundle','f4-frac-mixed','帯分数を 仮分数へ','1を 同じ 小片に','tb-f4-frac-mixed','fraction-meaning/7',[[1,1],[1,2],[2,2]],'端の1/3を基準に、まるごとの1も同じ幅に分け、残りまで通して数える。','GradeFourFractions GradeFourFractionModel'],
 ['quotient','f5-div-as-frac','わり算と 分数','一人分を 集める','tb-f5-div-as-frac','number-representations/2',[[1,2],[3,2],[3,4]],'一枚ずつ人数で等分し、同じ人の分を一列へ。水も同じ量ずつ分け、一人分を読む。','app-87 GradeFiveRatioData'],
 ['integers','f5-frac-number-rel','整数を 分数で','1の 中に 何こ','tb-f5-frac-number-rel','number-representations/3',[[1,2],[2,2],[2,3]],'1枚を等分し、2枚に増やしても一切れずつ数える。次は同じ2枚を別の幅で測る。','app-87 GradeFiveRatioData unitTrack'],
 ['reduce','f5-reduce','約分','まとめても 同じ 広さ','c-reduce','fraction-add-subtract/2',[[2,6],[3,6],[4,8]],'塗った部分と全体を同じ数ずつ組にする。4/8は二度まとめて既約にする。','app-100 app-99'],
 ['common','f5-common-denom','通分','切れ目を そろえる','c-common','fraction-add-subtract/3',[[1,2,1,3],[1,2,1,4],[1,4,1,6]],'元の切れ目を残して等分。別の見方では正の倍数を順に追い、初めに重なる数を選ぶ。','app-101'],
 ['order','f5-frac-order-diffden','分母の ちがう 分数','長い・同じ・短い','tb-f5-frac-order-diffden','fraction-add-subtract/8',[[1,3,1,6],[1,3,2,6],[1,3,3,6]],'1/3の端を固定。6等分した帯と長さを直接比べ、同じ幅での個数や数直線で確かめる。','app-99 app-101 GradeFivePracticeFourData']
].map(([id,concept,title,sub,topic,route,examples,purpose,source])=>({id,concept,title,sub,topic,route,examples,purpose,source}))
if(typeof module!=='undefined')module.exports=shows
