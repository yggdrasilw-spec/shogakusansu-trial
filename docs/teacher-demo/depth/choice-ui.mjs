import {samples,choose,signs,differences,markDifference} from './operation-samples.mjs';
import {acceptCorrect,markCorrectHeading,soundSetting,stopCorrectSound} from '../checkup/correct-feedback.mjs';
import {network} from './island-model.mjs';
import {showMap} from './island-ui.mjs';
let net,links;
import {choiceBankFiles,loadChoiceBank} from './choice-bank.mjs';
import {childPilot} from './choice-flow.mjs';
import {evidencePilot} from './evidence-pilot.mjs';
import {beginWords,wordQuestion,markWord,followWord} from './choice-words.mjs';
import {diagram,labelsFor,aid} from './upper-visual.mjs';
import {answerUnit,displayAnswer,questionReason,examples} from './upper-guides.mjs';
import {view} from './early-pictures.mjs';
import {guides} from './early-content.mjs';
import {worked} from './examples.mjs';
import {shuffle} from './mixed.mjs';
const teacherDemo=location.pathname.split('/').includes('teacher-demo');
const out=document.querySelector('#view'),key=teacherDemo?'step:teacher-depth:choice:1':'depth-choice/1';
let graph,p,s,begin;
let mapFirst=new URLSearchParams(location.search).get('view')==='map';
const el=(tag,text='',cls='')=>{const x=document.createElement(tag);x.textContent=text;x.className=cls;return x};
const add=(...xs)=>out.append(...xs.filter(Boolean));
const b=(name,fn,style='')=>{const x=el('button',name,style);x.type='button';x.onclick=fn;return x};
const title=t=>el('h1',t),line=(t,c)=>el('p',t,c);
const action=(...xs)=>{const d=el('div','','actions');d.append(...xs.filter(Boolean));return d};
const page=v=>{s.screen=v;render()};
const laterKey=key+'/later';
function persist(){
 try{
   const copy=structuredClone(s);
   if(copy.words?.feedback)copy.words.feedback.value='';
   if(copy.feedback)copy.feedback.value='';
   localStorage.setItem(laterKey,JSON.stringify(copy));return true
 }catch{document.querySelector('#storage').textContent='この端末には 保存できません。';return false}
}
const save=()=>{
 if(s.keep&&!persist())s.keep=false;
 try{sessionStorage.setItem(key,JSON.stringify(s))}
 catch{document.querySelector('#storage').textContent='記録をのこせません。この画面のまま続けられます。'}
};
function audio(text){
 if(!window.speechSynthesis)return null;
 return b('よみあげ',()=>{
   stopCorrectSound();speechSynthesis.cancel();
   const u=new SpeechSynthesisUtterance(text.replaceAll('×',' かける ').replaceAll('÷',' わる ').replaceAll('−',' ひく '));
   u.lang='ja-JP';u.rate=.88;speechSynthesis.speak(u)
 })
}
const jsonFiles=new Map();
let loading,unavailable,recoverable;
function readJSON(path){
 if(!jsonFiles.has(path)){
   jsonFiles.set(path,fetch(path).then(r=>{
     if(!r.ok)throw Error(path+' '+r.status);
     return r.json()
   }).catch(error=>{jsonFiles.delete(path);throw error}))
 }
 return jsonFiles.get(path)
}
async function openGrade(request){
 if(loading)return;
 const {g,until,fromMap,restore,history}=request;
 loading=request;unavailable=null;render();
 try{
   const bank=await loadChoiceBank(readJSON,graph,g);
   const pilot=(teacherDemo?evidencePilot:childPilot)(bank,g,graph);
   const a=restore?.a??pilot.start(until,'wide',Date.now(),{history,sameLearner:!!history});
   if(request.browse)a.events.push(...request.browse.a.events);
   if(teacherDemo)pilot.refresh(a);
   p=pilot;
   s=restore??{g,a,screen:fromMap?'map':request.showHistory?'history':'run',words:null};
   recoverable=null
 }catch(error){
   console.error(error);
   if(error.message?.startsWith('Incomplete choice bank:')){
     for(const file of choiceBankFiles(g))jsonFiles.delete('../checkup/'+file)
   }
   unavailable=request;
   if(fromMap&&!request.browse)request.browse={g,a:{until:restore?.a.until??until,log:[],events:[]}}
 }finally{
   loading=null;render()
 }
}
function gradeStatus(){
 const request=unavailable||loading;
 add(title(request.g+'年の もんだい'));
 if(loading){add(line('もんだいを よみこんでいます。'));return}
 add(line('もんだいを ぜんぶ よみこめませんでした。つうしんを たしかめてね。'),
   b('もういちど よみこむ',()=>openGrade(request),'go'),
   b('学年を えらぶ',()=>{
     recoverable=request.restore??s??recoverable;
     unavailable=null;s=null;render()
   }));
 if(!request.browse)add(b('ちずを みる',()=>{
   request.browse={g:request.g,a:{until:request.restore?.a.until??request.until,log:[],events:[]}};
   render()
 }));
 if(request.browse)showMap({s:request.browse,p:null,net,links,save:()=>{},page:()=>{},render,el,add,b,line,title,action,fold,rowLabel,audio})
}

