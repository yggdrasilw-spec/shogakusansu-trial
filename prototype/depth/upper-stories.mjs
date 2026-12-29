import {shuffle} from './mixed.mjs';
import {equalValue} from '../checkup/engine.mjs';

// Templates each pair a different context, values and bare calculation.
// Answers are independently checked with exact arithmetic in upper-test.mjs.
const cases=[
 [4,'share','シールが48枚あります。6人に同じ数ずつ配ります。1人分は何枚ですか。','48÷6|6×□=48|□×6=48','48×6','8','1人分の枚数|配る人数','6は人数|6は1人分の枚数','1人に8枚|8人に配る','63÷7','9'],
 [4,'pack','シールが48枚あります。1袋に6枚ずつ入れます。袋は何袋いりますか。','48÷6|6×□=48|□×6=48','48×6','8','袋の数|1袋の枚数','6は1袋の枚数|6は袋の数','8袋使う|1袋に8枚','54÷9','6'],
 [4,'times','青いひもは6 cm。赤いひもは青いひもの4倍です。赤いひもは何 cm ですか。','6×4|4×6|6+6+6+6','6+4','24','赤いひもの長さ|長さの差','4は青を1とした倍の数|4は長さの差','赤は24 cm|赤は青より24 cm長い','7×8','56'],
 [4,'back','青いひもは6 cm。赤いひもは青いひもより4 cm長いそうです。赤いひもは何 cm ですか。','6+4|4+6|□-4=6','6×4','10','赤いひもの長さ|長さの差','4は長さの差|4は倍の数','赤は10 cm|赤は青より10 cm長い','36+18','54'],
 [4,'share','色紙を同じ数ずつ9クラスに配り、全部で72枚使いました。1クラスに何枚配りましたか。','72÷9|9×□=72|□×9=72','72×9','8','1クラスの枚数|クラスの数','9はクラスの数|9は1クラスの枚数','1クラスに8枚|8クラスに配る','45÷5','9'],
 [4,'pack','カードを7枚ずつ束にします。全部で63枚です。束はいくつできますか。','63÷7|7×□=63|□×7=63','63×7','9','束の数|1束の枚数','7は1束の枚数|7は束の数','9束できる|1束が9枚','56÷8','7'],
 [4,'times','兄の持つカードは妹の3倍です。妹は14枚持っています。兄は何枚持っていますか。','14×3|3×14|14+14+14','14+3','42','兄の枚数|2人の合計','3は妹を1とした倍の数|3は枚数の差','兄は42枚|2人で42枚','13×5','65'],
 [4,'back','兄は妹より3枚多くカードを持っています。妹は14枚です。兄は何枚持っていますか。','14+3|3+14|□-3=14','14×3','17','兄の枚数|2人の合計','3は枚数の差|3は倍の数','兄は17枚|2人で17枚','47+26','73'],
 [6,'part','白い布は24 m。青い布は白い布の3/4倍です。青い布は何 m ですか。','24×3/4|3/4×24|24÷4×3|24×3÷4|24÷4/3','24÷3/4','18','青い布の長さ|白い布の長さ','白を1と見る|青を1と見る','青が18 m|白が18 m','20×2/5','8'],
 [6,'base','白い布の3/4倍が青い布の長さです。青い布は24 m。白い布は何 m ですか。','24÷3/4|24×4/3|4/3×24|24÷3×4|24×4÷3|□×3/4=24|3/4×□=24','24×3/4','32','白い布の長さ|青い布の長さ','白を1と見る|青を1と見る','白が32 m|青が32 m','15÷3/5','25'],
 [6,'total','赤と青の玉の数の比は3：4です。合わせて28個あります。赤は何個ですか。','28÷(3+4)×3|28÷7×3|28×3/7|3/7×28|28×3÷7|28÷(4+3)×3','28×3/4','12','赤の個数|全体の個数','28個は比の7に当たる|28個は比の4に当たる','赤が12個|青が12個','45÷9×2','10'],
 [6,'given','赤と青の玉の数の比は3：4です。青は28個あります。赤は何個ですか。','28÷4×3|28×3/4|3/4×28|28×3÷4','28÷7×3','21','赤の個数|全体の個数','28個は比の4に当たる|28個は比の7に当たる','赤が21個|青が21個','32÷4×5','40'],
 [6,'part','山頂までの道のりの2/5を歩きました。道のりは全部で35 km です。歩いたのは何 km ですか。','35×2/5|2/5×35|35÷5×2|35×2÷5|35÷5/2','35÷2/5','14','歩いた道のり|道のり全体','全体を1と見る|歩いた分を1と見る','歩いたのは14 km|残りは14 km','36×5/6','30'],
 [6,'base','漁港までの道のりの2/5を進むと、進んだ道のりは18 km でした。全部で何 km ですか。','18÷2/5|18×5/2|5/2×18|18÷2×5|18×5÷2|□×2/5=18|2/5×□=18','18×2/5','45','道のり全体|進んだ道のり','全体を1と見る|進んだ分を1と見る','全部で45 km|残りが45 km','16÷2/3','24'],
 [6,'total','36 m のロープを2：7に切り分けました。短い方は何 m ですか。','36÷(2+7)×2|36÷9×2|36×2/9|2/9×36|36×2÷9|36÷(7+2)×2','36×2/7','8','短い方の長さ|全体の長さ','36 m は比の9に当たる|36 m は比の7に当たる','短い方が8 m|長い方が8 m','48÷6×5','40'],
 [6,'given','短いひもと長いひもの長さの比は2：7です。長いひもが35 m のとき、短い方は何 m ですか。','35÷7×2|35×2/7|2/7×35|35×2÷7','35÷9×2','10','短い方の長さ|全体の長さ','35 m は比の7に当たる|35 m は比の9に当たる','短い方が10 m|長い方が10 m','54÷9×4','24']
];
export const cards=cases.map(([grade,skill,text,forms,foil,value,target,relation,meaning,check,result],id)=>({
 id,grade,skill,text,forms:forms.split('|'),foil,value,target:target.split('|'),relation:relation.split('|'),meaning:meaning.split('|'),check,result
}));
export const worked={
 share:'12枚を3人に分けます。〔4枚〕〔4枚〕〔4枚〕。12÷3＝4。4は1人分の枚数です。',
 pack:'12枚を3枚ずつ入れます。〔3枚〕〔3枚〕〔3枚〕〔3枚〕。12÷3＝4。4は袋の数です。',
 times:'5 cmの3倍は、5 cmを3つ分。5＋5＋5＝15、つまり5×3＝15 cmです。',
 back:'5 cmより3 cm長いときは、5 cmに3 cmをつぎ足します。5＋3＝8 cmです。',
 part:'元の長さ20 mを5等分すると1つ4 m。3/5倍なら3つ分で、20×3/5＝12 mです。',
 base:'元の長さの3/5が12 mなら、3つ分で12 m。1つ分は12÷3＝4 m。元の5つ分は4×5＝20 mです。',
 total:'比が2：3で合計15個なら、全体は2＋3＝5つ分。1つ分は15÷5＝3個。前の2つ分は6個です。',
 given:'比が2：3で後ろが15個なら、3つ分が15個。1つ分は15÷3＝5個。前の2つ分は10個です。'
};
export const phases=['form','target','relation','value','meaning','check'];
export const captions=['自分で作った式','求める量','数量の関係','示した式の計算','答えの意味','別の計算'];
export const clean=x=>String(x).normalize('NFKC').replace(/\s/g,'').replace(/[−ー]/g,'-').replace(/[*xX]/g,'×').replace(/∕/g,'/');
export function mark(card,step,input,hold=''){
 if(hold)return {kind:'held',hold};
 if(Array.isArray(card[step]))return {kind:input===card[step][0]?'correct':'contrast'};
 const x=clean(input).replace(/\((\d+\/[1-9]\d*)\)/g,'$1');
 if(step!=='form')return {kind:equalValue(x,step==='check'?card.result:card[step])?'correct':'contrast'};
 const sides=x.split('=');
 if(sides.length>2||!sides.every(Boolean))return {kind:'review'};
 const flip=sides.slice().reverse().join('=');
 if(x.includes('□')&&(card.forms.includes(x)||card.forms.includes(flip)))return {kind:'correct',notation:'equation'};
 const right=t=>/^(?:□|\d+(?:\.\d+)?|\d+\/[1-9]\d*)$/.test(t);
 if(sides.length===2&&right(sides[0])&&!right(sides[1]))sides.reverse();
 const [expr,v]=sides;
 if(v&&!right(v))return {kind:'review'};
 if(card.forms.includes(expr))return {kind:'correct',notation:expr===card.forms[0]?'direct':'alternative',
   ...(v&&v!=='□'?{written:equalValue(v,card.value)?'correct':'contrast'}:{})};
 return {kind:expr===card.foil?'contrast':'review'}
}
export function fresh(grade,second=false){
 const ids=shuffle(cards.filter(c=>c.grade===grade&&(c.id%8>=4)===second).map(c=>c.id));
 return {ids,second,rows:[],taught:[],index:0}
}
export function next(w){
 if(w.focus!=null){
   const phase=phases.slice(1).find(k=>!w.rows.some(r=>r.id===w.focus&&r.phase===k));
   return phase?{id:w.focus,phase}:null
 }
 return w.index<4?{id:w.ids[w.index],phase:'form'}:null
}
export function observe(w,value,hold='',previousHelp=false){
 const a=next(w);if(!a)throw Error('closed');
 const row={...a,...mark(cards[a.id],a.phase,value,hold),afterHelp:previousHelp||w.taught.length>0||a.phase==='value'||a.phase==='meaning'};
 w.rows.push(row);delete w.options;
 if(a.phase==='form')w.index++;
 if(hold==='support'){w.taught.push(a.id);w.lesson=a.id;delete w.focus}
 if(!next(w))delete w.focus;
 return row
}
export function canFocus(w,id){
 return w.index===4&&w.ids.includes(id)&&!w.taught.includes(id)&&!w.rows.some(r=>r.id===id&&r.phase!=='form')
}
