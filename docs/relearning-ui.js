/* Shared presentation; learningTransport selects Python or browser execution. */
let state, busy=false, screen='home', domain=0, selectedNode=null, choice=null, rationalMode='fraction', draftItem=null, drafts={};
const $=id=>document.getElementById(id);
const names={new:'これから',trying:'やってみた',checked:'別の問題で、2問続けてできた！',review:'そろそろ、おさらい'};
const marks={new:'○',trying:'●',checked:'✓',review:'↻'};
const domains=['数・たしひき','かけわり','小数・分数','形・大きさ','割合・変わり方','表・グラフ','考え方・式'];
const domainIcons=['＋','×','½','△','％','▥','＝'];
const domainColors=['#e8f2ff','#fff1dc','#eeeaff','#e3f5ed','#ffe9ef','#e2f5f6','#f2ecdf'];
const easyTitles={
 'm-partwhole':'全部と、その一部','m-equalgroups':'同じ数ずつ','m-equivalence':'表し方がちがっても同じ',
 'm-relative':'もとの数の何倍？','m-covariation':'いっしょに変わる数','m-model':'お話を式にしよう',
 'm-reference-unit':'もとにする「1」','m-corresponding-pairs':'組になる数をさがそう',
 'me1-indirect-compare':'ひもなどを使ってくらべよう','me1-arbitrary-unit':'いくつ分の長さかな？',
 'me1-length-compare':'どれだけ長い？','me1-area-compare':'広さをますでくらべよう',
 'me1-capacity-compare':'同じ入れ物でくらべよう','me1-quantity-attribute':'何をはかる？',
 'x-all-model':'式が合うお話','x-all-communicate':'「どうして？」を伝えよう'
};
function friendly(text){return String(text)
 .replaceAll('まず、図の量と問いを対応させます。','図を見て、わかっている数をさがそう。')
 .replaceAll('条件を一つずつ照合し、選択肢を根拠と結び付けます。','ひとつずつ、どれが合うか見てみよう。')
 .replaceAll('辺・角・頂点の条件と、対応する場所を確かめます。','辺や角を見て、同じところをさがそう。')
 .replaceAll('左端は含み、右端は含まない階級に記録を振り分けます。','左の数以上、右の数より小さいグループに分けよう。')
 .replaceAll('記録を小さい順に並べ、中央・度数・範囲を問いに合わせて見ます。','小さい順に並べて、真ん中や数の広がりを見よう。')
 .replaceAll('一つの印を一個へ対応させて数えます。','印をひとつずつ数えよう。')
 .replaceAll('最初の選び方ごとに枝を分け、次の選び方を対応させます。','ひとつえらんだら、次にえらべるものをさがそう。')
 .replaceAll('区画を細かくしても色の量は変わりません。区画の個数と新しい分母を対応させます。','細かく分けても、色の量は同じだね。いくつに分かれたかな？')
 .replaceAll('同じ一つ分を繰り返して集めます。分母は同じ単位のまま、個数が増えます。','同じ大きさを集めよう。分母はそのまま、分子が増えるよ。')
 .replaceAll('被除数','わられる数').replaceAll('除数','わる数').replaceAll('被乗数','かけられる数').replaceAll('乗数','かける数').replaceAll('乗法','かけ算').replaceAll('除法','わり算').replaceAll('基準量','もとにする量').replaceAll('根拠','理由')
 .replaceAll('足し算','たし算').replaceAll('引き算','ひき算').replaceAll('異なる','ちがう').replaceAll('等しく分ける','同じ数ずつ分ける').replaceAll('大小','大きさくらべ').replaceAll('個数','数').replaceAll('を求めてください。','はいくつ？').replaceAll('を求めよ。','はいくつ？').replaceAll('入力してください。','入力してください。').replaceAll('比較する','くらべる');}
const label=id=>{const t=state.topics.find(t=>t.id===id);return visualObjectText(easyTitles[t?.owner]||friendly(t?.label||id),id);};
function element(tag,text,cls){const e=document.createElement(tag);renderMathText(e,text);if(cls)e.className=cls;return e;}
function button(text,fn,cls='secondary'){const e=element('button',text,cls);e.type='button';e.onclick=fn;return e;}
function family(t){const o=t.owner;if(o.startsWith('f'))return 2;if(o.startsWith('me')||o.startsWith('g'))return 3;if(o.startsWith('r'))return 4;if(o.startsWith('d'))return 5;if(o.startsWith('x')||o.startsWith('m-'))return 6;if(o.startsWith('i')||o.startsWith('o')&&!/^o[12]-(add|sub|compose|three)/.test(o))return 1;return 0;}
function openDialog(id){if(!$(id).open)$(id).showModal();}
function closeSupport(){stopTextbookPlayback();$('support-dialog').close();}
function navigate(next){if(state?.pending||state?.session?.detour)return;screen=next;$('feedback').hidden=true;render();window.scrollTo(0,0);}
const detour = () => state.session?.detour;
const confirmation = () => detour()?.phase === 'confirm';
const draftStorageKey = 'sansuu-step:guided-draft:' + location.pathname.replace(/index\.html$/, '');
function keepDraft() {
  if (!detour() || !draftItem) return;
  try { sessionStorage.setItem(draftStorageKey,JSON.stringify({item:draftItem,drafts:Object.fromEntries(Object.entries(drafts).map(([key,value])=>[key,value.slice(0,64)])),choice,rationalMode})); } catch {}
}
function loadDraft(id) {
  if (!detour()) return;
  try {
    const saved=JSON.parse(sessionStorage.getItem(draftStorageKey));
    if (saved?.item===id) {
      for (const key of ['n','d','decimal','value'])
        if (typeof saved.drafts?.[key]==='string') drafts[key]=saved.drafts[key].slice(0,64);
      choice=Number.isSafeInteger(saved.choice)?saved.choice:null;
      rationalMode=saved.rationalMode==='decimal'?'decimal':'fraction';
    }
  } catch {}
}
async function act(action,data={},after=null){
 if(busy)return;busy=true;const locked=[...document.querySelectorAll('button')].map(b=>[b,b.disabled]);locked.forEach(([b])=>b.disabled=true);$('error').hidden=true;
 try{const result=await learningTransport.action(action,{...data,revision:state.revision});state=result;if(action==='start'||action==='recommended'){requestedTopic=null;draftItem=null;drafts={};}
  if(action==='support'){
   const s=result.support, item=data.completed?result.feedback.item:result.pending.item;
   $('support-title').textContent=data.completed?'前の問題の答えと考え方':s.answer===null?'ヒント':'答えと考え方';
   const model=data.demo&&firstExample(result.pending);
   if(model){
    $('support-title').textContent='別の数で やってみよう';
    $('support').hidden=true;showFirstExample(model,result.pending.topic);
    renderAttempt(result.pending,result.session);
   }else if(s.motion){
    $('support').hidden=true;window.meaningMotion.render(s.motion,$('textbook-lesson'));
   }else{
    renderMathText($('support'),friendly(visualObjectText(s.guidance,data.completed?result.feedback.topic:result.pending.topic))+(s.answer!==null?'\n答え：'+answerLabel(s.answer,item):'')+(!s.storyboard&&s.worked_steps?.length?'\n\n'+s.worked_steps.map(friendly).join('\n'):''));
    $('support').hidden=false;const lesson=s.storyboard?structuredClone(s.storyboard):null;
    if(lesson)lesson.frames.forEach(f=>f.caption=friendly(f.caption));renderTextbookLesson(lesson,$('textbook-lesson'));
   }
   $('support-dialog').dataset.reviewState=data.kind==='answer'?'explanation':data.demo?'example':'hint';
   openDialog('support-dialog');
  }
  else{closeSupport();$('node-dialog').close();render(action.startsWith('detour-')||action==='pause');window.scrollTo(0,0);after?.();}
 }catch(e){const messages={v2_event_budget_exceeded:'回答記録が10,000件に達しました。記録は残っています。メニューの「学習記録の書き出し・復元」から保存できます。',browser_pack_unavailable:'教材を読み込めませんでした。通信を確認して、もう一度試してください。学習記録は変えていません。',browser_pack_invalid:'教材データを確認できませんでした。ページを開き直してください。学習記録は変えていません。',relearning_revision_stale:'別のタブで記録が変わりました。読み直したので、今の問題を確認してください。',relearning_detour_invalid:'続きの画面が変わりました。いま表示されている練習を確認してください。',relearning_attempt_pending:'今の取り組みを終えてから、えらぼう。',relearning_no_recommendation:'この学年のおさらいは、また今度。ほかの学年もえらべるよ。',browser_storage_full:'保存場所がいっぱいです。回答はまだ保存されていません。空きを作ってもう一度試してください。',browser_record_corrupt:'保存記録を読み取れません。記録は残っています。「このアプリについて」から書き出せます。',browser_version_stale:'以前の版の記録が残っています。自動では消しません。「このアプリについて」から書き出せます。'};$('error').textContent=messages[e.message]||'うまく保存できなかったよ。もう一度ためしてね。';$('error').hidden=false;if(e.message==='relearning_revision_stale'){draftItem=null;drafts={};state=await learningTransport.state();render();}}
 finally{busy=false;locked.forEach(([b,disabled])=>{if(b.isConnected)b.disabled=disabled;});if(state){for(const id of ['go-home','go-map','go-review'])$(id).disabled=!!detour()||!!state.pending||!!state.feedback?.item&&state.session?.stop!=='paused';if(!state.pending)updateRecommendation();}}
}
function start(topic,mode='diagnostic'){screen='home';act('start',{topic,mode});}
function formatAnswer(a){return typeof a==='object'?a.n+'/'+a.d:String(a);}
function answerLabel(a,item){if(a===null)return '今回は回答なし';const match=[...item.prompt.split('\n図データ：')[0].matchAll(/(?:^|\n)(\d+)[：:]\s*([^\n]+)/g)].find(m=>Number(m[1])===a);return match?friendly(match[2]):formatAnswer(a);}
const practiceRoutes = {'s1-tens':'early-tens/1','as-add-transfer':'carry/1'};
function externalPractice(topic) {
  const route = practiceRoutes[topic];
  return typeof SansuDbLinks!=='undefined' && SansuDbLinks.steps.some(([id,,...topics])=>id===route&&topics.includes(topic))
    ? SansuDbLinks.appUrl(route,topic) : null;
}
function renderDetour(d) {
  const host=$('detour-panel');host.replaceChildren();host.hidden=!d;
  if(!d)return;
  const title=d.paused?'途中から続ける':d.phase==='check'?'関係する内容を 1問だけ':confirmation()?'元の内容を 別の問題で確かめる':
    d.phase==='choose'?'次にすることを選ぶ':d.phase==='external'?'前の内容に戻れます':'元の内容へ戻る';
  const heading=element('h2',title);heading.id='detour-title';heading.tabIndex=-1;
  host.append(heading,element('p','元の内容：'+label(d.origin),'detour-origin'));
  const actions=element('div','','detour-actions');
  const add=(text,action,data={},href=null,strong=false)=>{
    const b=button(text,()=>{keepDraft();act(action,data,href?()=>location.assign(href):null);},strong?'detour-primary':'secondary');
    b.dataset.detourAction=action;if(data.topic)b.dataset.topic=data.topic;
    actions.append(b);
  };
  if(d.paused){
    host.append(element('p','ここまでの回答を保存しました。'));
    add('つづきから','detour-resume',{},null,true);
    add('この取り組みを終える','detour-finish');
  }else if(d.phase==='check'){
    add('もとの「'+label(d.origin)+'」へ戻る','detour-return');
  }else if(confirmation()&&state.return_question){
    const previous=element('details','','detour-previous');
    const question=element('p','');
    const picture=element('div','');
    const text=renderVisualTask(state.return_question,picture,d.origin);
    renderMathText(question,friendly(text));
    previous.append(element('summary','前の問題を見直す'),question,picture);
    host.append(previous);
  }else if(!confirmation()){
    if(d.phase==='choose'||d.phase==='external'){
      host.append(element('p',d.phase==='choose'?'関係する内容を1問だけ確かめるか、元の内容を別の問題で続けるか、選べます。':
        '練習のあと、元の内容を別の問題で確かめられます。'));
      for(const topic of d.phase==='external'?[d.selected]:d.options){
        const title=label(topic), href=externalPractice(topic);
        add('「'+title+'」を1問確かめる','detour-check',{topic},null,d.phase==='choose'&&actions.children.length===0);
        if(href)add('「'+title+'」を「さんすう ひとつずつ」で練習','detour-external',{topic},href);
      }
      if(d.phase==='choose'&&d.origin==='c-add'){
        // concept-map support: f4-frac-mixed → f5-frac-addsub-diffden.
        host.append(element('p','考え方がつながる内容：帯分数を仮分数に直すと、分母をそろえて計算できます。','detour-related'));
      }
    }
    add('もとの「'+label(d.origin)+'」へ戻る','detour-return',{},null,d.phase!=='choose');
    add('あとで続ける','pause');
  }
  if(actions.children.length)host.append(actions);
}
const reviewLocation = new URLSearchParams(location.search);
let requestedTopic = reviewLocation.get('topic');
if (reviewLocation.get('view')==='map') screen='map';
const requestedContent = () => state.topics.find(t=>t.id===requestedTopic);
function selectRequestedTopic() {
  const topic=requestedContent();
  if(!topic||state.pending||detour())return;
  document.querySelector('#home details').open=true;
  $('topic').value=topic.id;
  $('start-selected').focus();
}
function renderTopicHandoff(host,currentTopic) {
  const topic=requestedContent();
  if(!topic||!currentTopic||topic.id===currentTopic||detour())return;
  const title=element('p','リンク先は「'+label(topic.id)+'」。今は「'+label(currentTopic)+'」の 取り組みです。');
  title.id='linked-topic-title';
  title.tabIndex=-1;
  const notice=element('aside','','note');
  notice.id='linked-topic-notice';
  notice.setAttribute('aria-labelledby',title.id);
  notice.append(title,button('今の取り組みを終えて「'+label(topic.id)+'」を選ぶ',()=>{
    screen='home';
    act('pause',{},()=>requestAnimationFrame(selectRequestedTopic));
  }));
  host.prepend(notice);
}
window.eduTeacherContext = () => {
 const feedback = !$('result-screen').hidden ? state?.feedback : null;
 const current = feedback || state?.pending;
 const unit = current?.topic || (screen==='map' ? selectedNode : requestedContentSafe());
 const concept = state?.topics.find(topic=>topic.id===unit)?.owner;
 const problem = current?.item?.item_id?.match(/:([a-f0-9]{64})$/)?.[1];
 const view = $('support-dialog').open ? $('support-dialog').dataset.reviewState :
   feedback ? (feedback.status==='correct' ? 'correct' : 'incorrect') :
   current ? (state?.pending?.hint_used ? 'hint' : 'question') : screen==='map' ? 'map' : 'entry';
 const step = current ? String(Math.max(1,(state?.session?.count || 0)+(feedback ? 0 : 1))) : undefined;
 return {surface:screen==='map'&&!current?'step-map':'step',unit,concept,problem,state:view,step};
};
function requestedContentSafe(){return state?.topics.find(t=>t.id===requestedTopic)?.id}

