import {evidenceAxes,scopeNote,areas,area,badge,recommendation,portfolioGuide,beginCheck,gaps,reviewedStops} from './island-model.mjs';

const early={NCOUNT:'ものを かぞえる',TEN:'10に なる くみ',ADD:'たしざん',SUB:'ひきざん',MATCH:'ひとつずつ くみにする',
 T:'10の まとまり',REPEAT:'おなじ こまで ながさを はかる',SHAREEQ:'おなじ かずずつ わける',CAPMATCH:'かさ くらべ',NEARH:'100の まえと あと',PARTS:'ぜんぶと いちぶ',KEEP:'ならべかたと かず',AREAG:'ますで ひろさ くらべ',
 JOINSH:'かたちを あわせて ちょうほうけいを つくる',POSROW:'ひだりと みぎから なんばんめ',FEATURE:'たいらな ところと まるい ところ',CLOCKH:'とけいの 2ほんの はり',TRACE:'ながさを うつして くらべる',ATTRIBUTE:'なにを はかるかな',ORDERNUM:'まえと あとの かず',TWOFORM:'カードで 2けたの かず',PICTEQ:'えから しきへ',EQSCENE:'しきから おはなしへ',
 TENSOP:'10の たばを たす・ひく',NCMP:'かずの くらべかた',GROUPALL:'あわせて いくつ',ALIGN:'ながさ くらべ',PICT:'えを かぞえる',B:'くり下がりの ひき算'};
