// Geometry is derived from the item stimulus. Never read the answer in a drawing.
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const ink='#164050',sea='#05776b',sand='#fff1ca';
const line=(x,y,u,v,w=2,color=ink)=>'<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'" stroke="'+color+'" stroke-width="'+w+'"/>';
const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>';
const dot=(x,y,r=9,fill=sea)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+ink+'" stroke-width="1.6"/>';
function svg(h,alt,body){
 const s=document.createElementNS('http://www.w3.org/2000/svg','svg');
 s.setAttribute('viewBox','0 0 300 '+h);s.setAttribute('aria-label',alt);s.setAttribute('role','img');
 s.style.cssText='max-width:330px;width:100%;display:block;font-size:17px;fill:'+ink;
 s.innerHTML=body;return s
}
const marks=(n,k='まる')=>Array(n).fill(k).join('、')||'なし';
export function clock(h,m){
 const pt=(v,r)=>[150+r*Math.sin(v*Math.PI/6),108-r*Math.cos(v*Math.PI/6)];
 const hand=(v,r,w,color)=>line(150,108,...pt(v,r),w,color);
 const a=m===0?h+' の うえ':h+' と '+(h%12+1)+' の あいだ';
 return svg(217,'みじかい はりは '+a+'。ながい はりは '+(m?6:12)+' の ほうこう。',
 dot(150,108,101,'#fff')+seq(12,i=>{const [x,y]=pt(i,84);return line(...pt(i,94),...pt(i,100))+label(x,y+6,i||12)})+
 hand(h+m/60,49,8,'#a14505')+hand(m/5,69,4,ink)+dot(150,108,5,ink))
}
export function tape(args,grid=false){
 const [a,b,c,d]=args;
 const size=248/Math.max(b,d);
 const strip=(l,r,y,i)=>label(14,y+20,i)+'<rect x="'+(36+size*l)+'" y="'+y+'" width="'+((r-l)*size)+'" height="26" fill="#b8e7df" stroke="'+ink+'" stroke-width="2"/>'+
  (grid?seq(r-l-1,k=>line(36+(k+1+l)*size,y,36+(k+1+l)*size,y+26,1)): '');
 return svg(97,'1ばん '+marks(a,'あき')+' のあとに '+marks(b-a,'ます')+'。2ばん '+marks(c,'あき')+' のあとに '+marks(d-c,'ます'),strip(a,b,12,1)+strip(c,d,59,2))
}
function solid(k){
 const fill='#c5eae4';
 if(k==='o')return dot(0,36,19,sand);
 if(k==='u')return '<path fill="'+fill+'" d="M-16 16V49 A16 6 0 0 0 16 49V16Z"/><ellipse cx="0" cy="16" rx="16" ry="6" fill="#fff"/>';
 if(k==='h')return '<path fill="'+fill+'" d="M-15 21H15A7 17 0 1 1 15 55H-15A7 17 0 1 1 -15 21Z"/><ellipse cx="15" cy="38" rx="7" ry="17" fill="#fff"/>';
 throw Error("shape");
}
export function solids(types){
 const alt={o:'ぼうる',b:'はこ',d:'さいころ',u:'たてた つつ',h:'よこに した つつ'};
 return svg(84,Array.from(types,k=>alt[k]).join('、'),line(3,56,297,56,2)+seq(types.length,i=>{
   const k=types[i],x=150+(i-(types.length-1)/2)*Math.min(74,296/types.length);
   const y=k==='b'?32:22;
   const box='<path fill="#bee5e3" d="M-20 '+y+'l9 -8H21V47L12 55H-20Z"/><path fill="none" d="M-20 '+y+'H12V55M12 '+y+'L21 '+(y-8)+'"/>'+(k==='d'?dot(-4,38,3,ink):'');
   return '<g transform="translate('+x+' 0)" stroke="'+ink+'" stroke-width="1.7">'+(('bd'.includes(k))?box:solid(k))+'</g>'
 }))
}
function picture(list){
 const paths={'△':'M0 -19L19 15H-19Z','▽':'M0 19L19 -15H-19Z','▷':'M18 0L-14 18V-18Z','◇':'M0 -19L17 0L0 19L-17 0Z','□':'M-16 -16H16V16H-16Z',open:'M-16 -16H16V16H-16V0'};
 const names={'△':'3ぼんで とじて うえむき','▽':'3ぼんで とじて したむき','▷':'3ぼんで とじて よこむき','◇':'4ほんで とじて ななめ','□':'4ほんで とじた かたち','○':'まる',open:'4ほんで すきまあり'};
 return svg(73,list.map(k=>names[k]).join('、'),seq(list.length,i=>{
  const x=150+(i-(list.length-1)/2)*Math.min(66,300/list.length);
  return '<g transform="translate('+x+' 36) scale('+(list.length>6?0.88:1)+')" stroke="'+ink+'" stroke-width="2.5" fill="none">'+(paths[list[i]]?'<path d="'+paths[list[i]]+'"/>':'<circle r="17"/>')+'</g>'
 }))
}
export function groupRows(a,b,table=false){
 if(table)return svg(68,'A は '+a+'、B は '+b,line(70,32,230,32,1)+line(150,3,150,64,1)+label(110,23,'A')+label(190,23,'B')+label(110,55,a)+label(190,55,b));
 return svg(64,'A は '+marks(a,'ます')+'。B は '+marks(b,'ます'),[a,b].map((n,i)=>label(23,23+31*i,i?'B':'A')+seq(n,j=>'<rect x="'+(44+31*j)+'" y="'+(4+31*i)+'" width="25" height="22" fill="#b8e7df" stroke="'+ink+'" stroke-width="2"/>')).join(''))
}
export function view(c,q){
 const [a,b,k]=q.args, i=Number(q.id.at(-1))-1;
 let prompt=q.prompt,fig=null,unit='',options=null;
 if(c==='CLOCKH'){fig=clock(a,b);prompt=k?'なんぷん？　ふんの かずを かこう。':b?'なんじはん？　じの かずを かこう。':'なんじ ですか。';unit=k?'ふん':b?'じはん':'じ'}
 if(c==='FEATURE'){
   const list=['bod u','bbdu','ouud','buh','uhh','booh','bbb uo'][i].replaceAll(' ','');
   prompt=i===5?'したが たいらに ついて いない ものは いくつ？':'つくえに たいらな ところが つく ものは いくつ？';fig=solids(list)
 }
 if(c==='NCOUNT'){
   const rows=q.prompt.split('\n').slice(1).map(x=>x.split(' '));
   prompt=['くろい まるは いくつ？','はこの なかは いくつ？','くろい まるは いくつ？','くろい まるだけ いくつ？','くろい まるは ぜんぶで いくつ？','しろい まるだけ いくつ？','くろい まるは ぜんぶで いくつ？'][i];
   fig=svg(rows.length>1?106:75,rows.map(r=>r.map(t=>t==='●'?'くろ':'しろ').join('、')).join('。')||'からの はこ',rows.length?rows.map((r,h)=>seq(r.length,j=>dot(150+(j-(r.length-1)/2)*Math.min(43,287/r.length),34+h*43,11,r[j]==='●'?ink:'#fff'))).join(''):'<rect x="42" y="6" width="216" height="62" rx="6" fill="none" stroke="#465a62" stroke-width="3"/>')
 }
 if(c==='PICT'){
   prompt=['1ばんの まるは いくつ？','2ばんの まるは いくつ？','あわせて いくつ？','いくつ ちがう？'][k];
   fig=svg(104,'1ばん '+marks(a)+'。2ばん '+marks(b),[a,b].map((n,h)=>label(17,34+44*h,h+1)+seq(n,j=>dot(46+j*29,28+h*44))).join(''))
 }
 if(c==='ALIGN'){prompt='ひだりの はしを そろえて くらべよう。\n'+(i===4?'みじかいのは どっち？':'ながいのは どっち？');fig=tape(q.args)}
 if(c==='TRIQUAD'){
   const list=i===4?['△','open','□']:i===6?['△','▽','▷','○']:q.prompt.match(/[△▽▷□○◇]/g);
   if(list?.length){prompt=a===3?'さんかくは いくつ？':'しかくは いくつ？';fig=picture(list)}
 }
 if(c==='CHARTCOPY'){
   const flip=!!q.args[8];prompt=flip?'グラフと あう ひょうは どれ？':'ひょうと あう グラフは どれ？';
   fig=groupRows(a,b,!flip);options=q.choices.map((value,j)=>({value,fig:groupRows(q.args[2+j*2],q.args[3+j*2],flip)}))
 }
 if(q.id==='MATCH1')prompt='カップが 7こ。おさらが 4まい。\nひとつずつ のせると、カップは いくつ あまる？';
 if(q.id==='PLACE1')prompt='100が 3こ、10が 0こ、1が 5こ。\nどんな かず？';
 if(q.id==='LENMM1'){prompt='3 cm 4 mm は、ぜんぶで なん mm？';unit='mm'}
 if(q.id==='TIMEU1'){prompt='1じかん 20ぷんは、ぜんぶで なんぷん？';unit='ふん'}
 return {prompt,fig,unit,options}
}
