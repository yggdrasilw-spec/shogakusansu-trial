import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {bank} from './catalog.mjs';
import {portfolio,portfolioGuide,beginCheck} from './island-model.mjs';
import {childPilot} from './choice-flow.mjs';
import {days} from './engine.mjs';
const path=f=>new URL(f,import.meta.url);
const read=f=>readFileSync(path(f),'utf8').replaceAll('\r','').trimEnd();
const parse=f=>read(f).split('\n').slice(1).map(line=>line.split('\t'));
const graph=JSON.parse(read('catalog.json')).graph;
const links=JSON.parse(read('island-links.json'));
const p=childPilot(bank,6,graph);
const t=1800000000000;
const evidence=parse('routes-evidence.tsv'),gaps=parse('routes-gaps.tsv');
const primary=new Set(evidence.filter(r=>r[10]==='回答別').map(r=>r[0]));
export function classify(c){
 const rows=evidence.filter(r=>r[0]===c);
 assert.equal(rows.length,2);
 const f=p.family(c),q=f.items[0],s=portfolio[c];
 for(const row of rows){
   assert.equal(row[1],f.target);assert.equal(row[4],q.id);
   assert.equal(row[7],q.predictions[row[6]]);
   const r=p.grade(q.id,row[7],'');
   assert.equal(row[9],r.kind==='correct'?'correct-overlap':r.matches.length>1?'shared':r.matches[0]===row[6]?'single':'unmatched');
 }
 if(!f.grade)return '学年外';
 if(rows.some(r=>r[9]==='correct-overlap'))return '正答と重なるため別形式を先に';
 if(rows.some(r=>r[9]==='shared'))return '同答のため中立に確認';
 if(primary.has(c))return '既存の回答別';
 if(s)return '例と回答別の見直しを追加';
 if(gaps.some(r=>r[0]===c&&!r[3]&&!r[4]))return '案内先の制作を先に';
 return '二つの想定応答は異なる・内容審査待ち'
}
export function auditPortfolio(){
 const result=new Map(),counts={};
 for(const f of bank.families){
   const c=f.code,label=classify(c);
   counts[label]=(counts[label]||0)+1;
   if(!primary.has(c)){
     const rows=evidence.filter(r=>r[0]===c);
     const display=i=>[rows[i][7],rows[i][9]].join(' / ');
     result.set(c,[c,f.target,f.topic,rows[0][3],rows[0][4],display(0),display(1),label])
   }
 }
 assert.equal(primary.size,42);assert.equal(result.size,218);
 const ledger=['系列\t概念ID\ttopic\t代表の観点\t代表ID\tH1応答と照合\tH2応答と照合\t次の扱い',...[...result.values()].map(r=>r.join('\t'))].join('\n');
 const goal=parse('portfolio-goals.tsv');
 const goalsById=new Map(goal.map(r=>[r[0],r]));
 for(const [c,target,topic] of gaps){
   assert.deepEqual(goalsById.get(c)?.slice(0,3),[c,target,topic]);
 }
 assert.equal(goal.length,61);
 const visited=new Set();
 for(const [c,target,topic,,,added,lane,objective,url,how,decision] of goal){
   const s=portfolio[c];
   assert.equal(target,p.family(c).target);assert.equal(topic,p.family(c).topic);
   assert.ok(objective.length>20&&lane.length>0,c);
   assert.equal(decision,classify(c));
   if(!s){assert.equal(url+how,'');continue}
   assert.equal(url,'https://yggdrasilw-spec.github.io/sonohoka/'+s.file);
   assert.equal(how,s.how);
   assert.ok(/^([a-z0-9_-]+\/)?[a-z0-9_-]+\.html$/.test(s.file));
   visited.add(c);
   const f=p.family(c),q=f.items[0],entry=links[c];
   assert.equal(s.id,q.id);assert.equal(s.edition,q.edition||0);
   assert.equal(s.topic,f.topic);assert.deepEqual(s.expected,Object.values(q.predictions));
   for(const [i,v] of s.expected.entries()){
     const a=p.start(true,'wide',t);
     const plan=(state=a,key='wrong')=>portfolioGuide(p,state,c,entry,key,t+3);
     assert.ok(!plan(a,'unknown').app);
     beginCheck(p,a,c,t);
     const r=p.answer(a,q.id,v,'',t+1);
     if(a.offer)p.decide(a,'later',t+2);
     assert.equal(r.kind,'wrong');
     const g=plan();
     assert.equal(g.app[0],url,c);
     if(c==='G5B4VOL'){
       assert.equal(g.watch,null);
       assert.ok(!g.relatedFilms.includes('morelayers'));
     }
     assert.equal(g.specific,r.matches.length===1,c);
     if(!primary.has(c))assert.equal(g.why,s.advice[i]||s.advice[0]);
     for(const patch of [{edition:-1},{part:true},{reason:'reading'},{reason:'input'},{kind:'held'},{kind:'correct'},{id:f.items[4].id}]){
       const copy=structuredClone(a);Object.assign(copy.log[0],patch);
       assert.ok(!plan(copy).app,c);
     }
     a.events.push({type:'visit',source:'map-open',via:'portfolio',c,offset:a.log.length,at:t+2});
     assert.deepEqual(plan(),g,c);
     a.events.push({type:'practice',source:'map-support',via:'portfolio',c,offset:a.log.length,at:t+3});
     assert.equal(plan(a,'help').route,'pair');assert.ok(!plan(a,'help').app);
     beginCheck(p,a,c,t+4);
     for(const dt of [5,6,days+8]){
       if(dt>days)beginCheck(p,a,c,t+dt);
       const task=p.plan(a,t+dt),item=p.q(task.id);
       assert.ok(!a.log.some(x=>x.id===item.id));
       assert.equal(item.target,target);
       assert.equal(task.stage,dt>days?'later':'repair');
       assert.equal(p.answer(a,item.id,item.answer,'',t+dt).kind,'correct');
     }
     assert.equal(a.log[0].kind,'wrong')
   }
 }
 assert.equal(visited.size,Object.keys(portfolio).length);
 return {counts,ledger}
}
import test from 'node:test';
test('61 goals and 218 reviews cover the pinned gaps, including 14 verified portfolio menus',()=>{
 const {counts,ledger}=auditPortfolio();
 if(process.argv.includes('--write'))writeFileSync(path('portfolio-review.tsv'),ledger+'\n');
 assert.equal(ledger,read('portfolio-review.tsv'));
 assert.equal(counts['既存の回答別'],42);
 assert.equal(counts['例と回答別の見直しを追加'],11);
 assert.equal(counts['同答のため中立に確認'],25);
 assert.equal(counts['正答と重なるため別形式を先に'],10)
});