function render(focusDetour=false){
 $('linked-topic-notice')?.remove();
 const p=state.pending,s=state.session,d=detour();
 renderDetour(d);
 if(d?.paused||d?.phase==='external'||(d&&!p&&!state.feedback)){
  for(const id of ['home','map-screen','review-screen','attempt','feedback','result-screen'])$(id).hidden=true;
  document.body.classList.remove('learning');
  for(const id of ['go-home','go-map','go-review'])$(id).disabled=true;
  if(focusDetour)$('detour-title').focus();
  return;
 }
 const completed=state.session?.stop!=='paused'&&state.feedback?.item;
 if(completed){
  renderResult();
  renderTopicHandoff($('result-screen'),state.feedback.topic);
  if(d&&!p&&focusDetour)$('detour-title').focus();
  return;
 }
 $('result-screen').hidden=true;
 document.body.classList.toggle('learning',!!p);
 for(const [id,key]of [['home','home'],['map-screen','map'],['review-screen','review']])$(id).hidden=!!p||screen!==key;
 $('attempt').hidden=!p;
 for(const [id,key]of [['go-home','home'],['go-map','map'],['go-review','review']]){$(id).classList.toggle('active',!p&&screen===key);$(id).disabled=!!p;}
 $('due-count').textContent=state.due.length||'';
 $('feedback').hidden=true;
 if(p){
  renderAttempt(p,s);
  renderTopicHandoff($('attempt'),p.topic);
  if(d&&focusDetour)$('detour-title').focus();
  return;
 }
 stopTextbookPlayback();
 if(screen==='map'){renderMap();return;}
 if(screen==='review'){renderReviews();return;}
 if(s?.stop){document.querySelector('#home details').open=false;if(s.stop==='paused')$('feedback').hidden=true;}
 const picks={'as-add-transfer':'くり上がりを確かめる','s2-kuku':'九九を確かめる','b-basic':'わり算をやり直す','c-add':'分数をやり直す','s5-part':'割合を確かめる'};const available=Object.entries(picks).filter(([t])=>state.topics.some(row=>row.id===t));if(!available.length)available.push(...state.topics.slice(0,5).map(t=>[t.id,friendly(t.label)]));$('entries').replaceChildren(...available.map(([t,text])=>topicButton(t,text,()=>start(t))));renderTopics();updateRecommendation();renderTrialCatalog();
 $('summary').hidden=!s?.stop;if(s?.stop)renderSummary();
}
function topicButton(id,text,fn){const t=state.topics.find(t=>t.id===id),f=family(t),b=button(domainIcons[f]+' '+text,fn,'topic-pick');b.style.setProperty('--topic-color',domainColors[f]);return b;}
function renderResult(){
 const f=state.feedback;document.body.classList.remove('learning');
 for(const id of ['home','map-screen','review-screen','attempt','feedback'])$(id).hidden=true;
 $('result-screen').hidden=false;
 for(const id of ['go-home','go-map','go-review'])$(id).disabled=true;
 const messages={correct:'正解です！',incorrect:'ここを、一緒に確かめましょう',form_unmet:'大きさは合っています。答えの形を確かめましょう',no_response:'考え方から確かめられます',invalid_response:'答えの入れ方を確かめましょう'};
 $('result-title').textContent=messages[f.status]||'回答を記録しました';
 $('result-mark').textContent=f.status==='correct'?'✓':'💡';
 $('result-screen').classList.toggle('correct',f.status==='correct');
 renderMathText($('result-question'),friendly(visualObjectText(f.item.prompt.split('\n図データ：')[0],f.topic)));
 renderVisualTask(f.item,$('result-visual'),f.topic);
 renderMathText($('result-response'),'自分の回答：'+answerLabel(f.response,f.item));
 $('result-evidence').textContent=f.supported?'ヒント・答えを使って取り組みました。':f.recall?'前の問題を思い出す練習を記録しました。':'今回の回答を保存しました。';
 $('next-question').hidden=!!detour()&&!state.pending;
 $('next-question').textContent=state.pending?'次の問題へ →':'今回の振り返りへ →';
 $('finish-result').hidden=!state.pending;
 ($('next-question').hidden ? $('detour-title') : $('next-question')).focus();
}
function renderSummary(){
 const box=$('summary'),rows=state.session_summary||[];box.parentElement.prepend(box);box.replaceChildren(element('h2',state.session.stop==='paused'?'取り組みを保存しました':'今日のステップ、おつかれさまでした！'));
 const list=element('div','','summary-records');for(const row of rows){const card=element('div','','summary-record');card.append(element('strong',label(row.topic)),element('p',`${row.attempts}問に取り組みました`));if(row.independent_correct)card.append(element('p',`自力で正答：${row.independent_correct}問`));if(row.confirmed)card.append(element('p','✓ 別の問題で自力2連続正答','checked'));if(row.supported)card.append(element('p',`ヒント・答えを使った取り組み：${row.supported}問`));const review=state.reviews[row.topic];if(review)card.append(element('p','次のおさらい：'+new Date(review.due_at).toLocaleDateString('ja-JP',{month:'short',day:'numeric'})));list.append(card);}box.append(list);
 if(!rows.length)box.append(element('p','問題を選んだところまで保存しました。'));
 box.append(button('次の一歩を見る →',()=>navigate('map')));
}
function updateRecommendation(){const g=$('auto-grade').value;const t=state.next_topics.find(id=>!g||String(state.topics.find(t=>t.id===id).grade)===g);renderMathText($('recommended-label'),t?'まずは「'+label(t)+'」': '今はおさらい待ち。マップからもえらべるよ。');$('start-recommended').disabled=!t;}
function renderTopics(){const old=$('topic').value,g=$('grade').value;const groups=new Map();for(const t of state.topics.filter(t=>!g||String(t.grade)===g)){const key=t.grade?'小'+t.grade+'のめやす':'考え方';if(!groups.has(key)){const group=document.createElement('optgroup');group.label=key;groups.set(key,group);}const option=element('option',label(t.id));option.value=t.id;groups.get(key).append(option);}$('topic').replaceChildren(...groups.values());if([...$('topic').options].some(o=>o.value===old))$('topic').value=old;}
// Short examples use separate objects and numbers from the practice prompt.
const firstExamples={
 's6-circle':{cue:'円を等しい扇形に分けて交互に並べ、横と縦が円のどの長さか見よう。',step:'circle-area/2',frames:[["半径21cmの円を、ピザのように等分する","中心からふちまでの長さが、どの扇形も21cmです。"],["扇形を上・下交互に並べる","細かく分けるほど長方形に近づきます。縦は半径、横は円周の半分に近づきます。"],["21×21×3.14＝1384.74cm²","円周の半分は半径×円周率。これに高さの半径をかけます。"]]},
 's6-prism':{cue:'同じ底面がいくつ重なるかを、底面どうしの間の高さで考えよう。',step:'prism-volume/1',frames:[["底面積45cm²、高さ20cmの柱体","底から高さ１cm分を、同じ厚さの一層として見ます。"],["厚さ１cm分は45cm³。それが20層","底面の形が三角形でも円でも、同じ底面が続く柱体では層の形は変わりません。"],["45×20＝900cm³","底面積×底面に垂直な高さで求めました。"]]},
 'tb-d6-cases':{cue:'一つ目を固定し、二つ目の候補をすべて並べてから次の一つ目に移ろう。',step:'counting-cases/3',frames:[["表紙が７色、留め具が８色。それぞれ１色選ぶ","先に表紙の１色を選び、留め具８色を横一列に並べます。"],["８通りの列を表紙７色分つくる","一列の中に同じ組がなく、列が変わると表紙が変わります。"],["７×８＝56通り","どの表紙にもどの留め具でも付けられる条件です。"]]},
 'tb-d6-cases-systematic':{cue:'先頭で場合分けし、同じ物を二回使わない条件を枝ごとに確かめよう。',step:'counting-cases/2',frames:[["８枚の番号札から２枚。置く順も区別する","最初を１に固定すると、次の札は２〜８の７枚です。"],["先頭の札を一つずつ取り替える","どの先頭でも、その札を除いた７枚が次の候補です。"],["８×７＝56通り","「１→２」と「２→１」はこの問いでは別の並びです。"]]},
 'tb-d6-center':{cue:'足してならした値が何を代表するか考え、一つだけ大きな値がある場合を比べよう。',step:'data-investigation/4',frames:[["配送にかかった時間が12分、12分、36分","三つの合計は60分です。"],["合計60分を同じ大きさの三つに配る","ならした値は20分。実際の三回に20分の記録はありません。"],["平均20分 ／ いつもの短い２回は12分","平均は全部の値を使うので、大きな値があるとそちらに引かれます。"]]},
 'tb-d6-critical':{cue:'「誰を、いつ、どの条件で調べたか」を結論にも付けよう。',step:'data-investigation/7',frames:[["朝７時に駅前で自転車と徒歩の人数を数えた","場所は駅前、時刻は朝７時からの30分間です。"],["その場では自転車36人、徒歩18人","前に通った人、別の道の人の数は集めていません。"],["言えるのは「その30分の駅前では自転車が多かった」","町全体や他の時刻に広げるには、その範囲の記録が要ります。"]]},
 'tb-d6-distribution':{cue:'一番左と一番右の点を見つけ、個数と広がりを区別しよう。',step:'data-investigation/3',frames:[["記録の値：４、７、７、15","４と15が両端です。７は二回出ています。"],["数直線の４から15までを一本の線で結ぶ","途中に記録がない場所もあるので、点の数とは別に距離を見ます。"],["範囲は15−4＝11","「記録が４個」と「値の差が11」は、別の見方です。"]]},
 'tb-d6-dotplot':{cue:'指定された値の真上だけを見て、積んである点を一つずつ数えよう。',step:'data-investigation/3',frames:[["値３に点２個、値７に点８個、値８に点１個","値が同じ記録は、同じ目盛りの真上に重ねます。"],["７の真上の点だけを下から数える","３と８の列は、同じ図にあっても今は数えません。"],["値７の度数は８","点一つが一回の記録です。"]]},
 'tb-d6-histogram':{cue:'階級の左の端は入れ、右の端は次の階級へ送ろう。',step:'data-investigation/1',frames:[["30以上40未満に入る値を探す：29、30、34、39、40","30は「以上」なので入ります。"],["30、34、39を同じ箱に入れる","29は左、40は「未満」に含まれず右の箱です。"],["この階級の度数は３","境目の一つの値を、二つの階級で数えないようにします。"]]},
 'tb-d6-median':{cue:'小さい順に並べ、両端から同じ個数ずつ外して中央を見つけよう。',step:'data-investigation/5',frames:[["記録：20、14、28、22","小さい順に並べ直します。"],["14 ｜ 20 ｜ 22 ｜ 28","両端の14と28を外すと、中央に20と22が二つ残ります。"],["中央値は(20＋22)÷２＝21","個数が偶数のときは中央二つの平均です。"]]},
 'tb-d6-mode':{cue:'同じ値を同じ場所に積み、一番高くなった列の値を読もう。',step:'data-investigation/6',frames:[["記録：14、13、11、14、13、14","値ごとに一つずつ印を付けます。"],["11：● ／ 13：●● ／ 14：●●●","一番多く積んだ列に注目します。"],["最頻値は14","答えは点の数３ではなく、一番多く出た値です。"]]},
 'tb-d6-stat-choice':{cue:'知りたいのが「ならした量」「真ん中」「一番多く出た値」のどれかを先に言葉にしよう。',step:'data-investigation/6',frames:[["来館までの時間：12分、14分、15分、18分、70分","半数ぐらいの人が何分以内で来たかを知りたい場面です。"],["順に並べて真ん中は15分","大きい70分が一つあっても、中央の位置は変わりません。"],["この問いには中央値が合う","一人あたりの時間をならしたいなら平均、同じ値で一番多いものなら最頻値です。"]]},
 'tb-g6-scale-correspondence':{cue:'同じ二つの頂点を結ぶ辺を探し、拡大後の長さをもとの長さで割ろう。',step:'scale-drawings/3',frames:[["元の図の辺PQが12cm、拡大した図の辺P′Q′が18cm","PとP′、QとQ′が対応する頂点です。"],["18÷12","別の辺と混ぜず、同じ辺の拡大後と拡大前を一組として使います。"],["拡大率は1.5倍","他の対応辺も同じ倍率になり、角の開きは変わりません。"]]},
 'tb-g6-scale-shape':{cue:'もとの図と拡大図で同じ位置にある辺を見つけ、その長さに倍率をかけよう。',step:'scale-drawings/5',frames:[["元の図：たて20cm、横12cm。３倍に拡大","まず、たての辺を両方の図で指します。"],["たて20×３、横12×３","角の開きではなく、対応する辺の長さを３倍にします。"],["対応する辺はたて60cm・横36cm","面積はたて・横の両方が変わるので、長さの３倍とは分けて考えます。"]]},
 'tb-g6-symmetry':{cue:'折り返して重なるかと、中心で半回転して重なるかを別々に試そう。',step:'shape-symmetry/7',frames:[["横長の、斜めに傾いた平行四辺形","二本の対角線の交点を中心にします。"],["半回転すると向かいの頂点が重なる","斜めで縦横の長さも違うこの図形は、折り返して重なる線がないことも試せます。"],["この図は点対称。線対称は折り返しで確かめる","図形によって両方に当てはまる場合もあります。"]]},
 'tb-g6-symmetry-properties':{cue:'軸へまっすぐ下ろした線を反対側へ延ばし、同じ距離の点を取ろう。',step:'shape-symmetry/3',frames:[["対称軸から点Pまでの垂直な距離が14cm","先に軸と直角になる補助線を引きます。"],["補助線上で、軸から反対側へ14cmを取る","軸は二つの対応点のちょうど中間を通ります。"],["点P′の距離も14cm","斜めに測った長さではなく、軸に垂直な距離です。"]]},
 'tb-me6-approx-area':{cue:'全部入るますと、境界をまたぐますを分けて数え、境界は二つで１ますと見積もろう。',step:'approximate-measures/7',frames:[["1cm²のます目。形の中に完全に入るのが14ます、境界は４ます","完全なますと、線が横切るますを別のしるしにします。"],["境界４ますを半ますずつとして、２ます分","境界に入る面積は、本当はますごとに違います。"],["14＋4÷2＝約16cm²","ますの半分という見方を決めて出した、おおよその面積です。"]]},
 's6-frac-div':{cue:'わる数を１にする倍率を見つけ、わられる数にも同じ倍率をかけよう。',step:'fraction-divide/4',frames:[["7/13÷3/4","わる数3/4が、１の何分かを見ます。"],["両方を4/3倍 → わる数は１","わられる数も同じ4/3倍にしたので商は変わりません。"],["7/13×4/3＝28/39","28/39に元の3/4をかけると7/13に戻ります。"]]},
 's6-frac-mul':{cue:'同じ面を二つの方向に等分し、色が重なる部分を数えよう。',step:'fraction-multiply/4',frames:[["7/13×3/4","横方向を13等分して７列に印をつけます。"],["縦方向を４等分して３行を選ぶ","面は全部で52ます。両方の印があるのは７×３ますです。"],["7×3 / (13×4)＝21/52","全体は52等分、重なったのは21ますです。"]]},
 's6-inverse':{cue:'表で対応する２つの数をかけ、同じ合計が保たれるか確かめよう。',step:'proportional-change/5',frames:[["216枚を同じ枚数ずつ袋に入れる","袋が３つなら、１袋は72枚です。"],["袋の数を４つにする","袋の数×一袋の枚数は216のままです。"],["216÷4＝54枚","袋が増えると一袋は減ります。０袋では分けられません。"]]},
 's6-letter':{cue:'式の文字の場所に札を置き、かけ算から順に計算しよう。',step:'letter-expressions/2',frames:[["16×x＋４、x＝20","変わる文字xの場所だけを探します。"],["16×【20】＋４","元からある16と４はそのまま。先に16×20を計算します。"],["320＋4＝324","xに別の値を入れれば、同じ式で別の答えが出ます。"]]},
 's6-proportion':{cue:'道のりを時間で割り、１時間あたりの道のりを先に出そう。',step:'proportional-change/3',frames:[["同じ速さで２時間に90km進む","時間と道のりを同じ列に置きます。"],["90÷2＝45 ／ 道のり＝45×時間","時間が３倍なら、道のりも３倍です。"],["６時間では45×6＝270km","最初の２時間から増えた時間も含め、全部の道のりを求めました。"]]},
 's6-ratio':{cue:'二つの項に同じ倍率の矢印を書くと、等しい比を作れるよ。',step:'ratio/4',frames:[["水：原液＝3：11。水を24にする","前項の３が24になる倍率を探します。"],["３は８倍して24。後項の11も８倍","水だけを増やすと同じ比にはなりません。"],["3：11＝24：88","前項も後項もそれぞれ８倍です。"]]},
 's6-scale':{cue:'図と実際の単位をそろえ、縮尺の後ろの数だけ図の長さを伸ばそう。',step:'scale-drawings/7',frames:[["縮尺1：25000の地図で線が８cm","地図の１cmは、実際の25000cmです。"],["８×25000＝200000cm","掛け算が終わってから、実際の長さをmにします。"],["200000cm＝2000m","100cmが１mなので100で割りました。"]]},
 'tb-f6-frac-dec-mix':{cue:'小数を分数に直してから、同じ大きさの小片にそろえよう。',step:'fraction-multiply/6',frames:[["15/13＋0.25","0.25は百分の25、約分すると1/4です。"],["15/13＝60/52 ／ 1/4＝13/52","どちらも1/52の小片で数えられます。"],["60/52＋13/52＝73/52","分数と小数を同じ表し方にしたから足せました。"]]},
 'tb-f6-frac-div-int':{cue:'色の付いた区画だけでなく、全体のすべての区画を同じ数に切り分けよう。',step:'fraction-divide/2',frames:[["1/11をさらに４人で同じ量ずつ分ける","１を11等分した一片を、さらに４等分します。"],["全体から見ると11×４の44片。受け取るのは一片","色の付いていない元の区画も同じ幅にそろえます。"],["1/11÷4＝1/44","１全体の44等分のうち一つが、一人分です。"]]},
 'tb-f6-frac-div-meaning':{cue:'何人で分けるかではなく、同じ一杯分が全体に何回入るかを数えよう。',step:'fraction-divide/1',frames:[["14Lを１杯1/4Lの容器へ入れる","１Lを四つに切ると、一杯分が四つできます。"],["１Lにつき４杯。その１Lが14個","一杯が小さいので、Lの数字より杯の数が大きくなります。"],["14÷1/4＝56杯","56杯に1/4Lをかけると14Lに戻ります。"]]},
 'tb-f6-frac-mul-int':{cue:'同じ大きさの一片が何個分かを各組で数え、組の数をかけよう。',step:'fraction-multiply/3',frames:[["2/13を５組集める","各組には1/13の小片が２つ入っています。"],["２片が５組で10片","集めても一片1/13の大きさは変わりません。"],["2/13×5＝10/13","分子の２に組の数５をかけ、分母の13はそのままです。"]]},
 'tb-f6-frac-mul-meaning':{cue:'基準の１mを分母と同じ数に分け、分子の数だけ区間を取ろう。',step:'fraction-multiples/2',frames:[["同じ太さのひも１mが27g。2/9mの区間を取る","１mを９等分し、一つ分の重さを出します。"],["一片1/9mは３g。二片を選ぶ","９分の２という長さが、３gの区間二つに対応します。"],["27×2/9＝6g","１mより短い区間だけの重さです。"]]},
 'tb-o6-frac-properties':{cue:'同じ高さの二つの長方形をつなぎ、横の長さだけを合わせよう。',step:'fraction-distributive/1',frames:[["高さ3/13mの帯。横が４mと６mの二枚","二枚とも高さは同じです。"],["3/13×4＋3/13×6＝3/13×(4＋6)","横を続けて並べると幅10mの長方形になります。"],["3/13×10＝30/13m²","二枚を別に計算し足しても同じ面積です。"]]},
 'tb-r6-prop-apply':{cue:'枚数を何倍にしたかを出して、同じ種類の紙の重さにも同じ倍率を使おう。',step:'proportional-change/3',frames:[["同じ紙12枚で36g。40枚の重さを知りたい","まず１枚分にそろえます。"],["36÷12＝３g。１枚分を40個集める","一枚の厚さと材質が同じという条件で考えます。"],["３×40＝120g","別の紙が混ざると一枚分は一定とは限りません。"]]},
 'tb-r6-ratio':{cue:'合わせた割合を求めるときは、比の両方を足した区画数を全体にしよう。',step:'ratio/7',frames:[["赤：青＝５：13","同じ大きさの区画を、赤５つ・青13つ並べます。"],["全体は５＋13＝18区画","青だけを分母にすると「赤は青の何倍か」になります。"],["赤は全体の5/18","分母は全部の18、分子は赤の５です。"]]},
 'tb-r6-ratio-meaning':{cue:'比の数字は一つ分がいくつあるか。実際の個数は一つ分をかけよう。',step:'ratio/1',frames:[["赤：青＝３：７で、一区画が４こ","赤を３区画、青を７区画描きます。"],["青には同じ４この区画が７つ","７は青の実際の個数ではなく、区画の数です。"],["７×４＝28こ","赤は３×４＝12こ。同じ４こを一つ分にしました。"]]},
 'tb-r6-scale':{cue:'図を１にするには何で割るかを決め、実際の長さも同じ数で割ろう。',step:'scale-drawings/7',frames:[["模型で５cm、実物で40cm","同じ場所の長さを同じ単位cmで並べます。"],["図の５cmを５で割って１にする","実物の40cmも同じ５で割ると８cmです。"],["縮尺は１：８","図：実物の順です。拡大率を聞かれた場合は向きを確かめます。"]]},
 'tb-x6-letter-meaning':{cue:'何が変わるかを決めて文字を付け、１つ分と最初からある量を式で分けよう。',step:'letter-expressions/3',frames:[["封筒に最初５枚の札。12枚ずつの束をx個入れる","束の数だけが変わるので、そこをxにします。"],["札の枚数＝12×x＋５","12×xは束から増えた分、５は最初の分です。"],["x＝６なら12×６＋５＝77枚","数字を入れるのは束の数xの場所です。"]]},
 's5-divisor':{cue:'同じ個数ずつの組を作り、最後に余りが出るかを見よう。',step:'number-groups/3',frames:[["46枚のカードを６枚ずつにする","まず同じ６枚の組を並べます。"],["【６】が７組で42枚、残り４枚","もう一組に必要な６枚は残っていません。"],["46÷6＝7あまり4。６は46の約数ではない","余りが０になる数が約数です。"]]},
 's5-gcd':{cue:'二つの数をどちらも余りなく分けて、一組が一番多くなる数を探そう。',step:'number-groups/6',frames:[["84枚と126枚を、どちらも同じ枚数の組にする","いきなり足さず、それぞれの枚数を別に見ます。"],["84は42の２組。126は42の３組","両方を42枚ずつにできます。126−84＝42なので、両方を割り切る数はこの差も割り切ります。"],["最大公約数は42","42より大きい枚数では、差の42を余りなく分けられません。"]]},
 's5-lcm':{cue:'二つの間隔で印を打ち、最初の日を除いて初めてそろう日を探そう。',step:'number-groups/7',frames:[["16日ごとと17日ごとに同じ場所を点検","同じ日に出発します。"],["16日ごとの日を17で割った余りを見る","16、32、48…は17の倍数から１、２、３…ずつ手前。17回目で初めて17の倍数に重なります。"],["16×17＝272日後","出発の日を０日として、最初の正の共通の倍数です。"]]},
 's5-multiple':{cue:'０を入れず、一つ分を一組ずつ足して、指定された順番の札を置こう。',step:'number-groups/2',frames:[["23の正の倍数を小さい順に並べる","１番目は23。正の倍数では０から数え始めません。"],["23 → 46 → 69 → 92 → 115","一つ進むごとに23が一組増えます。"],["５番目は23×5＝115","一つ分23が五つあります。"]]},
 's5-parity':{cue:'２こずつ組にして、どの組にも入らない１こがあるかを見よう。',step:'number-groups/1',frames:[["赤い札102枚、青い札103枚","それぞれ別々に、２枚ずつ同じ組を作ります。"],["赤は51組。青は51組と残り１枚","同じ２枚の組だけで全部を分け切れるかを見ます。"],["102は偶数、103は奇数","２で割った余りが０なら偶数、１なら奇数です。"]]},
 's5-tri-angle':{cue:'三つの頂点の角を一か所に集めると、一直線の180°になるよ。',step:'shape-angles/1',frames:[["角が12°と18°の細い三角形","分かっている二つと、まだ分からない一つを指します。"],["12°と18°を合わせると30°","一直線の180°から、この開きだけを取りのぞきます。"],["180−30＝150°","辺の長さをたすのではなく、角の開きをたします。"]]},
 's5-triangle':{cue:'底辺に垂直な高さを見つけ、同じ三角形を二枚合わせよう。',step:'polygon-area/5',frames:[["底辺30cm、垂直な高さ14cmの三角形","斜めの辺ではなく、底辺に直角の高さを使います。"],["同じ三角形を逆向きにして合わせる","底辺30cm、高さ14cmの平行四辺形ができます。"],["30×14÷2＝210cm²","求める三角形は、合わせた図形の半分です。"]]},
 's5-volume':{cue:'まず底面を1cm³の立方体で一段うめ、同じ段を高さ分重ねよう。',step:'box-volume/4',frames:[["横11cm、奥行き９cm、高さ８cmの箱","1cmの同じ立方体を、横一列に11こ並べます。"],["一列11こが９列 → 一段99こ","この段を上に８段重ねます。"],["11×9×8＝792cm³","1cm³の立方体が全部で792こです。"]]},
 'tb-d5-stat-plan':{cue:'比べたいもの以外の条件も、同じようにそろえられるかを見よう。',frames:[["二つの花だんで虫の数をくらべたい","調べる場所を二つ決めます。"],["それぞれ同じ広さを、同じ時刻に10分間見る","片方だけ長く見ると、よく見つかる条件が違ってしまいます。"],["日時・広さ・時間・数え方を同じにして記録","同じ条件で集めた数を比べます。"]]},
 'tb-d5-stat-problem':{cue:'何を、どこで、いつ、どう数えるかが書ける問いに言い換えよう。',frames:[["「学校の木は元気かな？」","このままでは何を記録するか決まりません。"],["「校庭の木で、６月に新しい葉が見えた木は何本？」","場所、時期、何を１本と数えるかを決めました。"],["木ごとに新しい葉の有無を記録できる","その記録から本数を答えられます。"]]},
 'tb-g5-angle-sum-quad':{cue:'向かいの頂点を結び、できた三角形二枚分から角の和を考えよう。',step:'shape-angles/4',frames:[["角が40°、60°、100°の四角形","まだ分からない角を一つ残します。"],["対角線１本で三角形が二つ","三角形一つの角の和180°が二つ分。分かった角の和は200°です。"],["360−200＝160°","二つの三角形に分けたことで、四角形全体の角の和が使えます。"]]},
 'tb-g5-circumference-diameter':{cue:'円周は直径の約3.14倍。円周の長さから直径一本分へ戻そう。',step:'circle-perimeter/3',frames:[["円周43.96cmの円","円周を伸ばした帯を、直径の長さと比べます。"],["直径の約３本分と、0.14本分が円周","直径が何cmかを□にすると、□×3.14＝43.96です。"],["43.96÷3.14＝14cm","中心を通って円の両端を結ぶ長さが14cmです。"]]},
 'tb-g5-congruence':{cue:'頂点を重ねる順に並べ、辺の両はしが対応する組を見つけよう。',step:'congruence/4',frames:[["三角形PQRとXYZ。P↔Y、Q↔Z、R↔X","PからRに向かう辺に印を付けます。"],["Pの相手はY、Rの相手はX","三角形を回して重ねると、PRとYXが同じ線に重なります。"],["PRが13cmならYXも13cm","頂点の文字の順でなく、重なった両はしを確かめます。"]]},
 'tb-g5-pi':{cue:'円を１周した線をほどき、中心を通る直径何本分かを見よう。',step:'circle-perimeter/4',frames:[["直径16cmの円","中心を通るはしからはしまでの長さが16cmです。"],["ほどいた円周は、直径の約3.14本分","16cmの帯が３本と、さらに0.14本分あります。"],["16×3.14＝50.24cm","ここでは円周率を3.14として計算しています。"]]},
 'tb-g5-polygons':{cue:'出発点に印を付け、一周する間に角と辺を一つずつ数えよう。',step:'circle-perimeter/1',frames:[["九角形の一つの頂点に印をつける","辺は頂点から次の頂点への直線です。"],["１本進むごとに、次の頂点を一つ通る","出発点に戻ったときは、出発点をもう一つとして数えません。"],["辺９本、頂点９こ","多角形では、囲む辺と頂点の数が同じです。"]]},
 'tb-g5-prism-cylinder':{cue:'箱を回すつもりで見て、両はしに同じ形の平らな面があるか探そう。',step:'prisms-cylinders/1',frames:[["両はしが同じ五角形の柱体","二つの五角形が平行に向かい合い、間を平らな面がつなぎます。"],["両はしが円の柱体も並べてみる","周りをつなぐところが曲がった面になります。"],["五角形の底面なら五角柱、円なら円柱","立体をねかせても、両はしの形で決まる名前は同じです。"]]},
 'tb-g5-prism-net':{cue:'底面の一辺ずつに、周りをおおう側面を一枚ずつ対応させよう。',step:'prisms-cylinders/4',frames:[["底面が七角形の角柱","底面のふちを、一辺ずつ一周します。"],["側面を開くと、一辺に一面ずつつながる","底面の七辺に対応して、側面は七つ並びます。"],["側面７枚、底面２枚","側面だけを聞かれたら、底面２枚は足しません。"]]},
 'tb-g5-regular-polygon':{cue:'円の中心に角を集めて、１回転を頂点の数で等しく分けよう。',step:'circle-perimeter/2',frames:[["円周に10こ、同じ間隔で点を置く","となり合う点を順につなぐと、正十角形ができます。"],["中心と10こすべての頂点を結ぶ","中心の周りの360°が10こに分かれます。"],["360÷10＝36°","これは中心の角。正十角形の頂点の角とは違います。"]]},
 'tb-me5-volume-capacity':{cue:'容器の内側だけを見て、入る立方体の数と水の量をつなごう。',step:'box-volume/7',frames:[["内側15cm×10cm×５cmの容器","底面は150cm²。内側の深さは５cmです。"],["15×10×5＝750cm³","1cm³の小さな容器に入る水は1mL。750こ分は750mLです。"],["750cm³＝750mL＝0.75L","1Lは1000mLなので、750mLは0.75Lになります。"]]},
 'tb-me5-volume-prop':{cue:'底面はそのままにして、増えた高さだけで新しい段を数えよう。',step:'box-volume/5',frames:[["底面積18cm²。水面が４cm上がる","高さ１cmの一段には1cm³の立方体18こ分が入ります。"],["増えた高さに同じ段が４つ","元から入っていた体積は含めず、増えた段だけを数えます。"],["18×4＝72cm³ 増える","底面積と増えた高さをかけました。"]]},
 'tb-me5-volume-unit':{cue:'三つの辺を同じ単位に直し、縦・横・高さの回数を全部かけよう。',step:'box-volume/6',frames:[["横0.5m、奥行き１m、高さ１mの直方体","横50cm、奥行き100cm、高さ100cmです。"],["横50こ、奥へ100列、高さ100段","1cm³の立方体で見積もると、３方向を数えます。"],["50×100×100＝500000cm³","１m四方の立方体の半分の体積です。"]]},
 'c-add':{cue:'一つ分の大きさをそろえ、同じ小片どうしを集めよう。',step:'fraction-add-subtract/4',frames:[["3/13＋5/26","同じ長さの帯を使い、13等分の一片をさらに二つに切ります。"],["3/13＝6/26。６片に５片を合わせる","どちらも一片は同じ1/26です。"],["6/26＋5/26＝11/26","小片の数をたします。小片一つの大きさは変わりません。"]]},
 'c-common':{cue:'二つの分母で区切れる共通の分け方を探そう。',step:'fraction-add-subtract/3',frames:[["4/13と9/26を同じ大きさの小片で見たい","13等分の区画を二つに切ると26等分になります。"],["全体の13区画→26区画、色の４区画→８区画","色が付いていない所も同じ分け方にします。"],["4/13＝8/26 ／ 9/26はそのまま","二つの帯を同じ1/26の小片で表せました。"]]},
 'c-equivalent':{cue:'帯の色を動かさず、区切りだけを同じ数ずつ増やそう。',step:'fraction-add-subtract/1',frames:[["13等分した帯のうち色が５つ","色の長さを先に見ます。"],["一つの区画を二つに分け直す","区画ぜんぶで26こ、色つきが10こ。帯の長さも色の境目もそのままです。"],["5/13＝10/26","分子と分母を同じ数倍にすると、同じ大きさの分数になります。"]]},
 'c-mixed-add':{cue:'整数の帯と端数を分け、端数が１本分になったら整数に移そう。',step:'fraction-add-subtract/6',frames:[["2と7/13 ＋ 15/26","まるごとの帯２本と、端数の二つを別に置きます。"],["端数は14/26＋15/26＝29/26","26片で帯１本にまとめ、３片が残ります。"],["3と3/26","元の帯２本に、できた１本を足しました。"]]},
 'c-mixed-sub':{cue:'端数だけでは足りないときは、まるごとの帯を一本はずして小片にしよう。',step:'fraction-add-subtract/6',frames:[["2と1/13 − 7/26","端数を2/26にすると、２片では７片を取れません。"],["帯１本を26片に替える → 26＋２＝28片","まるごとの帯は１本残り、端数は28片になりました。"],["1と21/26","28片から７片を取ったので、端数が21片残ります。"]]},
 'c-order':{cue:'同じ大きさの帯をそろえ、分け方を合わせてから色の先を比べよう。',step:'g5-compare-converted/1',frames:[["2/13 と 5/26 の帯","左はしをそろえます。分母の数字だけでは色の長さは比べられません。"],["2/13＝4/26。もう一方は5/26","どちらも1/26ずつ数えられます。"],["5/26の帯のほうが１片長い","区切りを変えても色の長さは動きません。"]]},
 'c-reduce':{cue:'全体の小片を同じ個数ずつまとめ、色が付いた組を数え直そう。',step:'fraction-add-subtract/2',frames:[["26等分した帯のうち６片が色付き","隣り合う２片を一まとまりにします。"],["全体は13組、色付きは３組","分子と分母をどちらも２で割って、組の単位を大きくします。"],["6/26＝3/13","色の長さは同じ。３と13に１より大きい共通の約数はありません。"]]},
 'c-sub':{cue:'同じ大きさの小片にそろえて、取る分だけを色の帯から外そう。',step:'fraction-add-subtract/5',frames:[["10/13 − 3/26","10/13の一片ずつを半分にして、同じ1/26の小片を作ります。"],["20/26から３片を外す","取り出す小片も残った小片も、同じ幅です。"],["20/26−3/26＝17/26","残ったのは17片。分母の26はそのままです。"]]},
 's5-dec-div':{cue:'わる数が整数になるまで、わられる数も同じ倍率に動かそう。',step:'decimal-division/1',frames:[["7.56÷0.12","0.12mの区間が7.56mにいくつ入るか考えます。"],["mをcmに替える → 756÷12","全体も一つ分も100倍したので、入る区間の数は変わりません。"],["756÷12＝63","12×63＝756で確かめ、もとの7.56にも戻せます。"]]},
 's5-dec-mul':{cue:'二つの小数を何倍して整数にしたかを書き、積をその分だけ戻そう。',step:'decimal-multiplication/1',frames:[["2.35×0.04","両方の数を100倍すると235×4になります。"],["235×4＝940","両方を100倍したので、積は元の積の100×100＝10000倍です。"],["940÷10000＝0.094","1より小さい0.04倍なので、2.35より小さくなっています。"]]},
 's5-scale-tenth':{cue:'数字を位取り表の右どなりへ一つずつ移し、空いた位に０を置こう。',step:'decimal-structure/4',frames:[["2.47÷10","２は一、４は十分の一、７は百分の一の位です。"],["２は十分の一、４は百分の一、７は千分の一へ","それぞれの数字が表す量が10分の１になります。"],["0.247","一の位は空いたので０。数字を並べただけでは途中の位を読み違えます。"]]},
 'tb-f5-dec-div-meaning':{cue:'一つ分の長さを短い目印にして、全体に何個入るかを見よう。',step:'decimal-division/6',frames:[["3.6mのひもを0.06mずつに切る","どちらもcmにそろえると、360cmと６cmです。"],["360cmの帯に６cmずつの区間を作る","１mの中にも複数の区間が入ります。"],["360÷6＝60本分","１より小さい長さで区切ると、全体のmの数字より本数が大きくなり得ます。"]]},
 'tb-f5-dec-mul-meaning':{cue:'まず１m分を基準の帯に置き、何m分の重さがほしいかその割合をぬろう。',step:'decimal-times/3',frames:[["１mで18gのひも、長さ0.4m","１mの帯を10等分し、同じ太さの区間にします。"],["0.1m分は1.8g。それが４区間","0.4mは同じ小さい区間を四つ集めた長さです。"],["18×0.4＝7.2g","１mより短いので、重さも18gより小さくなります。"]]},
 'tb-f5-div-as-frac':{cue:'全部を先に分子へ、分ける人数を分母へ置こう。',step:'number-representations/2',frames:[["10Lを13人で等しく分ける","１Lずつの容器を、それぞれ13等分します。"],["一人に1/13Lを一片ずつ配る。容器は10個","一人には同じ小片が10個集まります。"],["10÷13＝10/13L","分子は全部の10、分母は人数の13です。"]]},
 'tb-f5-frac-meaning-integrate':{cue:'１本分の単位と、誰にいくつ分配ったかを別に読もう。',step:'number-representations/8',frames:[["７mのテープを13人へ等しく分ける","１mを13等分した部分を一片にします。"],["１mの帯７本から、一人が一片ずつ受け取る","一片1/13mを７つ受け取ります。"],["一人分は7/13m。全体に対しては1/13","7÷13は一人分の長さの数、1/13は全体に対する割合です。"]]},
 'tb-f5-frac-number-rel':{cue:'まるごとの一つを、指定された分母と同じ枚数に取り替えよう。',step:'number-representations/3',frames:[["整数６を分母13の分数で表す","６本の帯を並べます。"],["各帯を13等分 → 同じ小片が６組","一片の大きさが1/13。６本分にすると78片です。"],["6＝78/13","全部の小片の数を分子に書きます。"]]},
 'tb-f5-frac-order-diffden':{cue:'二つの帯を同じ分母にして、どちらが何片長いかを確かめよう。',step:'fraction-add-subtract/8',frames:[["3/13 と 1/26","13等分した帯の小片を半分ずつに切ります。"],["6/26 と 1/26","長い方の色が短い方より５片先まで続きます。"],["6/26−1/26＝5/26","大きい方から小さい方を引いて差を出します。"]]},
 'tb-f5-frac-to-dec':{cue:'分数の「上÷下」を書き、10や100のまとまりに直せるか見よう。',step:'number-representations/4',frames:[["7/8を小数にする","７を８でわる数です。"],["両方を125倍すると、875/1000","千分の一の小片を875個と見られます。"],["875÷1000＝0.875","７÷８で計算しても同じ小数になります。"]]},
 'tb-m-equivalence':{cue:'一つ分の単位を変える前後で、色が付いた長さが同じか見よう。',frames:[["４分の３の帯","４つの同じ区画のうち、３区画をぬります。"],["一つの区画を４つに分け直す","全体16区画、色は３×４＝12区画。色の端は動きません。"],["3/4＝12/16","分け方を変えても、表す長さは同じです。"]]},
 'tb-o5-dec-properties':{cue:'同じ幅の帯を横に分け、各部分に同じ一つ分の量をかけよう。',step:'decimal-multiplication/8',frames:[["12.5×(2＋3)","１区間あたり12.5g。長さ２区間と３区間をつなぎます。"],["12.5×2＋12.5×3","二つに分けて、25gと37.5gを合わせます。"],["25＋37.5＝62.5g","先に５区間とまとめて12.5×5にしても同じです。"]]},
 's5-average':{cue:'一番多いところから少ないところへ動かし、全部を同じ個数にしよう。',step:'average/1',frames:[["箱A18こ・箱B12こ・箱C15こ","全部で45こ。箱は三つです。"],["AからBへ３こ移す → 15、15、15","移す前後で全体は45このままです。"],["45÷3＝15こ","平均は、同じ合計を三つに等しく配った一つ分です。"]]},
 's5-base':{cue:'比べる量が帯のどこに来るか置いてから、帯全体を求めよう。',step:'percentage-ratio/6',frames:[["125m は全体の25%","長さが分かる125mは、全体を四つに分けたうちの一つです。"],["【125】【125】【125】【125】","125mの区間を四つつなぐと、100%の右はしに届きます。"],["125÷0.25＝500m","求めたのは全体。500mの25%が125mに戻るか確かめます。"]]},
 's5-part':{cue:'もとの量を帯全体に置き、求める割合までの部分を取り出そう。',step:'percentage-ratio/5',frames:[["全体240枚。求めるのは全体の３割","240枚を書いた帯を10等分します。"],["一つ分24枚。３区間を選ぶ","全体を１としたときの0.3までを見ます。"],["240×0.3＝72枚","比べる量は、帯全体のうち選んだ部分です。"]]},
 's5-percent':{cue:'％の数字を、全体を100としたときの個数として分数に置こう。',step:'percentage-ratio/4',frames:[["12.5% → 100のうち12.5","全体を100と見ると、12.5の場所を指します。"],["12.5÷100","100を１に直すので、同じように12.5も100で割ります。"],["12.5%＝0.125","百分率と小数で同じ割合を表します。"]]},
 's5-unit':{cue:'全体の人数と面積を並べ、面積が１になる倍率で人数も変えよう。',step:'unit-speed/2',frames:[["２m²に156粒の種","1m²ずつ二つの同じ場所に分けます。"],["面積２→１ ／ 粒数156→78","面積も粒数も２で割ります。"],["１m²あたり78粒","面積を１にしたときの粒数を答えます。"]]},
 's5-speed':{cue:'道のりと時間を横に並べ、時間を１にしたときの道のりを読もう。',step:'unit-speed/6',frames:[["２時間で135km、同じ速さで走る","２時間を同じ長さの１時間ずつに分けます。"],["135kmを二つに等しく分ける","時間と道のりをどちらも２で割ると、１時間分になります。"],["135÷2＝67.5km/時","67.5kmは１時間分の道のりです。"]]},
 'tb-d5-pie-band':{cue:'帯全部が何人かを見つけ、色の部分を全体の何倍として取り出そう。',step:'part-graphs/1',frames:[["全体250人。色付きは帯の40%","250人が100%です。色が変わる場所を探します。"],["帯を10等分すると、25人の区間が４つ","色をつけた四つの区間を数えます。"],["250×0.4＝100人","40%は割合、100人は色の部分の人数です。"]]},
 'tb-d5-pie-band-create':{cue:'人数を「全体で割った割合」にして、帯のどこで色を切り替えるか決めよう。',step:'part-graphs/2',frames:[["全体20人のうち７人が図書係","帯を横20等分したと考えます。"],["左から７区間をぬる","全体20区間のうち、色付きが７区間です。"],["7/20、つまり35%のところで区切る","残りの13人は同じ帯の左から35%より右です。"]]},
 'tb-d5-pie-band-read':{cue:'色が切り替わる場所を見つけ、真下の目盛りまで線をたどろう。',step:'part-graphs/3',frames:[["帯全体を100%にする","左は０%、右は100%です。"],["0% ├── 色つき ──┼── 残り ──┤ 100%","色の右はしは60%と70%のちょうど真ん中です。"],["色つきは65%","左の０から65%まで塗られています。"]]},
 'tb-m-reference-unit':{cue:'基準に決めた帯を「１」と書き、その長さが比べる帯にいくつ入るか見よう。',step:'decimal-times/1',frames:[["３mの帯を１と決める","長さは３mでも、割合の基準に置く数字は１です。"],["21mを３mずつ区切る","同じ長さの帯が七つ入ります。"],["21÷3＝7倍","長さの単位mと、基準の何倍かを区別します。"]]},
 'tb-r5-percent-expression':{cue:'基準１を100%と書き、もとの小数にも同じ換算をしよう。',step:'g5-wari/2',frames:[["割合1.275","１のまとまりが一つと、0.275があります。"],["１は100%、0.275は27.5%","それぞれ100をかけて％の数に直します。"],["1.275＝127.5%","基準１より大きい割合は100%をこえます。"]]},
 'tb-r5-proportional-assumption':{cue:'表で二倍のときにもう一方も二倍か、０のとき０かを確かめよう。',step:'simple-proportion/6',frames:[["工房でカードを印刷。１枚30円と準備料70円","枚数と全部の代金を表の二段に書きます。"],["１枚100円、２枚130円 ／ ０枚でも申し込めば70円","代金に毎回同じ70円が一度だけ入ります。"],["枚数が２倍でも代金は２倍にならない","１枚分の30円と最初の70円を分けて見ます。"]]},
 'tb-r5-simple-prop':{cue:'対応する２つの量を縦にそろえ、一方を何倍したかをもう一方にも使おう。',step:'simple-proportion/3',frames:[["３mの布が66g。同じ布を12m使う","布の長さと重さが比例する場面です。"],["３mから12mは４倍 ／ 66gも４倍","長さと重さを同じ数倍にします。"],["66×4＝264g","元の布と同じ種類・厚さなので、この計算ができます。"]]},
 'tb-r5-speed-three':{cue:'１時間に進む道のりを一つ分とし、実際の時間の分だけ並べよう。',step:'unit-speed/7',frames:[["時速24kmで３時間こぐ","一つの１時間区間は24kmです。"],["【24km】【24km】【24km】","同じ区間を３本つなぎます。"],["24×3＝72km","１時間あたりの道のりに時間の数をかけました。"]]},
 'tb-r5-unitize-per1':{cue:'比較したい物差しを一つ選び、同じ１あたりにそろえよう。',step:'g5-choose-unit/1',frames:[["長さ４mで52gのひも。１m分を知りたい","長さ４mを同じ１mの四区間に切り分けます。"],["52gを四つに等しく分ける","各区間の重さは同じです。"],["52÷4＝13g/m","重さを１gにそろえると別の量になるので、今回は長さを１にします。"]]},
 'tb-x5-expression-read-general':{cue:'式の「１mの重さ」と「長さ」の場所に、それぞれの数の札を置こう。',step:'simple-proportion/9',frames:[["重さ＝１mの重さ×長さ ／ １m分は11g、長さ７m","11は重さの札、７は長さの札です。"],["重さ＝【11g/m】×【7m】","何個分なのかを見る場所は右の７です。"],["11×7＝77g","求めた量は重さなのでgで答えます。"]]},
 'tb-x5-quantity-expression':{cue:'求める「１m分」が何組分の中に入っているかを見て、式を組み立てよう。',step:'simple-proportion/8',frames:[["８mのテープが56g","１m区間が八つ。各区間の重さを□gと置きます。"],["□×8＝56","１m分を八つ合わせると56gになる図です。"],["□＝56÷8＝7g","何が分からないかで、かけ算の式をわり算に戻します。"]]},
 'tb-d5-stat-analyze':{cue:'知りたいのが時間の変化、全体での割合、量の大小のどれかを先に言葉にしよう。',frames:[["3店舗の売れた冊数：21冊、14冊、32冊","同じ日の店舗どうしで冊数の大小を比べたい場面です。"],["店A・店B・店Cの順に、冊数の棒を立てる","同じ高さの目盛りを使えば、店どうしを比べられます。"],["この問いには棒グラフが合う","気温のように時刻を順に追うなら折れ線が合うことがあります。"]]},
 'tb-d5-stat-conclude':{cue:'「調べた範囲」と「言える結論」を同じ文に入れよう。',frames:[["水曜に公園の入口で、自転車と徒歩を数えた","水曜の16〜17時、その入口だけを調べたと記録します。"],["自転車９人、徒歩14人","この１時間に、この入口で観察した人数の比較です。"],["その時間と場所では徒歩が多かった","曜日や場所を変えた場合には、別の記録が必要です。"]]},
 'tb-d5-stat-cycle':{cue:'何を知りたいかを決め、調べ方・記録・見せ方・答えの順にたどろう。',frames:[["校庭の水たまりは何時ごろ小さくなる？","先に知りたいことを決めます。"],["同じ水たまりを１時間ごとに測ると計画し、記録する","場所と測り方をそろえてからデータを集めます。"],["時刻順に並べ、どこで小さくなったか説明する","結論まで、計画と実際の記録をつなぎます。"]]},
 'tb-m-corresponding-pairs':{cue:'表の同じ列にそろった本数と代金を組にし、一本の列を作ろう。',step:'change-patterns/1',frames:[["３本　→　36円","本数３本と代金36円は、同じ買い物の組です。"],["36円を３本分に等しく分ける","代金の段だけを３で割るのと同時に、本数も３から１に変えます。"],["１本　→　12円","対応する二つの値は同じ列に書きます。"]]},
 'tb-m-covariation':{cue:'一本の値段はそのまま。本数の「あと何本」が代金に何個分加わるか見よう。',step:'change-patterns/2',frames:[["１本13円の色えんぴつを２本 → ５本","最初と後の本数の間に３本増えます。"],["追加の代金：【13】【13】【13】","前からあった２本分は、そのままです。"],["増えたのは３本分、39円","５本分の合計65円とは区別します。"]]},
 'tb-m-reasonableness':{cue:'答えと同じ桁くらいになるか、丸い数でざっと計算して確かめよう。',step:'concept-bridges/3',frames:[["398＋296の答えが694と出た","398は400の近く、296は300の近くです。"],["400＋300＝700","細かい差を丸めて、全体のおおよその大きさを出します。"],["694は700に近い","6900なら桁が違うので、位のそろえ方から見直します。"]]},
 'tb-n4-estimate':{cue:'どの数を丸い数にするかを見て、その数に取り替えてかけよう。',step:'rounding/11',frames:[["113円ぐらいの品を６個","113を百のまとまりで見ます。"],["113を110に置き換える ／ 買う個数６はそのまま","110×6なら、11×6の十倍で考えられます。"],["約660円","元の113円でかけた厳密な代金ではなく見積もりです。"]]},
 'tb-n4-oku-cho':{cue:'数字を右から四けたずつ区切り、万・億・兆のまとまりの名前をつけよう。',step:'large-numbers/2',frames:[["１億の札を10000枚集める","１万枚の札を一まとまりにします。"],["1兆＝10000億","「億の位」から四つ左の位に移ります。"],["１兆と32億 → 1｜0032｜0000｜0000","左から兆、億、万、一。途中の空いた位も０で表します。"]]},
 'tb-n4-purposeful-rounding':{cue:'全部入れる必要があるか、決まった長さの分だけ取るかを先に確かめよう。',step:'rounding/3',frames:[["いすに47人、長いす１台で６人","６人ずつの台を並べると、７台で42人まで座れます。"],["５人が残る","全員が座れる台数なので、残った５人にも１台用意します。"],["必要なのは８台","逆に同じ長さの棒を切り出すなら、短い残りを一本と数えません。"]]},
 'tb-n4-round-meaning':{cue:'きりのよい数の前後の真ん中を見つけ、どこまでがその数に丸まるか確かめよう。',step:'rounding/7',frames:[["四捨五入して十の位までで130になる整数","120と130の真ん中は125。130と140の真ん中は135です。"],["125は130へ、135は140へ上がる","左の端は含め、右の真ん中は含めません。"],["125から134まで","「125以上135未満」と書いても同じ範囲です。"]]},
 'tb-r4-base-comparison':{cue:'どちらを１本分に決めたかを先に指で示そう。基準を取り替えると、使う区切りも変わるよ。',step:'multiples/6',frames:[["短い帯２cm、長い帯22cm","短い帯を１とすると、長い帯は同じ11本分です。"],["今度は長い帯を１と決める","長い帯を11等分すると、その一片が短い帯の長さです。"],["短い帯は長い帯の1/11倍","「何倍」の向きが逆になりました。"]]},
 'tb-r4-change-feature':{cue:'となり合う数を矢印でつなぎ、各矢印でいくつ増えたかを書こう。',step:'change-patterns/5',frames:[["12 → 19 → 26 → 33","前から後へ進む矢印を三つ作ります。"],["19−12＝7、26−19＝7、33−26＝7","どの矢印にも同じ７を書きます。"],["１回進むごとに７増える","並びの決まりを言葉と数で説明できます。"]]},
 'tb-r4-covary':{cue:'表で枚数が何枚動いたかを見て、代金の段にも同じ向きの矢印を書こう。',step:'change-patterns/2',frames:[["１枚13円の板。２枚26円と６枚78円","表の別々の列に並べます。"],["２枚 → ６枚は４枚増 ／ 26円 → 78円","13円を四つ加えるだけなので、差は52円です。"],["枚数＋４ → 代金＋52円","逆向きには、枚数−４ → 代金−52円です。"]]},
 'tb-r4-difference-or-ratio':{cue:'「何cm長い」では余った部分、「何倍」では短い物差しが何本入るかを見よう。',step:'multiples/5',frames:[["短い帯６cm、長い帯30cm","左の端をそろえて重ねます。"],["先にはみ出す部分は30−6＝24cm","cmで答えるときは二本の先の差をとります。"],["６cmの帯が30cmに５本入る → 30÷6＝5倍","倍で答えるときは短い帯を一つ分にします。"]]},
 'tb-r4-find-related-quantity':{cue:'代金を知りたいとき、値段の札と買う数だけをまず見つけよう。',step:'multiples/3',frames:[["一枚15円、買うのは４枚、袋は青","代金を決めるために使う情報に印をつけます。"],["15円【一枚分】を４組","袋の色を変えても、同じ物を同じ数買えば同じ代金です。"],["15×4＝60円","先に求めたい量を決めると、使う情報を選べます。"]]},
 'tb-r4-linegraph-relation':{cue:'横へ１時間進んだときの縦の増え方を見て、同じ歩幅を繰り返そう。',step:'line-graph/13',frames:[["水位は初め８cm、１時間ごとに13cm増える","横は時こく、縦は水位。１時に８cmでした。"],["２時は21cm、３時は34cm、４時は47cm、５時は60cm","右に１区間進むたびに、上へ13cm移ります。"],["４時間で増えたのは52cm","最後の水位60cmとは違います。初めの８cmをひいても52cmです。"]]},
 'tb-r4-simple-ratio':{cue:'一組分を長さの目印にして、全体に同じ組が何回入るか数えよう。',step:'multiples/2',frames:[["42このビーズ、そのうち一組は６こ","全体を同じ６この組に分けます。"],["【６】【６】【６】【６】【６】【６】【６】","同じ組が七つ。見ている一組はそのうちの一つです。"],["一組は全体の1/7","６は一組の個数、７は全体の中の同じ組の数です。"]]},
 'tb-r4-table-expression':{cue:'表を一列ずつたどり、上の個数から下の代金へ何倍しているか見よう。',step:'change-patterns/6',frames:[["１個12円、２個24円、３個36円","下の代金は、どの列も上の個数を12倍した数です。"],["個数□ → ×12 → 代金△","値段12円は固定で、個数と代金を変えられます。"],["△＝12×□ ／ ５個なら60円","表にない列にも同じ式を使えます。"]]},
 'tb-x-all-communicate':{cue:'式の数字が図のどこを表すか、指させる言葉で順番に伝えよう。',step:'concept-bridges/1',frames:[["縦３、横11のます目","一列の11ますを指します。"],["11ますの列が３列 → 11×3","式の11と３を別の場所に対応させます。"],["「一列11ますが３列で33ます」","この言い方なら、図から式を作った理由も伝わります。"]]},
 'tb-x-all-model':{cue:'毎回同じ数がかかる部分と、買う数に合わせて変わる部分を分けよう。',step:'calculation-rules/6',frames:[["図書室の行事で、１チームに画用紙８枚と折り紙４枚を渡す","チームごとに８枚と４枚の二種類を一まとめにします。"],["【８＋４】がチームの数だけ","一チーム分を先に全部入れるため、かっこにします。"],["(8＋4)×チームの数 ／ ５チームなら60枚","８枚だけを５倍すると折り紙を数え忘れます。"]]},
 'tb-x-all-reflect':{cue:'元の量に戻る逆の操作をして、忘れた数量がないか見るよ。',step:'concept-bridges/3',frames:[["31枚を４枚ずつにすると７組と３枚","一組分４枚を７組並べ、余った３枚も横に置きます。"],["4×7＝28枚、残りの３枚を戻す","組の中の枚数と、組の外の枚数を合わせます。"],["28＋3＝31枚に戻った","余りの３枚が一組の４枚より少ないことも確かめます。"]]},
 'tb-d4-line':{cue:'二つの点を見つけ、先の値から後の値まで何目盛り上がったか数えよう。',step:'line-graph/4',frames:[["1時 13℃ → 2時 21℃","同じ折れ線の１時と２時の点を見つけます。"],["13から21へ上がる縦の幅","時刻の１時間とは別に、温度の変化を縦の目盛りで読みます。"],["21−13＝8℃ 上がった","温度の差なので答えは℃です。"]]},
 'tb-d4-line-create':{cue:'横の時刻を先に決め、そこから縦の温度の高さまで移動して点を置こう。',step:'line-graph/2',frames:[["1時 13℃、2時は９℃上がる","最初に温度の変化を足して、二つ目の点の高さを決めます。"],["13＋9＝22℃ ／ 横の位置は2時","2時の目盛りの真上をたどり、22℃の高さに点を置きます。"],["1時13℃の点から、2時22℃の点へ","先に二つの点を置いてから直線で結びます。"]]},
 'tb-d4-line-read':{cue:'横の時刻から上に進み、折れ線に当たったら左の目盛りを見るよ。',step:'line-graph/3',frames:[["1時 17℃ ／ 2時 20℃ ／ 3時 24℃","３時の数字の真上を見ます。"],["3時の真上の点 → 左の温度軸","点の高さと温度軸を同じ水平線で結びます。"],["3時は24℃","前後の点との差ではなく、選んだ点そのものの高さです。"]]},
 'tb-d4-multiseries':{cue:'二本を比べる場所は同じ時刻。縦に並んだ二つの点を拾おう。',step:'line-graph/9',frames:[["2時　地点A 23℃ ／ 地点B 16℃","２時の縦線で二本に当たる点を見ます。"],["上の点23℃、下の点16℃","どちらの点も同じ時刻なので、高さの差がその時刻の温度差です。"],["23−16＝7℃","違う時刻の点を組にしません。"]]},
 'tb-d4-two-criteria':{cue:'探す種類の行を一つ選び、必要な列の枠だけを指でたどろう。',step:'line-graph/11',frames:[["折り紙：赤は小12・大８、青は小６・大７","種類と大きさで表に分けます。"],["赤の行の小12と大８","「赤は全部」なので、小も大も同じ行から拾います。"],["12＋8＝20枚","青の行はたしません。"]]},
 'tb-g4-cube-cuboid':{cue:'箱の上の四辺、下の四辺、上下をつなぐ四辺を順にたどろう。',step:'solid-space/3',frames:[["一辺10cmの立方体","上の面のふちを一周して４本数えます。"],["下の面も４本、上下を結ぶ辺も４本","見えない奥の辺も、図で補って数えます。"],["10×(4＋4＋4)＝120cm","同じ長さが12本。面の広さは足しません。"]]},
 'tb-g4-lines-planes':{cue:'箱を見回し、同じ向きで向かい合う面と、ふちを共有する面を分けよう。',step:'solid-space/4',frames:[["箱の左面と右面","どちらも同じ向きに立っており、箱を広げても交わらないので平行です。"],["箱の前面と底面","同じ一本の辺で出会い、開きは直角です。"],["向かい合う面は平行 ／ 直角で出会う面は垂直","角に集まる線の向きと、面どうしの関係を別に見ます。"]]},
 'tb-g4-net-view':{cue:'真ん中の正方形を底にして、周りの面をふちから起こそう。',step:'solid-space/6',frames:[["のりしろを除いた十字の正方形","底の面を一つ決め、上下左右の面を確認します。"],["底のふちで周りの面を１枚ずつ起こす","最後に残った面が反対側のふたに届くかを見ます。"],["すき間も重なりもなければ箱になる","面の形はそのまま、ふちを軸に面の向きが変わります。"]]},
 'tb-g4-parallel-perp':{cue:'直角の角を二本の線に当てるか、同じ向きに伸ばして交わるかを見よう。',step:'parallel-shapes/1',frames:[["曲がり角のない２本のレール","間を一定に保って同じ向きにのばすと、出会いません。"],["鉛筆の縦線と定規の横線","三角定規の直角の角が二本に重なります。"],["レールは平行、直角に交わる線は垂直","線が描かれた紙の向きを変えても関係は同じです。"]]},
 'tb-g4-position-coordinate':{cue:'横だけ動くときは、縦の目盛りを変えずに同じ行を進もう。',step:'solid-space/8',frames:[["横10・縦４の点","最初に横10の列と縦４の行の交点を探します。"],["縦４の行で右へ３区間","横だけが10→11→12→13に変わります。"],["移動後は横13、縦４","横の答えを求められたら13。縦はそのままです。"]]},
 'tb-g4-quad-properties':{cue:'向かい合う頂点を二組結び、長さと交わる角を別々に確かめよう。',step:'parallel-shapes/8',frames:[["横長の長方形に二本の対角線","隣の頂点どうしを結ぶ線は辺です。向かいの頂点だけを結びます。"],["開きのせまい角と広い角ができる","横長にすると、長さが等しくても交わる角が直角とは限らないことが見えます。"],["長さが等しいことと、交わる角が直角であることは別","ひし形では交わる角に直角のしるしを付けて比べられます。"]]},
 'tb-g4-quadrilaterals':{cue:'辺の向きを見て、向かい合う辺のうち平行な組がいくつあるか数えよう。',step:'parallel-shapes/6',frames:[["上と下の辺が水平の四角形","斜めの左右の辺は向きが違う例を見ます。"],["上・下は平行。左・右はのばすと出会う","平行なのは確かに一組あります。"],["この図は台形。二組なら平行四辺形の仲間","まず図で、向かい合う辺のうち平行になる組を確かめます。"]]},
 'tb-x4-formula':{cue:'公式の縦・横を図の辺に対応させてから、cmの数を入れよう。',step:'area-measure/3',frames:[["縦７cm、横８cmの長方形","縦の辺の７、横の辺の８を指します。"],["面積＝縦×横 → 7×8","一列８ますが７列あることと同じです。"],["56cm²","二つともcmにそろえたので、単位はcm²です。"]]},
 'tb-x4-formula-generalize':{cue:'長方形を変えても同じなのは「一列分×列の数」という数え方だよ。',step:'g4-build-general-rule/1',frames:[["横11、縦４のます目","横一列に11ます、それが４列で44ます。"],["横を11のまま、縦を７に変える","一列分は変わらず、列の数が増えて77ますになります。"],["どちらも横×縦","11や４は図が変わると変わる数。公式には辺の名前を残します。"]]},
 'tb-x4-symbol-expression':{cue:'○と△に、それぞれ決められた数を置いて式を読もう。',step:'g4-build-general-rule/1',frames:[["○＝12、△＝６ ／ 式は○＋△","丸と三角は、それぞれ別の場所に置く数字です。"],["○の位置に12、△の位置に６を入れる","たし算の記号・順番はそのままです。"],["12＋6＝18","記号に値を入れてから計算します。"]]},
 's4-angle':{cue:'まっすぐな線の半回転を、二つの開きに分けて見よう。',step:'angle-size/4',frames:[["左 ←────────●────────→ 右","頂点を●に置き、右の線から左の線まで半回転します。"],["右から斜めの線まで81°、斜めの線から左まで□°","二つの開きを足すと半回転の180°です。"],["180−81＝99°","分度器では、最初の線に合う0°から読みます。"]]},
 's4-area':{cue:'横一列の1cm²のますを数え、同じ列が縦に何列あるか見よう。',step:'area-measure/3',frames:[["横11cm・縦7cmの紙","辺に沿って1cmずつ区切り、同じ大きさの正方形を敷きます。"],["横一列に11ます、その列が７列","横の長さと縦の長さは、ますを数える二つの向きです。"],["11×7＝77cm²","たて×横でも同じますを数えます。周りの長さとは単位が違います。"]]},
 's4-dec-div':{cue:'同じ大きさの0.1の札に分けて、一人分の札を小数に戻そう。',step:'decimal-divide/1',frames:[["8.4Lを２人で同じ量ずつ","１Lの札を0.1Lの10枚に取り替え、全部で84枚にします。"],["【42枚】【42枚】","84枚を２人に分けると、一人42枚です。"],["42×0.1＝4.2L","一人分を２倍すると元の8.4Lに戻ります。"]]},
 's4-dec-mul':{cue:'0.01の札が一つ分に何枚あるかを見て、同じ組を集めよう。',step:'decimal-multiply/2',frames:[["0.14m のリボンを３本","一本分は0.01mの小片14枚です。"],["【14枚】【14枚】【14枚】","14×3で、小片は42枚になります。"],["42×0.01＝0.42m","小片一枚の長さが0.01mなので、42mにはなりません。"]]},
 's4-div-column':{cue:'先頭の位から、商を書く・かける・ひく。余りがあれば、次の数字をおろそう。',step:'division-column/3',frames:[["1272÷6　まず「12百」","千の1だけは６で分けられないので、12百を見ます。商の百の位に２を書きます。"],["12−12＝0 ／ 次の７をおろす","７十には６十が一組。商の十の位に１、余った１十を１の位へ送ります。"],["12を６でわる → 商212","商の一の位に２。212×6＝1272で確かめます。"]]},
 's4-div-invariance':{cue:'同じ組の絵を丸ごと増やそう。全部の数と一組の数を同時に変えるよ。',step:'division-column/11',frames:[["69÷3＝23組","一組３この箱が23組あります。"],["一箱に同じものをもう３こずつ足す","一箱が６こ、全部が138こ。箱の数は増えません。"],["138÷6＝23組","全体も一組分も２倍にしたので商は同じです。"]]},
 's4-order':{cue:'先にまとめるかけ算に指を置き、その積を書いてから外のたし算をしよう。',step:'calculation-rules/2',frames:[["24＋12×8","12こ入りの箱が８箱と、ばら24こです。"],["24＋【12×8】 → 24＋96","箱の中の個数を全部出します。"],["24＋96＝120","ここではかけ算が先。かっこがあるときはその中を先に見ます。"]]},
 's4-round':{cue:'前後の10の倍数を見つけて、真ん中のどちら側か数直線で見よう。',step:'rounding/1',frames:[["1030 ├────┼────┤ 1040","1037を十の位までの概数にします。真ん中は1035です。"],["1030 … 1035 … ●1037 … 1040","1037は真ん中より右。1040まで３、1030までは７です。"],["1037 → 約1040","ちょうど真ん中の1035も、大きい方の1040にします。"]]},
 'tb-f4-dec-addsub':{cue:'同じ0.01を合わせ、10枚になったところを0.1に取り替えよう。',step:'grade-four-decimal-add-sub/3',frames:[["7/100＋12/100","百分の一を７枚と12枚に分けて並べます。"],["【10枚】＋９枚","合わせて19枚。十枚の山一つは0.1です。"],["19/100＝0.19","分数でも小数でも、同じ量を表します。"]]},
 'tb-f4-dec-relative':{cue:'0.01のますを並べ、小数が同じます何こ分か数えよう。',step:'decimal-place/2',frames:[["0.04の帯：▮▮▮▮","一ますは0.01。左から４ます分を見ます。"],["0.03の帯：▮▮▮","0.04と同じ幅のますを使い、３つ並べます。"],["0.04は0.01の４こ分 ／ 0.03は３こ分","小数点の下二つ目の位は、0.01の個数を表します。"]]},
 'tb-f4-dec-times':{cue:'同じ数字が表す量を10倍にすると、一つ左の位で読めるよ。',step:'decimal-place/9',frames:[["0.37 → 0.3と0.07","３は十分の一の位、７は百分の一の位です。"],["0.3を10倍すると３ ／ 0.07を10倍すると0.7","３はいちの位へ、７は十分の一の位へ移ります。"],["0.37×10＝3.7","数字を増やすのでなく、それぞれの位を左へ一つ移します。"]]},
 'tb-f4-equivalent-frac':{cue:'色の長さを動かさず、色あり・なし全部のマスを同じ数に切り分けよう。',step:'g4-fraction-build/1',frames:[["3/5：■■■□□","同じ長さの５区画のうち３区画を色づけします。"],["一つの区画を３つに切る","全部は５×３区画、色は３×３区画。色の長さは同じです。"],["3/5＝9/15","分子・分母を同じ３倍にすると、元と同じ量です。"]]},
 'tb-f4-frac-mixed':{cue:'まるごとの１を、残りと同じ大きさの小片に取り替えよう。',step:'fraction-meaning/7',frames:[["１と5/7","１本の帯と、別の同じ帯を７等分した５枚です。"],["【７枚】＋【５枚】","最初の１本も７等分すると、全部で12枚です。"],["1と5/7＝12/7","小片の数を上、もとの帯を何等分したかを下に書きます。"]]},
 'tb-f4-fraction-types':{cue:'数直線の１の印まで届くか、一片ずつたどろう。',step:'fraction-meaning/10',frames:[["同じ長さの帯を８等分","８枚で同じ長さの帯が１本になります。"],["6/8は１の手前、8/8でちょうど１、9/8は１の先","同じ幅の小片を、１の左から順に並べました。"],["１より小さい → 真分数 ／ １以上 → 仮分数","分子と分母が等しいときも仮分数です。"]]},
 'tb-me4-area-a-ha':{cue:'10m四方の土地を１aとして、100m四方の中に横と縦に何区画か見よう。',step:'area-measure/11',frames:[["100m四方の土地１区画＝1ha","１aは10m×10mの正方形です。"],["横に10区画、同じ列が10列","一辺の100mに10mが十こ入り、縦も同じです。"],["10haは100aが10区画 → 1000a","１haは縦にも横にも10区画ずつ。10haなら同じまとまりが十こです。"]]},
 'tb-me4-area-unit':{cue:'長さの単位を二つの向きで直してから、1cm²のますを数えよう。',step:'area-measure/10',frames:[["横0.5m と 縦1m の板","横を50cm、縦を100cmにそろえます。"],["一列50ます × 100列","一ますは1cm×1cm。横だけを直すと列を数え忘れます。"],["50×100＝5000cm²","1m四方なら横も縦も100ますずつです。"]]},
 'tb-o4-div-properties':{cue:'どちらも同じ倍率にできるか、わられる数とわる数に同じ印をつけよう。',step:'division-column/11',frames:[["48÷4","一組４こ、全部で48こです。"],["両方を３倍 → 144÷12","一組も全部も３倍。組の数は変わりません。"],["144÷12＝48÷4＝12","どちらかだけを変えると、同じ商にはなりません。"]]},
 'tb-o4-four-properties':{cue:'一つ分の数が同じ二つの積は、組の数を合わせて書き直そう。',step:'calculation-rules/13',frames:[["12×3＋12×5","12こ入りが３箱と５箱。箱の中身はどれも12こです。"],["12×(3＋5)","箱を一列に並べ、箱の数だけを足します。"],["12×8＝96","両方の積にある12は、一箱分です。"]]},
 'tb-o4-soroban':{cue:'定位点のある軸を一の位とし、右の二本を0.1、0.01として読もう。',step:'soroban-g4/3',frames:[["軸：一 ｜ 十分の一 ｜ 百分の一","定位点の右隣が十分の一です。もう一本右に進みます。"],["十分の一は一珠２こ ／ 百分の一は五珠１こと一珠１こ","梁についている珠だけを読みます。左から０、２、６です。"],["0.2＋0.06＝0.26","五珠の５も、軸が違えば表す大きさが変わります。"]]},
 'tb-d3-bar':{cue:'二本のぼうの先を同じ目盛りにそろえて、長い方の先から短い方までを見よう。',step:'bar-table/5',frames:[["赤  ██████ 24\n青  ████ 16","一目盛りは４人。赤の棒と青の棒の先を見ます。"],["16 ├── 20 ──┤ 24","青の先から赤の先まで２区間あります。"],["24−16＝8人","１区間４人の２区間分です。"]]},
 'tb-d3-bar-create':{cue:'１区間の数を先に見て、表の数まで四角を積み上げよう。',step:'bar-table/4',frames:[["図書室　貸し出し 28冊","ぼうグラフの一目盛りを４冊に決めます。"],["0 → 4 → 8 → 12 → 16 → 20 → 24 → 28","４冊ずつ７区間上がります。"],["28の線まで棒をのばす","線の本数ではなく、０からの区間を数えました。"]]},
 'tb-d3-bar-read':{cue:'先に下の名前をさがそう。その棒の先から左の目盛りへ目を動かそう。',step:'bar-table/3',frames:[["月：████  ／ 火：██████","1区間４冊。火曜日を知りたいので右の棒を選びます。"],["火の棒の先 ───→ 目盛り24","上から読むので、月曜日16冊の棒は使いません。"],["火曜日は24冊","棒の高さが冊数です。"]]},
 'tb-d3-bar-scale':{cue:'値が書かれた２本の線を見つけ、その間を何区間で分けたか数えよう。',step:'bar-table/3',frames:[["0 ├──┼──┼──┤ 18","数字のある線は０と18です。"],["0 → 6 → 12 → 18","間は三つ。18を等しく３つに分けます。"],["18÷3＝6 ／ 6×2＝12","一目盛り６人なので、棒が２区間なら12人です。"]]},
 'tb-d3-classify-table':{cue:'一つ読んだら種類の行へ印を一つ。元の項目にも印をつけよう。',frames:[["りんご・なし・りんご・みかん・なし・りんご・みかん","左から一つずつ果物の名前を読みます。"],["りんご │││ ／ なし ││ ／ みかん ││","分類表には、その名前の行だけに印をつけます。"],["３＋２＋２＝７個","行ごとの個数を足して、元の７個と一致するか確かめます。"]]},
 'tb-g3-angle':{cue:'頂点を合わせ、片方の辺を重ねて、もう片方がどこまで開くか見よう。',step:'triangle/3',frames:[["↖\n　●────→","●を動かさず、右の矢印を出発の向きにします。"],["→ から ↑ までが直角１つ ／ ↑ から ↖ までが直角半分","矢印の長さを変えても、回した幅はそのままです。"],["直角１つ半の開き","辺の長さではなく、二つの向きの開きを比べます。"]]},
 'tb-g3-circle-elements':{cue:'円の中心を通るまっすぐな線なら、円のはしまでの半径が両側に一つずつあるよ。',frames:[["左はし ── 中心 ── 右はし","中心から円の線までは、どの向きも半径です。"],["13cm ＋ 13cm","中心をはさんで両側の半径をつなぎます。"],["直径は26cm","円の線から中心を通り、反対側の円の線までです。"]]},
 'tb-g3-isosceles-equilateral':{cue:'辺の長さを見て、同じ長さの辺に同じ印を付けよう。',step:'triangle/1',frames:[["横８cm、斜めはどちらも６cm","斜めの二辺に一つずつ印をつけます。"],["６cmの辺が二つ ／ ８cmの辺が一つ","同じ長さが二辺あります。"],["二等辺三角形","三辺がすべて同じ長さなら正三角形と呼びます。"]]},
 'tb-g3-sphere':{cue:'玉の中心を通るところを、まっすぐ切ってできる面を想像しよう。',frames:[["丸いねんど玉　●","向きを変えても同じように丸い立体を見ます。"],["玉の真ん中を切る → ○","切り口は平らな円です。"],["玉は球、真ん中の切り口は円","立体の丸さと、平らな切り口の形を言い分けます。"]]},
 'tb-m-inverse-operation':{cue:'増やした分をそのまま取り除いて、増える前に戻そう。',frames:[["はじめの枚数 ＋ ６枚 → 17枚","足したのは６枚です。"],["17枚から６枚を取り除く","増やした６枚と同じ数を引くと元に戻ります。"],["17−6＝11枚","11枚に６枚を足して17枚になるかも見ます。"]]},
 'tb-m-model':{cue:'一つ分がどこに書いてあり、同じ一つ分がいくつあるかを分けて読もう。',frames:[["カード７枚入り　袋が２つ","袋の中が一つ分。袋の数がいくつ分です。"],["【７枚】【７枚】","同じ大きさのまとまりを二つ置きます。"],["7×2＝14枚","袋の数とカードの枚数を言い分けます。"]]},
 'tb-m-relative':{cue:'基準の長さをそのまま写し、くらべる方にすき間なく何本入るかを見よう。',frames:[["白いテープ 3cm ／ 黄いろのテープ 21cm","白い方を一つ分に決めます。"],["【３】【３】【３】【３】【３】【３】【３】","黄いろの長さいっぱいに白い長さを並べます。"],["21÷3＝7倍","21cmとは長さ、７倍とは白七つ分という意味です。"]]},
 'tb-m-represent':{cue:'図の一つの枠を何にするか決め、同じ中身と同じ枠の数を式に移そう。',frames:[["シール５枚の台紙が３枚","台紙一枚を一つの枠で描きます。"],["【•••••】【•••••】【•••••】","枠ごとに５つの点を打ちます。"],["５枚が３組 → 5×3＝15枚","点５つが左の数、枠３つが右の数です。"]]},
 'tb-o3-check-strategy':{cue:'答えの商と、一組の数をかけ、あまりを戻して元の数になるか見よう。',frames:[["23÷5＝4 あまり3","５こずつの組が４つです。"],["【５】【５】【５】【５】 ＋ ●●●","組に入った20こと、残った３こを合わせます。"],["5×4＋3＝23","３が一組分の５より小さいかも確かめます。"]]},
 'tb-r3-relative-number':{cue:'基準の１区間を見つけ、くらべる長さの端まで何区間かたどろう。',frames:[["元の高さ 4cm ／ くらべる高さ 28cm","元の高さを１本の目盛りにします。"],["4 → 8 → 12 → 16 → 20 → 24 → 28","４cmずつ同じ長さで７回進みます。"],["28÷4＝7倍","出発点から７区間です。"]]},
 'tb-x3-box-expression':{cue:'□は同じ一組分がいくつあるか。全部の数を一組の数で分けてみよう。',frames:[["4×□＝28","４こ入りの枠が何組あるかを探します。"],["28こを４こずつの枠に分ける","全部の28こから、一組ずつ取ります。"],["28÷4＝7 ／ 4×7＝28","□に７を戻して元の式を確かめます。"]]},
 'tb-x3-diagram-expression':{cue:'全体のテープのうち、わかっている側に印を付け、残った側を求めよう。',frames:[["【わかる11m】【 □ m 】 全体17m","17mは右側だけの長さではありません。"],["全体17m から左の11mを外す","残った右側が□です。"],["17−11＝6m","11mと6mをつなげて17mに戻ります。"]]},
 'c-same':{cue:'分母が同じなら、同じ大きさの小片が何こあるか合わせよう。',step:'fraction-three/7',frames:[["1/7 ＋ 2/7","一枚の帯を７等分し、そのうちの一片を使います。"],["■ ＋ ■■","同じ大きさの小片を一つずつ寄せます。"],["3/7","集まったのは３こ。一片の大きさが七分の一なので、分母は７のままです。"]]},
 'c-unit':{cue:'全体を何等分したかを下、集めた小片の数を上に書こう。',step:'fraction-three/2',frames:[["一枚の帯 → 同じ大きさの４片","一片を指します。これが四分の一。"],["■ ■ ■ □","その一片を３こ集めます。"],["3/4","４等分の「４」と、３片の「３」を別々に読みます。"]]},
 's3-dec-add':{cue:'小数点をそろえて、一の位と0.1の位を別々に足そう。',step:'decimal-add-sub/2',frames:[["12.7＋1.6","一の位を上下でそろえ、0.1の位もそろえます。"],["７片＋６片＝13片","0.1が10こで１になるので、１を一の位に移します。"],["12.7＋1.6＝14.3","一の数と、残った0.1が３こです。"]]},
 's3-dec-sub':{cue:'0.1の位が足りないときは、一の位の１を0.1の10こに分けよう。',step:'decimal-add-sub/4',frames:[["14.2−1.8","0.1が２こしかなく８こ取れません。"],["14→13と、0.1の２こ→12こ","一の位から１をほどきます。"],["13−1＝12 ／ 12−8＝4","整数部分が12、0.1が４こなので12.4です。"]]},
 's3-dec-unit':{cue:'0.1を十こずつまとめよう。できた「１」の数と、ばらの0.1の数を書くよ。',step:'decimal-add-sub/2',frames:[["0.1 の札が 54枚","同じ札を十枚ずつ重ねます。"],["【10枚】×５山＋４枚","十枚の山一つが１です。"],["5.4","１が５つ、0.1が４こです。"]]},
 'tb-f3-dec-frac-tenth':{cue:'十分の一の小片を、分数と小数の二つの呼び方で読もう。',frames:[["１を 10 等分した帯","一マスが1/10で、小数では0.1です。"],["■ ■ ■ ■ ■ □ □ □ □ □","同じ一マスを５こ取ります。"],["5/10＝0.5","どちらの表記も同じ５マス分を表します。"]]},
 'tb-f3-dec-meaning':{cue:'1Lの線を十に分けた、一つ分が0.1L。水面までの区間を数えよう。',frames:[["１ L の計量容器","満水までを十の同じ目盛りに分けます。"],["一目盛り：１ L の 1/10","小数で0.1L分です。"],["７目盛りまで → 0.7 L","目盛り線の本数ではなく、底から水面までの区間を数えました。"]]},
 'tb-f3-frac-comparable':{cue:'二本の帯を同じ長さ・同じ分け方にそろえ、色がはみ出す区間の数を数えよう。',step:'fraction-three/6',frames:[["■ ■ ■ ■ □ □ □ □","上の帯は８等分の４片です。"],["■ ■ □ □ □ □ □ □","下の帯は同じ８等分の２片。左はしをそろえます。"],["色の差は２片 → 2/8","一片の大きさは共通なので、差も８分のいくつで表します。"]]},
 'tb-f3-frac-meaning':{cue:'１mを同じ長さに何等分したか見て、そのうち取った小片を数えよう。',step:'fraction-three/2',frames:[["１ mのひも → 同じ長さの７片","小片一つは七分の一mです。"],["■■■□□□□","その小片を３つ選びます。"],["3/7 m","「全体の何等分か」と「何こ集めたか」を分数に入れます。"]]},
 's3-elapsed':{cue:'時をまたぐときは、次のちょうどの時で区切ろう。前と後の分をたそう。',step:'time-calc/3',frames:[["8:48 ── 9:00 ── 9:15","時計の９時ちょうどに印をつけます。"],["8:48→9:00 は12分 ／ 9:00→9:15 は15分","二つの区間を別々に読みます。"],["12＋15＝27分","時こくの数字そのものではなく、二つの間隔を足します。"]]},
 's3-km':{cue:'kmを1000mずつのまとまりに直して、残りのmを足そう。',frames:[["2 km と 35 m","大きな区間と残りの距離を分けます。"],["【1000m】【1000m】＋ 35m","2kmを2つの1000mに置き換えます。"],["2035 m","mどうしなら、そのまま足せます。"]]},
 's3-seconds':{cue:'１分は60秒。分の数だけ60秒を並べ、余った秒を足そう。',step:'time-calc/9',frames:[["2分 57秒","秒に直すのは、分の部分です。"],["【60秒】【60秒】＋57秒","１分ずつを60秒に置き換えます。"],["177秒","同じ秒の単位で合わせます。"]]},
 's3-tick-step':{cue:'目盛り線の本数ではなく、線と線の「間」を何つ通るかを数えよう。',step:'large-number/5',frames:[["10 ├──┼──┼──┤ 25","両端の値の差を見ます。"],["15を３区間で等しく分ける","線は４本でも、間は３つです。"],["15÷3＝5","一つの区間で５ずつ増えます。"]]},
 's3-tick-value':{cue:'左端の値を出発点にして、一目盛りずつ同じ数を足そう。',frames:[["12 ├──┼──┼──▲","出発点は０ではなく12です。"],["12 → 16 → 20 → 24","一目盛り４ずつ、右へ３区間進みます。"],["12＋4×3＝24","出発点の12も答えに含めます。"]]},
 's3-tick-visual':{cue:'両端の差を間の数で分け、それから左から印までをたどろう。',step:'large-number/5',frames:[["10 ├──┼──▲──┤ 25","両端の差は15、間は三つ。"],["10 → 15 → 20 → 25","一つの間は５ずつです。"],["▲は20","左の10から二つ右へ進んだ場所を読みました。"]]},
 's3-weight':{cue:'kgを1000gずつに替えてから、元のgと合わせよう。',step:'weight/6',frames:[["2kg と 37g","まずkgのところだけを見ます。"],["【1000g】【1000g】＋37g","二つの大きなまとまりをgに直します。"],["2037g","残りの37gをたして、gで答えます。"]]},
 'tb-me3-length-measure':{cue:'棒が０から始まっていないときは、右の目盛りから左の目盛りをひこう。',frames:[["3cm ├─────┤ 11cm","棒の左端は３、右端は11です。"],["棒があるのは３から１１まで","棒のない０から３までは数えません。"],["11−3＝8cm","二つの端の差が棒の長さです。"]]},
 'tb-me3-metric-prefix':{cue:'キロは1000まとまり。mが1000集まると1kmだよ。',step:'g3-metric-compare/1',frames:[["1000 m の道を一本にまとめる","大きくまとめて１kmと呼びます。"],["【1000m】を２本分","1kmを２つ並べます。"],["2km＝2000m","キロの数と、細かい単位での数を区別します。"]]},
 'tb-me3-metric-structure':{cue:'何を測る量か先に見よう。重さなら同じ「g」どうしで考えよう。',step:'g3-metric-compare/1',frames:[["【1000 g】→【1 kg】","重さの、大きい単位への交換です。"],["【1 kg】【1 kg】","同じ1000gのまとまりが二つ。"],["2kg＝2000g","長さのmや、かさのLと混ぜず、重さのgで表します。"]]},
 'tb-me3-weight-measure':{cue:'左の値から出発し、一目盛りの重さを、印までの区間数だけ足そう。',step:'weight/8',frames:[["15g ├──┼──▲","左は15g、一区間は５gです。"],["15 → 20 → 25g","印は２区間右にあります。"],["15＋5×2＝25g","０から数え直さず、左の15gを含めます。"]]},
 'b-basic':{cue:'わる数の段で、全部の数になるかけ算を探そう。',step:'division/8',frames:[["42 ÷ 6","６をいくつ集めれば42でしょう。"],["6×6＝36 → 6×7＝42","九九の６の段を一つずつ進みます。"],["42 ÷ 6＝7","42に届いた７が商です。"]]},
 'b-ceiling':{cue:'いっぱいになった車を数えたあと、残った人も乗る車が必要か確かめよう。',step:'division-remainder/5',frames:[["13人を１台に4人まで","４人そろうたびに一台を使います。"],["【４】【４】【４】残り１人","満員の車は３台です。"],["３台＋あと１台＝４台","残った一人も乗るので、もう一台を使います。"]]},
 'b-group':{cue:'一袋分の個数を先に決めよう。同じ個数を入れ終えた袋を数えよう。',step:'division/4',frames:[["18この木の実 ／ 一袋３こ","３こ入るごとに袋を一つ横へ移します。"],["【３】【３】【３】【３】【３】【３】","３こずつ入った袋が６つできました。"],["18÷3＝6袋","わる数は一袋分、答えは袋の数です。"]]},
 'b-inverse':{cue:'かける数の段を読もう。右の数になるときの、かける回数を見つけよう。',step:'division/9',frames:[["8×□＝56","８をいくつ集めるか分かりません。"],["８の段：… ８×６、８×７","８の段の積を一つずつ見ます。"],["56÷8＝7","積から、８をかけた回数７に戻れます。"]]},
 'b-one':{cue:'「一つずつ」のときは、もの一つと入れもの一つが組だよ。',step:'division/7',frames:[["札：① ② ③ ④ ⑤","札を一枚ずつ封筒に入れます。"],["封筒：【①】【②】【③】【④】【⑤】","一枚に一つの封筒を使いました。"],["5÷1＝5","一つずつなので、ものと入れものの数は同じです。"]]},
 'b-quotient':{cue:'決めた数が入った組だけを先に数えよう。残ったばらは商に入れないよ。',step:'division-remainder/1',frames:[["23本を１束に５本ずつ","５本そろうたびに束を作ります。"],["【５】【５】【５】【５】＋ ●●●","５本入った束を数えます。"],["商は４","３本は余り。満たない束を商に含めません。"]]},
 'b-remainder':{cue:'商×わる数は組に入った分。全部からそれをひいた分を数えよう。',step:'division-remainder/3',frames:[["19この玉を６こずつ","６こずつの組を作ると３組できます。"],["【６】【６】【６】｜ ●","組に入った数は18こです。"],["19−18＝1／あまり１","あまりが６こ未満なら、新しい組は作れません。"]]},
 'b-share':{cue:'配る相手を先に並べて、一人ずつに同じ回数だけ配ろう。',step:'division/1',frames:[["15この果物を３人へ","三人の場所を作り、一人に一つずつ置きます。"],["【🍎】【🍐】【🍊】 → さらに４周","種類が違っても、各人が受け取る個数は同じです。"],["15÷3＝5こ","答えは人の数ではなく、一人分の５こです。"]]},
 'b-zero':{cue:'はじめの数が０なら、配る物がないよ。配り先の数とは区別しよう。',step:'division/7',frames:[["空の箱 → ４人へ","机の上に、配る物がありません。"],["【空】【空】【空】【空】","４人の場所を作っても、中身は増えません。"],["0÷4＝0","一人に配れる数は０です。"]]},
 's3-mul-carry':{cue:'一の積に含まれる十の束だけを、十の位の上へうつそう。',step:'written-multiply/3',frames:[["136×4 の一の位","６こずつ４組のばらを集めます。"],["6×4＝24＝２十と４一","10こごとに束を二つ作ります。"],["十の位へ２、一の位に４","繰り上がりは、うつした２束です。"]]},
 's3-mul-column':{cue:'位をそろえ、一の位からかけよう。繰り上げた束は次の位に足そう。',step:'written-multiply/5',frames:[["126×3 ／ まず 6×3","一の位で18こ。一に８、十へ１。"],["十は 2×3＋1＝7","六つの束と、うつした一束を合わせます。"],["百は 1×3＝3 → 378","百・十・一を順に並べて読みます。"]]},
 's3-mul-ones-product':{cue:'いまは一の位の数字だけを見よう。一の積と、答え欄に書く数字を区別しよう。',step:'written-multiply/2',frames:[["124×6 ／ 一の位だけ","十と百の数字をいったんよけて見ます。"],["４こずつ６組","ばらは全部で24こです。"],["一の積は24","一の位へ４を書くのは、その次の作業です。"]]},
 's3-mul-tens-value':{cue:'十の位の積に、一から繰り上げた束を足そう。',step:'written-multiply/4',frames:[["148×3／一から２束","８×３は24なので、十の位へ２束を渡します。"],["４十×３＝12十","十の位の数字４にも３をかけます。"],["12＋2＝14十","足した値は14。位に書く作業では、ここから百へ１を渡します。"]]},
 's3-mul-write':{cue:'一の積を十の束とばらに分け、ばらの数だけを一の位に書こう。',step:'written-multiply/3',frames:[["129×2／９×２＝18","一の積は18こです。"],["【10】と ●●●●●●●●","束を十の位へ動かします。"],["一の位：８","答えの一の位には、動かさず残した８を書きます。"]]},
 's3-mul-two':{cue:'かける数の一の位と十の位で、別々に一行ずつ書こう。',step:'written-multiply/6',frames:[["42×13＝42×（10＋3）","かける数を十と一に分けます。"],["42×3＝126 ／ 42×10＝420","一行目の126と、十のまとまりで作る420を位ごとにそろえます。"],["126＋420＝546","二行を足すと全部の積です。"]]},
 's3-large':{cue:'「１万」が何こあるかを先に読もう。一万ずつ束を置こう。',step:'large-number/1',frames:[["【１万】×100","１万の札を10枚ずつ、10組置きます。"],["10組の札の束 → 100万","一万が100こ集まりました。"],["1,000,000","万のまとまりを残して数字に書きます。"]]},
 's3-times10':{cue:'数字を構成する量を10倍すると、それぞれ左の位にうつるよ。',frames:[["104＝100＋4","百と一に分けます。"],["100→1000 ／ 4→40","それぞれを10倍します。"],["104×10＝1040","変わった位を埋め、なくなった一の位には０を書きます。"]]},
 'tb-n3-hundred-million':{cue:'「万」の単位を保ったまま、1000万を何こ足すか見よう。',step:'large-number/3',frames:[["【1000万】×11","まず、1000万を10こまとめます。"],["10こ → 1億 ／ まだ1こ","残りは1000万です。"],["1億1000万＝11000万","すべて「万」で答えると、万が11000こです。"]]},
 'tb-o3-addsub-large':{cue:'同じ位どうしを縦にそろえよう。10まいになった位を一つ左へ交換しよう。',step:'written/3',frames:[["千｜百｜十｜一 ／ 4700＋2800","千と百を、それぞれ同じ列に置きます。"],["７百＋８百＝15百","百10枚を、千１枚に交換します。"],["4千＋2千＋1千と5百＝7500","交換した千も足して合計を読みます。"]]},
 'tb-o3-distributive':{cue:'かっこの中の二つに同じ数をかけて、できた二つの積を足そう。',step:'multiply/6',frames:[["４組の箱：一箱に６こ＋２こ","赤６こと青２こを、同じ箱で４組用意します。"],["赤 4×6＝24 ／ 青 4×2＝8","色を分けて数えても、一つの色に同じ４組があります。"],["24＋8＝32","二つの色の数を合わせると、全部で32こです。"]]},
 'tb-o3-estimate':{cue:'計算前に、近い十のまとまりへ直した数を確認しよう。',frames:[["31×７を見積もる","31が近い十のまとまりは30です。"],["31 → 30、７はそのまま","一組分だけをまるめます。"],["30×7＝約210","ぴったりではなく、およその数です。"]]},
 'tb-o3-soroban':{cue:'梁に付いた玉だけ読もう。上の玉は５、下の玉は一つで１。',step:'soroban-g3/1',frames:[["一の位：上の玉１こ、下の玉３こが梁についている","梁が、上の段と下の段の境目です。"],["上の１こ → ５、下の３こ → ３","離れている玉は数えません。"],["5＋3＝8","一の位の答えは８です。"]]},
 's2-capacity-add':{step:'water/4',cue:'水を合わせる前に、Lの分もdLに直そう。同じ単位の杯だけを足そう。',frames:[['1L 4dL　と　2L 7dL','二つの入れものに同じ計量カップを使います。'],['14dL　＋　27dL','1Lは10dL。どちらも小さい単位にそろえます。'],['14＋27＝41dL','同じカップの杯数を足します。']]},
 's2-capacity-sub':{step:'water/5',cue:'引く方も引かれる方もdLにそろえよう。Lの数字とdLの数字を別の単位のまま引かないよ。',frames:[['3L 2dL　から　1L 7dL','3Lの大きいまとまりを30dLにほどきます。'],['32dL　−　17dL','取る方も、小さい同じカップの17杯分に直します。'],['32−17＝15dL','残った15杯分が答えです。']]},
 's2-capacity-dl':{step:'water/1',cue:'1Lを10dLのまとまりとして数え、残りのdLを足そう。',frames:[['1Lの入れもの ＋ 3dL','まず大きい入れものを見ます。'],['1L → 1dLずつ 10杯','大きい入れもの１つを、小さいカップ10杯に置き換えます。'],['10dL＋3dL＝13dL','小さいカップで13杯分です。']]},
 's2-capacity-ml':{step:'water/3',cue:'1Lの分を1000mLにして、すでにmLで書いてある分だけをそのまま足そう。',frames:[['2L　と　135mL','二種類の単位を見分けます。'],['【1000mL】【1000mL】 ＋ 135mL','2Lの方だけをmLに直します。'],['2000＋135＝2135mL','同じ単位になったら足します。']]},
 's2-length':{step:'review/4',cue:'cmの区間を先に区切ろう。1cmの中の小さな10区間をmmとして数えよう。',frames:[['0 ───── 1cm ───── 2cm ──','2cmと、その先２mmを考えます。'],['10mm ｜ 10mm ｜ 2mm','cmの間には、同じ小さい区間が10こずつあります。'],['2cm 2mm＝22mm','大きい２区間を20mmにしてから足します。']]},
 's2-time':{step:'review/5',cue:'１時間ぶんは60分。時間の数だけ60分のまとまりを作り、残りの分を足そう。',frames:[['1時間 ｜ 17分','大きい時間のまとまりと残りの分を分けます。'],['【60分】 ＋ 17分','時計を一周する分が60分です。'],['77分','60分と17分を合わせます。']]},
 'tb-d2-table-graph':{cue:'表の一行の数を絵の一列に写そう。列と列の数が対応してから全部を数えよう。',frames:[['表：本 １ ｜ はさみ ３','項目ごとに一行ずつ見ます。'],['本：■\nはさみ：■■■','品物の数を、印一つずつに写します。'],['１＋３＝４','印の全部を数えると４こです。']]},
 'tb-f2-simple-frac':{step:'fraction/4',cue:'全体を同じ大きさのいくつに分けたか見よう。分けた数を下、一つ分なので上を１にするよ。',frames:[['▭','一本のテープを全体にします。'],['□ □ □ □ □ □ □','同じ長さの７つの部分に分けます。'],['■ □ □ □ □ □ □ ／ 1/7','全体を７等分したうちの一つ分です。']]},
 'tb-g2-box-shape':{cue:'箱の面を上と下、前と後ろ、左と右の組にしよう。見えない面も一度ずつ数えよう。',frames:[['箱Ａ　箱Ｂ　箱Ｃ　箱Ｄ　箱Ｅ','同じ形の箱だけを集めます。'],['上↔下　前↔後　左↔右','一つの箱に、向かい合う面が３組あります。'],['6＋6＋6＋6＋6＝30面','一つを６面と数え、五つの箱で30面です。']]},
 'tb-g2-elements':{cue:'三角の角だけに指で印を付け、辺と混ぜないように数えよう。',frames:[['△ △ △ △ △ △ △','三角の紙を重ねずに７枚並べます。'],['１枚：上の角１、下の角２','三角の向きが違っても角は３つ。'],['３つずつの組','一枚ずつ３つの角を数えてから、紙の枚数分を合わせます。']]},
 'tb-g2-rect-square-righttri':{cue:'まず直角の数を見よう。四つとも直角なら、辺の長さが四つとも同じか調べよう。',frames:[['▭　たて１cm、横３cm','厚紙の角を当て、四つの角が直角かを見ます。'],['四つの角を確認 → 四つの辺を測る','角の形がそろった後で、辺を比べます。'],['1cm と 3cm はちがう → 長方形','四つの角が直角でも、四辺が同じ長さの正方形とは区別できます。']]},
 'tb-g2-tri-quad':{cue:'向きや大きさは気にせず、ふちのまっすぐな線を一周して数えよう。',frames:[['⬠','例として五角形のふちをたどります。'],['角から角までで１本','細長い辺も短い辺も、１本ずつです。'],['一周すると５本','名前を決めるときは、同じように辺の本数を見ます。']]},
 'tb-m-iteration':{cue:'同じ長さのテープを、すき間を空けず端と端でつなごう。一つの長さを本数ぶん足そう。',frames:[['【3cm】 【3cm】 【3cm】','同じ３cmのテープを三本用意します。'],['0 ─ 3 ─ 6 ─ 9','端を重ねずつなぎ、つなぎ目までを順によみます。'],['3＋3＋3＝9cm','最後の端までの長さは９cmです。']]},
 'tb-me2-estimate-unit':{cue:'その物が、爪ほど・指ほど・人の高さほどのどれに近いか思い出そう。',frames:[['身近な大きさ：点・指・教室','使う物の大きさを思いうかべます。'],['紙一枚の厚さ ／ 手の幅 ／ 教室の幅','厚さは小さく、教室は歩けるほど広い。'],['mm ／ cm ／ m','大きさの似た例を一つ選んで、単位を決めます。']]},
 'tb-me2-length-unit':{cue:'1cmの両端を見つけよう。途中の線の本数ではなく、小さい間隔を数えよう。',frames:[['0 ｜・｜・｜・｜・｜・｜・｜・｜・｜・｜・｜ 1cm','大きい１区間の中に小さな区切りがあります。'],['0 から 1cm の間を十に分ける','端の線を含めた本数ではなく、線と線の間を数えます。'],['小さい一区間：1mm','1cmとmmの関係を、その区間の数から考えます。']]},
 's2-kuku':{step:'kuku/5',cue:'何の段か見て、一つ分ずつ増やそう。前の答えに一つ分を足すと次の答えだよ。',frames:[['●●●● ｜ ●●●●','４の段。２組で８こです。'],['●●●● ｜ ●●●● ｜ ●●●●','もう１組増やすと４こ増えます。'],['4×3＝8＋4＝12','一つ分の４は同じで、組だけが増えます。']]},
 'tb-o2-mul-meaning':{step:'kuku/1',cue:'袋を一つ選んで何こ入っているか数えよう。その袋がいくつあるか、次に数えよう。',frames:[['袋A【🍎🍐🍊】　袋B【🍌🍓🍇】','くだものの種類は違っても、一袋３こずつです。'],['３こ ｜ ３こ','同じ個数の袋が２つあります。'],['3×2＝6','一袋分の３を２回合わせると６こです。']]},
 'tb-o2-mul-expression':{step:'kuku/1',cue:'「ずつ」の数を×の左、皿の数を×の右に置こう。',frames:[['皿【●●●】　皿【●●●】　皿【●●●】　皿【●●●】','一皿に３こ、皿が４まいです。'],['一皿３こ × ４まい','皿が増えても、一皿分の３はそのまま。'],['3×4','右の４は、皿の枚数を表しています。']]},
 'tb-o2-mul-properties':{step:'kuku/2',cue:'新しく増えた皿を見よう。その皿にのっている分が増えた数だよ。',frames:[['●●● ｜ ●●●','一皿３こで２皿です。'],['●●● ｜ ●●● ｜【●●●】','３皿目だけを加えます。'],['3×3 − 3×2＝3','差は、新しく増えた皿１まい分の３こです。']]},
 'tb-o2-mul-exchange':{step:'multiply/4',cue:'点を並べて、横一列と縦一列を別々に囲もう。囲む向きが変わっても点は動かさないよ。',frames:[['●●●●\n●●●●','横４こが２列です。'],['横で４こずつ → 縦で２こずつ','今度は縦に囲むと、２こが４列です。'],['4×2＝2×4＝8','点を足し引きしていないので、どちらで数えても８こです。']]},
 'tb-o2-tens-mul':{step:'multiply/8',cue:'何十を十の束に直そう。一組の束を数え、組の数だけ集めよう。',frames:[['30こ＝【10】【10】【10】','一組に、十の束が３つです。'],['３束と３束と３束','同じ組を３つ並べます。'],['30×3＝90','束が９つで、ばらに直せば90こです。']]},
 'tb-m-equalgroups':{cue:'一つの袋にある数がどれも同じか見よう。同じなら一袋分を袋の数だけ足そう。',frames:[['袋A【●●】　袋B【●●】　袋C【●●】','どの袋にも２こずつ入っています。'],['2 ＋ 2 ＋ 2','袋を一つ開けるたびに２こ足します。'],['2×3＝6','全部で６こ。同じ数なので、かけ算でも表せます。']]},
 'tb-m-unitize':{cue:'束を一つ開いた中身と、束そのものの個数を分けて数えよう。',frames:[['【棒３本】　【棒３本】　【棒３本】','一つにしばった束が３つあります。'],['１束 → │││','一本ずつに直すには、一束を３本と数えます。'],['３束 → ３本ずつ → ９本','束の「３」と、ばらの「９」は数えているものが違います。']]},
 'tb-r2-product-view':{cue:'九九の表で同じ段のまま、右となりへ一つ進もう。増えた数を二つの積でくらべよう。',frames:[['４の段：4×3＝12','４の段の列を見ます。'],['右となり：4×4＝16','段はそのままで、組が３から４になりました。'],['16−12＝4','となりとの差は、４の段の一つ分です。']]},
 'tb-x2-mul-expression-read':{cue:'×の左を「一つに何こ」、右を「何組」に言いかえよう。',frames:[['5×3','左の５と、右の３を別々に読んでみます。'],['【５こ】 【５こ】 【５こ】','５こずつの組を、３組描きます。'],['５こずつ、３組','□を聞かれたら、どちらが一つ分でどちらが組の数か確かめます。']]},
 'tb-x2-parens-box':{cue:'かっこの中から足して、一つの数にしよう。□は全体までに足りない分だよ。',frames:[['(2＋4)＋□＝9','かっこの中に２こと４こがあります。'],['【６こ】＋□＝９こ','先にかっこの６こをひとまとまりにします。'],['６から９へ：７、８、９','あと３こなので、□は３です。']]},
 'tb-x2-word-op-choice':{cue:'袋ごとに同じ数が入っているか確かめよう。同じなら「一袋分×袋の数」の式をさがそう。',frames:[['【●●●】 【●●●】 【●●●】 【●●●】','一袋３こで４袋です。'],['3＋3＋3＋3','足し算なら３を４回使います。'],['3×4','一袋分を４回集めるので、このかけ算を選びます。']]},
 's2-add-column':{step:'prep/2',cue:'同じ位を上下にそろえ、一の位から足そう。10こになったら十の位へ１束を移そう。',frames:[['十｜一\n 2｜8\n＋1｜5','十と一を、それぞれ同じ列にそろえます。'],['8＋5＝13\n10→十の位 ／ 3→一の位','13のうち10を一束にして十へ移します。'],['(2＋1＋1)十と3一＝43','十の列には移した１束も足します。']]},
 's2-sub-column':{step:'strategy/4',cue:'一の位が足りないときは、十の束を一つほどいてから引こう。',frames:[['十｜一\n 4｜2\n−1｜7','一の列の２こから７こは取れません。'],['3十｜12一','十の束一つをほどくと、一の列は12こです。'],['3−1＝2十 ／ 12−7＝5一','残った十が２束、一が５こなので25です。']]},
 's2-four-digit':{step:'place4/3',cue:'千・百・十・一の欄を作り、ない位にも０を書こう。',frames:[['【千】 【千】　 【百】　 ●●●','千２、百１、十の束なし、一３を並べます。'],['千｜百｜十｜一\n 2｜ 1｜ 0｜ 3','空いている十の欄に０を残します。'],['2000＋100＋3＝2103','千から一まで左から読みます。']]},
 's2-place':{cue:'百・十・一の３つの欄に数字を置こう。百の右となりが十だよ。',frames:[['【100】×2　【10】×4　●','百は２、十は４、一は１。'],['百｜十｜一\n 2｜ 4｜ 1','束を数える場所ごとに数字を置きます。'],['200＋40＋1＝241','百、十、一の数字を続けて読みます。']]},
 'tb-n2-unit-ten-hundred-thousand':{step:'place4/1',cue:'大きいまとまりを、小さいまとまりでぴったり埋めよう。何こで一つ交換できるか数えよう。',frames:[['【百】×5　【百】×5','百の板を二列に、５枚ずつ置きます。'],['【百】×10 → 【千】','10枚まとめて千のまとまり一つと交換します。'],['3000＝【百】×30','千が３つなら、百は10枚ずつ３組です。']]},
 'tb-n2-relative':{cue:'大きい数を百ずつ区切って、百の段を何回進むか数えよう。',frames:[['0 ─ 100 ─ 200 ─ 300 ─ 400','同じ幅の100を順に置きます。'],['①　②　③　④','0から400までに100ずつ４回進みます。'],['400＝100が４こ分','数字の見た目ではなく、まとまりの個数を答えます。']]},
 'tb-n2-classify-number':{cue:'一の位を聞かれたら、数字カードの右はしだけに指を置こう。',frames:[['24　50　83','同じ場所の数字だけを比べます。'],['2【4】　5【0】　8【3】','右はしを一つずつ見ます。'],['【50】','右の数字が０なのは50です。']]},
 'tb-n2-add-estimate':{cue:'二つの数をそれぞれ近い十に直して、その十どうしを足そう。',frames:[['32　／　51','一の位に注目します。'],['32 → 30　／　51 → 50','二つを別々に近い十へ寄せます。'],['30＋50＝80','だいたい80。元の数を正確に足した答えとは区別します。']]},
 'tb-n2-group-count-strategy':{cue:'同じ個数のかたまりに線を引こう。一つ分ずつまとめて数えよう。',frames:[['● ● ●　● ● ●　● ● ●','ばらばらに数える代わりに、３こずつ囲みます。'],['【●●●】【●●●】【●●●】','囲みを通るたびに、３つ分を数えます。'],['3 → 6 → 9','３こずつ３組なので全部で９こです。']]},
 'tb-o2-add-assoc':{step:'strategy/7',cue:'かっこの中を先に足そう。かっこの位置が動いても、三つの数は同じまま。',frames:[['(2＋3)＋7　と　2＋(3＋7)','同じ３つの数です。先にまとめる組を見ます。'],['5＋7　と　2＋10','くっつける組を変えました。'],['12　と　12','先にまとめる組を変えても、全部の数は同じです。']]},
 'tb-o2-add-exchange':{cue:'二つのまとまりを丸ごと入れ替えよう。中の数を増やしたり取ったりしないよ。',frames:[['●●　＋　■■■■■','２こと５こを置きます。'],['■■■■■　＋　●●','二つのかたまりをそのまま入れ替えます。'],['2＋5＝5＋2＝7','順番を変えても全部で７こです。']]},
 'tb-o2-addsub-3simple':{cue:'百の束が何こあるか見よう。同じ大きさの束どうしを足したり引いたりしよう。',frames:[['【百】 【百】 【百】 【百】 ＋ 【百】','400と100を、百の板に直します。'],['【百】 【百】 【百】 【百】 【百】','板を合わせて５枚です。'],['400＋100＝500','百の板５枚なので500です。']]},
 'tb-o2-addsub-properties':{cue:'足した数をもう一度見よう。合計から、その分だけ取りのぞこう。',frames:[['●●●　＋　■■','３こに２こを足します。'],['●●●■■　→　■■を取る','後から足した２こだけを外します。'],['5−2＝3','はじめの３こに戻ります。']]},
 'a-basic':{cue:'最初の数だけ丸を置こう。次の数だけ丸を足し、全部を数えよう。',
   frames:[['● ● ●　　○ ○','３こと、あとから入れる２こ。'],['● ● ● ○ ○','二つのまとまりを一緒にします。'],['3 ＋ 2 ＝ 5','合わせて５こです。']]},
 'as-sub-basic':{cue:'最初の数だけ置こう。右から引く数だけ取り、残った丸を数えよう。',
   frames:[['● ● ● ● ●','５こを置きます。'],['● ● ● ｜ × ×','右の２こを取りのぞきます。'],['5 − 2 ＝ 3','残っている丸は３こです。']]},
 'as-sub-ten':{cue:'10ますを全部うめよう。引く数だけ、右はしから消そう。',
   frames:[['● ● ● ● ●\n● ● ● ● ●','はじめは、10のわくがいっぱいです。'],['● ● ● ● ●\n● ● × × ×','右の３こを消します。'],['10 − 3 ＝ 7','残った５こと２こで７こです。']]},
 's1-compare':{cue:'数のならびで二つの数の場所を探そう。右のほうの数が大きいよ。同じ場所なら同じ数。',
   frames:[['0 — 1 — 2 — 3 — 4 — 5','数を小さい方から並べます。'],['0 — 1 — ② — 3 — ④ — 5','２と４の場所に印をつけます。'],['2 ＜ 4','４は２より右。だから４のほうが大きいです。']]},
 's1-group-visual':{cue:"全部を聞かれたら、丸と四角のどちらも数えよう。さいごに言った数が全部の数。",frames:[["🍎 🍎 🍎","同じりんごを一つずつ数えると、３こです。"],["大🍎　小🍎　小🍎","大きさが違っても、りんごは１こずつ。やはり３こです。"],["🍎  🍌 🍐　 🍓","今度は「くだものは何こ」。りんごもバナナも仲間なので、全部で４こです。"]]},
 's1-order':{cue:'聞かれた数に指を置こう。すぐ後なら、右へちょうど一つ動こう。',
   frames:[['13 — 14 — 15 — 16','15のすぐ後をさがします。'],['14 — ⑮ → 16','15から右へ一つだけ動きます。'],['15 の すぐ後は 16','一つ右の16で止まります。']]},
 's1-three-add':{cue:'左の二つをいったん合わせよう。その数に、さいごのまとまりを足そう。',
   frames:[['● ● ｜ ▲ ▲ ▲ ｜ ■','２こ・３こ・１このまとまりです。'],['● ● ▲ ▲ ▲ ｜ ■\n2 ＋ 3 ＝ 5','まず左の二つを合わせて５こ。さいごの１こは外に置きます。'],['5 ＋ 1 ＝ 6','さいごの１こを足すと６こです。']]},
 'tb-n1-three-digit-simple':{cue:'100のまとまりを残し、ばらを一つずつ足そう。ばらが十にならないときは一のくらいだけが変わるよ。',
   frames:[['【100】 【100】　● ● ●','100のまとまりが二つと、ばらが３こです。'],['百：２ ／ 十：０ ／ 一：３','百の場所と一の場所を分けて置きます。'],['200 ＋ 3 ＝ 203','百が二つで200。ばらの３を合わせると203です。']]},
 'tb-n1-two-digit':{cue:'十の束を十の位に置き、ばらを一の位に置こう。それぞれの場所に数を書こう。',
   frames:[['【10】　● ● ● ●','10の束が一つ、ばらは４こ。'],['十：１ ／ 一：４','束の数１を十の位へ。ばらの４を一の位へ。'],['10 ＋ 4 ＝ 14','十の位から順に読んで14です。']]},
 'tb-o1-addsub-2digit-simple':{cue:'10の束を数えよう。＋なら束を足し、−なら束を取る。最後に束の数を十の数に戻そう。',
   frames:[['【10】 【10】 【10】 【10】','40は十の束が４つ。ここへ10を足します。'],['【10】 【10】 【10】 【10】 ＋ 【10】','十の束を一つ足すと、束が５つになります。'],['40 ＋ 10 ＝ 50','十の束５つなので50です。']]},
 'tb-d1-picture':{cue:'上の丸を数えたら、その続きから下の四角を数えよう。上下をどちらも数えよう。',
   frames:[['上：●\n下：■■■','絵の列を上と下に分けて見ます。'],['上：①\n下：②③④','下を１から数え直さず、上の続きから数えます。'],['1 ＋ 3 ＝ 4','二つの列を合わせると４こです。']]},
 'tb-m-conservation':{cue:'並べ方が変わったら、増やしたか取ったかを先に見よう。動かしただけのときも数え直せるよ。',
   frames:[['●●●●●●●●','ビーズは８こ。全部に名前をつけるつもりで見ます。'],['● ● ● ● ● ● ● ●','一つずつ横にずらしました。一つも足したり取ったりしていません。'],['同じ８こ　→　１こ足すと９こ','広がり方と個数はべつ。足したときはじめて個数が変わります。']]},
 'tb-m-partwhole':{cue:'全部の数だけ場所を作ろう。左に置いた数をそこから分け、右に残る場所を数えよう。',
   frames:[['全部：● ● ●','全部が３こ入るわくを作ります。'],['左：● ｜ 右：● ●','左に置く１こを分けます。'],['3 − 1 ＝ 2','左に入らなかった２こが右にあります。']]},
 'tb-x1-picture-to-expression':{cue:'一つ目のまとまりの数、つぎのまとまりの数を見よう。合わせるので、二つの数に「＋」をはさもう。',
   frames:[['赤：◆　青：●●●','赤い飾りが１こ、青い飾りが３こ。'],['◆ ＋ ●●●','二つを同じ箱に入れます。だから「＋」です。'],['1 ＋ 3 ＝ 4','「１と３を合わせると４」を式で書けます。']]},
 'tb-x1-read-expression':{cue:'「＋」の左と右の数に、それぞれ何が当たるか見よう。二つを合わせたのが答えだよ。',
   frames:[['1 ＋ 5','左が１、右が５。何を合わせるか、お話にしてみます。'],['かごにある ○　＋　今入れる ●●●●●','１この実があるかごに、５こ入れます。'],['かご：○●●●●●\n1 ＋ 5 ＝ 6','式が表していたのは、かごに入った全部の６こです。']]},
 'tb-g1-compose-decompose':{cue:'一まいごとに、向かい合う角を線で結ぼう。線の両側にできる三角を数えよう。',
   frames:[['□','四角い紙の、左上と右下の角を見ます。'],['◣◥','二つの角を結ぶ線で切ると、一まいから三角が２まい。'],['◣◥ ｜ ◣◥','別の紙でも同じ。２まい切ると三角が４まいです。']]},
 'tb-g1-position':{cue:'左はしを１ばん目にしよう。指す点も数えてから、その点より右の点を足そう。',
   frames:[['● ● ◎ ● ● ● ●','左から３ばん目を二重丸にします。'],['① ② ③ ｜ ● ● ● ●','二重丸も、左から数えた３この中に入れます。'],['3 ＋ 4 ＝ 7','３こと、二重丸より右の４こで、全部７こです。']]},
 'tb-g1-shape-features':{cue:'ふちを指でたどろう。まっすぐなところで辺、曲がり角でとまって見よう。',
   frames:[['⬡','六角形のふちを、角からたどります。'],['⬡　→　1・2・3・4・5・6','角から次の角まで、まっすぐな辺を一つずつ数えます。'],['⬡　には まっすぐな辺が６本','曲がった線を一周する形には、このような直線の辺はありません。']]},
 'tb-me1-arbitrary-unit':{cue:'ブロック一つの長さをそろえよう。つなぎ目を重ねず、空けず、左から一つずつ数えよう。',
   frames:[['■ ｜ ■ ■ ■','同じブロックで、１こ分と３こ分を作ります。'],['■ ■ ■ ■','端と端を重ねずにつなぎます。'],['① ② ③ ④','左から数えて、４こ分です。']]},
 'tb-me1-area-compare':{cue:'同じ大きさのますをすきまなく置こう。上下で組を作り、あまったますだけを数えよう。',
   frames:[['上：■■■■\n下：■','同じ正方形で、二つの広さをおおいます。'],['上：■｜■■■\n下：■｜','一まいずつ組にすると、上に３まい残ります。'],['上は ３まい分 広い','組ができた一まいは差に入れません。']]},
 'tb-me1-capacity-compare':{cue:'同じ小さな入れものですりきり一杯ずつ数えよう。二つの杯数を一つずつ対応させよう。',
   frames:[['上：🥛 🥛 🥛 🥛 🥛\n下：🥛','同じ小さなコップ何杯かに直します。'],['上：🥛 ｜ 🥛 🥛 🥛 🥛\n下：🥛 ｜','一杯ずつ組にして、そろった杯を外します。'],['差は ４杯分','上に残った４杯が、二つのかさの差です。']]},
 'tb-me1-clock':{cue:'長いはりの先が12か見よう。ちょうどの時は、短いはりの先の数字を読もう。',
   frames:[['長いはりを探す','ながいはりはどれか、はりの長さを見ます。'],['長いはり：12','長いはりが12なので、ちょうどの時です。'],['短いはりの数字を読む','短いはりが指している数字が、何時かを表します。']]},
 'tb-me1-direct-compare':{cue:'二本の左はしを同じ線に置こう。右はしが先まで届くほうを選び、その長さを数えよう。',
   frames:[['上：　■■■\n下：■■■■■','端がずれたままだと比べにくいね。'],['上：│■■■\n下：│■■■■■','左はしを同じ線にそろえます。'],['長い方：■■■■■','下のほうが右へ長く伸びています。下の長さは５こ分です。']]},
 'tb-me1-indirect-compare':{cue:'動かせないときは、ひもに左と右の端のしるしを書こう。ひものしるしをそろえて比べよう。',
   frames:[['棚 A：│──│\n棚 B：│──────│','離れた二つの棚は、並べられません。'],['ひも A：●──●\nひも B：●──────●','それぞれの端を、別々のひもに写します。'],['しるしの間：２ と ６\n6 − 2 ＝ 4','写した二本の左のしるしをそろえると、差は４こ分です。']]},
 'tb-me1-length-compare':{cue:'左はしをそろえ、短い棒の右はしに指を置こう。そこから長い棒の右はしまでを数えよう。',
   frames:[['上：│■■■■■■■\n下：│■','二本の左はしはそろっています。'],['上：│■｜■■■■■■\n下：│■｜','短い棒の右はしに線を入れると、はみ出した部分が見えます。'],['差：６こ分','長い棒ぜんぶではなく、はみ出した６こ分を数えます。']]},
 'tb-me1-quantity-attribute':{cue:'「端から端」「どれだけ入る」「すきまなくおおう」のどれを聞いているか探そう。',
   frames:[['📦','はこの大きさには、たしかめ方がいくつもあります。'],['ふちに沿う ↔ ／ 中へ入れる ↓ ／ 上をおおう ▦','同じ箱でも、見る場所と動きがちがいます。'],['↔ 端から端 ／ ↓ 入る量 ／ ▦ おおう面','いまの問題がたずねている動きを、自分で選びます。']]},
 's1-count-visual':{cue:'左はしの丸から、一つずつ指でおさえよう。数えた丸はとばして、さいごに言った数を書こう。',
   frames:[['● ● ● ● ●','左はしの丸から 1 と数えます。'],['① ② ③ ● ●','丸と数を一つずつ組にします。'],['① ② ③ ④ ⑤','さいごが 5。丸は 5こです。']]},
 's1-compare-visual':{cue:'上と下を左から一つずつ組にしよう。組にならない絵があるほうを見よう。',
   frames:[['● ● ● ●\n▲ ▲','上下を左でそろえます。'],['● ● ｜ ● ●\n▲ ▲ ｜','左の２組がぴったり合います。'],['● ● が のこる','上にだけ残りがあるので、上が多いです。']]},
 's1-match-visual':{cue:"くだものを数えるときは、種類や大きさが違っても、くだもの一つにお皿一まいを組にしよう。",frames:[["🍎 🍎 🍎 🍎 🍎\n○ ○ ○ ○","同じ大きさのりんごを等間隔に並べます。りんご一つにお皿一まい。４組でき、右の１こが残ります。"],["大🍎　小🍎　大🍎　小🍎　小🍎\n ○　　 ○　　 ○　　 ○","大きいりんごも小さいりんごも一つは１こ。お皿一まいずつにすると１こ残ります。"],["🍎 🍌　 🍐 🍓　 🍊 🍇 🍑 🍉 🍒\n○ ○　 ○ ○","数えるのは「くだもの」。種類や間の広さを変えても、４組できて残りは５こです。"]]},
 's1-tens':{cue:'束には10こ入っているよ。束の数を十のくらい、ばらを一のくらいに書こう。',
   frames:[['【10】 【10】 【10】   ● ●','10の束が３つ。ばらが２こあります。'],['十のくらい：３\n一のくらい：２','束の数とばらの数を別の場所に置きます。'],['30 ＋ 2 ＝ 32','30と２を合わせて32です。']]},
 'a-complement':{cue:'ますを10こ思いうかべて、ある数を左から入れよう。あいているますだけを数えよう。',
   frames:[['● ● ● ● ●\n● ◻ ◻ ◻ ◻','10このますに６こ置きます。'],['● ● ● ● ●\n● ＋ ＋ ＋ ＋','あいている４ますに１こずつ入れます。'],['6 ＋ 4 ＝ 10','６に４を合わせると10です。']]},
 'as-add-transfer':{cue:'はじめの数を10にするには、あと何こ？ あとの数から、その分だけ動かすつもりで考えよう。',
   frames:[['● ● ● ● ●\n● ● ● □ □    ＋ ▲ ▲ ▲ ▲ ▲','８このわくに２つ空きがあります。'],['● ● ● ● ●\n● ● ● ▲ ▲     ▲ ▲ ▲','５この方から２こを空きへ動かします。'],['8 ＋ 5 ＝ 10 ＋ 3 ＝ 13','わくに10こ、外に３こ。合わせて13です。']]},
 'as-sub-transfer':{cue:'10とばらに分けよう。10から引いたあと、よけておいたばらを足そう。',
   frames:[['【10】 ● ● ●','13を、10と３に分けます。７こ取ります。'],['【● ● ●】   ● ● ●','10から７こ取ると３こ。右の３こはそのままです。'],['13 − 7 ＝ 3 ＋ 3 ＝ 6','残った二つの分を合わせて６です。']]},
 'tb-n1-equal-share':{cue:'一人に１こずつ配って、ぐるっと一周しよう。余りがなくなったら、一人の分を数えよう。',
   frames:[['● ● ● ● ● ●   →   □ □ □','６こを３人で分けます。箱が一人ずつの場所です。'],['【●】 【●】 【●】   まだ ● ● ●','順に１こずつ配りました。同じようにもう一周します。'],['【●●】 【●●】 【●●】','どの箱も２こ。全員が同じ数になりました。']]},
};

