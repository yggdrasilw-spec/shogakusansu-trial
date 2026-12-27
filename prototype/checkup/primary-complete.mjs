import {buildFoundationFamilies} from './foundations.mjs';

const symbols=(mark,n)=>Array(n).fill(mark).join(' ');
const calc=(context,prompt,op,args,h1,h2)=>[context,prompt,op,args,h1,h2];
function pick(context,prompt,correct,wrong1,wrong2,slot){
  const alternatives=[wrong1,wrong2];
  alternatives.splice(slot-1,0,correct);
  return [context,prompt+'\n'+alternatives.map((text,i)=>(i+1)+'：'+text).join('\n'),
    'stated',[slot],alternatives.indexOf(wrong1)+1,alternatives.indexOf(wrong2)+1,[1,2,3]];
}
const pict=(context,a,b,slot)=>pick(context,'1の絵と2の絵を あわせた数を表す式は？\n1　'+symbols('●',a)+'\n2　'+symbols('▲',b),
  a+' ＋ '+b,a+' − '+b,a+' ＋ '+(b+1),slot);
const scene=(context,a,b,slot,subtract=false)=>{
 const plus=(x,y)=>'シールが'+x+'まいと、あと'+y+'まい。ぜんぶの数を求める。';
 const minus=(x,y)=>'シールが'+x+'まいあり、'+y+'まい使う。残りを求める。';
 const prompt=a+(subtract?' − ':' ＋ ')+b+' の式にぴったりの話は？';
 return pick(context,prompt,(subtract?minus:plus)(a,b),(subtract?plus:minus)(a,b),(subtract?minus:plus)(a,b+1),slot);
};
const group=(context,unit,groups,loose)=>calc(context,unit+'こずつの組が'+groups+'つ。組に入っていないのは'+loose+'こです。全部で何こ？',
  'units',[groups,unit,loose],groups+loose,groups*unit);
const hundred=(context,n,loose)=>calc(context,'100が'+n+'こ分と、あと'+loose+'。合わせるといくつ？','units',[n,100,loose],n*10+loose,n*100);
const exchange=(context,n,small,large)=>calc(context,small+'が'+n+'こあります。10こずつ交換すると、'+large+'は何こ？','quot',[n,10],n,Math.trunc(n/100));
const assoc=(context,a,b,c,slot)=>pick(context,'（'+a+' ＋ '+b+'）＋ '+c+' と同じ三つの数で、後ろの二つを先にたす式は？',
  a+' ＋（'+b+' ＋ '+c+'）',a+' ＋（'+b+' − '+c+'）',a+' ＋ '+c,slot);
const swap=(context,a,b,slot,op)=>pick(context,a+' '+op+' '+b+' の二つの数を入れかえて、答えが同じになる式は？',
  b+' '+op+' '+a,b+' '+(op==='×'?'＋':'−')+' '+a,b+' '+op+' '+(a+1),slot);
const inverse=(context,a,b,slot)=>pick(context,a+' ＋ '+b+' ＝ '+(a+b)+' です。'+(a+b)+'から、はじめの'+a+'に戻す式は？',
  (a+b)+' − '+b,(a+b)+' − '+a,a+' ＋ '+b,slot);
const tensMul=(context,a,b)=>calc(context,a+'こずつの組が'+b+'つあります。全部で何こ？','mul',[a,b],a/10*b,a+b);
const table=(context,row,col)=>calc(context,'九九の表の一部です。行の数 × 列の数を入れます。□に入る数は？\n列　'+col+'　'+(col+1)+'\n行'+row+'　□　'+row*(col+1)+'\n行'+(row+1)+'　'+(row+1)*col+'　'+(row+1)*(col+1),
  'mul',[row,col],row*(col+1),row+col);
const mulScene=(context,a,b,slot)=>pick(context,a+' × '+b+' を「一つ分 × いくつ分」として読みます。式に合うのは？',
  '一袋に'+a+'こずつ、'+b+'袋。','一袋に'+b+'こずつ、'+a+'袋。','合わせる前の数が'+a+'こと'+b+'こ。',slot);
const box=(context,total,given,rest)=>calc(context,total+'まいから（'+given+'まいと □まい）をまとめて取りました。'+rest+'まい残りました。□は何まい？',
  'sub',[total-rest,given],total-rest,total-given);
function word(context,a,b,slot,op){
 const stems={plus:'赤が'+a+'こ、青が'+b+'こ。全部で何こ？',minus:a+'こあり、'+b+'こ使いました。残りは何こ？',
   times:'一箱に'+a+'こずつ、'+b+'箱。全部で何こ？'};
 const signs={plus:'＋',minus:'−',times:'×'};
 const make=k=>a+' '+signs[k]+' '+b;
 return pick(context,stems[op]+' 式はどれ？',make(op),...Object.keys(signs).filter(k=>k!==op).map(make),slot);
}

