// CapacityData @ bd1b80aad1e05b464d043fe644de16453c9126d0
// app-8 mlDigits, app-36 unit exchange, app-129 handleStandardOrZeroStep @ 91042e91d306707e1f5e31710f1f0a06f66cc294
const vesselMath=(()=>{
  const shapes = [
    { width: 20, wall: 116 },
    { width: 64, wall: 76 },
    { width: 44, wall: 86 },
  ];
  const common = { width: 46.8, wall: 70 };
  const height = (cups, width) => 234 * cups / width;
  const more = q => q[0] === q[1] ? "same" : q[0] > q[1] ? "0" : "1";
  return {shapes,common,height,more}
})()
function mlDigits(ml) {
        const thou = Math.floor(ml / 1000);
        const rest = ml % 1000;
        return [thou, Math.floor(rest / 100), Math.floor((rest % 100) / 10), rest % 10];
    }
function litreParts(resVal){
  let ansL = Math.floor(resVal / 10);
                let ansDl = resVal % 10;
  return [ansL,ansDl]
}
function readingMean(values){
  const p={values,zeroIndex:values.indexOf(null)},skipZero=p.zeroIndex!==-1
  const validValues = skipZero
        ? p.values.filter((_, idx) => idx !== p.zeroIndex)
        : p.values;
      const sum = Math.round(validValues.reduce((a, b) => a + b, 0) * 100) / 100;
      const avg = Math.round((sum / validValues.length) * 100) / 100;
  return {sum,avg,n:validValues.length}
}
