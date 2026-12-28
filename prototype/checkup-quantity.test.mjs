import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../docs/checkup/engine.mjs';
import * as M from '../docs/checkup/batches.mjs';
import {reviewLink} from '../docs/checkup/refutation-items.mjs';
const read=f=>JSON.parse(fs.readFileSync(new URL('../docs/checkup/'+f,import.meta.url)));
const bank=M.withPublishedBank(read('bank.json'),M.grade3BatchFiles.map(read),M.upperBatchFiles.map(read));
const families=bank.families.filter(f=>f.quantityReview&&[4,5].includes(f.items[0].edition));
const means=bank.families.filter(f=>f.items[0].mean);
const ratios=bank.families.filter(f=>f.items[0].ratioTask);
const expected={
  G6CIRCLE:['50.24','28.26','153.86','113.04','254.34','78.5','379.94'],
  G6PROP:['63','36','12','99','169','238','120'],
  G6SURVEY:['20','240','27','35','54','875','44'],
  G6RSCALE:['8','6','6','12','16','17','15'],
  G6FMULMEAN:['27','16','25','55','18','56','72'],
  G6DIVMEAN:['28','18','27','30','42','25','81'],
};
const units={G6CIRCLE:'cm²',G6PROP:'m',G6SURVEY:'m',G6RSCALE:'cm'};
const t=Date.UTC(2026,11,28);
function run(f){
  let s=E.create();
  function act(action,args={}){s=E.transition(bank,s,action,{revision:s.revision,...args},t);}
  act('start',{code:f.code});
  return {act,get s(){return s;},get q(){return E.current(bank,s);},get tip(){return E.contrastTip(f,s);},
    get o(){return E.observation(bank,s,f.code,t);},answer(value,reason){act('answer',{value,reason});}};
}
test('42 rendered quantities agree with the exact keys, diagram labels, table ratios and requested units',()=>{
  assert.deepEqual(families.map(f=>f.code).sort(),Object.keys(expected).sort());
  for(const f of families)for(const [i,q] of f.items.entries()){
    assert.equal(q.edition,f.retryPair?5:4);assert.equal(q.legacy.id,q.id);assert.equal(q.format,'fraction');
    const [n,d]=E.oracle(q);
    assert.equal(n*100n%d,0n);
    assert.ok(E.equalValue(q.answer,expected[f.code][i]),q.id);
    assert.ok(E.equalValue(n+'/'+d,q.answer));
    const suffix=f.retryPair?(i===3?'mL':i===(f.code==='G6DIVMEAN'?5:4)?'m':'cm'):
      f.code==='G6SURVEY'&&[1,5].includes(i)?'cm':units[f.code];
    assert.equal(M.responseUnit({...q,format:'decimal'}),suffix);
    assert.ok(q.display.includes('何 '+suffix+' '));
    if(f.retryPair){
      assert.equal(!!q.band,q.role==='probe');
      if(q.band){
        const {n:a,d:b,known,inverse}=q.band;
        assert.equal(n*BigInt(inverse?a:b),d*BigInt(known*(inverse?b:a)));
      }
    }else if(q.circle){
      const r=Number(q.circle.n)/(q.circle.kind==='直径'?2:1);
      assert.equal(n*100n,BigInt(r*r*314)*d);
      if(q.role==='probe')assert.notEqual(r,2);
    }else if(q.table){
      const {x,y}=q.table;
      assert.equal(y[1],'？');assert.notEqual(x[0],x[1]);assert.notEqual(x[0],y[0]);
      assert.equal(n*BigInt(x[0]),d*BigInt(x[1]*y[0]));
    }else{
      const [one,scale,len]=q.display.match(/\d+/g).map(Number);
      assert.equal(one,1);
      assert.equal(n*(suffix==='cm'?1n:100n),BigInt(scale*len)*d);
      assert.ok(!E.equalValue(String(len),q.answer));
    }
  }
});
test('two routes per family, no diagnosis after a counterexample or noise, independent follow-up remains separate',()=>{
  for(const f of families)for(const [i,key] of ['H1','H2'].entries()){
    const a=f.items[0],probe=E.chooseProbe(f,a.predictions[key]);
    assert.notEqual(probe,E.chooseProbe(f,a.predictions[i?'H1':'H2']));
    assert.ok(probe.component&&probe.purpose);
    assert.ok(!E.equalValue(probe.answer,probe.predictions[key]));
    for(const mode of ['match','counter','support','unsure','guess','reading','input']){
      const r=run(f);
      r.answer(a.predictions[key]);assert.equal(r.q,probe);assert.equal(r.tip,null);
      r.answer(mode==='counter'?probe.answer:probe.predictions[key],['match','counter'].includes(mode)?null:mode);
      if(['match','counter'].includes(mode)){
        assert.equal(r.q,f.items[3]);r.answer(r.q.predictions[key]);
        assert.equal(r.o.focusAttempts,2);assert.equal(r.o.focusCorrect,0);
      }else assert.equal(r.o.focusAttempts,1);
      assert.equal(r.tip,mode==='match'?f.hypotheses[i]:null);
      assert.equal(reviewLink(f,r.tip,null).guide,mode==='match'?f.quantityReview.guides[i]:f.practice);
      assert.equal(r.s.step,'summary');
      r.act('independent',{code:f.code});r.answer(r.q.answer);
      assert.equal(r.tip,null);assert.notEqual(r.o.status,'independent');
      r.answer(r.q.answer);assert.equal(r.o.status,'independent');assert.equal(r.o.canDelay,false);
    }
  }
});
test('invalid entries do not advance the diagnosis and a single correct quantity remains one observation',()=>{
  for(const f of families){
    const r=run(f);
    for(const value of ['','42cm','12/0','4..1']){
      assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,0);
    }
    r.answer(expected[f.code][0]);assert.equal(r.o.focusCorrect,1);assert.equal(r.o.status,'more');
  }
});
test('pre-update drafts keep the old arithmetic and cannot generate new tips or spurious choice warnings',()=>{
  for(const f of [...families,...ratios,triangle,elapsed,...means,squares,division,product,exchange,decimals,quotients,fractionDivision,fractionProduct,mixedNumbers,reduction,commonGrid,fractionDecimal,angles,volume,cubic,diameter,prism])for(const key of ['H1','H2']){
    const r=run(f);r.answer(r.q.predictions[key]);
    delete r.s.activeEdition;
    const old=r.q;assert.equal(old,f.items.find(q=>q.id===old.id).legacy);
    r.answer(old.answer);assert.equal(r.s.answers.at(-1).result,'correct');
    r.answer(r.q.predictions[key]);assert.equal(r.tip,null);assert.equal(r.o.legacyChoices,false);
    const fromOld=run(f);delete fromOld.s.activeEdition;
    fromOld.answer('0');assert.equal(fromOld.q,f.items[3]);
  }
});
test('18 ratio prompts, keys and response units match independent readings, including both retries',()=>{
  const answers={
    G6RUNIT:['2.6','1.6','4000','0.4','1.75','0.8','0.625','0.7','2.4'],
    G6RSHARE:['20','18','48','40','32','63','45','24','35'],
  };
  assert.deepEqual(ratios.map(f=>f.code).sort(),Object.keys(answers).sort());
  for(const f of ratios)for(const [i,q] of [...f.items,...f.retryPair].entries()){
    const [n,d]=E.oracle(q);
    assert.equal(q.edition,6);assert.ok(E.equalValue(n+'/'+d,answers[f.code][i]));
    assert.ok(E.equalValue(q.answer,n+'/'+d));
    assert.equal(!!q.ratioFigure,q.role==='probe');
    const unit=f.code==='G6RUNIT'?(i===2?'g':'倍'):[3,5,7].includes(i)?'cm':'個';
    assert.equal(M.responseUnit({...q,format:'decimal'}),unit);
    assert.ok(q.prompt.replaceAll(' ','').includes('何'+unit+'ですか'));
    if(q.role==='probe')assert.ok(q.component&&q.purpose);
    for(const v of Object.values(q.predictions))assert.ok(!E.equalValue(v,q.answer));
    if(q.predictions.H1&&q.predictions.H2)assert.ok(!E.equalValue(q.predictions.H1,q.predictions.H2));
    if(i<7)assert.equal(q.legacy.id,q.id);
  }
});
test('ratio probes separate reversal, conversion, whole and side, and suppress advice after contradictory evidence',()=>{
  for(const [code,anchor,pos,probe,repeat,stage] of [
    ['G6RUNIT','5/13',1,'0.625','2.5','ratio/3'],['G6RUNIT','2600',2,'4','400','weight/6'],
    ['G6RSHARE','28',1,'30','72','ratio/7'],['G6RSHARE','50',2,'36','50','ratio/2']]){
    const f=ratios.find(f=>f.code===code);
    for(const mode of ['match','counter','support','reading','input','guess','skip','unsure','unrelated']){
      const r=run(f);r.answer(anchor);assert.equal(r.q,f.items[pos]);assert.equal(r.tip,null);
      r.answer(mode==='counter'?r.q.answer:mode==='unrelated'?'999':probe,
        ['counter','match','unrelated'].includes(mode)?null:mode);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(repeat);}
      assert.equal(r.s.step,'summary');assert.equal(r.o.focusCorrect,0);
      assert.equal(r.tip,mode==='match'?f.hypotheses[pos-1]:null);
      if(mode==='match')assert.equal(f.quantityReview.stages[pos-1],stage);
      assert.equal(r.o.pendingDate,null);
    }
  }
});
test('ratio checks keep partial, supported and later unaided observations distinct',()=>{
  for(const f of ratios)for(const second of [false,true])for(const mode of ['wrong','support','hint','unsure','input']){
    const r=run(f),code=f.code;
    r.answer(r.q.answer);r.act('independent',{code});
    if(second)r.answer(r.q.answer);
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer('0');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,t+2*E.DAY);
    assert.throws(()=>r.act('delayed',{code}),/not_due/);
    const later=E.transition(bank,r.s,'delayed',{code,revision:r.s.revision},r.o.pendingDate);
    assert.equal(E.current(bank,later),f.items[6]);
    const end=E.transition(bank,later,'answer',{revision:later.revision,value:f.items[6].answer},r.o.pendingDate);
    assert.equal(E.observation(bank,end,code,r.o.pendingDate).status,'delayed');
  }
});
test('averages use the recorded population, not a constant divisor, median or midrange',()=>{
  const checks={
    G5MEAN:[[8,4,3,15,6,4.5,11,7,7.5],'個 回 回 cm 枚 cm 個 個 cm'],
    G6MEAN:[[8,9,9,10,12,8.5,10,11,7.5],'cm cm cm 個 cm mL 枚 cm g'],
  };
  assert.deepEqual(means.map(f=>f.code).sort(),Object.keys(checks));
  for(const f of means){
    const [answers,units]=checks[f.code],tasks=[...f.items,...f.retryPair];
    assert.equal(new Set(tasks.map(q=>q.id)).size,9);
    for(const [i,q] of tasks.entries()){
      const {values,changed,countRecords}=q.mean;
      const data=values.filter(Number.isFinite).sort((a,b)=>a-b),n=data.length;
      const sum=data.reduce((a,b)=>a+b,0),avg=sum/n;
      const answer=answers[i],[a,b]=E.oracle(q);
      assert.equal(q.edition,9);assert.equal(M.responseUnit(q),units.split(' ')[i]);
      assert.equal(q.component===true,i===1||i===2);
      assert.equal(Number(a)/Number(b),answer);assert.ok(E.equalValue(q.answer,String(answer)));
      assert.equal(countRecords&&q.component?n:avg,answer);
      for(const v of Object.values(q.predictions))assert.ok(!E.equalValue(q.answer,v));
      if(countRecords){
        if(q.component){
          assert.ok(![3,4].includes(avg));
          assert.equal(data.includes(0),i===1);assert.equal(values.includes(null),i===2);
        }else{
          assert.ok(data.includes(0)&&values.includes(null));
          if([3,5,6,8].includes(i))assert.notEqual(avg,sum/3);
        }
      }else{
        const median=(data[Math.floor((n-1)/2)]+data[Math.floor(n/2)])/2;
        const extremes=(data[0]+data.at(-1))/2;
        assert.equal(new Set([median,avg,extremes]).size,3);
        if(q.component)assert.deepEqual(values.flatMap((v,j)=>v===tasks[0].mean.values[j]?[]:[j]),[changed]);
      }
      if(q.role==='transfer')assert.equal(reviewLink(f,null,{steps:[['average/5','','s5-average']]},q).step[0],'average/5');
    }
  }
});
test('only a repeated response pattern across the three records offers a possible interpretation',()=>{
  for(const [code,a,i,b,c] of [['G5MEAN','12',1,'3','20'],['G5MEAN','6',2,'4','12'],
      ['G6MEAN','7',1,'7','8'],['G6MEAN','9.5',2,'9.5','10.5']]){
    const f=means.find(v=>v.code===code);
    for(const mode of ['match','counter','other','reading','input','unsure','skip','guess','support','final-correct']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      r.answer(mode==='counter'?r.q.answer:mode==='other'?'99':b,['match','counter','other','final-correct'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(mode==='final-correct'?r.q.answer:c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.s.step,'summary');assert.equal(r.o.pendingDate,null);
    }
  }
});
test('practice, holds and help do not substitute for a fresh pair and a later independent average',()=>{
  for(const f of means)for(const second of [false,true])for(const reason of ['support','guess','reading','input','unsure','hint','wrong']){
    const code=f.code,r=run(f);
    assert.throws(()=>r.answer('8個'),/invalid_input/);assert.equal(r.s.answers.length,0);
    r.answer('８');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer(r.q.answer);
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    r.act('external');r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:f.items[6].answer,reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const elapsed=bank.families.find(f=>f.code==='G3B2ELAP');
test('elapsed times agree with counting by minutes, all marks and both roles of the time unit',()=>{
  const tasks=[...elapsed.items,...elapsed.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  for(const [i,q] of tasks.entries()){
    const [h,m,k,n=0]=q.prompt.match(/\d+/g).map(Number);
    assert.ok(h>=7&&h<=k&&k<12&&m<60&&n<60);
    let hours=h,mins=m,count=0;
    while(hours<k||mins<n){if(++mins===60){hours++;mins=0;}count++;}
    assert.equal(count,[25,30,20,29,44,78,32,31,71][i]);
    assert.deepEqual(E.oracle(q),[BigInt(count),1n]);
    assert.equal(q.elapsed.start,h*60+m);assert.equal(q.elapsed.end,k*60+n);
    assert.equal(M.responseUnit(q),'分');
    assert.equal(count>60,q.role==='transfer');
    if(q.component){assert.equal(m%5+n%5,0);assert.ok(k===h||!n);}
    for(const v of Object.values(q.predictions))assert.ok(!E.equalValue(q.answer,v));
  }
});
test('elapsed routes distinguish 100-minute borrowing from copying the endpoint, and suppress unsupported inferences',()=>{
  for(const [a,probe,b,c,key] of [['65',2,'60','69',0],['13',1,'45','21',1]]){
    for(const mode of ['consistent','counter','other','reading','input','unsure','skip','guess','support']){
      const r=run(elapsed);r.answer(a);assert.equal(r.tip,null);assert.equal(r.q,elapsed.items[probe]);
      r.answer(mode==='counter'?r.q.answer:mode==='other'?'55':b,['consistent','counter','other'].includes(mode)?null:mode);
      assert.equal(r.o.focusCorrect,0);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,elapsed.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='consistent'?elapsed.hypotheses[key]:null);
      assert.equal(r.s.step,'summary');assert.equal(r.o.pendingDate,null);
    }
    const r=run(elapsed),survey=E.transition(bank,E.create(),'start',{grade:3,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['TIMEU'],routing:{...survey.routing,frontier:3,
      why:{kind:'breadth',to:elapsed.code,item:r.q.id},tallies:{3:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,elapsed.code);
    assert.equal(r.s.routing.detours,key===0?1:0);
    if(!key)assert.equal(r.q.target,'me2-time-units');
  }
});
test('ambiguous time formats are not scored and practice cannot supply either independent response',()=>{
  const code=elapsed.code;
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(elapsed);
    for(const value of ['','9:13','0.25','25分','1/2'])assert.throws(()=>r.answer(value),/invalid_input/);
    assert.equal(r.s.answers.length,0);
    r.answer('２５');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('44');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    if(r.s.step==='summary')r.act('practice',{code});
    r.act('external');r.act('independent',{code});
    for(const q of elapsed.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),elapsed.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'32',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const exchange=bank.families.find(f=>f.code==='G3B3BIGCALC');
test('each hundred becomes ten tens, each ten ten units, with a separate addition transfer',()=>{
  const tasks=[...exchange.items,...exchange.retryPair];
  const pairs=[...tasks.map(q=>q.exchange),exchange.quantityReview.example];
  assert.equal(new Set(pairs.map(({a,b})=>a+'/'+b)).size,10);
  for(const [i,q] of tasks.entries()){
    const {a,b,phase}=q.exchange;
    const expected=[4325,4,9,3345,6174,4224,8136,9127,6412][i];
    assert.equal(q.answer,String(expected));assert.equal(q.edition,13);
    const [n,d]=E.oracle(q);assert.equal(n,BigInt(expected)*d);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),q.role==='transfer'?'まい':q.component?'こ':null);
    if(i<7)assert.equal(q.legacy.id,q.id);
    if(phase==='hundreds')assert.equal(100*expected+100+a%10,a);
    if(phase==='tens')assert.equal(100*(Math.floor(a/100)-1)+10*expected+10+a%10,a);
    if(phase==='story'){assert.equal(expected,a+b);assert.ok(a%10+b%10>=10);}
    if(phase!=='whole')continue;
    assert.ok(a%100<10&&a%10<b%10&&Math.floor(a/100)%10>Math.floor(b/100));
    const high=Math.floor(a/100)-1,low=10+a%10;
    assert.equal(high*100+90+low-b,expected);
    if(i<4){
      assert.equal(q.predictions.H1,String((high+1)*100+90+low-b));
      assert.equal(q.predictions.H2,String(high*100+100+low-b));
    }
  }
});
test('keeping the source hundred and keeping the source ten need distinct corroboration',()=>{
  for(const [a,i,b,c] of [['4425',1,'5','3445'],['4335',2,'10','3355']]){
    for(const mode of ['match','counter','other','support','guess','input','reading','unsure','skip','final-correct','hint']){
      const r=run(exchange);r.answer(a);assert.equal(r.q,exchange.items[i]);assert.equal(r.tip,null);
      for(const value of ['1,08','4603−278','10こ','0.0','1/1'])assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');
      else r.answer(mode==='counter'?r.q.answer:mode==='other'?'2':b,['match','counter','other','final-correct'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,exchange.items[3]);r.answer(mode==='final-correct'?'3345':c);}
      assert.equal(r.tip,mode==='match'?exchange.hypotheses[i-1]:null);assert.equal(r.o.pendingDate,null);
      assert.equal(r.s.step,mode==='hint'?'practice':'summary');
    }
    const r=run(exchange),survey=E.transition(bank,E.create(),'start',{grade:3,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['CAL3'],routing:{...survey.routing,frontier:3,
      why:{kind:'breadth',to:exchange.code,item:r.q.id},tallies:{3:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,exchange.code);assert.equal(r.s.routing.detours,0);
  }
  const r=run(exchange);r.answer('1');r.answer('5');r.answer('3445');assert.equal(r.tip,null);
});
test('column exchange practice, external links, and hints never count as independent checks',()=>{
  const code=exchange.code;
  const exhausted=run(exchange);
  exhausted.answer('4325');
  for(const pair of [exchange.items.slice(4,6),exchange.retryPair]){
    exhausted.act('independent',{code});assert.equal(exhausted.q,pair[0]);
    exhausted.answer(pair[0].answer);assert.equal(exhausted.q,pair[1]);exhausted.act('hint');
  }
  assert.equal(E.nextCheck(exchange,exhausted.s,bank),undefined);
  assert.equal(exhausted.o.pendingDate,null);
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(exchange);
    r.answer('４３２５');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('６，１７４');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of exchange.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),exchange.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'8136',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const quotients=bank.families.find(f=>f.code==='G5DIVCALC');
const prism=bank.families.find(f=>f.code==='G6PRISM');
test('triangular prisms have consistent dimensions, distinct distractors and units for each request',()=>{
  const f=prism,qs=[...f.items,...f.retryPair],keys=[288,48,9,450,336,495,308,600,324];
  assert.equal(qs.length,9);assert.equal(new Set(qs.map(q=>q.id)).size,9);
  for(const [i,q] of qs.entries()){
    const {view,edge,depth,h,area}=q.prismTask;
    assert.equal(q.edition,27);assert.equal(q.answer,String(keys[i]));
    assert.equal(edge*depth,area*2);assert.notEqual(edge,h);
    const [a,b]=E.oracle(q);assert.equal(a,BigInt(keys[i])*b);
    assert.equal(M.responseUnit(q),view==='height'?'cm':'cm³');
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(keys[i],view==='height'?h:area*h);
    if(!q.component)assert.ok(area>40);
    const values=[q.answer,...Object.values(q.predictions)];
    assert.equal(new Set(values).size,values.length);
    if(q.predictions.H1)assert.equal(Number(q.predictions.H1),area+h);
    if(q.predictions.H2)assert.equal(Number(q.predictions.H2),view==='height'?edge:area*edge);
  }
  // Neither a fixed screen direction nor always choosing the shorter length passes either pair.
  for(const [i,j] of [[0,3],[4,5],[7,8]]){
    const a=qs[i].prismTask,b=qs[j].prismTask;
    assert.notEqual(a.view,b.view);assert.notEqual(a.h<a.edge,b.h<b.edge);
  }
  const registry={steps:[['prism-volume/1','',f.topic],['prism-volume/7','',f.topic]]};
  for(const [i,stage] of [[0,1],[1,7]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'prism-volume/'+stage);
  assert.equal(reviewLink(f,null,registry).step[0],'prism-volume/7');
  assert.equal(reviewLink(f,null,registry,qs[5]).step[0],'prism-volume/7');
});
test('prism volume needs three aligned answers with no assistance, contradictory answers disarm the suggestion',()=>{
  const f=prism;
  for(const seq of [['54','48','55'],['384','9','405'],['384','6','450'],['54','19','405'],['384','8','405']]){
    const r=run(f);for(const v of seq)r.answer(v);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['５４',1,'19','55'],['３８４',2,'6','405']]){
    for(const mode of ['match','hint','input','reading','skip','unsure','support','guess']){
      const r=run(f);
      for(const v of ['288cm³','288/1','28.8'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,0);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:6,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G6CIRCLE'],routing:{...survey.routing,frontier:6,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{6:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('both prism orientations need independent replies before returning two days later',()=>{
  const f=prism,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('288');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('336');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'605':'294');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'308',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});

const diameter=bank.families.find(f=>f.code==='G5B3DIAM');
test('circle diameter keys invert 3.14 exactly and separate both partial tasks from circumference evidence',()=>{
  const f=diameter,qs=[...f.items,...f.retryPair],keys=[50,26,18,75,40,17.5,30,35,22.5];
  assert.equal(qs.length,9);assert.equal(new Set(qs.map(q=>q.id)).size,9);
  for(const [i,q] of qs.entries()){
    const {view,length}=q.diameterTask;
    assert.equal(q.edition,26);assert.equal(q.answer,String(keys[i]));
    const [a,b]=E.oracle(q);assert.equal(a*2n,BigInt(keys[i]*2)*b);
    assert.equal(M.responseUnit(q),'cm');assert.equal(!!q.component,i===1||i===2);
    if(!q.component){
      assert.equal(Math.round(length*100),314*keys[i]);
      assert.ok(keys[i]>12&&![20,24,37,41,42,46].includes(keys[i]));
    }else assert.equal(keys[i],view==='tapes'?length/4:length*2);
    for(const v of Object.values(q.predictions))assert.notEqual(v,q.answer);
  }
  const registry={steps:[['circle-perimeter/3','',f.topic],['circle-perimeter/4','','tb-g5-pi'],['circle-perimeter/6','',f.topic]]};
  for(const [i,stage] of [[0,3],[1,4]])assert.equal(reviewLink(f,f.hypotheses[i],registry).step[0],'circle-perimeter/'+stage);
  assert.equal(reviewLink(f,null,registry).step[0],'circle-perimeter/6');
  assert.equal(reviewLink(f,null,registry,qs[5]).step[0],'circle-perimeter/4');
});
test('diameter needs three aligned answers with no assistance, contradictory answers disarm the suggestion',()=>{
  const f=diameter;
  for(const seq of [['25','26','37.5'],['492.98','18','739.47'],['492.98','288','75'],['25','13','739.47'],['492.98','4','739.47']]){
    const r=run(f);for(const v of seq)r.answer(v);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['２５',1,'13','37.5'],['４９２．９８',2,'288','739.47']]){
    for(const mode of ['match','hint','input','reading','skip','unsure','support','guess']){
      const r=run(f);
      for(const v of ['50cm','50/1','50..0'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,0);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G5B2CIRCLE'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('a new circle and a rolling wheel need independent replies before returning two days later',()=>{
  const f=diameter,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('50');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('40');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'8.75':'20');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'30',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});

const cubic=bank.families.find(f=>f.code==='G5CUBUNIT');
test('cubic conversion uses both directions and separates row and layer counts from unit labels',()=>{
  const tasks=[...cubic.items,...cubic.retryPair],keys=[12000000,64,125,15,14000000,17,16000000,11000000,13];
  assert.equal(tasks.length,9);assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  for(const [i,q] of tasks.entries()){
    const {n,view}=q.cubicUnits;
    assert.equal(q.edition,25);assert.equal(q.answer,String(keys[i]));
    const [num,den]=E.oracle(q);assert.equal(num,BigInt(keys[i])*den);
    assert.equal(M.responseUnit(q),['cm³','こ','こ','m³','cm³','m³','cm³','cm³','m³'][i]);
    if(q.component)assert.equal(n*(i===1?25:20),100);
    else {assert.ok(n>9&&n<20);assert.equal(keys[i],view==='inverse'?n:n*100**3);}
    for(const v of Object.values(q.predictions))assert.notEqual(v,q.answer);
  }
  const registry={steps:[['box-volume/6','',cubic.topic],['box-volume/3','','s5-volume']]};
  for(const [i,stage] of [[0,6],[1,3]])assert.equal(reviewLink(cubic,cubic.hypotheses[i],registry).step[0],'box-volume/'+stage);
  assert.equal(reviewLink(cubic,null,registry,cubic.items[5]).step[0],'box-volume/6');
});
test('a length or area factor needs a distinct block count and the same factor in reverse',()=>{
  for(const seq of [['1200','64','150000'],['120000','125','1500'],['120000','25','15'],['1200','4','1500'],['120000','5','1500']]){
    const r=run(cubic);for(const v of seq)r.answer(v);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['１，２００',1,'4','150,000'],['120000',2,'２５','1,500']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(cubic);
      for(const v of ['12,0000','12,000,000 cm³','1200.0','12/1'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,0);
      r.answer(a);assert.equal(r.q,cubic.items[i]);assert.equal(r.tip,null);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,cubic.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?cubic.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
  }
});
test('a fresh pair including the inverse conversion is needed after support, pause or error',()=>{
  const f=cubic,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('１２，０００，０００');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('14,000,000');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'1700':'1400');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'16000000',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});

const volume=bank.families.find(f=>f.code==='G5BOX');
test('each solid is full, two different partial counts stay wrong and all nine answers match a cube count',()=>{
  const tasks=[...volume.items,...volume.retryPair];
  const counts=[66,42,24,80,120,84,72,88,54];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  for(const [i,q] of tasks.entries()){
    const {view,w,d,h}=q.volumeBox;
    assert.equal(q.edition,24);
    assert.equal(M.responseUnit(q),i===1||i===2?'こ':'cm³');
    assert.equal(q.answer,String(counts[i]));assert.equal(w*d*h,counts[i]);
    assert.deepEqual(E.oracle(q),[BigInt(counts[i]),1n]);
    if(view==='solid'){
      assert.ok(w>9&&d>1&&h>1&&d!==h);
      assert.equal(new Set([w*d,w*h,d*h,w+d+h,w*d*h]).size,5);
    }
    for(const [key,v] of Object.entries(q.predictions)){
      assert.notEqual(v,q.answer);
      assert.equal(+v,key==='H1'?w*d:w*h);
    }
    for(const sample of volume.quantityReview.examples)assert.notDeepEqual(q.volumeBox,sample);
  }
  assert.deepEqual(tasks[1].predictions,{H1:'14'});
  assert.deepEqual(tasks[2].predictions,{H2:'6'});
  const registry={steps:[2,3,4].map(n=>['box-volume/'+n,'',volume.topic])};
  for(const [i,stage] of [[0,3],[1,2]])assert.equal(reviewLink(volume,volume.hypotheses[i],registry).step[0],'box-volume/'+stage);
  assert.equal(reviewLink(volume,null,registry).step[0],'box-volume/4');
});
test('a single layer differs from the front slice, contradictory or assisted replies keep both explanations open',()=>{
  const f=volume;
  for(const values of [['33','42','20'],['22','24','40'],['22','6','80'],['33','14','40'],['22','4','40'],['16','14','20']]){
    const r=run(f);for(const v of values)r.answer(v);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['３３',1,'14','20'],['22',2,'６','40']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['14こ','6cm³','6.0','14/1'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G5CUBUNIT'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('a new solid and a grouped layer diagram are required before the delayed check',()=>{
  const f=volume,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('66');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('120');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'21':'40');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'72',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('66');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const angles=bank.families.find(f=>f.code==='G4B3ANGLE');
test('degree keys complete the marked whole with exactly one unknown, including the alternate pair',()=>{
  const tasks=[...angles.items,...angles.retryPair];
  const expected=[110,180,36,117,65,48,97,88,32];
  const seen=new Set();
  for(const [i,q] of tasks.entries()){
    const {total,start,parts}=q.splitAngle;
    assert.equal(q.edition,23);assert.equal(q.answer,String(expected[i]));assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),'°');assert.equal(q.format,'integer');
    assert.equal(parts.filter(x=>x===null).length,1);
    assert.equal(total,[2,5,8].includes(i)?90:180);
    assert.equal(start,i===1?-90:i===5?90:0);
    const key=total+'-'+parts.filter(x=>x!==null).sort().join('/');
    assert.ok(!seen.has(key));seen.add(key);
    if(total===180)assert.notEqual(parts.length,2);
    const [n,d]=E.oracle(q);assert.equal(n,BigInt(expected[i])*d);
    const filled=parts.map(x=>x??expected[i]);
    assert.ok(filled.every(v=>v>=25));assert.equal(filled.reduce((a,b)=>a+b),total);
    for(const [h,v] of Object.entries(q.predictions)){
      assert.notEqual(v,q.answer);assert.equal(+v,h==='H1'?90-(total-expected[i]):total-expected[i]);
    }
    for(const example of angles.quantityReview.examples)assert.notDeepEqual(example.parts,parts);
  }
  assert.equal(seen.size,9);
});
test('a straight turn differs from a subtotal, contradictory or assisted replies keep both explanations open',()=>{
  const f=angles;
  for(const values of [['20','180','27'],['70','36','63'],['70','54','117'],['20','90','63'],['70','28','63'],['32','90','27']]){
    const r=run(f);for(const v of values)r.answer(v);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['２０',1,'90','27'],['70',2,'５４','63']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['90°','54度','90.0','90/1'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:4,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G3B2ANG'],routing:{...survey.routing,frontier:4,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{4:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('a fresh split straight angle and a split right angle are required before the delayed check',()=>{
  const f=angles,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('110');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('65');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'42':'115');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'97',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('110');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const benchmark=bank.families.find(f=>f.code==='G5FEQ');
test('each benchmark compares equal wholes or generates a numerator with an unchanged value',()=>{
  const f=benchmark,tasks=[...f.items,...f.retryPair];
  const answers=['2','6','1','3','12','3','2','4','1'];
  const pairs=new Set(['2/3 3/4','3/5 5/8','2/6 3/9','3/4 5/8']);
  assert.equal(tasks.length,9);
  for(const [i,q] of tasks.entries()){
    const {a,b,c,d,phase}=q.benchmark;
    assert.equal(q.edition,22);assert.equal(q.answer,answers[i]);assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),null);
    assert.equal(phase,['cards','missing','strips','cards','missing','line','cards','missing','line'][i]);
    const [n,k]=E.oracle(q);assert.equal(n,k*BigInt(q.answer));
    if(c===null){
      assert.equal(a*d,Number(q.answer)*b);assert.equal(q.choices,undefined);
    }else{
      assert.deepEqual(q.choices.map(x=>q.labels[x-1]),['A の方が大きい','同じ大きさ','B の方が大きい']);
      assert.equal(q.answer,a/b>c/d?'3':a/b<c/d?'2':'1');
    }
    const key=[a+'/'+b,(c??q.answer)+'/'+d].sort().join(' ');
    assert.ok(!pairs.has(key));pairs.add(key);
    if(i<4)for(const [h,v] of Object.entries(q.predictions)){
      assert.notEqual(q.answer,v);
      if(h==='H1'){
        if(c===null)assert.equal(+v-a,d-b);
        else {assert.equal(c-a,d-b);assert.equal(v,'1');}
      }else assert.equal(v,b<d?'3':'2');
    }
  }
});
test('a constant button, isolated miss or conflicting followup cannot establish a comparison pattern',()=>{
  const f=benchmark;
  for(const values of [['1','6','1'],['3','1','2'],['1','11','3'],['3','2','1'],['3','3','3'],['1','1','1']]){
    const r=run(f);for(const v of values)r.answer(v);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['1',1,'１１','1'],['3',2,'2','2']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['6/16','6こ','6.0'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G4EQUIV'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('saved old comparison codes retain their original meaning and never support the new tips',()=>{
  for(const q of benchmark.items){
    const r=run(benchmark);r.s.active=q.id;delete r.s.activeEdition;
    assert.equal(r.q,q.legacy);assert.equal(r.q.choices.length,3);
    r.answer(q.legacy.answer);assert.equal(r.s.answers.at(-1).result,'correct');assert.equal(r.tip,null);
    assert.equal(r.o.legacyChoices,true);
  }
});
test('a fresh numerator and comparison on a number line are required before the delayed check',()=>{
  const f=benchmark,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('2');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('12');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'2':'14');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'2',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('2');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const fractionDecimal=bank.families.find(f=>f.code==='G5B3FRACDEC');
test('nine distinct terminating quotients, with exact reciprocal distractors and independent diagram keys',()=>{
  const f=fractionDecimal,tasks=[...f.items,...f.retryPair];
  const used=f.items.map(q=>q.legacy.args);
  // Snapshot of number-representations/4 and /5 variants and review examples.
  for(const offset of [0,18,43,44])for(let s=9+offset;s<=14+offset;s++){
    const d=[4,5,8,10,20][s%5];used.push([(s%2?d:0)+1+Math.floor(s/5)%(d-1),d]);
  }
  for(const {n,d} of f.quantityReview.examples)used.push([n,d]);
  const answers=['0.625','1.25','0.07','0.32','0.68','1.125','1.16','0.62','1.15'];
  assert.equal(tasks.length,answers.length);
  for(const [i,q] of tasks.entries()){
    const {n,d,phase,start}=q.fractionDecimal;
    assert.equal(q.edition,21);assert.equal(q.answer,answers[i]);assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),i===1?'L':null);
    assert.equal(phase,['card','share','grid','card','card','line','card','card','line'][i]);
    if(phase==='line'){assert.ok(n>d&&n<d*2);assert.equal(start,i===8?1:0);}
    assert.ok(!used.some(([a,b])=>a*d===n*b),q.context);used.push([n,d]);
    const [a,b]=E.oracle(q);assert.equal(a*BigInt(d),b*BigInt(n));
    assert.equal(Math.round(Number(q.answer)*1000)*d,1000*n);
    for(const [key,v] of Object.entries(q.predictions)){
      assert.notEqual(v,q.answer);assert.match(v,/^\d+\.\d+$/);
      assert.ok(E.equalValue(v,key==='H1'?d+'/'+n:n+'/10'));
    }
  }
});
test('quotient direction and decimal unit require three matching responses including the visual contrast',()=>{
  const f=fractionDecimal;
  for(const [a,b,c] of [['1.6','1.25','3.125'],['.5','.07','.8'],['.5','.7','.32'],['1.6','.8','.8'],['.5','.9','.8'],['.05','.7','.8']]){
    const r=run(f);r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['１．６',1,'.8','3.125'],['.50',2,'０．７','.8']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['5/4','1.25L','０．０．７'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G5B2DIVFRAC'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('a decimal from a fraction and a point on a number line are required before the delayed check',()=>{
  const f=fractionDecimal,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('.625');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('.68');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'.125':'6.8');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'1.16',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('.625');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const commonGrid=bank.families.find(f=>f.code==='G5COMMON');
test('minimum denominators keep all original boundaries and the selected fraction keeps its length',()=>{
  const tasks=[...commonGrid.items,...commonGrid.retryPair];
  const key=(b,d)=>[b,d].sort((x,y)=>x-y).join(':');
  const pairs=new Set(commonGrid.items.map(q=>key(...q.legacy.prompt.match(/\d+/g).slice(0,2).map(Number))));
  const oldF=bank.families.find(f=>f.code==='F');
  for(const q of oldF.items)pairs.add(key(...Array.from(q.prompt.matchAll(/\/(\d+)/g),m=>Number(m[1]))));
  // Unordered denominator pairs in the common lecture, worked example
  // and all four exercise modes of fraction-add-subtract/3 at b719363.
  for(const [b,d] of [[2,3],[2,4],[4,6],[2,5],[3,4],[5,6],[6,8],[4,9],[4,8],[5,8],[3,9],[5,7],[7,14],
    [6,7],[4,10],[6,10],[9,12],[7,8],[8,9],[3,5],[4,5],[5,9],[4,12],[3,7],[6,9],[5,12],[8,12],[3,8],[4,7],[7,9]])pairs.add(key(b,d));
  const expected=['40','8','28','30','56','20/30','25/60','48','33/55'];
  for(const [i,q] of tasks.entries()){
    const {a,b,c,d,phase}=q.commonGrid;
    assert.equal(q.edition,20);assert.equal(q.answer,expected[i]);assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit({...q,format:'decimal'}),q.component?'等分':null);
    assert.ok(!pairs.has(key(b,d)),q.context);pairs.add(key(b,d));
    for(const [n,k] of [[a,b],[c,d]])if(!q.component){
      assert.ok(n>0&&n<k);for(let j=2;j<=n;j++)assert.ok(n%j||k%j);
    }
    const [n,k]=E.oracle(q).map(Number);
    const m=Array.from({length:b*d},(_,j)=>j+1).find(j=>j%b===0&&j%d===0);
    if([5,6,8].includes(i)){
      assert.equal(k,m);assert.equal(n+'/'+k,q.answer);
      assert.equal(phase,i===5?'top':i===8?'bottom':'left');
      assert.equal(n*(i===8?d:b),k*(i===8?c:a));
    }else{
      assert.equal(k,1);assert.equal(n,m);assert.equal(n,Number(q.answer));
    }
    for(const [h,v] of Object.entries(q.predictions)){
      assert.notEqual(v,q.answer);
      if(h==='H1'){assert.equal(Number(v),b*d);assert.equal(v%m,0);}
      else {assert.equal(Number(v),Math.max(b,d));assert.ok(v%b||v%d);}
    }
  }
});
test('nonminimal grids differ from unusable ones, including a multiple other than the product',()=>{
  const f=commonGrid;
  for(const [a,b,c] of [['80','8','90'],['10','28','15'],['120','16','90'],['10','14','30'],['80','16','15'],['8','14','15']]){
    const r=run(f);r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['８０',1,'１６','90'],['10',2,'14','15']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['16.0','9等分','8/1'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G5FEQ'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const v of [a,b,c])r.answer(v);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
    assert.deepEqual(r.o.gridProgress,i===1?['multiple','multiple']:[]);
  }
  for(const a of ['0','8','48','120','160']){
    const r=run(f);r.answer(a);assert.equal(r.q,f.items[Number(a)>=120?1:2]);assert.equal(r.s.answers[0].matches,undefined);
  }
});
test('preserved size and correct unit give distinct evidence, neither suffices on its own',()=>{
  for(const [v,key] of [['2/3','size'],['2/30','unit'],['40/60','multiple'],['2/10',null],['21/30','unit'],['２０／３０',null]]){
    const r=run(commonGrid);r.answer('40');r.act('independent',{code:commonGrid.code});r.answer('56');
    for(const bad of ['16','2/0','0.67'])assert.throws(()=>r.answer(bad),/invalid_input/);
    r.answer(v);assert.deepEqual(r.o.gridProgress,key?[key]:[]);assert.equal(r.tip,null);
    assert.equal(r.o.pendingDate,v==='２０／３０'?t+2*E.DAY:null);
    assert.equal(r.s.answers.at(-1).sameValue,undefined);
  }
});
test('a minimum denominator and a rewritten fraction are required before the delayed check',()=>{
  const f=commonGrid,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('40');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('56');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'2/3':'112');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'25/60',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('40');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const reduction=bank.families.find(f=>f.code==='G5REDUCE');
test('simplification checks lowest terms independently, and only the grouping probe requests an integer',()=>{
  const tasks=[...reduction.items,...reduction.retryPair];
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(n=>n.startsWith('c-reduce.'));
  assert.equal(files.length,1);
  const excluded=new Set(read('../topics/'+files[0]).rows.map(({parameters:{n,d,k}})=>n*k+'/'+d*k));
  for(const q of reduction.items)excluded.add(q.legacy.prompt.match(/\d+\/\d+/)[0]);
  for(const key of ['2/6','3/6','4/8','8/12','6/14','12/18'])excluded.add(key);
  for(const d of [5,7,11,13])for(const k of [2,3,4])for(const n of [1,2,3,4])excluded.add(n*k+'/'+d*k);
  const keys=['5/12','3','4/9','3/5','5/8','2/5','4/11','5/7','3/4'];
  for(const [i,q] of tasks.entries()){
    const {n,d,phase}=q.reduction,key=n+'/'+d;
    assert.ok(!excluded.has(key),key);excluded.add(key);
    assert.equal(q.edition,19);assert.equal(q.answer,keys[i]);
    const [a,b]=E.oracle(q).map(Number);
    assert.equal(b===1?String(a):a+'/'+b,keys[i]);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit({...q,format:'decimal'}),i===1?'組':null);
    assert.equal(phase==='strip',i===5||i===8);
    if(i===1){assert.equal(a*5,d);assert.equal(n,10);continue;}
    assert.equal(q.format,'fraction');assert.equal(n*b,d*a);
    for(let j=2;j<=a;j++)assert.ok(a%j||b%j);
    if(i===0||i===3){
      assert.ok(!E.equalValue(q.predictions.H1,key));
      assert.ok(E.equalValue(q.predictions.H2,key));
      assert.notEqual(q.predictions.H2,q.answer);
      if(i===0)assert.equal(E.chooseProbe(reduction,q.predictions.H2),tasks[2]);
    }
  }
});
test('only written halves across a full three-item contrast support a tip, not equal ratios or held answers',()=>{
  const f=reduction;
  for(const [a,b,c] of [['15/72','3','21/70'],['15/36','4/9','21/35'],['15/36','8/18','21/35'],
    ['15/36','12/27','3/5'],['15/72','15','21/35'],['5/24','15','21/70'],['15/36','12/27','9/15']]){
    const r=run(f);r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['１５／７２',1,'１５','21/70'],['１５／３６',2,'12/27','21/35']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      assert.equal(!!r.s.answers[0].sameValue,i===2);
      for(const v of (i===1?['15/1','15組','3.0']:['0.4','4','4/0','3/']))assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G5FEQ'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('a different equivalent response has partial evidence without a halving diagnosis',()=>{
  for(const v of ['10/24','30/72','50/120']){
    const r=run(reduction);r.answer(v);
    assert.equal(r.q,reduction.items[2]);
    assert.equal(r.o.unfinished,1);
    const row=r.s.answers[0];assert.equal(row.result,'wrong');assert.equal(row.sameValue,true);
    assert.equal(row.matches,undefined);assert.equal(r.tip,null);assert.equal(r.o.focusCorrect,0);
  }
  const r=run(reduction);r.answer('０５／０１２');assert.equal(r.o.focusCorrect,1);
  const other=run(fractionProduct);other.answer('42/320');assert.equal(other.o.focusCorrect,1);
});
test('a simplified fraction and a fresh shaded strip are required before the delayed check',()=>{
  const f=reduction,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('5/12');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('5/8');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer(second?'4/10':'10/16');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'4/11',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('5/12');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const mixedNumbers=bank.families.find(f=>f.code==='G4B3MIX');
test('mixed numbers preserve the same unit in both directions and separate tests from worked examples',()=>{
  const tasks=[...mixedNumbers.items,...mixedNumbers.retryPair];
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(n=>n.startsWith('tb-f4-frac-mixed.'));
  assert.equal(files.length,1);
  const excluded=new Set(read('../topics/'+files[0]).rows.map(row=>row.answer/row.parameters.b));
  for(const v of [4/3,5/3,8/3])excluded.add(v); // unbundle
  // Snapshot of the fraction-meaning/5,6,7 example cycles at design time.
  for(let i=0;i<2520;i++){
    const d=[4,5,6,7,8,9,3,10,5,8][i%10],r=1+(i*3+1)%(d-1);
    excluded.add(((1+i%3)*d+(i%4===0?0:r))/d);
    excluded.add(((1+i%2)*d+r)/d);
  }
  for(const {w,r,d} of [...tasks.map(q=>q.mixedNumber),...mixedNumbers.quantityReview.examples]){
    const total=(w*d+r)/d;
    assert.ok(!excluded.has(total),'repeated amount '+total);excluded.add(total);
  }
  const expected=[18,20,12,29,17,4,22,35,5];
  for(const [i,q] of tasks.entries()){
    const {w,r,d,phase}=q.mixedNumber;
    assert.equal(q.edition,18);assert.equal(q.format,'integer');
    assert.equal(q.answer,String(expected[i]));
    assert.deepEqual(E.oracle(q),[BigInt(expected[i]),1n]);
    assert.equal(phase==='reverse',i===5||i===8);
    assert.ok(w>=2&&r<d&&(r>0||i===1));
    assert.equal(phase==='reverse'?w*d+expected[i]:expected[i],w*d+r);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),q.component?'こ':null);
    if(i===0||i===3){
      assert.deepEqual(q.predictions,{H1:String(w+r),H2:String(w*d)});
      assert.equal(new Set([w*d+r,w+r,w*d,r,w,d,d+r]).size,7);
    }
  }
});
test('mixed numbers require agreement across an equation, a strip or number line and another equation',()=>{
  const f=mixedNumbers;
  for(const [a,b,c] of [['6','20','5'],['14','12','27'],['14','13','27'],['6','4','27'],['14','10','29'],['1','4','5']]){
    const r=run(f);r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['６',1,'４','5'],['14',2,'10','27']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of ['4.5','4/1','□','10こ'])assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:4,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G4FRACFORM','G3FSUM'],routing:{...survey.routing,frontier:4,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{4:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('mixed numbers require a fresh numerator and reverse remainder pair before a two-day check',()=>{
  const f=mixedNumbers,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('18');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('17');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer('1');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'22',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('18');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const fractionProduct=bank.families.find(f=>f.code==='G6FMUL');
test('fraction products have exact keys and no interchangeable shortcuts even after switching order',()=>{
  const tasks=[...fractionProduct.items,...fractionProduct.retryPair];
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(n=>n.startsWith('s6-frac-mul.'));
  assert.equal(files.length,1);
  const key=({a,b,c,d})=>[a/b,c/d].sort((x,y)=>x-y).join(':');
  const ordinary=new Set(read('../topics/'+files[0]).rows.map(row=>key(row.parameters)));
  const pairs=[...tasks.map(q=>q.fractionProduct),...fractionProduct.quantityReview.examples];
  assert.equal(new Set(pairs.map(key)).size,12);
  for(const pair of pairs)assert.ok(!ordinary.has(key(pair)));
  const expected=['21/160','55','4','16/315','6/25','5/16','15/56','2/9','14/15'];
  for(const [i,q] of tasks.entries()){
    const {a,b,c,d,phase}=q.fractionProduct;
    const [n,m]=E.oracle(q);
    assert.equal(q.edition,17);assert.ok(E.equalValue(q.answer,expected[i]));
    assert.ok(E.equalValue(n+'/'+m,expected[i]));
    assert.equal(M.responseUnit({...q,format:'decimal'}),({mass:'kg',change:'倍'})[phase]||null);
    assert.equal(!!q.component,i===1||i===2);
    if(i===1)assert.equal(n,m*BigInt(b*d));
    else if(i===2)assert.equal(n*BigInt(b*d/4),m*BigInt(b*d));
    else assert.equal(n*BigInt(b*d),m*BigInt(a*c));
    if(i===0||i===3){
      const {H1,H2}=q.predictions;
      const gcd=(x,y)=>y?gcd(y,x%y):x,common=gcd(b,d);
      assert.equal(common,i===0?2:3);
      assert.equal(gcd(a*c,b*d),1);
      assert.ok(E.equalValue(H1,(a*c)+'/'+(b+d)));
      assert.ok(E.equalValue(H2,(a*c*common*common)+'/'+(b*d)));
      const distinct=[q.answer,H1,H2,(a*c)+'/'+b,(a*c)+'/'+d,(a*d+b*c)+'/'+(b*d),(a*d)+'/'+(b*c)];
      for(const [k,x] of distinct.entries())for(const y of distinct.slice(k+1))assert.ok(!E.equalValue(x,y));
    }
  }
  const [grid,cancel,wire]=fractionProduct.quantityReview.examples;
  assert.equal(grid.a*grid.c,4);assert.equal(grid.b*grid.d,33);
  assert.equal(cancel.b/7,2);assert.equal(cancel.c/7,1);
  assert.equal(wire.c,2);assert.equal(wire.d,3);
});
test('a denominator sum or bottom-only cancellation must survive a different probe and a new factor pair',()=>{
  const f=fractionProduct;
  for(const [a,b,c] of [['21/26','55','4/9'],['21/40','4','16/35'],['21/40','1/4','16/35'],
    ['21/40','2','16/35'],['21/26','16','16/35'],['21/26','16','16/315'],['21/40','1','16/15'],['1/2','16','4/9']]){
    const r=run(f);r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['２１／２６',1,'１６','4/9'],['42/80',2,'1','16/35']]){
    for(const mode of ['match','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const v of (i===1?['16.2','16/1','□','3/0']:['1倍','1/0','1..1']))assert.throws(()=>r.answer(v),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');else r.answer(b,mode==='match'?null:mode);
      assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,1);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:6,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G6FMULMEAN'],routing:{...survey.routing,frontier:6,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{6:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('fraction product checks need a fresh pair with both unsupported calculation and weight transfer',()=>{
  const f=fractionProduct,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('21/160');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('0.24');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer('1/1');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'15/56',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('21/160');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});

const fractionDivision=bank.families.find(f=>f.code==='G6FDIV');
test('fraction division uses exact equalities, different operand pairs and two genuinely separate contrasts',()=>{
  const f=fractionDivision,tasks=[...f.items,...f.retryPair];
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(n=>n.startsWith('s6-frac-div.'));
  assert.equal(files.length,1);
  const key=({a,b,c,d})=>[a/b,c/d].join(':');
  const ordinary=new Set(read('../topics/'+files[0]).rows.map(row=>key(row.parameters)));
  const pairs=[...tasks.map(q=>q.fractionDivisor),...f.quantityReview.examples];
  assert.equal(new Set(pairs.map(key)).size,12);
  for(const p of pairs)assert.ok(!ordinary.has(key(p)));
  const answers=['8/11','5/3','2/3','25/21','3/2','4/7','7/15','5/6','4/3'];
  for(const [i,q] of tasks.entries()){
    const {a,b,c,d,phase}=q.fractionDivisor;
    const [n,m]=E.oracle(q);
    assert.equal(q.edition,16);assert.equal(q.format,'fraction');
    assert.ok(E.equalValue(q.answer,answers[i]));assert.ok(E.equalValue(n+'/'+m,answers[i]));
    assert.equal(M.responseUnit({...q,format:'decimal'}),phase==='length'?'本分':null);
    assert.equal(!!q.component,i===1||i===2);
    if(i===1)assert.equal(n*BigInt(c),m*BigInt(d));
    else if(i===2)assert.equal(n*BigInt(d),m*BigInt(c));
    else assert.equal(n*BigInt(c*b),m*BigInt(a*d));
    if(i===0||i===3){
      const {H1,H2}=q.predictions;
      assert.ok(E.equalValue(H1,(a*c)+'/'+(b*d)));
      assert.ok(E.equalValue(H2,m+'/'+n));
      assert.ok(!E.equalValue(H2,(b*d)+'/'+(a*c)));
      assert.ok(!E.equalValue(H1,H2)&&!E.equalValue(H1,q.answer)&&!E.equalValue(H2,q.answer));
    }
  }
  const [scale,inverse,strips]=f.quantityReview.examples;
  assert.equal(scale.c*5,scale.d*2);
  assert.equal(inverse.a*inverse.d*2,inverse.c*inverse.b);
  assert.equal(strips.a*strips.d*3,strips.c*strips.b*2);
});
test('a reciprocal answer alone cannot distinguish order, swapped fields, a reversed dividend or a slip',()=>{
  const f=fractionDivision;
  for(const [a,b,c] of [['11/8','2/3','21/25'],['11/8','3/2','21/25'],['22/9','3/5','7/12'],
    ['9/22','5/3','12/7'],['11/8','5/13','12/7'],['9/22','3/5','25/21']]){
    const r=run(f);r.answer(a);r.answer(b);r.answer(c);
    assert.equal(r.tip,null);assert.equal(r.o.focusAttempts,2);
  }
  for(const [a,i,b,c] of [['１８/４４',1,'6/10','12/7'],['11/8',2,'5/13','42/50']]){
    for(const mode of ['match','other','hint','reading','input','unsure','support','guess','skip']){
      const r=run(f);r.answer(a);assert.equal(r.q,f.items[i]);assert.equal(r.tip,null);
      for(const value of ['3/','/5','1/0','5/3本分','1と2/3'])assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');
      else r.answer(mode==='other'?'1/5':b,['match','other'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,f.items[3]);r.answer(c);}
      assert.equal(r.tip,mode==='match'?f.hypotheses[i-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
    const r=run(f),survey=E.transition(bank,E.create(),'start',{grade:6,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G6DIVMEAN'],routing:{...survey.routing,frontier:6,
      why:{kind:'breadth',to:f.code,item:r.q.id},tallies:{6:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,f.code);assert.equal(r.s.routing.detours,0);
  }
});
test('two independent fraction answers are required after practice and before the later check',()=>{
  const f=fractionDivision,code=f.code;
  for(const second of [false,true])for(const mode of ['wrong','hint','input','reading','support','guess','unsure']){
    const r=run(f);r.answer('８／１１');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('1.50');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer('1/1');else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of f.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'7/15',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
  const r=run(f);r.answer('24/33');
  for(const pair of [f.items.slice(4,6),f.retryPair]){
    r.act('independent',{code});assert.equal(r.q,pair[0]);r.answer(pair[0].answer);r.act('hint');
  }
  assert.equal(E.nextCheck(f,r.s,bank),undefined);assert.equal(r.o.pendingDate,null);
});
test('decimal division uses equal scaling and exact length counts on fresh problems',()=>{
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(f=>f.startsWith('s5-dec-div.'));
  assert.equal(files.length,1);
  const key=(a,b)=>Number(a)+'/'+Number(b);
  const ordinary=new Set(read('../topics/'+files[0]).rows.map(r=>key(...r.prompt.split('＝')[0].split('÷'))));
  const tasks=[...quotients.items,...quotients.retryPair];
  const pairs=[...tasks.map(q=>q.decimalQuotient),...quotients.quantityReview.examples];
  assert.equal(new Set(pairs.map(({left,right})=>key(left,right))).size,12);
  for(const {left,right} of pairs)assert.ok(!ordinary.has(key(left,right)));
  const expected=['7.8','40','450','28','4.2','24','0.7','5.6','18'];
  for(const [i,q] of tasks.entries()){
    const {left,right,phase}=q.decimalQuotient;
    const [n,d]=E.oracle(q);
    const hundredths=s=>BigInt(Math.round(Number(s)*100));
    const a=hundredths(left),b=hundredths(right);
    assert.equal(q.answer,expected[i]);assert.equal(q.edition,15);
    assert.equal(hundredths(expected[i])*d,100n*n);
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),phase==='pieces'?'本':null);
    if(i<7)assert.equal(q.legacy.id,q.id);
    if(i===1)assert.equal(a*n,b*216n*d);
    else if(i===2)assert.equal(a*18n*d,b*n);
    else assert.equal(n*b,d*a);
    if(i===0||i===3){
      const integer=s=>BigInt(s.replace('.',''));
      assert.equal(hundredths(q.predictions.H1)*integer(right),integer(left)*100n);
      assert.equal(hundredths(q.predictions.H2)*integer(right),a);
    }
  }
});
test('a fixed tenfold error, a conflicting model or an entry problem do not justify a decimal division tip',()=>{
  for(const [a,b,c] of [['78','4','280'],['0.78','4.5','2.8'],['78','40','2.8'],['0.78','45','0.28']]){
    const r=run(quotients);
    for(const s of ['7..8','7,8','78/10','7.8m'])assert.throws(()=>r.answer(s),/invalid_input/);
    assert.equal(r.s.answers.length,0);
    r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);
  }
  const r=run(quotients);r.answer('7.8');assert.equal(r.o.status,'more');
  r.act('independent',{code:quotients.code});r.answer('４．２０');
  for(const s of ['24本','2.4','24/1'])assert.throws(()=>r.answer(s),/invalid_input/);
  r.answer('24');assert.equal(r.o.pendingDate,t+2*E.DAY);
});
test('removing both decimal points and scaling only the divisor need distinct corroboration',()=>{
  for(const [a,i,b,c] of [['78',1,'4','2.8'],['0.78',2,'4.5','0.28']]){
    for(const mode of ['match','counter','other','support','guess','input','reading','unsure','skip','final-correct','hint']){
      const r=run(quotients);r.answer(a);assert.equal(r.q,quotients.items[i]);assert.equal(r.tip,null);
      for(const value of ['1,08','5.46÷0.7','100倍','0..0','1/1'])assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');
      else r.answer(mode==='counter'?r.q.answer:mode==='other'?'5':b,['match','counter','other','final-correct'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,quotients.items[3]);r.answer(mode==='final-correct'?'28':c);}
      assert.equal(r.tip,mode==='match'?quotients.hypotheses[i-1]:null);assert.equal(r.o.pendingDate,null);
      assert.equal(r.s.step,mode==='hint'?'practice':'summary');
    }
    const r=run(quotients),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G4B2DIV','G5DIVMEAN'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:quotients.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,quotients.code);assert.equal(r.s.routing.detours,0);
  }
  const r=run(quotients);r.answer('1');r.answer('4');r.answer('2.8');assert.equal(r.tip,null);
});
test('decimal division practice, external links, and hints never count as independent checks',()=>{
  const code=quotients.code;
  const exhausted=run(quotients);
  exhausted.answer('7.8');
  for(const pair of [quotients.items.slice(4,6),quotients.retryPair]){
    exhausted.act('independent',{code});assert.equal(exhausted.q,pair[0]);
    exhausted.answer(pair[0].answer);assert.equal(exhausted.q,pair[1]);exhausted.act('hint');
  }
  assert.equal(E.nextCheck(quotients,exhausted.s,bank),undefined);
  assert.equal(exhausted.o.pendingDate,null);
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(quotients);
    r.answer('７．８');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('４．２');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of quotients.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),quotients.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'0.7',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const decimals=bank.families.find(f=>f.code==='G5B2MUL');
test('decimal operands use exact coefficient products, not identical placement or ordinary examples',()=>{
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(f=>f.startsWith('s5-dec-mul.'));
  assert.equal(files.length,1);
  const key=(a,b)=>[Number(a),Number(b)].sort().join('*');
  const ordinary=new Set(read('../topics/'+files[0]).rows.map(r=>key(...r.prompt.split('＝')[0].split('×'))));
  const tasks=[...decimals.items,...decimals.retryPair];
  const pairs=[...tasks.map(q=>q.decimalProduct),decimals.quantityReview.example];
  assert.equal(new Set(pairs.map(({left,right})=>key(left,right))).size,10);
  for(const {left,right} of pairs)assert.ok(!ordinary.has(key(left,right)));
  const expected=['0.204','1000','1000','0.512','2.28','1.08','0.054','3.78','1.2'];
  for(const [i,q] of tasks.entries()){
    const {left,right,phase}=q.decimalProduct;
    const [n,d]=E.oracle(q);
    const place=s=>10n**BigInt(s.length-1-s.indexOf('.'));
    const integer=s=>BigInt(s.replace('.',''));
    const coefficient=integer(left)*integer(right),factor=place(left)*place(right);
    assert.equal(q.answer,expected[i]);assert.equal(q.edition,14);
    assert.equal(integer(q.answer)*d,n*(q.component?1n:place(q.answer)));
    assert.equal(!!q.component,i===1||i===2);
    assert.equal(M.responseUnit(q),phase==='scale'?'倍':phase==='mass'?'kg':null);
    if(i<7)assert.equal(q.legacy.id,q.id);
    if(q.component)assert.equal(n,factor*d);else assert.equal(n*factor,d*coefficient);
    if(i===0||i===3)for(const [k,s] of [['H1',left],['H2',right]]){
      const wrong=q.predictions[k];
      assert.equal(integer(wrong)*place(s),coefficient*place(wrong));
    }
  }
});
test('invariant one or two decimal places across swapped operands and input errors do not yield a strategy',()=>{
  for(const [a,b,c] of [['2.04','100','5.12'],['20.4','10','51.2'],['2.04','10','5.12'],['20.4','100','51.2']]){
    const r=run(decimals);
    for(const s of ['0..204','0,204','204/1000','0.204kg'])assert.throws(()=>r.answer(s),/invalid_input/);
    assert.equal(r.s.answers.length,0);
    r.answer(a);r.answer(b);r.answer(c);assert.equal(r.tip,null);
  }
  const r=run(decimals);r.answer('.204');assert.equal(r.o.status,'more');
  r.act('independent',{code:decimals.code});r.answer('２．２８０');
  assert.throws(()=>r.answer('1.08kg'),/invalid_input/);
  r.answer('1.080');assert.equal(r.o.pendingDate,t+2*E.DAY);
});
test('scaling only the left or only the right factor need distinct corroboration',()=>{
  for(const [a,i,b,c] of [['2.04',1,'10','51.2'],['20.4',2,'100','5.12']]){
    for(const mode of ['match','counter','other','support','guess','input','reading','unsure','skip','final-correct','hint']){
      const r=run(decimals);r.answer(a);assert.equal(r.q,decimals.items[i]);assert.equal(r.tip,null);
      for(const value of ['1,08','0.34×0.6','100倍','0.0','1/1'])assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');
      else r.answer(mode==='counter'?r.q.answer:mode==='other'?'5':b,['match','counter','other','final-correct'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,decimals.items[3]);r.answer(mode==='final-correct'?'0.512':c);}
      assert.equal(r.tip,mode==='match'?decimals.hypotheses[i-1]:null);assert.equal(r.o.pendingDate,null);
      assert.equal(r.s.step,mode==='hint'?'practice':'summary');
    }
    const r=run(decimals),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['G3MCOL','G5MULMEAN'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:decimals.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,decimals.code);assert.equal(r.s.routing.detours,0);
  }
  const r=run(decimals);r.answer('1');r.answer('10');r.answer('51.2');assert.equal(r.tip,null);
});
test('decimal multiplication practice, external links, and hints never count as independent checks',()=>{
  const code=decimals.code;
  const exhausted=run(decimals);
  exhausted.answer('0.204');
  for(const pair of [decimals.items.slice(4,6),decimals.retryPair]){
    exhausted.act('independent',{code});assert.equal(exhausted.q,pair[0]);
    exhausted.answer(pair[0].answer);assert.equal(exhausted.q,pair[1]);exhausted.act('hint');
  }
  assert.equal(E.nextCheck(decimals,exhausted.s,bank),undefined);
  assert.equal(exhausted.o.pendingDate,null);
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(decimals);
    r.answer('０．２０４');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('２．２８');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of decimals.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),decimals.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'0.054',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const product=bank.families.find(f=>f.code==='G3MCOL');
test('column multiplication keeps all practice, component and independent examples distinct in either order',()=>{
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(f=>f.startsWith('s3-mul-two.'));
  assert.equal(files.length,1);
  const key=({a,b})=>[Math.min(a,b),Math.max(a,b)].join('*');
  const ordinary=new Set(read('../topics/'+files[0]).rows.map(r=>key(r.parameters)));
  const tasks=[...product.items,...product.retryPair];
  const pairs=[...tasks.map(q=>q.columnProduct),product.quantityReview.example];
  assert.equal(new Set(pairs.map(key)).size,10);
  for(const pair of pairs)assert.ok(!ordinary.has(key(pair)));
  for(const [i,q] of tasks.entries()){
    const {a,b}=q.columnProduct;
    const expected=[624,1080,663,832,1664,1140,728,1403,1740][i];
    assert.equal(expected,a*(i===1?b-b%10:b));
    assert.equal(q.answer,String(expected));assert.equal(q.edition,12);
    const [n,d]=E.oracle(q);assert.equal(n,BigInt(expected)*d);
    assert.equal(!!q.component,i===1||i===2);assert.equal(M.responseUnit(q),q.role==='transfer'?'まい':null);
    if(i<7)assert.equal(q.legacy.id,q.id);
  }
});
test('reading an unshifted tens row and copying the ones row need distinct corroboration',()=>{
  for(const [a,i,b,c] of [['156',1,'108','256'],['104',2,'153','192']]){
    for(const mode of ['match','counter','other','support','guess','input','reading','unsure','skip','final-correct','hint']){
      const r=run(product);r.answer(a);assert.equal(r.q,product.items[i]);assert.equal(r.tip,null);
      for(const value of ['1,08','52×12','1140まい','0.0','1/1'])assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');
      else r.answer(mode==='counter'?r.q.answer:mode==='other'?'5':b,['match','counter','other','final-correct'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,product.items[3]);r.answer(mode==='final-correct'?'832':c);}
      assert.equal(r.tip,mode==='match'?product.hypotheses[i-1]:null);assert.equal(r.o.pendingDate,null);
      assert.equal(r.s.step,mode==='hint'?'practice':'summary');
    }
    const r=run(product),survey=E.transition(bank,E.create(),'start',{grade:3,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['KUKU'],routing:{...survey.routing,frontier:3,
      why:{kind:'breadth',to:product.code,item:r.q.id},tallies:{3:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,product.code);assert.equal(r.s.routing.detours,0);
  }
  const r=run(product);r.answer('1');r.answer('108');r.answer('256');assert.equal(r.tip,null);
});
test('column product practice, external links, and hints never count as independent checks',()=>{
  const code=product.code;
  const exhausted=run(product);
  exhausted.answer('624');
  for(const pair of [product.items.slice(4,6),product.retryPair]){
    exhausted.act('independent',{code});assert.equal(exhausted.q,pair[0]);
    exhausted.answer(pair[0].answer);assert.equal(exhausted.q,pair[1]);exhausted.act('hint');
  }
  assert.equal(E.nextCheck(product,exhausted.s,bank),undefined);
  assert.equal(exhausted.o.pendingDate,null);
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(product);
    r.answer('６２４');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('１，６６４');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of product.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),product.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'728',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const division=bank.families.find(f=>f.code==='G4B2DIV');
test('partial long division agrees with grade-school remainders and never reuses practice examples',()=>{
  const files=fs.readdirSync(new URL('../docs/topics/',import.meta.url)).filter(f=>f.startsWith('s4-div-column.'));
  assert.equal(files.length,1);
  const ordinary=read('../topics/'+files[0]).rows.map(r=>r.parameters.a+'/'+r.parameters.b);
  const tasks=[...division.items,...division.retryPair];
  const pairs=[...tasks.map(q=>q.divisionWork),division.quantityReview.example];
  assert.equal(new Set(pairs.map(({a,b})=>a+'/'+b)).size,10);
  for(const {a,b} of pairs){
    const q=a/b;
    assert.ok(!ordinary.includes(a+'/'+b));
    assert.ok(a>=300&&a<1000&&b<10&&q>=100&&Number.isInteger(q));
    // Existing hint practice 6-1 and 6-3 exact three-digit quotient ranges.
    assert.ok(!(b>=2&&b<=4&&q<=404&&q%100>=1&&q%100<=4));
    assert.ok(!(b>=3&&b<=6&&q>=112&&q<=250));
    assert.notEqual(a+'/'+b,'756/3');
    for(let n=0;n<130;n++){
      const d=3+n%5;
      assert.ok(b!==d||a!==d*(n%2?120+n*10:203+n)+n%3);
      assert.ok(b!==d||a!==d*(24+n)+n%3);
    }
  }
  for(const [i,q] of tasks.entries()){
    const {a,b}=q.divisionWork;
    const digits=[...String(a)].map(Number);
    let carry=0;const columns=digits.map(n=>{
      const partial=carry*10+n;
      const digit=Math.floor(partial/b);
      carry=partial-digit*b;
      return {partial,digit,carry};
    });
    assert.equal(columns[0].carry>0,q.role==='transfer');
    assert.equal(carry,0);assert.equal(columns[1].digit===0,q.role!=='transfer');
    const expected=i===1?columns[1].digit:i===2?columns[2].partial:Number(columns.map(col=>col.digit).join(''));
    assert.equal(expected,[104,0,49,306,407,128,106,109,117][i]);
    assert.equal(q.answer,String(expected));assert.equal(q.edition,11);
    const [n,d]=E.oracle(q);assert.equal(n,BigInt(expected)*d);
    assert.equal(!!q.component,i===1||i===2);assert.equal(M.responseUnit(q),null);
    if(i<7)assert.equal(q.legacy.id,q.id);
  }
});
test('closing the middle gap and discarding a partial remainder need distinct corroboration',()=>{
  for(const [a,i,b,c] of [['14',1,'8','36'],['100',2,'9','302']]){
    for(const mode of ['match','counter','other','support','guess','input','reading','unsure','skip','final-correct','hint']){
      const r=run(division);r.answer(a);assert.equal(r.q,division.items[i]);assert.equal(r.tip,null);
      for(const value of [i===1?'108':'107','0.0','1/1'])assert.throws(()=>r.answer(value),/invalid_input/);
      assert.equal(r.s.answers.length,1);
      if(mode==='hint')r.act('hint');
      else r.answer(mode==='counter'?r.q.answer:mode==='other'?'5':b,['match','counter','other','final-correct'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,division.items[3]);r.answer(mode==='final-correct'?'306':c);}
      assert.equal(r.tip,mode==='match'?division.hypotheses[i-1]:null);assert.equal(r.o.pendingDate,null);
      assert.equal(r.s.step,mode==='hint'?'practice':'summary');
    }
    const r=run(division),survey=E.transition(bank,E.create(),'start',{grade:4,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['DFACT'],routing:{...survey.routing,frontier:4,
      why:{kind:'breadth',to:division.code,item:r.q.id},tallies:{4:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.practice.code,division.code);assert.equal(r.s.routing.detours,0);
  }
  const r=run(division);r.answer('1');r.answer('8');r.answer('36');assert.equal(r.tip,null);
});
test('long division practice, external links, and hints never count as independent checks',()=>{
  const code=division.code;
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(division);
    r.answer('１０４');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('407');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    const n=r.s.answers.length;r.act('external');assert.equal(r.s.answers.length,n);
    r.act('independent',{code});
    for(const q of division.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),division.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'106',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const squares=bank.families.find(f=>f.code==='G4B2AREA');
test('a square metre contains a hundred rows, with both directions tested on unseen areas',()=>{
  const tasks=[...squares.items,...squares.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  assert.equal(new Set(tasks.map(q=>q.prompt)).size,9);
  const answers=[30000,10000,10000,70000,120000,6,80000,50000,9];
  for(const [i,q] of tasks.entries()){
    const [n,d]=E.oracle(q);
    assert.equal(q.edition,10);assert.equal(q.format,'integer');assert.equal(BigInt(answers[i])*d,n);
    assert.equal(q.answer,String(answers[i]));assert.equal(q.squareUnits.reverse,q.role==='transfer');
    assert.equal(M.responseUnit(q),i===2?'枚':q.squareUnits.reverse?'m²':'cm²');
    if(q.component){
      assert.equal(q.squareUnits.edge,i===1?'100 cm':'1 m');
      assert.equal(q.answer,String(100*100));
    }else{
      assert.equal(q.squareUnits.edge,null);
      const value=Number(q.display.match(/\d+/u)[0]);
      assert.equal(q.squareUnits.reverse?answers[i]*100*100:value*100*100,q.squareUnits.reverse?value:answers[i]);
    }
    for(const v of Object.values(q.predictions))assert.ok(!E.equalValue(q.answer,v));
  }
});
test('units, side lengths and tile counts only suggest a guide after three consistent observations',()=>{
  for(const [i,a,b,c] of [[1,'300','100','700'],[2,'3','1','7']]){
    for(const mode of ['match','counter','other','reading','input','unsure','guess','support','skip','correct-final']){
      const r=run(squares);r.answer(a);assert.equal(r.tip,null);assert.equal(r.q,squares.items[i]);
      r.answer(mode==='counter'?'10000':mode==='other'?'50':b,['match','counter','other','correct-final'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.tip,null);
      if(r.q){assert.equal(r.q,squares.items[3]);r.answer(mode==='correct-final'?'70000':c);}
      assert.equal(r.s.step,'summary');assert.equal(r.o.pendingDate,null);
      assert.equal(r.tip,mode==='match'?squares.hypotheses[i-1]:null);
      const links={steps:[['area-measure/1','','tb-me4-area-unit'],['area-measure/3','','s4-area'],['area-measure/10','','tb-me4-area-unit']]};
      const link=reviewLink(squares,r.tip,links);
      assert.equal(link.step[0],'area-measure/'+(mode==='match'?(i===1?3:1):10));
    }
  }
  const r=run(squares);r.answer('200');assert.equal(r.q,squares.items[1]);
  r.answer('100');assert.equal(r.q,squares.items[3]);r.answer('700');assert.equal(r.tip,null);
});
test('square-area holds and practice leave the retry pair and due check unused',()=>{
  const code=squares.code;
  for(const second of [false,true])for(const reason of ['wrong','support','hint','guess','input','reading','unsure']){
    const r=run(squares);
    for(const value of ['','30000cm²','1/2','3万','0.5'])assert.throws(()=>r.answer(value),/invalid_input/);
    assert.equal(r.s.answers.length,0);r.answer('３００００');assert.equal(r.o.status,'more');
    r.act('independent',{code});if(second)r.answer('120000');
    if(reason==='hint')r.act('hint');else if(reason==='wrong')r.answer('0');else r.answer(r.q.answer,reason);
    assert.equal(r.o.pendingDate,null);
    if(r.s.step==='summary')r.act('practice',{code});
    r.act('external');r.act('independent',{code});
    for(const q of squares.retryPair){assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);}
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);assert.equal(E.current(bank,d),squares.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'80000',reason:second?'support':null},due);
    assert.equal(E.observation(bank,done,code,due).status,second?'independent':'delayed');
  }
});
const triangle=bank.families.find(f=>f.code==='G5B4AREA');
test('triangle measurements, labels and answer keys agree in both orientations and outside the base',()=>{
  const tasks=[...triangle.items,...triangle.retryPair];
  assert.equal(new Set(tasks.map(q=>q.id)).size,9);
  for(const [i,q] of tasks.entries()){
    const {b,h,side,run,half}=q.triangle;
    if(!half)assert.equal(side**2,h**2+run**2);
    assert.equal(run<0,q.role==='transfer');
    assert.equal(!!q.component,q.role==='probe');
    assert.equal(M.responseUnit(q),i===2?'cm':'cm²');
    const [n,d]=E.oracle(q),expected=[36,27,12,72,56,48,90,33,52][i];
    assert.equal(n,d*BigInt(expected));assert.equal(i===2?h:b*h/2,expected);
    for(const value of Object.values(q.predictions))assert.ok(!E.equalValue(value,q.answer));
    if(i<7)assert.equal(q.legacy.id,q.id);
  }
});
test('half and height probes demand three matches, preserve counterevidence, and never count as full area tasks',()=>{
  for(const [first,pos,probe,repeat] of [['72',1,'54','144'],['60',2,'13','120']]){
    for(const mode of ['match','counter','other','support','input','reading','guess','unsure','skip']){
      const r=run(triangle);r.answer(first);assert.equal(r.q,triangle.items[pos]);assert.equal(r.tip,null);
      r.answer(mode==='counter'?r.q.answer:mode==='other'?'999':probe,['match','counter','other'].includes(mode)?null:mode);
      assert.equal(r.o.focusAttempts,1);assert.equal(r.o.focusCorrect,0);
      if(r.q){assert.equal(r.q,triangle.items[3]);r.answer(repeat);}
      assert.equal(r.s.step,'summary');assert.equal(r.tip,mode==='match'?triangle.hypotheses[pos-1]:null);
      assert.equal(r.o.pendingDate,null);
    }
  }
});
test('grade check: the rectangle prerequisite can follow repeated whole areas but not a height error',()=>{
  for(const [a,b,c,detour,practice] of [['72','54','144',1,true],['60','13','120',0,true],['72','27','144',0,false]]){
    const r=run(triangle),survey=E.transition(bank,E.create(),'start',{grade:5,revision:0},t);
    Object.assign(r.s,{scope:survey.scope,queue:['A'],routing:{...survey.routing,frontier:5,
      why:{kind:'breadth',to:triangle.code,item:r.q.id},tallies:{5:{anchors:1,correct:0}}}});
    for(const n of [a,b,c])r.answer(n);
    assert.equal(r.s.routing.detours,detour);
    assert.equal(!!r.s.routing.practice,practice);
    if(detour){
      assert.equal(r.s.routing.why.kind,'prerequisite');assert.equal(r.q.target,'me4-area-rect');
      r.answer(r.q.answer);assert.equal(r.s.routing.practice.code,triangle.code);
      assert.equal(r.o.focusCorrect,0);
    }
  }
});
test('new triangle pair, support and the delayed task are separate, including after a held transfer',()=>{
  const code=triangle.code;
  for(const failAt of [0,1])for(const mode of ['wrong','support','reading','input','unsure','hint']){
    const r=run(triangle);
    for(const value of ['36cm²','3..6',''])assert.throws(()=>r.answer(value),/invalid_input/);
    assert.equal(r.s.answers.length,0);
    r.answer('36');assert.equal(r.o.status,'more');r.act('independent',{code});
    if(failAt)r.answer('56');
    if(mode==='hint')r.act('hint');else if(mode==='wrong')r.answer('0');else r.answer(r.q.answer,mode);
    if(r.s.step==='summary')r.act('practice',{code});
    r.act('independent',{code});
    for(const q of triangle.retryPair){
      assert.equal(r.q,q);assert.equal(r.o.pendingDate,null);r.answer(q.answer);
    }
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const delayed=at=>E.transition(bank,r.s,'delayed',{revision:r.s.revision,code},at);
    assert.throws(()=>delayed(due-1),/not_due/);
    const d=delayed(due);assert.equal(E.current(bank,d),triangle.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:'90'},due);
    assert.equal(E.observation(bank,done,code,due).status,'delayed');
  }
});
const factors=families.filter(f=>f.retryPair);
test('fraction factors require a fresh complete pair after a miss, support or a hold in either position',()=>{
  assert.equal(factors.length,2);
  for(const f of factors)for(const second of [false,true])for(const mode of ['wrong','support','guess','unsure','reading','input','hint','skip']){
    const r=run(f),code=f.code;
    r.answer(r.q.answer);r.act('independent',{code});
    if(second)r.answer(r.q.answer);
    if(mode==='hint')r.act('hint');
    else if(mode==='wrong')r.answer('0');
    else r.answer(r.q.answer,mode);
    assert.equal(r.o.pendingDate,null);
    assert.equal(r.tip,null);
    if(r.s.step==='summary')r.act('practice',{code});
    r.act('independent',{code});
    for(const [i,want] of (code==='G6FMULMEAN'?['30','36']:['25','24']).entries()){
      assert.equal(r.q,f.retryPair[i]);assert.ok(!r.q.band&&!r.q.practiceBand);
      assert.ok(!f.items.some(q=>q.id===r.q.id));
      assert.ok(E.equalValue(r.q.answer,want));
      assert.equal(M.responseUnit({...r.q,format:'decimal'}),i?'g':'cm');
      assert.equal(r.o.pendingDate,null);
      r.answer(want);
    }
    const due=t+2*E.DAY;
    assert.equal(r.o.status,'independent');assert.equal(r.o.pendingDate,due);
    const later=now=>E.transition(bank,r.s,'delayed',{code,revision:r.s.revision},now);
    assert.throws(()=>later(due-1),/not_due/);
    const d=later(due);
    assert.equal(E.current(bank,d),f.items[6]);
    const done=E.transition(bank,d,'answer',{revision:d.revision,value:f.items[6].answer},due);
    assert.equal(E.observation(bank,done,code,due).status,'delayed');
  }
});
test('two first-position successes cannot replace an unsupported transfer, even when the reserve runs out',()=>{
  for(const f of factors){
    const r=run(f),code=f.code;
    r.answer(r.q.answer);
    for(let i=0;i<2;i++){
      r.act('independent',{code});r.answer(r.q.answer);
      r.answer(r.q.answer,'support');
      assert.equal(r.o.status,'supported');assert.equal(r.o.pendingDate,null);
    }
    assert.equal(r.o.supportCorrect,2);
    assert.throws(()=>r.act('independent',{code}),/exhausted/);
    assert.throws(()=>r.act('delayed',{code}),/not_due/);
  }
});
