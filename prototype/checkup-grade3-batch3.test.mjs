import assert from 'node:assert/strict';
import fs from 'node:fs';
import {test} from 'node:test';
import * as engine from './checkup/engine.mjs';
import {withCheckupBatches,grade3BatchFiles} from './checkup/batches.mjs';
import {verifyGrade3Batch} from './checkup-grade3-batch-validation.mjs';

// Prompt-based recalculation from the author validation.
function integers(text){return [...text.matchAll(/\d+/g)].map(m=>BigInt(m[0]));}
function indexed(text){return [...text.matchAll(/^(\d+)：(.+)$/gm)];}
function singleChoice(text,matching) {
  const options=indexed(text);
  assert.ok(options.length>=2);
  const correct=options.filter(([,index,option])=>matching(option));
  assert.equal(correct.length,1,text);
  return correct[0][1];
}
const unitMagnitude={mm:1n,cm:10n,m:1000n,km:1000000n,g:1n,kg:1000n};
function answerFromPrompt(code,text) {
  const values=integers(text);
  const [a,b,c]=values;
  switch(code){
    case 'G3B3UNDO': {
      for(let candidate=0n;candidate<=100n;candidate++){
        if(candidate+a-b===c)return String(candidate);
      }
      throw new Error('cannot reconstruct start');
    }
    case 'G3B3EXPR': {
      const increasing=text.includes('ふえた 数');
      const pattern=new RegExp('^'+a+(increasing?' ＋ ':' − ')+b+' ＝ □$');
      return singleChoice(text,option=>pattern.test(option));
    }
    case 'G3B3MODEL': {
      const [ones,groups]=text.match(/(\d+) × (\d+)/).slice(1).map(BigInt);
      const options=indexed(text);
      const split=options.map(([,index,option])=>{
        const [size,count]=integers(option);
        if(option.startsWith('同じ '))return {index,packs:Array(Number(count)).fill(size)};
        if(option.includes('によって'))return {index,packs:integers(option)};
        return {index,packs:[size]};
      });
      const correct=split.filter(({packs})=>packs.length===Number(groups)&&packs.every(value=>value===ones));
      assert.equal(correct.length,1,text);
      const unequal=split.find(({packs})=>packs.length>1&&!packs.every(value=>value===ones));
      assert.equal(unequal.packs.reduce((sum,value)=>sum+value,0n),ones*groups);
      return correct[0].index;
    }
    case 'G3B3BARMAKE': {
      const amount=BigInt(text.match(/：(\d+)こ/)[1]);
      const step=BigInt(text.match(/1目もり分は (\d+)こ/)[1]);
      assert.equal(amount%step,0n);
      return String(amount/step);
    }
    case 'G3B3BARREAD': {
      const unit=BigInt(text.match(/一つが (\d+)こ/)[1]);
      const marks=[...text.split('\n')[1]].filter(mark=>mark==='■');
      return String(marks.reduce(sum=>sum+unit,0n));
    }
    case 'G3B3BARSCALE':
    case 'G3B3TICKS': {
      const marks=text.split('\n')[2].split(' ');
      assert.ok(marks.length>=2);
      const gaps=BigInt(marks.length-1);
      assert.ok(b>a&&(b-a)%gaps===0n);
      const step=(b-a)/gaps;
      if(code==='G3B3BARSCALE'){
        assert.ok(marks.every(mark=>mark==='│'));
        return String(step);
      }
      const from=marks.indexOf('A'),to=marks.indexOf('B');
      assert.ok(from>=0&&to>from&&marks.lastIndexOf('A')===from&&marks.lastIndexOf('B')===to);
      const positions=marks.map((_,index)=>a+BigInt(index)*step);
      return String(positions[to]-positions[from]);
    }
    case 'G3B3SPHERE':
      return singleChoice(text,option=>option.endsWith('／どの向きからも 円'));
    case 'G3B3KILO': {
      const matches=[...text.matchAll(/(\d+) (kg|km|g|m) /g)];
      assert.equal(matches.length,2);
      const amounts=matches.map(([,value,unit])=>BigInt(value)*unitMagnitude[unit]);
      assert.equal(amounts[0]%amounts[1],0n);
      return String(amounts[0]/amounts[1]);
    }
    case 'G3B3METRIC': {
      const [,count,from,to]=text.match(/(\d+) (kg|km|cm|m) は 何 (g|mm|cm|m) /);
      const magnitude=BigInt(count)*unitMagnitude[from];
      assert.equal(magnitude%unitMagnitude[to],0n);
      return String(magnitude/unitMagnitude[to]);
    }
    case 'G3B3SEC': {
      assert.ok(b>=0n&&b<60n);
      let elapsed=b;
      for(let minute=0n;minute<a;minute++)elapsed+=60n;
      return String(elapsed);
    }
    case 'G3B3OKU':
      assert.ok(b>=0n&&b<10000n);
      return String(BigInt(String(a)+String(b).padStart(4,'0')));
    case 'G3B3BIGCALC':
      return String(/＋|あわせて/.test(text)?a+b:a-b);
    case 'G3B3CHECK': {
      assert.ok(c>=0n&&c<a);
      let count=c;
      for(let group=0n;group<b;group++)count+=a;
      return String(count);
    }
    case 'G3B3DIST': {
      let left=0n,right=0n;
      for(let pack=0n;pack<c;pack++){left+=a;right+=b;}
      return String(left+right);
    }
    case 'G3B3EST': {
      const lower=a-a%10n,upper=lower+10n;
      assert.notEqual(a-lower,upper-a);
      return String((a-lower<upper-a?lower:upper)*b);
    }
    case 'G3B3REL':
      assert.equal(a%b,0n);
      return String(a/b);
    case 'G3B3TAPE': {
      assert.match(text,/\n［.+｜.+］\n/);
      assert.ok(a>b);
      return String(a-b);
    }
    default: throw new Error('unknown family '+code);
  }
}


verifyGrade3Batch(3,{added:18,families:92,grade3:46},answerFromPrompt);

test('a paused batch-two diagnostic resumes after batch three is installed',()=>{
  const read=file=>JSON.parse(fs.readFileSync(new URL('./checkup/'+file,import.meta.url),'utf8'));
  const original=read('bank.json');
  const batches=grade3BatchFiles.map(read);
  const previous=withCheckupBatches(original,batches.slice(0,2));
  const next=withCheckupBatches(original,batches);
  const first=engine.transition(previous,engine.create(),'start',{code:'G3B2SCALE',revision:0});
  const paused=engine.transition(previous,first,'pause',{revision:first.revision});
  const resumed=engine.transition(next,JSON.parse(JSON.stringify(paused)),'resume',{revision:paused.revision});
  assert.equal(engine.current(next,resumed).id,'G3B2SCALE-1');
  assert.deepEqual(resumed.answers,paused.answers);
  assert.deepEqual(resumed.seen,paused.seen);
});
