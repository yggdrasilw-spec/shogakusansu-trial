// Two complete, deliberately interleaved grade 3 forms. The view never receives
// the family name, answer, skill or unit before the expression is frozen.
export const resources=[
 [80,'おはなしのしき','式と理由を行き来する'],[81,'テープ図','何が全体か図で見る'],
 [162,'お話を読む','聞かれたことを探す'],[161,'式のもと','一つ分と全部を区別'],
 [160,'根拠カード','理由を選び式にする'],[164,'分ける話','一人分と何人分を区別'],
 [159,'あまり','答えを場面に戻す'],[185,'図で比べる','同じ数ずつと増減を区別'],
 [109,'まとまり','同じ数のくり返し'],[79,'割合ラボ','全体と部分を見分ける'],
 [193,'割合の3つの型','どの量が未知かを変える']
].map(([id,title,role],i)=>({id,title,role,url:'https://yggdrasilw-spec.github.io/sonohoka/'+["word-problem-lab/index.html","tape-diagram/index.html","bunshodai1.html","shiki_no_moto2.html","konkyo_master3.html","warizan_bunshodai.html","amari_warizan.html","kakezan_bunshodai_zukai.html","kakezan_bunshodai.html","wariai-lab/index.html","wariai-tokikata-lab/"][i]}));
const data=[
 ['left','SUB',81,'シールが 12 まい。3 まい つかいました。のこりは 何まい？','12-3','□+3=12|3+□=12|12-□=3','12+3','のこった数|はじめの数|つかった数','はじめから つかった分を のぞく|のこりに つかった分を もどす','9まい のこる|9まい つかった','15-7'],
 ['before','G3B2BOX',81,'シールを 3 まい つかって、12 まい のこりました。はじめは 何まい？','12+3','□-3=12|□-12=3','12-3','はじめの数|のこった数|つかった数','のこりに つかった分を もどす|のこりから もう一度 のぞく','15まい あった|15まい のこる','14+7'],
 ['share','DIV',164,'あめ 12 こを 3 人で 同じ数ずつ 分けます。1 人分は 何こ？','12÷3','□×3=12|3×□=12|□+□+□=12','12×3','1人分の数|人数|全部の数','3は 人数|3は 1人分の数','1人に 4こ|4人に 分ける','24÷3'],
 ['groups','DIV',164,'あめ 12 こを 1 ふくろに 3 こずつ 入れます。何ふくろ できますか？','12÷3','3×□=12|□×3=12','12×3','ふくろの数|1ふくろの数|全部の数','3は 1ふくろの数|3は ふくろの数','4ふくろ できる|1ふくろに 4こ','20÷4'],
 ['total','MUL',185,'あめが 3 ふくろ。1 ふくろに 4 こずつ 入っています。全部で 何こ？','4×3','4+4+4|□÷3=4|□÷4=3','4+3','全部の数|ふくろの数|1ふくろの数','4こが 3つ分|4こに 3こを たす','全部で 12こ|12ふくろ ある','6×3'],
 ['left','SUB',81,'鳥が 18 わ いました。8 わ 飛んでいきました。今は 何わ いますか？','18-8','□+8=18|8+□=18|18-□=8','18+8','今の数|前の数|飛んだ数','前の数から 飛んだ分を のぞく|前の数に 飛んだ分を たす','今 10わ いる|10わ 飛んだ','15-6'],
 ['before','G3B2BOX',81,'鳥が 6 わ 飛んでいきました。今は 13 わ。飛ぶ前は 何わ いましたか？','13+6','□-6=13|□-13=6','13-6','前の数|今の数|飛んだ数','今の数に 飛んだ分を もどす|今の数から 飛んだ分を のぞく','前は 19わ|今は 19わ','18+5'],
 ['share','DIV',164,'28 本の 花を 4 つの 花びんに 同じ数ずつ さします。1 つの 花びんに 何本？','28÷4','□×4=28|4×□=28|□+□+□+□=28','28×4','1つ分の花の数|花びんの数|全部の花の数','4は 花びんの数|4は 1つ分の花の数','1つに 7本|花びんが 7つ','32÷4'],
 ['groups','DIV',164,'花が 30 本。5 本で 1 たば 作ります。何たば できますか？','30÷5','5×□=30|□×5=30','30×5','たばの数|1たばの本数|全部の本数','5本は 1たばの本数|5は はじめから 分かっていた たばの数','6たば できる|1たばに 6本','18÷6'],
 ['total','MUL',185,'4 人が えんぴつを 5 本ずつ 持っています。みんなで 何本 持っていますか？','5×4','5+5+5+5|□÷4=5|□÷5=4','5+4','全部の本数|人数|1人分の本数','5本が 4人分|人数と 本数を たす','みんなで 20本|1人に 20本','7×4']
];
export function calc(x){
 const [,a,o,b]=/^(\d+)([+×÷-])(\d+)$/.exec(x);
 return String(o==='+'?+a + +b:o==='-'?a-b:o==='×'?a*b:a/b);
}
export const cards=data.map(([skill,code,link,story,expression,also,foil,target,relation,meaning,other],i)=>({
 id:i,skill,code,link,story,expression,also:also.split('|'),foil,target:target.split('|'),relation:relation.split('|'),meaning:meaning.split('|'),other,
 answer:calc(expression),check:calc(other)
}));
export const shuffle=(xs,random=Math.random)=>{
 const out=[...xs];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out;
};
const normalize=x=>x.normalize('NFKC').replace(/\s/g,'').replace(/[*/xX]/g,c=>c==='/'?'÷':'×').replace(/−/g,'-');
export function mark(c,step,value,hold){
 if(hold)return {result:'held',hold};
 const x=normalize(value);
 if(!x)return {result:'empty'};
 if(step!=='form'){
   if(['answer','check'].includes(step)&&!/^\d+$/.test(x))return {result:'review'};
   return {result:(Array.isArray(c[step])?c[step][0]===value:c[step]===x)?'match':'contrast'};
 }
 const pair=x.split('=');
 const rev=t=>t.includes('=')?t.split('=').reverse().join('='):t;
 if(c.also.includes(x)||c.also.includes(rev(x)))return {result:'match',notation:x.includes('□')?'box':'repetition'};
 const standalone=t=>/^(?:\d+|□)$/.test(t);
 const sides=pair.length===2&&standalone(pair[0])!==standalone(pair[1])?
   (standalone(pair[0])?[pair[1],pair[0]]:pair):[x,null];
 const [expr,asserted]=sides;
 const form=notation=>{
   const writtenResult=asserted&&asserted!=='□'?(+asserted===+c.answer?'match':'contrast'):null;
   return {result:'match',notation,...(writtenResult?{writtenResult}:{})};
 };
 if(expr===c.expression)return form('direct');
 if(!expr.includes('□')&&c.also.includes(expr))return form('repetition');
 const [,a,o,b]=/^(\d+)(.)(\d+)$/.exec(c.expression);
 if(['+','×'].includes(o)&&expr===b+o+a)return form(o==='×'?'factorOrder':'direct');
 if(expr===c.foil||(['+','×'].includes(c.foil.match(/\D/)[0])&&expr===c.foil.split(/\D/).reverse().join(c.foil.match(/\D/)[0])))return {result:'contrast'};
 return {result:'review'}; // bare answers, novel arguments and malformed inputs are unclassified
}
export const phases=['form','target','relation','answer','meaning','check'];
export function block(offset=0){
 const ids=cards.slice(offset,offset+5).map(c=>c.id);
 return phases.flatMap(step=>shuffle(ids).map(id=>({id,step,options:shuffle(cards[id][step] instanceof Array?cards[id][step]:[])})));
}
export const proficiency={channels:['accuracy','mental','written'],minIndependentBlocks:2,requiredTime:null,
 source:'本人が選んだ方法と別日の支援なしの別問。外部得点や所要秒からは推定しない'};

