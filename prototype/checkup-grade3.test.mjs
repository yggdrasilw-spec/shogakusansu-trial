import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {execFileSync} from 'node:child_process';
import {test} from 'node:test';
import * as engine from './checkup/engine.mjs';
import {withNextPrimary} from './checkup/next-primary.mjs';
import {withGrade3} from './checkup/grade3.mjs';
import {coverage} from './checkup-coverage.mjs';

const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const original=read(new URL('./checkup/bank.json',import.meta.url));
const base=withNextPrimary(original);
const families=read(new URL('./checkup/g3-families.json',import.meta.url));
const augmented=withGrade3(original,families);
const pack=read(new URL('../docs/browser-pack.json',import.meta.url));
const schema=read(path.join(process.env.QA_DB_ROOT||'../shogakusansuDB','concept-map/index.json'));
const registry=vm.runInNewContext(fs.readFileSync(new URL('../docs/sansu-db-links.js',import.meta.url),'utf8')+'\nSansuDbLinks');
const lessonRoot=process.env.QA_GRADE3_LESSONS_ROOT;
const lessonPin='f08b79f2d364f0f20b96a06528947853cc525796';
const lessonRegistry=lessonRoot&&vm.runInNewContext(execFileSync('git',[
  '-c','safe.directory='+lessonRoot.replaceAll('\\','/'),'show',lessonPin+':db-links.js',
],{cwd:lessonRoot,encoding:'utf8'})+'\nSansuDbLinks',{URL});
const roles=['anchor','probe','probe','replicate','independent','transfer','delayed'];
const now=1_800_000_000_000;

// Ported from the author validation: independently read quantities in the prompts.
const fractions=prompt=>{
  const words=[...prompt.matchAll(/(\d+)分の(\d+)/g)].map(m=>[Number(m[2]),Number(m[1])]);
  return words.length?words:[...prompt.matchAll(/(\d+)\/(\d+)/g)].map(m=>[Number(m[1]),Number(m[2])]);
};
const integers=prompt=>[...prompt.matchAll(/\d+/g)].map(m=>Number(m[0]));
const glyphs=(line,mark)=>[...line].filter(c=>c===mark).length;
function oracleFromPrompt(code,prompt){
  switch(code){
    case 'G3FSUM': {
      const [[a,b],[c,d]]=fractions(prompt);
      assert.equal(b,d);
      return (a+c)+'/'+b;
    }
    case 'G3FUNIT': {
      const [[n,d],[part,unit]]=fractions(prompt);
      assert.equal(part,1);assert.equal(unit,d);
      return String(n);
    }
    case 'G3FWHOLE': {
      if(!prompt.includes('\n')){const [,d,n]=integers(prompt);return n+'/'+d;}
      const [stem,other,target]=prompt.split('\n');
      const name=/、(.+)全体の 何分の/.exec(stem)[1];
      assert.ok(target.startsWith(name+'　'));
      assert.ok(other.startsWith('もう一方'));
      return glyphs(target,'■')+'/'+(glyphs(target,'■')+glyphs(target,'□'));
    }
    case 'G3BAR': {
      const [stem,left,right]=prompt.split('\n');
      const scale=Number(/■1こ分は (\d+)/.exec(stem)[1]);
      const a=scale*glyphs(left,'■'),b=scale*glyphs(right,'■');
      return String(stem.includes('合計')?a+b:Math.max(a,b)-Math.min(a,b));
    }
    case 'G3DMEAN': {
      const parts=prompt.split('\n');
      const n=parts.length>1?glyphs(parts[1],'■'):Number(/その (\d+)つ分/.exec(parts[0])[1]);
      if(parts.length>1)assert.equal(glyphs(parts[1],'■')+glyphs(parts[1],'□'),10);
      return '0.'+n;
    }
    case 'G3DUNIT': {
      const [_,one,tenth]=/(\d+)\.(\d)/.exec(prompt);
      return String(10*Number(one)+Number(tenth));
    }
    case 'G3CLASS': {
      const [stem,tokens]=prompt.split('\n');
      const who=/。([^。]+)の 札は 何まいですか。$/.exec(stem)[1];
      const marks=tokens.split(/\s+/);
      return String(marks.reduce((n,token)=>n+Number(token===who),0));
    }
    case 'G3FCMP': {
      const [[a,b],[c,d]]=fractions(prompt);
      return a*d>b*c?a+'/'+b:c+'/'+d;
    }
    case 'G3CIRCLE': {
      const first=/^(.*?)(半径|直径)[^。]*?(\d+) cm/.exec(prompt);
      return String(first[2]==='半径'?Number(first[3])*2:Number(first[3])/2);
    }
    case 'G3MAN': {
      const [high,low]=integers(prompt);
      return String(high).concat(String(low).padStart(4,'0'));
    }
    case 'G3MCOL': {
      const quantities=integers(prompt);
      if(prompt.includes('箱')) assert.equal(quantities.shift(),1);
      assert.equal(quantities.length,2);
      const [per,groups]=quantities;
      return String(BigInt(per)*BigInt(groups));
    }
    case 'G3DECOP': {
      const values=prompt.match(/\d+(?:\.\d+)?/g);
      assert.equal(values.length,2);
      const [a,b]=values.map(text=>{
        const [whole,tenth='0']=text.split('.');
        return BigInt(whole+tenth);
      });
      const delta=/＋|合計/.test(prompt)?a+b:a-b;
      return String(delta/10n)+'.'+String(delta%10n);
    }
    default: throw Error('unvalidated family '+code);
  }
}

