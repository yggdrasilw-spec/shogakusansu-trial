import {cards,block,examples,mark,resources,phases} from './mixed.mjs';
const key='step:blind:3:1',app=document.querySelector('#app');
const el=(tag,t='')=>{const e=document.createElement(tag);e.textContent=t;return e};
const button=(s,f,on=false)=>{const b=el('button',s);b.type='button';b.onclick=f;if(on)b.className='primary';return b};
let s,memory=false;
try{s=JSON.parse(localStorage.getItem(key))}catch{memory=true}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{memory=true}};
const titles=['しきを かこう','何を きかれた？','お話に あうのは？','この しきの 答えは？','答えが あらわすのは？','べつの 数で やってみよう'];
const labels=['式','求める量','数の役割','示した式の計算','答えの意味','別の計算'];
const words={match:'○ 一致',held:'Ⅱ 保留',review:'◇ 要確認',contrast:'↺ 見直し',direct:'式',factorOrder:'交換した積',box:'□を使った式',repetition:'くり返したし算',reading:'読み',input:'入力',unsure:'まだわからない',support:'説明を希望',guess:'予想'};
function begin(second=false){
 s={offset:second?5:0,queue:block(second?5:0),rows:[],previous:second?s.rows:[],supported:second?s.supported||[]:[],draft:''};
 render()
}
function teach(id){
 (s.supported??=[]).push(id);s.lesson=id;s.queue=[];s.draft='';render();
}
function outcome(r){return words[r.result]+(r.hold?'（'+words[r.hold]+'）':r.notation?'（'+words[r.notation]+'）':'')}
function showRows(box,rows){
 for(const id of new Set(rows.map(r=>r.id))){
  const c=cards[id],d=el('details');
  d.append(el('summary',c.story));if(s.supported?.includes(id))d.append(el('p','＋ 説明を開きました。前の記録はそのままです。'));
  for(const r of rows.filter(r=>r.id===id))d.append(el('p',labels[phases.indexOf(r.step)]+'　'+outcome(r)+(r.method?' ／ '+r.method:'')));
  d.append(button('この お話の れんしゅう',()=>teach(id)));box.append(d)
 }
}
function practice(box,c){
 box.append(el('h1','いっしょに 見よう'),el('p',c.story));
 for(const t of examples[c.skill])box.append(el('aside',t));
 box.append(el('p','この お話は '+c.expression+' ＝ '+c.answer+'。'+c.meaning[0]+'。'));
 audio(box,examples[c.skill].join('。'));const link=resources.find(r=>r.id===c.link);
 const a=el('a',link.title+'で やってみる ↗');a.href=link.url;a.target='_blank';a.rel='noreferrer';
 box.append(a,el('p','れんしゅうが おわったら この タブに もどります。'));
 if(!s.offset)box.append(button('べつの お話で ためす',()=>begin(true),true));
 box.append(button('きろくを 見る',()=>{delete s.lesson;render()}))
}
function audio(box,text){
 const b=button('こえで きく',()=>{
   const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&v.lang.startsWith('ja'));
   if(!voice){b.replaceWith(el('p','この たんまつでは きけません。あとで に できます。'));return}
   const u=new SpeechSynthesisUtterance(text.replaceAll('×',' かける ').replaceAll('÷',' わる ').replaceAll('-',' ひく ').replaceAll('+',' たす '));
   u.voice=voice;speechSynthesis.cancel();speechSynthesis.speak(u)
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
  const r=mark(c,step,value,hold);
  if(r.result==='empty'){alert.textContent='書くか、あとで を おしてね。';return}
  s.rows.push({id,step,...r,method:!hold&&method.selectedIndex>0?method.value:null});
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
  const ok=el('button','つぎへ');ok.className='primary';f.append(el('p'),ok);
  f.onsubmit=e=>{e.preventDefault();send(input.value)};box.append(f,alert)
 }
 box.append(el('p'),button('おしえて',()=>send('','support')),button('休む',()=>{s.pause=true;render()}));
 const more=el('details');more.append(el('summary','あとで ・ こまった'));
 for(const [k,v] of Object.entries({reading:'よむのが むずかしい',input:'書けない',guess:'あてずっぽう',unsure:'あとで'}))more.append(button(v,()=>send('',k)));
 box.append(more);
}
function render(){
 window.speechSynthesis?.cancel();app.replaceChildren();const box=el('section');app.append(box);
 if(s)save();
 if(memory)box.append(el('aside','この画面を とじると きろくは のこりません。'));
 if(!s)box.append(el('h1','お話で ためそう'),el('p','小3の おわりごろ。まずは 5つの お話で しきを 書きます。とちゅうで おしえて を おせます。'),button('はじめる',()=>begin(),true));
 else if(s.lesson!=null)practice(box,cards[s.lesson]);
 else if(s.pause){
   box.append(el('h1','ひと休み'),el('p','ここまで '+s.rows.length+' こ。つぎは「'+titles[phases.indexOf(s.queue[0].step)]+'」'),button('つづける',()=>{s.pause=false;render()},true));
   if(s.rows.length)box.append(button('ここで おわって 見なおす',()=>{s.pause=false;s.queue=[];render()}))
 }else if(s.queue.length)task(box);
 else{
  box.append(el('h1','ここまでの きろく'),el('p','見たい お話を おしてね。まだ ためしていないことは 空けています。'));
  showRows(box,s.rows);
  if(s.previous.length){const d=el('details');d.append(el('summary','前の お話'));showRows(d,s.previous);box.append(d)}
  if(!s.offset)box.append(button('べつの お話で ためす',()=>begin(true),true));
 }
 if(!s||!s.queue.length||s.pause){
  const a=el('a','算数ステップへ');a.href='./index.html';app.append(a);
  if(s)app.append(button('お話の きろくを 消す',()=>{if(confirm('この試作のお話のきろくを消しますか？')){try{localStorage.removeItem(key)}catch{}s=null;render()}}))
 }
 const h=box.querySelector('h1');h.tabIndex=-1;h.focus({preventScroll:true});scrollTo(0,0)
}
render();
