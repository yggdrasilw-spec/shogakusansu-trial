// Each row supplies the setting, prompt, operation, operands, and model answers
// for the two illustrative error rules. The first four rows form the survey.
const designs=[
  ['NCOUNT','n1-count','s1-count-visual','m-correspondence','個数を数える','しるしを一つずつ指し、数え終わったしるしに印をつける。','最後の一つを数えない／空のまとまりにも1を割り当てる',[
    ['同じ形','● は いくつ？','marks',[4,0],3,4],
    ['空の箱','はこには 何も ありません。中はいくつ？','stated',[0],0,1],
    ['位置が変わる','左から右へ ● を数えると いくつ？','marks',[6,0],5,6],
    ['種類が混ざる','● だけ 数えると いくつ？','marks',[5,2],4,5],
    ['まとまりが分かれる','2つの列にある ● を ぜんぶ数えると？','rows',[3,5]],
    ['白い丸','○ だけ 数えると いくつ？','hollow',[7,3]],
    ['並びが変わる','2つの列の ● は あわせて いくつ？','rows',[4,5]],
  ]],
  ['MATCH','m-correspondence','s1-match-visual','m-correspondence','一つずつ組にする','カップとお皿を端から一組ずつ合わせ、組にならない物を数える。','最初にあった数を答える／組になった数を答える',[
    ['カップ','カップが 7こ、おさらが 4まい。一つずつ組にすると、カップは いくつ あまる？','sub',[7,4],7,4],
    ['同じ数','くつ下が 5まい、クリップが 5こ。一つずつ組にすると、くつ下は いくつ あまる？','sub',[5,5],5,5],
    ['シール','シールが 9まい、カードが 5まい。一つずつ組にすると、シールは いくつ あまる？','sub',[9,5],9,5],
    ['いす','いすが 8きゃく。6人が一人ずつすわると、あくいすは いくつ？','sub',[8,6],8,6],
    ['手ぶくろ','手ぶくろが 11まい、ふくろが 7つ。ふくろに1まいずつ入れると、入らない手ぶくろは 何まい？','sub',[11,7]],
    ['おおい列','上の列と下の列の ● を一つずつ組にすると、何こあまる？','unpaired',[3,8]],
    ['トレー','トレーが 12まい、コップが 10こ。コップを1こずつのせると、何もないトレーは 何まい？','sub',[12,10]],
  ]],
  ['NCMP','n1-compare','s1-compare','n1-count','数の大きさを比べる','二つの数を数直線上に置き、どちらが右にあるかを確かめる。','左の数をいつも選ぶ／「大きい」と「小さい」を取り違える',[
    ['数を選ぶ','大きいほうの 数を えらぼう。','max',[4,9],4,4],
    ['ことばを変える','小さいほうの 数を えらぼう。','min',[10,6],10,10],
    ['左右を変える','大きいほうの 数を えらぼう。','max',[8,3],8,3],
    ['差が1','大きいほうの 数を えらぼう。','max',[11,12],11,11],
    ['枚数','赤いカードは 13まい、青いカードは 16まい。少ないほうは 何まい？','min',[13,16]],
    ['数で比べる','大きいほうの 数を えらぼう。','max',[15,14]],
    ['0と比べる','小さいほうの 数を えらぼう。','min',[2,0]],
  ]],
  ['TEN','o1-compose10','a-complement','n1-tens-unit','10になる組み合わせ','10個のわくを用意し、入っている数と空きの数を別々に見てから合わせる。','すでにある数を答える／10とその数を足す',[
    ['式の空欄','7 と いくつを あわせると 10？','sub',[10,7],7,17],
    ['空のわく','10この わくが ぜんぶ 空いています。あと何こ 入りますか？','sub',[10,0],0,10],
    ['数を変える','4 と いくつを あわせると 10？','sub',[10,4],4,14],
    ['のこりを数える','10この わくに 8こ 入っています。空いているのは 何こ？','sub',[10,8],8,18],
    ['10まいセット','カードを 10まいに したいです。2まいあります。あと 何まい？','sub',[10,2]],
    ['空欄の位置','□ ＋ 6 ＝ 10。□ に入る数は？','sub',[10,6]],
    ['いっぱいの箱','10こ入る はこに 10こ 入っています。空きは 何こ？','sub',[10,10]],
  ]],
  ['ADD','o1-add-basic','a-basic','o1-compose10','基本の足し算','一つ目の数を残したまま、足す数だけ数直線で進む。10を通るときはそこで区切ってよい。','最初の数を1回目に数える／大きい数から小さい数を引く',[
    ['記号','6 ＋ 3 は いくつ？','add',[6,3],8,3],
    ['小さい数から','2 ＋ 7 は いくつ？','add',[2,7],8,5],
    ['0を足す','4 ＋ 0 は いくつ？','add',[4,0],4,4],
    ['同じ数を足す','5 ＋ 5 は いくつ？','add',[5,5],9,0],
    ['合流','ベンチに 8人います。4人 来ると、みんなで 何人？','add',[8,4]],
    ['別の式','7 ＋ 6 は いくつ？','add',[7,6]],
    ['集める','丸い石を 9こ、四角い石を 5こ 集めました。全部で 何こ？','add',[9,5]],
  ]],
  ['SUB','o1-sub-basic','as-sub-basic','o1-add-basic','基本の引き算','はじめの数から、取り除く数だけ動かす。残った数を数え、足し算で戻して確かめる。','引くところを足す／最初の位置も引いた1回に数える',[
    ['記号','9 − 4 は いくつ？','sub',[9,4],13,6],
    ['同じ数を引く','6 − 6 は いくつ？','sub',[6,6],12,1],
    ['0を引く','8 − 0 は いくつ？','sub',[8,0],8,8],
    ['数を変える','10 − 3 は いくつ？','sub',[10,3],13,8],
    ['持ち帰る','折り紙が 13まい。友だちに 5まいわたすと、何まい のこる？','sub',[13,5]],
    ['別の式','12 − 7 は いくつ？','sub',[12,7]],
    ['使った後','チケットが 15まい。6まい使うと、何まい のこる？','sub',[15,6]],
  ]],
  ['MUL','o2-mul-meaning','tb-o2-mul-meaning','o1-add-basic','同じ数ずつのまとまり','1組の中にある数と組の数を分け、同じ数の足し算で表す。','二つの数を足す／1組分だけを答える',[
    ['ふくろ','1ふくろに 4こずつ。3ふくろで 何こ？','mul',[4,3],7,4],
    ['皿が一つ','1皿に 6こずつ。1皿で 何こ？','mul',[6,1],7,6],
    ['組が同じ数','1箱に 5こずつ。5箱で 何こ？','mul',[5,5],10,5],
    ['花束','花が 1たばに 3本ずつ。6たばで 何本？','mul',[3,6],9,3],
    ['同じ行','● は 全部で 何こ？','array',[5,2]],
    ['座席','1列に 7席ずつ。4列で 何席？','mul',[7,4]],
    ['棚','1段に 8さつずつ。3段で 何さつ？','mul',[8,3]],
  ]],
  ['KUKU','o2-kuku','s2-kuku','o2-mul-meaning','九九を使う','一つ手前の積を使い、同じまとまりを1つ分足す。表で見直す。','同じ段の一つ手前の積を答える／かけるところを足す',[
    ['基本の積','7 × 4 は いくつ？','mul',[7,4],21,11],
    ['1をかける','8 × 1 は いくつ？','mul',[8,1],0,9],
    ['順序が変わる','3 × 9 は いくつ？','mul',[3,9],24,12],
    ['段が変わる','6 × 8 は いくつ？','mul',[6,8],42,14],
    ['別の段','5 × 8 は いくつ？','mul',[5,8]],
    ['配る枚数','6人に 9枚ずつ 配ります。合計は 何枚？','mul',[9,6]],
    ['等しいまとまり','9枚ずつ 8セット。全部で 何枚？','mul',[9,8]],
  ]],
  ['PLACE','n2-placevalue','s2-place','n1-three-digit-simple','百・十・一の位','百・十・一の場所にカードを並べ、空の位には0を置く。','空いている位の0を省く／百と一を逆から並べる',[
    ['十が空','100 が 3こ、10 が 0こ、1 が 5こ。どんな数？','place',[3,0,5],35,503],
    ['一が空','100 が 4こ、10 が 6こ、1 が 0こ。どんな数？','place',[4,6,0],46,64],
    ['空の位がない','100 が 2こ、10 が 7こ、1 が 8こ。どんな数？','place',[2,7,8],278,872],
    ['十がまた空','100 が 6こ、10 が 0こ、1 が 1こ。どんな数？','place',[6,0,1],61,106],
    ['箱とばら','100まいの はこが 7つと、ばらの 紙が 4まい。全部で 何まい？','place',[7,0,4]],
    ['一の位を読む','582 の 一の位の 数字は？','digit',[582,1]],
    ['百と十','100円玉が 9まい。10円玉が 3まい。全部で 何円？','place',[9,3,0]],
  ]],
  ['DIV','o3-div-meaning','b-group','o2-mul-meaning','分け方とわり算','「1組の数が決まっているか」「組の数が決まっているか」を、置きながら確かめる。','与えられた一組分や組数をそのまま答える／その数を一度だけ引く',[
    ['組を作る','15こを 3こずつ ふくろに入れると、何ふくろできますか？','quot',[15,3],3,12],
    ['一人に配る','24まいを 4人に 同じ数ずつ配ります。一人 何まい？','quot',[24,4],4,20],
    ['同じ数になる','16こを 4こずつ ふくろに入れると、何ふくろできますか？','quot',[16,4],4,12],
    ['人数が変わる','21本を 7人に 同じ数ずつ配ります。一人 何本？','quot',[21,7],7,14],
    ['一組分を読む','18こを 2こずつ 皿にのせます。何皿になりますか？','quot',[18,2]],
    ['各箱に入れる','28枚を 4箱に 同じ枚数ずつ入れます。1箱 何枚？','quot',[28,4]],
    ['一人分が1','9本を 9人に 同じ数ずつ配ると、一人 何本？','quot',[9,9]],
  ]],
  ['DFACT','o3-div-basic','b-basic','o2-kuku','基本のわり算','答えとわる数をかけて、はじめの数に戻るかを確かめる。','わる数を一度だけ引く（0より小さくはしない）／かけ算をする',[
    ['計算','32 ÷ 8 は いくつ？','quot',[32,8],24,256],
    ['1でわる','7 ÷ 1 は いくつ？','quot',[7,1],6,7],
    ['同じ種類の計算','18 ÷ 3 は いくつ？','quot',[18,3],15,54],
    ['別の段','54 ÷ 9 は いくつ？','quot',[54,9],45,486],
    ['式を読む','35 ÷ 7 は いくつ？','quot',[35,7]],
    ['かけ算から戻す','8 × □ ＝ 56。56 ÷ 8 の答えになる □ は いくつ？','quot',[56,8]],
    ['0をわる','0 ÷ 7 は いくつ？','quot',[0,7]],
  ]],
  ['SHIFT','n3-times10','s3-times10','n3-man','10倍と位の移り方','百・十・一の表で各数字を一つ上の位に移し、空いた一の位を0にする。','10を足す／100倍にする',[
    ['掛ける10','23 の 10倍は いくつ？','mul',[23,10],33,2300],
    ['一けた','7 の 10倍は いくつ？','mul',[7,10],17,700],
    ['0','0 の 10倍は いくつ？','mul',[0,10],10,0],
    ['間に0','304 の 10倍は いくつ？','mul',[304,10],314,30400],
    ['順に広げる','70 の 10倍は いくつ？','mul',[70,10]],
    ['同じ長さを並べる','160cm のテープを 同じ長さで10本 並べます。合計は 何cm？','mul',[160,10]],
    ['大きな数','2050 の 10倍は いくつ？','mul',[2050,10]],
  ]],
];