// If the pending item has the same quantities, use a second, distinct example.
function firstExampleScenes(topic,nums){
 const grid=(a,b,phase=0)=>({kind:'area',a,b,phase,note:'一ますは1cm²'});
 const fraction=(numerator,denominator)=>({kind:'fraction',numerator,denominator});
 const table=(rows)=>({kind:'table',table:rows});
 const areas=nums[0]*nums[1]===77?9:7;
 const known=(nums.includes(81)||nums.includes(99))?42:81;
 const scenes={
  's6-circle':[{kind:'circle-sectors',phase:0},{kind:'circle-sectors',phase:1},{kind:'circle-sectors',phase:2}],
  's6-prism':[{kind:'prism',sides:3},{kind:'prism',sides:3,phase:1}],
  'tb-d6-cases':[table([['表紙','色１','色２','…','色７'],['留め具の候補',8,8,'…',8]])],
  'tb-d6-cases-systematic':[table([['最初の札','1','2','…','8'],['次の札の候補','2〜8','1、3〜8','…','1〜7']])],
  'tb-d6-center':[table([['回','１回目','２回目','３回目'],['時間（分）',12,12,36]]),table([['回','１回目','２回目','３回目'],['ならした時間（分）',20,20,20]])],
  'tb-d6-distribution':[{kind:'practice-dots',values:[4,7,7,15],target:[4,15]},{kind:'practice-dots',values:[4,7,7,15],target:[4,15]}],
  'tb-d6-dotplot':[{kind:'practice-dots',values:[3,3,7,7,7,7,7,7,7,7,8],target:[]},{kind:'practice-dots',values:[3,3,7,7,7,7,7,7,7,7,8],target:[7]}],
  'tb-d6-histogram':[null,table([['30より小さい','30以上40未満','40以上'],['29','30・34・39','40']])],
  'tb-d6-mode':[{kind:'practice-dots',values:[14,13,11,14,13,14],target:[]},{kind:'practice-dots',values:[14,13,11,14,13,14],target:[14]}],
  'tb-d6-median':[null,table([['小さい順','１番目','２番目','３番目','４番目'],['記録',14,20,22,28]])],
  'tb-g6-scale-correspondence':[table([['対応辺','PQ','P′Q′'],['長さ','12cm','18cm']])],
  'tb-g6-scale-shape':[table([['辺','たて','横'],['もとの長さ','20cm','12cm']]),table([['辺','たて','横'],['もとの長さ','20cm','12cm'],['３倍の長さ','60cm','36cm']])],
  'tb-g6-symmetry':[{kind:'parallelogram',diagonals:true}],
  'tb-g6-symmetry-properties':[{kind:'symmetry',a:14},{kind:'symmetry',a:14,phase:1}],
  'tb-me6-approx-area':[{kind:'approx-grid',phase:0},{kind:'approx-grid',phase:1}],
  's6-frac-div':[fraction(7,13),table([['','わられる数','わる数'],['もとの式','7/13','3/4'],['×4/3','28/39','1']])],
  's6-frac-mul':[{kind:'fraction-grid',phase:0},{kind:'fraction-grid',phase:1},{kind:'fraction-grid',phase:2}],
  's6-inverse':[table([['袋の数',3,4],['一袋の枚数',72,'？']]),table([['袋の数',3,4],['一袋の枚数',72,54],['積',216,216]])],
  's6-letter':[table([['元の式','16 × x ＋ 4'],['値','x ＝ 20']]),table([['x に 20 を入れる','16 × 20 ＋ 4']])],
  's6-proportion':[table([['時間（時）',2,6],['道のり（km）',90,'？']]),table([['時間（時）',1,2,6],['道のり（km）',45,90,270]])],
  's6-ratio':[table([['','水','原液'],['もと',3,11],['８倍',24,'？']]),table([['','水','原液'],['もと',3,11],['８倍',24,88]])],
  's6-scale':[table([['','図の長さ','実際'],['対応する長さ','1cm','25000cm']]),table([['','図の長さ','実際'],['８倍','8cm','200000cm']])],
  'tb-f6-frac-dec-mix':[null,table([['もとの数','15/13','0.25'],['そろえた分数','60/52','13/52']])],
  'tb-f6-frac-div-int':[fraction(1,11),fraction(1,44),fraction(1,44)],
  'tb-f6-frac-div-meaning':[fraction(1,4),table([['量','1L','14L'],['杯の数',4,56]])],
  'tb-f6-frac-mul-int':[fraction(2,13),fraction(10,13),fraction(10,13)],
  'tb-f6-frac-mul-meaning':[fraction(2,9),table([['長さ','1m','1/9m','2/9m'],['重さ','27g','3g','6g']])],
  'tb-r6-prop-apply':[null,table([['枚数',1,12,40],['重さ（g）',3,36,120]])],
  'tb-r6-ratio':[{kind:'ratio',a:5,b:13},fraction(5,18)],
  'tb-r6-ratio-meaning':[null,{kind:'groups',a:4,b:7,phase:1,unit:'こ'}],
  'tb-r6-scale':[null,table([['','図','実物'],['もと','5cm','40cm'],['÷5','1cm','8cm']])],
  's5-tri-angle':[{kind:'tri-angle-demo',frame:0},{kind:'tri-angle-demo',frame:1},{kind:'tri-angle-demo',frame:2}],
  's5-triangle':[{kind:'triangle-area-demo'},{kind:'triangle-area-demo',pair:true},{kind:'triangle-area-demo',pair:true}],
  's5-volume':[table([['一列','横11こ'],['一段','奥へ９列'],['全部','高さ８段']]),table([['一段','11×9＝99こ'],['段の数',8],['全部','99×8こ']])],
  's5-parity':[table([['色','赤','青'],['札',102,103]]),table([['色','赤','青'],['２枚組',51,51],['余り',0,1]])],
  'tb-d5-stat-plan':[null,table([['条件','花だんA','花だんB'],['時刻','同じ','同じ'],['時間','10分','10分'],['広さ','同じ','同じ']])],
  'tb-g5-angle-sum-quad':[{kind:'quad-angle-demo',frame:0},{kind:'quad-angle-demo',frame:1},{kind:'quad-angle-demo',frame:2}],
  'tb-g5-circumference-diameter':[null,{kind:'circle',a:14,measure:'diameter',circumference:43.96}],
  'tb-g5-congruence':[{kind:'congruent-demo',frame:0},{kind:'congruent-demo',frame:1},{kind:'congruent-demo',frame:2}],
  'tb-g5-pi':[{kind:'circle',a:16,measure:'diameter'},{kind:'circle',a:16,measure:'diameter'}],
  'tb-g5-polygons':[{kind:'polygon',sides:9}],
  'tb-g5-prism-cylinder':[{kind:'prism',sides:5},{kind:'cylinder'}],
  'tb-g5-prism-net':[null,table([['底面の辺','1','2','3','4','5','6','7'],['つながる側面','1','2','3','4','5','6','7']])],
  'tb-g5-regular-polygon':[{kind:'polygon',sides:10,equal:10}],
  'tb-me5-volume-prop':[table([['底面積','18cm²'],['高さ1cm分','18cm³']]),table([['高さ','1cm','4cm'],['増えた体積','18cm³','72cm³']])],
  'tb-me5-volume-unit':[null,table([['向き','横','奥行き','高さ'],['長さ','50cm','100cm','100cm'],['1cm立方体の数',50,100,100]])],
  'c-add':[fraction(3,13),fraction(6,26),fraction(11,26)],
  'c-common':[fraction(4,13),fraction(8,26),table([['帯','A','B'],['26等分の小片',8,9]])],
  'c-equivalent':[fraction(5,13),fraction(10,26),fraction(10,26)],
  'c-mixed-add':[fraction(33,13),fraction(29,26),fraction(81,26)],
  'c-mixed-sub':[fraction(27,13),fraction(28,26),fraction(47,26)],
  'c-order':[fraction(2,13),table([['帯','A','B'],['26等分の小片',4,5]]),fraction(5,26)],
  'c-reduce':[fraction(6,26),fraction(3,13),fraction(3,13)],
  'c-sub':[fraction(10,13),fraction(20,26),fraction(17,26)],
  's5-dec-div':[table([['','全体','一つ分'],['m',7.56,0.12]]),table([['','全体','一つ分'],['cm',756,12]])],
  's5-dec-mul':[table([['もとの数',2.35,0.04],['100倍',235,4]]),table([['もとの式','2.35×0.04'],['10000倍した積',940]])],
  's5-scale-tenth':[table([['一','十分の一','百分の一','千分の一'],[2,4,7,'']]),table([['一','十分の一','百分の一','千分の一'],[0,2,4,7]])],
  'tb-f5-dec-mul-meaning':[{kind:'percent',percent:0},{kind:'percent',percent:40,phase:1}],
  'tb-f5-div-as-frac':[null,fraction(10,13),fraction(10,13)],
  'tb-f5-frac-meaning-integrate':[null,fraction(7,13),fraction(7,13)],
  'tb-f5-frac-number-rel':[null,fraction(78,13)],
  'tb-f5-frac-order-diffden':[fraction(3,13),table([['帯','A','B'],['26等分の小片',6,1]]),fraction(5,26)],
  'tb-f5-frac-to-dec':[fraction(7,8),table([['分数','7/8','875/1000'],['分け方',8,1000]])],
  'tb-m-equivalence':[fraction(3,4),fraction(12,16),fraction(12,16)],
  's5-average':[{kind:'average-boxes',counts:[18,12,15]},{kind:'average-boxes',counts:[15,15,15],transfer:true},{kind:'average-boxes',counts:[15,15,15]}],
  's5-base':[null,{kind:'percent',percent:25,phase:1},table([['割合','25%','100%'],['長さ','125m','500m']])],
  's5-part':[{kind:'percent',percent:0},{kind:'percent',percent:30,phase:1},table([['割合','30%','100%'],['枚数',72,240]])],
  's5-percent':[null,{kind:'percent',percent:12.5},table([['百分率','100%','12.5%'],['小数',1,0.125]])],
  's5-unit':[table([['面積','2m²','1m²'],['種の数',156,'？']]),table([['面積','2m²','1m²'],['種の数',156,78]])],
  's5-speed':[table([['時間','２時間','１時間'],['道のり','135km','？']]),table([['時間','２時間','１時間'],['道のり','135km','67.5km']])],
  'tb-d5-pie-band':[{kind:'percent',percent:40},{kind:'percent',percent:40,phase:1}],
  'tb-d5-pie-band-create':[null,{kind:'percent',percent:35},{kind:'percent',percent:35,phase:1}],
  'tb-d5-pie-band-read':[{kind:'percent',percent:65},{kind:'percent',percent:65},{kind:'percent',percent:65,phase:1}],
  'tb-m-reference-unit':[null,{kind:'ratio',a:1,b:7,phase:1}],
  'tb-r5-percent-expression':[table([['小数',1,0.275,1.275],['百分率','100%','？','？']]),table([['小数',1,0.275,1.275],['百分率','100%','27.5%','127.5%']])],
  'tb-r5-proportional-assumption':[null,table([['枚数',0,1,2],['代金（円）',70,100,130]])],
  'tb-r5-simple-prop':[table([['長さ','3m','12m'],['重さ','66g','？']]),table([['長さ','3m','12m'],['重さ','66g','264g']])],
  'tb-r5-unitize-per1':[null,table([['長さ','4m','1m'],['重さ','52g','13g']])],
  'tb-x5-quantity-expression':[null,table([['長さ','1m','8m'],['重さ','□g','56g']])],
  'tb-d5-stat-analyze':[table([['店','店A','店B','店C'],['冊数',21,14,32]]),{kind:'bar',values:[21,14,32],step:5}],
  'tb-n4-round-meaning':[null,{kind:'numberline',start:120,end:140,target:130,phase:1}],
  'tb-m-corresponding-pairs':[table([['本数','３本'],['代金','36円']]),table([['本数','３本','１本'],['代金','36円','？']])],
  'tb-m-covariation':[table([['本数','２本','５本'],['代金','26円','65円']]),{kind:'groups',a:13,b:3,unit:'円',phase:1}],
  'tb-r4-base-comparison':[{kind:'ratio',a:1,b:11}],
  'tb-r4-covary':[table([['枚数','２枚','６枚'],['代金','26円','78円']]),table([['増えた枚数','４枚'],['増えた代金','52円']])],
  'tb-r4-difference-or-ratio':[{kind:'length',a:30,b:6}],
  'tb-r4-linegraph-relation':[
   table([['時こく','１時','２時','３時','４時','５時'],['水位（cm）',8,21,34,47,60]]),
   {kind:'line',values:[8,21,34,47,60],step:10,phase:1}
  ],
  'tb-r4-simple-ratio':[null,{kind:'groups',a:6,b:7,phase:1}],
  'tb-r4-table-expression':[table([['個数',1,2,3],['代金（円）',12,24,36]])],
  'tb-x-all-communicate':[grid(11,3,1),grid(11,3,1)],
  'tb-x-all-reflect':[null,{kind:'groups',a:4,b:7,phase:1,unit:'枚'}],
  'tb-d4-line':[null,{kind:'line',values:[13,21],step:3,phase:1}],
  'tb-d4-line-create':[table([['時こく','温度'],['1時','13℃'],['2時','13℃ ＋ 9℃']]),null,{kind:'line',values:[13,22],step:3,phase:1}],
  'tb-d4-line-read':[{kind:'line',values:[17,20,24],step:3},{kind:'line',values:[17,20,24],step:3,phase:1}],
  'tb-d4-multiseries':[null,{kind:'multiline',a:15,values:[20,23,24],step:3,phase:1}],
  'tb-d4-two-criteria':[
   table([['色','小','大'],['赤',12,8],['青',6,7]]),
   table([['色','小','大','合計'],['赤',12,8,'？'],['青',6,7,'—']])
  ],
  'tb-g4-cube-cuboid':[{kind:'solid',a:10,b:10},{kind:'solid',a:10,b:10,phase:1}],
  'tb-g4-lines-planes':[{kind:'solid'},{kind:'solid',phase:1}],
  'tb-g4-net-view':[{kind:'net'},{kind:'net',phase:1}],
  'tb-g4-parallel-perp':[{kind:'lines',relation:'parallel'},{kind:'lines',relation:'perpendicular',phase:1}],
  'tb-g4-position-coordinate':[table([['横','縦'],[10,4]]),table([['横','10','11','12','13'],['縦','4','4','4','4']])],
  'tb-g4-quad-properties':[{kind:'rectangle',width:6,height:3,diagonals:true},{kind:'rectangle',width:6,height:3,diagonals:true},{kind:'rhombus',diagonals:true}],
  'tb-g4-quadrilaterals':[{kind:'trapezoid'},{kind:'trapezoid'},{kind:'parallelogram'}],
  'tb-x4-formula':[grid(8,7),grid(8,7,1),grid(8,7)],
  'tb-x4-formula-generalize':[grid(11,4,1),grid(11,7,1)],
  's4-angle':[{kind:'straight-angle'},{kind:'straight-angle',known},{kind:'straight-angle',known,complete:true}],
  's4-area':[grid(11,areas),grid(11,areas,1),grid(11,areas)],
  's4-dec-mul':[null,{kind:'groups',a:14,b:3,phase:1,unit:'枚'}],
  's4-div-column':[
   table([['位','千','百','十','一'],['わられる数',1,2,7,2],['商','','','','']]),
   table([['位','千','百','十','一'],['わられる数',1,2,7,2],['商','',2,1,'']]),
   table([['位','千','百','十','一'],['わられる数',1,2,7,2],['商','',2,1,2]])
  ],
  'tb-f4-dec-times':[
   table([['一','十分の一','百分の一'],[0,3,7]]),
   table([['もとの位','','十分の一','百分の一'],['10倍した位','','一','十分の一']]),
   table([['一','十分の一','百分の一'],[3,7,0]])
  ],
  'tb-f4-equivalent-frac':[fraction(3,5),fraction(9,15),fraction(9,15)],
  'tb-f4-frac-mixed':[null,fraction(12,7),fraction(12,7)],
  'tb-f4-fraction-types':[null,{kind:'fraction',numerator:6,denominator:8,second_numerator:9,second_denominator:8}],
  'tb-me4-area-a-ha':[{kind:'area',a:10,b:10,note:'一ますは1a（10m×10m）'},{kind:'area',a:10,b:10,phase:1,note:'一列10区画、縦にも10列'}]
 };
 return scenes[topic];
}