test('grade three extends the 44 confirmed families with unique, active targets and links',()=>{
  assert.equal(base.families.length,44);
  assert.equal(families.length,12);
  assert.equal(augmented.families.length,56);
  assert.equal(augmented.families.reduce((n,f)=>n+f.items.length,0),392);
  assert.deepEqual(augmented.families.slice(0,44),base.families);
  assert.throws(()=>withGrade3(original,[...families,families[0]]),/Duplicate checkup family/);
  const gaps=new Set(coverage(base,schema,pack).map(r=>r.id));
  const covered=coverage(augmented,schema,pack,{all:true});
  assert.equal(covered.length,260);
  assert.equal(covered.filter(r=>r.evidence==='family-target').length,56);
  assert.equal(covered.filter(r=>r.evidence==='contrast-only').length,1);
  assert.equal(covered.filter(r=>r.evidence==='no-item').length,203);
  const active=new Set(schema.nodes.filter(n=>n.active&&n.kind==='concept').map(n=>n.id));
  for(const f of families){
    assert.ok(gaps.delete(f.target),f.target);
    assert.ok(active.has(f.target),f.target);
    assert.ok(active.has(f.related),f.related);
    assert.equal(pack.topics[f.topic]?.owner,f.target);
    assert.equal(pack.topics[f.topic]?.grade,3);
    if (!f.stage) continue;
    const matches=([route,,...topics])=>route===f.stage&&topics.includes(f.topic);
    if(lessonRegistry)assert.ok(lessonRegistry.exerciseSteps.some(matches),f.stage);
    const visibleStages=registry.steps.filter(([route])=>route===f.stage);
    if(visibleStages.length)assert.ok(visibleStages.some(matches),f.stage);
  }
});

test('84 authored prompts produce the exact intended answer and no option duplicates or unstated units',()=>{
  const ids=new Set(base.families.flatMap(f=>f.items.map(q=>q.id)));
  const prompts=new Set(base.families.flatMap(f=>f.items.map(q=>q.prompt)));
  for(const f of families){
    assert.deepEqual(f.items.map(q=>q.role),roles);
    assert.equal(new Set(f.items.map(q=>q.context)).size,7);
    for(const q of f.items){
      assert.ok(!ids.has(q.id)&&!prompts.has(q.prompt),q.id);
      ids.add(q.id);prompts.add(q.prompt);
      assert.equal(q.target,f.target);
      assert.equal(q.scope,'focus');
      assert.ok(engine.equalValue(oracleFromPrompt(f.code,q.prompt),q.answer),q.id);
      const [n,d]=engine.oracle(q);
      assert.ok(n>=0n&&d>0n&&engine.equalValue(n+'/'+d,q.answer),q.id);
      if(q.choices){
        assert.ok(q.choices.some(c=>engine.equalValue(q.answer,c)),q.id);
        q.choices.forEach((c,i)=>q.choices.slice(i+1).forEach(other=>assert.ok(!engine.equalValue(c,other),q.id)));
        for(const v of Object.values(q.predictions))assert.ok(q.choices.some(c=>engine.equalValue(c,v)),q.id);
      }
      assert.ok(!Object.hasOwn(q,'seconds')&&!Object.hasOwn(q,'timeLimit'),q.id);
    }
    const fresh=f.items.slice(4);
    assert.equal(fresh.length,3);
    assert.ok(!engine.equalValue(fresh[0].answer,fresh[1].answer),f.code);
    for(const q of fresh){
      assert.deepEqual(q.predictions,{});
      assert.ok(!f.items.slice(0,4).some(previous=>previous.context===q.context||
        previous.oracle===q.oracle&&JSON.stringify(previous.args)===JSON.stringify(q.args)),q.id);
    }
  }
});

