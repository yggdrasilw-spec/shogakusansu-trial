// Local authoring audit. Pass the inventory, DB and practice folders in that order.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const resolve=p=>path.resolve(__dirname,p)
const [inventory,db,practice]=process.argv.slice(2).concat([])
const source=inventory||resolve('../../sansu-tutor-design')
const table=f=>{
 const [head,...rows]=fs.readFileSync(f,'utf8').replace(/^\ufeff/,'').trimEnd().split(/\r?\n/).map(r=>r.split('\t'))
 return rows.map(row=>Object.fromEntries(head.map((h,i)=>[h,row[i]||''])))
}
const read=n=>table(path.join(source,fs.readdirSync(source).find(f=>f.startsWith(n+'-')&&f.endsWith('.tsv'))))
const original=read('01'),units=read('02'),cards=read('03')
const shows=require('./lecture-data.js')
const graph=require(path.resolve(db||resolve('../../sansu-title-sync-db'),'concept-map/index.json'))
const {exerciseSteps}=require(path.resolve(practice||resolve('../../sansu-lecture-thirteen-return'),'db-links.js'))
const worked=table(resolve('../WORKED-EXAMPLE-ASSETS.tsv'))
const ids=graph.nodes.filter(n=>n.active&&n.kind==='concept').map(n=>n.id)
assert.deepEqual(ids.sort(),original.map(r=>r.概念ID).sort())
assert.deepEqual([ids.length,exerciseSteps.length,worked.length,cards.length,units.length],[260,921,281,114,112])
const plans={
 parity:'0を除外→2×0と余り0',multiple:'0も数える→最初の着地が正の1番目',divisor:'商を約数と呼ぶ→試した幅と余りを分離',greatest:'一方だけ割れる→上下をそろえて比較',
 hundred:'9本でも交換する時は空き枠を見る。12本すべてが消える時は10のカードを2枚残す',
 emptyplace:'0を詰める時は表。5と50を混同したら数字を右端でそろえて重ねる',
 hundredrest:'百の箱の数が全体と思う時は箱の外も集める。残りの十を落とす時は線の端を拡大',
 thousand:'千を百の1枚とみる時は百10枚を1組に。残りの位置は位の表で照合',
 interval:'線を数える時は隙間を塗る。出発点を含める時は差を箱に分ける',
 offset:'右端の数字だけ読む時は0に動かす。1目盛りが1cmと思う時は各区間をたどる',
 needle:'針が近い数字を選ぶ時は手前の大目盛りからたどる。弧が難しければ直線に広げる',
 kilo:'桁だけで決める時は100gずつ集める。端数が消える時は線の残りを見る',
 pace:'つなぎ目が重なる時はこま1つで右端の印を残しながら測る',
 patch:'横幅だけで決める時は1枚ずつ組にする。形が違って迷う時は1枚をずらす',
 squareunit:'囲いの長さを数える時は中を埋める。欠けも数える時は色のますを外して並べる',
 rectangle:'たてと横を足す時は各段を埋める。向きで変わると思う時は縦の組でも数える',
 align:'右に出た帯を長いと思う時は左をそろえる。壁に順番に当てて左端でも確認',
 copy:'紙そのものと印の間の長さを混同した時は棚と等長のひもに切り替える',
 centimetre:'線の本数を数える時は1cmのこまを隙間なく並べる',
 millimetre:'余りもcmと読む時は1mm幅を10個ずつまとめて残った個数を見る',
 hands:'長い針の6を時と読む時は針を一本ずつに分け、何時と何分を別々に示す',
 hours:'分針が12に戻ると0分と考える時は、15分ずつ帯をつなぎ経過した分を残す',
 seconds:'長針と秒針の1周を混同したら、1秒1個の点を10個ずつ数え、60秒分を枠でまとめる',
 elapsed:'時刻の数字をそのまま引く時は、10時で分けた2区間を直線でたどる',
 integers:'分母だけ変えた時は1枚分の小片を数えてから2枚へ。枚数と個数を混同したら歩幅へ',
 reduce:'分子だけを割る時は白い部分も含めて組にする。端数が見えづらければ縦の列でまとめる',
 common:'分母をかければ最小と思う時は両方の正の倍数の最初の一致を見る',
 order:'分母の大きさや分子だけで比べる時は、目印と同じ位置まで何歩か比べる',
 milli:'単位を変えると量も変わると考える時は同じ水面へ。目盛りで迷えば100 mLの杯数へ',
 tenths:'0.1の1が何を表すか迷う時は1 Lの10等分へ。単位換算が負担なら1 mのテープに切替',
 parts:'取った数と等分数を混同したら1枚から一つ分へ。幅だけに着目するときは円に切替',
 ribbon:'目盛りの値を長さにした時は、端を0に合わせるか両端の間を歩く',
 boundary:'分子＝分母を真分数とした時は1枚の枠と数直線の1を重ねる',
 unbundle:'整数部分をそのまま足す時は、1枚の区切りと一歩をそろえる',
 quotient:'枚数と人数を逆にした時は、一切れの幅と集める数を見る。容器も使う',
 farther:'数える幅をそろえずに比べる時は0から等しい歩幅で進む',
 join:'分母も足す時は一定の幅の切れ端から同じ歩幅のジャンプへ',
 redivide:'個数が増えて量も増えたと思う時は面積を固定して横線を足す',
 point:'線を数える時は0からの間隔を足跡で示す。点が読みにくければ帯の端へ',
 pour:'水面の高さに引かれる→同じ容器に移す。差が読みづらければ同じ小さいコップで対にする',
 litre:'1Lと10dLを別の量と考える→同じ水面のまま式を切替。目盛りから迷えば10杯の枠へ',
 mean:'0と未記録が混じる→移し先のある日を確認。割る数で迷うときは日別の数から合計へ',
 together:'種類の変わり目で数え直す→初めの数を札に残す。数詞から迷うときは「かぞえる」へ',
 packs:'組の数と全部の個数の混同→同じ長さの跳びと端数の1歩を対比',
 times:'1皿分と皿の数の混同→テープの長さと本数を見分ける。まとめ方からならボタンへ',
 match:'同じりんごの１対１から大小へ。印の重複や抜けに注目',
 count:'数詞だけを唱えるとき。指した実を囲い最後に全体を示す',
 compare:'列の長さで迷う→果物を結ぶ。一対一に直接正答あり→同じ大きさの積み木で高さを対比',
 bundle:'14の1を1本と読むとき。ひもで束ねて十の位へ',
 ten:'あといくつで迷うとき。空きに重ねる',
 carry:'分け方で迷う→十枠。補数は分かるが出発点も数える→数直線で移動を数える（手動）',
 division:'割る数の意味で迷うとき。配る先と１組の個数を入れ替えて対照',
 fraction:'分母も足す→帯。通分に直接正答あり→同じ大きさの紙をますに分けて面積を保つ'
}
const variations={
 parity:['6個、7個、0個','2個ずつの組','余りがなければ0も偶数'],
 multiple:['3個を3組→4組、4個を3組','1組分ずつ増やす','同じ12でも正の倍数としての順番が変わる'],
 divisor:['3個、5個、4個ずつ','全体は12個','5個ずつのときだけ2個余る'],
 greatest:['下の数12、10、9','上は8。上下を同じ幅で区切る','両方を割り切る最大の幅は4、2、1'],
 hundred:['十の棒9本・10本・12本','1本が10。百の板の幅は10本分','9本では足りず、10本で百。12本なら十2本が残る'],
 emptyplace:['235・205・250','百は2。後2例の5は一と十で位置を変更','ない位に0を書くと5と50を区別できる'],
 hundredrest:['312・412・402','初めは残り12を保ち、次は百4箱を保つ','百の数と、百に満たない残りを合わせて全体になる'],
 thousand:['1023・1203・2203','千の右は3桁。後2例は残り203','千と残りを分け、23と203の空位を保つ'],
 interval:['0→40、20→60、22000→30000','端から端まで4区間。初めの2例は差40','5本の線の間は4つ。両端の差を間の数で割る'],
 offset:['2→5、4→7、20→50cm','最初の2例は同じ帯をずらす。各例とも3区間','右端の値から左端を除く。区間の長さも確かめる'],
 needle:['1区間25gから50g、次に針を6番目から9番目へ','大目盛りの間に4区間。初めの2例は同じ針の位置','針の向きが同じでも目盛りの値で重さが変わる'],
 kilo:['1000g、1300g、2300g','100gが10個で1kg。後2例は残り300g','1000gのまとまりだけをkgで読む'],
 pace:['同じこまで3個分から4個分へ。最後だけ大きいこま3個分','各例では同じ幅を隙間なく置く。後2例の帯の長さは同じ','こまの幅が変わると同じ長さでも個数が変わる'],
 patch:['右の色を4、5、6ますと増やす','左は5ます。左右とも同じ一辺で、白は除く','1枚ずつ対応させた余りが広さの差。並べ替えでも比較できる'],
 squareunit:['1段、2段で右上なし、2段で欠けなし','1辺が1cmの正方形。横幅3cm','面積は色のついた1cm²の個数。白い部分は含まない'],
 rectangle:['横3×縦2、横4×縦2、横2×縦4','1ますが1cm²。後2例は辺の長さを交換','一段の個数と段数の積。縦と横のどちらでまとめても同じ面積'],
 align:['上が長い、下が長い、同じ長さ','太さと初期位置。滑らせても長さは変わらない','片端をそろえて初めて反対側の出方で比べられる'],
 copy:['上が短い、長い、同じ','棚の位置を固定。上の棚の両端の間隔を保つ','離れていても写し取った長さを比べられる'],
 centimetre:['2、3、4cm。0のずれを左右に変える','1cmの区間の幅とテープの左端','0は道具の端より内側。線の間を数える'],
 millimetre:['10、13、23mm','1cmは10mm。後の2例は余りが3mm','1cmの個数とその先の1mmの個数を分ける'],
 hands:['2時、2時半、11時半','時計の向きと針の長さ。後の2例は30分','半の短針は次の数字との間。まだ次の時ではない'],
 hours:['60分、75分、135分','1周は60分。後の2例は残り15分','長針が同じ位置でも周回数で時間が異なる'],
 seconds:['60秒、68秒、2分8秒','1周は60秒。後の2例は残り8秒','1分を60秒に戻して残りを加える'],
 elapsed:['出発を9時50分、45分、47分と変える','10時ちょうどの境と到着10時10分。1分あたりの幅','変わるのは10時までの分数。境の前後を足す'],
 integers:['1枚から2枚、半分から3等分へ','1枚の幅を固定し、全ての枚を同じ幅に切る','1に分母と同じ数の小片。整数×分母が分子'],
 reduce:['2/6、3/6、4/8','全体と色の広さを保ち、2個ずつ、または3個ずつ組にする','分子も分母も同じ数で割る。もう一度まとめられる場合もある'],
 common:['分母2と3、2と4、4と6','同じ1と元の切れ目を保つ。正の倍数を小さい順に見る','分母の積より小さくてもそろう。分子と分母はそれぞれ同じ倍数にする'],
 order:['下の帯だけ1/6、2/6、3/6','同じ長さの1、上は1/3。0から測る','同じ幅で数えると長短も等しさも見える'],
 milli:['1→5→10 dL','1杯100 mLと同じます。読み替え中は水面を固定','1 dLと100 mLは同じ量。10杯で1 Lと1000 mL'],
 tenths:['1→4→10こ','一つ分は1を10等分した0.1。ますまたはテープ','0.1が4こで0.4。10こ集めると1に戻る'],
 parts:['1/4→3/4→3/5','初めは4等分、次は取る数3。全体は同じ紙1枚','下は全体の等分数、上はその何個分か。3個でも一つ分が違えば量は変わる'],
 ribbon:['左端を0から2区間目へ。次にリボンを1区間伸ばす','1 mを5等分した一つ分','右端の位置が変わっても長さは両端の間の数で決まる'],
 boundary:['1/4が3、4、5個','1枚の幅と4等分した一つ分','1と同じ4/4から仮分数。5/4を帯分数でも表し、量と書き方の名前を区別する'],
 unbundle:['余りを1片から2片へ、次に板を1枚から2枚へ','1枚が1/3の3片','小片に換えた数と残りを合わせると同じ量の仮分数になる'],
 quotient:['1枚を2人、3枚を2人、3枚を4人。水も同じ数','1枚または1 Lを全員に等しく配る','一つを人数で分けると分母が、もとの数で一人分の分子が決まる'],
 farther:['上だけ1、4、3個分','同じ長さを5等分。下は3/5','同じ一つ分なら、端が遠いほど大きい。重なれば同じ'],
 join:['1＋2、2＋1、2＋4個分','一つ分はいつも1/6。0から1の距離を固定','動かしても一つ分の幅はそのまま。6個で1に戻る'],
 redivide:['1/3を二分、三分、次に2/3を三分','もとの1と、分け直す前後の色の端を固定','全部の区画を同じように分けると数え方が変わっても大きさは同じ'],
 point:['2→5→8区間。最後だけ分数から読む','0から1の間が10等分。ラベルが変わっても端点は固定','0.1と10分の1は同じ幅。重ねた両方の表示は同じ場所を示す'],
 pour:['左だけ1→2→3杯','細い左、太い右、右2杯、同じ受け容器','元の水面はいつも左が高い。右が多い、同量、左が多いと変わる'],
 litre:['9→10→12dL','1杯が1dL、10杯分の枠','10dLと1Lは同じ量。12dLは1Lと残り2dL'],
 mean:['6・2・4→8・0・4→8・未記録・4','記録の合計12ページ。後2例は月水も固定','0は記録。記録のある日で割ると平均は4、4、6'],
 together:['3と2の順を逆にし、最後にりんごを1個追加','2種類を果物として1個ずつ続けて数える','順を逆にしても5個。増やした時だけ6個'],
 packs:['6個から7個へ。7個のまま2個ずつから3個ずつへ','同じボタンを左から重ならない組にする','同数の組だけ進み、残り1個も数えるとどちらも7個'],
 times:['2個を3皿、3個を2皿、3個を4皿','どの皿も同数。テープの1マスはいつも1個','同じ6個でも一皿分と皿数は別。皿が増えれば一皿分ずつ増える']
}
const hist={}
const rows=original.map(r=>{
 const id=r.概念ID,group=worked.filter(w=>w.concept_id===id),topics=group.map(w=>w.topic_id)
 const routes=exerciseSteps.filter(([k,t,...ts])=>ts.some(t=>topics.includes(t))).map(a=>a[0])
 const stories=shows.filter(s=>s.concept===id)
 const field=fn=>stories.map(fn).join(' ／ ')
 const edges=type=>graph.edges.filter(e=>e.type===type&&e.target===id).map(e=>e.source).join(' ')
 const status=stories.length?'講義あり':(!routes.length?'直接接続不足':'未着手')
 hist[status]=(hist[status]||0)+1
 for(const card of stories){
  assert(topics.includes(card.topic),id+' '+topics)
  if(card.id==='fraction')assert(exerciseSteps.some(([r,t,...ts])=>r===card.route&&ts.includes('c-equivalent')))
  else assert(routes.includes(card.route),id+' '+routes)
 }
 const assets=(r.ポートフォリオ既存対応.match(/app-\d+/g)||[]).filter(k=>cards.some(c=>c.カードID===k))
 return [id,group.map(w=>w.label).join(' / ')||r.診断系列,status,edges('hard'),edges('support'),topics.join(' '),routes.join(' '),r.明記された診断練習入口,assets.join(' '),field(c=>c.id),field(c=>c.source),field(c=>c.route),field(c=>c.purpose),field(c=>plans[c.id]),stories.length?'学習効果未検証':!topics.length?'固有の確認先を要照合':!routes.length?'固有の練習先を要照合':!assets.length?'専用の説明部品を要探索':'動作・誤概念との対応を要精査',...[0,1,2].map(i=>field(c=>variations[c.id]?.[i]))]
})
console.log(hist)
assert.equal(hist['講義あり'],new Set(shows.map(s=>s.concept)).size)
assert.equal(new Set(shows.map(s=>s.id)).size,shows.length)
fs.writeFileSync(resolve('LECTURE-COVERAGE.tsv'),[['概念ID','内容または診断系列','講義状況','hard前提','support候補','直接所有topic','対応練習候補','診断練習入口候補','既存カード候補','講義ID','参照資産','練習先頭','何をどう見せるか','つまずき仮説と説明型','次の確認','変えるもの','そろえるもの','気づかせること'],...rows].map(row=>row.join('\t').trimEnd()).join('\n')+'\n')
