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
 ['redivide','f4-equivalent-frac','等しい 分数','線を ふやしても 同じ','tb-f4-equivalent-frac','g4-fraction-build/1',[[1,3,2],[1,3,3],[2,3,3]],'ぬった所の端を固定してすべての区画に同じ数の仕切りを足す。面積でも確かめる。','app-99 onaji_okisa_bunsuu.html g4-fraction-build']
].map(([id,concept,title,sub,topic,route,examples,purpose,source])=>({id,concept,title,sub,topic,route,examples,purpose,source}))
if(typeof module!=='undefined')module.exports=shows
