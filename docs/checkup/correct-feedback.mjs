const preferenceKey='step:answer-sound:1';
let enabled=true,context,oscillator,request=0,fresh=false;
try{enabled=sessionStorage.getItem(preferenceKey)!=='off'}catch{}

function decorate(){
 if(document.getElementById('checkup-correct-style'))return;
 const style=document.createElement('style');
 style.id='checkup-correct-style';
 style.textContent=`
  .checkup-correct-title { color: #086258 }
  .checkup-correct-ring { display:inline-block; font-size:2.15em; font-weight:700; line-height:.8; vertical-align:-.09em }
  .checkup-correct-fresh .checkup-correct-ring { animation:checkup-correct-pop 240ms ease-out }
  button.checkup-answer-sound[aria-pressed] { min-height:44px; margin:.5rem 0; padding:.25rem .6rem; font:inherit; color:#345d62; background:transparent; border-color:#8eaaad }
  @keyframes checkup-correct-pop { 45% { transform:scale(1.13) } }
  @media(prefers-reduced-motion:reduce) { .checkup-correct-fresh .checkup-correct-ring { animation:none } }
 `;
 document.head.append(style)
}

function canPlay(){
 const voice=globalThis.speechSynthesis;
 return enabled&&document.visibilityState==='visible'&&!voice?.speaking&&!voice?.pending
}

export function stopCorrectSound(){
 request++;
 if(oscillator){
   try{oscillator.stop()}catch{}
   oscillator=null
 }
}

export function acceptCorrect(){
 fresh=true;
 if(!canPlay()||!globalThis.AudioContext)return;
 stopCorrectSound();
 const active=request;
 try{
   context??=new AudioContext();
   const ready=context.state==='running'?Promise.resolve():context.resume();
   void ready.then(()=>{
     if(active!==request||!canPlay())return;
     const time=context.currentTime,voice=context.createOscillator(),level=context.createGain();
     voice.frequency.setValueAtTime(580,time);
     voice.frequency.linearRampToValueAtTime(700,time+.075);
     level.gain.setValueAtTime(0,time);
     level.gain.linearRampToValueAtTime(.085,time+.012);
     level.gain.exponentialRampToValueAtTime(.001,time+.125);
     voice.connect(level);level.connect(context.destination);
     voice.onended=()=>{voice.disconnect();level.disconnect();if(oscillator===voice)oscillator=null};
     oscillator=voice;
     voice.start(time);voice.stop(time+.135)
   }).catch(()=>{})
 }catch{}
}

export function markCorrectHeading(heading){
 decorate();
 heading.classList.add('checkup-correct-title');
 if(fresh)heading.classList.add('checkup-correct-fresh');
 fresh=false;
 const words=heading.textContent.replace(/^○\s*/,'');
 const ring=document.createElement('span');
 ring.className='checkup-correct-ring';ring.textContent='○';
 heading.replaceChildren(ring,' '+words)
}

export function soundSetting(){
 decorate();
 const button=document.createElement('button');
 button.type='button';button.className='checkup-answer-sound';
 button.setAttribute('aria-label','正解の音');
 const update=()=>{
   button.setAttribute('aria-pressed',String(enabled));
   button.textContent=enabled?'正解の音：オン':'正解の音：オフ'
 };
 button.onclick=()=>{
   enabled=!enabled;
   if(!enabled)stopCorrectSound();
   try{sessionStorage.setItem(preferenceKey,enabled?'on':'off')}catch{}
   update()
 };
 update();return button
}
