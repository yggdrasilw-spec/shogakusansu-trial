import {diagramFor} from './diagram-data.mjs';

const ns='http://www.w3.org/2000/svg';
const ink='#20384b', accent='#136c7c', pale='#dbe9ed', grid='#a5b6bd';
const svgNode=(name,attrs={},text)=>{
  const node=document.createElementNS(ns,name);
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  if(text!==undefined)node.textContent=text;
  return node;
};
function canvas(height,label){
  const svg=svgNode('svg',{viewBox:'0 0 300 '+height,role:'img','aria-label':label,
    width:300,height,style:'display:block;width:100%;max-width:410px;height:auto;margin:.35rem 0 1rem;font:15px system-ui;color:'+ink});
  const line=(x1,y1,x2,y2,stroke=ink,extra={})=>svg.append(svgNode('line',{x1,y1,x2,y2,stroke,...extra}));
  const rect=(x,y,width,height,fill=pale)=>svg.append(svgNode('rect',{x,y,width,height,fill,stroke:ink}));
  const text=(x,y,value,anchor='middle')=>svg.append(svgNode('text',{x,y,'text-anchor':anchor,fill:ink},value));
  const dot=(cx,cy,r=4,fill=accent)=>svg.append(svgNode('circle',{cx,cy,r,fill,stroke:ink}));
  return {svg,line,rect,text,dot};
}