export const examples={
 left:['シールが 8 まい。2 まい使うと、その分へります。8 − 2 ＝ 6 まい がのこります。','鳥が 11 わ。4 わ飛ぶと、11 − 4 ＝ 7 わ です。'],
 before:['2 まい使って 8 まいのこったら、使った分をもどします。8 ＋ 2 ＝ 10 まい が はじめの数です。','4 わ飛んで 7 わいるなら、飛ぶ前は 7 ＋ 4 ＝ 11 わ です。'],
 share:['8 こを 2 人に同じ数ずつ。2人に分けた 1人分は 8 ÷ 2 ＝ 4こ。','花 15 本を 3 つの花びんに同じ数ずつ。1つ分は 15 ÷ 3 ＝ 5 本 です。'],
 groups:['8 こを 2 こずつ。2こがいくつ分かを数えます。8 ÷ 2 ＝ 4 ふくろ。','花 15 本を 3 本ずつたばにします。15 ÷ 3 ＝ 5 たば です。'],
 total:['2 こずつ 4 ふくろ。2 ＋ 2 ＋ 2 ＋ 2 ＝ 8。短く書くと 2 × 4 ＝ 8 こ です。','1 人 3 本ずつ 5 人なら、3 × 5 ＝ 15 本 です。']
};
// Never project a numerical match onto a relationship or a method.
export function evidence(s,id){
 const rows=[...s.previous,...s.rows].filter(r=>r.id===id);
 return Object.fromEntries(phases.map(k=>[k,rows.find(r=>r.step===k)||{id,step:k,result:'unknown'}]));
}
export function nextHelp(s,id){
 const a=evidence(s,id);
 if(Object.values(a).some(r=>r.hold==='input'||r.hold==='reading'))return 'access';
 if(a.target.result==='contrast')return 'target';
 if(a.relation.result==='contrast')return 'relation';
 if(a.form.result==='review')return 'review';
 if(a.form.result==='contrast')return 'form';
 if(a.answer.result==='contrast'&&a.check.result==='contrast')return 'calculation';
 if(a.meaning.result==='contrast')return 'meaning';
 return 'open';
}
export function pathLabel(s,id){
 if(s.supported?.includes(id))return '＋ 説明を開いた';
 const observations=[...(s.previous||[]),...s.rows].filter(r=>r.id===id);
 if(!observations.length)return id>=5&&s.supported?.includes(id-5)?'説明のあとの 別のお話 ・ まだ':'・ まだ';
 if(observations.every(r=>r.result==='held'))return 'Ⅱ いまは お休み';
 if(id>=5&&s.supportedAtStart?.includes(id-5))return '◇ 説明のあとの 別のお話';
 return '自分で 試したお話';
}
// Only after the five independent expressions are frozen. Do not use the
// other answers to impute missing dimensions of unselected stories.
export function focusOne(s,id){
 if(s.rows.length!==5||s.rows.some(r=>r.step!=='form')||!s.rows.some(r=>r.id===id)||!s.pause)throw Error('not_frozen');
 const tasks=s.queue.filter(t=>t.id===id);
 if(tasks.length!==5||tasks.some((t,i)=>t.step!==phases[i+1]))throw Error('incomplete');
 s.focus=id;s.queue=tasks;s.pause=false;
}