function firstExample(p){
 const model=firstExamples[p?.topic];
 if(!model)return null;
 const prompt=p.item.prompt;
 if(p.topic==='tb-me1-clock'){
  const hour=/"hour":(\d+)/.exec(prompt)?.[1]==='4'?7:4;
  return {...model,clock:hour,frames:model.frames.map(([diagram,caption],i)=>
   i===2?['短いはり：'+hour,hour+'時ちょうどです。']: [diagram,caption])};
 }
 const count=char=>prompt.split(char).length-1;
 const nums=[...prompt.split('\n図データ：')[0].matchAll(/\d+/g)].map(m=>+m[0]);
 const alternate={
  's4-angle':(nums.includes(81)||nums.includes(99))?[
   ['←────────●────────→','まっすぐの開きは半回転です。'],['42°と□°を合わせると180°','片方の開きの分だけ180°から取り除きます。'],['180−42＝138°','残った開きがもう片方の角です。']]:null,
  's4-area':nums[0]*nums[1]===77?[
   ['横11cm・縦9cmの紙','1cm四方のますを敷きます。'],['一列11ますが９列','同じ個数の列を合わせます。'],['11×9＝99cm²','正方形99ます分の面積です。']]:null,
  'c-same':nums[1]===7&&nums[3]===7&&[nums[0],nums[2]].sort().join()==='1,2'?[
   ['2/7 ＋ 3/7','一片が七分の一です。'],['■■ ＋ ■■■','同じ大きさの小片を寄せます。'],['5/7','五片なので分子は５。分母は７のままです。']]:null,
  'c-unit':nums.slice(0,3).join()==='1,4,3'?[
   ['一枚の帯 → 同じ大きさの５片','一片が五分の一です。'],['■ ■ □ □ □','そのうち二片を集めます。'],['2/5','５等分の５と、とった２片の２です。']]:null,
  's3-dec-unit':nums.at(-1)===54?[
   ['0.1 の札が32枚','十枚ずつ重ねます。'],['【10枚】【10枚】【10枚】＋２枚','十枚の山が三つ。'],['3.2','１が３つ、0.1が２こです。']]:null,
  'tb-f3-dec-frac-tenth':nums[0]===5&&nums[1]===10?[
   ['帯を同じ大きさに10等分','一マスは1/10、つまり0.1です。'],['■ ■ ■ ■ ■ ■ ■ □ □ □','同じ一マスを七つ取ります。'],['7/10＝0.7','どちらも同じ７マス分です。']]:null,
  'tb-f3-dec-meaning':nums.at(-1)===7?[
   ['1 L の計量容器','一目盛りは１Lの1/10、つまり0.1Lです。'],['底から水面まで４区間','線と線の間を数えます。'],['0.4 L','0.1Lが４つ分です。']]:null,
  's3-seconds':nums[0]===2&&nums[1]===57?[
   ['１分43秒','分のところを秒に直します。'],['【60秒】＋43秒','１分は60秒です。'],['103秒','同じ単位にして足しました。']]:null,
  'tb-me3-metric-prefix':nums[0]===2?[
   ['1000 m の道を一本にまとめる','一本が１kmと同じ長さです。'],['【1000m】を３本分','1kmを３つ並べます。'],['3km＝3000m','小さい単位では1000mが３つです。']]:null,
  'tb-me3-metric-structure':nums[0]===2?[
   ['【1000 g】→【1 kg】','重さの大きい単位へ交換します。'],['【1kg】を３個','1000gのまとまりが三つ。'],['3kg＝3000g','重さをすべてgで表します。']]:null,
  'b-basic':nums[0]===42&&nums[1]===6?[
   ['35÷5','５の段を使います。'],['5×7＝35','５を７こ集めると35です。'],['35÷5＝7','商は７です。']]:null,
  'b-ceiling':nums[0]===13&&nums[1]===4?[
   ['11人を１台３人まで','３人ずつ車に乗ります。'],['【３】【３】【３】＋２人','満員の車が３台。２人が残ります。'],['３台＋１台＝４台','残った２人にも車を一台用意します。']]:null,
  'b-group':nums[0]===18&&nums[1]===3?[
   ['20この木の実を４こずつ','袋に入れる数は４こです。'],['【４】【４】【４】【４】【４】','完成した袋を数えます。'],['20÷4＝5袋','袋は５つです。']]:null,
  'b-inverse':nums[0]===8&&nums[1]===56?[
   ['７×□＝42','７の段で42を探します。'],['7×6＝42','６をかけると42です。'],['42÷7＝6','□は６です。']]:null,
  'b-one':nums[0]===5?[
   ['① ② ③','札３枚を一枚ずつ包みます。'],['【①】【②】【③】','一枚と一包みが組になります。'],['3÷1＝3','三包みです。']]:null,
  'b-quotient':nums[0]===23&&nums[1]===5?[
   ['14本を４本ずつ','４本そろうたびに束を作ります。'],['【４】【４】【４】＋ ●●','４本の束は三つ。'],['商は３','残り２本を商に入れません。']]:null,
  'b-remainder':nums[0]===19&&nums[1]===6?[
   ['17この玉を５こずつ','５こで一組を作ります。'],['【５】【５】【５】＋ ●●','三組に入った数は15こ。'],['17−15＝2','あまりは２こです。']]:null,
  'b-share':nums[0]===15&&nums[1]===3?[
   ['16こを４人に','一人ずつに一つ配ります。'],['【４】【４】【４】【４】','配り終わると、各人の場所に４こずつ。'],['16÷4＝4こ','一人分は４こです。']]:null,
  'b-zero':nums[1]===4?[
   ['空の箱 → ３人へ','配るものは一つもありません。'],['【空】【空】【空】','人がいても中身は増えません。'],['0÷3＝0','一人分は０です。']]:null,
  's2-capacity-add':nums.slice(0,4).join()=== '1,4,2,7'||nums.slice(0,4).join()==='2,7,1,4'?[
   ['1L 6dL と 2L 9dL','同じ小さいカップに直します。'],['16dL ＋ 29dL','Lのところを十杯ずつに直しました。'],['45dL','同じ単位で足します。']]:null,
  's2-capacity-sub':nums.slice(0,4).join()==='3,2,1,7'?[
   ['2L 1dL から 1L 6dL','大きい入れもの一つは10dLです。'],['21dL − 16dL','同じ計量カップの数に直します。'],['5dL','残ったのは小さいカップ５杯分です。']]:null,
  's2-capacity-dl':nums[0]===1&&nums[1]===3?[
   ['2L 4dL','Lのまとまりを見ます。'],['【10dL】【10dL】 ＋ 4dL','一つのLを10dLに置き換えます。'],['24dL','全部を同じカップで数えました。']]:null,
  's2-length':nums[0]===2&&nums[1]===2?[
   ['1cm と 4mm','１cmの区間と、残りの小さい区間を分けます。'],['10mm ＋ 4mm','cmの区間だけを小さい単位に直します。'],['14mm','同じ単位で合わせます。']]:null,
  's2-time':nums[0]===1&&nums[1]===17?[
   ['2時間 と 8分','時計を二周する分と、あと８分。'],['【60分】＋【60分】＋8分','一周を60分にして数えます。'],['128分','60分を二つと８分です。']]:null,
  'tb-m-iteration':nums[0]===3&&nums[1]===3?[
   ['【2cm】 【2cm】 【2cm】','２cmのテープを三本用意します。'],['0 ─ 2 ─ 4 ─ 6','端と端をすき間なくつなげます。'],['2＋2＋2＝6cm','最後の端まで６cmです。']]:null,
  's2-kuku':nums[0]===4&&nums[1]===3?[
   ['●●● ｜ ●●●','３の段。２組で６こです。'],['●●● ｜ ●●● ｜ ●●●','１組が増えると３こ増えます。'],['3×3＝6＋3＝9','組の数だけを一つ増やしました。']]:null,
  'tb-o2-mul-meaning':nums[0]===3&&nums[1]===2?[
   ['【🍎🍐】【🍊🍌】【🍇🍓】','くだものは一袋２こずつです。'],['２こが３袋','種類が違っても、袋ごとの個数は同じです。'],['2×3＝6','２こずつの袋が３つで６こです。']]:null,
  'tb-o2-mul-expression':nums[0]===3&&nums[1]===4?[
   ['【●●●●】 【●●●●】','一皿４こ、皿が２まいです。'],['一皿４こ × ２まい','右には皿の枚数を置きます。'],['4×2','一つ分を決めてから、組の数を書きます。']]:null,
  'tb-o2-mul-properties':nums[0]===3&&nums[1]===2?[
   ['●● ｜ ●●','一皿２こで２皿。'],['●● ｜ ●● ｜【●●】','３皿目を足します。'],['2×3 − 2×2＝2','一つ分だけ増えました。']]:null,
  'tb-o2-mul-exchange':(nums[0]===4&&nums[1]===2)||(nums[0]===2&&nums[1]===4)?[
   ['●●●\n●●●','横３こが２列。'],['横３こずつ、縦２こずつ','見る向きを変え、点は動かしません。'],['3×2＝2×3＝6','どちらも同じ６こを数えています。']]:null,
  'tb-o2-tens-mul':nums[0]===30&&nums[1]===3?[
   ['20＝【10】【10】','一組は十の束２つ。'],['２束と２束と２束','三組なので全部で６束。'],['20×3＝60','十の束６つは60です。']]:null,
  'tb-m-equalgroups':nums[0]===2&&nums[1]===3?[
   ['【●●●】 【●●●】','同じ個数の袋です。'],['３こ ＋ ３こ','袋を一つずつ開けます。'],['3×2＝6','３こずつ２袋で６こです。']]:null,
  'tb-m-unitize':nums[0]===3&&nums[1]===3?[
   ['【棒２本】 【棒２本】 【棒２本】','束は三つです。'],['一束 → ││','中に２本ずつあります。'],['三束 → ６本','「束」と「本」は違うものを数えています。']]:null,
  'tb-r2-product-view':nums[0]===4&&nums[1]===3?[
   ['３の段：3×2＝6','同じ段の中で見ます。'],['右となり：3×3＝9','組が一つ増えました。'],['9−6＝3','となりとの差は３の段の一つ分です。']]:null,
  'tb-x2-mul-expression-read':nums[0]===5&&nums[1]===3?[
   ['4×2','左の数は４、右の数は２。'],['【４こ】 【４こ】','４こ入りのまとまりが二つです。'],['４こずつ、２組','左が一つ分、右が組の数です。']]:null,
  'tb-x2-parens-box':nums[0]===2&&nums[1]===4&&nums[2]===9?[
   ['(1＋3)＋□＝6','まずかっこの中を見ます。'],['【４こ】＋□＝６こ','かっこの中を一つの数にします。'],['４から６まであと２こ','□は２です。']]:null,


  's2-add-column':(prompt.includes('28＋15')||prompt.includes('15＋28'))?[
   ['十｜一\n 3｜7\n＋2｜6','一の列から７＋６を足します。'],['13＝１十と３一','十の列に１を移し、一の列には３を残します。'],['3＋2＋1＝6十 ／ 3一','答えは63です。']]:null,
  's2-sub-column':prompt.includes('42−17')?[
   ['十｜一\n 5｜1\n−2｜6','一の位には１こ。６こは引けません。'],['4十｜11一','十の束を一つほどきます。'],['4−2＝2十 ／ 11−6＝5一','残りは25です。']]:null,
  's2-place':nums[0]===2&&nums[1]===4&&nums[2]===1?[
   ['【100】×3　【10】×2　●●','百３、十２、一２。'],['百｜十｜一\n 3｜ 2｜ 2','数字３、２、２を対応する欄に置きます。'],['300＋20＋2＝322','左から続けて読みます。']]:null,
  'tb-n2-relative':nums[0]===400?[
   ['0 ─ 100 ─ 200 ─ 300','0から同じ長さで区切ります。'],['①　②　③','300まで三回進みました。'],['300＝100が３こ分','区間を数えると、まとまりの数になります。']]:null,
  'tb-n2-group-count-strategy':nums[0]===3&&nums[1]===3?[
   ['●●●●　●●●●','４こずつ囲みます。'],['【●●●●】【●●●●】','同じ囲みが二つあります。'],['4 → 8','全部で８こです。']]:null,
  'tb-o2-add-exchange':nums[0]===2&&nums[1]===5||nums[0]===5&&nums[1]===2?[
   ['●●●　＋　■■■■','３こと４こです。'],['■■■■　＋　●●●','かたまりを丸ごと入れ替えます。'],['3＋4＝4＋3＝7','合わせた数は同じです。']]:null,
  'a-basic':((nums[0]===3&&nums[1]===2)||(nums[0]===2&&nums[1]===3))?[
   ['● ● ｜ ○ ○ ○ ○','２こと４こを置きます。'],['● ● ○ ○ ○ ○','あとから置いた４こを合わせます。'],['2 ＋ 4 ＝ 6','全部で６こです。']]:null,
  'as-sub-basic':nums[0]===5&&nums[1]===2?[
   ['● ● ● ● ● ●','６こ置きます。'],['● ● ● ● ｜ × ×','右の２こを取ります。'],['6 − 2 ＝ 4','４こ残ります。']]:null,
  'as-sub-ten':nums[1]===3?[
   ['● ● ● ● ●\n● ● ● ● ●','10こを並べます。'],['● ● ● ● ●\n● × × × ×','右の４こを消します。'],['10 − 4 ＝ 6','５こと１こで６こ残ります。']]:null,
  's1-compare':((nums[0]===2&&nums[1]===4)||(nums[0]===4&&nums[1]===2))?[
   ['0 — 1 — 2 — 3 — 4 — 5','小さい数から順に並べます。'],['0 — ① — 2 — 3 — 4 — ⑤','１と５の場所を探します。'],['1 ＜ 5','より右の５が大きいです。']]:null,
  's1-order':nums[0]===15?[
   ['21 — 22 — 23 — 24','22の場所を探します。'],['21 — ㉒ → 23','22から右へ一つ進みます。'],['22 の すぐ後は 23','一つ先で止めます。']]:null,
  's1-three-add':nums[0]===2&&nums[1]===3&&nums[2]===1?[
   ['● ｜ ▲ ▲ ▲ ｜ ■ ■ ■','１こ、３こ、３こに分けて置きます。'],['● ▲ ▲ ▲ ｜ ■ ■ ■','はじめの二つを合わせると４こ。'],['4 ＋ 3 ＝ 7','残りの３こを合わせて７こです。']]:null,
  'tb-g1-compose-decompose':nums[0]===2?[
   ['□','左上と右下の角を結びます。'],['◣◥','紙を線のところで切ると、三角が２まい。'],['◣◥ ｜ ◣◥ ｜ ◣◥','３まいの紙からは、三角が６まいです。']]:null,
  'tb-g1-position':nums[0]===3&&nums[1]===4?[
   ['● ◎ ● ● ●','左から２ばん目を二重丸にします。'],['① ② ｜ ● ● ●','二重丸まで２こ、右に３こ。'],['2 ＋ 3 ＝ 5','全部で５こです。']]:null,
  'tb-me1-direct-compare':nums[0]===3&&nums[1]===5?[
   ['上：■■■■■■\n下：　■■','左の端がずれています。'],['上：│■■■■■■\n下：│■■','左をそろえて右の端を見ます。'],['上の長さは６こ分','長いほうの上の棒を端から端まで数えます。']]:null,
  's1-count-visual':count('●')===5?[
   ['● ● ● ●','左から一つずつ数えます。'],['① ② ● ●','一つに一つの数を合わせます。'],['① ② ③ ④','さいごが４。４こです。']]:null,
  's1-compare-visual':count('●')===4&&count('■')===2?[
   ['● ●\n▲ ▲ ▲','左でそろえます。'],['● ● ｜\n▲ ▲ ｜ ▲','二つ組ができ、下にだけ残ります。'],['残り：▲','下の方が多いです。']]:null,
  's1-tens':nums[1]===3&&nums[2]===2?[
   ['【10】 【10】  ● ● ●','束が二つと、ばらが三つ。'],['十：２ ／ 一：３','束とばらを別の位に書きます。'],['20 ＋ 3 ＝ 23','合わせて23です。']]:null,
  'a-complement':nums[0]===6?[
   ['● ● ● ● ●\n● ● □ □ □','10ますに７こ入れます。'],['● ● ● ● ●\n● ● ＋ ＋ ＋','空きは３つ。'],['7 ＋ 3 ＝ 10','７に３を足すと10です。']]:null,
  'as-add-transfer':((nums[0]===8&&nums[1]===5)||(nums[0]===5&&nums[1]===8))?[
   ['● ● ● ● ●\n● ● ● ● □  ＋ ▲ ▲ ▲ ▲ ▲','９のわくの空きは１つ。'],['● ● ● ● ●\n● ● ● ● ▲    ▲ ▲ ▲ ▲','５から１こをわくへ動かします。'],['9 ＋ 5 ＝ 10 ＋ 4 ＝ 14','わくの10と、外の４で14です。']]:null,
  'as-sub-transfer':nums[0]===13&&nums[1]===7?[
   ['【10】 ● ●','12を10と２に分け、８こを取ります。'],['【● ●】  ● ●','10から８こ取ると２こ。外にも２こ。'],['12 − 8 ＝ 2 ＋ 2 ＝ 4','残りは４こです。']]:null,
  'tb-n1-equal-share':nums[0]===6&&nums[1]===3?[
   ['● ● ● ●   →   □ □','４こを二人に分けます。'],['【●】 【●】   まだ ● ●','二人に１こずつ配ります。'],['【●●】 【●●】','もう一周で、一人２こです。']]:null,
 }[p.topic];
 const grouping={
  'b-group':nums[0]===8&&nums[1]===4?[3,2]:[4,2],
  'tb-n2-group-count-strategy':[3,3],
  'tb-o2-mul-exchange':[4,2]
 }[p.topic];
 const scenes=firstExampleScenes(p.topic,nums);
 return {...model,frames:alternate||model.frames,grouping,scenes};
}

