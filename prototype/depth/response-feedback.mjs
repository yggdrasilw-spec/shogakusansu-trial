import {markCorrectHeading,stopCorrectSound} from '../checkup/correct-feedback.mjs';
const isScored = value => value === 'correct' || value === 'wrong';

function numberAnswer(q) {
 const raw=String(q.answer);
 if(q.format==='fraction'||!raw.includes('/'))return raw;
 const [a,b]=raw.split('/').map(Number);
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b<=0)return raw;
 let x=Math.abs(a),y=b;
 while(y)[x,y]=[y,x%y];
 let denominator=b/x;
 while(denominator%2===0)denominator/=2;
 while(denominator%5===0)denominator/=5;
 return denominator===1?String(a/b):raw;
}
export function answerText(q,unit='') {
 if(!q.choices)return [numberAnswer(q),unit].filter(Boolean).join(' ');
 const at=q.choices.indexOf(q.answer);
 const label=q.labels?.[at];
 if(label)return q.answer+'：'+label;
 return q.prompt.split('\n').map(x=>x.trim()).find(line=>
   line.startsWith(q.answer+'：')||line.startsWith(q.answer+':'))||String(q.answer);
}
const explainByCode={
 G3CIRCLE:'中心から円までの半径は、中心を通る直径の半分です。',
 G5B2MULT:'同じ数を1回分、2回分と増やし、聞かれた番目の回数をかけます。',
 G5B2EXPR:'一つのまとまりの数に、同じまとまりがいくつあるかをかけます。',
 G3B3TICKS:'目盛り一つ分を求め、テープがまたぐ区間の数をかけます。',
 CAPCAL:'1 Lを10 dLに直し、同じ単位にしてから計算します。',
 LENMM:'1 cmを10 mmに直し、残りのmmと合わせます。',
 G3B2BOX:'残った数に、先に渡した数を足し戻します。',
 G5B4AREA:'底辺と、それに直角な高さをかけます。三角形はその半分です。',
 NCOUNT:'数えるものだけを見て、一つに一回ずつ数を対応させます。最後の数が全部です。',
 FEATURE:'机に触れるところを見ます。立てた円い筒の底や箱の面は平らです。',
 MATCH:'一つずつ組にします。組にできなかった側の数が余りです。',
 TRIQUAD:'すきまなく閉じている形を探し、まっすぐな辺を数えます。',
 CHARTCOPY:'AはAどうし、BはBどうしをくらべ、両方の数が合うものを選びます。',
 ALIGN:'左のはしを同じ場所にそろえ、右にはみ出すほうが長いと考えます。',
 CLOCKH:'短いはりは時を表します。長いはりが6なら30分、12ならちょうどです。',
 G5MEAN:'記録がある回の数で合計をわります。0の記録も一回に数えます。',
 G5B3CONCLUDE:'それぞれの全体を同じ大きさにそろえて、部分の割合をくらべます。',
 G5SPEED:'道のりを時間でわり、同じ一単位時間に進む道のりをくらべます。',
 G5B3FRACMEAN:'全体の量を分母、いくつ分かを分子に書きます。',
 G5RATIO:'比べる量を割合でわると、もとにした量が求まります。',
 G5B3BAND:'部分の数を全体の数でわり、100をかけて百分率にします。',
 ADDUNDO:'増えた分を、増えたあとにできた数から取りのぞきます。',
 'V3-D-01':'目盛り一つ分を求めて、0から棒の先までの区間の数をかけます。',
};
function explanation(q,code,fallback) {
 const [a,b,c,d]=q.args||[];
 // Apply an operation only when this item is asking for its numerical result.
 if(!q.choices&&q.oracle==='frac')return a+'/'+b+' と '+c+'/'+d+' を同じ分母に直してから、分子をたします。';
 const operators={add:'＋',sub:'−',mul:'×',quot:'÷',div:'÷',area:'×',array:'×',tile:'×'};
 if(!q.choices&&q.oracle==='units')return a+' × '+b+' ＋ '+c+' で単位をそろえます。';
 if(!q.choices&&q.oracle==='pct')return '部分の '+a+' を全体の '+b+' でわり、100をかけます。';
 if(!q.choices&&q.oracle==='gap')return '大きい '+Math.max(a,b)+' から小さい '+Math.min(a,b)+' をひきます。';
 if(!q.choices&&q.oracle==='place')return a+'が百の位、'+b+'が十の位、'+c+'が一の位です。'+(b===0?'十の位の0も書きます。':'');
 if(q.id==='G5B4AREA-3')return '底辺から頂点に向かい、底辺と直角に交わる線分が高さです。';
 if(explainByCode[code])return explainByCode[code];
 if(!q.choices&&operators[q.oracle]&&Number.isFinite(a)&&Number.isFinite(b))return a+' '+operators[q.oracle]+' '+b+' を計算します。';
 if(fallback)return fallback;
 return q.choices?'問題の条件を一つずつ照らし合わせると、この選択肢が合います。':'今の問題で聞かれた量と単位を、上の答えと照らし合わせましょう。';
}
export function checkFeedback(q,row,{prompt=q.prompt,unit='',fallback=''}={}) {
 if(!isScored(row.kind))return {kind:'held',prompt,questionId:q.id};
 const answer=answerText(q,unit);
 return {kind:row.kind,prompt,questionId:q.id,answer,reason:explanation(q,row.c,fallback)};
}