const roles=['anchor','probe','probe','replicate','independent','transfer','delayed'];
const stages={NCOUNT:'group/3',MATCH:'group/1',NCMP:'numbers/5',TEN:'make-ten/1',
  ADD:'combine/3',SUB:'remain/1',MUL:'kuku/1',KUKU:'kuku/8',PLACE:'place/5',
  DIV:'division/5',DFACT:'division/6',SHIFT:'multiply/9'};
const bits=mask=>mask.toString(2).padStart(4,'0');
const gridParts=([split,...rows])=>[rows.slice(0,split),rows.slice(split)];
const gridArea=rows=>rows.reduce((total,mask)=>total+bits(mask).replace(/0/g,'').length,0);
const isRectangle=rows=>rows.length>0&&/^0*1+0*$/.test(bits(rows[0]))&&rows.every(mask=>mask===rows[0]);
const numbered=(a,b)=>'\n1：'+a+'\n2：'+b;
const pictures=(a,b)=>numbered('● '.repeat(a).trim()||'なし','● '.repeat(b).trim()||'なし');

const fraction=(n,d)=>{
  if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(d)||d<1)throw Error('invalid fraction');
  return n+'/'+d;
};
const table=(a,b)=>'A：'+a+'　B：'+b;
const chart=(a,b)=>'A：'+('■ '.repeat(a).trim()||'なし')+'　B：'+('■ '.repeat(b).trim()||'なし');
const segment=(start,end,width)=>Array.from({length:width},(_,i)=>i>=start&&i<end?'■':'□').join(' ');

