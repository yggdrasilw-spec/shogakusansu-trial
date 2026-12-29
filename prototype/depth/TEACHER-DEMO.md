# 教員向けデモの配信

入口は `/shogakusansu-trial/teacher-demo/`。GitHub Pages のURLは <https://yggdrasilw-spec.github.io/shogakusansu-trial/teacher-demo/>。教師試用用の直リンクで、認証は付いていない。検索向けの索引指定と、児童用のトップや総チェックからのリンクを分ける。

`node tutor-lab/preview.cjs` を起動すると、<http://127.0.0.1:4179/shogakusansu-trial/teacher-demo/> で同じ配信ファイルを試せる。起動したWindows端末から開く。

- `node scripts/teacher-demo.mjs` で `docs/teacher-demo/` の入口と試作画面を更新する。問題・採点・図は検証したスナップショットを保持する。問題スナップショットを差し替える際は `--refresh-bank` を付ける。
- `node scripts/teacher-demo.mjs --check` で試作のファイル構成とハッシュを照合する。既存の教材は従来の `docs/manifest.json` に照合し、独立して検証済みの試作だけ別に管理する。
- `node --test prototype/depth/test.mjs prototype/depth/grade-test.mjs prototype/depth/early-test.mjs prototype/depth/upper-test.mjs` が試作の機械判定。 `node prototype/depth/browser.mjs --published` は、配信対象の実ファイルを使うPlaywrightの回帰。小1・小2は `node prototype/depth/early-browser.mjs --published`、小4・小6は `node prototype/depth/upper-browser.mjs --published`。既設のPlaywrightとChromeを使う。
- `node scripts/ui-regression.cjs --mode smoke --route teacher-demo-grades` で入口から6学年を開き、正誤画面の再開、保留と記録分離を確認する。
- 全学年の試作と、独立した小3の混合文章題はそれぞれ `step:teacher-depth:` の保存キーを使い、本番の保存領域を参照しない。これはブラウザ内での記録分離であり、共有プロファイルでの閲覧防止やログイン認証ではない。
- 「考え方を確かめる追加問題」は教員用の独立した点検入口。2問目は直前の解説を見た後の問題として扱う。回答と再開状態は同じタブに限って保存する。検証は `node prototype/depth/neutral-browser.mjs`。
- 学校での試用と端末の受入条件は [学校試用](SCHOOL.md) と [敵対的レビュー](ADVERSARIAL.md) に記載。発話文字列のテストと実機での聴取は別に評価する。

### 5問で区切る診断と学びの地図（公開前の統合候補）

既存6学年の入口の近くから独立試作を開ける。5件は区切りで、見た領域・直接回答・保留・未出題を区別する。地図の関係線と教材リンクは算数DBと現行の講義・練習登録に従う。実児童による校正は未実施。教員向け配信では本番履歴の読み込みを無効にし、試作の保存キーを分ける。ローカル検証用の任意取り込みは読み取り専用。

- node prototype/depth/island-build.mjs --write で実際の登録表と配信HTMLから地図のリンクを再生成。
- node --test prototype/depth/choice-acceptance.test.mjs prototype/depth/choice-acceptance.browser.mjs でローカル試作に対する独立の受入試験。
- node scripts/ui-regression.cjs --mode smoke --route teacher-demo-choice で配信用入口から記録分離・正答音・保留・地図を確認。