function home(){
 add(title(mapFirst?'ちずで みる 学年は？':'どの 学年で ためす？'),
     line(mapFirst?'学年を えらんで、気になる ところを ひらこう。':'はじめは 5もんまで。計算は あとで 1もんずつ えらべます。とちゅうで やすめます。'));
 add(b(mapFirst?'もんだいから はじめる':'まなびの ちずを みる',()=>{mapFirst=!mapFirst;render()}));
 let old;
 try{old=JSON.parse(localStorage.getItem(laterKey))}catch{}
 if(old?.keep&&old.a?.v===2&&old.a.gradeLevel===old.g&&Array.isArray(old.a.survey)){
   add(line('この端末に つづきが あります。自分の 記録の ときだけ 開いてね。'),
    b('前の つづきから',()=>openGrade({g:old.g,restore:old}),'go'),
    b('保存を 消す',()=>{if(confirm('保存した つづきを 消しますか？')){localStorage.removeItem(laterKey);render()}}))
 }
 if(recoverable)add(b('この タブの つづきから',()=>openGrade({g:recoverable.g,restore:recoverable}),'go'));
 const range=el('input'),sync=el('input');
 range.type=sync.type='checkbox';range.checked=true;
 const label=(x,t)=>{const l=el('label');l.append(x,' '+t);return l};
 const reviewGrade=Number(new URLSearchParams(location.search).get('g'));
 if(Number.isInteger(reviewGrade)&&reviewGrade>=1&&reviewGrade<=6)add(line('確認する学年：'+reviewGrade+'年'));
 const grid=el('div','','grade');
 for(let g=1;g<=6;g++)grid.append(b(g+'年',()=>{
   let history=null;
   const useHistory=!teacherDemo&&sync.checked;
   if(useHistory)try{history=JSON.parse(localStorage.getItem('sansu-step:checkup:1'))}catch{}
   openGrade({g,until:range.checked,fromMap:mapFirst,history,showHistory:useHistory})
 },'go'));
 add(label(range,'まえの 学年も ふくむ'),grid,
    teacherDemo?line('教員向けの試作です。架空の回答でお試しください。','tags'):label(sync,'自分の 算数ステップの 記録を つかう'),
    !teacherDemo&&line('みんなで つかう ときは、チェックを はずしてね。','tags'),audio('がくねんを えらびます。はじめは ごもんまで。'))
}
function fold(t){const d=el('details');d.append(el('summary',t));return d}
function pause(){
 s.back=s.screen;page('pause')
}
function form(opts,send,{unit='',fraction=false,expression=false,decimal=false}={}){
 const f=el('form'),err=el('div'),x=el('input');
 err.setAttribute('role','alert');let value='';
 if(opts){
   const buttons=opts.map((o,i)=>{
     const z=b(o.text,()=>{value=o.value;buttons.forEach(y=>y.setAttribute('aria-pressed',String(y===z)))},o.fig?'option':'');
     if(o.fig)z.append(o.fig);z.setAttribute('aria-pressed','false');return z
   });f.append(...buttons,el('br'))
 }else{
   x.setAttribute('aria-label',expression?'しき':'こたえ '+unit);
   x.maxLength=expression?48:26;x.autocomplete='off';x.inputMode=expression||fraction?'text':decimal?'decimal':'numeric';
   f.append(x,el('span',' '+unit));
   if(fraction||expression){
     const keys=el('div','','keys');
     const ops=expression?(s.g===1?'＋−□＝':s.g===2?'＋−×□＝':s.g===3?'＋−×÷□＝':'＋−×÷□＝/()'):'/';
     for(const op of ops)keys.append(b(op,()=>{x.setRangeText(op,x.selectionStart,x.selectionEnd,'end');x.focus()}));
     f.append(keys);if(fraction)f.append(el('small','分数は 2/3 のように 入れます。'))
   }
 }
 const submit=el('button','これにする','go');submit.type='submit';
 const run=(reason='')=>{
   const v=reason?'':opts?value:x.value.normalize('NFKC').replace(/\s/g,'').replaceAll('−','-');
   if(!reason&&(!v||(!opts&&expression&&!/^[0-9.□+×÷*xX=()/\-]+$/.test(v))||(!opts&&fraction&&!/^\d+\/\d+$/.test(v)))){
     err.textContent=opts?'ひとつ えらんでね。':fraction?'分数を 入れてね。':'数や 式を 入れてね。';return
   }
   try{send(v,reason)}catch(e){if(e.message!=='invalid_input'&&e.message!=='input')throw e;
     err.textContent='いれかたを たしかめてね。まだ かぞえません。'}
 };
 f.append(err,submit);f.onsubmit=e=>{e.preventDefault();run()};
 const d=fold('あとで・こまった');
 for(const [reason,t] of Object.entries({reading:'よみにくい',input:'書きにくい',guess:'あてずっぽう',unsure:'まだ わからない'}))d.append(b(t,()=>run(reason)));
 add(f,b('おしえて',()=>run('support'),'teach'),d,b('ここで やすむ',pause));
 begin=performance.now()
}
const reasonText={reading:'よみにくい',input:'書きにくい',guess:'予想',unsure:'わからない'};
const names={correct:'○ せいかい',wrong:'もういちど 見よう',contrast:'もういちど 見よう',review:'この式は まだ 確かめられません',help:'いっしょに 見よう',held:'あとで いいよ'};
const why={
 NCOUNT1:'● ● ● ●　ひとつずつ、1、2、3、4。',
 ALIGN1:'はしを そろえると 1は 5ます、2は 4ます。1が 1ます ながいね。',
 FEATURE1:'はこ・さいころ・たてた つつ。3こが ぴたっと つきます。',
 PICT1:'2ばんの れつは ● ● ● ● ●。5こです。',
 MATCH1:'7こから おさらの 4まいに 1こずつ のせると、7 − 4 ＝ 3。',
 ADD1:'6こに 3こ たすよ。7、8、9。',
 PLACE1:'100が 3こ、10が 0こ、1が 5こ。十のくらいに 0を おくよ。',
 TRIQUAD1:'△と ▽。むきが かわっても 3本の 線で かこまれているよ。',
 CAPCAL1:'2 L は 20 dL。20 ＋ 4 ＋ 3 ＝ 27 dL。',
 CHARTCOPY1:'Aは 3つ、Bは 5つ。りょうほうが あうのは 3ばん。',
 ADDUNDO1:'あとから 入れた 3こを もどすと、11 − 3 ＝ 8。',
 B1:'52を 40と12に わけます。12−8＝4、40−20＝20。あわせて24。',
 DFACT1:'8 × 4 ＝ 32。8が4つ分です。',
 'G3CIRCLE-1':'直径は 半径の2本分。12 ÷ 2 ＝ 6 cm。',
 'G3B3TICKS-1':'21 cmを 7つに分けると ひと目もりは 3 cm。AからBは 4つ分。3 × 4 ＝ 12 cm。',
 'G3BAR-1':'2組の14人と 1組の6人を くらべます。14 − 6 ＝ 8人。',
 'G3B2BOX-1':'のこった 14まいに、わたした 6まいを もどします。14 ＋ 6 ＝ 20。',
 'G3FSUM-1':'1/5 が 1こと3こ。1/5が 4こで 4/5。',
 'G5B2MULT-1':'6、12、18…と6ずつ増えます。8番目は6 × 8 ＝ 48。',
 'G5B4AREA-1':'高さは直角の印がある6 cm。12 × 6 ÷ 2 ＝ 36 cm²。',
 'G5MEAN-1':'0も記録に入れます。記録なしは除き、（10＋0＋14）÷3＝8個。',
 'G5B2EXPR-1':'7個ずつ4袋。7＋7＋7＋7を短く書くと7×4です。',
 'G5B2MUL-1':'34×6＝204。もとの数は100倍と10倍にしたので、積を1000でわります。'
};
function recordTable(rows){
 const t=el('table');t.style.cssText='width:100%;max-width:28rem;border-collapse:collapse;margin:.6rem 0';
 const describe=rows.map(r=>r.join('、')).join('。');t.setAttribute('aria-label',describe);
 for(const [i,row] of rows.entries()){
   const tr=t.insertRow();
   for(const [j,value] of row.entries()){
     const cell=el(!i||!j?'th':'td',value);
     if(!i||!j)cell.scope=i?'row':'col';
     cell.style.cssText='border:1px solid #688599;padding:5px;text-align:center;overflow-wrap:anywhere';
     if(!i||!j)cell.style.backgroundColor='#e8f4fa';
     if(value==='円'||value==='四角'){
       const shape=el('span');shape.setAttribute('aria-hidden','true');
       shape.style.cssText='display:inline-block;vertical-align:middle;width:22px;height:22px;border:2px solid currentColor;margin:0 4px 3px 0;border-radius:'+(value==='円'?'50%':'0');
       cell.prepend(shape)
     }
     tr.append(cell)
   }
 }
 return t
}
function presentation(q){
 if(q.table||q.why)return {prompt:q.prompt,fig:q.table&&recordTable(q.table),unit:q.choices?'':q.unit||'こ',
   options:q.labels?.map((text,i)=>({value:q.choices[i],text}))};
 const code=p.of.get(q.id),early=p.family(code).grade<=2;
 const v=early?view(code,q):{};
 if(!v.fig&&(!v.prompt||v.prompt===q.prompt)){
   const d=diagram(q);v.prompt=d.prompt;v.fig=d.svg
 }
 v.unit=q.choices?'':v.unit||answerUnit(q)||'';
 v.options??=q.choices?.map((value,i)=>({value,text:labelsFor(q)?.[i]||value}));
 if(v.options)for(const [i,o] of v.options.entries())if(o.fig)o.text=(i+1)+'ばん';
 return v
}
const format=(q,v)=>q.format==='decimal'&&/^\d+\/\d+$/.test(v)?String(v.split('/')[0]/v.split('/')[1]):v;
function display(v,q,value){return v.options?.find(x=>x.value===value)?.text??(format(q,value)+(v.unit?' '+v.unit:''))}
function problem(){
 const a=s.a;
 if(a.lesson)return lesson();
 if(a.offer)return offer();
 const t=p.plan(a);
 if(!t)return checkpoint();
 const q=p.q(t.id),v=presentation(q);
 const words=[v.prompt,v.fig?.getAttribute('aria-label'),...(v.options||[]).map(o=>o.fig?.getAttribute('aria-label')||o.text)].filter(Boolean).join('。');
 const prog=el('progress');prog.max=a.limit;prog.value=a.used;prog.setAttribute('aria-label','ここまでの もんだい');
 if(t.stage==='manual')add(el('small','自分で えらんだ もんだい'));
 add(el('small',a.gradeLevel+'年　この回は '+(a.used+1)+' / '+a.limit+' もんまで'),prog,title(v.prompt),v.fig,audio(words));
 form(v.options,(value,reason)=>{
    const row=p.answer(a,q.id,value,reason,Date.now(),(performance.now()-begin)/1000);
    if(row.kind==='correct')acceptCorrect();
    s.feedback={id:row.id,value};page('feedback')
 },{unit:v.unit,fraction:q.format==='fraction'&&!v.unit,decimal:q.format==='decimal'})
}
function feedback(){
 const r=s.a.log.at(-1),q=p.feedbackForm?p.feedbackForm(r):p.q(r.id),v=presentation(q);
 const heading=title(names[r.kind]);if(r.kind==='correct')markCorrectHeading(heading);add(heading);
 if(r.kind==='held')add(line((reasonText[r.reason]||'あとで')+'。まちがいには かぞえません。','tone'));
 else{
   if(r.kind==='help')add(line('お手本です。自分で とけた数には 入りません。'));
   else if(s.feedback.value) add(line('あなたの 答え　'+display(v,q,s.feedback.value)));
   const whyHere=q.why||questionReason(q)||why[q.id];
   if(r.evidenceHold==='different-edition')add(line('まえの もんだいの 記録だよ。いまの もんだいは まだ ためしていないよ。','tone'));
   else if(r.evidenceHold)add(line('れんしゅうの 記録だよ。自分で たしかめた数には 入れないよ。','tone'));
   if(r.limited)add(line('この こたえは あっているよ。ちがう ときは まだ たしかめていないよ。','tone'));
   if(r.interrupted&&!r.evidenceHold)add(line('お手本や 問題の 変更が あったので、続けて できた数には 入れません。','tone'));
   add(line('答え　'+display(v,q,q.choices?q.answer:displayAnswer(q)),'feedback'));
   const fig=v.options?.find(x=>x.value===q.answer)?.fig||v.fig;
   if(fig)add(fig);
   else if(/^G6(?:FMULMEAN|DIVMEAN)-/.test(q.id)){
     const [num,den]=q.prompt.match(/(\d+)\/(\d+)\s*倍/).slice(1).map(Number);
     const [from,to]=q.id.startsWith('G6FMULMEAN-')?[den,num]:[num,den];
     const one=Number(displayAnswer(q))/to;
     const bars=el('div','','part-bars');
     for(const n of [from,to]){
       const bar=el('div');
       bar.style.width=100*n/Math.max(from,to)+'%';
       for(let i=0;i<n;i++)bar.append(el('i'));
       bar.setAttribute('aria-hidden','true');
       bars.append(el('small',n+'つ分　'+(n===to?displayAnswer(q):one*n)+' '+v.unit),bar)
     }
     add(bars)
   }
   else if([4,6].includes(p.family(r.c).grade))add(aid(q,null,'answer'));
   else add(line(v.prompt,'tone'));
   if(whyHere)add(line(whyHere));
   else add(line('考え方の例　'+example(r.c),'step'));
   add(audio('こたえ。'+display(v,q,q.choices?q.answer:displayAnswer(q))+'。'+(whyHere||example(r.c))))
 }
 add(b('つぎへ',()=>{
   delete s.feedback;
   if(r.kind==='help'&&p.reserve(s.a,r.c,'repair').length)p.decide(s.a,'learn');
   page('run')
 },'go'),b('ここで やすむ',pause))
}
function example(c){
 if(p.family(c)?.items[0].why&&c.startsWith('G5B3'))return p.family(c).practice;
 return guides[c]?.slice(0,3).join(' ')||worked[c]?.join(' ')||examples[c]||p.family(c).practice
}
function lesson(){
 add(title('やりかたを 見よう'),line(example(s.a.lesson),'step'),audio(example(s.a.lesson)),
   line('このあと、べつの もんだいを 自分で ためせます。'),
   b('べつの もんだいへ',()=>{p.leaveLesson(s.a);render()},'go'),b('ここで やすむ',pause))
}
function offer(){
 const o=s.a.offer;
 const choose=k=>{p.decide(s.a,k);render()};
 add(title('つぎは どうする？'),line(o.kind==='contrast'?'もう 1もん ためす？ いまは とばしても いいよ。':o.kind==='held'?'あとに まわせます。':'ここで やりかたを 見ても いいよ。'),
   action(p.reserve(s.a,o.c,'repair').length&&b('やりかたを 見る',()=>choose('learn'),'teach'),
   o.branch&&b(o.branch.why,()=>choose('check')),b(o.kind==='contrast'?'いまは とばす':'あとで 見る',()=>choose('later'),'go'),b('ここで やすむ',pause)))
}
function rowLabel(r){
 const parts=[];
 if(r.prior)parts.push('◇ 前の記録で確認');
 if(r.chosen)parts.push('自分で選択');
 if(r.correct)parts.push('○ 直接正答 '+r.correct);
 if(r.wrong)parts.push('△ 誤答 '+r.wrong);
 if(r.held.length)parts.push('Ⅱ 保留（'+r.held.map(x=>reasonText[x]||'未回答').join('・')+'）');
 if(r.support)parts.push('＋ 支援あり');
 if(r.partial)parts.push('部分確認あり');
 const more={inferred:'◇ 関連から推定・未出題',later:'後日も正答',mixed:'結果に違い',pair:'別問2問で正答',choicePair:'選択を含む別問2問で正答'};
 if(more[r.status])parts.push(more[r.status]);
 return parts.join(' ／ ')||'・ 未確認'
}
function operationPanel(done=false){
 const a=s.a,rows=samples(a);
 const box=el('div','','operation');
 box.append(el('strong','計算だけの もんだい'));
 if(!rows.length){
   const c=['ADD','B','G3FSUM'][s.g-1],r=a.log.findLast(x=>x.id===p.anchor(c));
   box.append(line((p.calculation(a)?.title||p.family(c).title)+'　'+(r?signs[r.kind]:'まだ 出ていない'),'tags'));
   return box
 }
 const tried=rows.filter(r=>r.state==='correct'||r.state==='wrong').length;
 box.append(line(tried?'下の計算で 答えたのは '+tried+'つ。':'下の計算は まだ 答えていません。','tags'));
 const list=el('div','','ops');
 for(const r of rows){
   const tile=el('div');tile.append(el('strong',r.op+' '+r.title),el('small',r.state==='unseen'?'まだ 出ていない':r.label));list.append(tile)
 }
 box.append(list);
 if(a.differences?.length)box.append(el('small','別わくの ひき算　'+a.differences.map(x=>signs[x.kind]+(x.afterExample?'（例を見たあと）':'')).join(' → ')));
 box.append(el('small','式を つくる力や、筆算の やり方・速さは 別です。'));
 if(!done&&p.initialDone(a)){
   const calc=p.calculation(a);if(calc)box.append(el('br'),b(calc.title+'を 1もん',()=>{p.chooseCalculation(a);page('run')},'go'));
   const available=rows.filter(r=>r.available&&r.id!==p.calculation(a)?.id&&!a.due[p.of.get(r.id)]);
   if(available.length){
     const menu=fold('ほかの 計算を 1もん えらぶ');
     for(const r of available)menu.append(b(r.title,()=>page(choose(p,a,r.id))));
     box.append(menu)
   }
 }
 return box
}
function difference(){
 const a=s.a,row=s.diffResult;
 if(row){
   const q=differences.find(x=>x.id===row.id);
   const h=title(names[row.kind]);if(row.kind==='correct')markCorrectHeading(h);
   add(h,line(q.prompt),row.kind==='held'?line('保留です。まちがいに 入りません。'):line('答え　'+q.answer+'。'+q.why,'tone'));
   if(a.differences.length===1)add(b('べつの 数で ためす',()=>{delete s.diffResult;render()}));
   add(b('つぎへ',()=>{delete s.diffResult;page('result')},'go'));return
 }
 const q=differences[a.differences?.length||0];
 if(!q)return page('result');
 add(el('small','別わくの ひき算 ・ 自分で えらんだ 1問'),title(q.prompt),audio(q.prompt));
 form(null,(v,r)=>{s.diffResult=markDifference(a,v,r);if(s.diffResult.kind==='correct')acceptCorrect();render()},{fraction:true})
}
function checkpoint(){
 const a=s.a,res=p.summary(a),calc=p.calculation(a);
 const tryMore=structuredClone(a);p.resume(tryMore);
 const next=p.plan(tryMore);
 const list=el('ul');
 for(const r of res.rows.filter(x=>x.direct||x.held.length||x.partial||x.support||x.prior||x.status==='inferred')){
   const li=el('li',r.title);li.append(el('small',rowLabel(r)));list.append(li)
 }
 const notes=fold('見た もんだいの 記録');
 notes.append(line('この回で直接答えた内容は '+res.total+' 件中 '+res.direct+' 件。残り '+res.notDirect+' 件は今回の直接回答がありません。関連する問題だけで習得とは決めません。'),list);
 if(a.pending.length)notes.append(line('新しい問題が必要　'+a.pending.map(c=>p.family(c).title).join('、')));
 if(s.words?.rows.length){
   const lines=el('ul');
   for(const r of s.words.rows){
     const lab={form:'立式',target:'求める量',relation:'関係',answer:'式の計算',value:'式の計算',meaning:'答えの意味',check:'別の計算'};
     lines.append(el('li',lab[r.step]+'　'+names[r.result]+(r.written?' ／ 書き添えた答え '+(r.written==='contrast'?'見直し':'正答'):'')+
       (r.afterExplanation?' ／ 同じお話の解説後（支援あり）':r.newAfterSupport?' ／ 支援後の別場面':r.earlierFeedback?' ／ 前の解説を見た後（支援あり）':'')+(r.reason?' ／ '+(reasonText[r.reason]||'説明'):'') ))
   }
   notes.append(el('h2','お話の記録（別枠）'),lines)
 }
 const num=a.log.filter(x=>x.kind==='correct'&&!x.part).length;
 const held=a.log.filter(x=>x.kind==='held').length;
 const reach=p.reach(a);
 add(title('ここまでの きろく'),line('見た問題 '+reach.shown+'もん　答えた '+reach.answered+'もん\n○ 正解 '+num+'もん　Ⅱ あとで '+held+'もん','tone'));
 const coverage=el('div','','coverage');
 coverage.append(el('strong','はじめの 5つの うち '+reach.visited+'つを 見たよ'));
 for(const r of reach.rows){
   const flags=[];
   if(r.correct)flags.push('○ 正解');
   if(r.wrong)flags.push('↺ 見直し');
   if(r.held)flags.push('Ⅱ 保留');
   if(r.help)flags.push('＋ お手本');
   if(!r.visited)flags.push(r.previous?'今日は まだ（前の記録）':r.needsNew?'未出題・新しい問が必要':'まだ 見ていない');
   if(!flags.length)flags.push('一部だけ');
   const div=el('div');div.append(el('span',({G4DECUNIT:'小数の位',G5B2MULT:'倍数の順番',G6FMULINT:'分数×整数'})[r.code]||r.name),el('span',flags.join('・')));coverage.append(div)
 }
 add(coverage,line('この5つで 答えたのは '+reach.direct+'つ。全体の一部です。','tags'));
 if(reach.remaining.length&&!a.queue.length)add(b('のこり '+reach.remaining.length+'つを 見る',()=>{p.continueSurvey(a);page('run')},'go'));
 add(operationPanel());
 if(calc&&s.g<4)add(b(calc.title+'を 1もん',()=>{p.chooseCalculation(a);page('run')},'go'));
 add(b('きょうは おわる',()=>page('done')));
 add(b(s.returnCode?'ちずに もどる':'まなびの ちず',()=>{
   if(s.returnCode)s.map={view:'near',code:s.returnCode};else {delete s.map;delete s.mapPath;}
   delete s.returnCode;page('map')
 }));
 if(!s.words||s.words.feedback||wordQuestion(s.words))add(b(s.words?'お話の つづき':'お話から 式を つくる',()=>{s.words??=beginWords(s.g);page('word')}));
 if(next)add(b(next.stage==='later'?'日を おいて ためす':next.stage==='repair'?'自分で べつの もんだい':'くわしく つづける',()=>{p.resume(a);page('run')}));
 const dates=Object.values(a.due);if(dates.length&&Math.min(...dates)>Date.now())add(line('つぎの 見なおし　'+new Date(Math.min(...dates)).toLocaleString('ja-JP'),'tags'));
 add(b('ここで やすむ',()=>{s.screen='result';pause()}),notes,
   b('学年を えらびなおす',()=>{if(confirm('このタブの おためしの記録を 消して はじめますか？')){if(s.keep)localStorage.removeItem(laterKey);s=null;try{sessionStorage.removeItem(key)}catch{}render()}}))
}
function word(){
 const w=s.words;
 if(w.feedback){
   const {row,key:answer,why,value}=w.feedback;
   const heading=title(row.written==='contrast'?'式は正解。計算を見直そう':names[row.result]);
   if(row.result==='correct'&&row.written!=='contrast')markCorrectHeading(heading);
   add(heading);
   if(row.result==='held')add(line('あとで ためせます。まちがいには 入りません。'));
   else{
     if(value)add(line('あなたの 答え　'+value));
     if(row.written)add(line(row.written==='contrast'?'式は あっています。計算の 答えは '+w.feedback.computed+'。':'書いた答えも あっています。'));
     add(line((row.step==='form'?'式の 例　':'答え　')+answer,'feedback'),line(why,'tone'));
     if(row.result==='review')add(line('ちがう 書き方でも よいことが あります。まちがいには 数えません。'))
   }
   const follow=k=>{followWord(w,k);if(!wordQuestion(w))page('result');else render()};
   add(b('つぎへ',()=>follow('continue'),'go'));
   for(const [k,t] of [['details','この お話を くわしく'],['alternate','べつの お話で ためす']]){
     try{followWord(structuredClone(w),k)}catch{continue}
     add(b(t,()=>follow(k)))
   }
 }else{
   const q=wordQuestion(w);
   if(!q)return checkpoint();
   add(title(q.prompt),line(q.label),audio(q.prompt+'。'+q.label));
   w.options??=q.choices?shuffle(q.choices):null;
   form(w.options?.map(value=>({value,text:value})),(v,r)=>{const row=markWord(w,v,r);if(row.result==='correct'&&row.written!=='contrast')acceptCorrect();delete w.options;render()},
     {expression:q.step==='form',decimal:true})
 }
 add(b('きろくへ もどる',()=>page('result')))
}
window.eduTeacherContext=()=>{
 const isMap=s?.screen==='map'||!s&&mapFirst;
 if(isMap) return {surface:'child-map',concept:s?.map?.code,unit:s?.g?'g'+s.g:undefined,
  step:s?.map?.view,state:s?.map?.code?'detail':'map'};
 const row=s?.screen==='feedback'?s.a.log.at(-1):null;
 const next=s?.screen==='run'&&!s.a.offer&&!s.a.lesson?p?.plan(s.a):null;
 const problem=row?.id||next?.id;
 return {unit:s?.g?'g'+s.g:undefined,concept:problem?p?.of.get(problem):undefined,
  problem,step:next?.stage||s?.screen,state:row?(row.kind==='correct'?'correct':row.kind==='held'||row.kind==='help'?'hint':'incorrect'):
    s?.a.lesson?'explanation':next?'question':s?.screen==='result'?'results':s?.screen==='pause'?'paused':'entry'};
};
function render(){
 if(!s?.diffResult&&s?.screen!=='feedback'&&!(s?.screen==='word'&&s.words.feedback))stopCorrectSound();
 window.speechSynthesis?.cancel();out.replaceChildren();
 if(loading||unavailable)gradeStatus();
 else if(!s)home();
 else{
   if(s.screen==='history'){
     add(title('前の 記録を 見ました'));
     const c=s.a.previous[0]?.code;
     if(c){
       add(line(p.family(c).title+'は、前の回と 日をおいた 別の問題で 正解しました。今日は まだです。','tone'));
       const alt=p.family(c).items[3].id;
       if(!s.a.history.used.includes(alt))add(b('今も ためす',()=>{
         s.a.broad.unshift(alt);s.a.survey.unshift(alt);s.a.limit=s.a.survey.length;page('run')
       }))
     }else add(line('前の記録だけで とばせる ところは ありません。見た問題は できるだけ 別の問題に かえます。'));
     add(b('はじめる',()=>page('run'),'go'))
   }else if(s.screen==='difference')difference();
   else if(s.screen==='done'){
     add(title('きょうは ここまで'),line('おつかれさま。まだの ところは つぎの ときに。'),
       line(s.keep?'この端末に 保存しています。':'このタブを とじるまで 記録が のこります。'),
       operationPanel(true),
       (p.reach(s.a).unseen>0)&&line('はじめの5つの うち、まだ 見ていないのは '+p.reach(s.a).unseen+'つ。'),
       b('きろくへ もどる',()=>page('result')),b('保存の せってい',pause))
   }else if(s.screen==='pause'){
     add(title('ひとやすみ'),line(s.keep?'この端末に 保存しています。':'おなじ タブで つづけられます。タブを とじると 記録は きえます。'),
       b('つづきから',()=>page(s.back),'go'));
     if(s.keep)add(b('保存を やめて 消す',()=>{localStorage.removeItem(laterKey);s.keep=false;render()}));
     else add(line('自分だけの 端末なら、日を おいて ためせます。みんなの 端末では 保存しないでね。'),
       b('この端末に 保存',()=>{
         try{if(localStorage.getItem(laterKey)&&!confirm('前の 保存に 上書きしますか？'))return}
         catch{document.querySelector('#storage').textContent='この端末には 保存できません。';return}
         s.keep=true;if(!persist())s.keep=false;render()
       }));
     if(!s.a.offer&&!s.a.lesson&&s.back!=='feedback'&&s.back!=='difference')add(b('ここまでの きろく',()=>page('result')))
   }else if(s.screen==='feedback')feedback();
   else if(s.screen==='map')showMap({s,p,net,links,save,page,render,el,add,b,line,title,action,fold,rowLabel,audio});
   else if(s.screen==='word')word();
   else if(s.screen==='result')checkpoint();
   else problem();
   save()
 }
 const h=out.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});scrollTo(0,0)
}
async function boot(){
 const [catalog,mapLinks]=await Promise.all([readJSON('./catalog.json'),readJSON('./island-links.json')]);
 graph=catalog.graph;net=network(graph);links=mapLinks;
 let restore;
 try{restore=JSON.parse(sessionStorage.getItem(key))}catch{}
 out.after(soundSetting());
 if(restore)await openGrade({g:restore.g,restore,fromMap:restore.screen==='map'});
 else render()
}
boot().catch(e=>{console.error(e);out.textContent='もんだいを 開けませんでした。通信を たしかめてね。'})
