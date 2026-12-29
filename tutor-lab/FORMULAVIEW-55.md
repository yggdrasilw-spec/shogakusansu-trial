# 第55便　式の中のまとまり

第54便 4e13c91 / 50fa17e に続く独立候補。小4と小5で、数の順序や役割を読み取る5場面を選択。3例×2通り×5コマ。先に具体物で操作を見せ、戻す・止める・別の見方を選べる。視聴に正答を要求しない。練習は最終コマから、診断の支援は設問を閉じた後に開く。

|診断と講義|変えるもの、そろえるもの|操作、別の見方|練習|
|---|---|---|---|
|G4B4ORDER / firstgroup|2、3、2でまとめる範囲を変え、最後は引き算を先に処理。|（2＋3）×2は箱ごと2つ。2＋3×2では外にある2個は1回だけ。最後は（5−2）×3。別説明では先に計算した部分を1つの数に置き換える。|calculation-rules/1|
|G4B4DIST / cutcolumns|たて3個、7列を5列と2列、4列と3列に分けても21個。最後は4個ずつ6列。|列ごとに離す。別説明は方眼に切り口を重ね、両方の積に同じ縦の数を使い、全体の式と結ぶ。|calculation-rules/11|
|G4B4SYM / signbags|○と△の中身を交換し、次は○の袋を3個に増やす。|袋ごとにタイルを並べる。札では同じ印の全てを同じ数に替える。合計は7、8、9枚。|concept-bridges/2|
|G5B2EXPR / unitbag|同じ6個を2個ずつ3袋、3個ずつ2袋。次に2個ずつ4袋。|袋の中の数と、袋そのものの数を2か所の欄に置く。帯では1区切りに入る数と区切りの数を見る。|simple-proportion/8|
|G4B4GENERAL / allrows|横5マスで2行から3行、3行から4行。横3マスで2行から4行。|右の図の行だけ増やし、各行が等しいことを比べる。別説明は表の横幅と行数から2通りの積を出す。横×縦で横1行を単位にしたことを明示。|concept-bridges/1|

## 教材と実画面

- sonohoka/kakezan_wakeyou.html の pickK・renderLaw を確認。Chromeで分ける側を変更し、切る位置をキーで移動。「図と しきを つなぐ」で左右を交換し、7×3 ＋ 7×3 と 7×（3＋3）を照合。列に沿って切る操作、縦をそろえる表現を短い手本にした。継続操作は練習に委ねた。
- GradeFourCalculation の parentheses・priority・distribute、GradeFourConceptBridges の symbols・rectangle、grade-five-practice-four-data.js の quantity-expression の2欄に合わせた。計算順序の全規則や、二記号の逆算、文章に応じた公式の選択の全ては扱わない。診断の各系列全体の習得を講義から推定しない。
- 320px幅を見直し、1袋分と袋数の欄、切り口の描画順を修正。1箱、16個、21個、袋の数の読みを修正。音声はローカル作成。全発話の聴取は未実施。
- LECTURE_PRACTICE_ROOT に対応する練習ツリーを指定。formulaview-browser.cjs は全150コマの数量・式、動きの途中11点の枠、静止時の文字、最終コマの練習入口、実操作と復帰。formulaview-keyboard.cjs は通常入口、1366×768、動き軽減、再読込、キー往復。formulaview-checkup.cjs は5系列で支援前の非表示、保留、講義、再読込と別問を検査。

## 採用しなかった経路

G4B4FORM は単価と購入個数による代金。既存の練習 area-measure/3 は長方形で数量の役割が異なる。地図の gaps と route-test の意図を確認し、代入の面積案は外した。今後は持っている個数を別に置き、今回の購入分だけを式に移す練習が必要。G4B4SYM の袋は同じ印を繰り返す手本。未知数の逆算を別に確かめる。

## 統合担当へ　地図の再生成

第54便の後に練習側、続いて講義側を統合。地図の別レーンを上書きしないため、地図の生成物は本差分に含めない。講義追加のたびに統合先の最新ソースで次の順に実行する。

1. tutor-lab で node coverage.cjs <棚卸し> <算数DB> <練習> により台帳を照合し、node publish.cjs --write で配信HTMLとマニフェストを更新。
2. リポジトリ直下で node prototype/depth/island-build.mjs --write、node scripts/teacher-demo.mjs、node scripts/teacher-demo.mjs --check、node --test prototype/depth/island-test.mjs prototype/depth/route-test.mjs を実行。台帳の講義ID列、実際の登録、配信HTMLの3者が一致する必要がある。
3. prototype/depth/island-links.json と docs/teacher-demo/depth/island-links.json、docs/teacher-demo/manifest.json の差分を確かめる。24ebef0 の独立検証用ツリーで第54・55便を重ね、地図に10講義分が追加されることを確認。地図と経路の試験11件と第51〜55便の22講義・練習先のリンク照合をChromeで実施。第54便反映後の ed3e269 にも台帳・登録・配信HTMLを重ね、さらに5件の差分と地図・推薦12試験、Chromeの22経路を確認。公開時は最新の地図で再検証し、統合先の会話型講義と音声を残してHTMLを再生成する。

## 次便に引き継ぐ不足目標

別レーンの goal-priority.tsv と GOAL-LOOKUP.md を参照。個数の保存 KEEP、量の属性 ATTRIBUTE、括弧と未知数 BOXPAREN、引き算検算 G4B4REFLECT の順に、既存の段階が実際に何を支援するかを照合する。特に strategy/1 と concept-bridges/3 は直接の代替に使わない。

## 学校での試用条件

実児童、管理対象Chromebook、授業中の自走と学習効果は未検証。学校のフィルターと別タブ、保存制限、無音・読み上げ、拡大、キー・タッチで確認する。特別支援学級の児童が教師の個別説明なしに短い1例を開始し、必要なら停止・別説明・中断再開を使い、練習の別問へ進めるかを観察する。箱の中と外、同じ印の数、1袋分と袋数を見分けられたか、どこで助けが必要かを匿名で記録する。教師が直接確認・支援付き・関連推定・保留を区別できることも合格条件とし、速さや視聴だけで判断しない。
