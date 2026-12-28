# 第15便　ひっ算のしくみ

算数ステップ 04296c5 とひとつずつ d5ac93b から codex/lecture-15 に分岐。4講義、12例、24経路、162場面、68音声を追加。計61講義・177例。加減は同一概念を扱うため、講義あり59、未着手188、直接接続不足13。1つの側面に講義があることを示す集計。

## 何が変わっても同じか

|場面と概念|変えるもの|そろえるものと気づき|練習 ／ 確認|
|---|---|---|---|
|addpen　o2-addsub-column|27＋15、27＋13、27＋12|十の束の数を固定。ばらが12、10、9なら十への移動と一の位の0はどう変わるか。|prep/2 ／ s2-add-column|
|subpen　o2-addsub-column|42−17、40−17、140−70|左の1まとまりを右の10まとまりに交換。0からでも、百から十でも同じ。|column/7 ／ s2-sub-column|
|mulpen　o3-mul-column|16、15、14をそれぞれ2倍|2組のばらからできた十の1本はもう一度倍にしない。十をかけた後に足す。|written-multiply/3 ／ s3-mul-carry|
|divpen　o4-div-column|52、54、53をそれぞれ2人に分ける|5本の十を配るといつも1本残る。ほどいて次の数字を下ろすと12、14、13。最後だけ1個余る。|division-column/3 ／ s4-div-column|

基本は束とばらを動かし、別説明は数のカードで分解・合成を追う。右の筆算の列は固定。同じ計算を別の表し方で再生できる。講義側の記録は再生位置のみ。採点や正答履歴を追加しない。確認先は既存の単元、総チェックから来た場合は総チェックにも戻れる。診断の自動推薦条件は変更しない。

## 既存教具で確かめたこと

- suji-ninshiki 8d1f63b の加減各3例を setProblem から実行。tashizan_hissan.html と hikizan_hissan.html の buildSteps が作る一から十の順、位の色、束の交換、補助数字を採用。手書き問題 tashi_hiki_hissan_tegakimondai.html では補助欄と答え欄の位置を確認。原アプリの入力や採点、演出待ちは持ち込まない。
- kakezan.html の自由練習から3式を設定。advanceStep と updateHints の注目桁、入力順を確認。3nen_kakezan_hissan.html の第4場面で18×4の部分積と繰り上げの関係を見た。導入では十へ移す束が最大1本になる例に限定。
- #52 warizan_renshu_hint.html の5-2を実行。既存 genLevel5_2 と genLevel5_3 に乱数の代わりに指定値を渡し3例を再現。inputCellsForHissanStep と hissanConceptHint の立てる・かける・ひく・おろすを桁と対応させた。#10 sonohoka/warizan-hissan.html は4年生の循環表示と記入枠を参照。仮商修正・消しゴム・小数点は別の学習目標で今回は対象外。
- 実行時は講義の既存の図形・移動・音声・停止・復帰を再利用。外部ページを読み込まない。pencil-browser.cjs で練習側の PrepData.problem、ColumnArithmetic.analyze、WrittenMultiplyData.phases、GradeFourDivision.calculate を直接呼び出して図や答えと照合する。

## レビュー・引継ぎ

初稿でわり算の棒とばらの重なり、ひき算の結果に古い30カードが残る問題、積の枠が移動中に右へ出る問題を修正。9個と10の束の間隔を区別。8・10本・1この読みも修正。図と字幕の一覧を目視し、改稿後の主要箇所を再確認。

- lecture-check.cjs は343経路1,562場面。旧57講義の1,400場面は生成結果が一致。pencil-browser.cjs は320幅で新162場面と順逆276遷移を各11時点で検査。音声68本をChromeでデコードし6本試聴。
- Chrome 320、390、768、1366幅。入口から新4講義を抽出し、別例、説明変更、再開、前提へ戻る、音声、練習往復、確認先を検証。タッチとキーで十の束づくり、百の交換、26×3の18個から10個を選んで取り消し、わり算の見本をなぞって別問のヒントを開く操作まで。ローカルの sansu-tutor-scenes-preview に actual15-*、film-marked-*、layout15-*、voice15.wav。
- 診断143、練習379試験、scripts/verify.mjs の281内容82,154行に合格。実児童・学校実機・支援機器・全音声の聴取・学習効果は未検証。特にわり算の練習で見本の後に3桁の問題へ移る負荷は要観察。
- 公開保留。ひとつずつ 5d24479 の帰路を先に統合。競合時は app.js の既存経路を保持し読込番号を index.html と tools/build-preview.cjs で合わせる。算数ステップの最新 manifest を基に node tutor-lab/publish.cjs --write で再生成し、LECTURE_PRACTICE_ROOT を統合先に向けて再検証する。
