// No assessment data leaves this page. Worked examples use other numbers.
export const worked={
 DFACT:['18この いちごを 6人に 同じ数ずつ。6 × 3 ＝ 18 なので、1人に 3こ。18 ÷ 6 ＝ 3 です。','28 ÷ 4 は、4 × □ ＝ 28 の □ を 見つけます。4 × 7 ＝ 28。答えは 7。'],
 G3CIRCLE:['円の まん中から ふちまでが 半径です。まん中を 通って はしから はしまでが 直径。半径が 2本分 あります。','直径が 10 cmなら、10 ÷ 2 ＝ 5。半径は 5 cm。半径が 4 cmなら、4 × 2 ＝ 8。直径は 8 cm。'],
 G3B3TICKS:['下の図は 0から 24 cmまでに 6つの 間。1つの 間は 24 ÷ 6 ＝ 4 cm。Aから Bは 4つ分だから、4 × 4 ＝ 16 cm。','はしの 数も 使えます。Aは 4 cm、Bは 20 cm。20 − 4 ＝ 16 cm。別の テープで 3 cmから 8 cmなら、長さは 5 cm。'],
 G3BAR:['1目もりが 3人なら、2目もりは 6人、6目もりは 18人。ちがいは 長い方の 出た分。18 − 6 ＝ 12人です。','1目もり 5人で、2目もりと 3目もりなら、10人と 15人。合わせると 25人、ちがいは 5人です。'],
 G3B2BOX:['□ − 3 ＝ 8。□ は わたす前の 数です。のこった 8まいに 3まい もどすと、はじめは 11まい。','□ − 2 ＝ 7 なら、7 ＋ 2 ＝ 9。9まいから 2まい わたすと 7まいです。'],
 G3B3BARREAD:['グラフは 0から 18までに 6つの 間。1目もりは 18 ÷ 6 ＝ 3。ぼうは 4つ分。3 × 4 ＝ 12さつです。','1目もりが 4さつなら、同じ 4つ分でも 4 × 4 ＝ 16さつです。'],
 G3B3BARSCALE:['0から 18まで 6つの 間。線は 7本あっても 間は 6つ。1目もりは 18 ÷ 6 ＝ 3です。','10から 30まで 4つの 間なら、まず 30 − 10 ＝ 20。1目もりは 20 ÷ 4 ＝ 5です。'],
 G3B2SCALE:['0 gから 80 gまで 4つの 間なら、1目もりは 80 ÷ 4 ＝ 20 g。3つ目は 60 gです。','50 gから 同じ 幅で 2つ 進むと、50 ＋ 40 ＝ 90 g です。'],
 G3DUNIT:['1 mには 0.1 mが 10こ。1.7 mは 10こと 7こで 17こ。','2.3 mは 20こと 3こ。0.1 mが 23こです。'],
 G3FSUM:['1/8 と 2/8 は 同じ 大きさの 1/8 が 1こと 2こ。3こで 3/8 です。','2/7 ＋ 3/7 は、1/7 が 5こで 5/7。分けた数の 7は そのままです。'],
 G3B2REM:['14人が 4人ずつ 車に のると、3台で 12人。2人 のこるので もう1台。全部で 4台です。','16人が 4人ずつなら、4台で ぴったり。のこらないので 車は 足しません。'],
 G3B2ELAP:['7時50分から 8時まで 10分。8時から 8時20分まで 20分。合わせて 30分です。','10時55分から 11時5分なら、5分と 5分で 10分です。'],
 DIV:['8こを 2こずつ 入れると、2こが 4つ分。8 ÷ 2 ＝ 4ふくろ。','8こを 2人で 分けると、8 ÷ 2 ＝ 4。こちらの 4は、1人分の 4こです。']
};
function svg(label,vb,body){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 s.setAttribute('viewBox',vb);s.setAttribute('role','img');s.setAttribute('aria-label',label);
 s.style.cssText='width:100%;max-width:320px;font:16px system-ui;fill:#163745';
 s.innerHTML=body;
 return s;
}
export function bar({intervals,max,height},teach=false){
 const y=i=>184-21*i;
 const n=max/intervals;
 return svg('たての じくは 0から '+max+'さつまで。'+intervals+'つの 間。ぼうは 0から '+height+'区間分。','0 0 270 216',
  '<text x="22" y="21">さつ</text>'+
  Array.from({length:intervals+1},(_,i)=>'<path stroke="#587180" d="M54 '+y(i)+' H226"/>'+
    (i===0||i===intervals||teach?'<text x="46" text-anchor="end" y="'+(y(i)+5)+'">'+(n*i)+'</text>':'')).join('')+
  '<path fill="none" stroke="#163745" stroke-width="2" d="M64 '+y(intervals)+' V184 H226"/>'+
  '<rect x="115" y="'+y(height)+'" width="60" height="'+(21*height)+'" fill="#087e74"/>'+
  '<text x="145" y="206" text-anchor="middle">かりた 本</text>');
}
export function illustration(c){
 if(['G3B3BARREAD','G3B3BARSCALE'].includes(c))return bar({intervals:6,height:4,max:18},true);
 if(c==='G3CIRCLE')return svg('円の中心で直径を半分ずつに分ける','0 0 276 168',
 '<circle cx="138" cy="86" r="75" fill="#e1f5f2" stroke="#075f59" stroke-width="2"/><path d="M63 86H138" stroke="#06635c" stroke-width="5"/><path d="M138 86H213" stroke="#b74c06" stroke-width="5"/><circle cx="138" cy="86" r="4"/><text x="85" y="75">半径</text><text x="156" y="75">半径</text><text x="122" y="111">中心</text>');
 if(c==='G3B3TICKS')return svg('0、4、8、12、16、20、24センチ。Aは4、Bは20','0 0 280 106',
 '<path stroke="#163745" d="M20 62 H260"/><rect x="60" y="34" width="160" height="20" fill="#087e74"/><text x="54" y="25">A</text><text x="215" y="25">B</text>'+
 Array.from({length:7},(_,i)=>'<path stroke="#163745" d="M'+(20+40*i)+' 57v15"/><text text-anchor="middle" y="92" x="'+(20+40*i)+'">'+4*i+'</text>').join(''));
 return null;
}
