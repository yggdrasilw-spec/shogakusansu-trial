# 第21便　同じ一つ分から計算へ

第20便の 2960c59 / 2642169 に追加。両リポジトリで第20便 → 第21便の順。ひとつずつ側は往復許可4経路とキャッシュ更新。算数ステップの診断差分は支援選択後の4リンクだけ。採点・保存形式・出題は不変。統合先に変更があれば manifest を再生成する。

## 見る場面と使った教具

sonohoka のローカル参照 b39daba2c を Chrome で確認。第20便までの等値、比較、約分、通分とは別に、整数倍・等分・乗法の混合計算と分配を扱う。各例で変える量、そろえる量、気づきと正規IDは LECTURE-COVERAGE.tsv に記録。

* repeatfrac → fraction-multiply/3。bunsuu_master5.html の drawBarSVG、barCells の1ごとの境界と等幅の切れを利用。5分の2を2本、3本、8分の3を4本。1mをこえても目盛りを変えない。数直線には既存 integerHop の軌道を使用。
* sharefrac → fraction-divide/2。fraction-operations-app.js の divideBoard の色の端と yakubun.html の帯を再構成。5分の4、5分の3を2人、3分の2を3人で。色全体の等分と、各切れから一人分ずつ集める見方を対応させる。取り出した位置を白抜きに修正。
* blendfrac → fraction-multiply/6。bunsu_shosu_seisu.html の小数と分数の同位置対応、bunsuu_master5.html の svgDots の等しい組を0.1のタイルで示す。0.6、0.9、1.2、1と1/2のそれぞれの3分の2。3組のうち2組と、30マスを1とする方眼。目視後に1未満でも30マスの枠を残し、移動は縦横を分けた。4例目は練習冒頭の帯分数を仮分数に直す段階への橋渡し。混合除法は対象外。
* splitprod → fraction-distributive/1。kakezan_wakeyou.html の renderLaw と lawReverse で切る位置を動かし、一つの積と二つの積を往復する動きを確認。grade6-distributive.js の共通の高さを下から塗る図に応用した。逆向きは同じ水量のコップ。幅2と3、3と2、1と3を使い、左右で同じ高さを保つ。

## ローカル確認

- lecture-check.cjs と publish.cjs。85講義254例、79/260概念。講義は回答不要。独立確認の記録を増やさない。
- fraction-step-browser.cjs。Chrome 320px。13例×2表示で131場面の切替と画面内配置、動作中11時点、各教材の量や式を確認。練習で分数入力、等分数の変更、帯分数の変換、境界線の挿入から講義へ戻る。
- fraction-step-checkup.cjs。G6FMULINT、G6FDIVINT、G6MIX、G6FRULE の各入口で支援保留、講義別タブ、再読込、保留保存、別問を確認。出題中に講義リンクは出さない。
- lecture-browser.cjs と group-browser.cjs は新4件を抽出。目次、音声再生、一時停止と復帰、別説明、練習とトピック。lecture-review.cjs の全新規場面を画像で確認し修正後に主要場面を再確認。音声は4例を聴取。全音声の発音と実児童・学校端末の評価は未実施。
- 診断169試験、練習データとDBリンク382試験、verify.mjs 281内容82,154行。公開作業なし。