function exampleResource(model,topic){
 const registry=typeof SansuDbLinks!=='undefined'?SansuDbLinks:null;
 if(!model.step||!registry?.steps.some(([id,,...topics])=>id===model.step&&topics.includes(topic)))return null;
 const url=new URL(registry.appUrl(model.step,topic));
 url.searchParams.set('via','worked-example');
 const link=element('a','操作する教材を開く（別タブ）');
 link.href=url.href;link.target='_blank';link.rel='noopener noreferrer';
 return link;
}
function showGroupingPractice(host,topic,grouping){
 const exchange=topic==='tb-o2-mul-exchange';
 const [columns,rows]=grouping;
 const points=Array.from({length:columns*rows},(_,id)=>({
  id,x:170+id%columns*660/(columns-1),y:rows===2?280+Math.floor(id/columns)*440:240+Math.floor(id/columns)*260
 }));
 const ns='http://www.w3.org/2000/svg';
 function node(tag,attrs){
  const item=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value);
  return item;
 }
 const panel=element('section','','practice-enclosure');
 const instruction=element('p','');
 const status=element('p','');
 status.setAttribute('role','status');
 const svg=node('svg',{viewBox:'0 0 1000 1000',preserveAspectRatio:'none','aria-label':'まとまりを作る点の図',role:'img'});
 const outlines=node('g',{'data-enclosure-outlines':''});
 const dots=points.map(({id,x,y})=>node('circle',{'data-enclose-object':id,cx:x,cy:y,r:26,fill:'#155f58'}));
 const trail=node('polyline',{fill:'none',stroke:'#924602','stroke-width':4,'vector-effect':'non-scaling-stroke'});
 svg.append(outlines,...dots,trail);
 const choices=element('div','','practice-enclosure-choices');
 let phase=0,mode='model',groups=[],selected=[],stroke='';
 const direction=()=>exchange&&phase===1?'縦':'横';
 const size=()=>direction()==='縦'?rows:columns;
 const axis=id=>direction()==='縦'?id%columns:Math.floor(id/columns);
 const example=()=>points.filter(p=>axis(p.id)===0).map(p=>p.id);
 function guide(ids,drawn){
  if(drawn)return node('polygon',{points:drawn,fill:'#d4ebe2',stroke:'#176659','stroke-width':3,'vector-effect':'non-scaling-stroke'});
  const xs=ids.map(id=>points[id].x),ys=ids.map(id=>points[id].y);
  return node('ellipse',{cx:(Math.min(...xs)+Math.max(...xs))/2,cy:(Math.min(...ys)+Math.max(...ys))/2,
   rx:(Math.max(...xs)-Math.min(...xs))/2+85,ry:(Math.max(...ys)-Math.min(...ys))/2+115,
   fill:'#d4ebe2',stroke:'#176659','stroke-width':3,'vector-effect':'non-scaling-stroke'});
 }
 function refresh(){
  const marked=groups.flatMap(group=>group.ids);
  const done=marked.length===points.length;
  const task=exchange?direction()+'一列を'+size()+'こずつ':size()+'こずつ';
  svg.dataset.mode=mode;
  instruction.textContent=mode==='model'?'線の見本。'+task+'、点をまとめます。':
   mode==='tap'?'補助モード。点の番号を'+size()+'こ選んで、一組にします。':task+'、線で囲もう。';
  outlines.replaceChildren(...(mode==='model'?[guide(example())]:groups.map(group=>guide(group.ids,group.drawn))));
  dots.forEach((dot,id)=>dot.setAttribute('fill',marked.includes(id)?'#153a31':'#155f58'));
  choices.hidden=mode!=='tap';
  choices.querySelectorAll('[data-target]').forEach((b,id)=>{
   b.disabled=marked.includes(id);
   b.setAttribute('aria-pressed',String(selected.includes(id)));
  });
  confirm.disabled=selected.length===0;
  undo.disabled=!groups.length||mode==='model';
  reset.disabled=!groups.length&&!selected.length;
  swap.hidden=!exchange||!done||phase===1;
  toggle.textContent=mode==='tap'?'手描きに切り替える':mode==='model'?'見本を外して描く':'点を選ぶ補助に切り替える';
 }
 function accept(ids,drawn=''){
  if(mode==='model')return;
  if(!ids?.length){status.textContent=ids?'点を入れて囲もう。':'線の終わりを、始めたところに近づけよう。';return;}
  if(ids.some(id=>groups.some(group=>group.ids.includes(id)))){
   status.textContent='もう組にした点があります。まだ組にしていない点を選ぼう。';return;
  }
  if(ids.length!==size()){
   status.textContent=ids.length+'こ入りました。一組は'+size()+'こです。';return;
  }
  if(exchange&&ids.some(id=>axis(id)!==axis(ids[0]))){
   status.textContent=direction()+'一列の点を選ぼう。';return;
  }
  groups.push({ids,drawn});
  selected=[];
  refresh();
  status.textContent=groups.length*size()===points.length
   ?(exchange&&phase===0?groups.length+'組。今度は同じ点を縦に分けよう。':groups.length+'組。全部の点が入りました。')
   :groups.length+'組できました。';
 }
 dots.forEach((_,id)=>{
  const b=button(String(id+1),()=>{
   selected=selected.includes(id)?selected.filter(value=>value!==id):[...selected,id];
   refresh();
  });
  b.dataset.target=id;
  b.setAttribute('aria-label',(Math.floor(id/columns)+1)+'行'+(id%columns+1)+'列の点');
  choices.append(b);
 });
 choices.style.setProperty('--columns',columns);
 const confirm=button('この点を一組にする',()=>accept(selected));
 choices.append(confirm);
 const toggle=button('',()=>{
  mode=mode==='draw'?'tap':'draw';selected=[];status.textContent='';refresh();
 });
 const undo=button('一つ戻す',()=>{
  groups.pop();selected=[];refresh();status.textContent='最後の組を外しました。';
 });
 const reset=button('全部やり直す',()=>{
  groups=[];selected=[];refresh();status.textContent='組を全部外しました。';
 });
 const swap=button('同じ点を縦に見る',()=>{
  phase=1;groups=[];selected=[];mode='model';status.textContent='';refresh();toggle.focus();
 });
 svg.addEventListener('pointerup',()=>{stroke=trail.getAttribute('points')||'';},true);
 EnclosureInput.attach(svg,dots,ids=>{if(mode==='draw')accept(ids,stroke);});
 const controls=element('div','','practice-enclosure-tools');
 controls.append(toggle,undo,reset,swap);
 panel.append(instruction,svg,choices,controls,status);
 host.append(panel);
 refresh();
 toggle.focus();
}

