# 第11便　目盛りと重さ

独立候補。算数ステップ f886b13、練習 c3249e6 が基点。今回4講義・12例、説明は各例2通りで計24経路111場面。累計45講義・129例、260概念中44概念に講義あり、203未着手、13直接接続不足。視聴では正誤を記録せず、位置と例・説明だけを保存。練習と独立確認は終了後に選べる。

## 場面と既存資産

|講義・概念|変えるものとそろえるもの|児童に見せる動きと別の表現|練習 → 確認|
|---|---|---|---|
|interval / me3-instrument|0〜40、20〜60、22000〜30000。常に5本の線で4区間|線の間を弧で一つずつ渡る。別の見方では両端の差を4つの同じ箱に分ける。最初の2例は両端が同じだけずれて増え方は同じ。|large-number/5 → s3-tick-step|
|offset / me3-length-measure|2〜5、4〜7、20〜50cm。3区間を保ち、最後に単位幅の値を変える|左端から進んだ分を着色。別の見方では伸ばさずに0へ移す。右端の数と長さを分ける。|measure-length/5 → tb-me3-length-measure|
|needle / me3-weight-measure|同じ向きで150gと300g。後2例は1区間50gで針の位置を変える|手前の大目盛りを囲み、4区間と必要な区間を弧でたどる。もう一方は該当部分を直線に広げ、固定した矢印まで読む。|weight/4 → tb-me3-weight-measure|
|kilo / me3-weight-gkg|1000g、1300g、2300g。100gを10個で1kg、後2例は300g残る|分銅を10個ずつまとめて同じ数を保つ。線では1000gごとに区切り、残りの3区間を示す。|weight/6 → s3-weight|

- ookii_kazu_lab.html の reviewNumberLineHTML、number-structure-data.js の line の区間数と差、measure-length-data.js の scale の両端と刻みの対応を講義用に描画。大きい数の初稿は練習冒頭と同じ答えだったため、講義では2000ずつに変更。
- omosa_lab.html の buildDialMarkup の大目盛りからの弧、piecesMark の等しいおもりの配列を参考にした。時計回りの角度は weight-app.js の練習と同じ150度から240度分、12区間。分銅と棒は前便の描画部品と移動処理を使用。既存の操作・採点は各練習に残した。
- 初稿で式にかかったはかりの両端ラベルを外に移し、針と目盛りを式から離した。分銅は上段だけを指して10個に見える問題を直し2段とも囲った。資料画像は作業ツリー隣の sansu-tutor-scenes-preview の wave11-*.png と film-*.png。

## ローカル確認

- lecture-review.cjs interval offset needle kilo で全111場面を描画して目視。fraction-layout.cjs は320px。scale-browser.cjs は390pxの実Chromeで前進・後退174遷移の各11時点を検査。針の向き、帯の移動、分銅の数と重なり、文字同士、途中切替の残留を点検。静止時の図も確認。
- lecture-browser.cjs は冒頭の既存経路と追加4講義を実施。別例・別説明、途中再読込、練習と帰路。数直線で数値入力後に印を付けて戻す、長さのカーソルを進めて戻す、針の目盛りをたどって消す、kg交換と取消。タッチとキー操作。group-browser.cjs で冒頭の音声再生イベント・次場面・前提や再読込からの復帰・各確認先。lecture-result.cjs で単発保留・複数文脈と診断復帰、594音声のデコード。新規53本は既存のローカル合成。
- f886b13の41講義957場面は図・字幕・発話データ一致。lecture-check.cjs 247経路1068場面。scripts/verify.mjs 923リンク・921段階、281内容82154行。診断137件、練習379件合格。診断と原問題データは無変更。実児童・学校実機・支援機器・全音声の聴取・実際の学習効果・公開配信は未検証。

## 次の統合と制作

公開保留。練習 codex/lecture-eleven-return の 464d1e3（戻り許可4組と読込番号22）、次に算数ステップ codex/lecture-eleven の先端1件。読込番号が他で使用済みなら番号とプレビュー用除去対象を更新。manifest競合時は最新統合先を基に node tutor-lab/publish.cjs --write でローカル再生成。LECTURE_PRACTICE_ROOT を統合後の練習に向けて往復を再確認。

次候補は n2-unit-ten-hundred-thousand（tb-n2-unit-ten-hundred-thousand）。既存bundleは一から十。次は十の束9本・10本・12本を対比し、交換できる分だけ百の板にして十2本が残る意味を示す。ポートフォリオ #21 kuraidorihyo.html の setBundleMode / checkAutoCarry を参照し、実操作は既存 #place/2 に接続する。今回は候補の記録まで。
