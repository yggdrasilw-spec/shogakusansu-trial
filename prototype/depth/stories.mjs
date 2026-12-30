import {acceptCorrect,soundSetting,stopCorrectSound} from '../checkup/correct-feedback.mjs';
import {cards,block,examples,mark,resources,phases,evidence,nextHelp,pathLabel,focusOne} from './mixed.mjs';
import {storyFeedback,showFeedback} from './response-feedback.mjs';
const key='step:teacher-depth:stories:1',app=document.querySelector('#app');
const el=(tag,t='')=>{const e=document.createElement(tag);e.textContent=t;return e};
const button=(s,f,on=false)=>{const b=el('button',s);b.type='button';b.onclick=f;if(on)b.className='primary';return b};
let s,memory=false;
try{s=JSON.parse(localStorage.getItem(key))}catch{memory=true}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{memory=true}};
const titles=['しきを かこう','何を きかれた？','お話に あうのは？','この しきの 答えは？','答えが あらわすのは？','べつの 数で やってみよう'];
const labels=['式','求める量','数の役割','示した式の計算','答えの意味','別の計算'];
const words={unknown:'・ まだ',match:'○ できた',held:'Ⅱ あとで',review:'◇ たしかめたい',contrast:'↺ 見直し',direct:'式',factorOrder:'交換した積',box:'□を使った式',repetition:'くり返したし算',reading:'読み',input:'入力',unsure:'まだわからない',support:'説明を希望',guess:'予想'};
function begin(second=false){
 s={offset:second?5:0,queue:block(second?5:0),rows:[],previous:second?s.rows:[],supported:second?s.supported||[]:[],supportedAtStart:second?[...(s.supported||[])]:[],draft:''};
 render()
}
function teach(id){
 if(!(s.supported??=[]).includes(id))s.supported.push(id);
 s.lesson=id;s.pause=false;s.queue=s.queue.filter(task=>task.id!==id);s.draft='';render();
}
function outcome(r){return words[r.result]+(r.hold?'（'+words[r.hold]+'）':r.notation?'（'+words[r.notation]+'）':'')}
const advice={access:'読み方や 入れ方から ためそう。答えの まちがいには していません。',target:'何を きかれたか、絵と ことばで 見よう。',relation:'数が 何を あらわすか 見よう。',review:'べつの 書き方かもしれません。式の 例を 見られます。',form:'式の つくり方を 例で 見よう。',calculation:'計算の しかたを 見よう。',meaning:'答えの 数が 何を あらわすか 見よう。',open:'見たい お話の やり方を えらべます。'};
function mapOf(box,id){
 const e=evidence(s,id),c=cards[id];
 const map=el('div');map.className='tiles';map.setAttribute('role','group');map.setAttribute('aria-label','この お話の きろく');
 for(const [i,k] of ['target','relation','form','answer','check','meaning'].entries()){
   const r=e[k],tile=el('div');tile.className='tile '+(r.result==='match'?'good pop':r.result==='contrast'?'check':'');
   tile.append(el('strong',['きかれたこと','数の やくわり','式を 作る','式の 計算','別の 計算','答えの いみ'][i]),el('span',outcome(r)+(r.method?' ／ '+r.method:'')));
   if(r.writtenResult==='contrast')tile.append(el('p','いっしょに 書いた 答えは 見なおそう。'));
   map.append(tile)
 }
 box.append(el('small',pathLabel(s,id)),map);
 if(Object.values(e).some(r=>r.afterFeedback))box.append(el('p','前の問題で答えや説明を見たあとの記録を含みます。'));
 if(Object.values(e).every(r=>r.result==='match')){
   box.append(el('aside','この お話で、式も 答えの いみも 合いました。'));
 }else box.append(el('p',advice[nextHelp(s,id)]));
 if(c.skill==='total'&&e.form.notation==='repetition')box.append(el('p','たし算で まとまりを 表せました。かけ算の 書き方は、まだ 見ていません。'));
}
function showRows(box,rows){
 for(const id of new Set(rows.map(r=>r.id))){
  const c=cards[id],d=el('details');
  d.append(el('summary',c.story));mapOf(d,id);
  d.append(button('この お話の れんしゅう',()=>teach(id)));box.append(d)
 }
}
function practice(box,c){
 box.append(el('h1','いっしょに 見よう'),el('p',c.story));
 const [first,next]=examples[c.skill];
 box.append(el('aside',first));
 if(['share','groups','total'].includes(c.skill)){
   const share=c.skill==='share',groups=el('div');groups.className='clusters';
   groups.setAttribute('role','img');groups.setAttribute('aria-label',share?'2人に 4こずつ':'2こずつ 4組');
   for(let n=1;n<=(share?2:4);n++){
     const unit=el('div');unit.append(el('b','●'.repeat(share?4:2)),el('br'),el('small',n+(share?'人目':'組目')));
     groups.append(unit)
   }
   box.append(groups)
 }
 box.append(el('p',next));
 box.append(el('p','この お話は '+c.expression+' ＝ '+c.answer+'。'+c.meaning[0]+'。'));
 audio(box,examples[c.skill].join('。'));const link=resources.find(r=>r.id===(nextHelp(s,c.id)==='target'?162:c.link));
 const a=el('a',link.title+'で やってみる ↗');a.href=link.url;a.target='_blank';a.rel='noreferrer';
 box.append(a,el('p','れんしゅうが おわったら この タブに もどります。'));
 if(s.queue.length){
   box.append(button('まだ見ていない 問題へ',()=>{delete s.lesson;render()},true));
 }else{
   if(!s.offset)box.append(button('べつの お話で ためす',()=>begin(true),true));
   else box.append(el('p','新しい お話は ここまで。前の きろくを 見られます。'));
   box.append(button('きろくを 見る',()=>{delete s.lesson;render()}));
 }
}
function audio(box,text){
 const b=button('こえで きく',()=>{
   const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('ja'));
   if(!voice){b.replaceWith(el('p','この たんまつでは きけません。あとで に できます。'));return}
   const u=new SpeechSynthesisUtterance(text.replaceAll('×',' かける ').replaceAll('÷',' わる ').replaceAll('-',' ひく ').replaceAll('+',' たす '));
   stopCorrectSound();u.voice=voice;speechSynthesis.cancel();speechSynthesis.speak(u)
 });box.append(b)
}
function task(box){
 const {id,step,options}=s.queue[0],c=cards[id],i=phases.indexOf(step);
 const prompt=step==='check'?c.other:step==='answer'?c.expression:c.story;
 box.append(el('small',titles[i]+'　'+(s.rows.length%5+1)+' / 5'),el('h1',prompt));
 audio(box,[prompt,...options].join('。'));
 const alert=el('div');alert.setAttribute('role','alert');
 const input=el('input'),method=el('select');method.setAttribute('aria-label','とき方');
 for(const v of ['えらばなくても いいよ','あんざん','ひっさん','そのほか'])method.add(new Option(v,v));
 function send(value='',hold){
  if(s.feedback)return;
  const r=mark(c,step,value,hold);
  if(r.result==='empty'){alert.textContent='書くか、あとで を おしてね。';return}
  const afterFeedback=[...s.rows,...s.previous].some(row=>row.result!=='held');
  s.rows.push({id,step,...r,method:!hold&&method.selectedIndex>0?method.value:null,afterFeedback});
  s.feedback=storyFeedback(c,step,r,prompt);
   if(s.feedback.kind==='correct')acceptCorrect();
  s.draft='';s.queue.shift();
  if(hold==='support')return teach(id);
  if(s.queue.length&&s.rows.length%5===0)s.pause=true;
  render()
 }
 if(options.length){
  for(const a of options)box.append(button(a,()=>send(a)));
 }else{
  const f=el('form');
  input.setAttribute('aria-label',titles[i]);input.autocomplete='off';input.value=s.draft;
  input.oninput=()=>{s.draft=input.value;save()};
  if(step==='form'){
    box.append(el('p','しきだけで いいよ。下の ボタンも つかえます。'));
    f.append(input,el('br'));
    for(const t of '1234567890＋−×÷□＝')f.append(button(t,()=>{input.value+=t;input.oninput()}));
    f.append(button('1つ けす',()=>{input.value=input.value.slice(0,-1);input.oninput()}));
  }else{input.inputMode='numeric';f.append(input,el('p','とき方（じゆう）'),method)}
  const ok=el('button','答えを きめる');ok.className='primary';f.append(el('p'),ok);
  f.onsubmit=e=>{e.preventDefault();send(input.value)};box.append(f,alert)
 }
 box.append(el('p'),button('おしえて',()=>send('','support')),button('休む',()=>{s.pause=true;render()}));
 const more=el('details');more.append(el('summary','あとで ・ こまった'));
 for(const [k,v] of Object.entries({reading:'よむのが むずかしい',input:'書けない',guess:'あてずっぽう',unsure:'あとで'}))more.append(button(v,()=>send('',k)));
 box.append(more);
}
window.eduTeacherContext=()=>{
 const queued=s?.queue?.[0];
 const problem=s?.feedback?.questionId ?? s?.lesson ?? queued?.id;
 return {unit:'g3',problem:problem==null?undefined:'story-'+problem,step:queued?.step,
   state:s?.feedback?'hint':s?.lesson!=null?'explanation':s?.pause?'paused':queued?'question':'entry'};
};
function render(){
 window.speechSynthesis?.cancel();app.replaceChildren();app.append(el('header','小3 ・ 教員向け試作'));const box=el('section');app.append(box);
 if(s)save();
 if(memory)box.append(el('aside','この画面を とじると きろくは のこりません。'));
 if(!s)box.append(el('h1','お話で ためそう'),el('p','小3の おわりごろ。まず5つのお話で式を作ります。答えを決めたら、式の例を見てから次へ進めます。'),button('はじめる',()=>begin(),true));
 else if(s.feedback)showFeedback(box,s.feedback,()=>{delete s.feedback;render()},false,null,audio);
 else if(s.lesson!=null)practice(box,cards[s.lesson]);
 else if(s.pause){
   box.append(el('h1','ひと休み'),el('p','ここまで '+s.rows.length+' こ。つぎは「'+titles[phases.indexOf(s.queue[0].step)]+'」'),button('つづける',()=>{s.pause=false;render()},true));
   if(s.rows.length===5&&s.focus==null){
     const d=el('details');d.append(el('summary','お話を 1つだけ くわしく'),el('p','ここから 5つ たしかめます。ほかの お話は 式の きろくだけ のこります。'));
     for(const r of s.rows.filter(r=>s.queue.some(t=>t.id===r.id)))d.append(button(cards[r.id].story,()=>{focusOne(s,r.id);render()}));
     box.append(d)
   }
   if(s.rows.length&&s.rows.length%5===0){
    const selected=s.rows.find(r=>r.result==='contrast'||r.result==='review')||s.rows.find(r=>r.result==='held');
    if(selected){
      const d=el('section');d.append(el('h2','今 見なおせる お話'),el('p',cards[selected.id].story),el('p',advice[nextHelp(s,selected.id)]));
      d.append(button('おしえて',()=>teach(selected.id)),el('small',' このお話の やり方を見ます。ほかの お話は 続けられます。'));box.append(d);
    }
   }
   if(s.rows.length)box.append(button('ここで おわって 見なおす',()=>{s.pause=false;s.queue=[];render()}))
 }else if(s.queue.length)task(box);
 else{
  box.append(el('h1','ここまでの きろく'),el('p','見たい お話を おしてね。まだ ためしていないことは「まだ」です。'));
  if(s.rows.length){const id=s.focus??(s.rows.find(r=>r.result!=='match')||s.rows[0]).id;box.append(el('h2',cards[id].story));mapOf(box,id);box.append(button('この やり方を 見る',()=>teach(id)))}
  showRows(box,s.rows);
  if(s.previous.length){const d=el('details');d.append(el('summary','前の お話'));showRows(d,s.previous);box.append(d)}
  if(!s.offset)box.append(button('べつの お話で ためす',()=>begin(true),true));
 }
 if(!s||!s.feedback&&(!s.queue.length||s.pause||s.lesson!=null)){
  const a=el('a','小3の横断へ');a.href='./three.html';
  const hub=el('a','教員向けデモの入口');hub.href='../index.html';app.append(a,hub);
  if(s)app.append(button('お話の きろくを 消す',()=>{if(confirm('この試作のお話のきろくを消しますか？')){try{localStorage.removeItem(key)}catch{}s=null;render()}}))
 }
 const h=box.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});scrollTo(0,0)
 app.append(soundSetting());
}
render();
