const {build,gcd}=(()=>{
// trial 78bb32701706d511322dda686a6cffabf7117e66 docs/meaning-motion.js
const topics=['a-basic','a-complement','as-add-transfer','as-sub-basic','as-sub-ten','as-sub-transfer','c-unit','c-equivalent','c-common','c-reduce','b-share','b-group','b-basic','b-remainder'];
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const slot=(i,side=0)=>[46+(i%5)*43+side*290,90+Math.floor(i/5)*43];
 const dot=(i,side,color)=>({id:`${side}-${i}`,x:slot(i,side)[0],y:slot(i,side)[1],color});
 function build(item,kind){
  if(!topics.includes(item.topic))return null;
  const {a,b,n,d,k}=item.parameters, frames=[], fraction=item.topic.startsWith('c-');
  const add=(caption,objects,extra={})=>frames.push({caption,objects:structuredClone(objects),...structuredClone(extra)});
  let prediction, expected;
  if(item.topic.startsWith('b-')){
   const {q,r=0}=item.parameters,share=item.topic==='b-share',total=d*q+r;
   const groupBox=g=>({id:'group-'+g,x:220+(g%3)*125,y:55+Math.floor(g/3)*82,w:110,h:74,label:share?`${g+1}人目`:`${g+1}組目`});
   const position=(g,i)=>{const box=groupBox(g);return[box.x+18+(i%3)*24,box.y+31+Math.floor(i/3)*16];};
   let objects=Array.from({length:total},(_,i)=>({id:'div-'+i,x:30+(i%9)*16,y:80+Math.floor(i/9)*16,color:'#167b60',radius:6}));
   let groups=share?Array.from({length:d},(_,i)=>groupBox(i)):[];
   add(share?`${total}この玉を、${d}人で同じ数ずつ分けます。`:`${total}この玉を、1組${d}こずつにまとめます。`,objects,{division:true,groups,total});
   prediction=share?'1人分の玉は、何こになるでしょう？':r?'残る玉は、何こになるでしょう？':'同じ個数ずつまとめると、何組できるでしょう？';expected=String(r?r:q);
   for(let step=0;step<q;step++){
    if(share){
     objects=objects.map((o,i)=>i>=step*d&&i<(step+1)*d?{...o,x:position(i%d,step)[0],y:position(i%d,step)[1],group:i%d}:o);
     add(`1人に1こずつ配ります（${step+1}回目）。`,objects,{operation:'share',division:true,groups,total});
    }else{
     groups.push(groupBox(step));objects=objects.map((o,i)=>i>=step*d&&i<(step+1)*d?{...o,x:position(step,i%d)[0],y:position(step,i%d)[1],group:step}:o);
     add(`${d}この玉を動かして、1組にまとめます。`,objects,{operation:'group',division:true,groups,total});
    }
   }
   if(r){objects=objects.map((o,i)=>i>=d*q?{...o,x:30+(i-d*q)*18,y:275,remainder:true}:o);add('どの組にも入らなかった玉を、残った玉の場所へ集めます。',objects,{operation:'remainder',division:true,groups,total,remainder:true});}
   add(share?`1人分は${q}こです。どの人も同じ数です。`:r?`あまりは${r}こです。${d}こより少なく、もう1組は作れません。`:`${d}こずつの組が、${q}組できました。`,objects,{answer:true,division:true,groups,total,remainder:!!r});
   // Hints demonstrate the first rounds; the learner completes the division.
   if(kind==='hint')frames.splice(Math.min(frames.length,3));
  }else if(fraction){
   const reduce=item.topic==='c-reduce', unit=item.topic==='c-unit';
   const startD=reduce?d*k:d, startN=reduce?n*k:n, divisor=reduce?gcd(startN,startD):1;
   const endD=reduce?startD/divisor:unit?d:d*k, endN=reduce?startN/divisor:unit?n:n*k;
   const band={id:'band',x:40,y:100,w:540,h:90,fill:unit?0:startN/startD,denominator:startD};
   const units=unit?Array.from({length:n},(_,i)=>({id:'unit-'+i,unit:true,x:40+i*540/d,y:210,w:540/d,h:90,color:'#167b60'})):[];
   add(unit?`1/${d}の帯を${n}こ集めます。上の「1」と比べます。`:`同じ大きさの「1」を、${startD}等分しています。`,[band,...units]);
   prediction=unit?'集めた量は、1の何分のいくつ？（例：2/5）':reduce?'区切りをまとめても、色のついた量は変わるでしょうか？':'区切りを細かくしても、色のついた量は変わるでしょうか？';expected=unit?`${n}/${d}`:'変わらない';
   if(unit){units.forEach(o=>{o.y=100;});add(`1/${d}の帯を、「1」の区切りに合わせて動かします。`,[band,...units],{operation:'collect'});}
   else {add(reduce?`${divisor}こ分の区切りを、1こにまとめます。`:`1つの区切りを、さらに${k}等分します。`,[{...band,denominator:endD}],{operation:'partition'});}
   add(`色のついた量は${endN}/${endD}です。`,[{...band,denominator:endD},...units],{answer:true});
  }else{
   const complement=item.topic==='a-complement', subtract=item.topic.startsWith('as-sub-');
   const right=complement?10-a:b;
   let objects=Array.from({length:a},(_,i)=>dot(i,0,'#167b60'));
   if(!subtract&&!complement)objects.push(...Array.from({length:right},(_,i)=>dot(i,1,'#b95810')));
   add(subtract?`${a}この玉から、${b}こ取ります。`:complement?`${a}この玉があります。空いた場所を見ます。`:`左に${a}こ、右に${b}こあります。`,objects,{ten:true});
   prediction=subtract?'取ったあと、玉はいくつ残るでしょう？':complement||item.topic==='as-add-transfer'?'左の枠を10こにするには、あといくつ必要？':'合わせると、玉はいくつになるでしょう？';
   expected=String(subtract?a-b:complement||item.topic==='as-add-transfer'?10-a:a+b);
   if(subtract){
    // First remove the ones beyond ten, then remove the rest from ten.
    const first=item.topic==='as-sub-transfer'?a-10:b;
    const move=(lo,hi)=>{objects=objects.map((o,i)=>i>=lo&&i<hi?{...o,x:slot(a-1-i,1)[0],y:slot(a-1-i,1)[1]+100,removed:true}:o);};
    if(first){move(a-first,a);add(`${first}この玉を、取った玉の場所へ動かします。`,objects,{operation:'remove',ten:true});}
    if(first<b){move(a-b,a-first);add(`10このまとまりから、あと${b-first}こ取ります。`,objects,{operation:'remove',ten:true});}
    if(b===0)add('0こ取るので、玉はそのままです。',objects,{ten:true});
   }else if(complement){
    objects.push(...Array.from({length:right},(_,i)=>({...dot(i,1,'#b95810'),origin:slot(i,1),x:slot(a+i)[0],y:slot(a+i)[1]})));
    add('空いた場所に玉を入れて、10こにします。',objects,{operation:'fill',ten:true});
   }else{
    const first=Math.min(right,10-a);
    objects=objects.map(o=>o.id.startsWith('1-')&&Number(o.id.slice(2))<first?{...o,x:slot(a+Number(o.id.slice(2)))[0],y:slot(a+Number(o.id.slice(2)))[1]}:o);
    add(first?`${first}この玉を、左の空いた場所へ動かします。`:'右の玉は0こなので、そのままです。',objects,{operation:'combine',ten:true});
    if(right>first){objects=objects.map(o=>o.id.startsWith('1-')&&Number(o.id.slice(2))>=first?{...o,x:slot(a+Number(o.id.slice(2)))[0],y:slot(a+Number(o.id.slice(2)))[1]}:o);add(`残りの${right-first}こを、10このまとまりの下へ動かします。`,objects,{operation:'combine',ten:true});}
   }
   const answer=complement?right:subtract?a-b:a+b;
   add(complement?`加えた玉は${answer}こです。`:subtract?`残った玉は${answer}こです。`:`合わせた玉は${answer}こです。`,objects,{answer:true,ten:true});
  }
  return {topic:item.topic,frames:kind==='hint'?frames.filter(f=>!f.answer):frames,prediction,expected,hint:kind==='hint'};
 }
return {build,gcd}
})()
// app 5a4d749f0420da9154dcdd97cff4ad7a594425de carry-data.js
const parts = ([a, b]) => ({ a, b, gap: 10 - a, rest: b - (10 - a), total: a + b });

  function numberIssue(row, phase, input) {
    if (!/^\d{1,2}$/.test(input)) return "blank";
    const n = Number(input);
    const { a, b, gap, rest } = row;
    if (n === row[phase]) return "";
    if (phase === "gap") return n === a ? "filled" : "gap";
    if (phase === "rest") return n === gap ? "taken" : n === b ? "allB" : "rest";
    return n === rest ? "onesOnly" : n === 10 ? "tenOnly" : "total";
  }