const grade=n=>n.grade?n.grade+'年':'学年横断';
const name=n=>early[n.code]||n.title;
const home='https://yggdrasilw-spec.github.io/shogakusansu-trial/';
const link=(href,text,open)=>{
 const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=text;a.addEventListener('click',open);return a
};
// The trail is decoration within one subject. Only DB edges join actual nodes.
function islandImage(k,count){
 const make=(parent,tag,attrs={})=>{
   const node=document.createElementNS('http://www.w3.org/2000/svg',tag);
   for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
   parent?.append(node);return node
 };
 const svg=make(null,'svg',{viewBox:'0 0 240 148','aria-hidden':'true',focusable:'false',
   'stroke-linejoin':'round','stroke-linecap':'round',class:'islet'});
 const ink='#184f58',cream='#fff8d9',red='#f3543c',blue='#2489a3',gold='#ffc644';
 const path=(d,fill='none',stroke='none',w=2,parent=svg)=>make(parent,'path',{d,fill,stroke,'stroke-width':w});
 const dot=(cx,cy,r,fill,stroke='none',parent=svg)=>make(parent,'circle',{cx,cy,r,fill,stroke,'stroke-width':1.8});
 const oval=(cx,cy,rx,ry,fill)=>make(svg,'ellipse',{cx,cy,rx,ry,fill});
 const rect=(x,y,width,height,fill,rx=2)=>make(svg,'rect',{x,y,width,height,fill,rx,stroke:ink,'stroke-width':2});
 const meadow={A:'#98da82',B:'#7fd5b4',M:'#c6df77',C:'#a4db71',D:'#84dfc7',X:'#c8c0f6'}[k];
 oval(120,103,109,39,'#83d5dc');
 path('M4 87q6 4 12 0M21 132q6 4 12 0t12 0M191 135q6 4 12 0t12 0M221 77q6 4 12 0M7 116h6m204 1h14','none','#fff',3);
 const shore='M21 95Q17 78 43 75Q53 56 90 64Q116 50 145 64Q176 54 191 74Q221 75 218 96Q230 116 188 116Q171 132 141 123Q109 137 78 122Q40 128 35 111Q14 108 21 95Z';
 path(shore,'#ebb564','#fff',4).setAttribute('transform','translate(0 7)');
 path(shore,'#ffe391','#b97735',1.7);
 path(shore,meadow,'#468362',1.8).setAttribute('transform','translate(8 -2) scale(.93 .97)');
 const road='M46 101C78 77 89 122 120 102S169 110 190 79';
 path(road,'none','#fff5b4',10);
 path(road,'none','#a6753e',2.4).setAttribute('stroke-dasharray','2 6');
 path('M26 44q6 -6 12 1q4 -9 12 -7M54 24q4 -3 8 1q3 -6 8 -5','none',ink,2);
 function tree(x,y,h){
   oval(x,y,12,4,'#428969');
   path('M'+x+' '+y+'v-13','none','#784335',4);
   path('M'+x+' '+(y-h)+'l-12 '+(h-9)+'q12 5 24 0Z','#228661',ink,1.7);
   path('M'+x+' '+(y-h+5)+'l-6 '+(h-19),'none','#91d969',3)
 }
 tree(63,78,39);tree(46,84,28);tree(159,76,31);
 oval(111,78,39,6,'#57a278');
 if(k==='A'){
   // Striped beacon
   path('M91 78L98 38H124L131 78Z',cream,ink);
   path('M97 48h28l2 10H95ZM93 68h36l1 9H92Z',red);
   rect(100,24,22,15,gold);path('M111 24v13M94 39h34','none',ink,3);
   path('M94 24l17 -14l17 14Z',red,ink);dot(111,10,3,gold,ink);
   path('M106 78v-7a5 5 0 0 1 10 0v7',ink);
   path('M89 25l-12 -6m12 14H76m57 -8l12 -6m-12 14h13','none','#d8820e',3)
 }else if(k==='B'){
   path('M68 76L108 11L146 76Z','#588bb0',ink);
   path('M87 46L108 11L128 46L115 39L105 49L98 40Z','white',ink);
   path('M111 78L140 37L167 78Z','#419b93',ink);
   path('M129 53L140 37L152 55L142 51L138 57Z',cream,ink)
 }else if(k==='M'){
   rect(91,32,42,46,'#ffb450');path('M83 32L112 8L141 32Z',red,ink);
   dot(112,49,14,'white',ink);path('M112 39v10l8 3','none',ink,3);dot(112,49,2,ink);
   rect(106,67,12,11,blue)
 }else if(k==='C'){
   path('M91 78L99 34H125L132 78Z',cream,ink);rect(107,64,9,14,red);
   for(let i=0;i<4;i++)path('M112 42L120 13L130 18L119 34Z',i%2?gold:red,ink).setAttribute('transform','rotate('+90*i+' 112 42)');
   dot(112,42,5,cream,ink)
 }else if(k==='D'){
   for(const [i,h] of [26,44,61].entries()){
     const x=78+i*23;rect(x,78-h,21,h,[blue,gold,red][i]);
     path('M'+(x+5)+' '+(84-h)+'h10','none',cream,3)
   }
 }else{
   path('M74 31H151V78H74Z',red,ink);
   path('M112 31Q97 15 77 24V68Q95 60 112 75Q129 60 148 68V24Q127 15 112 31Z',cream,ink);
   path('M112 31V74M85 36q8 -2 17 3M85 46q8 -2 17 3M122 39q8 -5 17 -3M122 49q8 -5 17 -3','none',ink);
   path('M126 22v29l5 -6l5 4V21Z',red,ink)
 }
 path('M190 78V37','none',ink,3);path('M191 39l27 9l-27 10Z',red,ink);dot(190,37,3,gold,ink);
 // Six garden plots. The exact uncapped tally is always printed alongside.
 const garden=[[48,108],[79,99],[106,117],[137,98],[163,112],[192,98]];
 garden.forEach(([x,y],i)=>{
   oval(x,y,8,3,'#548b57');
   if(i>=count){path('M'+x+' '+y+'q-7 -1 -6 -6q6 0 6 6q2 -6 7 -5q0 5 -7 5','#266547');return}
   const flower=make(svg,'g',{class:'bloom',transform:'translate('+x+' '+y+')'});
   path('M0 0v-12m0 11q-8 0 -8 -6q7 0 8 6q1 -6 8 -6q0 6 -8 6','#318d51','#245b3a',1.6,flower);
   path('M0 -20C6 -29 13 -17 7 -15C15 -9 4 -3 0 -9C-5 -3 -15 -10 -7 -15C-13 -18 -5 -29 0 -20Z',i%2?'#fff':'#ff7890','#873952',1.4,flower);
   dot(0,-15,3.8,'#ffbd3a','#9a4e14',flower)
 });
 return svg
}
export function showMap({s,p,net,links,save,page,render,el,add,b,line,title,action,fold,rowLabel,audio}){
 const a=s.a;
 const scoped=p?p.summary(a).rows:[...net.by.values()]
   .filter(n=>n.grade&&(a.until?n.grade<=s.g:n.grade===s.g))
   .map(n=>({code:n.code,status:'unknown'}));
 const rows=new Map(scoped.map(r=>[r.code,r]));
 const rec=p?recommendation(p,a):{code:scoped[0].code,why:'気になる ところを えらぼう'};
 const m=s.map??={code:rec.code,view:'near'};
 const jump=(code,view='near',island)=>{s.map={code,view,island};render()};
 const current=net.by.get(m.code),state=c=>badge(p,a,rows.get(c));
 const panel=el('div','',m.view==='teacher'?'atlas':'atlas voyage '+m.view);
 // One tally per subject, shared by the scene and the counters.
 const gardens=new Map();
 const young=s.g<=2;
 const shoreName=k=>young?({A:'かずと けいさん',B:'かたち',M:'ながさ・かさ・とけい',D:'データ',X:'しきと おはなし'})[k]||areas[k]:areas[k];
 function garden(k){
   if(!gardens.has(k)){
     const codes=[...rows.keys()].filter(c=>area(net.by.get(c))===k);
     const count=codes.filter(c=>state(c).bloom).length;
     gardens.set(k,{count,total:codes.length})
   }
   return gardens.get(k)
 }
 function landscape(k,overview=false){
   const {count,total}=garden(k);
   const scene=el('div','','lagoon');
   scene.append(islandImage(k,count));
   const fill=el('i','','petals');
   fill.setAttribute('aria-hidden','true');
   const bar=el('i');bar.style.width=(total?100*count/total:0)+'%';fill.append(bar);
   const caption=overview?(young?'せいかい ':'正解あり ')+count+' / '+total:
     count?(young?'せいかい ':'正解した ところ ')+count+'こ':(young?'せいかいで 花が さくよ':'正解で 花が さくよ');
   scene.append(el('strong',young?shoreName(k):shoreName(k)+'の しま'),el('span',caption));
   if(overview)scene.append(fill);
   return scene
 }
 const emit=(...nodes)=>panel.append(...nodes.filter(Boolean));
 const item=(c,relation='',mode='near')=>{
   const n=net.by.get(c),z=state(c);
   const x=b('',()=>{
     if(m.view==='near'&&mode==='near'){
       const trail=s.mapPath??=[];
       if(trail.at(-1)===c)trail.pop();
       else {trail.push(m.code);if(trail.length>6)trail.shift()}
     }else s.mapPath=[];
     jump(c,mode)
   },'spot '+z.key);
   x.dataset.code=c;x.append(el('small',[relation,grade(n)].filter(Boolean).join(' ・ ')),el('strong',name(n)),el('span',z.mark+' '+z.label));
   if(m.view!=='teacher'&&z.bloom)x.classList.add('flowered');
   return x
 };
 const open=(c,via)=>{
   a.events.push({type:'visit',source:'map-open',via,c,at:Date.now(),offset:a.log.length});save();render()
 };
 const plan=n=>{
   const entry=links[n.code];
   if(p?.family(n.code))return portfolioGuide(p,a,n.code,entry,state(n.code).key);
   return {why:p?'この回の はんいの 外です。':'ちずだけ 見られます。',
     relatedFilms:reviewedStops[n.code]?.base?.length===0?[]:entry?.films||[],
     practice:gaps[n.code]&&!entry?.goal?null:entry?.practice}
 };
 function resources(n){
   const c=n.code,bar=el('div','','tools'),g=plan(n);
   const primary=el('div','','next-step');
   primary.append(line(g.why));
   const options=[];
   function put(key,control){
     if(g.action===key){
       control.classList.add('go');control.dataset.best=key;primary.append(control)
     }else options.push(control)
   }
   if(g.route)put('check',b(({manual:'1もん ためす',pair:'自分で べつの 2もん',resume:'つづきを ためす'})[g.route],()=>{
     beginCheck(p,a,c);s.returnCode=c;page('run')
   }));
   if(g.watch)put('watch',link(home+'tutor-lab/#watch/'+g.watch[0],'説明を みる ↗　'+g.watch[1],()=>open(c,'watch')));
   if(g.practice)put('practice',link(g.practice[0],'ひとつずつ ↗　'+g.practice[1],()=>open(c,'practice')));
   if(g.app){
     const [url,title,steps]=g.app;
     if(g.action==='app')primary.append(line(steps));
     put('app',link(url,'図で みる ↗　'+title+(g.action==='app'?'':'　'+steps),()=>open(c,'portfolio')))
   }
   if(g.action==='back')put('back',b('きろくに もどる',()=>page('result')));
   bar.append(primary);
   if(options.length){
     const more=el('div','','other-ways');more.append(el('small','ほかの えらび方'),...options);bar.append(more)
   }
   const registered=links[c];
   if(registered?.related){
     const [id,label]=registered.related;
     bar.append(link(home+'tutor-lab/#watch/'+id,'関連する おはなし　'+label,()=>open(c,'watch')));
   }
   const otherFilms=g.relatedFilms.filter(id=>id!==g.watch?.[0]);
   if(otherFilms.length){
     const library=fold('同じ単元の ほかの 説明');
     for(const id of otherFilms){
       const label=registered.names?.[registered.films.indexOf(id)]||name(n);
       library.append(link(home+'tutor-lab/#watch/'+id,'説明を みる ↗　'+label,()=>open(c,'watch')));
     }
     bar.append(library)
   }
   const event=a.events.findLast(e=>e.c===c);
   if(p&&event?.type==='visit'&&event.source==='map-open'&&event.offset===a.log.length&&rows.has(c)){
     const note=el('div','','other-ways');
     note.append(el('small','ひらいただけなら、そのままで いいよ。'),b('お手本で 練習した',()=>{
       a.events.push({type:'practice',source:'map-support',via:event.via,c,at:Date.now(),offset:a.log.length});
       p.refresh(a);save();render()
     }));
     primary.append(note)
   }
   if(bar.querySelector('a'))bar.append(el('small','↗ は べつの タブ。見たら ここに もどってね。'));
   if(m.view==='teacher'&&g.specific)bar.append(el('small','この答えに対する見直し候補です。誤りの原因は未確定です。'));
   return bar
 }
 function center(n){
   const c=n.code,z=state(c),root=el('div','','focus-node '+z.key);
   root.dataset.code=c;
   const hero=el('div','','harbor'),stop=el('div','','destination');
   const tag=el('small',grade(n)+'　'+(c===rec.code?'おすすめ':'えらんだ ところ'));
   const seal=el('span',z.mark+' '+z.label,'seal');
   if(z.bloom)root.classList.add('flowered');
   stop.append(tag,el('h2',name(n)),seal);
   hero.append(landscape(area(n)),stop);
   root.append(hero);
   const g=plan(n);
   if(z.key==='inferred')root.append(line('ほかの 問題からの 予想だよ。ここは まだ ためしていないよ。','hint'));
   if(z.key==='prior')root.append(line('前の きろくだよ。今回は まだ ためしていないよ。','hint'));
   const read=audio(name(n)+'。'+z.label+'。'+g.why+'。'+(g.action==='app'?g.app[1]+'。'+g.app[2]:g.action==='watch'?g.watch[1]:g.action==='practice'?g.practice[1]:''));
   const tools=resources(n);
   if(read){read.classList.add('listen');tools.querySelector('.next-step').append(read)}
   root.append(tools);
   return root
 }
 function near(){
   const last=net.by.get(s.mapPath?.at(-1));
   if(last&&last.code!==current.code&&rows.has(last.code)){
     emit(b(last.code===rec.code?'おすすめに もどる':'← '+grade(last)+'の「'+name(last)+'」へ もどる',()=>{s.mapPath.pop();jump(last.code)},'trail'))
   }
   const focus=center(current);
   emit(focus);
   if(state(m.code).bloom&&p&&m.code!==rec.code&&last?.code!==rec.code&&rows.has(rec.code)){
     const target=net.by.get(rec.code);
     const next=b('',()=>{s.mapPath=[m.code];jump(rec.code)},'next-port');
     next.append(el('small','つぎの おすすめ'),el('strong',grade(target)+'　'+name(target)),el('b','→'));
     focus.querySelector('.tools').append(next)
   }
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
   if(m.code!==rec.code&&last?.code!==rec.code&&!focus.querySelector('.next-port'))emit(b('おすすめに もどる',()=>{s.mapPath=[];jump(rec.code)}));
   emit(line('線は 学びの つながり。どこからでも えらべるよ。','tags'))
 }
 function islands(){
   const grid=el('div','','tiles sea');
   Object.keys(areas).forEach(k=>{
     if(!garden(k).total)return;
     const tile=b('',()=>jump(m.code,'list',k),'land');
     tile.dataset.area=k;tile.append(landscape(k,true));grid.append(tile)
   });
   emit(line(young?'いきたい しまを おしてね。':'正解した ところに 花が さくよ。行きたい しまを おしてね。'),grid,
     el('small',young?'花は ６つまで。せいかいした ところは ぜんぶ かぞえるよ。':'花は ６つまで。数と バーは 正解のある ところを ぜんぶ かぞえるよ。'))
 }
 function group(){
   emit(el('h2',shoreName(m.island)),b('島を えらびなおす',()=>jump(m.code,'islands')));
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
   picker.onchange=()=>{s.mapPath=[];jump(picker.value,'teacher')};
   emit(picker,el('h2',n.title),line(n.concept+' ／ '+n.code,'tags'),p?.family(n.code)?.claim?line(p.family(n.code).claim):null,
     line(r?(p?rowLabel(r):'この回は 未確認'):'今回の範囲外','tone'));
   emit(line('代表問題の観点　'+evidenceAxes.get(n.code)+'。'+scopeNote(n.code)));
   const opened=a.events.filter(e=>e.c===n.code&&e.source==='map-open').length;
   if(opened){
     const confirmed=a.events.filter(e=>e.c===n.code&&e.type==='practice'&&e.source==='map-support').length;
     emit(line('教材の訪問 '+opened+'回。本人が練習を記録 '+confirmed+'回。完了や正答は未確認。'))
   }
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
 emit(action(p&&b('きろくへ',()=>page('result')),m.view!=='near'&&b('近くの ちず',back),m.view!=='islands'&&b('島を みる',()=>jump(rows.has(m.code)?m.code:rec.code,'islands'))));
 if(m.view==='near')near();else if(m.view==='islands')islands();else if(m.view==='list')group();else detail();
 const key=fold('しるしの いみ');
 key.append(line('・まだ　Ⅱあとで　△練習中　↺見直し\n○正解あり　◎別問で正解　★習得の目安\n◇推定　▧前の記録　◐一部だけ'),
   line('◇ は ほかの 問題からの 予想。まだ ここでは たしかめていません。★ は 自分で 別の2問と、2日以上 あけた もう1問が できた しるし。'));
 emit(key,m.view!=='teacher'&&b('先生・大人の 系統図',()=>jump(m.code,'teacher')))
}
