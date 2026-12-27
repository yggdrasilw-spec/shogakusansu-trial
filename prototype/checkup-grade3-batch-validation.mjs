import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import * as engine from './checkup/engine.mjs';
import {coverage} from './checkup-coverage.mjs';
import {grade3BatchFiles,withCheckupBatches,registeredGrade3Step} from './checkup/batches.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const db=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks',{URL});
const lessonRoot=process.env.QA_GRADE3_LESSONS_ROOT;
const lessonPin='f08b79f2d364f0f20b96a06528947853cc525796';
const lessonRegistry=lessonRoot&&vm.runInNewContext(execFileSync('git',[
  '-c','safe.directory='+lessonRoot.replaceAll('\\','/'),'show',lessonPin+':db-links.js',
],{cwd:lessonRoot,encoding:'utf8'})+'\nSansuDbLinks',{URL});
const roles=['anchor','probe','probe','replicate','independent','transfer','delayed'];
const now=1_800_000_000_000;
const promptKey=prompt=>prompt.normalize('NFKC').replace(/\s/g,'');

function replay(bank,state=engine.create()){
  return {
    act(action,args={},at=now){state=engine.transition(bank,state,action,{...args,revision:state.revision},at);},
    get state(){return state;},
    get question(){return engine.current(bank,state);},
  };
}