const forms={
 join:'はじめにあった数と、あとから加わった数を合わせます。',
 left:'はじめの数から、使ったり出ていったりした分をひきます。',
 more:'多いほうの数から少ないほうの数をひき、ちがいを求めます。',
 before:'知りたいのは変わる前の数です。変わった分を元に戻して考えます。',
 share:'全部を同じ数ずつに分け、一人分の数を求めます。',
 groups:'全部を決められた数ずつにまとめ、いくつのまとまりができるかを考えます。',
 total:'一つ分が同じまとまりを、いくつ分合わせるかを考えます。',
};
export function storyFeedback(card,step,row,prompt) {
 if(row.result==='held')return {kind:'held',prompt};
 const form=step==='form';
 const answer=form?card.expression+(!row.writtenResult?'':' ＝ '+card.answer):
   Array.isArray(card[step])?card[step][0]:card[step];
 const reasons={
   form:forms[card.skill],
   target:'最後の問いが、「'+card.target[0]+'」を聞いています。',
   relation:'文にある数が、何の数かに注目します。'+card.relation[0]+'。',
   meaning:'聞かれたのは「'+card.target[0]+'」です。何を数えたか、単位も見ます。',
   answer:'この式を計算します。'+card.expression+' ＝ '+card.answer+'。',
   check:'別の数で確かめます。'+card.other+' ＝ '+card.check+'。',
 };
 const writtenWrong=form&&row.writtenResult==='contrast';
 const kind=writtenWrong?'partial':row.result==='match'?'correct':row.result==='review'?'review':'wrong';
 return {kind,prompt,answer,reason:reasons[step]};
}

export function showFeedback(box,feedback,proceed,young=false,figure=null,read=null) {
 const el=(tag,text)=>{const node=document.createElement(tag);node.textContent=text;return node};
 const heading={
   correct:young?'○ あって いるよ':'○ 正解です',
   wrong:young?'こたえが ちがったよ':'正しい答えと ちがいました',
   partial:'式は合っています。計算は見直しましょう。',
   review:'別の書き方かもしれません',
   held:young?'あとで いいよ':'保留にしました',
 };
 const title=el('h1',heading[feedback.kind]);
 if(feedback.kind==='correct')markCorrectHeading(title);
 box.append(title);
 if(feedback.prompt)box.append(el('p',feedback.prompt));
 if(figure)box.append(figure);
 const note=feedback.kind==='held'?(young?'まちがいの きろくには しません。':'誤答には数えません。'):(young?'こたえ　':'正しい答えの例　')+feedback.answer;
 box.append(el('p',note));
 if(feedback.reason)box.append(el('p',feedback.reason));
 if(read)read(box,[heading[feedback.kind],note,feedback.reason].filter(Boolean).join('。'));
 const next=el('button','つぎへ');next.type='button';next.className='primary';next.dataset.feedbackNext='';
 next.addEventListener('click',()=>{stopCorrectSound();proceed()},{once:true});box.append(next);
}