function evaluate(op,values){
  const [a,b,c]=values;
  switch(op){
    case 'stated':case 'marks':case 'hollow':return a;
    case 'add':case 'rows':return values.reduce((sum,n)=>sum+n,0);
    case 'collection':return a+b;
    case 'sumThree':return a+b+c;
    case 'estimateAdd':return Math.round(a/10)*10+Math.round(b/10)*10;
    case 'rangeCount':return values.slice(2).filter(n=>a<n&&n<b).length;
    case 'place4':return 1000*a+100*b+10*c+values[3];
    case 'segmentCompare':{
      const left=b-a,right=values[3]-c,mode=values[4];
      if(left<=0||right<=0)throw Error('segment requires a positive length');
      return [left===right?3:left>right?1:2,Math.abs(left-right),left,left===right?3:left<right?1:2][mode];
    }
    case 'chartCopy':{
      const matches=[0,1,2].filter(i=>values[i*2+2]===a&&values[i*2+3]===b);
      if(matches.length!==1)throw Error('the matching chart or table must be unique');
      return matches[0]+1;
    }
    case 'ratio':return fraction(a,b);
    case 'piece':return fraction(b,a);
    case 'groupChange':return a*Math.abs(c-b);
    case 'flatCount':return values.slice(1).filter(kind=>(kind===1||kind===2)===Boolean(a)).length;
    case 'clockPart':
      if(a<1||a>12||![0,30].includes(b)||![0,1].includes(c))throw Error('invalid checkup clock');
      return c===0?a:b;
    case 'ordinal':return c===0?b:a+1-b;
    case 'picRead':return [a,b,a+b,Math.abs(a-b)][c];
    case 'gridCount':{
      const [mode,...grids]=values;
      const [left,right]=gridParts(grids);
      const area1=gridArea(left),area2=gridArea(right);
      if(mode===0&&area1===area2)throw Error('equal grid areas in comparison');
      return [area1>area2?1:2,area1,Math.abs(area1-area2),4*left.length-area1][mode];
    }
    case 'gridJoin':{
      const [left,right]=gridParts(values).map(isRectangle);
      if(left===right)throw Error('rectangle choice must be unique');
      return left?1:2;
    }
    case 'expression':{
      const [, ,...terms]=values;
      const matches=[0,1,2].filter(i=>terms[3*i]===1&&terms[3*i+1]===a&&terms[3*i+2]===b);
      if(matches.length!==1)throw Error('requested expression must be unique');
      return matches[0]+1;
    }
    case 'sub':return a-b;
    case 'unpaired':return Math.abs(a-b);
    case 'max':return Math.max(a,b);
    case 'min':return Math.min(a,b);
    case 'mul':case 'array':return a*b;
    case 'units':return a*b+c;
    case 'balance':return a+b-c;
    case 'countSides':return values.slice(1).filter(s=>s===a).length;
    case 'largerAmount':{
      const left=a*b,right=c*values[3];
      if(left===right)throw Error('equal amounts have no larger choice');
      return left>right?1:2;
    }
    case 'equalShare':{
      if(values.length%3!==0)throw Error('three sharing options required');
      const size=values.length/3;
      const groups=[0,1,2].map(i=>values.slice(i*size,(i+1)*size));
      const results=groups.flatMap((g,i)=>g.every(value=>value===g[0])?[i+1]:[]);
      if(results.length!==1||new Set(groups.map(g=>g.reduce((sum,n)=>sum+n,0))).size!==1)
        throw Error('sharing options must have equal totals and exactly one fair split');
      return results[0];
    }
    case 'place':return 100*a+10*b+c;
    case 'digit':return Math.trunc(a/b)%10;
    case 'quot':
      if(b===0||a%b!==0) throw Error('nonintegral quotient');
      return a/b;
    default:throw Error('unknown foundation operation');
  }
}
function display(op,values){
  const [a,b]=values;
  const row=(n,glyph='●')=>Array(n).fill(glyph).join(' ');
  if(op==='marks'||op==='hollow'){
    const symbols=op==='marks'?['●','○']:['○','●'];
    const mixed=Array.from({length:a},(_,i)=>symbols[0]+(i<b?' '+symbols[1]:''));
    return '\n'+mixed.join(' ');
  }
  if(op==='rows'||op==='unpaired')return '\n'+row(a)+'\n'+row(b);
  if(op==='array')return '\n'+Array(b).fill(row(a)).join('\n');
  if(op==='picRead')return pictures(a,b);
  if(op==='collection')return '\n'+Array.from({length:Math.max(a,b)},(_,i)=>
    (i<a?'● ':'')+(i<b?'▲ ':'')).join('').trim();
  if(op==='segmentCompare'){
    const [,,start,end]=values;
    const width=Math.max(b,end);
    return numbered(segment(a,b,width),segment(start,end,width));
  }
  if(op==='chartCopy'){
    const fromGraph=values[8]===1;
    const stem=fromGraph?chart:table,option=fromGraph?table:chart;
    return '\n'+stem(a,b)+[0,1,2].map(i=>'\n'+(i+1)+'：'+option(values[i*2+2],values[i*2+3])).join('');
  }
  if(op==='piece')return '\n'+('■ '.repeat(b)+'□ '.repeat(a-b)).trim();
  if(op==='ordinal')return '\n'+Array.from({length:a},(_,i)=>i+1===b?'●':'○').join(' ');
  if(op==='gridCount'||op==='gridJoin'){
    const groups=gridParts(op==='gridCount'?values.slice(1):values);
    return groups.map((rows,i)=>'\n'+(i+1)+'の形\n'+rows.map(mask=>[...bits(mask)].map(bit=>bit==='1'?'■':'□').join(' ')).join('\n')).join('\n');
  }
  if(op==='expression')return [0,1,2].map(i=>{
    const [kind,left,right]=values.slice(2+3*i,5+3*i);
    return '\n'+(i+1)+'：'+left+(kind===1?' × ':' ＋ ')+right;
  }).join('');
  return '';
}
export function buildFoundationFamilies(designs,grades,stages) {
  return designs.map(([code,target,topic,related,title,practice,models,rows])=>{
    const grade=grades[code]??1;
    const items=rows.map(([context,prompt,op,args,h1,h2,options],index)=>{
      const answer=evaluate(op,args);
      const isFraction=typeof answer==='string';
      if(!isFraction&&(!Number.isSafeInteger(answer)||answer<0))throw Error('invalid answer for '+code);
      const choices=(options||(['max','min'].includes(op)?args:undefined))?.map(String);
      return {id:code+(index+1),role:roles[index],target,context,
        prompt:prompt+display(op,args),oracle:op,args,answer:String(answer),
        format:isFraction?'fraction':'integer',choices,predictions:index<4?{H1:String(h1),H2:String(h2)}:{}};
    });
    return {code,target,topic,related,title,grade,practice,stage:stages[code],models,items};
  });
}
const grades={MUL:2,KUKU:2,PLACE:2,DIV:3,DFACT:3,SHIFT:3};
export const foundations=buildFoundationFamilies(designs,grades,stages);
export const withFoundations=bank=>({...bank,families:[...bank.families,...foundations]});