function replay(bank=augmented){
  let state=engine.create();
  return {
    act(action,args={},at=now){state=engine.transition(bank,state,action,{revision:state.revision,...args},at);},
    get state(){return state;},
    get question(){return engine.current(bank,state);},
  };
}
test('each proposed error rule can be contradicted, and the paired probes distinguish the two rules',()=>{
  for(const f of families){
    const anchor=f.items[0],probe=f.items.slice(1,3),replicate=f.items[3];
    assert.ok(probe.some(q=>!engine.equalValue(q.predictions.H1,q.predictions.H2)),f.code);
    for(const key of ['H1','H2']){
      const wrong=anchor.predictions[key];
      assert.ok(!engine.equalValue(wrong,anchor.answer),f.code+'/'+key);
      assert.ok(probe.some(q=>!engine.equalValue(q.predictions[key],q.answer)),f.code+'/'+key);
      const q=engine.chooseProbe(f,wrong);
      assert.ok(!engine.equalValue(q.predictions[key],q.answer)||
        !engine.equalValue(replicate.predictions[key],replicate.answer),f.code+'/'+key);
      const r=replay();r.act('start',{code:f.code});r.act('answer',{value:wrong});
      assert.equal(r.question?.id,q.id);
      r.act('answer',{value:q.answer});
      assert.equal(r.question?.role,'replicate');
      r.act('answer',{value:replicate.answer});
      const report=engine.observation(augmented,r.state,f.code,now);
      assert.equal(report.status,'more',f.code);
    }
  }
});

test('first attempt classification and probe choice are unchanged by elapsed response time',()=>{
  for(const f of families){
    const fast=replay(),slow=replay(),wrong=f.items[0].predictions.H1;
    fast.act('start',{code:f.code},now);
    slow.act('start',{code:f.code},now);
    fast.act('answer',{value:wrong},now+1);
    slow.act('answer',{value:wrong},now+3_600_000);
    assert.equal(fast.question.id,slow.question.id,f.code);
    const [af,as]=[fast,slow].map(r=>r.state.answers[0]);
    const {at:ignoreFast,...a}=af,{at:ignoreSlow,...b}=as;
    assert.deepEqual(a,b,f.code);
  }
});

test('all 12 families keep supported work, two different new contexts and later review separate',()=>{
  for(const f of families){
    const r=replay();
    r.act('start',{code:f.code});
    r.act('answer',{value:r.question.answer,reason:'support'});
    const supported=engine.observation(augmented,r.state,f.code,now);
    assert.equal(supported.supportCorrect,1,f.code);
    assert.equal(supported.status,'supported',f.code);
    r.act('practice',{code:f.code});
    r.act('external');r.act('independent');
    const first=r.question;
    assert.equal(first.role,'independent');
    r.act('answer',{value:first.answer});
    assert.equal(r.question.role,'transfer');
    assert.notEqual(r.question.context,first.context);
    const transfer=r.question;
    r.act('answer',{value:transfer.answer});
    assert.equal(engine.observation(augmented,r.state,f.code,now).status,'independent');
    const due=now+2*engine.DAY;
    assert.equal(engine.observation(augmented,r.state,f.code,due-1).canDelay,false);
    assert.equal(engine.observation(augmented,r.state,f.code,due).canDelay,true);
    r.act('delayed',{code:f.code},due);
    assert.equal(r.question.role,'delayed');
    assert.notEqual(r.question.context,first.context);
    assert.notEqual(r.question.context,transfer.context);
    r.act('answer',{value:r.question.answer},due);
    assert.equal(engine.observation(augmented,r.state,f.code,due).status,'delayed');
  }
});

test('the 12-item cap and held answers still work with all 56 families',()=>{
  const r=replay();
  r.act('start',{grade:6});
  while(r.question)r.act('answer',{value:r.question.answer});
  assert.ok(r.state.answers.length>0&&r.state.answers.length<=12);
  assert.equal(r.state.answers.length+r.state.queue.length+(r.state.routing.deferred?.length||0),56);
  r.act('survey',{includeLower:true});
  assert.ok(r.question);
  r.act('answer',{reason:'skip'});
  assert.equal(r.state.answers.at(-1).result,'held');
});