export function verifyGrade3Batch(number,expected,answerFromPrompt){
  const batches=grade3BatchFiles.slice(0,number).map(file=>read(new URL('./checkup/'+file,import.meta.url)));
  assert.equal(batches.length,number);
  const batch=batches.at(-1);
  const before=withCheckupBatches(original,batches.slice(0,-1));
  const bank=withCheckupBatches(original,batches);
  const label='grade three batch '+number;

  test(label+' extends the preceding bank and resolves official concept and practice IDs',()=>{
    assert.equal(batch.length,expected.added);
    assert.equal(bank.families.length,expected.families);
    assert.equal(bank.families.flatMap(f=>f.items).length,expected.families*7);
    assert.deepEqual(bank.families.slice(0,before.families.length),before.families);
    assert.throws(()=>withCheckupBatches(original,[...batches,batch]),/Duplicate checkup family/);
    const priorGaps=new Set(coverage(before,db,pack).map(r=>r.id));
    const rows=coverage(bank,db,pack,{all:true});
    const grade3=rows.filter(r=>r.grade===3);
    assert.equal(rows.length,260);
    assert.equal(grade3.length,46);
    assert.equal(grade3.filter(r=>r.evidence==='family-target').length,expected.grade3);
    assert.equal(grade3.filter(r=>r.evidence!=='family-target').length,46-expected.grade3);
    for(const f of batch){
      assert.ok(priorGaps.delete(f.target),f.target);
      assert.equal(f.grade,3);
      assert.equal(pack.topics[f.topic]?.owner,f.target);
      assert.equal(pack.topics[f.topic]?.grade,3);
      assert.ok(Object.values(pack.topics).some(t=>t.owner===f.related),f.related);
      const current=registeredGrade3Step(f,registry);
      if(current){
        assert.equal(current[0],f.stage);
        assert.equal(new URL(registry.appUrl(current[0],f.topic)).searchParams.get('topic'),f.topic);
      }
      if(f.stage&&lessonRegistry){
        assert.ok(lessonRegistry.exerciseSteps.some(([route,,...topics])=>route===f.stage&&topics.includes(f.topic)),f.stage);
      }
      assert.equal(registeredGrade3Step(f,{steps:[['_other',null,f.topic]]}),undefined);
      if(f.stage)assert.equal(registeredGrade3Step(f,{steps:[[f.stage,null,'_different-topic']]}),undefined);
    }
  });

  test(label+' recomputes every prompt independently and preserves all seven roles and legal responses',()=>{
    const ids=new Set(before.families.flatMap(f=>f.items.map(q=>q.id)));
    const prompts=new Set(before.families.flatMap(f=>f.items.map(q=>promptKey(q.prompt))));
    for(const f of batch){
      assert.deepEqual(f.items.map(q=>q.role),roles);
      assert.equal(new Set(f.items.map(q=>q.context)).size,7);
      for(const q of f.items){
        assert.ok(!ids.has(q.id)&&!prompts.has(promptKey(q.prompt)),q.id);
        ids.add(q.id);prompts.add(promptKey(q.prompt));
        assert.equal(q.target,f.target);
        assert.ok(engine.equalValue(answerFromPrompt(f.code,q.prompt),q.answer),q.id);
        const [n,d]=engine.oracle(q);
        assert.ok(n>=0n&&d>0n&&engine.equalValue(n+'/'+d,q.answer),q.id);
        assert.ok(!Object.hasOwn(q,'seconds')&&!Object.hasOwn(q,'timeLimit'),q.id);
        if(q.choices){
          assert.ok(q.choices.some(c=>engine.equalValue(q.answer,c)),q.id);
          q.choices.forEach((c,i)=>q.choices.slice(i+1).forEach(other=>assert.ok(!engine.equalValue(c,other),q.id)));
          assert.ok(Object.values(q.predictions).every(v=>q.choices.some(c=>engine.equalValue(c,v))),q.id);
        }
      }
      for(const q of f.items.slice(4)){
        assert.deepEqual(q.predictions,{});
        // For stated questions the argument is just the answer/choice ID;
        // the prompt and context checks above establish the new representation.
        if(q.oracle!=='stated')
          assert.ok(!f.items.slice(0,4).some(p=>p.oracle===q.oracle&&JSON.stringify(p.args)===JSON.stringify(q.args)),q.id);
      }
    }
  });

  test(label+' contrasts and rereads modeled errors without using response duration',()=>{
    for(const f of batch){
      const [anchor,probe1,probe2,again]=f.items;
      const probes=[probe1,probe2];
      assert.ok(probes.some(q=>!engine.equalValue(q.predictions.H1,q.predictions.H2)),f.code);
      for(const rule of ['H1','H2']){
        const value=anchor.predictions[rule];
        assert.ok(!engine.equalValue(value,anchor.answer),f.code+'/'+rule);
        assert.ok(probes.some(q=>!engine.equalValue(q.answer,q.predictions[rule])),f.code+'/'+rule);
        const q=engine.chooseProbe(f,value);
        assert.ok(!engine.equalValue(q.answer,q.predictions[rule])||!engine.equalValue(again.answer,again.predictions[rule]),f.code+'/'+rule);
        const a=replay(bank),b=replay(bank);
        a.act('start',{code:f.code});b.act('start',{code:f.code});
        a.act('answer',{value},now+1);b.act('answer',{value},now+3_600_000);
        assert.equal(a.question.id,q.id);assert.equal(b.question.id,q.id);
        const {at:ignoreA,...left}=a.state.answers[0],{at:ignoreB,...right}=b.state.answers[0];
        assert.deepEqual(left,right,f.code);
        a.act('answer',{value:a.question.answer});assert.equal(a.question.role,'replicate');
        a.act('answer',{value:a.question.answer});
        assert.equal(engine.observation(bank,a.state,f.code,now).status,'more');
        assert.ok(a.state.answers.every(e=>!Object.hasOwn(e,'cause')));
      }
    }
  });

  test(label+' restores practice and distinguishes independent, transfer, and delayed checks',()=>{
    for(const f of batch){
      let r=replay(bank);r.act('start',{code:f.code});
      r.act('answer',{value:r.question.answer,reason:'support'});
      assert.equal(engine.observation(bank,r.state,f.code,now).supportCorrect,1);
      r.act('practice',{code:f.code});r.act('external');r.act('pause');
      r=replay(bank,JSON.parse(JSON.stringify(r.state)));r.act('resume');
      assert.equal(r.state.step,'practice');
      r.act('independent');assert.equal(r.question.role,'independent');
      r.act('answer',{value:r.question.answer});assert.equal(r.question.role,'transfer');
      r.act('answer',{value:r.question.answer});
      assert.equal(engine.observation(bank,r.state,f.code,now).status,'independent');
      assert.throws(()=>r.act('delayed',{code:f.code},now+engine.DAY),/not_due/);
      r.act('delayed',{code:f.code},now+2*engine.DAY);
      r.act('answer',{value:r.question.answer},now+2*engine.DAY);
      assert.equal(engine.observation(bank,r.state,f.code,now+2*engine.DAY).status,'delayed');
    }
  });

  test(label+' preserves the twelve-item cap throughout the expanded sweep',()=>{
    const r=replay(bank);r.act('start',{grade:6});
    const runs=[];
    do{
      const before=r.state.answers.length;
      while(r.question)r.act('answer',{value:r.question.answer});
      runs.push(r.state.answers.length-before);
      if(r.state.queue.length)r.act('survey');
    else if(r.state.routing?.deferred?.length)r.act('survey',{includeLower:true});
    }while(r.question);
    assert.equal(runs.reduce((a,b)=>a+b),expected.families);
    assert.ok(runs.every(n=>n>0&&n<=12));
    assert.ok(bank.families.every(f=>engine.observation(bank,r.state,f.code,now).status!=='independent'));
  });
}
