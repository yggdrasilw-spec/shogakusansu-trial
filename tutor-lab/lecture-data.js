// Concept, follow-up topic, optional concrete practice, and explanation only.
// Numerical examples are authored separately from the independent check pools.
const shows=[
 ['match','m-correspondence','ひとつに ひとつ','りんごと しるし','s1-match-visual','group/1',[3,4],'りんごに印を一つずつ運ぶ。大きさを変えても印の数は変えない。','app-68'],
 ['count','n1-count','かぞえる','さいごの かず','s1-count-visual','group/3',[4,3,0],'指す位置と数詞を合わせ、最後の数で全体を示す。空の場合も見せる。','app-15 app-68'],
 ['compare','n1-compare','どちらが おおい？','はしを そろえる','s1-compare-visual','group/5',[[4,3],[3,4],[3,3]],'列の長さを変えてから一対一に結び、余りで多少と同数を説明する。','app-68'],
 ['bundle','n1-tens-unit','10の まとまり','たばと ばら','s1-tens','early-tens/1',[14,17],'10本にひもをかけ、束を動かして十の位の1とばらの本数を対応させる。','app-30'],
 ['ten','o1-compose10','10を つくる','あきの かず','a-complement','make-ten/1',[7,6],'十枠の空きだけに丸を重ね、埋める前後の数を式にする。','app-68'],
 ['carry','o1-add-basic','くりあがり','10に うつす','as-add-transfer','carry/1',[[8,4],[6,5]],'後の数を空きと残りに分け、動かしても合計が変わらないことを見せる。','meaning-motion CarryData'],
 ['division','o3-div-meaning','わり算の いみ','わける・まとめる','b-share','division/1',[[3,4],[2,3]],'同じ式で人数を先に決める配布と1組分を先に決める組作りを実演。数える対象を照らす。','app-11 meaning-motion'],
 ['fraction','f5-frac-addsub-diffden','分数の たし算','ひと切れの はば','c-add','fraction-add-subtract/1',[[1,3,1,6],[1,2,1,5]],'帯の長さを変えずに線を増やし、同じ幅の小片だけを移して数える。','app-97 GradeFiveDivisionFraction']
].map(([id,concept,title,sub,topic,route,examples,purpose,source])=>({id,concept,title,sub,topic,route,examples,purpose,source}))
if(typeof module!=='undefined')module.exports=shows