function makeModelFigure(clock,viewBox,description){
 const ns='http://www.w3.org/2000/svg';
 function node(tag,attrs,content){
  const item=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))item.setAttribute(k,v);
  if(content)item.textContent=content;
  return item;
 }
 const svg=node('svg',{viewBox,role:'img','aria-label':description});
 clock.append(svg);
 return {svg,node};
}
function drawCircleSectors(scene,host){
 const assembled=scene.phase>0;
 const description=assembled?'同じ８個の扇形を上下交互に並べた図。縦は半径。横は円周の半分に近づく。':'半径21cmの円を中心から８等分した図。';
 const {svg,node}=makeModelFigure(host,'0 0 420 184',description);
 const r=72, half=r*Math.sin(Math.PI/8), height=r*Math.cos(Math.PI/8);
 const wedge='M 0 0 L '+(-half)+' '+(-height)+' A 72 72 0 0 1 '+half+' '+(-height)+' Z';
 for(let i=0;i<8;i++){
  const transform=assembled
   ?'translate('+(86+i*half)+' '+(i%2===0?126:(126-height))+') rotate('+(i%2?180:0)+')'
   :'translate(210 90) rotate('+(i*45)+')';
  svg.append(node('path',{d:wedge,transform,fill:i%2?'#f1ddad':'#badfca',stroke:'#183334','stroke-width':1.5}));
 }
 if(assembled){
  svg.append(node('text',{x:105,y:155,'font-size':17,fill:'#183334'},'横 ≈ 円周の半分'));
  svg.append(node('text',{x:338,y:100,'font-size':17,fill:'#183334'},'半径'));
 }else svg.append(node('text',{x:292,y:95,'font-size':15,fill:'#183334'},'半径21cm'));
}
function drawPracticeDots(scene,host){
 const counts=new Map();
 for(const v of scene.values)counts.set(v,(counts.get(v)||0)+1);
 const min=Math.min(...counts.keys()),max=Math.max(...counts.keys());
 const {svg,node}=makeModelFigure(host,'0 0 420 190',[...counts].sort(([a],[b])=>a-b).map(([v,n])=>'値'+v+'に'+n+'個').join('、'));
 const x=v=>45+330*(v-min)/Math.max(max-min,1);
 svg.append(node('line',{x1:29,y1:151,x2:391,y2:151,stroke:'#183334','stroke-width':2}));
 for(let v=min;v<=max;v++){
  svg.append(node('line',{x1:x(v),y1:151,x2:x(v),y2:160,stroke:'#183334'}));
  svg.append(node('text',{x:x(v),y:179,'text-anchor':'middle','font-size':16,fill:'#183334'},String(v)));
  for(let i=0;i<(counts.get(v)||0);i++){
   const marked=scene.target.includes(v);
   svg.append(node('circle',{cx:x(v),cy:139-17*i,r:6,fill:marked?'#9a4e0a':'#176659',stroke:'#183334','stroke-width':marked?2:1}));
  }
 }
}
function drawApproxGrid(scene,host){
 const {svg,node}=makeModelFigure(host,'0 0 350 166','６列３行のます目。形に完全に含まれる14ますと、外周が横切る四隅の４ます。');
 svg.append(node('polygon',{points:'55,18 282,18 306,35 306,122 274,144 57,144 42,118 42,42',fill:'#d2eadf',stroke:'#176659','stroke-width':3}));
 const cell=44,row=42;
 for(let i=0;i<=6;i++)svg.append(node('line',{x1:42+i*cell,y1:18,x2:42+i*cell,y2:144,stroke:'#46605c'}));
 for(let i=0;i<=3;i++)svg.append(node('line',{x1:42,y1:18+i*row,x2:306,y2:18+i*row,stroke:'#46605c'}));
 if(scene.phase)for(const [x,y] of [[64,45],[284,45],[64,128],[284,128]])svg.append(node('text',{x,y,'text-anchor':'middle','font-size':16,fill:'#69370a'},'約½'));
}