// app 5a4d749f0420da9154dcdd97cff4ad7a594425de division-data.js
const roles = {
    share: "一人分の 数",
    group: "できる 組の 数",
  };

// app 5a4d749f0420da9154dcdd97cff4ad7a594425de division-data.js
const total = ({d,q}) => d*q;
  const quantities = p => [
    {key:"total", label:"全部の 数", value:total(p), unit:"こ"},
    {key:"divisor", label:p.mode==="share"?"配る 人数":"一組分の 数", value:p.d, unit:p.mode==="share"?"人":"こ"},
    {key:"quotient", label:roles[p.mode], value:p.q, unit:p.unit},
  ];
  const diagramCounts = p => p.mode==="share" ? {groups:p.d,dots:p.q} : {groups:p.q,dots:p.d};

// app 5a4d749f0420da9154dcdd97cff4ad7a594425de division-data.js
const parseNumber = (text, unit = "") => {
    const value = text.normalize("NFKC").replace(/\s/g,"");
    const number = value.replace(new RegExp("(?:こ|個|組)$"), suffix =>
      suffix === unit || (suffix === "個" && unit === "こ") ? "" : suffix);
    return /^\d+$/.test(number) ? Number(number) : null;
  };

// app 5a4d749f0420da9154dcdd97cff4ad7a594425de division-data.js
function checkNumber(row,phase,text) {
    const value = parseNumber(text,phase==="inverse"?"":row.unit);
    if (value === null) return "formatNumber";
    return value === (phase==="inverse"?total(row):row.q) ? "" : phase==="inverse"?"inverse":"quotient";
  }

