import assert from 'node:assert/strict';
import {verifyGrade3Batch} from './checkup-grade3-batch-validation.mjs';

// Prompt-based recalculation from the author validation.
function integers(text){return [...text.matchAll(/\d+/g)].map(m=>Number(m[0]));}
function valuesWithUnit(text,unit){
  return [...text.matchAll(new RegExp('(\\d+) '+unit+'(?=[ 、にとで]|$|\\n)','g'))].map(m=>BigInt(m[1]));
}
function answerFromPrompt(code,text) {
  switch(code){
    case 'G3B2ANG': {
      const options=[...text.matchAll(/^([12])：→ と ([↗↑↖↘↓↙])/gm)];
      assert.equal(options.length,2);
      const x=symbol=>'↖↙'.includes(symbol)?-1:'↑↓'.includes(symbol)?0:1;
      assert.notEqual(x(options[0][2]),x(options[1][2]));
      return x(options[0][2])<x(options[1][2])?options[0][1]:options[1][1];
    }
    case 'G3B2SCALE': {
      const [limits,strip]=text.split('\n').slice(1,3);
      const [left,right]=valuesWithUnit(limits,'g');
      const marks=strip.split(' ');
      const index=marks.indexOf('▲');
      assert.ok(index>0&&index<marks.length-1);
      assert.equal(marks.filter(mark=>mark==='▲').length,1);
      assert.ok(marks.every(mark=>mark==='│'||mark==='▲'));
      const gaps=BigInt(marks.length-1);
      assert.equal((right-left)%gaps,0n);
      return String(left+(right-left)/gaps*BigInt(index));
    }
    case 'G3B2INV': {
      const [a,b]=integers(text).map(BigInt);
      const [total,group]=text.includes('×')?[b,a]:[a,b];
      assert.ok(total>group&&total%group===0n);
      let filled=0n, count=0n;
      while(filled<total){filled+=group;count++;}
      return String(count);
    }
    case 'G3B2SORO': {
      const beads=[...text.matchAll(/^[十一]の 位：([●○])　([●○]{4})$/gm)];
      assert.equal(beads.length,2);
      return String(Number(beads.map(([,top,bottom])=>
        (top==='●'?5:0)+[...bottom].filter(b=>b==='●').length).join('')));
    }
    case 'G3B2BOX': {
      const match=text.match(/□ ([＋−]) (\d+) ＝ (\d+)/);
      assert.ok(match);
      const [,sign,operand,value]=match;
      for(let candidate=0n;candidate<=100n;candidate++){
        if((sign==='＋'?candidate+BigInt(operand):candidate-BigInt(operand))===BigInt(value)){
          return String(candidate);
        }
      }
      throw new Error('no solution');
    }
    case 'G3B2REL': {
      const [a,b]=integers(text).map(BigInt);
      assert.ok(a>0n&&b>=a&&b%a===0n);
      let count=0n;
      for(let value=0n;value<b;value+=a)count++;
      return String(count);
    }
    case 'G3B2TENTH': {
      const numerator=BigInt(text.match(/10分の (\d+)/)[1]);
      assert.ok(numerator>=0n&&numerator<=10n);
      return numerator/10n+'.'+numerator%10n;
    }
    case 'G3B2TRI': {
      const sides=valuesWithUnit(text,'cm').sort((a,b)=>Number(a-b));
      assert.equal(sides.length,3);
      const [a,b,c]=sides;
      assert.ok(a>0n&&a+b>c);
      return a===c?'3':a===b||b===c?'2':'1';
    }
    case 'G3B2ELAP': {
      const [h,m,k,n]=integers(text);
      assert.ok(0<=m&&m<60&&0<=n&&n<60&&0<h&&h<=k&&k<12);
      let hours=h,minutes=m,count=0;
      while(hours<k||minutes<n){
        count++;minutes++;
        if(minutes===60){minutes=0;hours++;}
      }
      assert.ok(count>0);
      return String(count);
    }
    case 'G3B2REM': {
      const [people,space]=integers(text).map(BigInt);
      assert.ok(people>0n&&space>0n);
      let filled=0n, groups=0n;
      while(filled<people){groups++;filled+=space;}
      return String(groups);
    }
    case 'G3B2KM':
    case 'G3B2GKG': {
      const [whole,part]=integers(text).map(BigInt);
      assert.ok(part>=0n&&part<1000n);
      if(text.includes('□')){
        assert.ok(whole>part&&(whole-part)%1000n===0n);
        return String((whole-part)/1000n);
      }
      return String(whole*1000n+part);
    }
    default: throw new Error('unknown family '+code);
  }
}


verifyGrade3Batch(2,{added:12,families:74,grade3:28},answerFromPrompt);
