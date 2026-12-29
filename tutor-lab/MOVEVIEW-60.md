# 第60便　見当と数のうごき

第59便の算数ステップ 16886d3、ひとつずつ 11e2c7e を親にした独立候補。講義の進み具合は採点に使わない。ひとつずつは復帰用の3組とキャッシュ更新のみ。問題とDBは変更しない。統合時は先行の地図・診断・練習変更を保ち、最新の目次とマニフェスト、island-links、teacher-demo を再生成する。

## 図が伝える内容

* ADDEST / nearsum / #g2-add-estimate/1。22＋13、28＋13、28＋16。片方ずつ替え、各数を近い十に置き換えてから足す。点から左右の十までの距離、または十ますの最後の列を消す・補う動作で示す。見当と実際の和を並べて結ぶ。ookii_kazu_lab.html の miniConceptLineHTML の比例配置と g2-activities-app.js の operationBoard を参照。ちょうど中間の丸め規則は扱わない。
* G3B3EXPR / readmove / #grade-three-operations/2。6＋3、6−3、9−4。枠の中の玉だけを数え、入れた玉と外に出した玉を区別。別図では●から▲まで目盛りの間を進む順に示す。始点や終点の数を移動量と混同した時に使う。memoori_tantei.html の getTickValue、drawHintGuideLine の等間隔と矢印、grade-three-operation-model.js の expression に対応。
* G3B3UNDO / rewindtwo / #grade-three-operations/1。6から＋3と−2、−3と＋2、＋3と−3。玉の出し入れを順に見せ、最後の変化から取り消す。別図は grade-three-operation-model.js の undo と同じ左から右の時間順で、逆向きの矢印と符号を下段に追加。増減が打ち消し合っても途中は9。数直線と違い、図の右が大きいとは限らない。

## 確認

各3例×2説明型×5コマ。例切替は見ていた段階を保持。Chromeで moveview-browser.cjs（320×640、90コマの図と量、移動時の重なり、見本、続く2問、リロード、練習復帰、総チェック）、moveview-keyboard.cjs（1366×768、動き低減、再開）、moveview-checkup.cjs（総チェックで保留、講義、元の内容の別問）を確認。LECTURE_PRACTICE_ROOT は対応するひとつずつ作業ツリーを指定。地図は island-browser.mjs --published をローカルで検証。音声は既存のローカル音声生成と再生・中断・復帰を確認し、28の読みと助詞を音素列で再確認。全音声の聴取は未実施。

練習担当へ。320px幅で既存の #g2-add-estimate/1 の見本の2項目が途中改行でつながって見える。各数を1行ずつ分ける改善余地あり。内容・操作は維持。

学校での確認は未実施。管理Chromebookの音声制限・URL許可・別タブ・再開を確認し、1回3〜5分、先生の口頭指示なしで一つの見本から練習へ移れるか観察する。無音時も、見当と答えを分ける、目盛りの間を数える、最後の変化を先に取り消す様子をそれぞれ見る。支援を受けた操作と別問での自力成功、未観察を区別。所要時間や視聴だけで判断しない。
