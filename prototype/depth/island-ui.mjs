import {areas,area,badge,recommendation,checkRoute,beginCheck} from './island-model.mjs';

const early={NCOUNT:'ものを かぞえる',TEN:'10に なる くみ',ADD:'たしざん',SUB:'ひきざん',MATCH:'ひとつずつ くみにする',
 T:'10の まとまり',REPEAT:'おなじ もの いくつぶん',SHAREEQ:'おなじ かずずつ わける',CAPMATCH:'かさ くらべ',NEARH:'100の まえと あと',PARTS:'ぜんぶと いちぶ',KEEP:'ならべかたと かず',AREAG:'ますで ひろさ くらべ',
 JOINSH:'かたちを あわせる',POSROW:'ひだりと みぎから なんばんめ',FEATURE:'たいらな ところと まるい ところ',CLOCKH:'とけいの 2ほんの はり',TRACE:'ながさを うつして くらべる',ATTRIBUTE:'なにを はかるかな',ORDERNUM:'まえと あとの かず',TWOFORM:'カードで 2けたの かず',PICTEQ:'えから しきへ',EQSCENE:'しきから おはなしへ',
 TENSOP:'10の たばを たす・ひく',NCMP:'かずの くらべかた',GROUPALL:'あわせて いくつ',ALIGN:'ながさ くらべ',PICT:'えを かぞえる',B:'くり下がりの ひき算'};
