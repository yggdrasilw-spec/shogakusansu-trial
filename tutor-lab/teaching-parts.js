// sonohoka 91042e91d306707e1f5e31710f1f0a06f66cc294
// dot-kazoe-finger.getLocalDots (single rows), 1000_dots.updatePlaceValue,
// 1nen_first_kazu_gainen.cmp/ten. No game controls, storage, or network.
function getLocalDots(count, pattern, r) {
  const pts = [];
  const step = r * 2.5; // ドット間隔

  if (pattern === 'horizontal') {
    for (let i = 0; i < count; i++)
      pts.push([(i - (count - 1) / 2) * step, 0]);

  } else if (pattern === 'vertical') {
    for (let i = 0; i < count; i++)
      pts.push([0, (i - (count - 1) / 2) * step]);

  } else if (pattern === 'diagonal') {
    // 右肩上がり斜め列
    for (let i = 0; i < count; i++)
      pts.push([(i - (count - 1) / 2) * step * 0.85, (i - (count - 1) / 2) * step * -0.85]);
  }
  return pts
}
function readTens(value){
  const tens = Math.floor((value % 100) / 10);
    const ones = value % 10;
  return {tens,ones}
}
function pairCounts(p){const na=p.a[1],nb=p.b[1],need=Math.min(na,nb),d=na-nb; return {na,nb,need,d}}
const splitTen=a=>[a,10-a]
// app-61 groupDots, groups, tape. Adapt rendering callbacks only.
function equalRows(nGroups,nEach){
  const groupDots=n=>Array.from({length:n},(_,i)=>i)
  return Array.from({length:nGroups},()=>groupDots(nEach))
}
function tapeLayout(segments){
  const w=180,x0=35,y=82,total=x0*2+w*segments;
  return Array.from({length:segments},(_,i)=>({x:(x0+i*w+w/2)*400/total,width:w*400/total}))
}
