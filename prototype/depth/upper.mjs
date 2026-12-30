import {acceptCorrect,markCorrectHeading,soundSetting,stopCorrectSound} from '../checkup/correct-feedback.mjs';
import {withPublishedBank,grade3BatchFiles,upperBatchFiles} from '../checkup/batches.mjs';
import {diagram,labelsFor,aid} from './upper-visual.mjs';
import {pilot,labels} from './engine.mjs';
import {practiceUrl} from './practice.mjs';
import {shuffle} from './mixed.mjs';
import {cards,worked,clean,phases,captions,next,fresh,observe,canFocus} from './upper-stories.mjs';
import {examples,chart,answerUnit,displayAnswer,questionReason} from './upper-guides.mjs';
const root=document.querySelector('#app');
const grade=new URLSearchParams(location.search).get('g')==='6'?6:4,key='step:teacher-depth:upper:'+grade+':1';
let api,s,storage=true,error,since,notice='';
const initial=()=>({grade,version:1,screen:'home',forms:[],heard:[],draft:{},until:false});
const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=t;return e};
function button(t,fn,cls=''){
 const b=el('button',t,cls);b.type='button';b.onclick=()=>{if(!b.isConnected)return;notice='';fn()};return b
}
function fold(t){const d=el('details');d.append(el('summary',t));return d}
function link(t,href,external=false){
 const a=el('a',t);a.href=href;
 if(external){a.target='_blank';a.rel='noreferrer'}
 return a
}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{storage=false}}
function go(screen){s.screen=screen;save();draw()}
function finish(){delete s.draft[s.screen];go(s.screen)}
function pause(){s.from=s.screen;go('pause')}
function speak(t,id){
 return button('読み上げ',()=>{
   const v=window.speechSynthesis?.getVoices().find(v=>v.lang.startsWith('ja')&&v.localService);
   if(!v){error.textContent='この端末で声が出ません。あとに回せます。';return}
   const u=new SpeechSynthesisUtterance(t.normalize('NFKC').replace(/(\d+)\/(\d+)/g,'$2 分の $1').replaceAll('×',' かける ').replaceAll('÷',' わる ').replace(/[−-]/g,' ひく ').replaceAll('+',' たす ').replaceAll('□',' しかく ').replaceAll('cm2',' 平方センチメートル ').replaceAll('cm3',' 立方センチメートル ').replaceAll('cm',' センチメートル '));
   stopCorrectSound();u.voice=v;speechSynthesis.cancel();speechSynthesis.speak(u);
   if(id&&!s.heard.includes(id)){s.heard.push(id);save()}
 })
}
function controls(box,act){
 box.append(button('教えて',()=>act('','support'),'help'),button('休む',pause));
 const d=fold('あとに回す・困った');
 for(const [k,t] of Object.entries(reasons))if(k!=='support')d.append(button(t,()=>act('',k)));
 box.append(d)
}
const reasons={input:'入力が難しい',reading:'文や図が読みにくい',guess:'あてずっぽう',unsure:'まだ習っていない',support:'説明を希望'};
function field(box,act,{choices,formula=false,fraction=false,integer=false,unit=''}={}){
 const d=s.draft,where=s.screen;
 if(choices){
   const buttons=choices.map(([v,t])=>{
    const b=button(t,()=>{d[where]=v;save();for(const other of buttons)other.setAttribute('aria-pressed',String(b===other))},'option');
    b.dataset.value=v;b.setAttribute('aria-pressed',String(d[where]===v));return b
   });
   box.append(...buttons,button('これにする',()=>{
     if(!choices.some(([v])=>v===d[where])){error.textContent='一つ選びます。あとに回すこともできます。';return}
     act(d[where])
   },'primary'))
 }else{
   const f=el('form'),x=el('input'),pad=el('div','','pad');
   const hint=formula?'式を入れよう。答えは書かなくていいよ。':fraction?'分数は 分子 / 分母 の順です。':'答えを数字で入れよう。';
   x.setAttribute('aria-label',formula?'式':'答え');x.maxLength=48;x.inputMode=integer?'numeric':'text';x.autocomplete='off';
   x.value=d[where]||'';x.oninput=()=>{d[where]=x.value;save()};
   for(const k of '1234567890'+(formula?'＋−×÷□＝()'+(grade===6?'/.' :''):fraction?'/.':integer?'':'.')){
     pad.append(button(k,()=>{if(x.value.length<x.maxLength)x.value+=k;x.oninput()}))
   }
   const end=el('button',formula?'式を記録':'答える','primary');end.type='submit';
   f.append(el('p',hint+(formula&&grade===6?' 分数は / 、わり算は ÷ です。':''),'note'),x,el('span',unit),pad,button('1つ消す',()=>{x.value=x.value.slice(0,-1);x.oninput()}),end);
   f.onsubmit=e=>{
    e.preventDefault();if(!f.isConnected)return;notice='';
    const v=clean(x.value);
    if(!v||/\d\s+\d/.test(x.value.normalize('NFKC'))||(!formula&&!(integer?/^\d+$/:/^\d+(?:\.\d+|\/[1-9]\d*)?$/).test(v))||(formula&&(!/^[\d.+×÷□=()/-]+$/.test(v)||/\/(?![1-9])/.test(v)))){
      error.textContent='書き方を確認してね。まだ採点していません。';return
    }
    act(v)
   };box.append(f)
 }
 controls(box,act)
}
function teach(box,id,text,url){
 s.exposed=true;save();
 box.append(el('h1','例を見てみよう'),el('p',text),speak(text));
 if(chart[id]){
   const [a,b,m,n,why]=chart[id],bars=el('div','','bars');
   for(const [label,count] of [[a,m],[b,n]]){
     const row=el('div');row.append(el('span',label));row.setAttribute('aria-label',label+' '+count+'つ分');
     for(let i=0;i<count;i++)row.append(el('i'));bars.append(row)
   }
   box.append(bars,el('p',why))
 }
 if(url){
   const d=fold('もう少し練習する');d.append(link('ひとつずつを開く ↗',url,true),el('p','練習のあとは、このタブに戻って別の問題へ進みます。'));box.append(d)
 }
}
function home(box){
 box.append(el('h1','小'+grade+'のチェック'),el('p','1問ずつ進めます。困ったら「教えて」。途中で休めます。'),speak('1問ずつ進めます。困ったら教えて。途中で休めます。'));
 box.append(el('h2','広く見てみる'));
 if(s.a)box.append(button('チェックの続き',()=>go('run'),'primary'));
 else box.append(button('最大5問で始める',()=>{
    s.a=api.start(s.until);
    go('run')
 },'primary'));
 box.append(el('h2','文章から式を作る'),button(s.forms.length?'お話の続き':'4つのお話へ',()=>{
    if(!s.forms.length){s.forms.push(fresh(grade));s.active=0}
    go('story')
 }));
 const settings=fold('範囲と記録・おとな向け');
 settings.append(el('p','学年末までの内容です。初見の立式は、お話から先に。式や説明を見たあとの結果は区別します。'));
 if(!s.a){
   const cb=el('input'),l=el('label');cb.type='checkbox';cb.checked=s.until;cb.onchange=()=>{s.until=cb.checked;save()};
   l.append(cb,' 前の学年からの復習を含める');settings.append(l,el('br'))
 }
 settings.append(link('小'+(10-grade)+'へ','?g='+(10-grade)),link('教員向けデモの入口',location.pathname.includes('/teacher-demo/')?'../index.html':'./teacher.html'),el('p','認証なしの教員試用用です。実際の児童による基準の確認は未実施です。記録はこのブラウザに残ります。共用の場合、交代の前に消してください。'),
 button('この学年の試作記録を消す',()=>{
   if(confirm('この学年の試作の記録を消しますか？')){s=initial();go('home')}
 }));box.append(settings)
}
function run(box){
 const a=s.a;
 if(a.lesson){
   const c=a.lesson;
   teach(box,c,examples[c],practiceUrl(api.family(c)));
   box.append(button('別の問題で試す',()=>{api.leaveLesson(a);finish()},'primary'),button('休む',pause));return
 }
 if(a.offer){
   const o=a.offer;
   box.append(el('h1',o.kind==='held'?'ここはあとで大丈夫':'別の形で見てみよう'));
   const pick=k=>{api.decide(a,k);finish()};
   if(api.reserve(a,o.c,'repair').length)box.append(button('説明を見る',()=>pick('learn'),'help'));
   else box.append(el('p','ここで使える新しい確認問題はありません。'));
   if(o.branch)box.append(button(o.branch.stage==='back'?'関係する問題を試す':'1つ確かめる',()=>pick('check')));
   box.append(button('いまは進む',()=>pick('later')),button('休む',pause));return
 }
 const task=api.plan(a);if(!task)return summary(box,a);
 const q=api.q(task.id),fig=diagram(q);
 const progress=el('progress');progress.value=a.used;progress.max=a.limit;progress.setAttribute('aria-label','今回の回答数');
 box.append(el('small',(a.mode==='wide'?'広く':'くわしく')+'　'+(a.used+1)+'問目 ・ 最大'+a.limit+'問'),progress,el('p',task.why,'note'),el('h1',fig.prompt));
 if(fig.svg)box.append(fig.svg);
 if(q.legend)box.append(el('strong',q.legend));
 const choices=q.choices?.map((v,i)=>[v,labelsFor(q)?.[i]||v]);
 box.append(speak([fig.prompt,fig.svg?.getAttribute('aria-label'),...(labelsFor(q)||[])].filter(Boolean).join('。'),q.id));
 field(box,(v,reason='')=>{
   let row;
   try{row=api.answer(a,q.id,v,reason==='guess'?'unsure':reason,Date.now(),(performance.now()-since)/1000)}
   catch(e){if(e.message!=='invalid_input')throw e;error.textContent='入力の形を確認してね。まだ採点していません。';return}
   if(reason==='guess')row.reason='guess';
   if(reason==='support'&&a.offer&&api.reserve(a,row.c,'repair').length)api.decide(a,'learn');
   row.afterFeedback=!!s.exposed;row.given=v;
   s.feedback={question:q.id};
   if(fullCorrect(row))acceptCorrect();
   finish()
 },{choices,unit:answerUnit(q),fraction:q.format==='fraction'&&!answerUnit(q),integer:q.format==='integer'})
}
function tile(box,title,state){
 const d=el('div','','tile'+(['correct','pair','later','choicePair'].includes(state)?' ok':''));
 d.append(el('strong',title),el('span',({...labels,correct:'○ この問で確認',held:'Ⅱ あとで',unknown:'・まだ',contrast:'↺ 確かめよう',review:'書き方を再確認',mixed:'⇄ 違いあり',help:'＋ 説明あり'})[state]||state));box.append(d)
}
function summary(box,a){
 box.append(el('h1','ここまでの記録'));
 const d=el('div','','tiles');
 for(const c of api.config.routes[+a.until].sequence.slice(0,5))tile(d,api.family(c).title,api.status(a,c));
 box.append(d);
 if(a.log.some(r=>r.afterFeedback))box.append(el('p','解説を見た後の正答もあります。初見・説明後の別問・後日の確認は「記録の内訳」で確認できます。','note'));
 const later=structuredClone(a);api.resume(later);const n=api.plan(later);
 const last=a.log.at(-1)?.c;
 if(last){
   const back=api.config.back[last],m=el('div','','tiles');
   if(back&&(a.until||api.family(back).grade===grade))tile(m,'関連 ・ '+api.family(back).title,api.status(a,back));
   tile(m,'今回 ・ '+api.family(last).title,api.status(a,last));
   if(n)tile(m,'次 ・ '+api.family(api.of.get(n.id)).title,'選べます');
   box.append(el('h2','いまのつながり'),m)
 }
 if(n)box.append(button('くわしく 最大3問',()=>{api.resume(a);finish()},'primary'));
 const wide=structuredClone(a);api.resume(wide,'wide');
 if(api.plan(wide))box.append(button('広いチェックの続き',()=>{api.resume(a,'wide');finish()}));
 for(const c of a.history?.recent||[])if(!a.log.some(r=>r.c===c)){
   box.append(el('p',api.family(c).title+'は前に別の2問を自力で解いたので今回はあとに回します。'));
   if(api.available(a,c))box.append(button('いま確かめる',()=>{api.inspect(a,c);finish()}))
 }
 const detail=fold('記録の内訳');
 for(const r of a.log)detail.append(el('p',r.id+' '+api.family(r.c).title+' '+(r.part?'部分確認 ':'')+labels[r.kind]+' '+(reasons[r.reason]||'')+(r.afterFeedback?' 前問の解説後':'')+(s.heard.includes(r.id)?' 読み上げあり':'')+(['repair','fresh','later'].includes(r.stage)?' '+({repair:'説明後の別問',fresh:'別問',later:'後日'})[r.stage]:'')));
 detail.append(el('p','1問や選択肢だけで習得は決めません。自力の別問2題がそろったら2日後から再確認できます。'));
 box.append(detail,button('はじめに戻る',()=>go('home')))
}
function story(box){
 const w=s.forms[s.active];
 if(w.lesson!=null){
   const c=cards[w.lesson],linkCode={share:'G4B2DIV',pack:'G4B2DIV',back:'G4B4DIFF',times:'G4B4DIFF',part:'G6FMULMEAN',base:'G6DIVMEAN',total:'G6RSHARE',given:'G6REQ'}[c.skill];
   teach(box,c.skill,worked[c.skill],practiceUrl(api.family(linkCode)));
   box.append(el('p',c.text),el('aside',c.forms[0]+' ＝ '+c.value+'。'+c.meaning[0]+'。'));
   if(!w.second&&s.forms.length<2)box.append(button('別のお話で試す',()=>{delete w.lesson;s.forms.push(fresh(grade,true));s.active=1;finish()},'primary'));
   box.append(button('この組に戻る',()=>{delete w.lesson;finish()}),button('休む',pause));return
 }
 const t=next(w);
 if(!t){
   box.append(el('h1','お話の記録'),el('p','一つ選ぶと、聞かれたことや数の関係を5つに分けて確かめられます。式を見たあとの確認です。'));
   for(const id of w.ids){
     const c=cards[id],d=el('article'),m=el('div','','tiles'),rows=w.rows.filter(r=>r.id===id);
     d.append(el('h2',c.text));
     if(w.taught.includes(id))d.append(el('p','＋ 説明を見ました'));
     if(w.second)d.append(el('p','別のお話での確認'));
     if(rows[0]?.afterHelp)d.append(el('small','前の解説・支援のあとに立式'));
     if(rows[0]?.hold)d.append(el('p',reasons[rows[0].hold]));
     for(const [i,k] of phases.entries())tile(m,captions[i],rows.find(r=>r.phase===k)?.kind||'unknown');
     if(rows.some(r=>r.phase==='value'))d.append(el('p','提示された式から計算','note'));
     if(rows.some(r=>r.phase==='check'))d.append(el('p','別の式で計算を確認','note'));
     if(rows[0]?.written)tile(m,'式に書いた答え',rows[0].written);
     d.append(m);
     if(canFocus(w,id))d.append(button('このお話を確かめる',()=>{w.focus=id;finish()},'primary'));
     d.append(button('説明を開く',()=>{w.lesson=id;if(!w.taught.includes(id))w.taught.push(id);finish()},'help'));
     const details=fold('回答の内訳');
     for(const r of rows)details.append(el('p',captions[phases.indexOf(r.phase)]+'　'+(r.hold?reasons[r.hold]:r.given)+(r.phase==='value'?' ／ 提示された式から計算':'')+(r.phase!=='check'&&r.afterHelp?' ／ 解説後':'')+(s.heard.includes('story'+r.id+r.phase)?' ／ 読み上げあり':'')));
     d.append(details);box.append(d)
   }
   if(s.forms.length===1)box.append(button('新しい4問へ',()=>{s.forms.push(fresh(grade,true));s.active=1;finish()}));
   else box.append(button('もう一つの組へ',()=>{s.active=1-s.active;s.draft.story=s.forms[s.active].pending||'';go('story')}));
   box.append(button('はじめに戻る',()=>go('home')));return
 }
 const {id,phase}=t,c=cards[id],j=phases.indexOf(phase);
 const title=['式を作ろう','聞かれているのは？','数の意味は？','この式の答えは？','答えが表すのは？','別の計算をしてみよう'][j];
 const text=j===5?c.check:j===3?c.forms[0]:c.text;
 const choices=Array.isArray(c[phase])?(w.options??=shuffle([...c[phase]])).map(v=>[v,v]):null;
 box.append(el('small',j?'くわしく　'+j+' / 5':'お話　'+(w.index+1)+' / 4'),el('h1',title),el('p',text,'big'),speak([title,text,...(w.options||[])].join('。'),'story'+id+phase));
 if(j===0&&w.second)box.append(button('前の組に戻る',()=>{w.pending=s.draft.story;s.active=0;finish()}));
 save();
 field(box,(v,why='')=>{
   const r=observe(w,v,why,!!s.exposed||!!s.a?.events.some(e=>e.type==='practice'));
   r.given=v;s.feedback={word:true};
   if(fullCorrect(r))acceptCorrect();
   finish()
 },{choices,formula:!j,integer:!!j})
}
const fullCorrect=r=>!r.hold&&!r.reason&&r.kind==='correct'&&r.written!=='contrast';
function feedback(box){
 const w=s.forms[s.active],storyRow=s.feedback.word;
 const r=storyRow?w.rows.at(-1):s.a.log.at(-1);
 const c=storyRow?cards[r.id]:null,q=storyRow?null:api.q(r.id);
 const hold=r.hold||r.reason;
 const heading=hold?'保留にしました':r.kind==='review'?'書き方を確かめよう':r.kind==='correct'?r.written==='contrast'?'式は正解。計算を見直そう':'○ 正解です':'答えが違いました。見直そう';
 const title=el('h1',heading);
 if(fullCorrect(r))markCorrectHeading(title);
 box.append(title);
 if(hold){
   box.append(el('p',reasons[hold]+'。まちがいには数えません。'));
   if(hold==='support')box.append(el('p','説明を希望した記録を残します。'))
 }else{
   const shown=v=>(q&&labelsFor(q)?.[q.choices.indexOf(v)])||v;
   const answer=q?displayAnswer(q):null;
   const correct=c?(r.phase==='form'?c.forms[0]:Array.isArray(c[r.phase])?c[r.phase][0]:c[r.phase]):shown(answer);
   const unit=q&&!q.choices?answerUnit(q):'';
   const label=r.phase==='form'?'式の一例':'正しい答え';
   let detail;
   if(c){
     if(r.phase==='check')detail=c.check+' ＝ '+c.result;
     else detail=c.relation[0]+'。'+c.forms[0]+' ＝ '+c.value+'。'+c.meaning[0]+'。';
   }else detail=questionReason(q)||('別の例で考えると…\n'+examples[r.c]);
   box.append(el('p','あなたの答え　'+shown(r.given)),el('aside',label+'　'+correct+' '+unit,'big'));
   if(r.kind==='review')box.append(el('p','別の書き方かもしれません。まちがいには数えません。'));
   if(r.written)box.append(el('p',r.written==='correct'?'式に書いた数も合っています。':'式に書いた数をもう一度見よう。'));
   box.append(aid(q,c,r.phase),el('p',detail));
   if(c&&r.phase!=='check')box.append(el('p','求める量 → '+c.target[0],'note'));
   else if(q){
     const fig=diagram(q);
     if(fig.svg)box.append(fig.svg);
   }
   box.append(speak(heading+'。'+label+'は'+correct+unit+'。'+detail));
   s.exposed=true;save();
 }
 box.append(button('つぎへ',()=>{stopCorrectSound();delete s.feedback;finish()},'primary'),button('休む',pause))
}
window.eduTeacherContext=()=>{
 const unit='g'+grade;
 if(!s) return {unit};
 const next=s.screen==="run"&&s.a&&!s.a.lesson&&!s.a.offer?api?.plan(s.a):null;
 const problem=s.feedback?.questionId||s.feedback?.question||next?.id;
 const status=s.feedback?.result||s.feedback?.kind;
 return {unit,concept:problem?api?.of.get(problem):undefined,problem,step:next?.stage||s.screen,
  state:s.feedback?(status==='correct'?'correct':status==='wrong'?'incorrect':'hint'):
    s.lesson||s.a?.lesson?'explanation':s.screen==='pause'?'paused':next?'question':'entry'};
};
function draw(){
 window.speechSynthesis?.cancel();root.replaceChildren();
 const head=el('header');head.append(el('strong','算数ステップ'),el('small','小'+grade+' ・ 試作'));root.append(head);
 if(!storage)root.append(el('aside','記録を残せません。この画面を閉じると消えます。'));
 if(notice)root.append(el('aside',notice));
 const box=el('section');root.append(box);
 error=el('p');error.setAttribute('role','alert');
 if(s.screen==='pause'){
   box.append(el('h1','ひと休み'),button('つづきから',()=>go(s.from),'primary'));
   if(!s.feedback)box.append(button('はじめに戻る',()=>go('home')))
 }else if(s.feedback)feedback(box);
 else ({home,run,story})[s.screen](box);
 box.append(error);root.append(soundSetting());box.querySelector('h1').tabIndex=-1;box.querySelector('h1').focus({preventScroll:true});scrollTo(0,0);since=performance.now()
}
async function init(){
 const files=await Promise.all(['bank.json',...grade3BatchFiles,...upperBatchFiles].map(async path=>{const r=await fetch('../checkup/'+path);if(!r.ok)throw Error(path);return r.json()}));
 api=pilot(withPublishedBank(files[0],files.slice(1,grade3BatchFiles.length+1),files.slice(grade3BatchFiles.length+1)),grade);
 s=initial();
 try{
   const old=JSON.parse(localStorage.getItem(key));
   if(old?.version===1&&old.grade===grade&&(!old.a||old.a.log.every(r=>api.q(r.id)&&(api.q(r.id).edition||0)===r.edition)))s=old
 }catch{storage=false}
 draw()
}
init().catch(()=>{root.textContent='読み込めませんでした。接続を確かめてください。'});