function drawFractionGrid(scene,host){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 390 150');
 svg.setAttribute('role','img');
 svg.setAttribute('aria-label',scene.phase?'横13列、縦４行。左７列と上３行の重なりは21ます。':'横を13列に分け、そのうち左７列を選んだ帯。');
 const slots=scene.phase?4:1;
 for(let col=0;col<13;col++){
  for(let row=0;row<slots;row++){
   const cell=document.createElementNS(ns,'rect');
   cell.setAttribute('x',String(13+28*col));
   cell.setAttribute('y',String(16+28*row));
   cell.setAttribute('width','28');
   cell.setAttribute('height',String(slots===1?112:28));
   const fill=col<7?(scene.phase&&row<3?'#176659':'#c7e5ca'):(scene.phase&&row<3?'#f3dfad':'white');
   cell.setAttribute('fill',fill);
   cell.setAttribute('stroke','#183334');
   if(scene.phase&&row<3&&col<7)cell.setAttribute('stroke-width','1.6');
   svg.append(cell);
  }
 }
 host.append(svg);
}

function drawGeometryExample(scene,host){
 const ns='http://www.w3.org/2000/svg';
 const node=(tag,attrs,label)=>{
  const item=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value);
  if(label)item.textContent=label;
  return item;
 };
 const triangle=scene.kind==='triangle-area-demo';
 const angle=scene.kind==='tri-angle-demo'||scene.kind==='quad-angle-demo';
 const description=angle?'角の大きさと、残りの角を示した図。':triangle
  ?'底辺30cm、高さ14cmの三角形。'+(scene.pair?'同じ三角形を逆向きに合わせた平行四辺形。':'高さの足に直角の印。')
  :scene.frame===2?'点PとY、点QとZ、点RとXを重ねた三角形。':'同じ形で向きの違う合同な二つの三角形。';
 const svg=node('svg',{viewBox:'0 0 440 196',role:'img','aria-label':description});
 const line=(x1,y1,x2,y2,stroke='#153a31')=>node('line',{x1,y1,x2,y2,stroke,'stroke-width':3});
 const text=(x,y,label)=>node('text',{x,y,fill:'#183334','font-size':19},label);
 const polygon=(points,fill)=>node('polygon',{points:points.map(p=>p.join(',')).join(' '),fill,stroke:'#183334','stroke-width':2});
 if(angle){
  if(scene.kind==='tri-angle-demo'){
   svg.append(polygon([[51,130],[388,130],[253,87]],'#d2eadf'),text(59,159,'12°'),text(350,159,'18°'),text(218,71,scene.frame===2?'150°':'□°'));
  }else{
   svg.append(polygon([[55,158],[325,158],[245,19],[201,35]],'#d2eadf'),text(47,151,'40°'),text(315,150,'60°'),text(251,28,'100°'),text(145,33,scene.frame===2?'160°':'□°'));
   if(scene.frame)svg.append(line(55,158,245,19,'#924602'));
  }
 }else if(triangle){
  if(scene.pair)svg.append(polygon([[90,148],[55,38],[285,38]],'#f7e6ca'));
  svg.append(polygon([[90,148],[320,148],[285,38]],'#d2eadf'));
  const height=line(285,38,285,148);
  height.setAttribute('stroke-dasharray','5 4');
  svg.append(height,node('path',{d:'M 270 148 V 133 H 285',stroke:'#183334',fill:'none','stroke-width':2}),text(294,98,'14cm'),text(182,177,'30cm'));
 }else{
  const original=[[43,138],[173,138],[95,48]];
  const rotated=[[361,56],[231,56],[309,146]];
  svg.append(polygon(original,'#d2eadf'));
  if(scene.frame===2){
   svg.append(line(...original[0],...original[2],'#924602'));
   [['P・Y',28,163],['Q・Z',148,163],['R・X',77,36]].forEach(([label,x,y])=>svg.append(text(x,y,label)));
   svg.append(text(231,105,'対応する辺が重なる'));
  }else{
   svg.append(polygon(rotated,'#f7e6ca'));
   if(scene.frame===1)svg.append(line(...original[0],...original[2],'#924602'),line(...rotated[0],...rotated[2],'#924602'));
   [['P',36,160],['Q',169,160],['R',89,37],['Y',361,47],['Z',220,47],['X',303,169]].forEach(([label,x,y])=>svg.append(text(x,y,label)));
  }
 }
 host.append(svg);
}

