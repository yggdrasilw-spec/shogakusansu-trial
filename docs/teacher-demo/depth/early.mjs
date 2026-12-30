import {acceptCorrect,soundSetting,stopCorrectSound} from '../checkup/correct-feedback.mjs';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles,responseUnit} from '../checkup/batches.mjs';
import {renderQuestionDiagram} from '../checkup/diagram-svg.mjs';
import {pilot} from './engine.mjs';
import {view,clock,tape,groupRows,solids} from './early-pictures.mjs';
import {practiceUrl} from './practice.mjs';
import {arrange,distribute,groupsOf,assess,workedArrangement} from './early-lab.mjs';
import {guides,stories,pack,explain,resources} from './early-content.mjs';
import {mark,phases,shuffle} from './mixed.mjs';
import {checkFeedback,storyFeedback,showFeedback} from './response-feedback.mjs';
const root=document.querySelector('#app');
const year=new URLSearchParams(location.search).get('g')==='2'?2:1,key='step:teacher-depth:early:'+year+':1';
let p,s,local=true,alertBox,notice='',labFocus=null;
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);if(cls)e.className=cls;e.textContent=text;return e};
function button(label,action,cls=''){
 const b=el('button',label,cls);b.type='button';b.onclick=()=>{notice='';action()};return b
}
const fold=t=>{const d=el('details');d.append(el('summary',t));return d};
function link(title,url,external=false){
 const a=el('a',title+(external?' ↗':''));a.href=url;if(external){a.target='_blank';a.rel='noreferrer'}return a
}
const stateText={unknown:'・まだ',correct:'○ このもんは できた',pair:'★ べつの 2もん',choicePair:'◎ えらぶ もんも できた',later:'★ あとでも できた',mixed:'⇄ もういちど',wrong:'↺ みなおす',held:'Ⅱ あとで',help:'＋ おそわった',review:'↺ みなおす',match:'○ できた',contrast:'↺ みなおす'};
const name={NCOUNT:'かぞえる',ALIGN:'ながさ',FEATURE:'かたち',PICT:'えの ひょう',MATCH:'ひとつずつ',PLACE:'くらい',TRIQUAD:'かたち',CAPCAL:'みずの かさ',CHARTCOPY:'ひょうと え',ADDUNDO:'まえの かず',CLOCKH:'とけい',MUL:'おなじ かずずつ',T:'10の たば',TIMEU:'じかん',LENMM:'ながさの たんい',LENDIFF:'ながさの ちがい',B:'くりさがり',ADD:'たしざん',SUB:'ひきざん'};
const title=c=>name[c]||p.family(c).title;
const fresh=()=>({year,v:1,screen:'home',draft:'',events:[],labRows:[],words:[],heard:[],scope:'only'});
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{local=false}}
function go(to){if(s.screen==='home'&&s.drafts?.[to]!=null){s.draft=s.drafts[to];delete s.drafts[to]}s.screen=to;save();render()}
function change(to){s.draft='';go(to)}
function pause(){s.before=s.screen;go('pause')}
function audio(text,id){
 return button('こえで きく',()=>{
   const v=window.speechSynthesis?.getVoices().find(v=>v.lang.startsWith('ja')&&v.localService);
   if(!v){alertBox.textContent='こえが でません。「あとで」に できます。';return}
   const u=new SpeechSynthesisUtterance(text.replaceAll('dL',' デシリットル ').replaceAll('cm',' センチメートル ').replaceAll('mm',' ミリメートル ').replaceAll('L',' リットル ').replaceAll('×',' かける ').replace(/[−-]/g,' ひく ').replace(/[+＋]/g,' たす ').replaceAll('□',' しかく '));
   stopCorrectSound();u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);if(id&&!s.heard.includes(id)){s.heard.push(id);save()}
 })
}
function keypad(box,expression,unit,submit){
 const f=el('form','','center'),x=el('input');x.value=s.draft;x.inputMode=expression?'text':'numeric';x.autocomplete='off';x.maxLength=32;x.setAttribute('aria-label',expression?'しき':'こたえ');
 x.oninput=()=>{s.draft=x.value;save()};
 const pad=el('div','','pad');for(const t of '1234567890'+(expression?(year===1?'＋−□＝':'＋−×□＝'):''))pad.append(button(t,()=>{if(x.value.length<32)x.value+=t;x.oninput()}));
 const end=el('button',expression?'しきを きめる':'これにする','primary');end.type='submit';
 f.append(x,el('span',' '+unit),pad,button('1つ けす',()=>{x.value=x.value.slice(0,-1);x.oninput()}),end);
 f.onsubmit=e=>{e.preventDefault();notice='';const value=x.value.normalize('NFKC').trim();if(!value||(!expression&&!/^\d+$/.test(value))){alertBox.textContent=expression?'しきを いれるか、あとで に できます。':'すうじだけ いれてね。あとで にも できます。';return}submit(value)};
 box.append(f);
}
function controls(box,f){
 box.append(button('おしえて',()=>f('support'),'teach'),button('あとで',()=>f('unsure')),button('やすむ',pause));
 const d=fold('あとで ・ こまった');for(const [k,label] of Object.entries({reading:'よみにくい',input:'かくのが むずかしい',unsure:'まだ ならっていない',guess:'あてずっぽう'}))d.append(button(label,()=>f(k)));box.append(d)
}
function links(box,r,f){
 // Factor-pair regrouping presumes equal distribution. Rehearse that first.
 const a=f&&practiceUrl(f.code==='EQSETS'?p.family('SHAREEQ'):f);
 if(a||r){
   const more=fold('どうぐで れんしゅう');
   if(r){const [url,t,why]=resources[r];more.append(el('p',why),link(t,url,true))}
   if(a)more.append(link('ひとつずつで やってみる',a,true));
   more.append(el('p','おわったら この タブに もどります。','minor'));box.append(more)
 }
}
function home(box){
 box.append(el('h1',year+'ねんの さんすう'));
 if(s.check)box.append(button('チェックの つづき',()=>go('run'),'primary'));
 else box.append(button('5もん はじめる',()=>{
   const a=p.start(s.scope==='until','wide');
   s.check=a;change('run')
 },'primary'));
 box.append(el('p','わからない ときは「おしえて」。いつでも やすめます。'),audio('わからない ときは、おしえて。いつでも やすめます。'));
 box.append(el('h2','ここからも できるよ'),button(year===1?'ひとつずつ のせる':'おなじ かずずつ',()=>{if(!s.lab)s.lab=arrange(year,0);go('lab')}),button('おはなしで ためす',()=>{if(!s.story)startWords(0);else go('story')}));
 const settings=fold('おとなと みる ・ はんい');
 settings.append(el('p','学年末の既習範囲を想定。未習は保留にできます。初見の立式を確認する場合は、お話から始めます。'));
 if(!s.check&&year===2){
     const scope=el('select');scope.setAttribute('aria-label','範囲');scope.add(new Option('小2のみ','only'));scope.add(new Option('小2までの復習','until'));scope.value=s.scope;scope.onchange=()=>{s.scope=scope.value;save()};settings.append(scope)
 }
 settings.append(el('p','認証なしの教員向け試作です。児童による基準の確認は未実施です。共有端末では使い終わったら試作の記録を消してください。'),link(year===1?'2ねんへ':'1ねんへ','?g='+(3-year)),link('教員向けデモの入口',location.pathname.includes('/teacher-demo/')?'../index.html':'./teacher.html'));
 box.append(settings)
}
function run(box){
 const a=s.check;
 if(a.lesson)return lesson(box,a);
 if(a.offer){
   const o=a.offer;
   box.append(el('h1',o.kind==='held'?'ここは あとで いいよ':'つぎは どうする？'));
   const act=x=>{p.decide(a,x);change('run')};
   if(p.reserve(a,o.c,'repair').length)box.append(button('やりかたを みる',()=>act('learn'),'teach'));
   if(o.branch)box.append(button(o.branch.stage==='back'?'まえの もんだいで ためす':'ひとつ たしかめる',()=>act('check')));
   box.append(button('あとで みる',()=>act('later')),button('やすむ',pause));return
 }
 const task=p.plan(a);if(!task)return result(box,a);
 const q=p.q(task.id),c=p.of.get(q.id),v=view(c,q);
 if(!v.fig&&v.prompt===q.prompt){const original=renderQuestionDiagram(q);if(original.svg){v.fig=original.svg;v.prompt=original.prompt}}
 box.append(el('small',(a.mode==='wide'?'みてみよう':'くわしく')+'　'+(a.used+1)+' / '+a.limit),el('h1',v.prompt));
 if(v.fig)box.append(v.fig);
 const choices=v.options||q.choices?.map((value,j)=>({value,text:q.labels?.[j]||value}));
 const spoken=[v.prompt,v.fig?.getAttribute('aria-label'),...(choices||[]).map((x,i)=>(i+1)+'ばん '+(x.fig?.getAttribute('aria-label')||x.text))].filter(Boolean).join('。');
 box.append(audio(spoken,q.id));
 const send=(value,reason='')=>{
   if(s.feedback)return;
   try{p.answer(a,q.id,value,reason==='guess'?'unsure':reason,Date.now(),(performance.now()-since)/1000)}
   catch{alertBox.textContent='いれかたを たしかめてね。';return}
   const row=a.log.at(-1);if(reason==='guess')row.reason='guess';
   if(reason==='support'&&a.offer&&p.reserve(a,c,'repair').length)p.decide(a,'learn');
   s.feedback=checkFeedback(q,row,{prompt:v.prompt,unit:v.unit||responseUnit(q)||'',fallback:guides[c]?.[0]||p.family(c).practice});
   if(s.feedback.kind==='correct')acceptCorrect();
   change('run')
 };
 if(choices){
   for(const {value,fig,text} of choices){
     const b=button(fig?value+'ばん':text,()=>{s.draft=value;save();for(const e of box.querySelectorAll('.option'))e.setAttribute('aria-pressed',String(e===b))},'option');
     if(fig)b.append(fig);b.dataset.value=value;b.setAttribute('aria-pressed',String(s.draft===value));box.append(b)
   }
   box.append(button('これにする',()=>{if(!choices.some(x=>x.value===s.draft)){alertBox.textContent='1つ えらんでね。';return}send(s.draft)},'primary'))
 }else keypad(box,false,v.unit||responseUnit(q)||'',send);
 controls(box,r=>send('',r))
}
function lesson(box,a){
 const c=a.lesson,f=p.family(c),g=guides[c]||[f.practice,'',''];
 box.append(el('h1','やりかたを みよう'),el('p',g[0]));
 const fig=({ALIGN:()=>tape([0,4,0,2]),LENDIFF:()=>tape([0,4,0,2],true),FEATURE:()=>solids('bo'),CLOCKH:()=>clock(3,30),CHARTCOPY:()=>groupRows(2,4),MATCH:()=>pairs(3,2)})[c]?.();
 if(fig)box.append(fig);
 if(g[1])box.append(el('div',g[1],'big'));
 box.append(el('p',g[2]),audio(g.slice(0,3).join('。')),button('べつの もんだいへ',()=>{p.leaveLesson(a);change('run')},'primary'),button('やすむ',pause));links(box,g[3],f)
}
function tiles(box,entries){
 const d=el('div','','tiles');
 for(const [t,v] of entries){const b=el('div','','tile '+(['correct','match','pair','later'].includes(v)?'good':''));b.append(el('strong',t),el('span',stateText[v]||v));d.append(b)}
 box.append(d)
}
function result(box,a){
 box.append(el('h1','ここまでの きろく'),el('p','ためした もんだいの きろくです。まだの ところも あります。'));
 const codes=p.config.routes[+a.until].sequence.slice(0,5);
 tiles(box,codes.map(c=>[title(c),p.status(a,c)]));
 const trial=structuredClone(a);p.resume(trial);
 if(p.plan(trial))box.append(button('くわしく 3もん',()=>{p.resume(a);change('run')},'primary'));
 const wide=structuredClone(a);p.resume(wide,'wide');
 if(p.plan(wide))box.append(button('つづきの もんだいへ',()=>{p.resume(a,'wide');change('run')}));
 const last=a.log.at(-1);
 if(last){
   const c=last.c,back=p.config.back[c];
   box.append(el('h2','いまの つながり'));
   const entries=[['いま ・ '+title(c),p.status(a,c)]];
   if(back&&(a.until||p.family(back).grade===year))entries.unshift(['もと ・ '+title(back),p.status(a,back)]);
   if(p.plan(trial))entries.push(['つぎ ・ '+title(p.of.get(p.plan(trial).id)), 'ためせるよ']);
   tiles(box,entries)
 }
 for(const c of a.history?.recent||[])if(a.due[c]>Date.now()&&!a.log.some(r=>r.c===c)){
   box.append(el('p',title(c)+' は まえに べつの 2もんが できたので、いまは とばします。'));
   if(p.available(a,c))box.append(button('いま ためす ・ '+title(c),()=>{p.inspect(a,c);go('run')}))
 }
 const log=fold('おとなと きろくを みる');
 for(const x of a.log)log.append(el('p',x.id+' '+title(x.c)+' '+(x.part?'部分確認 ':'')+stateText[x.kind]+' '+({input:'入力保留',reading:'読解保留',support:'説明を希望',guess:'推測',unsure:'未習等'}[x.reason]||'')+(s.heard.includes(x.id)?' 音声あり':'')));
 log.append(el('p','自力の別問2題を終えたら、2日後に「くわしく」で再確認します。見ていない所は未確認です。'));
 box.append(log,button('はじめに もどる',()=>go('home')))
}
function pairs(n,left){
 const d=el('div','','big');d.append(el('span','〔●〕'.repeat(n)),el('p','のこり　'+'●'.repeat(left)));return d
}
function lab(box){
 const x=s.lab;
 if(x.end){
   box.append(el('h1','おさらに のせる'),el('p','うごかした きろくです。しきや けいさんは べつに ためします。'));
   tiles(box,s.labRows.map(r=>[r.index?'べつの ならべかた':'はじめの ならべかた',r.kind]));
   if(!x.index)box.append(button('べつの かずで ためす',()=>{s.lab=arrange(year,1);go('lab')},'primary'));
   box.append(button('はじめに もどる',()=>go('home')));return
 }
 if(x.learn){
   const example=workedArrangement(year);
   const text=year===1?'6この うち 3こを、3まいの おさらに 1こずつ。3こ のこります。':'6こを 2まいの おさらに おなじ かずずつ。1まいに 3こずつ のります。';
   box.append(el('h1','やりかたを みよう'),el('p',text),audio(text));
   const shown=x.shown??0;
   const d=el('div','','trays');
   groupsOf({...example,placed:example.placed.map((j,i)=>i<shown?j:-1)}).forEach((n,i)=>d.append(el('span',(i+1)+'ばん　'+('●'.repeat(n)||'から'),'tray')));
   box.append(el('p','のこり　'+'●'.repeat(6-shown)),d);
   if(shown<(year===1?3:6))box.append(button('1こ のせる みほん',()=>{x.shown=shown+1;go('lab')}));
   box.append(button('ぜんぶ みる',()=>{x.shown=year===1?3:6;go('lab')}));
   if(!x.index)box.append(button('べつの かずで ためす',()=>{s.lab=arrange(year,1);go('lab')},'primary'));
   else box.append(el('p','つぎの もんだいは まだ ありません。'));
   box.append(button('きろくへ',()=>{x.end=true;go('lab')}));
   links(box,null,p.family(year===1?'MATCH':'EQSETS'));return
 }
 const question=year===1?'おさらに 1こずつ のせてね。\nあまる たまは のこします。':'たまを ぜんぶ つかって、おさらに おなじ かずずつ のせてね。';
 const how='たまを おして、つぎに おさらを おします。';
 box.append(el('h1',question),el('p',how),audio(question+how));
 const balls=el('div','','center');
 x.placed.forEach((t,i)=>{
   const b=button(t<0?'●':(t+1)+'へ',()=>{x.selected=i;go('lab')});
   b.dataset.ball=i;
   b.setAttribute('aria-label',(i+1)+'こめの たま '+(t<0?'まだ':(t+1)+'ばんの おさら'));b.setAttribute('aria-pressed',String(x.selected===i));balls.append(b)
 });
 const move=to=>{
   const selected=x.selected;
   distribute(x,to);
   const next=x.placed.findIndex((place,i)=>place<0&&i>selected);
   labFocus=to<0||next<0?selected:next;
   go('lab');
 };
 const d=el('div','','trays');
 groupsOf(x).forEach((n,i)=>{
   const b=button((i+1)+'ばん\n'+('●'.repeat(n)||'から'),()=>{
    if(x.selected==null){alertBox.textContent='さきに たまを おしてね。';return}
    move(i)
   },'tray');b.setAttribute('aria-label',(i+1)+'ばんの おさら '+n+'こ');d.append(b)
 });
 box.append(balls,d);
 if(x.selected!=null)box.append(button('たまを もどす',()=>move(-1)));
 const done=hold=>{
   if(s.feedback)return;
   let row;try{row=assess(x,hold)}catch{alertBox.textContent='うえの たまと、したの おさらを おします。';return}
   s.labRows.push(row);x.learn=row.kind==='review'||hold==='support';x.end=!x.learn;
   s.feedback=hold?{kind:'held',prompt:question}:{kind:row.kind==='correct'?'correct':'wrong',prompt:question,
     answer:year===1?'おさらに 1こずつ。のこりは '+(x.n-x.trays)+'こ。':'どの おさらも '+x.n/x.trays+'こずつ。のこりは 0こ。',
     reason:year===1?'それぞれの おさらに 1こ おき、つかわない たまは のこします。':'ぜんぶの たまを つかい、おさらごとの かずを おなじに します。'};
   if(s.feedback.kind==='correct')acceptCorrect();
   go('lab')
 };
 box.append(button('これにする',()=>done(''),'primary'));controls(box,done)
}
const words=['しきを つくる','きかれた こと','かずの いみ','しきの けいさん','こたえの いみ','べつの けいさん'];
const contextLabel={related:'同じ かんがえかたを おそわった あと',other:'ほかの 活動で せつめいを 見た あと',check:'チェックを ためした あと'};
function startWords(form){
 if(form&&s.story&&!s.story.end){
   s.pausedWord={...s.story};delete s.pausedWord.lesson
 }
 if(form)s.startedSecond=true;
 s.story={form,ids:pack(year,form),at:0,phase:0,prior:s.events.filter(e=>e.type==='storyHelp').map(e=>e.id)};change('story')
}
function story(box){
 const w=s.story;
 if(w.lesson!=null){
   const c=stories[w.lesson],g=explain[c.skill];
   box.append(el('h1','いっしょに みよう'),el('p',c.story),el('aside',g[0]),el('div',g[1],'big'),el('p',g[2]),el('p','この おはなしは '+c.expression+' ＝ '+c.answer+'。'+c.meaning[0]+'。'),audio([c.story,...g.slice(0,3),c.expression+' は '+c.answer,c.meaning[0]].join('。')));
   if(!w.end&&w.at<3)box.append(button('ほかの おはなしへ',()=>{delete w.lesson;go('story')},'primary'));
   if(!s.startedSecond)box.append(button('あたらしい おはなしへ',()=>startWords(1),'primary'));
   else box.append(el('p','この あとの あたらしい おはなしは、まだ ありません。'));
   if(w.at===3||w.end)box.append(button('きろくへ',()=>{delete w.lesson;go('story')}));links(box,year);return
 }
 function teach(id){w.lesson=id;s.events.push({type:'storyHelp',id});change('story')}
 if(w.end||w.at===3){
   box.append(el('h1','おはなしの きろく'),el('p',w.end?'まだの ところは あとで いいよ。':'ひとつ えらぶと、5つ たしかめます。'));
   for(const id of w.ids){
     const rows=s.words.filter(x=>x.id===id);if(!rows.length)continue;
     const c=stories[id],d=el('section');
     d.append(el('h2',c.story));
     if(w.form&&w.prior.includes(id-3))d.append(el('small','おそわった あとの べつの おはなし'));
     if(rows.some(r=>r.context||r.afterHelp))d.append(el('small','まえに したことは、おとなの きろくで みられます。'));
     if(!w.end&&!s.events.some(e=>e.type==='storyHelp'&&e.id===id))d.append(button('これを たしかめる',()=>{w.chosen=id;w.phase=1;w.at=0;change('story')},'primary'));
     d.append(button('やりかたを みる',()=>teach(id),'teach'));
     if(w.end){
       tiles(d,phases.map((t,i)=>[words[i],rows.find(r=>r.step===t)?.result||'unknown']));
       const a=rows.find(r=>r.step==='form');
       if(a?.writtenResult)d.append(el('p','しきと いっしょに かいた こたえ　'+stateText[a.writtenResult]));
       if(a?.notation==='repetition')d.append(el('p','たしざんで かけました。かけざんの しきは まだです。'));
       if(a?.notation==='factorOrder')d.append(el('p','かける じゅんを かえた しきです。ひとつぶんは べつに みます。'));
       if(a?.result==='review')d.append(el('p','ちがう かきかたかも。まちがいには していません。'));
     }
     box.append(d)
   }
   if(!w.end)box.append(button('しきだけで おわる',()=>{w.end=true;go('story')}));
   else if(!s.startedSecond)box.append(button('べつの おはなしへ',()=>startWords(1)));
   if(s.pausedWord)box.append(button('まえの おはなしの つづき',()=>{s.story=s.pausedWord;delete s.pausedWord;change('story')}));
   const previous=fold('おとなと きろくを みる');
   for(const r of s.words)previous.append(el('p',stories[r.id].story+'　'+words[phases.indexOf(r.step)]+'　'+(r.hold||r.notation||r.result)+(r.writtenResult?' 数値 '+r.writtenResult:'')+(r.context?' '+contextLabel[r.context]:r.afterHelp?' 説明後（内容の記録なし）':'')+(r.afterFeedback?' 前の問題の答えを見たあと':'')));
   box.append(previous,button('はじめに もどる',()=>go('home')));return
 }
 const id=w.phase?w.chosen:w.ids[w.at],c=stories[id],step=phases[w.phase];
 const prompt=step==='check'?c.other:step==='answer'?c.expression:c.story;
 const opts=Array.isArray(c[step])?(w.opts??=shuffle(c[step])):[];
 save();
 box.append(el('small',words[w.phase]+'　'+(w.phase?w.phase+' / 5':(w.at+1)+' / 3')),el('h1',prompt),audio([prompt,...opts].join('。'),'story'+id+step));
 const send=(value,hold='')=>{
   if(s.feedback)return;
   const result=mark(c,step,value,hold);
   const related=s.events.some(e=>e.type==='storyHelp'&&stories[e.id]?.skill===c.skill);
   const other=s.events.some(e=>e.type==='storyHelp')||!!s.check?.events.some(e=>e.type==='practice')||s.labRows.some(r=>r.hold==='support'||r.kind==='review');
   const context=related?'related':other?'other':s.check?.log.length?'check':null;
   const afterFeedback=s.words.some(row=>row.result!=='held');
   s.words.push({id,step,...result,afterHelp:related||other,context,afterFeedback});delete w.opts;
   s.feedback=storyFeedback(c,step,result,prompt);
   if(s.feedback.kind==='correct')acceptCorrect();
   if(hold==='support'){
     if(w.phase===0)w.at++;else {w.phase=0;w.at=3}
     return teach(id)
   }
   if(w.phase===0)w.at++;
   else if(++w.phase===phases.length)w.end=true;
   change('story')
 };
 if(opts.length)for(const t of opts)box.append(button(t,()=>send(t),'option'));
 else keypad(box,step==='form','',send);
 controls(box,r=>send('',r))
}
let since=0;
window.eduTeacherContext=()=>{
 const unit='g'+year;
 if(!s) return {unit};
 const next=s.screen==="run"&&s.check&&!s.check.lesson&&!s.check.offer?p?.plan(s.check):null;
 const problem=s.feedback?.questionId||s.feedback?.question||next?.id;
 const status=s.feedback?.result||s.feedback?.kind;
 return {unit,concept:problem?p?.of.get(problem):undefined,problem,step:next?.stage||s.screen,
  state:s.feedback?(status==='correct'?'correct':status==='wrong'?'incorrect':'hint'):
    s.lesson||s.check?.lesson?'explanation':s.screen==='pause'?'paused':next?'question':'entry'};
};
function render(){
 window.speechSynthesis?.cancel();root.replaceChildren();
 const head=el('header');head.append(el('strong','さんすう ステップ'),el('small',year+'ねん ・ 教員向け試作'));root.append(head);
 if(!local)root.append(el('aside','きろくは この がめんだけ。とじると きえます。'));
 if(notice){const n=el('aside',notice);n.setAttribute('role','status');root.append(n)}
 const box=el('section');root.append(box);
 alertBox=el('div');alertBox.setAttribute('role','alert');
 if(s.screen==='pause'){
   box.append(el('h1','ひとやすみ'),button('つづきから',()=>go(s.before),'primary'));
   // Never discard an unsubmitted answer when visiting home.
   box.append(button('はじめに もどる',()=>{s.drafts??={};s.drafts[s.before]=s.draft;s.draft='';go('home')}));
 }else if(s.feedback){
   const q=p.q(s.feedback.questionId);
   const v=q?view(p.of.get(q.id),q):null;
   const figure=v?.fig||((q&&v?.prompt===q.prompt)?renderQuestionDiagram(q).svg:null);
   showFeedback(box,s.feedback,()=>{delete s.feedback;go(s.screen)},true,figure,(panel,text)=>panel.append(audio(text)));
 }
 else ({home,run,lab,story})[s.screen](box);
 box.append(alertBox);
 if(s.screen==='home')root.append(button('この がくねんの きろくを けす',()=>{
   if(confirm('この試作のこの学年の記録を消しますか？')){try{localStorage.removeItem(key)}catch{}s=fresh();render()}
 }));
 const h=box.querySelector('h1');h.tabIndex=-1;
 const labActive=s.screen==='lab'&&!s.feedback&&!s.lab.end&&!s.lab.learn;
 const focus=labActive&&s.lab.selected!=null?box.querySelector('.tray'):
   labActive&&labFocus!=null?box.querySelector('[data-ball="'+labFocus+'"]'):h;
 labFocus=null;
 (focus||h).focus({preventScroll:true});
 scrollTo(0,0);since=performance.now()
 root.append(soundSetting());
}
async function init(){
 const files=await Promise.all(['bank.json',...grade3BatchFiles,...upperBatchFiles].map(async path=>{const r=await fetch('../checkup/'+path);if(!r.ok)throw Error(path);return r.json()}));
 p=pilot(withPublishedBank(files[0],files.slice(1,grade3BatchFiles.length+1),files.slice(grade3BatchFiles.length+1)),year);
 s=fresh();
 try{
   const old=JSON.parse(localStorage.getItem(key));
   if(old?.v===1&&old.year===year&&(!old.check||old.check.log.every(x=>p.q(x.id)&&(p.q(x.id).edition||0)===x.edition)))s=old
 }catch{local=false}
 render()
}
init().catch(()=>{root.textContent='もんだいを よめません。せつぞくを たしかめてください。'});
