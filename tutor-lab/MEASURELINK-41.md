# 第41便　長さと水の量を、単位を変えて見る

第40便 7ade4ff / 12e3647 の直後に適用。練習側は app.js の戻り先4件と index.html の読込番号のみ。並行変更があれば登録を両方残して番号を更新し、算数ステップの manifest は統合後に再生成する。DB・診断本体・採点・履歴形式に変更なし。

|診断・講義|何を見せるか|練習と確認した操作|
|---|---|---|
|UNITFIT / metreeye|90、180、220cm相当。左端に1mを当て、2本より少し短い場合も少し長い場合も約2m。別表示では数直線上の両隣までを比較。|long-length/1　1mを選択、帯を置き確認|
|G3B3METRIC / sameedge|4cmと40mmを往復し、2mは10cm刻みの図で読む。長さを変えず目盛りを増やす。別表示で10本ずつの組にする。|grade-three-operations/3　見本の演算と数値を6操作なぞる|
|G3B2KM / roadkm|1200、2000、2050m。100m刻みの道と1000m札。最後の50mは100mの半分を拡大で示す。|measure-length/6　1kmを交換し、1000を入力|
|CAPCAL / watertrade|8＋2、8＋5、13−5（dL）。小ます10杯と大ます1杯は等面積。別表示はLとdLの欄で交換。|water/5　1Lと1dLを移す、交換し4L3dLを入力|

既存のものさしの拡大、長さの加減の単位別移動、かさ計算の部屋分けをローカルChromeで確認。monosashi/index.html の buildRulerSvg と animateRulerTo、sonohoka/nagasa-tashi-hiki.html の animateCombine と unitAddParts、sonohoka/kasa_keisan.html の buildStepPlan のまとまり・交換条件を参照。講義内は lessonRule、spanMark、endGuide、vessel、litreParts を再利用。原資料は小2の長さの単位・水のかさ、小3の長さの測り方の代表ページで、基点、まとまりと端数、単位を戻す順を照合。原資料の画像と文面は収録しない。

- measurelink-browser.cjs で320px幅、4×3例×2表示×5コマ。動作中のはみ出し、最終位置のラベル干渉、目盛り、液量、練習操作、最終コマ復帰、総チェックへの戻りを確認。
- measurelink-checkup.cjs で総チェックの保留、説明、再読込、別問の経路を確認。最終コマ入口は final-practice-browser.cjs で390×640の ten と boxstory を再確認。
- 実画面レビューで小ますの初期残量と結果の混同、取り分けた水のラベル、目盛りの単位位置、50mの補足図と式の間隔を修正。音声は4講義の再生・切替・復帰と各1本の聞き取り。全音声の聞き取り、実児童、実機タッチ、学校端末での評価は未実施。
- 165講義498例、159概念。残りは未着手92、直接接続不足9。全講義の自動検査は985通り4773コマ。既存の講義すべてを目視で再点検した数ではない。