function drawAverageBoxes(scene,host){
 const ns='http://www.w3.org/2000/svg';
 function node(tag,attrs,content){
  const item=document.createElementNS(ns,tag);
  for(const [key,value] of Object.entries(attrs))item.setAttribute(key,value);
  if(content)item.textContent=content;
  return item;
 }
 const label='箱A、B、Cの個数は順に'+scene.counts.join('、')+'。合計は45こ。'+(scene.transfer?'AからBへ３こ移しました。':'');
 const svg=node('svg',{viewBox:'0 0 390 170',role:'img','aria-label':label});
 scene.counts.forEach((count,row)=>{
  const y=28+row*43;
  svg.append(node('text',{x:10,y:y+5,fill:'#183334','font-size':16},'ABC'[row]));
  for(let i=0;i<count;i++){
   const moved=scene.transfer&&row===1&&i>=12;
   svg.append(node('circle',{cx:34+17*i,cy:y,r:6,fill:moved?'white':'#176659',stroke:moved?'#924602':'#176659','stroke-width':moved?3:1}));
  }
  svg.append(node('text',{x:350,y:y+5,fill:'#183334','font-size':17},String(count)));
 });
 if(scene.transfer)svg.append(node('text',{x:24,y:152,fill:'#183334','font-size':17},'白い３こを A から B へ'));
 host.append(svg);
}

function drawStraightAngle(scene,host){
 const ns='http://www.w3.org/2000/svg';
 function node(tag,attrs,content){
  const item=document.createElementNS(ns,tag);
  for(const [name,value] of Object.entries(attrs))item.setAttribute(name,value);
  if(content)item.textContent=content;
  return item;
 }
 const description=scene.known?'180度の直線の角を'+scene.known+'度と'+(scene.complete?(180-scene.known)+'度':'もう一方の角')+'に分けた図。':'180度を表す、まっすぐな角。';
 const svg=node('svg',{viewBox:'0 0 360 170',role:'img','aria-label':description});
 svg.append(node('path',{d:'M 30 139 H 330 M 128 139 A 52 52 0 0 1 232 139',stroke:'#183334',fill:'none','stroke-width':2}));
 svg.append(node('circle',{cx:180,cy:139,r:4,fill:'#183334'}));
 if(scene.known){
  const a=scene.known*Math.PI/180;
  svg.append(node('line',{x1:180,y1:139,x2:180+116*Math.cos(a),y2:139-116*Math.sin(a),stroke:'#176659','stroke-width':3}));
  svg.append(node('text',{x:240,y:111,fill:'#183334','font-size':18},scene.known+'°'));
  svg.append(node('text',{x:62,y:111,fill:'#183334','font-size':18},scene.complete?(180-scene.known)+'°':'□°'));
 }else svg.append(node('text',{x:156,y:66,fill:'#183334','font-size':18},'180°'));
 host.append(svg);
}

function showFirstExample(model,topic) {
 const host=$('textbook-lesson');
 stopTextbookPlayback();
 host.hidden=false;
 let index=0;
 function draw(focus=false){
  const [diagram,caption]=model.frames[index];
  const step=element('p','見本 '+(index+1)+'（全'+model.frames.length+'手）','format');
  if(focus)step.tabIndex=-1;
  const figure=element('p',diagram,'practice-model-figure');
  const next=button(index<model.frames.length-1?'つぎの動き':'見本をはじめから',()=>{
   index=(index+1)%model.frames.length;draw(true);
  });
  const clock=element('div','');
  const scene=model.scenes?.[index];
  if(scene){
   clock.className='visual-board';
   if(scene.kind==='straight-angle')drawStraightAngle(scene,clock);
   else if(scene.kind==='circle-sectors')drawCircleSectors(scene,clock);
   else if(scene.kind==='practice-dots')drawPracticeDots(scene,clock);
   else if(scene.kind==='approx-grid')drawApproxGrid(scene,clock);
   else if(scene.kind==='fraction-grid')drawFractionGrid(scene,clock);
   else if(scene.kind==='average-boxes')drawAverageBoxes(scene,clock);
   else if(['triangle-area-demo','congruent-demo','tri-angle-demo','quad-angle-demo'].includes(scene.kind))drawGeometryExample(scene,clock);
   else drawTextbookScene(scene,clock,topic);
  }
  else if(model.clock)renderVisualTask({prompt:'見本\n図データ：'+JSON.stringify({kind:'clock',hour:model.clock,minute:0})},clock,'tb-me1-clock');
  else if(topic==='tb-me3-length-measure'){
   renderVisualTask({prompt:'見本\n図データ：'+JSON.stringify({kind:'ruler',a:3,b:8,start:3,step:1,unit:'cm'})},clock,topic);
  }else if(topic==='tb-me3-weight-measure'){
   renderVisualTask({prompt:'見本\n図データ：'+JSON.stringify({kind:'ruler',a:1,b:2,start:15,step:5,unit:'g'})},clock,topic);
  }else{
   const chart={
    'tb-d3-bar':{kind:'bar',values:[24,16],step:4},
    'tb-d3-classify-table':{kind:'table',table:[['くだもの','印'],['りんご',index?'│││':''],['なし',index?'││':''],['みかん',index?'││':'']]}
   }[topic];
   if(chart)renderVisualTask({prompt:'見本\n図データ：'+JSON.stringify(chart)},clock,topic);
   else clock.hidden=true;
  }
  host.replaceChildren(step,clock,figure,element('p',caption),next);
  const resource=exampleResource(model,topic);
  if(resource)host.append(element('p',''),resource);
  if(model.grouping&&index===model.frames.length-1){
   const launch=button('別の図で まとまりを作る',()=>{
    launch.remove();
    showGroupingPractice(host,topic,model.grouping);
   });
   host.append(launch);
  }
  if(focus)step.focus();
 }
 draw();
}

function renderAttempt(p,s){
 $('mode').textContent=s.automatic?'おまかせコース':p.mode==='recall'?'おさらい':'やってみよう';renderMathText($('topic-title'),label(p.topic));$('counter').textContent=`${s.count+1}問目 / ${s.automatic?6:state.max_questions}問まで`;$('bar').style.width=(s.count/(s.automatic?6:state.max_questions)*100)+'%';
 if(draftItem!==p.item_id){draftItem=p.item_id;drafts={};choice=null;rationalMode='fraction';loadDraft(p.item_id);}const raw=p.item.prompt.split('\n図データ：')[0];const listed=[...raw.matchAll(/\n(\d+)[：:]\s*([^\n]+)/g)].map(m=>({value:Number(m[1]),text:m[2]}));const options=listed.length>=2?listed:[];
 const question=renderVisualTask(p.item,$('visual-task'),p.topic);renderMathText($('question'),friendly(options.length?question.replace(/\n正しいものの番号を入力してください。/g,'').replace(/\n\d+[：:][^\n]*/g,''):question));
 document.querySelector('.problem-scroll').classList.toggle('equation',!options.length&&$('visual-task').hidden&&!question.includes('\n')&&/^[\d\s＋+−×÷=＝\/?.-]+$/.test(question));
 $('choice-answers').hidden=!options.length;$('choice-answers').replaceChildren(...options.map(o=>{const b=button(friendly(o.text),()=>{choice=o.value;keepDraft();$('choice-answers').querySelectorAll('button').forEach(x=>{const selected=x===b;x.classList.toggle('selected',selected);x.setAttribute('aria-pressed',String(selected));});$('format').textContent='選んだら「答えを確かめる」';});b.dataset.value=o.value;b.classList.toggle('selected',choice===o.value);b.setAttribute('aria-pressed',String(choice===o.value));return b;}));
 $('answer-fields').hidden=!!options.length;if(options.length){$('answer-fields').replaceChildren();$('format').textContent='答えを選んでください。';}else renderInputs(p.item.response_type==='rational');
 const model=firstExample(p);
 const host=$('practice-first-example');
 const offer=model&&!detour()&&p.mode!=='recall'&&(!state.session_summary?.some(row=>row.topic===p.topic)||p.hint_used);
 host.hidden=!offer;host.replaceChildren();
 if(offer){
  if(p.hint_used)host.append(element('p',model.cue,'format'));
  host.append(button(p.hint_used?'見本をもう一度見る':'別の数で やり方を見る',()=>act('support',{kind:'hint',demo:true})));
 }
 $('reveal').textContent=p.topic.startsWith('tb-')?'答えと図解を見る':'答えと考え方を見る';
 $('steps').replaceChildren(...Array.from({length:s.automatic?6:state.max_questions},(_,i)=>element('span',i<s.count?'✓':String(i+1),i<s.count?'done':i===s.count?'current':'')));
 const f=family(state.topics.find(t=>t.id===p.topic));$('topic-title').style.setProperty('--topic-color',domainColors[f]);$('mode').textContent=domainIcons[f]+' '+$('mode').textContent;
}
function renderInputs(rational){
 const host=$('answer-fields');host.replaceChildren();const fields=rational?(rationalMode==='fraction'?[['n','分子'],['d','分母']]:[['decimal','答え']]):[['value','答え']];
 const stack=rational&&rationalMode==='fraction'?element('div','','fraction-input'):host;
 if(stack!==host){stack.setAttribute('role','group');stack.setAttribute('aria-label','分数の答え。上が分子、下が分母');host.append(stack);}
 for(const [id,text]of fields){const l=element('label',''),i=document.createElement('input');l.append(element('span',text,stack!==host?'fraction-field-label':''));i.id=id;i.type='text';i.inputMode='decimal';i.autocomplete='off';i.required=true;i.value=drafts[id]||'';i.oninput=()=>{drafts[id]=i.value;keepDraft();};l.append(i);stack.append(l);}
 const policy=state.pending?.item.form_policy;
 if(rational&&(!policy||policy.kind==='value_only'))host.append(button(rationalMode==='fraction'?'小数・整数で入れる':'分数で入れる',()=>{for(const i of host.querySelectorAll('input'))drafts[i.id]=i.value;rationalMode=rationalMode==='fraction'?'decimal':'fraction';keepDraft();renderInputs(true);},'input-switch'));
 $('format').textContent=policy?.kind==='required_denominator'?`分母を${state.pending.item.required_denominator}にして、分子と分母を入力してください。`:policy?.kind==='reduced_fraction'?'これ以上約分できない分数で、分子と分母を入力してください。':rational?(rationalMode==='fraction'?'分数で答えよう。':'小数・整数で答えよう。'):'答えを入力してください。';
 // Keep mobile keyboards closed until the learner taps the answer field.
 if(!detour()&&matchMedia('(min-width:701px)').matches)requestAnimationFrame(()=>{if(!$('linked-topic-title'))host.querySelector('input')?.focus();});
}
function connections(){
 const owners=new Map();for(const t of state.topics){if(!owners.has(t.owner))owners.set(t.owner,[]);owners.get(t.owner).push(t.id);}
 const links=[];for(const t of state.topics)for(const q of t.prerequisites)links.push([q,t.id]);
 for(const e of state.connections){const from=owners.get(e.source),to=owners.get(e.target);if(from&&to)links.push([from[0],to[0]]);}
 return [...new Map(links.filter(([a,b])=>a!==b).map(e=>[e.join('|'),e])).values()];
}
function renderMap(){
 renderPath();
 $('domains').replaceChildren(...domains.map((text,i)=>{const b=button(domainIcons[i]+' '+text,()=>{domain=i;renderMap();$('tree-scroll').scrollTop=0;$('tree-scroll').scrollLeft=0;},i===domain?'active':'');b.style.setProperty('--topic-color',domainColors[i]);return b;}));
 const g=$('map-grade').value,topics=state.topics.filter(t=>family(t)===domain&&(!g||String(t.grade)===g));
 const checked=state.topics.filter(t=>t.progress==='checked'||t.progress==='review').length;$('map-count').textContent=checked?`自力2連続正答の記録：${checked}内容`:'まずは、ひとつから';
 const grades=g?[Number(g)]:[1,2,3,4,5,6],col=160,gap=15,row=78,pos={};
 const grouped=grades.map(grade=>topics.filter(t=>t.grade===grade));
 const height=Math.max(160,50+Math.max(...grouped.map(ts=>ts.length))*row),width=grades.length*col;
 const tree=$('tree');tree.replaceChildren();tree.style.width=width+'px';tree.style.height=height+'px';
 for(let c=0;c<grades.length;c++){const head=element('div',grades[c]+'年','tree-grade');head.style.left=c*col+'px';head.style.width=col+'px';tree.append(head);grouped[c].forEach((t,r)=>{pos[t.id]={x:c*col+gap/2,y:45+r*row};});}
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.classList.add('tree-links');svg.setAttribute('width',width);svg.setAttribute('height',height);
 for(const [a,b]of connections()){if(!pos[a]||!pos[b])continue;const p=pos[a],q=pos[b],path=document.createElementNS(ns,'path');const x1=p.x+col-gap,y1=p.y+30,x2=q.x,y2=q.y+30;
 // Route along column gutters, so a crossing does not look like an extra node connection.
 const gutter=p.x+col-gap/2;path.setAttribute('d',p.x===q.x?`M ${x1} ${y1} H ${gutter} V ${y2} H ${x2+col-gap}`:`M ${x1} ${y1} C ${x1+18} ${y1}, ${x2-18} ${y2}, ${x2} ${y2}`);path.dataset.from=a;path.dataset.to=b;svg.append(path);}
 tree.append(svg);
 for(const t of topics){const b=button('',()=>openNode(t.id),'tree-node '+t.progress);b.dataset.id=t.id;b.style.left=pos[t.id].x+'px';b.style.top=pos[t.id].y+'px';b.style.width=(col-gap)+'px';b.append(element('span',marks[t.progress],'mark'),element('span',label(t.id),'node-label'));b.setAttribute('aria-label',label(t.id)+'、'+names[t.progress]);b.onpointerenter=()=>highlightNode(t.id);b.onfocus=()=>highlightNode(t.id);tree.append(b);}
 if(!topics.length)tree.append(element('p','この学年の内容は、ほかの系統を見てね。','empty'));
}
function renderPath(){
 const host=$('small-path');host.replaceChildren();
 const rows=state.session_summary||[];host.append(element('h2','今日やったこと'));
 host.append(element('p',rows.length?rows.map(r=>label(r.topic)+'・'+r.attempts+'問').join(' / '):'ここから、ひとつずつ始められます。'));
 const next=state.next_topics[0];host.append(element('h2','次におすすめ'));
 if(next){host.append(topicButton(next,label(next),()=>start(next,state.due.includes(next)?'review':'diagnostic')));const weak=state.plan?.remaining||[],t=state.topics.find(t=>t.id===next);const reason=state.due.includes(next)?'おさらいの時期です':weak.includes(next)?'前の取り組みから確かめたい内容です':t.prerequisites.length&&t.prerequisites.every(q=>state.topics.find(x=>x.id===q)?.progress==='checked')?'前に取り組んだ内容の先につながります':t.progress==='trying'?'前に取り組んだ内容を続けられます':'これから取り組める内容です';host.append(element('p',reason,'format'));
 const related=[...new Set(connections().filter(e=>e.includes(next)).flat())].filter(id=>id!==next).slice(0,3);if(related.length){host.append(element('h2','つながる内容'));const list=element('div','','path-relations');list.append(...related.map(id=>topicButton(id,label(id),()=>openNode(id))));host.append(list);}}
 else host.append(element('p','全体マップから、気になる内容を選べます。'));
}
function highlightNode(id){const links=connections(),related=new Set([id,...links.filter(e=>e.includes(id)).flat()]);$('tree').querySelectorAll('.tree-node').forEach(b=>b.classList.toggle('related',related.has(b.dataset.id)));$('tree').querySelectorAll('path').forEach(p=>p.classList.toggle('highlight',p.dataset.from===id||p.dataset.to===id));}
function openNode(id){selectedNode=id;highlightNode(id);const t=state.topics.find(t=>t.id===id);$('node-title').textContent=label(id);$('node-status').textContent=names[t.progress];const registry=typeof SansuDbLinks==='undefined'?null:SansuDbLinks;
 const step=registry?.exerciseSteps.find(([, ,...topics])=>topics.includes(id));
 $('node-practice').hidden=!step;
 if(step){
  const url=new URL(registry.appUrl(step[0],id));
  url.searchParams.set('via','map');
  $('node-practice-link').href=url.href;
 }
 const host=$('node-relations');host.replaceChildren();const links=connections();for(const [direction,title]of [['before','つながる土台'],['after','この先のつながり']]){const ids=[...new Set(links.filter(([a,b])=>direction==='before'?b===id:a===id).map(([a,b])=>direction==='before'?a:b))];host.append(element('h3',title,'relation-heading'));const list=element('div','','relation-list');list.append(...ids.map(q=>button(label(q),()=>openNode(q))));if(!ids.length)list.append(element('p','マップから、ほかの内容もえらべるよ。','format'));host.append(list);}openDialog('node-dialog');}
function renderReviews(){$('due').replaceChildren(...state.due.map(t=>{const row=element('div','','review-row');row.append(element('span',label(t)),button('やってみる',()=>start(t,'review')));return row;}));if(!state.due.length)$('due').append(element('p','今日のおさらいは、まだないよ。','empty'));$('scheduled').replaceChildren(...Object.entries(state.reviews).filter(([t])=>!state.due.includes(t)).sort((a,b)=>a[1].due_at.localeCompare(b[1].due_at)).map(([t,r])=>{const row=element('div','','scheduled-row');row.append(element('span',label(t)),element('span',new Date(r.due_at).toLocaleDateString('ja-JP',{month:'short',day:'numeric'})));return row;}));}
function normalized(id){return $(id).value.trim().replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xfee0)).replace(/−|－/g,'-').replace(/．/g,'.');}
function integer(id){const raw=normalized(id);if(!/^-?\d+$/.test(raw))throw Error();const n=Number(raw);if(!Number.isSafeInteger(n))throw Error();return n;}
function decimalResponse(){const raw=normalized('decimal');if(!/^-?\d+(\.\d{1,6})?$/.test(raw))throw Error();const parts=raw.split('.'),d=10**(parts[1]?.length||0),n=Number(parts.join(''));if(!Number.isSafeInteger(n))throw Error();return {n,d};}
$('answer-form').onsubmit=e=>{e.preventDefault();try{let response;if(!$('choice-answers').hidden){if(choice===null)throw Error();response=choice;}else if(state.pending.item.response_type==='rational'){response=rationalMode==='decimal'?decimalResponse():{n:integer('n'),d:integer('d')};if(response.d<=0)throw Error();}else response=integer('value');act('submit',{item_id:state.pending.item_id,response});}catch{$('error').textContent= !$('choice-answers').hidden?'答えをひとつ選んでください。':'数字を入力してください。分母は1以上だよ。';$('error').hidden=false;}};
$('start-selected').onclick=()=>start($('topic').value);$('start-recommended').onclick=()=>{screen='home';act('recommended',{grade:$('auto-grade').value?Number($('auto-grade').value):null});};$('auto-grade').onchange=updateRecommendation;$('grade').onchange=renderTopics;$('map-grade').onchange=renderMap;
$('skip').onclick=()=>act('submit',{item_id:state.pending.item_id,response:null});$('hint').onclick=()=>act('support',{kind:'hint'});$('reveal').onclick=()=>act('support',{kind:'answer'});$('pause').onclick=()=>{keepDraft();screen='home';act('pause');};
$('next-question').onclick=()=>act('continue');$('review-answer').onclick=()=>act('support',{kind:'answer',completed:true});
$('finish-result').onclick=()=>{screen='home';act('pause');};
$('go-home').onclick=()=>navigate('home');$('go-map').onclick=$('browse').onclick=()=>navigate('map');$('go-review').onclick=()=>navigate('review');$('close-support').onclick=$('back-question').onclick=closeSupport;$('support-dialog').addEventListener('close',stopTextbookPlayback);$('close-node').onclick=()=>$('node-dialog').close();$('node-start').onclick=()=>start(selectedNode);$('about').onclick=()=>openDialog('about-dialog');$('close-about').onclick=()=>$('about-dialog').close();
learningTransport.state().then(s=>{
 state=s;render();
 if(detour())$('detour-title').focus();
 else if($('linked-topic-title'))$('linked-topic-title').focus();
 else if($('result-screen').hidden)selectRequestedTopic();
}).catch(e=>{$('error').textContent=e.message==='browser_record_corrupt'?'保存記録を読み取れません。記録は消していません。「このアプリについて」から書き出せます。':e.message==='browser_version_stale'?'以前の版の記録が残っています。自動では消しません。「このアプリについて」から書き出せます。':'読みこめなかったよ。ページを開きなおしてね。';$('error').hidden=false;});

window.addEventListener('pageshow',event=>{
 if(!event.persisted)return;
 learningTransport.state().then(s=>{
  state=s;render(true);
 }).catch(()=>{$('error').textContent='続きの画面を読み込めませんでした。ページを開き直してください。';$('error').hidden=false;});
});
