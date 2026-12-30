import {acceptCorrect,markCorrectHeading,soundSetting,stopCorrectSound} from './correct-feedback.mjs';
import {reviewLink} from './refutation-items.mjs';
import {renderQuestionDiagram} from './diagram-svg.mjs';
import {selectableFamilies,create,current,nextCheck,nextQuestionReason,observation,surveyProgress,transition,version,inGradeScope,percentPractice,contrastTip} from './engine.mjs';
import {grade3BatchFiles,upperBatchFiles,withPublishedBank,resolvedPracticeStep,responseUnit,rulerFigure} from './batches.mjs';
const main=document.querySelector('#checkup'), storageNote=document.querySelector('#storage-note');
const key='sansu-step:checkup:1', draftKey=key+':draft';
let bank, pack, saved=true, busy=false, showGrade=false, s, draft={item:null,format:null,values:{},guess:false};

function read() {
  try {
    const raw=localStorage.getItem(key);
    const value=raw ? JSON.parse(raw) : create();
    if(value.version===version&&Number.isInteger(value.revision)&&
      ['scope','question','summary','practice','paused'].includes(value.step)&&
      ['scope','queue','seen','answers','practice'].every(k=>Array.isArray(value[k]))) return value;
    throw Error('record');
  } catch {
    saved=false;
    storageNote.textContent='保存済みの記録を読み込めません。この回は画面内だけに記録します。';
    return create();
  }
}
function el(tag,text,cls) {
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  if(cls) node.className=cls;
  return node;
}
function link(text,href) {
  const a=el('a',text,'button');a.href=href;a.target='_blank';a.rel='noopener noreferrer';return a;
}
function button(text,fn,primary=false) {
  const b=el('button',text,primary?'primary':null);b.type='button';b.onclick=fn;return b;
}
function report(text) {
  const node=document.querySelector('#message');if(node)node.textContent=text;
}
function keepDraft() {
  if(!saved)return;
  try {sessionStorage.setItem(draftKey,JSON.stringify(draft));}catch{}
}
function prepareDraft(q) {
  if(draft.item===q.id)return;
  draft={item:q.id,edition:q.edition,format:q.quantity&&!q.boxTask&&!q.waterChange&&!q.scaleSpan&&!q.lengthGap&&!q.trioTask&&!q.undoTask&&!q.swapTask&&!q.bandTask&&!q.barTask&&!q.lineRead&&!q.spreadTask&&!q.modeTask&&!q.frequency&&!q.plotTask&&!q.equalRatio&&!q.inverseTask&&!q.netTask&&!q.prismTask&&!q.cubicUnits&&!q.volumeBox&&!q.splitAngle&&!q.benchmark&&!q.commonGrid&&!q.reduction&&!q.mixedNumber&&!q.elapsed&&!q.squareUnits&&!q.divisionWork&&!q.columnProduct&&!q.exchange&&!q.decimalProduct&&!q.decimalQuotient&&!q.fractionDivisor&&(!q.fractionProduct||q.fractionProduct.phase==='change')?'decimal':q.format,values:{},guess:false};
  if(!saved)return;
  try {
    const d=JSON.parse(sessionStorage.getItem(draftKey));
    if(d?.item===q.id && d.edition===q.edition && ['integer','decimal','fraction'].includes(d.format)) draft=d;
  }catch{}
}
async function dispatch(action,args={},after) {
  if(busy)return;
  busy=true;
  try{
    const apply=()=>{
      if(saved){
        const latest=read();
        if(saved&&latest.revision!==s.revision){s=latest;render();report('別の画面で続きが変わりました。いまの問題を確認してください。');return;}
      }
      const showingFeedback=Number.isInteger(s.feedbackRevision)&&s.feedbackRevision===s.revision;
      if(showingFeedback!==(action==='continue-feedback'))return;
      const previous=action==='answer'?current(bank,s):null;
      const next=showingFeedback?{...s,revision:s.revision+1}:transition(bank,s,action,{...args,revision:s.revision});
      delete next.feedbackRevision;
      if(previous)next.feedbackRevision=next.revision;
      if(saved){
        try{localStorage.setItem(key,JSON.stringify(next));}
        catch{saved=false;storageNote.textContent='保存できません。この回は画面内だけに記録します。';}
      }
      s=next;
      if(showingFeedback)stopCorrectSound();
      else if(previous&&fullCorrect(s.answers.at(-1)))acceptCorrect();
      if(action!=='external'){
        render();
        document.querySelector('#screen-title')?.focus();
      }
      after?.();
    };
    if(saved&&navigator.locks) await navigator.locks.request(key,apply);
    else apply();
  } catch(error){
    if(error.message==='invalid_input'&&current(bank,s)?.quantity){
      const fraction=draft.format==='fraction';
      const id=fraction?(/^\d{1,12}$/.test((draft.values.numerator||'').normalize('NFKC').trim())?'denominator':'numerator'):'value';
      const field=document.getElementById(id);
      const msg=current(bank,s).boxTask?'数字だけ 入れましょう。「まい」は右にあります。':
        current(bank,s).waterChange?'dLは 右に あります。数字だけ 入れましょう。':
        current(bank,s).scaleSpan?'cmを つけずに 数字だけ 入れましょう。':
        current(bank,s).lengthGap?'すうじだけ いれましょう。':
        current(bank,s).trioTask?'すうじだけ いれましょう。':
        current(bank,s).swapTask?'□ に 入る 数だけを 入れましょう。':
        current(bank,s).undoTask?'すうじだけ 入れましょう。「こ」は 右に あります。':
        current(bank,s).elapsed?'何分かを、整数で入れてください。「分」や「:」は入れません。':
        current(bank,s).squareUnits?'単位は右にあります。整数を、数字だけで入れてください。':
        (current(bank,s).percentBase||current(bank,s).densityTask||current(bank,s).tripTask)?'整数か小数を、数だけ入れてください。単位は右にあります。':
        current(bank,s).diameterTask?'整数か小数で入れてください。cm は欄の右にあります。':
        current(bank,s).cubicUnits?'整数を入れてください。単位は入れません。コンマは右から 3 桁ごとに使えます。':
        current(bank,s).equalRatio?'答えの数だけを入れてください。比の記号や単位は書きません。':
        (current(bank,s).bandTask||current(bank,s).barTask||current(bank,s).lineRead||current(bank,s).spreadTask||current(bank,s).modeTask||current(bank,s).frequency||current(bank,s).plotTask||current(bank,s).inverseTask||current(bank,s).netTask||current(bank,s).prismTask||current(bank,s).volumeBox)?'数字だけで入れてください。単位は欄の右にあります。':
        current(bank,s).splitAngle?'角度は数字だけで入れてください。° は欄の右にあります。':
        current(bank,s).benchmark?'□ に入る数を、数字だけで入れてください。分数全体は書きません。':
        current(bank,s).fractionDecimal?'小数を数字と小数点で入れてください。分数の形や単位は書きません。':
        current(bank,s).decimalQuotient?(current(bank,s).format==='integer'?'本数を数字だけで入れてください。':'整数か小数を、数だけ入れてください。'):
        current(bank,s).pairTask?'整数か小数を入れてください。単位の「分」は欄の右にあります。':
        current(bank,s).decimalProduct?(current(bank,s).component?'整数を数字だけで入れてください。':'整数か小数を入れてください。式や単位は書きません。'):
        current(bank,s).exchange?'数字だけを入れてください。式や「こ」「まい」は書きません。':
        current(bank,s).columnProduct?'数字だけを入れてください。式や「まい」は書きません。':
        current(bank,s).divisionWork?.phase==='tens'?'商の全部ではなく、□ の数字を 1 つだけ入れてください。':
        current(bank,s).divisionWork?.phase==='drop'?'？ に入る数だけを、1 けたか 2 けたで入れてください。':
        current(bank,s).divisionWork?'数字だけで入れてください。式や「あまり」は書きません。':
        current(bank,s).oracle==='leastGrid'?'数字だけを入れてください。分数の形では書きません。':
        current(bank,s).reduction?.phase==='groups'?'組の数だけを 数字で入れてください。':
        current(bank,s).mixedNumber?'数字だけを 入れましょう。分数の形や「こ」は 書きません。':
        current(bank,s).fractionProduct?.phase==='bottom'?'分母を数字だけで入れてください。':
        (current(bank,s).fractionDivisor||current(bank,s).fractionProduct)&&!fraction?'整数か小数を入れてください。分数は「分数で入力する」で書けます。':
        fraction?(id==='numerator'?'上の欄に分子を整数で入れてください。':'下の欄に分母を 1 以上の整数で入れてください。'):
        '単位は欄の右にあります。整数か小数を、数だけ入れてください。';
      report(msg+' まだ採点していません。');
      field?.setAttribute('aria-invalid','true');field?.focus();
      return;
    }
    const message={invalid_input:current(bank,s)?.choices?'答えを一つ選んでください。':'数を確認してください。分数の下の数は1以上です。',exhausted:'この試作でまだ出していない問題がありません。',not_due:'前の確認から2日あけて、もう一度見られます。'};
    report(message[error.message]||'選んだ操作を続けられません。いまの画面をご確認ください。');
  }finally{busy=false;}
}
const family=code=>selectableFamilies(bank).find(f=>f.code===code);
const gradeLabel=f=>showGrade&&Number.isInteger(f.grade)?'（小'+f.grade+'年のめやす）':'';
const title=f=>f.title+gradeLabel(f);
const actionRow=(...buttons)=>{
  const row=el('div',undefined,'actions');row.append(...buttons);return row;
};
function check(text,checked,onchange){
  const label=el('label',undefined,'toggle');
  const input=el('input');input.type='checkbox';input.checked=checked;input.onchange=()=>onchange(input.checked);
  label.append(input,el('span',text));return label;
}
function frame(heading,content,correct=false){
  const card=el('section',undefined,'card');
  const h=el('h1',heading);h.id='screen-title';h.tabIndex=-1;
  if(correct)markCorrectHeading(h);
  const message=el('p',undefined,'status');message.id='message';message.setAttribute('role','status');
  card.append(h,content,message,soundSetting());
  main.replaceChildren(card);
}
function scope(){
  const body=el('div');
  body.append(el('p','試作の'+bank.families.length+'項目を確かめられます。1回は最大12問です。追加の問題は必要なときだけ出ます。時間は測りません。'));
  const grades=el('select');grades.id='grade-scope';grades.setAttribute('aria-label','学年の範囲');
  for(let n=1;n<=6;n++){const option=el('option',n+'年生まで');option.value=n;grades.append(option);}
  grades.value='6';
  const scopeNote=el('p',undefined,'note');
  scopeNote.setAttribute('role','status');
  grades.setAttribute('aria-describedby','grade-scope-note');
  scopeNote.id='grade-scope-note';
  const updateScope=()=>{
    const highest=Number(grades.value);
    const count=bank.families.filter(f=>inGradeScope(f,highest)).length;
    scopeNote.textContent=count+'項目から出題します。まだ問題のない内容もあります。';
  };
  grades.addEventListener('change',updateScope);
  updateScope();
  const persist=check('このブラウザーに続きと結果を保存する',saved,flag=>{
    if(!flag&&saved){saved=false;s=create();draft={item:null,format:null,values:{},guess:false};storageNote.textContent='一時利用を始めました。前の人の保存記録はそのままです。再読込するとこの回を終了します。';}
    else if(flag&&!saved){saved=true;storageNote.textContent='';s=read();render();document.querySelector('#screen-title').focus();}
  });
  const storageGuide=el('p','保存して続けると、範囲を変えても前の回答を引き継ぎます。別の人が使うときは、始める前に毎回チェックを外してください。一時利用は再読込で終了します。別の練習アプリは別の保存です。','note');
  storageGuide.id='checkup-storage-guide';
  persist.querySelector('input').setAttribute('aria-describedby',storageGuide.id);
  body.append(persist,storageGuide);
  body.append(actionRow(grades,button('この範囲で始める',()=>dispatch('start',{grade:+grades.value}),true)));
  body.append(scopeNote);
  const details=el('details',undefined,'scope-topics');details.append(el('summary','気になる内容から始める'));
  const original=bank.families.filter(f=>!f.models);
  const familyButtons=original.map(f=>button(title(f),()=>dispatch('start',{code:f.code})));
  details.append(actionRow(...familyButtons));
  const foundation=el('details',undefined,'scope-foundations');
  foundation.append(el('summary','学年のめやすから内容を選ぶ'));
  const menu=el('select');menu.id='foundation-topic';
  const menuLabel=el('label','確かめたい内容');menuLabel.htmlFor=menu.id;
  const groups=new Map();
  const foundationOptions=selectableFamilies(bank).filter(f=>f.models&&Number.isInteger(f.grade)).map(f=>{
    if(!groups.has(f.grade)){
      const group=el('optgroup');group.label=f.grade+'年のめやす';
      groups.set(f.grade,group);
    }
    const option=el('option',title(f));option.value=f.code;
    groups.get(f.grade).append(option);
    return {option,f};
  });
  menu.append(...[...groups].sort(([a],[b])=>a-b).map(([,group])=>group));
  const review=new URLSearchParams(location.search).get('review-topic');
  const reviewFamily=foundationOptions.find(({f})=>f.code===review||f.target===review);
  if(reviewFamily){menu.value=reviewFamily.f.code;foundation.open=true;}
  foundation.append(menuLabel,actionRow(menu,button('この内容を始める',()=>dispatch('start',{code:menu.value}))));
  const help=el('details');help.append(el('summary','使い方と記録について'),el('p','答えを入力して記録します。迷った問題は保留にでき、人や道具の助けを借りた答えも分けて記録できます。休むと続きから再開できます。'),el('p','練習の後、別の問題で確かめられます。'));
  const across=el('details',undefined,'scope-across');
  const acrossFamilies=bank.families.filter(f=>f.grade===null);
  across.append(el('summary','学年を選ばず、数と式を確かめる'),
    actionRow(button('数と式の確認を始める',()=>dispatch('start',{crossGrade:true}),true)));
  const acrossMenu=el('select');acrossMenu.id='across-topic';
  const acrossLabel=el('label','一つ選んで確かめる');acrossLabel.htmlFor=acrossMenu.id;
  for(const f of acrossFamilies){
    const option=el('option',title(f));option.value=f.code;acrossMenu.append(option);
  }
  across.append(acrossLabel,actionRow(acrossMenu,button('選んだ内容を始める',()=>dispatch('start',{code:acrossMenu.value}))));
  body.append(foundation,details,across,check('内容名の横に学年のめやすを表示',showGrade,flag=>{
    showGrade=flag;
    familyButtons.forEach((b,i)=>{b.textContent=title(original[i]);});
    foundationOptions.forEach(({option,f})=>{option.textContent=title(f);});
  }),help);
  frame('どこまで確かめますか',body);
}
function quantityTable({xLabel,yLabel,x,y}){
  const table=el('table',undefined,'quantity-table');
  table.setAttribute('aria-label','たてに並んだ二つの数が一組です');
  const rows=el('tbody');
  for(const [name,values] of [[xLabel,x],[yLabel,y]]){
    const row=el('tr'),head=el('th',name);
    head.scope='row';row.append(head);
    for(const n of values)row.append(el('td',String(n)));
    rows.append(row);
  }
  table.append(rows);
  return table;
}
function fields(form,q) {
  if(q.choices){
    const options=el('fieldset');options.append(el('legend',q.legend||(q.labels&&!q.table?'合う調べ方を一つ選ぶ':'答えを一つ選ぶ')));
    const row=actionRow(...q.choices.map(value=>{
      const label=el('label',undefined,'button toggle');
      const radio=el('input');radio.type='radio';radio.name='choice';radio.value=value;
      radio.checked=draft.values.value===value;
      radio.onchange=()=>{draft.values.value=value;keepDraft();};
      label.append(radio,el('span',q.labels?.[Number(value)-1]??value));return label;
    }));
    if(q.labels)row.classList.add('meaning-choices');
    options.append(row);form.append(options);return;
  }
  const fraction=draft.format==='fraction';
  const suffix=q.quantity?responseUnit({...q,format:'decimal'}):fraction?null:responseUnit(q);
  const out=fraction ? el('fieldset',undefined,'fields fraction-answer') : el('div',undefined,'fields');
  if(fraction)out.append(el('legend',q.fractionDivisor&&q.component?'□ に入る分数':'答え'));
  const add=(id,text)=>{
    const label=el('label',text),input=el('input');
    input.id=id;input.type='text';input.inputMode=draft.format==='decimal'?'decimal':'numeric';input.autocomplete='off';input.maxLength=24;
    input.value=draft.values[id]||'';
    input.oninput=()=>{
      draft.values[id]=input.value;keepDraft();
      if(q.quantity&&form.querySelector('[aria-invalid]')){
        form.querySelector('[aria-invalid]').removeAttribute('aria-invalid');report('');
      }
    };
    if(fraction){
      label.htmlFor=id;
      label.className='fraction-field-name';
      if(q.fractionDivisor||q.fractionProduct||q.reduction||q.commonGrid)input.placeholder=text;
      out.append(label,input);
    }else if(suffix){
      const row=el('span',undefined,'unit-field');
      const unit=el('span',suffix,'answer-unit');
      unit.id='answer-unit';input.setAttribute('aria-describedby',unit.id);
      label.htmlFor=input.id;
      row.append(input,unit);out.append(label,row);
      out.classList.add('with-unit');
    }else{
      label.append(input);out.append(label);
    }
  };
  if(fraction){
    add('numerator','分子');
    const bar=el('span',undefined,'fraction-answer-bar');
    bar.setAttribute('aria-hidden','true');
    out.append(bar);
    add('denominator','分母');
  }else if(q.boxTask){
    add('value',q.boxTask.view==='gain'?'もらった 数（数字だけ）':'はじめの 数（数字だけ）');
  }else if(q.waterChange){
    add('value','水の かさ（数字だけ）');
  }else if(q.scaleSpan){
    add('value','テープの長さ（数字だけ）');
  }else if(q.lengthGap){
    add('value','ちがい（すうじだけ）');
  }else if(q.trioTask){
    add('value',q.trioTask.view==='sum'?'こたえ（すうじだけ）':'ぜんぶで（すうじだけ）');
  }else if(q.swapTask){
    add('value','□ に 入る 数（数字だけ）');
  }else if(q.undoTask){
    add('value','はじめの かず（すうじだけ）');
  }else if(q.bandTask){
    add('value',q.bandTask.total===null?'割合（数字だけ）':'人数（数字だけ）');
  }else if(q.pairTask){
    add('value','中央値（整数か小数）');
  }else if(q.barTask){
    add('value','答え（数字だけ）');
  }else if(q.lineRead){
    add('value',q.lineRead.change?(q.lineRead.rise?'深くなった分':'浅くなった分')+'（数字だけ）':'水の深さ（数字だけ）');
  }else if(q.spreadTask){
    add('value',(q.component?'時間の差':'範囲')+'（数字だけ）');
  }else if(q.modeTask){
    add('value','冊数（数字だけ）');
  }else if(q.frequency){
    add('value','人数（数字だけ）');
  }else if(q.plotTask){
    add('value',q.plotTask.view==='time'?'時間（数字だけ）':'水の量（数字だけ）');
  }else if(q.equalRatio){
    const {view,left}=q.equalRatio;
    add('value',({groups:'組の数',cards:left?'赤の枚数':'青の枚数',tape:'青の長さ',ratio:'□ に入る数'}[view])+'（数字だけ）');
  }else if(q.inverseTask){
    add('value',q.inverseTask.view==='area'?'横の長さ（数字だけ）':'1 袋の枚数（数字だけ）');
  }else if(q.netTask){
    add('value',q.netTask.view==='cap'?'あと必要な底面（数字だけ）':'側面の数（数字だけ）');
  }else if(q.prismTask){
    add('value',q.prismTask.view==='height'?'三角柱の高さ（数字だけ）':'体積（数字だけ）');
  }else if(q.percentBase){
    add('value',(q.percentBase.forward?'変えた後の長さ':q.percentBase.view==='left'?'残った割合':'もとの長さ')+'（数だけ）');
  }else if(q.densityTask){
    add('value','1 m² あたりの'+(q.densityTask.unit==='人'?'人数':'本数')+'（数だけ）');
  }else if(q.tripTask){
    add('value',({rate:'1 秒で進む道のり',distance:'道のり',time:'かかる時間'})[q.tripTask.view]+'（数だけ）');
  }else if(q.diameterTask){
    add('value',q.diameterTask.view==='tapes'?'テープ 1 本の長さ（数だけ）':'直径（数だけ）');
  }else if(q.cubicUnits){
    add('value',q.component?'小さな立方体の数（数字だけ）':'体積（コンマも使えます）');
    if(!q.component){
      // Show grouping without modifying the draft, caret, stored value or score.
      const input=out.querySelector('input'),preview=el('span','','note');
      input.style.width='12.4rem';
      input.style.fontVariantNumeric='tabular-nums';
      preview.id='volume-preview';
      input.setAttribute('aria-describedby','answer-unit volume-preview');
      const update=()=>{
        const raw=input.value.normalize('NFKC').trim();
        const digits=raw.replaceAll(',','');
        preview.textContent=digits.length>3&&digits.length<=12&&/^(?:\d+|\d{1,3}(,\d{3})+)$/.test(raw)?
          '入力した数　'+digits.replace(/\B(?=(\d{3})+(?!\d))/g,',')+' '+suffix:'';
        preview.hidden=!preview.textContent;
      };
      input.addEventListener('input',update);update();out.append(preview);
    }
  }else if(q.volumeBox){
    add('value',q.component?'立方体の数（数字だけ）':'体積（数字だけ）');
  }else if(q.splitAngle){
    add('value','？ の角度（数字だけ）');
  }else if(q.benchmark){
    add('value','□ に入る数（分子だけ）');
  }else if(q.fractionDecimal){
    add('value',q.fractionDecimal.phase==='share'?'1 人分（小数だけ）':'答え（小数だけ）');
  }else if(q.commonGrid){
    add('value',q.component?'1 本を何等分（数字だけ）':'いちばん小さい共通の分母');
  }else if(q.reduction){
    add('value','帯全体の組の数');
  }else if(q.mixedNumber){
    add('value',q.component?'何こ分（数だけ）':'□ に 入る数だけ');
  }else if(q.fractionProduct?.phase==='bottom'){
    add('value','□ に入る分母');
  }else if(q.decimalQuotient){
    add('value',{divisor:'□ に入るわる数',dividend:'□ に入るわられる数',whole:'答え（整数か小数）',pieces:'本数（数だけ）'}[q.decimalQuotient.phase]);
  }else if(q.decimalProduct){
    add('value',{scale:'もとの何倍',restore:'□ に入るわる数',whole:'答え（整数か小数）',mass:'重さ（数だけ）'}[q.decimalProduct.phase]);
  }else if(q.exchange){
    add('value',q.component?'□ に入る数（'+q.context+'）':'答え（数だけ）');
  }else if(q.columnProduct&&!suffix){
    add('value',{whole:'答え（数だけ）',shift:'2 だん目が表す数',sum:'2 つのだんの合計'}[q.columnProduct.phase]);
  }else if(q.divisionWork){
    add('value',{tens:'□ に書く数字',drop:'？ に入る数',whole:'商（答えの数）'}[q.divisionWork.phase]);
  }else add('value',suffix?'答え（数だけ）':/[％%]/.test(q.prompt)&&q.oracle!=='ratio'?'答え（％の前の数）':'答え');
  if(fraction&&suffix){
    const row=el('div',undefined,'unit-field');
    const unit=el('span',suffix,'answer-unit');unit.id='answer-unit';
    row.append(out,unit);form.append(row);
  }else form.append(out);
  if(q.quantity){
    for(const field of out.querySelectorAll('input'))field.setAttribute('aria-describedby',suffix?'answer-unit message':'message');
  }
}
function clockFace([hour,minute]){
  const dial=el('div',undefined,'check-clock');
  dial.setAttribute('role','img');
  const next=hour===12?1:hour+1;
  const short=minute===0?hour+'の位置':hour+'と'+next+'の間';
  dial.setAttribute('aria-label','時計。短い針は'+short+'。長い針は'+(minute===0?12:6)+'の位置。');
  for(let n=1;n<=12;n++){
    const digit=el('span',String(n),'clock-digit');
    const theta=n*Math.PI/6;
    digit.style.left=(50+40*Math.sin(theta))+'%';
    digit.style.top=(50-40*Math.cos(theta))+'%';
    dial.append(digit);
  }
  const hands=[['short',hour*30+minute/2],['long',minute*6]];
  for(const [kind,angle] of hands){
    const needle=el('span',undefined,'clock-hand '+kind);
    needle.style.transform='translateX(-50%) rotate('+angle+'deg)';
    dial.append(needle);
  }
  dial.append(el('span',undefined,'clock-pin'));
  return dial;
}
function rulerSvg({min,max,start,end,object,labelEvery}){
  const ns='http://www.w3.org/2000/svg';
  const make=(name,attrs,text)=>{
    const node=document.createElementNS(ns,name);
    for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const x=n=>14+(n-min)*260/(max-min);
  const svg=make('svg',{viewBox:'0 0 288 107',class:'check-ruler',role:'img',
    'aria-label':object+'と目盛。左の端は'+start+'センチメートル、右の端は'+end+'センチメートル。'});
  svg.append(
    make('text',{x:14,y:16,class:'ruler-object'},object),
    make('rect',{x:x(start),y:23,width:x(end)-x(start),height:17,class:'ruler-span'}),
    make('rect',{x:12,y:47,width:264,height:56,rx:4,class:'ruler-body'}));
  for(let n=min;n<=max;n++){
    const marked=n%labelEvery===0||n===start||n===end;
    svg.append(make('line',{x1:x(n),x2:x(n),y1:48,y2:marked?67:59,class:'ruler-tick'}));
    if(marked)svg.append(make('text',{x:x(n),y:84,'text-anchor':'middle',class:'ruler-number'},String(n)));
  }
  svg.append(make('text',{x:273,y:98,'text-anchor':'end',class:'ruler-unit'},'cm'));
  return svg;
}
const reasonLabels={
  start:'今えらんだ範囲から、最初の問題です。',
  'step-up':'次の学習内容も確かめます。',
  breadth:'別の分野も確かめます。',
  contrast:'同じ内容を、ちがう問題で確かめます。',
  replicate:'同じ内容を、別の場面で確かめます。',
  'access-reading':'同じ内容を、読むところが少ない別の問題で確かめます。',
  'access-input':'同じ内容を、答えを選ぶ問題で確かめます。',
  'access-deferred':'前の問題は保留にしました。次は別の内容を確かめます。',
  'access-held':'前の問題は保留にしました。今の問題から続けられます。',
  prerequisite:'今の内容につながる土台を、1問だけ確かめます。',
  'coverage-restart':'まだ出ていない、手前の内容を確かめます。',
};
function nextReasonText(route,q){
  if(q?.boxTask&&route?.kind==='accessible'&&route.heldReason==='input')
    return '数を入力せずに、□ が何を表すかだけを選びます。';
  if(q?.purpose&&route?.kind!=='accessible')return q.purpose;
  if(!route)return '次の問題で、続けて確かめます。';
  if(route.kind==='contrast'&&family(route.from)?.target!==q?.target)
    return '今の内容につながる問題を確かめます。';
  const kind=route.kind==='accessible'?'access-'+route.heldReason:route.kind;
  return reasonLabels[kind];
}
const evidenceLabels={
  'direct-correct':'直接確認：自力で正答',
  independent:'自力確認',
  delayed:'後日の問題でも正答',
  'indirect-consistent':'関連する問題から推定',
  'check-again':'追加確認の候補',
  mixed:'追加確認の候補',
  held:'保留',
  supported:'支援の記録あり',
  unconfirmed:'未確認',
};
function evidenceDetails(parent,concept,progress){
  const details=el('details',undefined,'evidence-details');
  details.append(el('summary','観察の根拠を見る'));
  if(concept.evidence.length){
    const list=el('ul');
    for(const row of concept.evidence){
      list.append(el('li','関連問題 '+row.item+'（'+row.context+'） '+(row.common?'確認した解き方に共通':'解き方によって異なる')));
    }
    details.append(list);
    for(const basis of new Set(concept.evidence.map(row=>row.basis)))details.append(el('p',basis,'note'));
  }
  if(concept.hypotheses.length)details.append(el('p','答えが同じでも、考え方は一つとは限りません。','note'));
  for(const h of concept.hypotheses.filter(h=>h.contexts>=2)){
    const pattern=family(concept.code)?.hypotheses?.[h.key==='H1'?0:1];
    const targetFamily=family(concept.code);
    if(targetFamily?.items[0].contrast&&contrastTip(targetFamily,s)!==pattern)continue;
    if(pattern)details.append(el('p','「'+pattern+'」と同じ答えになった場面が '+h.contexts+'件あります。原因はまだ分かりません。','note'));
  }
  details.append(el('p','解き方を確認した問題は全バンクで '+progress.reviewedItems+'問です。その他の問題は、その問題の主な内容だけを観察します。','note'));
  parent.append(details);
}
const directEvidenceStates=['direct-correct','independent','delayed'];
const progressGroups={
  direct:{label:'直接確認',states:directEvidenceStates},
  related:{label:'関連から推定',states:['indirect-consistent']},
  review:{label:'要確認',states:['check-again','mixed']},
  unconfirmed:{label:'未確認',states:['unconfirmed']},
  held:{label:'保留',states:['held']},
  supported:{label:'支援あり',states:['supported']},
  partial:{label:'目盛りの計算のみ確認',states:['partial-scale']},
};
const gridLabel={multiple:'共通に使えます。もっと小さい分母もあります。',size:'大きさは同じです。共通の分母を確かめましょう。',unit:'分母は合っています。たずねた方と同じ大きさか確かめましょう。'};
const latestLabels={
  correct:'自分で正答したことを記録しました。',
  wrong:'今回は正答とちがいました。別の問題でも確かめられます。',
  held:'保留にしました。誤答には数えません。',
  supported_correct:'手がかりを使った正答を記録しました。',
  supported_wrong:'正答とはちがいました。支援ありで記録しました。',
};

function liveProgress(progress,activeTarget,nextReason,feedback=false){
  const panel=el('section',undefined,'live-progress');
  panel.setAttribute('aria-label','ここまでの確認状況');
  const buckets=Object.values(progressGroups).map(group=>({
    ...group,concepts:progress.concepts.filter(concept=>group.states.includes(
      concept.code==='G3B3BARMAKE'&&directEvidenceStates.includes(concept.state)?'partial-scale':concept.state)),
  }));
  const latest=s.scanCount?s.answers.findLast(row=>s.scope.includes(row.code)):null;
  const status=el('p',latest?'前の問題：'+(latest.gridEvidence?gridLabel[latest.gridEvidence]:latest.sameValue?'大きさは同じです。まだ約分できます。':latestLabels[latest.result]):'回答すると、ここに確認状況が出ます。','note latest-observation');
  if(s.feedbackRevision!==s.revision)panel.append(status);
  panel.append(el('p',buckets.filter((group,index)=>index<4||group.concepts.length)
    .map(group=>group.label+' '+group.concepts.length+'件').join(' ｜ '),'note survey-evidence'));
  if(progress.concepts.some(c=>c.state==='mixed'))panel.append(el('p','自力で正答した問題と、答えがちがった問題がある項目は「要確認」に含めます。','note'));
  if(nextReason)panel.append(el('p',nextReason,'note next-question-reason'));
  if(!activeTarget&&!feedback)return panel;
  const details=el('details',undefined,'survey-progress');
  details.append(el('summary','ここまでの進み方'));
  details.append(el('p','この回：'+progress.answeredThisRound+'問を記録。選んだ範囲の内容ごとに数えます。「直接確認」は自力での正答の記録です。','note'));
  for(const group of buckets){
    if(!group.concepts.length)continue;
    const visible=group.concepts.filter(c=>c.target!==activeTarget);
    const mayName=group.label!=='未確認';
    const labels=mayName?visible.slice(0,3).map(c=>title(family(c.code))):[];
    const rest=group.concepts.length-labels.length;
    details.append(el('p',group.label+'：'+(labels.length?labels.join('、')+(rest?'、ほか'+rest+'件':''):rest+'件'),'note'));
  }
  if(s.routing&&!feedback)details.append(button('ここまでの結果を見る',()=>dispatch('finish')));
  panel.append(details);
  return panel;
}

function question(){
  const q=current(bank,s);
  if(!q){summary();return;}
  prepareDraft(q);
  const body=el('div'),form=el('form'),next=el('button','回答を記録','primary');
  const reason=q.role==='probe'&&q.legend&&!q.purpose?'どこまで分かるか、条件を変えて確かめます。':nextReasonText(nextQuestionReason(bank,s),q);
  const label=q.role==='anchor'?'まずは1問':q.role==='probe'||q.role==='replicate'?(q.labels?'もう1問':'別の数でもう1問'):q.role==='delayed'?'日をあけて確認':'別の問題で確認';
  const f=family(s.focus);
  const heading=label+gradeLabel(f);
  const inSurvey=['anchor','probe','replicate'].includes(q.role);
  const progress=inSurvey ? 'この回の '+(s.scanCount+1)+' 問目・最大'+(s.scope.length===1?3:12)+'問' : q.role==='delayed' ? 'あとで試す新しい問題' :
    f.retryPair?'自分で確かめる　'+(q.role==='transfer'?'2':'1')+' 問目 / 2 問':q.role==='transfer' ? '別の場面の問題' : '練習と別の問題';
  const taskFirst=q.labels||q.quantity;
  body.append(el('p',(taskFirst?'':q.id==='R3'?'何倍かを確かめる ｜ ':title(f)+' ｜ ')+progress,'note'));
  const live=inSurvey?liveProgress(surveyProgress(bank,s),q.target,s.routing||s.scanCount?reason:null):null;
  if(live&&!taskFirst)body.append(live);
  const figure=renderQuestionDiagram(q);
  body.append(el('p',figure.prompt,'prompt'));
  if(q.table)body.append(quantityTable(q.table));
  if(figure.svg)body.append(figure.svg);
  const ruler=rulerFigure(q);
  if(ruler)body.append(rulerSvg(ruler));
  if(q.oracle==='clockPart')body.append(clockFace(q.args));
  if(q.fractionDivisor||(q.fractionProduct&&!q.component))form.append(el('p',draft.format!=='fraction'?'わり切れないときは、分数で入れてください。':
    q.component?'□ に入る数だけを書きます。':'約分する前の分数でもかまいません。','note'));
  fields(form,q);
  if(q.format==='fraction'&&!q.choices&&!q.reduction&&!q.commonGrid) form.append(button(draft.format==='fraction'?(q.quantity?'整数・小数で入力する':'小数で入力する'):'分数で入力する',()=>{
    draft.format=draft.format==='fraction'?'decimal':'fraction';keepDraft();question();document.querySelector('.fields input').focus();
  }));
  const mode=el('select');mode.id='answer-mode';
  const modeLabel=el('label','この答えは');modeLabel.htmlFor=mode.id;
  const modes={own:'自分で考えた',support:'人や道具の助けを使った',guess:'見当で答えた（結果は保留）'};
  for(const [value,text] of Object.entries(modes)){const option=el('option',text);option.value=value;mode.append(option);}
  mode.value=draft.mode||(draft.guess?'guess':'own');
  mode.onchange=()=>{draft.mode=mode.value;keepDraft();};
  form.append(actionRow(modeLabel,mode));
  next.type='submit';form.append(next);
  form.onkeydown=event=>{if(event.key==='Enter'&&(event.isComposing||event.keyCode===229))event.preventDefault();};
  form.onsubmit=e=>{
    e.preventDefault();
    const value=draft.format==='fraction'&&!q.choices
      ? (draft.values.numerator||'').trim()+'/'+(draft.values.denominator||'').trim()
      : draft.values.value||'';
    dispatch('answer',{value,reason:mode.value==='own'?null:mode.value});
  };
  body.append(form);
  if(q.legend)body.append(actionRow(button('難しくて選べない（保留）',()=>dispatch('answer',{reason:'unsure'}))));
  if(q.quantity)body.append(actionRow(button('難しくて答えられない（保留）',()=>dispatch('answer',{reason:'unsure'}))));
  body.append(actionRow(button('後で考える',()=>dispatch('answer',{reason:'skip'})),button('手がかりを見る',()=>dispatch('hint')),button('休む',()=>dispatch('pause'))));
  const help=el('details');help.append(el('summary','読み方や入力が気になる'));
  help.append(actionRow(button('文の読み方を確認したい',()=>dispatch('answer',{reason:'reading'})),button('入力を確認したい',()=>dispatch('answer',{reason:'input'}))));
  body.append(help);
  if(live&&taskFirst)body.append(live);
  const details=live?.querySelector(".survey-progress");
  if(details)body.append(details);
  frame(heading,body);
  if(q.quantity)form.firstElementChild.after(document.getElementById('message'));
}
const statusLabels={independent:'自力確認',supported:'支援の記録あり',unseen:'未確認',more:'追加確認',delayed:'後日の問題でも正答'};
const heldLabels={guess:'見当で答えた',unsure:'難しくて選べない',reading:'読み方の確認',input:'入力の確認',skip:'後で考える',hint:'手がかりを開いた'};
function summary(){
  const body=el('div'), rows=el('div',undefined,'observations');
  const table=selectableFamilies(bank).map(f=>({f,o:observation(bank,s,f.code,Date.now())})).filter(x=>s.scope.includes(x.f.code)||x.f.items.some(q=>s.seen.includes(q.id)));
  const progress=s.routing ? surveyProgress(bank,s) : null;
  const concepts=new Map(progress?.concepts.map(c=>[c.code,c]));
  const hasResponse=o=>o.attempts||o.supportAttempts||o.held.length;
  const unconfirmed=({f,o})=>!hasResponse(o)&&(concepts.has(f.code)?concepts.get(f.code).state==='unconfirmed':o.status==='unseen');
  const ranked=table.sort((a,b)=>b.o.focusWrong-a.o.focusWrong||Number(a.o.status==='independent')-Number(b.o.status==='independent'));
  const recordScope=saved ? 'このブラウザーに保存した前の回答も含みます。' :
    '一時利用中の回答です。再読込するとこの回を終了します。';
  body.append(el('p',recordScope+' 別の練習アプリは別の保存です。','note'));
  body.append(el('p','正答や答えの違いだけでは、理解の範囲や理由までは分かりません。'));
  const covered=ranked.filter(({o})=>hasResponse(o)).length;
  const untouched=ranked.filter(unconfirmed).length;
  if(s.scope.length&&s.scanCount)body.append(liveProgress(progress??surveyProgress(bank,s)));
  if(progress){
    const scale=concepts.get('G3B3BARMAKE');
    const partial=Number(Boolean(scale&&(scale.directCorrect||scale.directWrong)));
    body.append(el('p','選んだ範囲 '+progress.scopeCount+'件。直接確かめた内容 '+(progress.direct-partial)+'件。直接の確認がまだ '+(progress.withoutDirect+partial)+'件。','note survey-overview'));
  }
  if(ranked.length)body.append(el('p','表示対象 '+ranked.length+'項目・回答や保留あり '+covered+'項目','note'));
  const suggestion=progress?.suggestedPractice;
  const navigation=actionRow();
  if(s.queue.length)navigation.append(button('残りの総チェックを続ける',()=>dispatch('survey'),!suggestion));
  if(progress?.deferred)navigation.append(button('手前の未出題も確かめる',()=>dispatch('survey',{includeLower:true})));
  navigation.append(button('範囲・内容を選び直す',()=>dispatch('scope')));
  body.append(navigation);
  if(suggestion&&family(suggestion.code)){
    body.append(el('p','ちがう場面でも確かめたい内容：'+title(family(suggestion.code))),
      button('この内容を練習する',()=>dispatch('practice',{code:suggestion.code}),true));
    // Offer an explanation only after the existing cross-context suggestion.
    // No individual answer, learner identifier or inference in the URL.
    const target=family(suggestion.code).target;
    const film=new Map([['m-correspondence','match'],['n1-count','count'],['n1-compare','compare'],
      ['n1-tens-unit','bundle'],['o1-compose10','ten'],['o3-div-meaning','division'],['f5-frac-addsub-diffden','fraction']]).get(target);
    if(film&&suggestion.contexts>=2){
      const direct=id=>progress.concepts.some(c=>c.target===id&&directEvidenceStates.includes(c.state));
      const other=film==='compare'&&direct('m-correspondence')||film==='fraction'&&direct('f5-common-denom');
      const link=el('a','まず、動く説明を見る','button');
      link.href='../tutor-lab/'+(saved?'?from=checkup':'')+'#watch/'+film+(other?'/other':'');
      if(!saved){
        link.target='_blank';link.rel='noopener';
        link.textContent+='（別のタブ）';
      }
      body.append(link);
    }
  }
  const unopened=el('details',undefined,'unstarted');
  const unopenedRows=el('div',undefined,'observations');
  if(untouched)unopened.append(el('summary','未確認の項目（'+untouched+'件）'),unopenedRows);
  if(!ranked.length)body.append(el('p','まだ回答がありません。'));
  for(const {f,o} of ranked){
    const item=el('article',undefined,'observation');item.dataset.family=f.code;
    const concept=concepts.get(f.code);
    const status=concept?.state??(o.delayedResult==='wrong'?'mixed':o.status==='unseen'&&o.held.length?'held':undefined);
    const partial=f.code==='G3B3BARMAKE'&&(directEvidenceStates.includes(status)||(!status&&o.correct>0));
    item.append(el('h2',title(f)),el('p',partial?'目盛りの計算のみ確認':evidenceLabels[status]||statusLabels[o.status],
      'tag '+(partial?'partial-scale':status||o.status)));
    if(f.code==='G3B3BARMAKE'&&hasResponse(o))item.append(el('p','この問題は、棒の高さに必要な目盛りを数で答えます。棒をかく操作は練習で確かめられます。','note'));
    if(status==='indirect-consistent')item.append(el('p','関連する複数の問題に手がかりがあります。この内容は直接確かめていません。','note'));
    if(status==='check-again'||status==='mixed')item.append(el('p','別の問題で、もう一度確かめられます。','note'));
    if(concept&&(concept.evidence.length||concept.hypotheses.length))evidenceDetails(item,concept,progress);
    if(f.quantityReview&&o.component){
      const result={correct:'自力で正答',wrong:'正答とちがいました',supported_correct:'支援ありで正答',
        supported_wrong:'支援ありで正答とちがいました',held:'保留（誤答に含めません）'};
      item.append(el('p','途中の確認「'+o.component.context+'」は'+(o.component.gridEvidence?'共通にできますが、もっと少なく分けられます':o.component.sameValue?'大きさが同じで、約分は途中です':result[o.component.result])+'。見るところを絞った問題なので、下の集計と分けています。','note'));
    }
    if(o.focusAttempts)item.append(el('p','自力：'+o.focusAttempts+'問中 '+o.focusCorrect+'問正答','note'));
    if(o.gridProgress?.length)for(const key of new Set(o.gridProgress)){
      const count=o.gridProgress.filter(k=>k===key).length;
      item.append(el('p','このうち '+count+' 問は、'+({multiple:'使える分母を選べました。もっと小さい分母もあります。',size:'大きさを保てました。分母のそろえ方を確認しましょう。',unit:'分母は合っています。分子を確認しましょう。'})[key],'note'));
    }
    if(o.unfinished)item.append(el('p','このうち '+o.unfinished+' 問は、大きさが合っています。約分は途中です。','note'));
    if(o.component&&!f.quantityReview)item.append(el('p','一部分だけの確認「'+o.component.context+'」は別に記録しました。'+latestLabels[o.component.result],'note'));
    if(o.relatedItems)item.append(el('p','関連する内容の問題 '+o.relatedItems+'問は、この項目の正答数に含めていません。','note'));
    if(o.legacyChoices)item.append(el('p','以前の選択式の記録を含みます。答えの番号が続く問題があったため、考え方は別に確かめてください。','note'));
    if(f.observedScope&&hasResponse(o))item.append(el('p',f.observedScope,'note'));
    const tip=!progress&&contrastTip(f,s);
    if(tip)item.append(el('p','「'+tip+'」と同じ答えが続きました。別の考え方でも同じ答えになることがあります。練習で確かめましょう。','note'));
    if(f.code==='R'&&percentPractice(s))item.append(el('p',percentPractice(s).probe==='R2'
      ?'小数を％で表す問題でも答えがちがいました。1が何％か、練習で見直せます。'
      :'何倍かを求める問題でも答えがちがいました。どちらをもとにするか、練習で見直せます。','note'));
    if(o.focusSupported)item.append(el('p','支援あり：'+o.focusSupported+'問中 '+o.focusSupportedCorrect+'問正答','note'));
    if(o.status==='supported'&&!o.supportAttempts)item.append(el('p','練習・手がかりを開いた記録があります。','note'));
    if(o.held.length)item.append(el('p','保留 '+o.held.length+'問（'+[...new Set(o.held.map(e=>f.quantityReview&&e.reason==='unsure'?'難しくて答えられない':heldLabels[e.reason]).filter(Boolean))].join('・')+'）','note'));
    if(o.held.at(-1)?.reason==='unsure'&&!o.focusAttempts)item.append(el('p',(f.quantityReview?'答えられなかった':'選べなかった')+'問題は誤答に含めません。練習から始めても、ここで休んでも大丈夫です。','note'));
    if(f.retryPair&&hasResponse(o)&&nextCheck(f,s,bank)){
      const again=nextCheck(f,s,bank)===f.retryPair[0];
      item.append(el('p',again?'前の記録は残ります。練習で見直してから、新しい 2 問で自分で確かめられます。':
        f.items[0].squareUnits?'「練習を選ぶ」で 1 m² の中を見られます。「別の問題を試す」では、単位を直す向きも変わります。':
        f.items[0].exchange?'「練習を選ぶ」で別の例を見られます。自分で確かめるときは、新しいひき算と文章題を出します。':
        f.items[0].bandTask?'次は、3 色の帯と 4 色の帯で人数を確かめます。':
        f.items[0].pairTask?'次は、カードと点の図で中央値を 1 問ずつ確かめます。':
        f.items[0].boxTask?'次は、□ のいみを選んでから、別のお話で 数を求めます。':
        f.items[0].waterChange?'次は 水を 入れる問題と、使う問題で 確かめます。':
        f.items[0].scaleSpan?'次は 横の図で 長さを選び、たての図で 数字を書きます。':
        f.items[0].lengthGap?'つぎは、よこの テープで えらんで、たての テープで すうじを かきます。':
        f.items[0].trioTask?'つぎは、しきを えらんでから、べつの おはなしで さいごの かずを もとめます。':
        f.items[0].swapTask?'つぎは、しきを えらんでから、べつの お話で □ に 入る 数を 書きます。':
        f.items[0].undoTask?'つぎは、もどす しきを えらんでから、べつの お話で はじめの かずを もとめます。':
        f.items[0].pollTask?'次は、点の図と表で別の二つの調査を確かめます。':
        f.items[0].barTask?'次は、ちがいと合計を別の棒グラフで確かめます。':
        f.items[0].lineRead?.change?'次は、曜日と時刻のグラフで、変わった分を確かめます。':
        f.items[0].lineRead?'次は、曜日と時刻のグラフで点を 1 問ずつ読みます。':
        f.items[0].spreadTask?'次は、点の図とカードで範囲を 1 問ずつ確かめます。':
        f.items[0].modeTask?'次は、カードと点の図で最頻値を 1 問ずつ確かめます。':
        f.items[0].frequency?'次は、カードと点の図で、別の組の人数を数えます。':
        f.items[0].plotTask?'次は、水の量と時間を別のグラフで 1 問ずつ読みます。':
        f.items[0].equalRatio?'次は、比の両方の数に同じ数をかける問題と、同じ数で割る問題を試します。':
        f.items[0].inverseTask?'次は、カードを分け直す問題と、同じ面積の長方形の問題で確かめます。':
        f.items[0].percentBase?'次は、もとの長さと、変えた後の長さを別の問題で 1 問ずつ確かめます。':
        f.items[0].densityTask?'次は 1 m² あたりの数を求めてから、別の問題で 4 か所を比べます。':
        f.items[0].tripTask?'今度は時間と道のりを、別の問題で 1 問ずつ、数で答えます。':
        f.items[0].speedTask?'今度は、道のりの図と表で 1 問ずつ、別の記録を比べます。':
        f.items[0].netTask?'次は別の箱で、全部の枚数と、あと必要な枚数を確かめます。':
        f.items[0].prismTask?'次は立てた三角柱と横にした三角柱を、別の数で確かめます。':
        f.items[0].diameterTask?'次は円の図と車輪の図で、別の長さから直径を求めます。':
        f.items[0].cubicUnits?'次は立方体を合わせた体積と、逆向きの換算を別の数で確かめます。':
        f.items[0].volumeBox?'「練習を選ぶ」で別の図を見られます。次は直方体の図と、段ごとの数で確かめます。':
        f.items[0].splitAngle?'「練習を選ぶ」で別の図を見られます。次は一直線の角と直角で、残りの角を確かめます。':
        f.items[0].benchmark?'「練習を選ぶ」で別の例を見られます。次は分子を書く問題と、数直線の点を分数と比べる問題です。':
        f.items[0].fractionDecimal?'「練習を選ぶ」で別の図を見られます。次は新しい分数と、数直線上の点を小数で表します。':
        f.items[0].commonGrid?'「練習を選ぶ」で 切れ目を見直せます。次は別の数で、分母を決める問題と 分数を書きかえる問題です。':
        f.items[0].reduction?'「練習を選ぶ」で 帯の図を見られます。次は、別の分数と 色をぬった帯で 確かめます。':
        f.items[0].mixedNumber?'「練習を選ぶ」で 別の図を見られます。自分で確かめるときは、数をかえて 逆向きにも 直します。':
        f.items[0].fractionProduct?'「練習を選ぶ」で別の例を見られます。自分で確かめるときは、新しいかけ算と重さの問題を出します。':
        (f.items[0].decimalQuotient||f.items[0].fractionDivisor)?'「練習を選ぶ」で別の式を見られます。自分で確かめるときは、新しいわり算と長さの問題を出します。':
        f.items[0].decimalProduct?'「練習を選ぶ」で別の例を見られます。自分で確かめるときは、新しいかけ算と重さの問題を出します。':
        f.items[0].columnProduct?'「練習を選ぶ」で別の筆算を見直せます。自分で確かめるときは、新しい計算と文章題を出します。':
        f.items[0].divisionWork?'「練習を選ぶ」で別の筆算を見直せます。自分で確かめるときは、新しい 2 問で商を求めます。':
        f.items[0].triangle?'「練習を選ぶ」で図を見直せます。「別の問題を試す」では、新しい三角形を 2 問出します。':
        f.items[0].mean?'「練習を選ぶ」で、同じ量にならす図を見られます。「別の問題を試す」では、新しい記録で 2 問確かめます。':
        f.items[0].elapsed?'「練習を選ぶ」で時間の線を見られます。「別の問題を試す」では、線のない 2 問で確かめます。':
        '帯の図で見直すには「練習を選ぶ」へ。自分で確かめるときは、図のない新しい問題を使います。','note'));
    }else if(f.quantityReview&&hasResponse(o)&&nextCheck(f,s,bank)){
      const why=o.focusWrong||o.held.length||o.supportAttempts?
        '「練習を選ぶ」で考え方を見直せます。練習のあとは別の数で自分で試せます。':
        'この正答だけでは、ほかの場面でもできるかは分かりません。「別の問題を試す」で自分で確かめられます。';
      item.append(el('p',why,'note'));
    }
    if(['independent','delayed'].includes(status||o.status))item.append(el('p','新しい2つの場面で自分で正答しました。','note'));
    if(o.delayedResult&&o.delayedResult!=='correct')item.append(el('p','後日の問題では自力での正答を確認できませんでした。練習を選べます。','note'));
    if(o.pendingDate) item.append(el('p','後日復習：'+new Date(o.pendingDate).toLocaleString('ja-JP',{dateStyle:'medium',timeStyle:'short'})+' から'+(o.recentPractice?'（練習を開いてから2日後）':''),'note'));
    const next=actionRow(button('練習を選ぶ',()=>dispatch('practice',{code:f.code}),!progress&&o.focusWrong>=2));
    if(nextCheck(f,s,bank))next.append(button('別の問題を試す',()=>dispatch('independent',{code:f.code})));
    else if(!o.pendingDate)item.append(el('p','ここから出せる新問はここまでです。練習を選んで、この内容を続けられます。','note'));
    if(o.canDelay)next.append(button('後日復習を始める',()=>dispatch('delayed',{code:f.code})));
    item.append(next);
    (unconfirmed({f,o})?unopenedRows:rows).append(item);
  }
  body.append(rows);
  if(untouched)body.append(unopened);
  frame('ここまでの確認と次の練習',body);
}
function practice(){
  const f=family(s.focus),body=el('div');
  if(!f){summary();return;}
  const focus=f.code==='R'?percentPractice(s):null;
  const registry=typeof SansuDbLinks!=='undefined' ? SansuDbLinks : null;
  const last=(f.items[0].barTask||f.items[0].lineRead||f.items[0].spreadTask||f.items[0].bandTask||f.items[0].pairTask||f.items[0].modeTask||f.items[0].frequency||f.items[0].plotTask||f.items[0].equalRatio||f.items[0].inverseTask||f.items[0].percentBase||f.items[0].densityTask||f.items[0].tripTask||f.items[0].speedTask||f.items[0].netTask||f.items[0].prismTask||f.items[0].diameterTask||f.items[0].cubicUnits||f.items[0].volumeBox||f.items[0].splitAngle||f.items[0].benchmark||f.items[0].fractionDecimal||f.items[0].commonGrid||f.items[0].ratioTask||f.items[0].triangle||f.items[0].elapsed||f.items[0].mean||f.items[0].exchange||f.items[0].decimalProduct||f.items[0].decimalQuotient||f.items[0].fractionDivisor||f.items[0].fractionProduct||f.items[0].mixedNumber)&&s.answers.findLast(r=>r.code===f.code);
  const partial=last&&last.result!=='correct'&&[...f.items,...f.retryPair].find(q=>
    q.id===last.item&&q.edition===last.edition&&(q.oracle==='onCommonGrid'||q.practiceFigure?.partial||q.triangle?.run<0||(q.elapsed||q.mean||q.exchange||q.decimalProduct||q.decimalQuotient||q.fractionDivisor||q.fractionProduct||q.mixedNumber||q.fractionDecimal||q.benchmark||q.bandTask||q.pairTask||q.barTask||q.lineRead||q.spreadTask||q.modeTask||q.frequency||q.plotTask||q.equalRatio||q.inverseTask||q.percentBase||q.densityTask||q.tripTask||q.speedTask||q.netTask||q.prismTask||q.diameterTask||q.cubicUnits||q.volumeBox||q.splitAngle)&&q.role==='transfer'));
  const tip=contrastTip(f,s);
  // A requested hint follows that step even when there is no repeated pattern.
  const lastWritten=(f.items[0].barTask||f.items[0].lineRead||f.items[0].spreadTask||f.items[0].bandTask||f.items[0].pairTask||f.items[0].modeTask||f.items[0].frequency||f.items[0].plotTask||f.items[0].equalRatio||f.items[0].inverseTask||f.items[0].percentBase||f.items[0].densityTask||f.items[0].tripTask||f.items[0].speedTask||f.items[0].netTask||f.items[0].prismTask||f.items[0].diameterTask||f.items[0].cubicUnits||f.items[0].volumeBox||f.items[0].splitAngle||f.items[0].benchmark||f.items[0].fractionDecimal||f.items[0].commonGrid||f.items[0].reduction||f.items[0].divisionWork||f.items[0].columnProduct||f.items[0].exchange||f.items[0].decimalProduct||f.items[0].decimalQuotient||f.items[0].fractionDivisor||f.items[0].fractionProduct||f.items[0].mixedNumber)&&s.answers.findLast(row=>row.code===f.code);
  const hintStep=lastWritten?.reason==='hint'&&f.items.find(q=>q.id===lastWritten.item&&q.edition===lastWritten.edition&&q.component);
  const missing=f.items[0].benchmark&&lastWritten&&lastWritten.result!=='correct'&&
    [...f.items,...f.retryPair].some(q=>q.id===lastWritten.item&&q.edition===lastWritten.edition&&q.benchmark.phase==='missing');
  const guideKey=hintStep?.waterChange||hintStep?.scaleSpan?null:missing?f.hypotheses[0]:f.items[0].reduction&&(hintStep?.reduction?.phase==='continue'||lastWritten?.sameValue)?f.hypotheses[1]:hintStep?f.hypotheses[(hintStep.divisionWork?.phase==='drop'||hintStep.columnProduct?.phase==='sum'||hintStep.exchange?.phase==='tens'||hintStep.decimalProduct?.phase==='restore'||hintStep.decimalQuotient?.phase==='dividend'||hintStep.fractionDivisor?.phase==='check'||hintStep.fractionProduct?.phase==='change'||hintStep.mixedNumber?.phase==='end'||hintStep.commonGrid?.phase==='offset'||hintStep.fractionDecimal?.phase==='grid'||hintStep.benchmark?.phase==='strips'||hintStep.bandTask?.cuts.length===1||hintStep.pairTask?.view==='cards'||hintStep.barTask?.horizontal||(hintStep.lineRead?.change?hintStep.lineRead.column===0:hintStep.lineRead?.column===2)||hintStep.spreadTask?.view==='dots'||hintStep.modeTask?.view==='dots'||hintStep.frequency?.view==='lower'||hintStep.plotTask?.view==='scale'||hintStep.equalRatio?.view==='groups'||hintStep.inverseTask?.view==='table'||hintStep.percentBase?.view==='left'||hintStep.densityTask?.sameArea||hintStep.tripTask?.view==='rate'||hintStep.speedTask?.sameTime||hintStep.netTask?.view==='rim'||hintStep.prismTask?.view==='height'||hintStep.diameterTask?.view==='tapes'||hintStep.cubicUnits?.view==='face'||hintStep.volumeBox?.view==='top'||hintStep.splitAngle?.total===90)?1:0]:tip;
  const reviewed=(f.review||f.quantityReview)&&reviewLink(f,guideKey,registry,partial);
  if(f.items[0].bandTask){
    const bandTask=partial?{total:40,cuts:[20,40,70],colors:'黄赤緑青',chosen:'緑'}:
      {total:80,cuts:[25,55],colors:'赤青黄',chosen:'青'};
    body.append(el('p','別の例　'+bandTask.chosen+'を選んだ人数を考えます。','note'),
      renderQuestionDiagram({bandTask:{...bandTask,example:true}}).svg);
  }
  if(f.items[0].pairTask){
    const pairTask=partial?{view:'dotExample',values:[4,4,5,8,9,10]}:{view:'example',values:[5,10,12,4,8,4]};
    body.append(el('p',partial?'別の例　点を左から札に写します。':'別の例　同じ 6 枚の札を並べ替えます。','note'),
      renderQuestionDiagram({pairTask}).svg);
  }
  if(f.items[0].boxTask){
    body.append(el('p','別の例　カードを 4まい\nわたして、8まい のこりました。\n□ − 4 ＝ 8','prompt'),
      renderQuestionDiagram({boxTask:{view:'example',n:4,end:8}}).svg);
  }
  if(f.items[0].waterChange){
    const change=guideKey===f.hypotheses[1]?-3:2;
    body.append(el('p','べつの れい','note'),
      renderQuestionDiagram({waterChange:{l:1,d:6,change,worked:true}}).svg);
  }
  if(f.items[0].scaleSpan){
    body.append(el('p','別の例　左はしが 0、右はしが 25の 図','note'),
      renderQuestionDiagram({scaleSpan:{lo:0,step:5,n:5,a:1,b:3,view:'example'}}).svg);
  }
  if(f.items[0].lengthGap){
    body.append(el('p','べつの れい　8こぶん と 2こぶん','note'),
      renderQuestionDiagram({lengthGap:{x:0,u:8,y:3,v:5,view:'example'}}).svg);
  }
  if(f.items[0].trioTask){
    body.append(el('p','べつの れい　カードが 2まい。2まい もらって、また 3まい もらいます。','note'),
      renderQuestionDiagram({trioTask:{view:'example',gains:guideKey===f.hypotheses[1],start:2,first:2,last:3}}).svg);
  }
  if(f.items[0].swapTask){
    body.append(el('p','べつの れい　4こ と 2こ。線の ついた 4この 箱は、どこに うつったかな。','note'),
      renderQuestionDiagram({swapTask:{view:'example',a:4,b:2}}).svg);
  }
  if(f.items[0].undoTask){
    body.append(el('p','べつの れい　たまを 4こ 入れて 9こに なりました。はじめは なんこ？','note'),
      renderQuestionDiagram({undoTask:{view:'example',now:9,added:4}}).svg);
  }
  if(f.items[0].pollTask){
    const pollTask={view:'example',groups:[[5,10],[6,20]]};
    body.append(el('p','別の例　色の部分が希望した人の割合です。どちらも帯の全体が 100％。1ますは 10％ で、A班は 1 人、B班は 2 人です。','note'),
      renderQuestionDiagram({pollTask}).svg);
  }
  if(f.items[0].barTask){
    const sum=!!partial,horizontal=sum||guideKey===f.hypotheses[1];
    const barTask={unit:2,levels:[5,2],top:6,allTicks:true,horizontal,example:true,sum};
    body.append(el('p',sum?'別の例　2 つの組をあわせます。':'別の例　1組は 2組より 何人多いでしょう。','note'),
      renderQuestionDiagram({barTask}).svg);
  }
  if(f.items[0].lineRead?.change){
    const labels=partial?['9時','10時','11時']:['月','火','水'];
    const column=partial||guideKey===f.hypotheses[1]?1:0;
    const lineRead={unit:2,top:6,heights:[2,5,3],labels,column,change:true,example:true,allTicks:true};
    body.append(el('p','別の例　'+(partial?'10 時から 11 時':column?'火曜日から水曜日':'月曜日から火曜日')+'までの変化です。','note'),
      renderQuestionDiagram({lineRead}).svg);
  }else if(f.items[0].lineRead){
    const labels=partial?['9時','10時','11時']:['月','火','水'];
    const lineRead={unit:2,top:6,heights:[1,4,3],labels,example:true};
    body.append(el('p','別の例　'+(partial?'10 時':'火曜日')+'の水の深さを読みます。','note'),
      renderQuestionDiagram({lineRead}).svg);
  }
  if(f.items[0].spreadTask){
    const spreadTask=partial?{view:'cards',values:[11,15,9,9,5,13]}:{view:'dots',values:[5,7,9,9,9,12,15],start:4};
    body.append(el('p',partial?'別の例　最小と最大の札を探します。':'別の例　点があるところを見ます。','note'),
      renderQuestionDiagram({spreadTask:{...spreadTask,example:true}}).svg);
  }
  if(f.items[0].modeTask){
    body.append(el('p','別の例　点の数と、下の冊数を見比べます。','note'),
      renderQuestionDiagram({modeTask:{view:'example',values:[5,7,7,7,8,8,9,9]}}).svg);
  }
  if(f.items[0].frequency){
    body.append(el('p',partial?'別の例　点 1 つが 1 人分です。':'別の例　カードを 4 分ずつの階級に分けた図です。','note'),
      renderQuestionDiagram({frequency:{view:partial?'dots':'example',values:[6,7,8,8,9,12]}}).svg);
  }
  if(f.items[0].plotTask){
    const [col,row,dx,dy]=partial?[3,4,3,2]:guideKey===f.hypotheses[1]?[4,3,1,5]:
      guideKey===f.hypotheses[0]?[3,2,1,2]:[4,5,1,2];
    body.append(el('p','別の例　点 A から点線をたどります。','note'),
      renderQuestionDiagram({plotTask:{view:'water',col,row,dx,dy,example:true}}).svg);
  }
  if(f.items[0].equalRatio){
    const [a,b,copies]=partial?[2,3,4]:guideKey===f.hypotheses[1]?[3,2,4]:
      guideKey===f.hypotheses[0]?[2,4,2]:[3,5,2];
    body.append(el('p','別の例　小さな四角はカード 1 枚です。','note'),
      renderQuestionDiagram({equalRatio:{view:'example',a,b,copies}}).svg);
  }
  if(f.items[0].inverseTask){
    const [view,x,y,n]=partial?['area',6,5,3]:guideKey===f.hypotheses[1]?['bags',2,8,4]:
      guideKey===f.hypotheses[0]?['bags',4,6,2]:['bags',2,9,3];
    body.append(el('p',partial?'別の例　上下に切り分けた 2 枚を、横に並べます。':'別の例　短い線がカード 1 枚です。','note'),
      renderQuestionDiagram({inverseTask:{view,x,y,n,example:true}}).svg);
  }
  if(f.items[0].percentBase){
    const percentBase=partial?{view:'pair',p:140,known:25,forward:true}:
      guideKey===f.hypotheses[1]?{view:'left',p:60}:{view:'pair',p:20,known:8};
    body.append(el('p','別の例　1 区切りは 20% です。','note'),
      renderQuestionDiagram({percentBase:{...percentBase,example:true}}).svg);
  }
  if(f.items[0].densityTask){
    const plots=!partial&&guideKey===f.hypotheses[0]?[[2,6],[3,6]]:
      !partial&&guideKey===f.hypotheses[1]?[[3,3],[3,6]]:[[3,6],[2,4]];
    body.append(el('p','別の例　1 ますは 1 m²。左はしのますに色をつけました。','note'),
      renderQuestionDiagram({densityTask:{plots,unit:'人',example:true}}).svg);
  }
  if(f.items[0].tripTask){
    const [view,a,b]=partial?['distance',21,3]:guideKey===f.hypotheses[1]?['rate',18,3]:['time',20,4];
    body.append(el('p','別の例　一定の速さで進みます。縦の線は 1 秒ごとの印です。','note'),
      renderQuestionDiagram({tripTask:{view,a,b,example:true}}).svg);
  }
  if(f.items[0].speedTask){
    const records=!partial&&guideKey===f.hypotheses[0]?[[12,3],[12,4]]:
      !partial&&guideKey===f.hypotheses[1]?[[9,3],[15,3]]:[[24,4],[15,3]];
    body.append(el('p','別の例　それぞれ一定の速さで進みます。縦の線は 1 秒ごとの印です。','note'),
      renderQuestionDiagram({speedTask:{records,unit:'秒',segments:true}}).svg);
  }
  if(f.items[0].exchange&&!partial){
    const example={...f.quantityReview.example};
    if(guideKey===f.hypotheses[1])example.phase='tens';
    body.append(el('p','練習用の別の式　305 − 148','note'),
      el('p',example.phase==='tens'?'百を 1 こくずした後で、十を 1 こくずします。':'まず、百を 1 こくずします。','note'),
      renderQuestionDiagram({exchange:example}).svg);
  }
  if(f.items[0].netTask){
    const trace=!partial&&guideKey===f.hypotheses[1];
    const netTask=trace?{view:'trace',n:6}:{view:partial?'closed':'cap',n:4,ready:4};
    body.append(el('p','練習用の図　別の形で考えよう','note'),renderQuestionDiagram({netTask}).svg);
  }
  if(f.items[0].prismTask){
    const stack=!partial&&guideKey===f.hypotheses[0];
    const prismTask=stack?{view:'stackGuide',edge:6,depth:4,h:4,area:12}:{view:'axisGuide',edge:5,depth:6,h:10,area:15};
    body.append(el('p','練習用の図　別の三角柱','note'),renderQuestionDiagram({prismTask}).svg);
  }
  if(f.items[0].diameterTask){
    const view=!partial&&guideKey===f.hypotheses[0]?'halves':'compare';
    body.append(el('p','練習用の図','note'),renderQuestionDiagram({diameterTask:{view}}).svg);
  }
  if(f.items[0].cubicUnits){
    body.append(el('p','1 m³ の中に 1 cm³ の立方体を詰めます。','note'),renderQuestionDiagram({cubicUnits:{view:'guide'}}).svg);
  }
  if(f.items[0].volumeBox){
    const example=f.quantityReview.examples[partial?3:guideKey===f.hypotheses[0]?0:guideKey===f.hypotheses[1]?1:2];
    body.append(el('p','練習用の図　別の直方体','note'),renderQuestionDiagram({volumeBox:example}).svg);
  }
  if(f.items[0].splitAngle){
    const example=f.quantityReview.examples[partial?3:guideKey===f.hypotheses[0]?0:guideKey===f.hypotheses[1]?1:2];
    body.append(el('p','練習用の図　'+(example.total===90?'直角':'一直線の角'),'note'),renderQuestionDiagram({splitAngle:example}).svg);
  }
  if(f.items[0].benchmark){
    const example=f.quantityReview.examples[partial?2:guideKey===f.hypotheses[0]?0:1];
    body.append(el('p','練習用の 別の数','note'),renderQuestionDiagram({benchmark:example}).svg);
  }
  if(f.items[0].fractionDecimal){
    const example=f.quantityReview.examples[partial?2:guideKey===f.hypotheses[1]?1:0];
    body.append(el('p','練習用の 別の数','note'),renderQuestionDiagram({fractionDecimal:example}).svg);
  }
  if(f.items[0].commonGrid){
    const example=f.quantityReview.examples[partial?2:guideKey===f.hypotheses[1]?1:0];
    body.append(el('p','練習用の 別の数','note'),renderQuestionDiagram({commonGrid:example}).svg);
  }
  if(f.items[0].reduction){
    const example=f.quantityReview.examples[guideKey===f.hypotheses[1]?1:0];
    body.append(el('p','練習用の 別の数','note'),renderQuestionDiagram({reduction:example}).svg);
  }
  if(f.items[0].mixedNumber){
    const example=f.quantityReview.examples[partial?2:guideKey===f.hypotheses[1]?1:0];
    body.append(el('p','練習用の 別の数','note'),renderQuestionDiagram({mixedNumber:example}).svg);
  }
  if(f.items[0].fractionProduct){
    const example=f.quantityReview.examples[partial?2:guideKey===f.hypotheses[1]?1:0];
    body.append(el('p',partial?'練習用の別の針金':'練習用の別の式','note'),
      renderQuestionDiagram({fractionProduct:example}).svg);
  }
  if(f.items[0].fractionDivisor){
    const example=f.quantityReview.examples[partial?2:guideKey===f.hypotheses[1]?1:0];
    body.append(el('p',partial?'練習用の別のテープ':'練習用の別の式','note'),
      renderQuestionDiagram({fractionDivisor:example}).svg);
  }
  const divisionExample=f.items[0].decimalQuotient&&f.quantityReview.examples[partial?2:guideKey===f.hypotheses[1]?1:0];
  if(divisionExample){
    body.append(el('p',partial?'練習用の別の問題　ひもの長さ':'練習用の別の式　'+divisionExample.left+' ÷ '+divisionExample.right,'note'),
      renderQuestionDiagram({decimalQuotient:divisionExample}).svg);
  }
  if(f.items[0].decimalProduct){
    const example=f.quantityReview.example;
    if(partial)body.append(el('p','練習用の別の問題　ひもの長さと重さ','note'));
    else body.append(el('p','練習用の別の式　'+example.left+' × '+example.right,'note'),
      renderQuestionDiagram({decimalProduct:example}).svg);
  }
  if(f.items[0].columnProduct){
    const example={...f.quantityReview.example};
    if(guideKey===f.hypotheses[1])example.phase='sum';
    body.append(el('p','練習用の別の式　'+example.a+' × '+example.b,'note'),
      renderQuestionDiagram({columnProduct:example}).svg);
  }
  if(f.items[0].divisionWork){
    const example={...f.quantityReview.example};
    if(guideKey===f.hypotheses[1])example.phase='drop';
    body.append(el('p','練習用の別の式　'+example.a+' ÷ '+example.b,'note'),
      renderQuestionDiagram({divisionWork:example}).svg);
  }
  if(f.items[0].mean){
    const first=partial||f.items[0];
    body.append(el('p',first.context+'。点線は同じ量にならした高さです。','note'),renderQuestionDiagram({...first,reviewMean:true}).svg);
  }
  if(f.items[0].elapsed){
    const task=partial||f.items[0];
    body.append(el('p',task.context+'（午前）','note'),renderQuestionDiagram({...task,reviewLine:true}).svg);
  }
  if(f.items[0].triangle){
    const task=partial||f.items[0];
    body.append(el('p',partial?'外にある高さを見直しましょう。':'最初の三角形を見直しましょう。','note'),
      renderQuestionDiagram({...task,joinCopy:tip===f.hypotheses[0]}).svg);
  }
  if(f.items[0].squareUnits){
    body.append(el('p','1 m² の正方形を、1 cm² ずつに分けます。','note'),
      renderQuestionDiagram({...f.items[0],reviewUnit:true}).svg);
  }
  if(f.items[0].practiceFigure){
    const task=partial||f.items[0];
    body.append(el('p',task.display,'note'),renderQuestionDiagram({...task,ratioFigure:task.practiceFigure}).svg);
    if(nextCheck(f,s,bank)===f.retryPair[0])body.append(el('p','次は前とちがう 2 問で確かめます。支援を使った答えは、自力の正答に含めません。','note'));
  }
  if(f.items[0].practiceBand){
    const anchor=f.items[0];
    body.append(el('p',anchor.display,'note'),renderQuestionDiagram({...anchor,band:anchor.practiceBand}).svg);
    if(nextCheck(f,s,bank)===f.retryPair[0])body.append(el('p','次は前とちがう 2 問で確かめます。支援を使った答えは、自力の正答に含めません。','note'));
  }
  if(f.items[0].net||f.items[0].point||f.items[0].box||f.items[0].diagonals||f.items[0].solids||f.items[0].circle){
    body.append(el('p','最初の図で見てみましょう。','note'),renderQuestionDiagram(f.items[0]).svg);
  }
  if(f.items[0].table){
    body.append(el('p',f.quantityReview?'最初の表で見直しましょう。':'箱の数と重さの表で考えてみましょう。','note'),quantityTable(f.items[0].table));
  }
  const guidance=focus?.probe==='R2'?'1は100％です。0.1は1を10等分したうちの1つ分です。何％になるでしょう。':
    focus?.probe==='R3'?'もとにする量を1と見ます。くらべる量は、もとにする量の何倍ですか。':
    f.code==='R'?'全部で10枚のうち、青は1枚です。10枚が100％なら、1枚は何％でしょう。':
    f.code==='F'?'テープの半分に色をぬりました。テープ全体を4等分すると、色をぬった部分は何こ分でしょう。':f.practice;
  body.append(el('p',reviewed?.guide||guidance,'prompt'));
  if(f.items[0].inverseTask)body.append(el('p',partial?'この表し方では、たてが x、横が y です。':'袋の数を x、1 袋の枚数を y とすると、x × y は全部の枚数です。','note'));
  if(f.review?.bridge)body.append(el('p',f.review.bridge,'note'));
  const related=Object.values(pack.topics).find(t=>t.owner===f.related)?.id;
  const goalStep={"KEEP":"keep-count/1","ATTRIBUTE":"what-measure/1","BOXPAREN":"parentheses-box/1","G4B4REFLECT":"subtraction-check/1","G5B3CYCLE":"stat-study-steps/1","G5B3PROBLEM":"stat-questions/1","G5B3PLAN":"fair-study-plan/1","G5B3ANALYZE":"stat-record-analysis/1","G4B2REASON":"rounding/15","G3B3SPHERE":"circle/8","PARTS":"group/4","SHAREEQ":"share-equally/1","UNITPACK":"make-units/1","ADDEST":"g2-add-estimate/1","G3B3EXPR":"grade-three-operations/2","G3B3UNDO":"grade-three-operations/1","G4B3POS":"solid-space/8","G6AXIS":"shape-symmetry/2","G6SYM":"shape-symmetry/7","SHIFT":"multiply/9","G3B3EST":"grade-three-operations/4","G4B2DIVPROP":"division-column/11","G4B4FORM":"g4-buy-now/1","G4B4MODEL":"g4-every-box/1","FEATURE":"solid/2","EDGES":"review/3","RANGESEL":"g2-number-range/1","G3B3MODEL":"multiply/2","G4B4EXPLAIN":"concept-bridges/1","G5B2MEASURE":"unit-speed/10","G4B2RELATED":"multiples/1","G4PART":"multiples/10","G5B4EXPRREAD":"simple-proportion/9","G6PROP":"proportional-change/3"}[f.code];
  // Keep the reviewed prerequisite when the paired practice update isn't available.
  const ownedGoal=registry?.gradeOneGoal?.(f.code,f.target);
  const direct=ownedGoal?.step || (goalStep&&registry?.steps?.find(([id,,...topics])=>id===goalStep&&topics.includes(f.topic)));
  const step=direct||(reviewed?reviewed.step:goalStep?null:resolvedPracticeStep(focus?{...f,stage:focus.stage}:f,registry)??resolvedPracticeStep(f,registry));
  const topic=ownedGoal?.topic || (direct?f.topic:reviewed?.topic||f.topic);
  const local=topic=>'../?topic='+encodeURIComponent(topic);
  const href=step ? new URL(registry.appUrl(step[0],topic)) : local(topic);
  if(step)href.searchParams.set('via','checkup');
  const out=link(ownedGoal?'ひとつずつで「'+step[1]+'」（別タブ）':reviewed?(step?'ひとつずつで「'+step[1]+'」':'算数ステップで「'+pack.topics[topic].label+'」')+'（別タブ）':f.grade===null
    ? '関連する練習：'+pack.topics[f.topic].label+'（別タブ）'
    : step?'さんすうひとつずつで練習（別タブ）':'算数ステップで練習（別タブ）',href);
  const links=goalStep&&!step&&!reviewed?[]:[out];
  const lessonHref=id=>'../tutor-lab/'+(saved?'?from=checkup':'')+'#watch/'+id;
  if(ownedGoal)links.push(link('関連する おはなしを 見る（別タブ）',lessonHref(ownedGoal.lecture)));
  if(f.items[0].boxTask){
    const stage='diagram/6',topic='tb-o2-addsub-properties';
    if(registry?.steps.some(([id,,...topics])=>id===stage&&topics.includes(topic))){
      const before=new URL(registry.appUrl(stage,topic));before.searchParams.set('via','checkup');
      links.unshift(link('ひとつずつで、へる前の数を図で考える（別タブ）',before));
    }
  }
  if(f.items[0].netTask){
    if(step&&step[0]!=='prisms-cylinders/5'&&registry.steps.some(([id,,...topics])=>id==='prisms-cylinders/5'&&topics.includes(f.topic))){
      const fold=new URL(registry.appUrl('prisms-cylinders/5',f.topic));fold.searchParams.set('via','checkup');
      links.push(link('展開図を開いて、立体にもどす（別タブ）',fold));
    }
    links.push(link('算数ステップで「ここを練習する」→「別の数で やり方を見る」（別タブ）',local(f.topic)));
  }
  if((f.items[0].frequency||f.items[0].densityTask||f.items[0].prismTask||f.items[0].speedTask)&&step){
    const other=f.quantityReview.stages.find(id=>id!==step[0]);
    const alternate=registry.steps.find(([id,,...topics])=>id===other&&topics.includes(f.topic));
    if(alternate){
      const url=new URL(registry.appUrl(other,f.topic));url.searchParams.set('via','checkup');
      links.push(link('ひとつずつで「'+alternate[1]+'」（別タブ）',url));
    }
  }
  if(f.items[0].percentBase&&step&&step[0]!==f.stage&&registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic))){
    const back=new URL(registry.appUrl(f.stage,f.topic));back.searchParams.set('via','checkup');
    links.push(link('ひとつずつでもとの長さを求める（別タブ）',back));
  }
  if(f.items[0].tripTask&&step&&step[0]!==f.stage&&registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic))){
    const back=new URL(registry.appUrl(f.stage,f.topic));back.searchParams.set('via','checkup');
    links.push(link('ひとつずつで時間を求める練習に戻る（別タブ）',back));
  }
  if(f.items[0].modeTask&&step&&step[0]===f.stage&&guideKey===f.hypotheses[0]){
    const {stage,topic}=f.quantityReview.transfer;
    if(registry.steps.some(([id,,...topics])=>id===stage&&topics.includes(topic))){
      const dots=new URL(registry.appUrl(stage,topic));dots.searchParams.set('via','checkup');
      links.push(link('点の数だけを確かめる練習（別タブ）',dots));
    }
  }
  if(f.items[0].modeTask&&step&&step[0]!==f.stage&&registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic))){
    const back=new URL(registry.appUrl(f.stage,f.topic));back.searchParams.set('via','checkup');
    links.push(link('最頻値を求める練習へ（別タブ）',back));
  }
  if(f.items[0].plotTask&&step&&step[0]!==f.stage&&registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic))){
    const back=new URL(registry.appUrl(f.stage,f.topic));back.searchParams.set('via','checkup');
    links.push(link('比例のグラフで点を打って読む（別タブ）',back));
  }
  if(f.items[0].inverseTask&&!partial){
    links.push(link('分け方の復習　1 箱あたりの数を見る（別タブ）',lessonHref('perbox')));
  }
  if(f.items[0].speedTask&&step){
    links.push(link('算数ステップで「ここを練習する」→「別の数で やり方を見る」（別タブ）',local(f.topic)));
  }
  if(f.items[0].diameterTask&&step&&step[0]!==f.stage&&registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic))){
    const calc=new URL(registry.appUrl(f.stage,f.topic));calc.searchParams.set('via','checkup');
    links.push(link('円周と直径の計算を練習する（直径は 3 問目・別タブ）',calc));
  }
  if(f.items[0].cubicUnits&&step?.[0]==='box-volume/3'&&registry.steps.some(([id,,...topics])=>id===f.stage&&topics.includes(f.topic))){
    const back=new URL(registry.appUrl(f.stage,f.topic));back.searchParams.set('via','checkup');
    links.push(link('段を重ねたあと、cm³ と m³ の換算を練習する（別タブ）',back));
  }
  if(f.items[0].volumeBox)links.push(link('直方体の体積で「次へ進む」を押して、1 段目から重ねる様子を見る（別タブ）','https://yggdrasilw-spec.github.io/sonohoka/taiseki_koushiki.html'));
  if(f.items[0].splitAngle)links.push(link('角度の学習で「③ ちょっかく・ちょくせん・1しゅう」を見る（別タブ・横向きがおすすめ）','https://yggdrasilw-spec.github.io/sonohoka/kakudo_gakushu.html'));
  if(divisionExample)links.push(link('筆算ノートの「5年生以上」で '+divisionExample.left+' ÷ '+divisionExample.right+' を入れる','https://yggdrasilw-spec.github.io/sonohoka/warizan-hissan.html'));
  if(f.items[0].decimalProduct)links.push(link('筆算トレーニングの「自由練習」で 0.24 × 0.3 を入れる','https://yggdrasilw-spec.github.io/suji-ninshiki/kakezan.html'));
  if(f.items[0].exchange&&!partial)links.push(link('ひき算の筆算で「305－148」を選ぶ（横向きがおすすめ）','https://yggdrasilw-spec.github.io/suji-ninshiki/hikizan_hissan.html'));
  if(f.items[0].columnProduct)links.push(link('筆算トレーニングの「自由練習」で 51 × 12 を入れる','https://yggdrasilw-spec.github.io/suji-ninshiki/kakezan.html'));
  if(f.items[0].divisionWork){
    links.push(link('わり算れんしゅうで「6-1」を選ぶ（横向きがおすすめ）','https://yggdrasilw-spec.github.io/suji-ninshiki/warizan_renshu_hint.html'));
    links.push(link('筆算ノートの「問題」で 824 ÷ 8 を試す','https://yggdrasilw-spec.github.io/sonohoka/warizan-hissan.html'));
  }
  const lesson=(f.items[0].scaleSpan&&(guideKey===f.hypotheses[0]?
    ['offset','「とちゅうから はかる」で 両はしの 数を見る']:
    ['interval','「ひと目盛り」で 線と線の 間を数える']))||
    ((partial?.exchange||partial?.fractionDecimal)&&f.quantityReview.transfer.lesson)||
    (guideKey===f.hypotheses?.[1]&&f.quantityReview?.hundredthsLesson)||f.review?.lesson||(guideKey===f.hypotheses?.[0]&&f.quantityReview?.unitLesson)||f.quantityReview?.lesson;
  if(lesson){
    const [id,name]=lesson;
    links.push(link(name+'（別タブ）',lessonHref(id)));
  }
  // Only inside practice, after the item is closed. Never pass learner state.
  const stories=new Map([
    ["g3-isosceles-equilateral",["sidestick","辺の長さで見分ける"]],
    ["g3-angle",["fanopen","角の開きをくらべる"]],
    ["me4-angle-measure",["zeroray","分度器のどちらの0°"]],
    ["g4-parallel-perp",["slideguide","定規をすべらせて平行に"]],
    ["g4-quadrilaterals",["sidepairs","向かい合う辺を調べる"]],
    ["me5-area-polygons",["tilehalf","三角形を2まい合わせる"]],
    ["me5-volume-box",["buildbox","積み木で体積をみる"]],
    ["g3-circle-elements",["needleturn","半径をふたつつなぐ"]],
    ["g5-regular-polygon",["equalturn","円から正多角形を作る"]],
    ["g5-pi",["rollrim","車輪をひと回り"]],
    ["me5-volume-prop",["morelayers","箱の体積は何倍"]],
    ["g4-net-view",["foldpair","折ると向かい合う面"]],
    ["me5-volume-unit",["cubicstep","1m³の中の1cm³"]],
    ["me6-area-circle",["fanstrip","円を切ってならべる"]],
    ["me6-volume-prism",["tripile","三角柱を重ねてみる"]],
    ["g4-cube-cuboid",["strawbox","箱の辺を取り出す"]],
    ["g4-lines-planes",["edgegap","辺と面のあいだ"]],
    ["g5-prism-cylinder",["twocaps","底面を見つける"]],
    ["g5-prism-net",["wrapwalls","角柱をひらく"]],
    ["r4-base-comparison",["switchref","もとを入れかえる"]],
    ["r5-percent",["goalpct","100％の目じるし"]],
    ["r5-percent-expression",["warimark","小数・％・歩合"]],
    ["r5-ratio-meaning",["findbase","100％にもどす"]],
    ["m-reference-unit",["endmark","テープのはしと1"]],
    ["r6-ratio-meaning",["frontback","比の値"]],
    ["r6-ratio-equivalent",["samepack","等しい比"]],
    ["r6-ratio",["splitpool","ぜんぶを比で分ける"]],
    ["r5-simple-prop",["tblgrow","ふくろも玉も同じ倍"]],
    ["r5-proportional-assumption",["startgift","はじめのシール"]],
    ["r6-proportion",["waterline","比例のグラフ"]],
    ["d6-histogram",["classmark","階級と度数"]],
    ["d6-median",["midpair","中央の記録"]],
    ["d6-mode",["tallest","最頻値"]],
    ["d5-stat-conclude",["pollpair","人数と割合"]],
    ["d3-bar-scale",["tickgap","1目もりの大きさ"]],
    ["d3-bar-create",["barcap","棒の高さ"]],
    ["d6-dotplot",["dotstack","点と人数"]],
    ["d6-distribution",["dotspan","記録の広がり"]],
    ["d1-picture",["fruitrow","えをならべる"]],
    ["d2-table-graph",["namegrid","ひょうとグラフ"]],
    ["d3-bar",["bargap","棒のちがいと合計"]],
    ["d4-line",["dayrise","折れ線の変化"]],
    ["x2-mul-expression-read",["readtray","式からまとまりへ"]],
    ["o2-mul-exchange",["turntray","たてと横を入れかえる"]],
    ["o3-distributive",["cuttray","一つ分を分ける"]],
    ["o2-tens-mul",["tenpacks","十の束でかける"]],
    ["x1-read-expression",["storysign","しきからおはなしへ"]],
    ["x2-word-op-choice",["storyop","お話から式へ"]],
    ["o2-addsub-properties",["backpart","ふえる前にもどす"]],
    ["x3-box-expression",["boxstory","□はどこの数？"]],
    ["x1-picture-to-expression",["tilepair","えからたしざんへ"]],
    ["o1-three-num",["twoarrivals","2かいもらう"]],
    ["o2-add-exchange",["swapadd","足す順番をかえる"]],
    ["o2-add-assoc",["pairfirst","どの二つを先に？"]],
    ["o1-sub-basic",["takeout","とったあとにのこるかず"]],
    ["n1-orderline",["stepmark","めもりをすすむ・もどる"]],
    ["o1-addsub-2digit-simple",["takepacks","20は十のたばふたつ"]],
    ["x3-diagram-expression",["clothpart","テープの□の長さ"]],
    ["g1-position",["endrank","はしからなんばんめ"]],
    ["n1-two-digit",["twoplaces","十と一のすうじ"]],
    ["n1-three-digit-simple",["crosshundred","100のまえとあと"]],
    ["me1-length-compare",["lengthgap","ながさのちがい"]],
    ["o2-mul-expression",["roweq","絵からかけ算へ"]],
    ["o2-mul-properties",["addrow","ひと組ふえると"]],
    ["o3-div-basic",["emptyplate","0や1のわり算"]],
    ["o3-div-rem",["lastbox","あまりとはこの数"]],
    ["m-equalgroups",["retie","くみを作りなおす"]],
    ["m-iteration",["stride","同じはばで進む"]],
    ["r3-relative-number",["fitband","何倍かを見つける"]],
    ["r4-difference-or-ratio",["gaprate","差と倍のちがい"]],
    ["me2-estimate-unit",["metreeye","1mで見当をつける"]],
    ["me3-metric-structure",["sameedge","同じ長さを読みかえる"]],
    ["me3-length-km",["roadkm","道のりのkmとm"]],
    ["me2-capacity",["watertrade","1Lと10dLの交換"]],
    ["g4-quad-properties",["crossmid","対角線の交わり"]],
    ["g5-angle-sum-quad",["wholeturn","四角形の角の和"]],
    ["g5-polygons",["walkrim","辺と頂点を数える"]],
    ["g5-congruence",["pairedoff","重なる辺を見つける"]],
    ["f3-dec-meaning",["pourleft","1と はんぱを 読む"]],
    ["f3-dec-addsub",["tenthex","小数を たす・ひく"]],
    ["f4-dec-mul-int",["stacktenth","小数に 整数を かける"]],
    ["f4-dec-div-int",["sharetenth","小数を 整数で わる"]],
    ["f5-dec-mul-meaning",["baseband","小数の 倍"]],
    ["f5-dec-div-meaning",["piecesize","わる 数と 商の 大きさ"]],
    ["f5-dec-mul",["tinysquare","小数 かける 小数"]],
    ["f5-dec-div",["bothmove","小数 わる 小数"]],
    ["o5-dec-properties",["bothparts","小数を 分けて かける"]],
    ["n3-man",["manroom","万の 右は 4けた"]],
    ["n3-hundred-million",["okutrade","千万を 集めて 億へ"]],
    ["n4-oku-cho",["chopack","億を 集めて 兆へ"]],
    ["o3-soroban",["beamfive","はりに よった 玉"]],
    ["o4-soroban",["beamdecimal","そろばんで 小数を 読む"]],
    ["d4-line-create",["plotday","表から 点を 打つ"]],
    ["d4-line-read",["tickread","目もりと 点の 高さ"]],
    ["d4-multiseries",["twinlines","2本の 線を くらべる"]],
    ["r4-linegraph-relation",["startstep","点に 合う 式"]],
    ["m-corresponding-pairs",["rectpair","表で ひと組を 見る"]],
    ["m-covariation",["sidemove","横は どう 変わる"]],
    ["r4-covary",["outerjoin","つないだ 辺は どこ"]],
    ["r4-change-feature",["stairgain","1だんで 何cm"]],
    ["r4-table-expression",["striprule","ならべた 数と 式"]],
    ["g6-scale-shape",["gridzoom","辺を 同じ倍に"]],
    ["g6-scale-correspondence",["edgezoom","元の 辺の 何倍"]],
    ["g6-scale-survey",["mapwalk","地図から 実際へ"]],
    ["r6-scale",["mapback","実際から 図へ"]],
    ["x6-letter-meaning",["boxletter","文字が 表す もの"]],
    ["x6-letter-expression",["insertcard","文字に 数を 入れる"]],
    ["d6-cases",["pairflags","順番と 組"]],
    ["d6-cases-systematic",["listcheck","重なりと ぬけ"]],
    ["d3-bar-read",["bartop","ぼうの 上を 読む"]],
    ["d5-pie-band",["bandall","帯の 全体と 人数"]],
    ["d5-pie-band-create",["bandjoin","帯に 区切りを 入れる"]],
    ["d5-pie-band-read",["bandpart","帯の はばを 読む"]],
    ["d3-classify-table",["sortmarks","形ごとに 数える"]],
    ["d4-two-criteria",["meetcell","行と 列の 出会う ます"]],
    ["d6-center",["levelmean","平均と もとの 記録"]],
    ["d6-stat-choice",["whichstat","何を 知りたいか"]],
    ["d6-critical",["onlyseen","記録から 言えること"]],
    ["x4-mixed-expression",["firstgroup","先に まとめるのは"]],
    ["o4-four-properties",["cutcolumns","分けても 同じ 数"]],
    ["x4-symbol-expression",["signbags","○と △の ふくろ"]],
    ["x5-quantity-expression",["unitbag","1ふくろ分と ふくろの 数"]],
    ["x4-formula-generalize",["allrows","形が 変わっても"]],
    ["m-conservation",["stonepath","いしを はなしても"]],
    ["me1-quantity-attribute",["whattool","なにを はかるの"]],
    ["x2-parens-box",["innercard","かっこの 中の □"]],
    ["x-all-reflect",["restorecheck","引いた 分を もどす"]],
    ["m-reasonableness",["twobounds","積の はんい"]],
    ["g3-sphere",["sphereview","球の 見え方"]],
    ["m-partwhole",["inout","ぜんぶと のこり"]],
    ["n1-equal-share",["dishturn","おなじ かずずつ"]],
    ["m-unitize",["fullset","くみと ばら"]],
    ["n2-add-estimate",["nearsum","たす 前の 見当"]],
    ["m-represent",["readmove","矢印を 式に する"]],
    ["m-inverse-operation",["rewindtwo","さいごから もどす"]],
    ["n3-times10",["tenshift","整数を 10倍"]],
    ["o3-estimate",["betweenprod","かけ算の 見当"]],
    ["o4-div-properties",["unitquot","束で わり算"]],
    ["n1-number-as-sumdiff",["reachsix","6こに しよう"]],
    ["o1-add-meaning",["picksum","あわせるのは どれ"]],
    ["o1-sub-meaning",["whichleft","ひいた こたえ"]],
    ["o1-addsub-expression",["blanktime","□の ばしょ"]],
    ["x5-expression-read-general",["beadformula","式の 数を 絵で 読む"]],
    ["g5-circumference-diameter",["rimback","円周から 直径へ"]],
    ["r6-prop-apply",["predictpath","比例で 先を 読む"]],
    ["r4-find-related-quantity",["namebase","何を 1倍に する？"]],
    ["m-relative",["countunits","差と 何倍の ちがい"]],
    ["r4-simple-ratio",["bluepart","全部の 何倍"]],
    ["m-model",["fairtray","どの 皿も 同じ 数ずつ"]],
    ["x-all-communicate",["provearea","広さが 同じと いえる わけ"]],
    ["m-equivalence",["matchscale","単位を そろえる わけ"]],
    ["g1-shape-features",["faceprint","たいらな ところ"]],
    ["g2-elements",["edgewalk","へんと ちょう点"]],
    ["n2-classify-number",["twoends","二つの やくそく"]],
    ["x-all-model",["everybox","どの 箱も 同じ？"]],
    ["x4-formula",["pricecard","式に 入れる 数"]],
    ["g4-position-coordinate",["floorpin","点の 位置を 表す"]],
    ["g6-symmetry-properties",["axisgap","軸までの 長さ"]],
    ["g6-symmetry",["foldspin","折る・半回転する"]],
    ["d5-stat-cycle",["votesteps","調べる 順番"]],
    ["d5-stat-problem",["canask","この 記録で 分かる？"]],
    ["d5-stat-plan",["fairtime","調べ方を そろえる"]],
    ["d5-stat-analyze",["chooseview","どこを 比べる？"]],
    ["g1-compose-decompose",["patchwork","すきまを うめる"]],
    ["g2-tri-quad",["loopside","へんを ひとまわり"]],
    ["g2-rect-square-righttri",["papercorner","かみの かどを あてる"]],
    ["g2-box-shape",["turnbox","はこの めんを さがす"]],
    ["n4-round",["nearstep","四捨五入で近い数へ"]],
    ["n4-round-meaning",["roundspan","がい数になるはんい"]],
    ["n4-purposeful-rounding",["enoughyen","足りるように見積もる"]],
    ["n4-estimate",["nearprod","かけ算の見積もり"]],
    ["me3-metric-prefix",["prefix","キロとミリの1000"]],
    ["me4-area-a-ha",["landunit","土地のaとha"]],
    ["me5-volume-capacity",["innerbox","箱に入る水のかさ"]],
    ["me6-approx-area",["roughgrid","広さをはさむ"]],
    ["r6-inverse-prop",["fixedshare","反比例のわけ方"]],
    ["r5-unitize-per1",["perbox","1箱あたりの数"]],
    ["r5-per-unit",["yardrate","広さをそろえる"]],
    ["r5-speed",["pacecar","1秒でくらべる"]],
    ["r5-speed-three",["triptime","何秒でつくのかな"]],
    ["g5-angle-sum-tri",["straightcorners","三角形の角を集める"]],
    ["f6-frac-mul-int",["repeatfrac","分数に整数をかける"]],
    ["f6-frac-div-int",["sharefrac","分数を整数でわる"]],
    ["f6-frac-dec-mix",["blendfrac","小数と分数のかけ算"]],
    ["o6-frac-properties",["splitprod","分けても同じ積"]],
    ['f2-simple-frac',['faircut','同じ大きさに分ける']],
    ['f5-frac-equivalence-order',['halfmark','半分を目じるしに比べる']],
    ['f5-frac-to-dec',['decimalmark','分数を小数で読む']],
    ['f5-frac-meaning-integrate',['threeways','長さ・商・割合を見比べる']]
  ]);
  const story=stories.get(f.items[0].diameterTask?(!partial&&guideKey===f.hypotheses[0]?'g3-circle-elements':'g5-pi'):f.target);
  // Keep the targeted prerequisite first. The conversion story uses other examples.
  if(story&&(ownedGoal||!lesson||((f.code==='G4B4MODEL'||f.code==='G5B3FRACDEC'||f.code==='G5FEQ'||f.code==='G5CUBUNIT'||f.code==='G5B2MUL'||f.code==='G5DIVCALC'||f.code==='G6MEAN')&&lesson[0]!==story[0]))){
    const caption=story[0]==='levelmean'?'別の見方　玉をならして、もとの数と比べる（別タブ）':
      story[0]==='watertrade'?'「1Lと10dLの交換」で 水の ふえ方と へり方を 見る（別タブ）':
      story[0]==='boxstory'?'「□はどこの数？」で、□ の場所を見くらべる（別タブ）':
      story[0]==='lengthgap'?'「ながさの ちがい」で はしを そろえて みる（別タブ）':
      story[0]==='twoarrivals'?'「2かい もらう」で とちゅうと さいごを みる（別タブ）':
      story[0]==='swapadd'?'「足す 順番を かえる」で 二つの まとまりを 見る（別タブ）':
      story[0]==='backpart'?'「ふえる前にもどす」で 入れた たまを 出してみる（別タブ）':
      story[0]==='pollpair'?'「人数と割合」で図書係の希望を比べる（別タブ）':
      story[0]==='dayrise'?'「折れ線の変化」で月曜から火曜の箱の数を比べる（別タブ）':
      story[0]==='bargap'?'「棒のちがいと合計」で本の数を比べる（別タブ）':
      story[0]==='dotspan'?'「記録の広がり」で両はしの点を見比べる（別タブ）':
      (lesson?'別の見方　':'')+story[1]+'説明を見る（別タブ）';
    const storyLink=link(caption,lessonHref(story[0]));
    if(ownedGoal||f.code==='G4B4MODEL'||f.items[0].swapTask||f.items[0].lengthGap)links.unshift(storyLink);
    else links.push(storyLink);
  }
  // Preserve the selected prerequisite (radius or wheel) before the full calculation.
  if(f.items[0].diameterTask){
    const [film,title]=stories.get(f.target);
    links.push(link(title+'の計算を見る（別タブ）',lessonHref(film)));
  }
  if(f.items[0].lineRead?.change||f.items[0].barTask)
    links.push(link('目もりで迷ったら、棒グラフで 1目もりの大きさを見る（別タブ）',lessonHref('tickgap')));
  if(f.code==='F')links.push(link('分数のたし算の動く説明を見る（別タブ）',lessonHref('fraction')));
  if(!reviewed&&related&&related!==f.topic){
    links.push(link('関連する練習：'+pack.topics[related].label+'（別タブ）',local(related)));
  }
  // Open in the click gesture. Logging never copies the other app's results.
  links.forEach(a=>a.onclick=()=>{void dispatch('external');});
  const returnNote=f.items[0].waterChange?
    'せつめいの れい3では、水を 使います。れんしゅうの あとは この 総チェックの タブに 戻ってください。':
    f.items[0].scaleSpan?
    'まずは ものさしで 目もりを なぞれます。説明や練習のあと、この総チェックのタブに戻ってください。':
    story?.[0]==='boxstory'?
    '説明の れい3では、とる前の数が □ です。説明や練習のあと、この総チェックのタブに戻ってください。':
    story?.[0]==='lengthgap'?
    'れんしゅうでは おなじ こまを おいて ながさを はかるよ。ちがいを かぞえる ときは、この 総チェックの タブに もどってください。':
    story?.[0]==='twoarrivals'?
    '2かいめは なんまいから はじめるかな。せつめいや れんしゅうの あと、この 総チェックの タブに もどってください。':
    story?.[0]==='swapadd'?
    '線の ついた まとまりを 見てみよう。せつめいや れんしゅうの あと、この 総チェックの タブに もどってください。':
    story?.[0]==='backpart'?
    'あとから 入れた たまは どれかな。せつめいや れんしゅうの あと、この 総チェックの タブに もどってください。':
    story?.[0]==='pollpair'?
    'それぞれの班で何人が 100％ になるかな。説明や練習のあと、この総チェックのタブに戻ってください。':
    story?.[0]==='dayrise'?
    '箱の数は、月曜から火曜にいくつ変わるかな。説明や練習のあと、この総チェックのタブに戻ってください。':
    story?.[0]==='bargap'?
    '本の数のちがいと合計では、棒のどこを見るかな。説明や練習のあと、この総チェックのタブに戻ってください。':
    story?.[0]==='dotspan'?
    '「記録の広がり」では、読んだ本の冊数を 2 組で比べます。どちらも 5 人です。両はしの点の間の広さに注目しましょう。説明や練習のあと、この総チェックのタブに戻ってください。':
    '練習を開くと別タブが出ます。練習のあと、この総チェックのタブに戻ってください。';
  body.append(el('p',returnNote,'note'),actionRow(...links));
  const controls=actionRow(button('確認のまとめへ戻る',()=>dispatch('summary')));
  if(nextCheck(f,s,bank))controls.prepend(button('元の内容を別の問題で確かめる',()=>dispatch('independent'),true));
  else body.append(el('p','この内容で出せる新問はここまでです。自力で確かめる問題が足りない場合は、練習を続けるか、まとめから別の内容を選べます。','note'));
  controls.append(button('休む',()=>dispatch('pause')));
  body.append(controls);frame(f.code==='G5B4PROPASSUME'?'表と比例の練習':title(f)+'の練習',body);
}
const fullCorrect=row=>row&&!row.gridEvidence&&!row.sameValue&&['correct','supported_correct'].includes(row.result);
function answerFeedback(){
  const row=s.answers.at(-1);
  const headings={correct:'○ 正解です',wrong:'今回は 正答とちがいました',held:'保留にしました',
    supported_correct:'○ 手がかりを使って 正解です',supported_wrong:'手がかりを使った答えは正答とちがいました'};
  const body=el('div');
  const answered=family(row.code)?.items.find(q=>q.id===row.item)||family(row.code)?.retryPair?.find(q=>q.id===row.item);
  const target=answered?.bandTask||answered?.plotTask||answered?.pairTask?family(row.code):bank.families.find(f=>f.target===answered?.target);
  if(target)body.append(el('p','今の問題：'+title(target),'note'));
  if(row.component)body.append(el('p',answered?.quantity?'途中の確認「'+row.context+'」です。見るところを絞ったので、元の問題の正答数とは分けます。':'今は一部分だけの確認です。元の問題の正答数とは分けます。','note'));
  if(row.item==='R3')body.append(el('p','ここでは何倍かを確かめました。百分率の問題とは分けて記録します。','note'));
  if(row.item==='R2')body.append(el('p','ここでは小数を％で表すところを確かめました。','note'));
  if(row.code==='G3B3BARMAKE')body.append(el('p','確かめたのは、棒の高さに必要な目盛りの計算です。','note'));
  if(row.gridEvidence)body.append(el('p',(row.component?'同じ幅にできます。もっと少なく分けられます。':gridLabel[row.gridEvidence])+(row.reason==='support'?' 支援ありで記録しました。':''),'note'));
  else if(row.sameValue)body.append(el('p',row.reason==='support'?'手がかりを使った答えです。まだ約分できます。':'まだ約分できます。最後までできたときに正答になります。','note'));
  else if(row.result!=='wrong')body.append(el('p',latestLabels[row.result],'note'));
  const progress=surveyProgress(bank,s);
  const next=s.step==='summary'?'ここまでの確認を見られます。':
    family(row.code)?.retryPair&&current(bank,s)?.role==='transfer'?'次は別の場面で、もう 1 問確かめます。':nextReasonText(progress.nextReason,current(bank,s));
  body.append(liveProgress(progress,current(bank,s)?.target,next,true));
  const nextButton=button(s.step==='summary'?'結果を見る':'つぎへ',()=>dispatch('continue-feedback'),true);
  nextButton.classList.add('feedback-next');
  body.append(actionRow(nextButton));
  frame(row.gridEvidence?'途中まで 合っています':row.sameValue?'大きさは 同じです':headings[row.result],body,fullCorrect(row));
}
window.eduTeacherContext = () => {
 if (!s || !bank) return {};
 const row=s.feedbackRevision===s.revision?s.answers.at(-1):null;
 const q=!row&&s.step==='question'?current(bank,s):null;
 const unit=row?.code||s.focus;
 return {unit, concept:family(unit)?.target||unit, problem:row?.item||q?.id, step:q?.role||s.step,
   state:row ? (/correct$/.test(row.result)?'correct':/wrong$/.test(row.result)?'incorrect':'hint') :
     s.step==='summary'?'results':s.step==='paused'?'paused':s.step==='practice'?'practice':q?'question':'entry',
   detail:row?.reason||q?.edition};
};
function render(){
  if(Number.isInteger(s.feedbackRevision)&&s.feedbackRevision===s.revision&&s.answers.length)answerFeedback();
  else if(s.step==='question')question();
  else if(s.step==='summary')summary();
  else if(s.step==='practice')practice();
  else if(s.step==='paused')frame('途中から続ける',actionRow(
    button('つづきから',()=>dispatch('resume'),true)));
  else scope();
}
Promise.all([
  fetch('./bank.json').then(r=>r.json()),
  fetch(new URL('../browser-pack.json',import.meta.url)).then(r=>r.json()),
  Promise.all(grade3BatchFiles.map(file=>fetch('./'+file).then(r=>r.json()))),
  Promise.all(upperBatchFiles.map(file=>fetch('./'+file).then(r=>r.json()))),
])
  .then(([b,p,g3,upper])=>{bank=withPublishedBank(b,g3,upper);pack=p;s=read();render();})
  .catch(()=>frame('総チェックを読み込めませんでした',el('p','ページを開き直してください。')));
