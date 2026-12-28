# 第5便　どこまでが一つ分か

公開前の独立候補。算数ステップ d8ea67f、ひとつずつ 3cffd5a を基点にした。講義は自動再生と手動送りを選べる。視聴と自力の正答を区別する。講義が終わっても練習と確認は任意。診断からの自動推薦は増やしていない。

前便「分数の 一つ分」を前提に、小3の大小と加法、小4の等価を扱う。3概念に各3例と各2通りの見方。66場面、ローカル合成41音声を追加。累計21講義、57例、103通り、438場面、274音声。260概念中、講義あり20、未着手227、練習への直接接続不足13。一側面を説明できることだけを集計した。

| 入口とDB概念 | 変えるもの | そろえるものと気づき | 別の説明が役立つ場面 | 練習先 → 算数ステップの確認先 |
|---|---|---|---|---|
| #watch/farther　f3-frac-comparable | 上を1/5、4/5、3/5にする | 1の長さ、始点、下の3/5を固定。先が左、右、重なる順に、分子だけで比べられる条件を見る | 帯全体を見てしまうときは0からの歩数と終点を比べる | fraction-three/5 → tb-f3-frac-comparable |
| #watch/join　f3-frac-addsub | 1＋2、2＋1、2＋4個分 | 一切れはいつも1/6。順番を入れ替えて同じ端に届き、6切れでちょうど1になる | 分母まで足したときは、歩幅を保ったまま続きを進む。今回は加法のみ | fraction-three/7 → c-same |
| #watch/redivide　f4-equivalent-frac | 1/3を2/6、3/9へ。次は2/3を6/9へ | もとの1と色の端を固定。白い所も同じように仕切る。数が増えても色の部分は増えない | 切れ数に引かれるときは、紙に横線を足して面積を見る | g4-fraction-build/1 → tb-f4-equivalent-frac |

## 資産と修正の根拠

- 算数DBの hard 辺は f3-unit-frac から大小・加減、大小から等価へ。台帳は coverage.cjs で再生成。sonohoka@91042e91d の app-87 の nl、app-99 の cv、tape、nline を参照し、等間隔・固定端・全区画の細分を使用。app-97 の異分母用の計算は持ち込まず、既存講義の小片移動と unitFraction、revealAt、数えた物のID、視聴位置、Mei のローカル生成を再利用した。ひとつずつの DecimalFractionData、newUnits の初手とは数値を分けた。
- P2 たし算の移動中に下の一片が先に置いた一片を隠し得た。下の段で先に横へ動かした後に上へ移す。fraction-browser.cjs で各例21時点を検査。数直線の上に重複していた式は歩数に変更。
- P2 仕切りの途中で新しい等分数と元の分数が並んだ。ここは端だけに注目させ、個数、等式の順で提示。320pxで9分の6が分断される点を修正。読みの「したは」を助詞の発音に調整した。
- せいり、かさ、診断、通常問題、既存音声の上書きなし。視聴の新規採点、外部送信、課金APIなし。

## 手元での再現と引き継ぎ

1. 同じPCの C:/Users/user/sansu-lecture-five と sansu-lecture-five-return を使用。node tutor-lab/preview.cjs のサーバーを用いる各試験では環境変数 LECTURE_PRACTICE_ROOT に練習の作業ツリーを指定する。親フォルダーにある sansu-tutor-scenes-preview に画像を保存。Playwright と Chrome 使用。
2. lecture-check.cjs で図・符号・式・数量保存・音声表を検査。lecture-review.cjs farther join redivide で全場面を描画。wave5-*.png を目視。fraction-layout.cjs で320pxの66場面を検査。five-final-*.png、film-marked-*.png、motion-*.png を参照。
3. lecture-browser.cjs はトップから全21講義と練習往復。新規3件で記号選択、帯の印、4等分した下の帯に2片を置く操作を確認。collection-links.cjs は前提への寄り道からの復帰と確認先13件。fraction-browser.cjs は戻る・やり直し・別説明・再読込・練習からの復帰。measures-browser.cjs に各新IDを渡し、両説明型の代表6例23場面で実再生開始・終了と字幕を照合。lecture-result.cjs は274音声デコードと既存診断からの分岐を確認。
4. 診断125試験、ひとつずつ379試験、通常281内容82,154行を確認。実児童、学校端末実機、支援技術、全音声の聴取評価、公開サイトは未確認。
5. 統合時は練習側 codex/lecture-five-return の 153b9dd を先に反映。app.js の帰路3件と読込番号16、プレビュー用の番号除去のみ。並行変更があれば新しい読込番号を採用する。次に codex/lecture-five を反映。最新版の docs/manifest.json を基に node tutor-lab/publish.cjs --write でローカルに再生成し、node scripts/verify.mjs と往復を再確認する。同コマンドによる配信はない。
