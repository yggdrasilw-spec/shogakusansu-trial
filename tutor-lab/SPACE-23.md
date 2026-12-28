# 第23便　平行・四角形・三角形の面積・直方体の体積

算数ステップ 8bd435d、ひとつずつ b427050 を基点に codex/lecture-23 で作成。ひとつずつ側の対応は c7ded56。4講義12例、各2表示で130場面。累計93講義279例、87/260概念。未着手160、直接接続不足13。未公開。変化・固定・ねらいは LECTURE-COVERAGE.tsv に記録。

## 見せる順序と教材の出所

- slideguide（G4LINEPAIR → parallel-shapes/4）　sonohoka の heikou_sakuzu.html で2枚目の定規を当て、スライダーで移動した。slideProgress の直角を保つ並進を再構成。水平、全体を14度傾けた例、右へ開く反例。別表示は直角にはかった幅を移す。傾斜を保つ操作は共通。児童の練習は点を選んで平行な線を引く。
- sidepairs（G4B2QUAD → parallel-shapes/6）　shikakukei_nakamawake.html の renderRulers、renderCheckMarks を確認。Chromeで向かい合う辺に定規を合わせた。講義では2組を順に写し、一端をそろえて重ねる。短い辺も重なる台形、2組重なる平行四辺形、0組の順。別表示では取り出した2本を離して向きを比較。
- tilehalf（G5B4AREA → polygon-area/4）　grade-five-measure.js の transform の2枚の頂点対応と、triangle_naikaku.html の updatePhase2 の図片移動を参照。元の内角教材が面積を説明するわけではない。第22便の pose22 で共通辺の中点を中心に半回転。別表示は高さで切り、左右の直角三角形をそれぞれ回す。底辺6cm、頂点を横にずらしても12cm²、高さを縮めると9cm²。高さの足が底辺の内側にある例に限定。練習で2枚目を実際に置く。
- buildbox（G5BOX → box-volume/3）　taiseki_koushiki.html のステップ進行と上向きキーで列・段を確認。cameraPoint、addCubeFaces の正射影と面描画を固定視点のSVGに簡略化。横3個のまま奥行きだけ変えた後、奥行きと高さを交換。別表示は柱を横に並べた壁を奥へ重ねる。前面だけの数と一段の個数を区別し、最後に長さと体積の単位を併記。

## 確認と統合

- ローカルChromeで4講義を実操作。lecture-review.cjs の全新規場面の静止画を確認。誤例の点Pを外し、作図の線を定規の辺に沿う区間から表示。半回転途中に図が切れる例を修正し3例の縮尺を統一。space-browser.cjs で320px幅、各遷移11時点の図の収まり、平行な辺の組数、面積の保存、段・列の数、練習先の最初の操作、戻りを検査。geometry-browser.cjs で前便123場面も合格。
- lecture-browser.cjs と group-browser.cjs は第23便を抽出して、入口、声、停止、復帰、別説明、例変更、通常練習を検証。声はローカル合成で52件追加。平行・離しても・18・平方の読みを修正。各講義から1件ずつ聴取。space-checkup.cjs で4系列とも回答画面に先出しせず、手がかりで保留した後に説明を開き、再読込と別問を確認。エンジン・採点・保存形式の変更なし。
- 既存89講義の定義は基点と同一。node lecture-check.cjs、node publish.cjs、node scripts/verify.mjs（281内容82,154行）、診断184試験、練習382試験に合格。実児童・実機・全音声の聴取・公開環境は未検証。
- 取り込み時はひとつずつの app.js の戻り4組と index.html の読込番号を最新に合わせて先に反映。算数ステップの prototype/checkup/ui.mjs と docs/checkup/ui.mjs は説明への4組を追加しただけ。現行診断を保ち、統合後に node tutor-lab/publish.cjs --write でマニフェストを再生成し、再検証する。