// portfolio 51404ccb8d3fd8747e6a7f56462c47d3f7f92d0f warizan-imi-anime.html
function getCompareGroupCols(count){
  if(count <= 1) return 1;
  if(count <= 4) return 2;
  return 3;
}

// app 5a4d749f0420da9154dcdd97cff4ad7a594425de grade-five-ratio-data.js
function fractionMatch(raw,answer) {
    const text=raw.normalize("NFKC").trim().replace(/⁄|∕/g,"/");
    const parts=/^(?:(\d{1,6})\s*と\s*)?(\d{1,7})\s*\/\s*(\d{1,7})$/.exec(text);
    if (!parts || Number(parts[3])===0) return null;
    const denominator=Number(parts[3]);
    const numerator=Number(parts[1]||0)*denominator+Number(parts[2]);
    return numerator*answer[1]===answer[0]*denominator;
  }

const ratio={fractionMatch}

function act(s,action,m){
// app 5a4d749f0420da9154dcdd97cff4ad7a594425de grade-five-division-fraction.js
if(action.startsWith("split-")) return {...s,factor:Number(action.slice(6))};
}

function check(item,s){
// app 5a4d749f0420da9154dcdd97cff4ad7a594425de grade-five-division-fraction.js
if(item.control==="frac-split") return s.factor===item.model.factor;
    return false;
  }

// app 5a4d749f0420da9154dcdd97cff4ad7a594425de grade-five-division-fraction.js
function fractionAnswer(raw,item) {
    const text=raw.normalize("NFKC").trim();
    if(/^\d{1,7}$/.test(text)) return Number(text)*item.answer[1]===item.answer[0];
    const same=ratio.fractionMatch(text,item.answer);
    if(same!==true||!item.simplest) return same;
    const denominator=Number(text.match(/\d+$/)?.[0]);
    return denominator===item.answer[1];
  }
