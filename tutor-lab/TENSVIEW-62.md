# 第62便　十のまとまりと計算

第61便 818577a / 940d971 に続く独立候補。248講義748例。台帳は講義あり242、未着手14、直接接続不足4。第61便の後に統合し、最新の地図、診断と練習変更を残した上で目次、マニフェスト、island-links と teacher-demo を再生成する。練習側は3経路の復帰許可とキャッシュ更新のみ。得点、履歴、DBは変更しない。

## 例と練習

* SHIFT / tenshift / #multiply/9。13、23、20の10倍。sonohoka/10bai.html の buildStepsMultiply と整数の位を移す操作、multiply-app.js の placeBoard を参照。縦の1組が10列になったら横にまとめ直す。表では百へ移る数字、十へ移る数字、空いた一の位に書く0を区別。20では二つの0の由来が異なる。小数講義 growten の小数点表示は扱わない。
* G3B3EST / betweenprod / #grade-three-operations/4。24×2、27×2、27×3。ookii_kazu_lab.html の miniConceptLineHTML と grade-three-operation-model.js の estimate を参照。具体的な数の左右の十を探す。上下の数直線で同じ場所が同じ倍になることを見せる。帯では短い・元・長いを同じ本数つなぐ。整数が隣り合う十の間にある場合で両端を含めない。概数区間の上下限を扱う twobounds とは区別。
* G4B2DIVPROP / unitquot / #division-column/11。80÷40、90÷40、900÷400。waru_zero_keshi.html の group、renderChips、restore の流れと grade-four-division.js の invariant を参照。4束を囲み、2組とれたあとに残った1束が10か100かを強調する。式では両数を同じ数でわり、商はそのまま、余りの単位だけを戻す。

## 確認と学校での試用

Chromeのローカル配信で tensview-browser.cjs、tensview-keyboard.cjs、tensview-checkup.cjs。3例×2表示×各5コマ。図の数と量、帯の比、商と余りを照合する。練習で位の数字を押す、目盛りを動かす、商と余りを入力する。総チェックの手がかり経由は保留を保ち再開後は別問へ。見た回数は習得に使わない。

管理端末で1回3〜5分。音声を止めた状態でも補足なしで練習へ行けるか、タッチとキーの両方で別例や再開を使えるかを確認。20の0をどこに移すか、左右の十の両方に同じ数をかけるか、余り1束を元の量に戻せるかを別問で観察。手本・援助・保留・自力を区別し、先生は促した操作も記録する。校内ネットワーク、学校実機、実児童、全音声の聴取は未確認。