const designs=[
 ['PICTEQ','x1-picture-to-expression','tb-x1-picture-to-expression','x1-picture-to-expression','絵の二群を式にする','一つ目と二つ目を別に数え、合わせる場面を＋でつなぐ。','合わせるところを引く／二つ目の数を一つ多く読む',[
  pict('丸と三角',5,2,2),pict('絵の数を変える',6,4,3),pict('片方が少ない絵',8,1,1),pict('別の二群',9,3,2),
  pict('旗の並びを表す印',7,2,1),pict('展示の二列を表す印',4,3,3),pict('二つの箱を表す印',10,4,2)]],
 ['EQSCENE','x1-read-expression','tb-x1-read-expression','x1-picture-to-expression','式から場面を読む','＋は合わせた数、−は取り去ったあとの残りを求める話と結びつける。','＋と−を取り違える／式にない個数を選ぶ',[
  scene('足す式',7,3,1),scene('引く式',9,2,3,true),scene('別の加法',6,1,2),scene('別の減法',8,4,3,true),
  scene('増えた話',5,2,2),scene('残った話',10,3,1,true),scene('日をあけて場面を選ぶ',11,5,3,true)]],
 ['GROUPSTRAT','n2-group-count-strategy','tb-n2-group-count-strategy','n1-group-count','まとめて数える','同じ個数の組を先にまとめ、入りきらない分を最後に足す。','組を一個として数える／組の外を数えない',[
  group('三つずつ',3,4,2),group('四つずつ',4,3,1),group('五つずつ',5,2,3),group('六つずつ',6,3,2),
  calc('絵のまとまり','●を5こずつ囲むと4組と3こです。全部で何こ？','units',[4,5,3]),
  calc('配る支度','ペンを7本ずつ4袋に入れ、まだ5本あります。全部で何本？','units',[4,7,5]),
  group('別の数え直し',8,2,3)]],
 ['COUNT100','n2-relative','tb-n2-relative','n2-placevalue','100を単位に数える','一つ分を100と決めてまとまりを数え、残りを足す。','100のまとまりを10として読む／残りを捨てる',[
  hundred('三まとまり',3,17),hundred('二まとまり',2,34),hundred('四まとまり',4,7),hundred('六まとまり',6,52),
  calc('束を逆に求める','500まいを100まいずつの組にすると何組？','quot',[500,100]),
  calc('箱と数枚','100まいの箱が7つと、ばらが26まい。全部で何まい？','units',[7,100,26]),
  hundred('九まとまり',9,45)]],
 ['TRADE10','n2-unit-ten-hundred-thousand','tb-n2-unit-ten-hundred-thousand','n2-placevalue','十・百・千のまとまりを交換する','となりの大きいくらいの一つには、小さいくらいのまとまりが10こ必要。','交換前の数のまま答える／いつも100こずつ交換する',[
  exchange('十から百',30,'十の束','百のまとまり'),exchange('百から千',50,'百のまとまり','千のまとまり'),
  exchange('十の束を増やす',60,'十の束','百のまとまり'),exchange('百を数え直す',70,'百のまとまり','千のまとまり'),
  calc('交換を逆にする','百のまとまりが4こあります。全部を十の束にすると何束？','mul',[4,10]),
  calc('カードをまとめる','100まい入りの箱が80箱。10箱ずつ千まいのセットにします。何セット？','quot',[80,10]),
  exchange('別の交換',90,'百のまとまり','千のまとまり')]],
 ['ADDASSOC','o2-add-assoc','tb-o2-add-assoc','o2-add-exchange','足すまとまりを変える','三つの数はそのままにして、先に合わせる二つだけを変える。','＋を−に変える／まとまりの一つを落とす',[
  assoc('後ろの二数',4,3,7,2),assoc('数を入れ替えずにまとめる',5,6,2,3),assoc('括弧を読む',7,4,5,1),
  assoc('三つの組',8,2,6,2),assoc('後ろの二つで十を作る',9,7,3,3),
  calc('まとめて計算','赤が6こ、青が8こ、白が2こあります。青と白を先に合わせてから全部を数えると何こ？','sumThree',[6,8,2]),
  assoc('後日のまとめ方',3,8,4,1)]],
 ['ADDSWAP','o2-add-exchange','tb-o2-add-exchange','o2-add-exchange','足す順序を交換する','二つの数をそのまま入れかえる。二群を合わせた全体の個数は同じ。','記号も変える／片側の数も変える',[
  swap('二つを逆にする',3,8,2,'＋'),swap('少ない群が後ろ',9,2,3,'＋'),swap('別の二群',4,7,1,'＋'),
  swap('二群の枚数',6,5,2,'＋'),swap('十をまたぐ組',8,7,3,'＋'),
  calc('並びの左右を交換','丸いシールが12まい、四角いシールが6まいです。四角いほうを先に数えて、全部で何まい？','add',[6,12]),
  swap('次の日の入れかえ',13,5,1,'＋')]],
 ['ADDUNDO','o2-addsub-properties','tb-o2-addsub-properties','o2-addsub-properties','足し算と引き算で行き来する','足した数を全体から引くと、足す前の数に戻る。引くと残る側を先に決める。','戻すときに残したい数を引く／同じ足し算を繰り返す',[
  inverse('はじめの数に戻す',5,3,2),inverse('一つ足したあと',7,1,3),inverse('十をまたいで戻る',8,4,1),
  inverse('別の和から戻る',6,9,2),inverse('二桁の和から戻る',13,5,3),
  calc('増える前を求める','8本来て全部で23本になりました。来る前は何本？','sub',[23,8]),
  inverse('翌日の逆算',16,7,1)]],
 ['MULSWAP','o2-mul-exchange','tb-o2-mul-exchange','o2-mul-expression','掛ける順序を交換する','並びを行で数えても列で数えても、全部の個数は変わらない。','順序と一緒にかけ算を足し算にする／入れかえると数も変える',[
  swap('まとまりを入れかえる',3,5,2,'×'),swap('一組分を入れかえる',2,8,3,'×'),swap('行と列の数字',4,6,1,'×'),
  swap('数を変えて確かめる',7,3,2,'×'),swap('大きな並び',9,2,1,'×'),
  calc('並びを数え直す','9こずつの列が4列あります。列の向きを変えても全部で何こ？','mul',[9,4]),
  swap('別の並びで復習',8,5,3,'×')]],
 ['TENPRODUCT','o2-tens-mul','tb-o2-tens-mul','o2-kuku','十のまとまりを掛ける','20は10が二つ。組の数を掛けたあと、十のまとまりとして全体を数える。','十のまとまりを一として答える／組数を足す',[
  tensMul('二十ずつ',20,4),tensMul('三十ずつ',30,2),tensMul('四十ずつ',40,3),tensMul('十ずつ',10,5),
  calc('束の全体','一箱にえんぴつ50本ずつ。4箱で何本？','mul',[50,4]),
  calc('別の計算','60 × 3 は いくつ？','mul',[60,3]),
  tensMul('翌日の箱',70,2)]],
 ['PRODUCTVIEW','r2-product-view','tb-r2-product-view','n1-tens-unit','積の表から行と列の変化を読む','行と列の両方を指で合わせる。横へ一つ進んだ場所は、その行の一つ分だけ増える。','右となりの答えを読む／行と列を足す',[
  table('空いている左上',4,3),table('行を変える',6,2),table('列を変える',2,5),table('別の部分の表',7,4),
  table('広い表の一部',5,7),
  calc('右となりへ移る','九九の表の6の行で、4の列から5の列に動きます。積は24から30になります。いくつ増えますか？','sub',[30,24]),
  table('翌日の表',8,6)]],
 ['MULREAD','x2-mul-expression-read','tb-x2-mul-expression-read','o2-mul-expression','かけ算の式から一つ分と組数を読む','式の左の数を一袋の中の数、右の数を袋の数として読む。','一つ分といくつ分を逆にする／別々の二群を足すと考える',[
  mulScene('式から袋の数',4,3,2),mulScene('一つ分が小さい袋',2,7,3),mulScene('一つ分が大きい袋',8,3,1),
  mulScene('同じ量の袋',5,2,2),mulScene('組の数を変える',6,4,3),mulScene('一袋が多い場面',9,2,1),
  mulScene('翌日の場面',7,5,2)]],
 ['BOXPAREN','x2-parens-box','tb-x2-parens-box','x2-parens-box','括弧の中の□を求める','まず取り去った全体を求め、その中の分かっている分を引く。括弧に入る二つを一つのまとまりとして扱う。','括弧の合計を□にする／残った数を使わずに引く',[
  box('取り去った二つ',15,3,7),box('別の残り',18,4,8),box('まとまりを数え直す',20,6,9),box('別の二部分',24,5,11),
  calc('式の空欄','19 −（4 ＋ □）＝ 9。□はいくつ？','sub',[10,4]),
  calc('別の向きの式','（□ ＋ 5）− 4 ＝ 12。□はいくつ？','sub',[16,5]),
  box('翌日の括弧',30,7,14)]],
 ['WORDOP','x2-word-op-choice','tb-x2-word-op-choice','x1-picture-to-expression','場面に合う演算を選ぶ','何を求めるかを言う。合わせる、残る、同じ数の組がいくつかを区別する。','場面を見ず別の記号を選ぶ／一つ分と組があっても単純に合わせる',[
  word('二群を合わせる',8,3,2,'plus'),word('減った残り',9,4,3,'minus'),word('等しい組を合わせる',6,4,1,'times'),
  word('別の箱',7,2,3,'times'),word('数が減る場面',13,5,2,'minus'),word('カードをまとめる',12,7,1,'plus'),
  word('翌日の箱',8,5,3,'times')]],
];
const grades=Object.fromEntries(designs.map(([code],i)=>[code,i<2?1:2]));
const stages={PICTEQ:'combine/2',TRADE10:'place/2',ADDASSOC:'strategy/1',ADDUNDO:'diagram/3',
  MULSWAP:'multiply/4',TENPRODUCT:'multiply/8',PRODUCTVIEW:'kuku/11',MULREAD:'multiply/2',
  BOXPAREN:'strategy/1',WORDOP:'diagram/8'};
export const primaryComplete=buildFoundationFamilies(designs,grades,stages).map(f=>({...f,stagePolicy:'verified'}));
