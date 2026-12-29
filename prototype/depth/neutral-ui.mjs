import {start,restore,student,answer,advance,feedback} from './neutral-routes.mjs';
import {supplements} from './neutral-probes.mjs';
const code=new URLSearchParams(location.search).get('code'),box=document.querySelector('#card');
const el=(tag,t='',cls='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=t;return x};
const btn=(text,fn,c)=>{const b=el('button',text,c);b.type='button';b.onclick=()=>{if(b.isConnected)fn()};return b};
function extraPicture(v,explained){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 let h=144,alt='',art='';
 const ink='#143947',teal='#117771';
 const txt=(x,y,t)=>'<text x="'+x+'" y="'+y+'" fill="'+ink+'" stroke="none" font-size="18" text-anchor="middle">'+t+'</text>';
 const path=(d,fill='none')=>'<path d="'+d+'" fill="'+fill+'"/>';
 const dot=(x,y,r,fill=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 if(v.type==='dots'){
   h=92;
   v.rows.forEach((line,i)=>{
     const name=v.labels?'AB'[i]:'';
     if(name)art+=txt(16,28+44*i,name);
     alt+=name+Array.from(line,c=>c==='1'?'くろ':'しろ').join('、')+'。';
     Array.from(line,(c,j)=>{art+=dot(47+34*j,23+44*i,11,c==='1'?ink:'white')})
   })
 }else if(v.type==='sets'){
   h=162;
   v.rows.forEach((row,i)=>{
     const y=i*54;
     alt+='ABC'[i]+' '+row.join('こ、')+'こ。';
     art+=txt(14,y+32,'ABC'[i]);
     row.forEach((n,j)=>{
       const x=34+j*79;
       art+=path('M'+x+' '+(y+4)+'h72v44h-72Z',explained&&row.every(k=>k===n)?'#caf3e8':'#fff');
       for(let k=0;k<n;k++)art+=dot(x+15+k%3*21,y+16+20*Math.floor(k/3),6)
     })
   })
 }else if(v.type==='redistribute'){
   h=explained?164:108;
   art=txt(49,21,'A')+txt(136,21,'B')+txt(223,21,'C');
   const boxes=(values,y)=>{
     values.forEach((n,j)=>{
       const x=12+87*j;
       art+=path('M'+x+' '+y+'h74v52h-74Z',y===108?'#caf3e8':'white');
       for(let k=0;k<n;k++)art+=dot(x+23+k%2*28,y+14+24*Math.floor(k/2),8)
     });
     alt+=values.map((n,j)=>'ABC'[j]+'に'+n+'こ').join('、')+'。'
   };
   boxes(v.before,30);
   if(explained){art+=path('M136 85V95H49M57 89L49 95L57 101');boxes(v.after,108)}
 }else if(v.type==='shapes'){
   h=92;
   const names={u:'上向きの三角',r:'右向きの三角',q:'四角',d:'下向きの三角',b:'はこ',c:'たてた かん',o:'ボール'};
   const shapes={u:'M4 62L29 18L54 62Z',d:'M4 18L29 62L54 18Z',r:'M6 14L51 40L6 66Z',q:'M6 16H54V64H6Z',
    b:'M7 29H42V69H7ZM7 29L20 18H55V58L42 69M42 29L55 18',c:'M9 25V64Q30 74 51 64V25M9 25a21 7 0 1 0 42 0a21 7 0 1 0 -42 0'};
   for(const [i,c] of Array.from(v.shapes).entries()){
     const outline={u:'下が横の線で、上に角',r:'左がたての線で、右に角',d:'上が横の線で、下に角',q:'上と下が横の線、左と右がたての線'};
     alt+=(outline[c]||names[c])+'。';
     art+='<g transform="translate('+(4+67*i)+' 0)">'+(c==='o'?dot(30,47,22,'white')+path('M16 30 Q40 36 41 66'):path(shapes[c]))+'</g>'
   }
   if(v.shapes.includes('b')){
     art+=path('M2 69H270');
     if(explained)Array.from(v.shapes,(c,i)=>{
       if(c==='o')return;
       const x=4+67*i;
       art+='<path stroke="'+teal+'" stroke-width="5" d="M'+(x+(c==='c'?9:7))+' 69h'+(c==='c'?42:35)+'"/>'
     })
   }
 }else if(v.type==='move'){
   h=108;
   const bar=(a,b,y)=>path('M'+(16+a*34)+' '+y+'h'+((b-a)*34)+'v18H'+(16+a*34)+'Z',teal);
   art+=bar(v.a,v.b,6)+path('M16 35H254');
   for(let i=0;i<=7;i++){
     const x=16+34*i;
     art+=path('M'+x+' 25V43')+txt(x,64,i)
   }
   if(explained)art+=bar(0,v.b-v.a,79);
   alt='0から7のめもり。テープは'+v.a+'から'+v.b+'まで。'+(explained?'うごかすと0から'+(v.b-v.a)+'まで。':'')
 }else if(v.type==='lengths'){
   h=112;
   v.rows.forEach(([unit,count],i)=>{
     const y=14+i*49, width=unit*19, label='AB'[i];
     art+=txt(16,y+19,label);
     for(let n=0;n<count;n++)art+=path('M'+(36+n*width)+' '+y+'h'+width+'v23h-'+width+'Z',i?'#ffdd9a':'#caf3e8');
     art+=txt(36+count*width/2,y+41,unit+' cm × '+count+' まい');
     alt+=label+'は'+unit+'センチメートルが'+count+'まい、'+(unit*count)+'センチメートル。'
   })
 }else if(v.type==='angles'){
   v.rows.forEach(([angle,r],i)=>{
     const x=i?174:51,t=angle*Math.PI/180;
     const p=l=>(x+l*Math.cos(t))+' '+(90-l*Math.sin(t));
     art+=path('M'+(x+r)+' 90H'+x+'L'+p(r))+path('M'+(x+16)+' 90A16 16 0 0 0 '+p(16))+dot(x,90,2)+txt(x+10,124,'AB'[i]);
     alt+='AB'[i]+'は右向きの線と'+({45:'右上',60:'右上',90:'真上',120:'左上'})[angle]+'向きの線。'
   })
 }else return null;
 svg.setAttribute('role','img');svg.setAttribute('aria-label',alt);svg.setAttribute('viewBox','0 0 272 '+h);
 svg.innerHTML='<g stroke="'+ink+'" stroke-width="2.4" stroke-linejoin="round">'+art+'</g>';
 return svg
}
function picture(v,explained=false){
 const special=extraPicture(v,explained);if(special)return special;
 const d=el('figure');
 function cells(rows,name=''){
   if(name)d.append(el('strong',name));
   const g=el('div','','grid');g.style.gridTemplateColumns='repeat('+rows[0].length+',1fr)';
   g.setAttribute('role','img');
   g.setAttribute('aria-label',rows.map(line=>Array.from(line,x=>x==='1'?'ぬった':'しろ').join('、')).join('、つぎのだん、'));
   for(const x of rows.join(''))g.append(el('i','',x==='1'?'fill':''));
   d.append(g)
 }
 if(v.type==='cells')cells(v.rows);
 if(v.type==='compare'){cells(v.left,'A');cells(v.right,'B')}
 if(v.type==='strips')v.rows.forEach((r,i)=>cells([r],i?'B':'A'));
 if(v.type==='table'||v.type==='views'){
   const table=el('table');
   const rows=v.type==='table'?[['箱の数',...v.x],['重さ(g)',...v.y]]:[['形','上','横','正面'],...v.rows];
   for(const [i,row] of rows.entries()){
     const tr=el('tr');row.forEach((t,j)=>tr.append(el(!j||!i&&v.type==='views'?'th':'td',t)));
     table.append(tr)
   }
   d.append(table)
 }
 if(v.type==='bands'){
   v.rows.forEach(([n,p],i)=>{
     const b=el('div','','band'),fill=el('b');fill.style.width=p+'%';b.append(fill);
     d.append(el('strong',(i?'B':'A')+'　'+n+'人のうち '+p+'％'),b)
   });
   d.append(el('small','帯1本はそれぞれの組の全員です。'))
 }
 if(['triangle','circle','lines'].includes(v.type)){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
   svg.setAttribute('viewBox','0 0 260 156');svg.setAttribute('role','img');
   let alt,body;
   if(v.type==='triangle'){
     const side=v.mark==='edge';
     alt=side?'三角形の下の線が太い':'三角形のいちばん上に黒い点';
     body='<path d="M38 134L111 18L222 134Z"/>'+(side?'<path stroke-width="11" d="M38 134H222"/>':'<circle cx="111" cy="18" r="8" fill="#143341"/>')
   }else if(v.type==='circle'){
     alt=(v.radius?'中心から端':'左端から中心を通り右端')+'まで'+v.n+'センチメートル';
     body='<circle cx="130" cy="77" r="68"/><circle cx="130" cy="77" r="3" fill="#173b48"/><path d="M'+(v.radius?130:62)+' 77H198"/><text stroke="none" fill="#173b48" text-anchor="middle" x="'+(v.radius?164:130)+'" y="64">'+v.n+' cm</text>'
   }else{
     alt=v.slant?'右上がりで同じ傾きの2直線':'横とたての直線が交わり、角に直角の印';
     body=v.slant?'<path d="M25 84L220 19M202 14L220 19L209 34M25 139L220 74M202 69L220 74L209 89"/>':'<path d="M25 90H230M40 81L25 90L40 99M130 25V135M121 40L130 25L139 40M130 76H144V90"/>'
   }
   svg.setAttribute('aria-label',alt);svg.innerHTML='<g stroke="#173b48" stroke-width="3" fill="none">'+body+'</g>';d.append(svg)
 }
 return d
}
const storageKey='step:teacher-depth:neutral:'+code+':1';
let s,draft='',storage=true;
function save(){
 try{sessionStorage.setItem(storageKey,JSON.stringify({version:1,rows:s.rows,screen:s.screen,at:s.at,draft}))}
 catch{storage=false}
}
function draw(){
 save();
 box.replaceChildren();
 if(!storage)box.append(el('p','この画面を閉じるか再読込すると、はじめからになります。'));
 if(s.screen==='return'){
   box.append(el('h1','ここまでです'),el('p','習得の確認には別の自力問題が必要です。'),
     btn('この組をはじめから',()=>{s=start(code);draft='';draw()}),btn('確認問題の一覧',()=>{location.search=''}));
 }else{
   const q=supplements[s.code].items[s.at];
   if(s.screen==='feedback'){
     const r=s.rows.at(-1),res=feedback(s);
     box.append(el('h1',r.hold==='support'?'解き方を見てみよう':res.result==='held'?'保留です':res.result==='correct'?'○ 正解です':res.stillReducible?'大きさは同じ。まだ約分できます':'答えがちがいました'));
     if(r.hold)box.append(el('p','まちがいには 数えません。'));
     else box.append(el('p','あなたの答え　'+r.given+' '+q.unit));
     if(res.key){
       box.append(el('aside','正しい答え　'+res.key+' '+q.unit),el('p',res.why));
       if(q.visual)box.append(picture(q.visual,true))
     }
     const next=more=>{advance(s,more);draft='';draw()};
     box.append(btn('つぎへ',()=>next(false),'go'));
     if(!s.at&&(!r.hold||r.hold==='support'))box.append(btn('別の問題をためす',()=>next(true)));
   }else{
     const t=student(s),err=el('div');err.setAttribute('role','alert');
     box.append(el('h1',t.ask));if(t.visual)box.append(picture(t.visual));
     const f=el('form'),x=el('input');
     x.value=draft;
     x.oninput=()=>{draft=x.value;save()};
     function send(reason=''){
       if(!f.isConnected)return;
       try{answer(s,t.id,draft,reason)}
       catch{err.textContent=t.options.length?'ひとつ えらんでね。':'数字だけで書きます。あとにも回せます。';return}
       draft='';draw()
     }
     if(t.options.length){
       const buttons=t.options.map(v=>{
         const b=btn(v,()=>{draft=v;save();buttons.forEach(other=>other.setAttribute('aria-pressed',String(other===b)))});
         b.setAttribute('aria-pressed',String(draft===v));return b
       });f.append(...buttons,el('br'))
     }else{
       x.inputMode='decimal';x.setAttribute('aria-label','答え '+t.unit);x.autocomplete='off';x.maxLength=14;
       f.append(x,el('span',t.unit+' '))
     }
     const ok=el('button','これにする','go');ok.type='submit';f.append(ok);f.onsubmit=e=>{e.preventDefault();send()};
     const help=el('details');help.append(el('summary','あとで・こまった'));
     for(const [k,t] of Object.entries({reading:'読みにくい',input:'書きにくい',guess:'あてずっぽう',unlearned:'まだ習っていない'}))help.append(btn(t,()=>send(k)));
     box.append(f,err,btn('教えて',()=>send('support'),'help'),help)
   }
 }
 const h=box.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});scrollTo(0,0)
}
if(Object.hasOwn(supplements,code)){
 s=start(code);
 try{
   const old=JSON.parse(sessionStorage.getItem(storageKey));
   if(old){s=restore(code,old);if(s.screen==='question'&&typeof old.draft==='string')draft=old.draft.slice(0,40)}
 }catch{}
 draw()
}
else{
 box.append(el('h1','確認問題の試作'),el('p','教員用の点検画面です。架空の回答を使ってください。このタブを再読込しても続きから確認できます。'));
 for(const name of Object.keys(supplements))box.append(btn(name,()=>{location.search='?code='+name}))
}