const grade=n=>n.grade?n.grade+'年':'学年横断';
const name=n=>early[n.code]||n.title;
const home='https://yggdrasilw-spec.github.io/shogakusansu-trial/';
const link=(href,text,open)=>{
 const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;a.addEventListener('click',open);return a
};
const landscapes=['#d1eee4','#ffebc0','#cae8ef','#ffddd0','#e1defa','#f6e8bf'];
function islandImage(index,count){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 160 75');svg.setAttribute('aria-hidden','true');
 const draw=(tag,attrs)=>{
   const child=document.createElementNS(svg.namespaceURI,tag);for(const [k,v] of Object.entries(attrs))child.setAttribute(k,v);svg.append(child)
 };
 const shore='M13 41 Q12 24 39 24 Q50 6 86 16 Q115 8 126 27 Q151 27 149 46 Q143 63 107 60 Q87 75 59 62 Q17 66 13 41Z';
 draw('path',{d:shore,fill:'#a9cdd3',transform:'translate(0 5)'});
 draw('path',{d:shore,fill:landscapes[index],stroke:'#42716b'});
 const coords=[[82,39],[45,36],[116,42],[64,51],[98,25],[62,23]];
 for(let i=0;i<coords.length;i++){
   const [x,y]=coords[i];
   if(i<count){
     draw('path',{d:'M'+x+' '+(y+6)+'v-9 m0 8 q-12 0 -9 -7q8 0 9 7',fill:'#469572',stroke:'#165651'});
     draw('circle',{cx:x,cy:y-6,r:6,fill:'#ffbd3a',stroke:'#73431d'})
   }else draw('circle',{cx:x,cy:y,r:2,fill:'#658581'})
 }
 return svg
}
export function showMap({s,p,net,links,save,page,render,el,add,b,line,title,action,fold,rowLabel,audio}){
 const a=s.a,rows=new Map(p.summary(a).rows.map(r=>[r.code,r])),rec=recommendation(p,a);
 const m=s.map??={code:rec.code,view:'near'};
 const jump=(code,view='near',island)=>{s.map={code,view,island};render()};
 const current=net.by.get(m.code),state=c=>badge(p,a,rows.get(c));
 const panel=el('div','','atlas');
 const emit=(...nodes)=>panel.append(...nodes.filter(Boolean));
 const item=(c,relation='',mode='near')=>{
   const n=net.by.get(c),z=state(c);
   const x=b('',()=>jump(c,mode),'spot '+z.key);
   x.dataset.code=c;x.append(el('small',[relation,grade(n)].filter(Boolean).join(' ・ ')),el('strong',name(n)),el('span',z.mark+' '+z.label));
   return x
 };
 const open=(c,via)=>{
   // A link click records possible exposure only. It cannot supply an answer.
   a.events.push({type:'visit',source:'map-open',via,c,at:Date.now()});save();render()
 };
 function resources(n){
   const c=n.code,entry=links[c],bar=el('div','','tools');
   const route=checkRoute(p,a,c);
   if(route)bar.append(b(({manual:'1もん ためす',pair:'自分で べつの 2もん',resume:'つづきを ためす'})[route],()=>{
     beginCheck(p,a,c);s.returnCode=c;page('run')
   },'go'));
   else if(rows.has(c))bar.append(el('small',a.due[c]?'日を おいて きろくから ためそう。':a.focus.length||a.queue.length?'きろくから つづきを えらべるよ。':'新しい もんだいは 今は ありません。'));
   else bar.append(el('small','この回の 診断の 外です。'));
   for(const [i,film] of (entry?.films||[]).entries())bar.append(link(home+'tutor-lab/#watch/'+film,'説明を みる ↗'+(entry.films.length>1?' '+(i+1):''),()=>open(c,'watch')));
   if(entry?.practice)bar.append(link(entry.practice[0],'ひとつずつ ↗',()=>open(c,'practice')));
   if(!entry?.practice&&n.topics.length)bar.append(link(home+'?topic='+encodeURIComponent(p.family(c).topic),'算数ステップで 練習 ↗',()=>open(c,'practice')));
   if(!bar.querySelector('a'))bar.append(el('small','この内容の 教材は 準備中です。'));
   else bar.append(el('small','↗ は べつの タブ。ここに もどってね。'));
   return bar
 }
 function center(n){
   const c=n.code,z=state(c),root=el('div','','focus-node '+z.key);
   root.dataset.code=c;
   root.append(el('small',grade(n)+'　'+areas[area(n)]+'　'+z.mark+' '+z.label),el('h2',name(n)));
   if(c===rec.code)root.append(line(rec.why));
   if(z.key==='star')root.append(line('べつの 日も できたね！'));
   const read=audio(name(n)+'。'+z.label+'。'+(c===rec.code?rec.why:''));
   root.append(resources(n));if(read)root.append(read);
   return root
 }
 function near(){
   emit(center(current));
   const {edges,peers}=net.local(m.code,rows);
   if(edges.length){
     const branches=el('div','','branches');
     for(const e of edges)branches.append(item(e.code,e.label));
     emit(branches)
   }
   if(peers.length){
     const grid=el('div','','tiles');
     for(const c of peers)grid.append(item(c));
     emit(el('h2','ほかに えらべる ところ'),grid)
   }
   if(m.code!==rec.code)emit(b('おすすめに もどる',()=>jump(rec.code)))
 }
 function islands(){
   const grid=el('div','','tiles');
   Object.entries(areas).forEach(([k,label],i)=>{
     const codes=[...rows.keys()].filter(c=>area(net.by.get(c))===k);
     if(!codes.length)return;
     const count=codes.filter(c=>state(c).bloom).length;
     const tile=b('',()=>jump(m.code,'list',k),'land');
     tile.dataset.area=k;tile.append(islandImage(i,count),el('strong',label),el('span','正解あり '+count+' / '+codes.length));grid.append(tile)
   });
   emit(line('できた ところに 花が さくよ。島に 6つまで。'),grid)
 }
 function group(){
   emit(el('h2',areas[m.island]),b('島を えらびなおす',()=>jump(m.code,'islands')));
   for(let g=1;g<=s.g;g++){
     const nodes=[...net.by.values()].filter(n=>n.grade===g&&area(n)===m.island&&rows.has(n.code));
     if(!nodes.length)continue;
     const d=fold(g+'年　'+nodes.length+'こ');d.open=g===s.g;
     const list=el('div','','tiles');nodes.forEach(n=>list.append(item(n.code)));d.append(list);emit(d)
   }
 }
 function detail(){
   const n=current,r=rows.get(n.code),picker=el('select');
   picker.setAttribute('aria-label','全概念から選択');
   for(const x of [...net.by.values()].sort((a,b)=>(a.grade||7)-(b.grade||7))){
     const o=el('option',grade(x)+' '+areas[area(x)]+' / '+x.title);o.value=x.code;o.selected=n.code===x.code;picker.append(o)
   }
   picker.onchange=()=>jump(picker.value,'teacher');
   emit(picker,el('h2',n.title),line(n.concept+' ／ '+n.code,'tags'),line(p.family(n.code).claim),
     line(r?rowLabel(r):'今回の範囲外','tone'));
   const opened=a.events.filter(e=>e.c===n.code&&e.source==='map-open').length;
   if(opened)emit(line('教材リンクを開いた回数 '+opened+'。完了や正答は未確認。'));
   emit(resources(n));
   for(const incoming of [true,false]){
     const edges=net.near.get(n.code).filter(e=>incoming?e.to===n.code:e.from===n.code);
     emit(el('h2',(incoming?'入る線':'出る線')+'　'+edges.length));
     for(const e of edges){
       const node=item(e.code,(incoming?'元 → ここ':'ここ → 先')+' ／ '+e.kind,'teacher');
       if(e.gate)node.append(el('small','DB 条件 '+e.gate));
       emit(node)
     }
   }
   emit(line('hard は前提、support は補助、bridge は接続、sequence は順序、transfer は応用、contrast は対比。線は学習の関係です。DB 条件は児童の判定には使いません。'))
 }
 add(title(({near:'まなびの ちず',islands:'じぶんの しま',list:'島を たんけん',teacher:'系統図 ・ 全学年'})[m.view]),panel);
 const back=()=>jump(rows.has(m.code)?m.code:rec.code);
 emit(action(b('きろくへ',()=>page('result')),m.view!=='near'&&b('近くの ちず',back),m.view!=='islands'&&b('島を みる',()=>jump(rows.has(m.code)?m.code:rec.code,'islands'))));
 if(m.view==='near')near();else if(m.view==='islands')islands();else if(m.view==='list')group();else detail();
 const key=fold('しるしの いみ');
 key.append(line('・まだ　Ⅱあとで　△練習中　↺見直し\n○正解あり　◎別問で正解　★習得の目安\n◇推定　▧前の記録　◐一部だけ'),
   line('◇ は ほかの 問題からの 予想。まだ ここでは たしかめていません。★ は 自分で 別の2問と、2日以上 あけた もう1問が できた しるし。'));
 emit(key,m.view!=='teacher'&&b('先生・大人の 系統図',()=>jump(m.code,'teacher')))
}