function lineGraph(d){
  const names=d.series.length===2?['1組','2組']:[''];
  const desc=d.series.map((points,i)=>names[i]+' '+points.map(([x,y])=>d.labels[x]+' '+y).join('、')).join('。');
  const step=20, bottom=29+(d.ticks.length-1)*step;
  const {svg,line,text,dot}=canvas(bottom+37,(d.type==='points'?'点のグラフ':'折れ線グラフ')+'。'+d.unit+'。'+desc);
  const x=i=>68+100*i,y=n=>bottom-(n-d.ticks[0])*step/(d.ticks[1]-d.ticks[0]);
  if(d.unit)text(25,16,d.unit);
  for(const n of d.ticks){line(46,y(n),283,y(n),grid);text(38,y(n)+5,n,'end');}
  d.labels.forEach((label,i)=>{line(x(i),29,x(i),bottom,grid);text(x(i),bottom+24,label);});
  d.series.forEach((points,i)=>{
    if(d.type==='line')for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[c,e]=points[j];
      line(x(a),y(b),x(c),y(e),i?ink:accent,{'stroke-width':2.5,...(i?{'stroke-dasharray':'5 4'}:{})});
    }
    points.forEach(([a,b])=>{
      dot(x(a),y(b),i?4:5,i?'#fff':accent);
      if(i&&d.series[0].some(([first,value])=>first===a&&value===b))dot(x(a),y(b),1.5);
    });
  });
  return svg;
}
function bars(d){
  if(d.unitPerTick){
    const value=d.rows[0][1][0], marks=Math.max(8,value+1);
    const {svg,line,rect,text}=canvas(86,'棒グラフ。1目盛りは '+d.unitPerTick+'こ。棒は0から、'+value+'つ目の目盛りまで。');
    const x=i=>30+240*i/marks;
    rect(x(0),12,x(value)-x(0),24,accent);
    line(x(0),43,x(marks),43);
    for(let i=0;i<=marks;i++)line(x(i),39,x(i),50);
    text(x(0),67,'0');
    text(78,70,'1目盛り '+d.unitPerTick+'こ','start');
    return svg;
  }
  const max=Math.max(1,...d.rows.flatMap(([,values])=>values));
  const desc=d.rows.map(([n,values])=>(n?'選択肢'+n+'、':'')+values.map((v,i)=>(values.length===1?'棒':['A','B'][i])+'、'+(v?Array(v).fill('区画').join('、'):'棒なし')).join('、')).join('。');
  const {svg,line,rect,text}=canvas(22+d.rows.length*77,'棒グラフ。'+desc);
  const dx=230/max;
  d.rows.forEach(([n,values],j)=>{
    const y=18+j*77;
    if(n)text(8,y,n,'start');
    values.forEach((v,i)=>{
      const top=y+i*24;
      text(28,top+15,values.length===1?'0':['A','B'][i]);
      line(52,top+18,282,top+18,grid);
      for(let k=0;k<v;k++)rect(52+k*dx,top,dx,18,accent);
      if(!v)line(52,top,52,top+18);
    });
  });
  return svg;
}
function scale(d){
  const {svg,line,rect,text}=canvas(d.vertical?226:91,'目盛。端は'+d.bounds.join('と')+'。'+d.marks.map(m=>m==='│'?'線':m).join('、'));
  const interval=d.marks.length-1;
  if(d.vertical){
    const y=i=>193-i*161/interval;
    line(117,y(0),117,y(interval));
    d.marks.forEach((_,i)=>line(117,y(i),140,y(i)));
    text(153,y(0)+5,d.bounds[0],'start');text(153,y(interval)+5,d.bounds[1],'start');
  }else{
    const x=i=>33+234*i/interval;
    line(x(0),45,x(interval),45);
    if(d.type==='ruler'){
      const a=d.marks.indexOf('A'),b=d.marks.indexOf('B');
      rect(x(a),10,x(b)-x(a),13,accent);
    }
    d.marks.forEach((m,i)=>{line(x(i),35,x(i),55);if(m!=='│')text(x(i),72,m);});
    text(x(0),86,d.bounds[0]);text(x(interval),86,d.bounds[1]);
  }
  return svg;
}
function strips(d){
  if(d.type==='tape'){
    const {svg,line,rect,text}=canvas(87,'テープ図。'+d.total+'。左は'+d.labels[0]+'、右は'+d.labels[1]+'。');
    const divide=16+268*(d.leftKnown?d.known:d.whole-d.known)/d.whole;
    text(150,18,d.total);
    line(16,26,284,26);line(16,26,16,32);line(284,26,284,32);
    rect(16,39,divide-16,31);rect(divide,39,284-divide,31,'#fff');
    text((16+divide)/2,60,d.labels[0]);text((divide+284)/2,60,d.labels[1]);return svg;
  }
  const max=Math.max(...d.rows.map(([,s])=>s.length));
  const {svg,rect,text}=canvas(d.rows.length*45+4,'帯。'+d.rows.map(([n,s])=>n+' '+[...s].map(c=>c==='■'?'ぬったます':'白います').join('、')).join('。'));
  const dx=Math.min(29,264/max);
  d.rows.forEach(([label,values],i)=>{
    if(label)text(12,15+i*45,label,'start');
    [...values].forEach((c,j)=>rect(12+j*dx,19+i*45,dx,18,c==='■'?accent:'#fff'));
  });
  return svg;
}
function composition(d){
  const names=d.parts?.map(p=>p.label+(d.parts.length>1?' 全体 '+p.total+'人、徒歩 '+(100*p.ratio).toFixed(0)+'%':''));
  const label=d.type==='percent'?d.label+'は目盛 '+d.start+'% から '+d.end+'%':'割合の図。'+names.join('。');
  const {svg,line,rect,text}=canvas(d.type==='percent'?90:d.pie?135:d.parts.length*54+15,label);
  const x=p=>18+264*p;
  if(d.type==='percent'){
    rect(x(0),30,264,30);rect(x(d.start/100),30,x(d.end/100)-x(d.start/100),30,accent);
    text((x(d.start/100)+x(d.end/100))/2,20,d.label);
    const steps=[...new Set([0,25,50,75,100,d.start,d.end])].sort((a,b)=>a-b);
    for(const n of steps)line(x(n/100),60,x(n/100),66);
    // Close labels would overlap on a phone. Only the endpoints shown in the text need numbers.
    const ends=[...new Set([d.start,d.end,0,100])];
    ends.forEach((n,i)=>{if(!ends.slice(0,i).some(m=>Math.abs(n-m)<12))text(x(n/100),84,n+'%');});
  }else if(d.pie){
    d.parts.forEach((p,i)=>{
      const cx=78+144*i,cy=68,r=40,a=-Math.PI/2+p.ratio*2*Math.PI;
      svg.append(svgNode('circle',{cx,cy,r,fill:pale,stroke:ink}));
      svg.append(svgNode('path',{d:'M '+cx+' '+cy+' V '+(cy-r)+' A '+r+' '+r+' 0 '+(p.ratio>.5?1:0)+' 1 '+(cx+r*Math.cos(a))+' '+(cy+r*Math.sin(a))+' Z',fill:accent,stroke:ink}));
      text(cx,19,p.label+'（'+p.total+'人）');
    });
    rect(72,118,15,12,accent);text(93,129,'徒歩','start');rect(153,118,15,12,pale);text(174,129,'その他','start');
  }else{
    d.parts.forEach((p,i)=>{
      const y=24+i*54;
      text(18,y-4,p.label+(d.parts.length>1?'（全体 '+p.total+'人）':''),'start');
      if(d.parts.length>1)text(x(1),y-4,'100%','end');
      rect(x(0),y,264,22);rect(x(0),y,264*p.ratio,22,accent);
    });
    if(d.parts.length>1){rect(72,108,15,12,accent);text(93,120,'徒歩','start');rect(153,108,15,12,pale);text(174,120,'その他','start');}
  }
  return svg;
}
function dots(d){
  const max=Math.max(...d.rows.map(([,count])=>count));
  const base=26+max*20;
  const upTo=Math.max(...d.rows.map(([value])=>value));
  const from=Math.min(...d.rows.map(([value])=>value));
  const {svg,line,text,dot}=canvas(base+28,'ドットプロット。'+d.rows.map(([n,c])=>n+'：'+Array(c).fill('点').join('、')).join('。'));
  const x=v=>from===upTo?150:18+264*(v-from)/(upTo-from);
  line(18,base,282,base);
  for(let i=from;i<=upTo;i++){line(x(i),base,x(i),base+4);text(x(i),base+20,i);}
  for(const [v,n] of d.rows)for(let i=0;i<n;i++)dot(x(v),base-12-20*i);
  return svg;
}

export function renderQuestionDiagram(q){
  const fig=diagramFor(q);
  if(!fig)return {prompt:q.prompt,svg:null};
  const {data:d,prompt}=fig;
  const renderers={line:lineGraph,points:lineGraph,bar:bars,scale,ruler:scale,tape:strips,blocks:strips,
    percent:composition,composition,dots};
  return {prompt,svg:renderers[d.type](d)};
}
