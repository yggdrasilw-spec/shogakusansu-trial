import {acceptCorrect,soundSetting,stopCorrectSound} from '../checkup/correct-feedback.mjs';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles,responseUnit} from '../checkup/batches.mjs';
import {renderQuestionDiagram} from '../checkup/diagram-svg.mjs';
import {pilot,labels,lanes} from './engine.mjs';
import {combined} from './courses.mjs';
import {worked,bar,illustration} from './examples.mjs';
const year=Number(document.documentElement.dataset.grade||5),third=year===3;
import {practiceUrl,help,drills} from './practice.mjs';
import {checkFeedback,showFeedback} from './response-feedback.mjs';
const fetchJson=async path=>{const r=await fetch(path);if(!r.ok)throw Error(path);return r.json()};
const files=ds=>Promise.all(ds.map(f=>fetchJson('../checkup/'+f)));
const app=document.querySelector('#app'),key='step:teacher-depth:'+year+':1';
let s,p,graph,view='home',saved,draft='',began=0,notice='',memoryOnly=false;
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e};
function btn(text,click,primary=false){const b=el('button',text,primary?'primary':'');b.type='button';b.onclick=click;return b}
function link(text,href){const a=el('a',text+' ↗');a.href=href;a.target='_blank';a.rel='noreferrer';return a}
function fold(title){const e=el('details');e.append(el('summary',title));return e}
const short=c=>p.family(c).title;
function load(){
 try{const o=JSON.parse(localStorage.getItem(key));if(o?.s?.v===2&&(o.s.gradeLevel??5)===year&&o.s.log.every(r=>p.q(r.id)&&(p.q(r.id).edition||0)===r.edition))saved=o}
 catch{memoryOnly=true}
}
function save(){
 if(!s)return;
 saved={s,draft,view};
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{memoryOnly=true}
}
function go(v='run'){view=v;save();render()}
const actions=(parent,...nodes)=>{const row=el('div','','chips');row.append(...nodes);parent.append(row)};
function readButton(text){
 const b=btn('声で聞く',()=>{
   const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('ja'));
   if(!voice){b.replaceWith(el('p','端末の日本語音声がありません。読み方は保留にできます。'));return}
   speechSynthesis.cancel();
   const u=new SpeechSynthesisUtterance(text.replace(/(\d+)\/(\d+)/g,'$2 分の $1').replaceAll('％','パーセント').replaceAll('×','かける').replaceAll('÷','わる'));
   stopCorrectSound();u.voice=voice;speechSynthesis.speak(u)
 });
 return b;
}
function home(card){
 if(third)card.append(el('h1','まずは 5問'),el('p','いろいろな もんだいが 1つずつ 出ます。こまったら「おしえて」を おしてね。'));
 else card.append(el('h1','どこから始めよう？'),el('p','最初の 5 問で分野を一回り。わからないときは、そこで練習できます。時間は競いません。'));
 const range=el('select');range.setAttribute('aria-label','範囲');
 for(const [v,t] of [['yes','小'+year+'までの復習'],['no','小'+year+'で習うこと']])range.add(new Option(t,v));
 const begin=mode=>{
   if(saved&&!confirm('この試作の前の続きは消えます。新しく始めますか？'))return;
   s=p.start(range.value==='yes',mode);draft='';notice='';
   go();
 };
 if(saved)card.append(btn('つづきから',()=>{({s,draft}=saved);go(saved.view==='pause'?'run':saved.view)},true));
 if(third){
   card.append(range,el('p'),btn('5問 はじめる',()=>begin('wide'),!saved),readButton('こまったら、おしえてを おしてね。'));
   const how=fold('ほかの はじめ方');
   how.append(btn('くわしく 4問ずつ',()=>begin('fine')),el('p','お話は、ほかの もんだいの 前にも ためせます。'),link('お話で ためす','./stories.html'));
   card.append(how,el('small','小3の おわりごろの 問題です。きろくは この たんまつだけに のこります。'));return
 }
 card.append(link('小3の 5問へ','./three.html'));
 card.append(range,el('p',''),btn('ざっくり 始める',()=>begin('wide'),!saved),el('p','いろいろな分野を一つずつ。途中で休めます。','minor'));
 card.append(btn('くわしく 確かめる',()=>begin('fine')),el('p','6 問ずつ。気になったことを別の問題で見直します。','minor'),link('小3 お話でためす','./stories.html'),
   el('p','記録はこの端末だけ。共有端末では、終わったら試作の記録を消せます。','minor'),readButton('まずは 5 問。ざっくり始める を押します。わからないときは練習できます。'));
}
function take(card,task){
 const q=p.q(task.id),c=p.of.get(q.id),figure=q===combined?{prompt:q.prompt,svg:bar(q)}:renderQuestionDiagram(q);
 const count=s.log.filter(x=>x.stage==='wide').length;
 const title=s.mode==='wide'?'ざっくり':'くわしく';
 card.append(el('small',title+'　この回の '+(s.used+1)+' 問目 ・ 最大 '+s.limit+' 問'));
 const prog=el('progress');prog.max=s.limit;prog.value=s.used;prog.setAttribute('aria-label','この回の進み具合');card.append(prog);
 card.append(el('p',task.why,'minor'),el('h1',figure.prompt));
 if(figure.svg)card.append(figure.svg);
 const form=el('form'),err=el('p');err.setAttribute('role','alert');
 let field;
 if(q.choices){
   if(q.legend)form.append(el('strong',q.legend));
   q.choices.forEach((v,i)=>{
     const l=el('label','','option'),input=el('input');input.type='radio';input.value=v;input.name='answer';input.checked=draft===v;
     input.onchange=()=>{draft=v;save()};l.append(input,' '+(q.labels?.[i]||v));form.append(l);
   });
 }else{
   const unit=q===combined?q.unit:(responseUnit(q)||'');
   field=el('input');field.autocomplete='off';field.value=draft;field.inputMode=q.format==='fraction'?'text':q.format==='integer'?'numeric':'decimal';
   field.oninput=()=>{draft=field.value;save()};
   const l=el('label');l.append(q.format==='fraction'?'分数で入力（分子 / 分母）':'答えを数字で入力',el('br'),field,' '+unit);form.append(l);
 }
 const send=(reason='',teach=false)=>{
   if(s.feedback)return;
   const answer=draft;
   if((!reason||reason==='guess'||reason==='support')&&!answer.trim()){err.textContent='答えを入れるか、保留を選んでください。';return}
   if(!q.choices&&(!reason||['guess','support'].includes(reason))&&q.format==='fraction'&&!/^\d+\s*\/\s*[1-9]\d*$/.test(answer.normalize('NFKC').trim())){err.textContent='分子と分母の間に / を入れます。分母は 1 以上です。';return}
   let r;
   try{r=p.answer(s,q.id,answer,reason,Date.now(),(performance.now()-began)/1000)}catch{err.textContent='入力を確認してください。記録は変わっていません。';return}
   const unit=q===combined?q.unit:responseUnit(q)||'';
   s.feedback=checkFeedback(q,r,{prompt:figure.prompt,unit,fallback:(third&&worked[c]?.[0])||help[c]||p.family(c).practice});
   if(s.feedback.kind==='correct')acceptCorrect();
   notice='';
   if(teach&&s.offer&&p.reserve(s,c,'repair').length)p.decide(s,'learn');
   draft='';go();
 };
 const ok=el('button',q.choices?'これにする':'答える','primary');ok.type='submit';form.onsubmit=e=>{e.preventDefault();send()};
 form.append(err,ok,btn('わからない・保留',()=>send('unsure')));
 if(third&&p.reserve(s,c,'repair').length)form.append(btn('おしえて',()=>send('unsure',true)));
 const access=fold('読み方・入力で困ったとき');
 for(const [r,name] of [['reading','文や図が読みづらい'],['input','答えを入れにくい'],['guess','予想で答えた'],['support','助けてもらった']])access.append(btn(name,()=>send(r)));
 card.append(form,readButton([figure.prompt,figure.svg?.getAttribute('aria-label'),q.labels?.join('、')].filter(Boolean).join('。')),btn('ここで休む',()=>go('pause')),access);
 began=performance.now();
}
function offer(card){
 const {c,kind,branch}=s.offer;
 card.append(el('h1',kind==='held'?'ここは保留です。':'次はどうする？'),el('p',short(c)));
 const choose=a=>{p.decide(s,a);notice='';go()};
 if(branch)card.append(btn(branch.why,()=>choose('check'),true));
 if(p.reserve(s,c,'repair').length)card.append(btn('短い練習をする',()=>choose('learn'),!branch));
 else card.append(el('p','新しい問題を準備するまで、この内容は保留です。'));
 card.append(btn('あとで見る',()=>choose('later')),btn('休む',()=>go('pause')));
}
function lesson(card){
 const c=s.lesson,f=p.family(c),steps=third&&worked[c],message=steps?steps.join(' '):help[c]||f.practice;
 card.append(el('h1',short(c)),el('p','別の例で、やり方を見よう。'),el('aside',steps?steps[0]:message));
 if(steps){const fig=illustration(c);if(fig)card.append(fig);card.append(el('p',steps[1]))}
 card.append(readButton(message));
 const url=practiceUrl(f);
 if(url)card.append(link('道具で練習',url),el('p','別のタブで開きます。終わったらこのタブに戻ります。','minor'));
 card.append(btn('別の問題を自分で解く',()=>{p.leaveLesson(s);notice='';go()},true),btn('休む',()=>go('pause')));
}
function summary(card){
 const correct=s.log.filter(x=>x.kind==='correct');
 card.append(el('h1','ここまでの記録'),el('p','その問いでの正答 '+correct.filter(x=>!x.part).length+' 問、部分の確認での正答 '+correct.filter(x=>x.part).length+' 問。空いている所は、まだ調べていません。'));
 if(third){
   const line=el('div','','tiles');
   for(const id of p.config.routes[+s.until].sequence.slice(0,5)){
     const cell=el('div','','tile');
     cell.append(el('strong',({DFACT:'数と計算',G3CIRCLE:'形',G3B3TICKS:'長さ',G3BAR:'グラフ',G3B2BOX:'お話と式'})[id]),el('span',mark(p.status(s,id))));
     line.append(cell)
   }
   card.append(line,el('p','まだの所は、あとで ためせます。','minor'))
 }
 const trial=structuredClone(s);p.resume(trial);
 if(p.plan(trial))card.append(btn('くわしく 続ける',()=>{notice='';p.resume(s);go()},true));
 const wide=structuredClone(s);p.resume(wide,'wide');
 if(p.plan(wide))card.append(btn('ざっくりに戻る',()=>{notice='';p.resume(s,'wide');go()}));
 for(const r of p.deferred(s,Date.now())){
   const block=el('aside');block.append(el('strong',(third?'◇ 今回は とばす　':'◇ 今回は省略　')+r.label),el('p',r.why+(third?'からです。2日後に べつの 図で ためせます。':'ためです。省略した問いは未回答です。')),btn('この問題も解く',()=>{p.request(s,r.omit);go()}));card.append(block);
 }
 const untested=graph.filter(x=>p.available(s,x.code)&&p.status(s,x.code)==='unknown');
 if(untested.length){
   const more=fold('まだ見ていない所を選ぶ');
   more.append(el('p','自分で選んだ問題は、ほかの問題を省く理由には使いません。'));
   const select=el('select');select.setAttribute('aria-label','見直す内容');
   for(const x of untested)select.add(new Option('小'+x.grade+'　'+x.title,x.code));
   more.append(select,btn('ここを確かめる',()=>{p.inspect(s,select.value);go()}));card.append(more);
 }
 for(const c of Object.keys(s.due))card.append(el('p',short(c)+'　次の復習 '+new Date(s.due[c]).toLocaleDateString('ja-JP')));
 if(third)card.append(link('お話を ためす','./stories.html'));
 card.append(btn('終わる',()=>{s=null;view='home';render()}));
}
function local(){
 const section=el('section'),last=s.log.at(-1),code=s.lesson||last?.c||(third?'DFACT':'G5B2MULT');
 const root=graph.find(x=>x.code===code),near=root.incoming.find(([x,t])=>t==='hard'&&graph.find(y=>y.code===x)?.grade);
 const next=graph.find(x=>x.grade<=year&&x.grade&&x.incoming.some(([c,t])=>c===code&&t==='hard'));
 section.append(el('h2','いまのつながり'));
 const box=el('div','','tiles');
 for(const [c,name] of [[near?.[0]||p.config.back[code],'もとになる考え'],[code,'いま見たこと'],[next?.code,'次の候補']]){
   if(!c)continue;
   const st=p.status(s,c),ok=['correct','pair','later'].includes(st);
   const node=el('div','','tile '+(ok?'good':st==='inferred'?'maybe':st==='unknown'?'':'check')+(c===code&&ok?' pop':''));
   node.append(el('small',name),el('strong',short(c)),el('span',mark(st)));box.append(node);
 }
 section.append(box);app.append(section);
}
function mark(st){return ({correct:'○',choicePair:'◎',pair:'★',later:'★＋',inferred:'◇',wrong:'↺',mixed:'⇄',help:'＋',held:'Ⅱ',unknown:'・'})[st]+' '+labels[st]}
function allMap(){
 const tree=fold('学年や分野から見る');
 for(let g=1;g<=6;g++){
   const grade=fold('小'+g);
   for(const [k,v] of Object.entries(lanes)){
     const items=graph.filter(n=>n.grade===g&&n.strand===k);
     if(!items.length)continue;
     const group=fold((k==='C'&&g<=3?'測定':v)+'　'+items.length);
     for(const m of items)group.append(el('p',mark(p.status(s,m.code))+'　'+m.title));
     grade.append(group);
   }
   tree.append(grade);
 }
 const cross=fold('学年をまたぐ内容');
 for(const x of graph.filter(x=>x.grade===null))cross.append(el('p',x.title));
 tree.append(cross);app.append(tree);
}
window.eduTeacherContext=()=>{
 const unit='g'+year;
 if(!s) return {unit};
 const next=!s.offer&&!s.lesson?p?.plan(s):null;
 const problem=s.feedback?.questionId||s.feedback?.question||next?.id;
 const status=s.feedback?.result||s.feedback?.kind;
 return {surface:third?"teacher-three":"teacher-five",unit,concept:problem?p?.of.get(problem):undefined,problem,step:next?.stage||view,
  state:s.feedback?(status==='correct'?'correct':status==='wrong'?'incorrect':'hint'):
    s.lesson||s.a?.lesson?'explanation':view==='pause'?'paused':next?'question':'entry'};
};
function render(){
 window.speechSynthesis?.cancel();
 app.replaceChildren();
 const top=el('header');top.append(el('strong','算数ステップ'),el('small','小'+year+' ・ 教員向け試作'));app.append(top);
 if(memoryOnly)app.append(el('aside','記録はこの画面だけです。閉じると続きは残りません。'));
 if(s&&notice){const note=el('aside',notice);note.setAttribute('role','status');app.append(note)}
 const card=el('section');app.append(card);
 if(!s)home(card);
 else if(view==='pause')card.append(el('h1','ここでひと休み'),btn('つづきから',()=>go(),true));
 else if(s.feedback){
   const question=p.q(s.feedback.questionId);
   const figure=question===combined?bar(question):question?renderQuestionDiagram(question).svg:null;
   showFeedback(card,s.feedback,()=>{delete s.feedback;go()},false,figure,(box,text)=>box.append(readButton(text)));
 }
 else if(s.lesson)lesson(card);
 else if(s.offer)offer(card);
 else {const task=p.plan(s);if(task)take(card,task);else summary(card)}
 if(s&&view!=='pause'&&!s.feedback&&!s.lesson&&!s.offer&&!p.plan(s)){
   local();allMap();
   const log=fold('記録をくわしく見る');
   log.append(el('p','○はその問題での正答。◇は関連問題からの推定です。★は別問2問の自力正答。◎は選択を含む別問での正答。学年の合格を表しません。'));
   for(const r of s.log)log.append(el('p',r.id+'　'+short(r.c)+'　'+(r.cued?'内容を選択 ':'')+(r.part?'部分確認 ':'')+mark(r.kind)+' '+({input:'入力',reading:'読み',guess:'予想',support:'支援',unsure:'保留'}[r.reason]||'')));
   app.append(log);
   const practice=fold('計算をもう少し練習する');
   practice.append(el('p','別タブで開きます。練習の速さや得点で、このチェックの結果は変わりません。'));
   for(const d of drills)practice.append(link(d.name,d.url));app.append(practice);
 }
 const homeLink=el('a','教員向けデモの入口');homeLink.href='../index.html';app.append(homeLink);
 if(saved)app.append(btn('試作の記録を消す',()=>{if(confirm('この端末の試作の記録を消しますか？')){try{localStorage.removeItem(key)}catch{}s=saved=null;view='home';draft='';render()}}));
 const h=app.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});scrollTo(0,0);
 app.append(soundSetting());
}
async function init(){
 const [[seed],g,u,catalog]=await Promise.all([files(['bank.json']),files(grade3BatchFiles),files(upperBatchFiles),fetchJson('catalog.json')]);
 graph=catalog.graph;p=pilot(withPublishedBank(seed,g,u),year);load();render()
}
init().catch(()=>{app.textContent='教材を開けませんでした。接続を確認して、もう一度開いてください。'});
