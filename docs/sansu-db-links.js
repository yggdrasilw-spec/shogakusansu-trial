"use strict";

// Public lesson links. After changing this registry, sync the DB copy (see README).
const SansuDbLinks = (() => {
  const appBase = "https://yggdrasilw-spec.github.io/sansu-hitotsuzutsu/";
  const dbBase = "https://yggdrasilw-spec.github.io/shogakusansu-trial/";
  const units = {
    half: "なんじ なんじはん",
    minutes: "なんじ なんぷん",
    numbers: "おおきい かず",
    column: "たし算と ひき算の ひっ算",
    place: "3けたの数",
    place4: "4けたの数",
    diagram: "図をつかって考えよう",
    graph: "グラフとひょう",
    prep: "ひっ算の じゅんび",
    review: "まとめ",
    fraction: "分数とは",
    queue: "たしざんと ひきざん",
  };
  const steps = [
    ["half/1","なんじ？","tb-me1-clock"],
    ["half/2","なんじはん？","tb-me1-clock"],
    ["half/3","ながい はりを おこう","tb-me1-clock"],
    ["half/4","とけいを えらぼう","tb-me1-clock"],
    ["half/5","ちょうどと はん","tb-me1-clock"],
    ["minutes/1","ふんの めもり","tb-me1-clock"],
    ["minutes/2","おおきな めもり","tb-me1-clock"],
    ["minutes/3","ちいさな めもり","tb-me1-clock"],
    ["minutes/4","おなじ じこく","tb-me1-clock"],
    ["minutes/5","ながい はりを おこう","tb-me1-clock"],
    ["numbers/1","10こずつ まとめよう","s1-tens"],
    ["numbers/2","10と 1は いくつ？","s1-tens"],
    ["numbers/3","十のくらいと 一のくらい","tb-n1-two-digit"],
    ["numbers/4","一のくらいを くらべよう","s1-compare"],
    ["numbers/5","おおきい かずは どちら？","s1-compare"],
    ["numbers/6","かずの せんを よもう","s1-order"],
    ["numbers/7","おおきい かず・ちいさい かず","s1-order"],
    ["numbers/8","2けたの ならびかた","s1-order"],
    ["numbers/9","10が 10こで 100","tb-n1-three-digit-simple"],
    ["numbers/10","100を こえる かず","tb-n1-three-digit-simple"],
    ["numbers/11","3けたの ならびかた","tb-n1-three-digit-simple"],
    ["numbers/12","十の まとまりに たそう","tb-o1-addsub-2digit-simple"],
    ["numbers/13","2けたと 1けたを たそう","tb-o1-addsub-2digit-simple"],
    ["numbers/14","10の まとまりの たしざん","tb-o1-addsub-2digit-simple"],
    ["numbers/15","ばらを ぜんぶ ひこう","tb-o1-addsub-2digit-simple"],
    ["numbers/16","2けたから 1けたを ひこう","tb-o1-addsub-2digit-simple"],
    ["numbers/17","10の まとまりの ひきざん","tb-o1-addsub-2digit-simple"],
    ["column/1","十のたばを 百に","tb-n2-unit-ten-hundred-thousand"],
    ["column/2","百に くり上がる ひっ算","s2-add-column"],
    ["column/3","2つの くり上がり","s2-add-column"],
    ["column/4","一のくらいを そろえる","s2-add-column"],
    ["column/5","あわせた数を 求める","tb-x2-word-op-choice"],
    ["column/6","百のまとまりを 十に","tb-n2-unit-ten-hundred-thousand"],
    ["column/7","百から くり下がる ひっ算","s2-sub-column"],
    ["column/8","2つの くり下がり","s2-sub-column"],
    ["column/9","十が 0 のとき、どこから？","s2-sub-column","tb-o2-addsub-3simple"],
    ["column/10","十が 0 の ひっ算","s2-sub-column","tb-o2-addsub-3simple"],
    ["column/11","のこり・ちがいを 求める","tb-x2-word-op-choice"],
    ["column/12","さいしょの まちがいを 直す","s2-add-column","s2-sub-column"],
    ["column/13","くり上がりを ことばに","s2-add-column"],
    ["column/14","くり下がりを ことばに","s2-sub-column"],
    ["column/15","3けたの たし算・交かんなし","tb-o2-addsub-3simple"],
    ["column/16","3けたの たし算・くり上がりを 見分ける","tb-o2-addsub-3simple"],
    ["column/17","3けたの ひき算・交かんなし","tb-o2-addsub-3simple"],
    ["column/18","3けたの ひき算・くり下がりを 見分ける","tb-o2-addsub-3simple"],
    ["place/1","ばらを 10の たばに","tb-n2-unit-ten-hundred-thousand"],
    ["place/2","十の たばを 百に","tb-n2-unit-ten-hundred-thousand"],
    ["place/3","百を 十の たばに","tb-n2-unit-ten-hundred-thousand"],
    ["place/4","まとまりから 数字へ","s2-place"],
    ["place/5","空の くらいに 0を おこう","s2-place"],
    ["place/6","数字から まとまりへ","s2-place"],
    ["place/7","まとまりを 式で あらわそう","s2-place"],
    ["place/8","数の せんを 1めもりずつ","s2-place"],
    ["place/9","1を たして 交かんしよう","tb-n2-unit-ten-hundred-thousand"],
    ["place/10","十のくらいと 十のまとまり","tb-n2-unit-ten-hundred-thousand","s2-place"],
    ["place4/1","百の 板を 千に","s2-four-digit","tb-n2-unit-ten-hundred-thousand"],
    ["place4/2","999の つぎは？","s2-four-digit","tb-n2-unit-ten-hundred-thousand"],
    ["place4/3","千・百・十・一に 数字を おこう","s2-four-digit"],
    ["place4/4","漢字の 数を 数字に","s2-four-digit"],
    ["place4/5","4けたの 数を つくろう","s2-four-digit"],
    ["place4/6","くらいごとの 数を 式に","s2-four-digit"],
    ["place4/7","百の まとまりを 数に","s2-four-digit","tb-n2-unit-ten-hundred-thousand"],
    ["place4/8","百のくらいと 百の まとまり","s2-four-digit","tb-n2-unit-ten-hundred-thousand"],
    ["place4/9","十のくらいと 十の まとまり","s2-four-digit","tb-n2-unit-ten-hundred-thousand"],
    ["place4/10","数の せんの めもりを よもう","s2-four-digit"],
    ["place4/11","千の まとまりを 一万に","s2-four-digit","tb-n2-unit-ten-hundred-thousand"],
    ["place4/12","すぐ まえと すぐ あと","s2-four-digit"],
    ["place4/13","ちがう くらいを 見つけて くらべよう","s2-four-digit"],
    ["place4/14","カードで いちばん 大きい数・小さい数","s2-four-digit"],
    ["place4/15","百の まとまりを たす・ひく","s2-four-digit"],
    ["diagram/1","ふえて あとに いくつ？","tb-x2-word-op-choice"],
    ["diagram/2","ふえた 分は いくつ？","tb-x2-word-op-choice","tb-o2-addsub-properties"],
    ["diagram/3","ふえる 前は いくつ？","tb-x2-word-op-choice","tb-o2-addsub-properties"],
    ["diagram/4","へって あとに いくつ？","tb-x2-word-op-choice"],
    ["diagram/5","へった 分は いくつ？","tb-x2-word-op-choice","tb-o2-addsub-properties"],
    ["diagram/6","へる 前は いくつ？","tb-x2-word-op-choice","tb-o2-addsub-properties"],
    ["diagram/7","おなじ 図で □を うつそう","tb-x2-word-op-choice","tb-o2-addsub-properties"],
    ["diagram/8","お話に あわせて 図と 式を","tb-x2-word-op-choice","tb-o2-addsub-properties"],
    ["graph/1","絵を なかまに 分けよう","tb-d2-table-graph"],
    ["graph/2","しるしを つけて ひょうへ","tb-d2-table-graph"],
    ["graph/3","0も ひょうに 書こう","tb-d2-table-graph"],
    ["graph/4","ひょうから グラフを つくろう","tb-d2-table-graph"],
    ["graph/5","名まえを 見て グラフへ","tb-d2-table-graph"],
    ["graph/6","多い・少ない・同じを くらべよう","tb-d2-table-graph"],
    ["graph/7","ちがいと あわせた 数","tb-d2-table-graph"],
    ["graph/8","絵から グラフまで まとめよう","tb-d2-table-graph"],
    ["prep/1","横の 式から 一のくらいを","s2-add-column"],
    ["prep/2","10こを 十の たばに","s2-add-column","tb-n2-unit-ten-hundred-thousand"],
    ["prep/3","たばと ばらから 答えへ","s2-add-column"],
    ["review/1","ばらを まとめて 式に","tb-n2-unit-ten-hundred-thousand","s2-add-column"],
    ["review/2","図の □から 式に","tb-x2-word-op-choice"],
    ["review/3","へんを しるして 形を 見分ける","tb-g2-tri-quad","tb-g2-elements"],
    ["review/4","ものさしの どこから どこまで","s2-length"],
    ["review/5","時こくの あいだを 数える","s2-time"],
    ["review/6","グラフの ちがいを 式に","tb-d2-table-graph"],
    ["fraction/1","同じ 大きさに 分ける","tb-f2-simple-frac"],
    ["fraction/2","図と 分数を よむ","tb-f2-simple-frac"],
    ["fraction/3","何分の一か 見つける","tb-f2-simple-frac"],
    ["fraction/4","線を 入れて 一つ分を ぬる","tb-f2-simple-frac"],
    ["fraction/5","テープの 一つ分を はかる","tb-f2-simple-frac"],
    ["fraction/6","一つ分から もとの 長さを 作る","tb-f2-simple-frac"],
    ["fraction/7","くらべる 向きを かえる","tb-f2-simple-frac"],
    ["queue/1","まえからの ばんごうと うしろ","tb-x1-picture-to-expression","a-basic"],
    ["queue/2","うしろに いる かず","tb-x1-picture-to-expression","as-sub-basic"],
    ["queue/3","ふたつの れつを あわせる","tb-x1-picture-to-expression","a-basic"],
    ["queue/4","たりない ぶんを みつける","tb-x1-picture-to-expression","as-sub-basic"],
    ["queue/5","おおい ほうの かず","tb-x1-picture-to-expression","a-basic"],
    ["queue/6","すくない ほうの かず","tb-x1-picture-to-expression","as-sub-basic"],
    ["queue/7","まんなかの ひとも いれる","tb-x1-picture-to-expression","s1-three-add"],
  ];

  function appUrl(route, topic) {
    const url = new URL(appBase);
    url.searchParams.set("topic", topic);
    url.hash = route;
    return url.href;
  }

  function dbUrl(route, requestedTopic) {
    const step = steps.find(([id]) => id === route);
    if (!step) return null;
    const topics = step.slice(2);
    const url = new URL(dbBase);
    url.searchParams.set("topic", topics.includes(requestedTopic) ? requestedTopic : topics[0]);
    return url.href;
  }

  return { units, steps, appUrl, dbUrl };
})();
if (typeof module === "object") module.exports = SansuDbLinks;
