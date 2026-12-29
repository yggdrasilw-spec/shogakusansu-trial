import {prefix} from './order.mjs';
import {rules as five,extras,back as earlier} from './q.mjs';

// The short screen is a sample. A gap in it creates no positive evidence.
export const combined={
 id:'V3-D-01',edition:1,role:'combined',format:'integer',owner:'G3B3BARREAD',
 prompt:'図書室で かりた 本の 数です。\n目もりの 間は 同じです。\n何さつ かりましたか。',unit:'さつ',
 max:35,intervals:7,height:3,answer:'15',predictions:{count:'3',one:'5',top:'35'},
 needs:['目もりの幅','0から棒の先までの区間','数に直す'],
 alternative:'35の3/7、5ずつの暗算、概算からの予想',
 excluded:['途中起点','作図','異なる単位への換算','1目もりを言葉で説明する']
};
const crossRules=['G3B3BARREAD-1','G3B3BARSCALE-1'].map((omit,i)=>({
 id:'bar'+i,audit:true,omit,need:['G3B3TICKS-1','G3BAR-1',combined.id],watch:['G3B3BARREAD','G3B3BARSCALE','G3B2SCALE'],
 label:i?'0からの ひと目もり':'0からの ぼうの 読み方',
 why:'テープ、人数のちがい、本のグラフを 自分で とけた',
 risk:i?'割合で求めた可能性。最初が0以外の目盛りは未確認。':'高さを見積もっただけでも当たり得る。ほかの棒は未確認。'
}));
export const back3={DFACT:'KUKU',G3B3TICKS:'LENDIFF',G3BAR:'G3B3BARREAD',G3B2BOX:'ADDUNDO',G3DUNIT:'G3DMEAN',G3FSUM:'G3FUNIT',G3B2REM:'DIV',G3B2ELAP:'TIMEU',G3B2SCALE:'G3B3BARSCALE'};
export const tracks=[1,2,3,4,5,6].map(grade=>({
 grade,live:true,
 routes:[false,true].map(until=>({until,sequence:prefix(grade,until),first:5})),
 wideCap:grade===5?12:5,fineCap:grade===3?4:grade===5?6:3,softSeconds:grade<=2?[210,150]:grade===3?[240,180]:grade===5?[480,300]:[300,210],
 repeatEvidence:grade<=2?['NCOUNT','T','B']:grade===4?['G4B2DIV']:grade===6?['G6FDIV']:null,
 back:grade===1?{MATCH:'NCOUNT',PICT:'NCOUNT',LENDIFF:'ALIGN',SUB:'MATCH',ADD:'NCOUNT'}:grade===2?{PLACE:'T',CHARTCOPY:'PICT',ADDUNDO:'SUB',MUL:'EQSETS',B:'TEN',CAPCAL:'CAPUNIT',LENMM:'LENDIFF'}:grade===3?back3:grade===5?earlier:grade===4?{G4DECUNIT:'G3DUNIT',G4LINE:'G4B2READ',G4B4DIFF:'G3B2REL',G4RULE:'G4B2PAIRS',G4B2DIV:'G4B2DIVPROP'}:{G6SUBST:'G4B4ORDER',G6RSHARE:'G6REQ',G6HIST:'G6DOT',G6FDIV:'G6FDIVINT',G6DIVMEAN:'G6FMULMEAN'},rules:grade===3?crossRules:grade===5?five:[],
 extensions:grade===1?['SUB','CLOCKH','TEN','PICTEQ']:grade===2?['LENMM','TIMEU','MUL','B','EQSETS','MULREAD','CAPUNIT']:grade===3?['DIV','G3B2REM','G3B2ELAP','G3B2SCALE']:grade===4?['G4B2READ','G4B2PAIRS','G4COVARY','G4B2DIVPROP','G4B3ANGLE','G4EQUIV']:grade===6?['G6FMULMEAN','G6DIVMEAN','G6RSHARE','G6INV','G6PAIR','G6FDIVINT','G6DOT']:[],
 extraIds:grade===5?extras:[]
}));
export function course(grade){
 const track=tracks.find(t=>t.grade===grade);
 if(!track?.live)throw Error('design_only');
 return track;
}
export const review={
 TEN:['合わせて10・補数','指で順に数える','繰上がりの自動化','7をそのまま書く／合計17。別の組で足りない数を確認'],
 KUKU:['7の段・4つ分','倍の倍','立式・全段の流暢性','21は一段前、11は和。異なる段と同数累加で確認'],
 DIV:['1袋分・総数・袋数','3ずつ引く','等分除の意味','3は袋の中身、12は一度引いた残り。1人分を問う話と対照'],
 G3MCOL:['部分積・十の位','分配して暗算','筆算での位の配置','156は十の位置、104は一段のみ。途中式を別課題で見る'],
 G3B2SCALE:['幅・針までの区間・g','300の3分の2','途中起点','4は区間数、250は線を数えた候補。起点100の別図と照合'],
 G3B3BARSCALE:['両端の差・区間数','36を3等分する暗記','非零の起点','9は4本の線、36は端。1区間の図と非零の起点で分ける'],
 G3B3BARREAD:['区間数・1目もりの量','2ずつ数える','目盛り幅の決定','6は区間、14は0を含む可能性。幅1と別倍率を比べる'],
 G3B2ANG:['開き・辺の長さの独立','直角を見つける','分度器操作','誤答1は2説に共通。長い側に小角を置く図を反転し、選択だけで認定しない'],
 G3B3TAPE:['全体・部分の差','□に足し上げる','文からの作図','37は和、8は等分の可能性。同じ長さでない別図で□を入れ替える'],
 G4B2READ:['曜日・縦の目盛り','点の段数を数え倍にする','増減','5は段数、4は曜日のずれ。倍率と曜日を別々に変更'],
 G5DIVCALC:['両数の10倍・商の小数点','見積もって位を補正','手順の説明','78と0.78。数直線の概算と整数除法を分ける'],
 G6MODE:['値と度数・最多','見た目のくり返し','同率複数の処理','3は度数、10は最大。最多と最大を入れ替えた別表で再確認']
};
