// Authored teaching assets. Regenerate with node extract-exchange.cjs --write.
// WrittenData.plan, sansu-hitotsuzutsu e83533c.
const paperPlan=(()=>{
  const digit = (n,i) => Math.floor(n / 10**i) % 10;
  const sum = p => p.op === "＋" ? p.a+p.b : p.a-p.b;
  const width = p => Math.max(...[p.a,p.b,sum(p)].map(n => String(n).length));
  const digits = (n,length) => Array.from({length},(_,i) => digit(n,i));

  // The board and the memo use the same transitions. Each exchange preserves the total.
  function plan(p) {
    const length = width(p), top = digits(p.a,length), bottom = digits(p.b,length);
    const add = p.op === "＋";
    const working = add ? top.map((n,i) => n+bottom[i]) : top.slice();
    const steps = [];
    function exchange(from,to,n,take) {
      const before = working.slice();
      working[from] -= n;
      working[to] += take;
      steps.push({type:"exchange",from,to,n,take,before,after:working.slice()});
      if (!add) steps.push({type:"memo",place:from,answer:working[from],role:"from",counts:working.slice()});
      steps.push({type:"memo",place:to,answer:add?1:working[to],role:add?"carry":"to",counts:working.slice()});
    }
    for (let i=0;i<length;i++) {
      if (add && working[i]>=10) exchange(i,i+1,10,1);
      if (!add && working[i]<bottom[i]) {
        let donor = i+1;
        while (working[donor] === 0) donor++;
        for (;donor>i;donor--) exchange(donor,donor-1,1,10);
      }
      steps.push({type:"digit",place:i,answer:add?working[i]:working[i]-bottom[i],counts:working.slice()});
    }
    return steps;
  }
  return plan
})()
// kakezan.html buildTable, suji-ninshiki 8d1f63b. Column 0 is the leftmost cell.
function rowStart(currentCols,partial,row){
  const startCol = currentCols - partial.length - row;
  return startCol
}
