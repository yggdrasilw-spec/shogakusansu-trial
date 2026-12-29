import {bandDescription} from './refutation-items.mjs';
function bandDiagram(task){
  const {total,cuts,colors,chosen,example}=task;
  const marks=[0,...cuts,100],index=colors.indexOf(chosen);
  const {svg,line,rect,text}=canvas(example?177:127,bandDescription(task));
  const fill={赤:'#ffcfc8',青:'#bddfff',黄:'#ffedaa',緑:'#bceacf'};
  svg.style.fontSize='18px';
  const x=m=>25+2.5*m;
  text(150,23,total===null?'全体で 100％':'全体で '+total+' 人（100％）');
  [...colors].forEach((name,i)=>{
    const a=x(marks[i]),b=x(marks[i+1]);
    rect(a,38,b-a,42,fill[name]);
    text((a+b)/2,65,name);
  });
  for(const m of marks){
    line(x(m),80,x(m),90);
    text(x(m),111,m+'%');
  }
  if(example){
    const left=x(marks[index]),right=x(marks[index+1]);
    line(left,121,left,130);line(left,130,right,130);line(right,121,right,130);
    text((left+right)/2,155,chosen+'の幅 '+(marks[index+1]-marks[index])+'％');
  }
  return svg;
}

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
  const extra=d.pie&&d.parts.length===2?22:0;
  const {svg,line,rect,text}=canvas(d.type==='percent'?90:d.pie?135+extra:d.parts.length*54+15,label);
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
      const cx=78+144*i,cy=68+extra,r=40,a=-Math.PI/2+p.ratio*2*Math.PI;
      svg.append(svgNode('circle',{cx,cy,r,fill:pale,stroke:ink}));
      svg.append(svgNode('path',{d:'M '+cx+' '+cy+' V '+(cy-r)+' A '+r+' '+r+' 0 '+(p.ratio>.5?1:0)+' 1 '+(cx+r*Math.cos(a))+' '+(cy+r*Math.sin(a))+' Z',fill:accent,stroke:ink}));
      text(cx,19,p.label+'（'+p.total+'人）');
      if(extra)text(cx,40,'徒歩 '+(100*p.ratio).toFixed(0)+'%');
    });
    rect(72,118+extra,15,12,accent);text(93,129+extra,'徒歩','start');rect(153,118+extra,15,12,pale);text(174,129+extra,'その他','start');
  }else{
    d.parts.forEach((p,i)=>{
      const y=24+i*54;
      text(18,y-4,p.label+(d.parts.length>1?'（全体 '+p.total+'人）':''),'start');
      if(d.parts.length>1)text(x(1),y-4,'100%','end');
      rect(x(0),y,264,22);rect(x(0),y,264*p.ratio,22,accent);
      if(d.parts.length===2){
        text(x(p.ratio/2),y+16,(100*p.ratio).toFixed(0)+'%');
        svg.lastElementChild.setAttribute('fill','#fff');
      }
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

function netDrawing({rows,face}){
  const size=51,cols=Math.max(...rows.map(r=>r.length));
  const desc=rows.map((row,i)=>(i+1)+'段目、'+[...row].flatMap((c,k)=>c==='.'?[]:[(k+1)+'列目が'+c]).join('、'));
  const {svg,rect,text}=canvas(rows.length*size+10,'立方体の展開図。左上から数えます。'+desc.join('。'));
  rows.forEach((row,j)=>[...row].forEach((c,i)=>{
    if(c==='.')return;
    const x=(300-cols*size)/2+i*size,y=5+size*j;
    rect(x,y,size,size,c===face?accent:'#fff');
    text(x+size/2,y+size/2+7,c);
    svg.lastElementChild.setAttribute('font-size',21);
    if(c===face)svg.lastElementChild.setAttribute('fill','#fff');
  }));
  return svg;
}
function locationDrawing([x,y,z]){
  const {svg,text,line,dot}=canvas(188,'上から見た図。●は左下の0から右へ'+x+'ます、上へ'+y+'ます。高さの図の●は0から上に'+z+'ます。');
  text(100,16,'上から見た図');text(246,16,'高さ');
  const X=t=>47+31*t,Y=t=>151-30*t;
  for(let k=0;k<=4;k++){
    line(X(0),Y(k),X(4),Y(k),k?grid:ink);
    line(X(k),Y(0),X(k),Y(4),k?grid:ink);
    text(X(k),172,k);text(33,Y(k)+5,k);
    line(239,Y(k),253,Y(k));text(270,Y(k)+5,k);
  }
  line(246,Y(0),246,Y(4));text(11,81,'た');text(11,99,'て');text(194,172,'横');
  dot(X(x),Y(y),7);dot(246,Y(z),7);
  return svg;
}
function boxDrawing(){
  const {svg,line,text}=canvas(166,'直方体。底は手前の左から右に A、B、奥の右から左に C、D。その真上が順に E、F、G、H。');
  const nodes=[[62,143],[185,143],[237,104],[114,104],[62,60],[185,60],[237,21],[114,21]];
  for(const [a,b] of [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]])
    line(...nodes[a],...nodes[b],ink,{'stroke-width':2,...([a,b].includes(3)?{'stroke-dasharray':'5 4'}:{})});
  const offsets=[[-12,13],[12,13],[13,12],[-14,-5],[-13,-5],[-12,-6],[13,-5],[-13,-5]];
  nodes.forEach(([x,y],i)=>{
    text(x+offsets[i][0],y+offsets[i][1],'ABCDEFGH'[i]);
    svg.lastElementChild.setAttribute('font-size',17);
  });
  return svg;
}
function diagonals(){
  const {svg,text,line,dot}=canvas(151,'頂点の位置の例。対角線は A、O、C と B、O、D の順に並びます。図から長さを測る必要はありません。');
  const nodes=[[53,20],[214,20],[246,112],[69,112]];
  nodes.forEach(([x,y],i)=>{
    line(x,y,...nodes[(i+1)%4],grid);
    text(x+(i===0||i===3?-14:14),y+5,'ABCD'[i]);
  });
  line(...nodes[0],...nodes[2]);line(...nodes[1],...nodes[3]);
  const t=(214-53)/(246-53+214-69),x=53+193*t,y=20+92*t;
  dot(x,y,3);text(x,y-7,'O');text(150,143,'位置の例です。長さは図とちがいます。');
  return svg;
}
function solidOptions(q){
  const names={cone:'下は円、反対のはしはとがっている',box:'六つの面が長方形',cylinder:'同じ大きさの円が向かい合い、周りは曲がっている'};
  const labels='アイウ';
  const {svg,text}=canvas(124,q.solids.map((s,i)=>labels[i]+'、'+
    (q.sideways?names[s].replace('下は','左は'):names[s])).join('。'));
  q.solids.forEach((s,i)=>{
    const x=300*(i+.5)/q.solids.length;
    const g=svgNode('g',{transform:'translate('+x+' 50) rotate('+(q.sideways?90:0)+')',stroke:ink,'stroke-width':2,fill:pale});
    const path=(d,attrs={})=>g.append(svgNode('path',{d,...attrs}));
    if(s==='box'){
      path('M-30 -25 L-12 -38 H30 V25 L12 38 H-30 Z');
      path('M-30 -25 H12 V38 M12 -25 L30 -38',{fill:'none'});
    }else{
      path((s==='cone'?'M0 -38 L-29 28':'M-29 -28 V28')+' A29 10 0 0 0 29 28 '+(s==='cone'?'Z':'V-28 Z'));
      path('M-29 28 A29 10 0 0 1 29 28',{fill:'none','stroke-dasharray':'4 4'});
      if(s==='cylinder')g.append(svgNode('ellipse',{cx:0,cy:-28,rx:29,ry:10,fill:'white'}));
    }
    svg.append(g);text(x,114,labels[i]);
  });
  return svg;
}
function circleMeasure({kind,n}){
  const radius=kind==='半径';
  const {svg,dot,line,text}=canvas(142,'円の'+kind+'は '+n+' cm。'+(radius?'中心からふちまでの線です。':'中心を通り、ふちからふちまで引いた線です。'));
  svg.append(svgNode('circle',{cx:150,cy:71,r:63,fill:'#eff7f8',stroke:ink,'stroke-width':2}));
  line(radius?150:87,71,213,71,accent,{'stroke-width':3});
  dot(150,71,3);text(150,94,'中心');text(radius?181:150,60,n+' cm');
  text(236,76,kind);
  return svg;
}
function factorBands({known,n,d,unit,inverse,ribbons}){
  const labels=ribbons?['赤','青']:['上','下'];
  const values=inverse?['？',known]:[known,'？'];
  const factors=['1',n+'/'+d];
  const description=labels.map((label,i)=>label+'の帯は '+factors[i]+' 倍、'+values[i]+' '+unit).join('。');
  const {svg,rect,text}=canvas(144,description+'。上下の一区切りは同じ長さです。');
  const width=220/Math.max(n,d);
  [d,n].forEach((count,i)=>{
    const y=33+i*71;
    text(22,y+20,labels[i]);
    text(42,y-9,factors[i]+' 倍','start');
    text(264,y-9,values[i]+' '+unit,'end');
    for(let k=0;k<count;k++)rect(42+k*width,y,width,29,i===0?'#f9dfd5':'#d3eaf7');
  });
  return svg;
}
function ratioDiagram(f){
  const fill=name=>({白:'#ffffff',黒:'#495560',黄:'#ffe198',緑:'#abe2c5',赤:'#ffd5ce',青:'#c2e3ff'})[name]||pale;
  if(f.kind==='bags'){
    const {svg,rect,text,line}=canvas(92,'同じ米の袋の重さを kg と g で表します。'+f.kg+' kg は何 g ですか。');
    rect(22,15,92,59,'#f9ebcc');line(22,24,114,24);text(68,54,f.kg+' kg');
    text(149,52,'＝');rect(184,15,92,59,'#f9ebcc');line(184,24,276,24);text(230,54,'？ g');
    return svg;
  }
  if(f.kind==='weight'){
    const {base,other,a,b,x,u,y,v}=f;
    const {svg,rect,text}=canvas(141,base+'は '+x+' '+u+' で 1 倍。'+other+'は '+y+' '+v+' で何倍か。帯の長さは重さを表します。');
    const scale=216/Math.max(a,b);
    for(const [i,label,n,value,multiple] of [[0,base,a,x+' '+u,'1 倍'],[1,other,b,y+' '+v,'？ 倍']]){
      const top=32+i*68;
      text(23,top+20,label);text(44,top-9,value,'start');text(260,top-9,multiple,'end');
      rect(44,top,n*scale,29,fill(label));
    }
    return svg;
  }
  const {left,right,a,b,value,unit,askRight,partial}=f;
  const ask=askRight?right:left,known=askRight?left:right;
  const label=(partial?known:'全部')+' '+value+' '+unit;
  const {svg,rect,text,line}=canvas(134,left+'は '+a+' つ分、'+right+'は '+b+' つ分。一区切りは同じ量です。'+label+'。'+ask+'の量を求めます。');
  const w=260/(a+b),middle=20+a*w;
  const [start,end]=partial?(askRight?[20,middle]:[middle,280]):[20,280];
  text((start+end)/2,19,label);line(start,30,end,30);line(start,30,start,38);line(end,30,end,38);
  for(let k=0;k<a+b;k++)rect(20+k*w,44,w,34,fill(k<a?left:right));
  for(let k=1;k<a+b;k++){
    if(k!==a&&(k<a?left:right)==='黒')line(20+k*w,44,20+k*w,78,'white',{'stroke-width':2});
  }
  for(const [name,x,y] of [[left,20,middle],[right,middle,280]]){
    const center=(x+y)/2;
    line(x+4,86,y-4,86);line(center,86,center,94);
    text(center,114,name+(name===ask?' ？ '+unit:''));
  }
  return svg;
}

function triangleDiagram({b,h,run,side,mirror,half},join){
  const outside=run<0;
  const desc=half?'長方形は横 '+b+' cm、縦 '+h+' cm。左上と右下を結んだ対角線の下が色のついた三角形です。':
    '底辺は '+b+' cm。頂点から'+(outside?'底辺を'+(mirror?'右':'左')+'にのばした線':'底辺')+
    'までの直角の印がある線は '+h+' cm。'+(mirror?'右':'左')+'の斜めの辺は '+side+' cm。'+
    (join?'同じ三角形をもう一枚合わせた平行四辺形です。':'');
  const left=Math.min(0,run),right=b+(join?run:0);
  const scale=Math.min((outside?184:214)/(right-left),158/h);
  const x=v=>150+(mirror?-1:1)*(v-(left+right)/2)*scale;
  const top=16,base=top+h*scale,foot=x(run),dir=mirror?-1:1;
  const {svg,line,text}=canvas(base+40,desc);
  const point=(v,y)=>x(v)+','+y;
  const poly=(points,fill)=>svg.append(svgNode('polygon',{points,fill,stroke:ink,'stroke-width':1.8}));
  const label=(cx,cy,n,align='middle')=>{
    text(cx,cy,n+' cm',align);
    svg.lastChild.setAttribute('style','paint-order:stroke;stroke:white;stroke-width:4px;stroke-linejoin:round;font-weight:600');
  };
  const apex=point(run,top),end=point(b,base);
  if(half||join)poly([apex,point(run+b,top),end].join(' '),'#fff');
  poly([point(0,base),end,apex].join(' '),'#bfe2f1');
  const dashed={'stroke-dasharray':'5 3','stroke-width':2};
  if(outside)line(foot,base,x(0),base,ink,dashed);
  if(!half)line(foot,top,foot,base,accent,dashed);
  line(foot,base-10,foot+dir*10,base-10,ink,{'stroke-width':1.6});
  line(foot+dir*10,base-10,foot+dir*10,base,ink,{'stroke-width':1.6});
  line(x(0),base,x(b),base,ink,{'stroke-width':3});
  text(x(b/2),base+25,'底辺 '+b+' cm');
  if(half||outside)label(foot-dir*7,(top+base)/2+5,h,mirror?'start':'end');
  else{
    const offset=(run>b/2?-1:1)*dir;
    label(foot+offset*7,base-h*scale*.30,h,offset>0?'start':'end');
  }
  if(side){
    if(outside){
      // Place the label parallel to the sloping side, away from the baseline extension.
      const along=mirror ? .56 : .64;
      const cx=x(run*(1-along))-dir*17*h/side,cy=top+along*h*scale-17*run/side;
      label(cx,cy,side);
      svg.lastChild.setAttribute('transform','rotate('+(dir*Math.atan2(h,-run)*180/Math.PI)+' '+cx+' '+cy+')');
    }else label(x(run/2)-dir*9,(top+base)/2-4,side,mirror?'start':'end');
  }
  return svg;
}

function elapsedLine({start,end},practice){
  const label=t=>Math.floor(t/60)+'時'+(t%60?t%60+'分':'');
  const left=practice?start:start-start%60,right=practice?end:left+60;
  const x=t=>38+224*(t-left)/(right-left);
  const middle=left-left%60+60;
  const desc=practice?label(start)+'から'+label(middle)+'までと、そこから'+label(end)+'まで。線の長さは時間を表します。':
    label(left)+'から'+label(right)+'までを5分ずつ区切った線。太い線は'+label(start)+'から'+label(end)+'まで。';
  const long=practice&&end-start>60;
  const {svg,line,text,dot}=canvas(long?150:123,desc+(long?'下の線は始まりから1時間後の'+label(start+60)+'までです。':''));
  if(!practice){
    line(38,59,262,59,ink,{'stroke-width':2});
    for(let t=left;t<=right;t+=5){
      const tick=(t-left)%15===0?10:6;
      line(x(t),59-tick,x(t),59+tick,ink,{'stroke-width':1.6});
    }
    text(38,89,label(left));if(end!==right)text(262,89,label(right));
    text(150,115,'1 目もりは 5 分');
  }
  const marks=practice?[start,middle,end]:[start,end];
  for(let i=1;i<marks.length;i++){
    const a=x(marks[i-1]),b=x(marks[i]);
    line(a,59,b,59,i===1?accent:'#b05225',{'stroke-width':6});
    if(practice&&!long)text((a+b)/2,93,'？ 分');
  }
  if(long){
    const hour=x(start+60);
    for(const pos of [38,hour])line(pos,62,pos,109,ink,{'stroke-dasharray':'3 3'});
    line(38,109,hour,109,ink,{'stroke-width':3});
    text((38+hour)/2,100,'1 時間');
    text(hour,134,label(start+60));
  }
  for(const t of marks){
    const pos=x(t);
    dot(pos,59,4,ink);line(pos,35,pos,52,ink);
    text(pos,26,label(t));
  }
  return svg;
}

function meanDiagram({values,unit,countRecords,changed},bars,review){
  const nums=values.filter(n=>n!==null);
  const avg=nums.reduce((a,b)=>a+b,0)/nums.length;
  const desc=values.map((n,i)=>(countRecords?i+1+'回目、':'')+(n===null?'記録なし':n+' '+unit)+
    (changed===i?'（かえたテープ）':'')).join('。');
  const {svg,text,line,rect}=canvas(bars?176:countRecords?92:60,desc+(review?'。点線は同じ量にならした高さです。':''));
  const w=292/values.length,scale=86/Math.max(...nums);
  const bottom=bars?131:countRecords?48:21;
  values.forEach((n,i)=>{
    const x=4+w*i,c=x+w/2;
    if(countRecords)text(c,20,(i+1)+'回目');
    if(bars){
      if(n!==null){
        if(n>0)rect(x+7,bottom-scale*n,w-14,n*scale,i===changed?'#ffe1ac':'#c4e6ef');
        line(x+3,bottom,x+w-3,bottom,ink,{'stroke-width':2});
      }else{
        text(c,82,'記録');text(c,102,'なし');
      }
      if(i===changed)text(c,24,'変更');
    }else rect(x+1,bottom-16,w-2,countRecords?48:38,n===null?'#f2f2f2':'#eef7fa');
    const y=bars?155:bottom+(countRecords?13:8);
    if(n===null&&!bars){
      text(c,y-9,'記録');text(c,y+9,'なし');
    }else text(c,y,n===null?'―':n+' '+unit);
    if(review&&n!==null)line(x+2,bottom-avg*scale,x+w-2,bottom-avg*scale,'#9c3514',{'stroke-width':2.5,'stroke-dasharray':'5 3'});
  });
  return svg;
}

function squareUnitDiagram(edge,review){
  const desc=review?'1 m 四方の正方形。たてと横はそれぞれ 100 cm。色のついた上の 1 だんは 1 cm² が 100 こ。これが 100 だんあります。':
    'たて '+edge+'、横 '+edge+' の正方形。';
  const {svg,text,rect,line}=canvas(review?312:196,desc);
  const x=86,y=39,size=144;
  rect(x,y,size,size,'#eef7fa');
  text(x+size/2,23,review?'1 m ＝ 100 cm':edge);
  text(x-11,y+size/2+5,review?'100 cm':edge,'end');
  if(!review)return svg;
  // The highlighted row is exactly 1/100 of the side. The inset omits the middle tiles.
  line(x,y+size/200,x+size,y+size/200,'#b64909',{'stroke-width':size/100});
  text(37,45,'1 だん');
  line(64,40,x-2,40,'#b64909',{'stroke-width':1.5});
  text(x+size/2,y+size/2+5,'1 m²');
  line(x+size+3,y,x+size+14,y,accent);
  line(x+size+14,y,x+size+14,y+size,accent);
  line(x+size+3,y+size,x+size+14,y+size,accent);
  text(271,108,'100');text(271,126,'だん');
  text(150,214,'上の 1 だんを大きく見ると');
  const xs=[33,65,97,203,235];
  xs.forEach(v=>rect(v,228,32,32,'#ffe1ac'));
  text(166,248,'・・・');
  text(49,250,'1');text(81,250,'2');text(113,250,'3');text(219,250,'99');text(251,250,'100');
  text(150,290,'1 cm² が 100 こ');
  return svg;
}

// A written prefix, not a second long-division tutor. These exact divisions
// start in the hundreds column. Probes stop before the requested cell.
function divisionPrefix({a,b,phase}){
  const [hundreds,tens,ones]=String(a).split('').map(Number);
  const first=Math.floor(hundreds/b),drop=phase==='drop',full=phase==='whole';
  const label=a+' わる '+b+' の筆算。'+(full?'商は空欄。':
    '商の百の位は '+first+'。百の位をひき終えて、十の位の '+tens+' をおろしました。'+
    (drop?'商の十の位は 0。'+tens+' から 0 をひき、一の位の '+ones+' をおろすところです。':'商の十の位が空欄です。'));
  const {svg,text,line,rect}=canvas(full?82:drop?256:182,label);
  const col=[131,175,219];
  const digit=(i,y,n)=>svg.append(svgNode('text',{x:col[i],y,'text-anchor':'middle','font-size':24,fill:ink},String(n)));
  const rule=(l,r,y)=>line(l,y,r,y,ink,{'stroke-width':2});
  const y=full?61:89;
  if(!full){
    ['百','十','一'].forEach((s,i)=>text(col[i],19,s));
    digit(0,49,first);
    if(drop)digit(1,49,0);else rect(col[1]-14,25,28,28,'#ffe3a9');
  }
  svg.append(svgNode('path',{d:'M 98 '+(y+8)+' Q 115 '+(y-9)+' 98 '+(y-26)+' H 243',fill:'none',stroke:ink,'stroke-width':2}));
  svg.append(svgNode('text',{x:73,y,'text-anchor':'middle','font-size':24,fill:ink},String(b)));
  [hundreds,tens,ones].forEach((n,i)=>digit(i,y,n));
  if(!full){
    const arrow=(x,from,to)=>{
      line(x,from,x,to,accent,{'stroke-width':2});
      svg.append(svgNode('path',{d:'M '+(x-5)+' '+(to-7)+' l 5 7 5 -7',stroke:accent,'stroke-width':2,fill:'none'}));
    };
    digit(0,121,first*b);rule(110,152,130);
    arrow(col[1],97,133);digit(1,160,tens);
    if(drop){
      digit(1,192,0);rule(154,196,201);
      arrow(col[2],97,204);
      rect(155,211,84,35,'#ffe3a9');text(197,234,'？');
    }
  }
  return svg;
}

function productDiagram({a,b,phase}){
  const sum=phase==='sum',steps=sum||phase==='shift';
  const first=a*(b%10),tens=a*Math.floor(b/10);
  const note=steps?'。1 だん目は '+first+'。2 だん目は '+(sum?tens*10:
    String(tens).split('').join('、')+' と並び、右はしの数字が十の位。一の位は空欄')+'。':'。';
  const {svg,line,rect,text}=canvas(steps?238:99,a+' かける '+b+' の筆算'+note);
  const x=i=>steps?246-42*i:192-42*i;
  const digit=(v,i,y)=>svg.append(svgNode('text',{x:x(i),y,'text-anchor':'middle','font-size':24,fill:ink},v));
  const number=(v,y,offset=0)=>[...String(v)].reverse().forEach((d,i)=>digit(d,i+offset,y));
  const rule=y=>line(x(steps?3:2)-19,y,x(0)+19,y,ink,{'stroke-width':2});
  const y=steps?56:34;
  if(steps){
    rect(x(3)-20,sum?109:149,166,sum?77:37,'#ffe9b8');
    ['一','十','百','千'].forEach((place,i)=>text(x(i),19,place));
    for(let i=0;i<=4;i++)line(x(i)+21,27,x(i)+21,228,grid,{'stroke-dasharray':'3 3'});
  }
  number(a,y);number(b,y+36);digit('×',2,y+36);rule(y+46);
  if(steps){
    text(43,131,'1 だん目');number(first,135);
    text(43,173,'2 だん目');number(sum?tens*10:tens,176,sum?0:1);
    if(sum){rule(192);text(44,218,'答え');text(183,218,'？');}
  }
  return svg;
}

function exchangeDiagram({a,b,phase}){
  if(phase==='whole'){
    const {svg,line}=canvas(100,a+' ひく '+b+' の筆算');
    const digit=(d,i,y)=>svg.append(svgNode('text',{x:238-44*i,y,'text-anchor':'middle','font-size':24,fill:ink},d));
    for(const [n,y] of [[a,35],[b,73]])[...String(n)].reverse().forEach((d,i)=>digit(d,i,y));
    digit('−',4,73);line(42,85,260,85,ink,{'stroke-width':2});
    return svg;
  }
  const tens=phase==='tens',h=Math.floor(a/100),u=a%10;
  const from=tens?[h-1,10,u]:[h,0,u],to=tens?[h-1,'□',10+u]:['□',10,u];
  const places=['百','十','一'],row=values=>values.map((v,i)=>places[i]+'が'+(v==='□'?'空らん':v+'こ')).join('、');
  const {svg,rect,text,line}=canvas(176,'くずす前。'+row(from)+'。くずした後。'+row(to)+'。');
  const x=i=>94+i*78,col=tens?1:0;
  text(27,55,'前');text(27,148,'後');
  places.forEach((place,i)=>{
    text(x(i),18,place);
    for(const [values,y] of [[from,48],[to,141]]){
      rect(x(i)-37,y-22,74,44,i===col?'#ffe9b8':i===col+1?pale:'#fff');
      svg.append(svgNode('text',{x:x(i),y:y+8,'text-anchor':'middle','font-size':23,fill:ink},values[i]));
    }
  });
  const left=x(col),right=x(col+1);
  line(left,71,left,83);line(left,83,right,83);line(right,83,right,115);
  line(right-6,108,right,115);line(right+6,108,right,115);
  text(left-4,105,'1 こ');text(right+25,105,'10 こ');
  return svg;
}

function decimalProductDiagram({left,right,phase}){
  const whole=phase==='whole',restore=phase==='restore',guide=phase==='guide';
  const [a,b]=[left,right].map(s=>Number(s.replace('.','')));
  const problem=left+' かける '+right;
  const integer=a+' かける '+b;
  const [xScale,yScale]=[left,right].map(s=>10**s.split('.')[1].length);
  const label=whole?problem+' の筆算':restore?integer+' は '+a*b+'。'+problem+' は '+a*b+' わる 空らん':
    problem+' から '+integer+' へ。'+(guide?'左を'+xScale+'倍、右を'+yScale+'倍。':'答えは何倍になるか。');
  const {svg,line,rect,text}=canvas(whole?105:172,label);
  const number=(x,y,value)=>svg.append(svgNode('text',{x,y,'text-anchor':'middle','font-size':22,fill:ink},value));
  if(whole){
    for(const [s,y] of [[left,34],[right,76]]){
      const digits=s.replace('.',''),places=s.split('.')[1].length;
      [...digits].reverse().forEach((digit,i)=>number(212-42*i,y,digit));
      svg.append(svgNode('circle',{cx:233-42*places,cy:y-2,r:3,fill:ink}));
    }
    number(86,76,'×');line(66,88,231,88,ink,{'stroke-width':2});
    return svg;
  }
  const row=(y,l,r)=>{
    rect(5,y-30,82,43,pale);rect(114,y-30,82,43,'#fff1cc');
    number(46,y,l);number(101,y,'×');number(155,y,r);
  };
  if(restore){
    row(38,a,b);row(143,left,right);
    number(216,38,'＝');number(264,38,a*b);
    number(216,143,'＝');text(263,140,a*b+' ÷ □');
    text(150,87,'上の答えをもとに戻す');
  }else{
    row(38,left,right);row(143,a,b);
    for(const [x,factor] of [[46,xScale],[155,yScale]]){
      line(x,54,x,106);line(x-5,99,x,106);line(x+5,99,x,106);
      if(guide)text(x+30,85,factor+'倍');
    }
    text(248,34,'もとの式');text(248,140,'整数の式');
  }
  return svg;
}

function decimalQuotientDiagram({left,right,phase}){
  const problem=left+' わる '+right;
  if(phase==='whole'){
    const {svg,line}=canvas(96,problem+' の筆算');
    const write=(value,x)=>[...value].forEach(c=>{
      if(c==='.'){
        svg.append(svgNode('circle',{cx:x-16,cy:70,r:3,fill:ink}));
      }else{
        svg.append(svgNode('text',{x,y:72,'text-anchor':'middle','font-size':24,fill:ink},c));x+=32;
      }
    });
    write(right,102-32*(right.length-2));write(left,151);
    svg.append(svgNode('path',{d:'M119 39 Q139 63 119 84',stroke:ink,'stroke-width':2,fill:'none'}));
    line(119,39,235,39,ink,{'stroke-width':2});
    return svg;
  }
  const length=phase==='length',guide=length||phase==='guide';
  const factor=phase==='divisor'?10**left.split('.')[1].length:10**right.split('.')[1].length;
  const scaled=s=>String(Number(s.replace('.',''))*factor/(10**s.split('.')[1].length));
  const a=phase==='dividend'?'□':scaled(left),b=phase==='divisor'?'□':scaled(right);
  const alt=length?left+' m と '+right+' m を '+a+' cm と '+b+' cm に直す':
    problem+' と同じ商。'+(a==='□'?'空らん':a)+' わる '+(b==='□'?'空らん':b);
  const {svg,line,rect,text}=canvas(185,alt);
  const row=(y,l,r,unit)=>{
    for(const [x,v] of [[81,l],[219,r]]){
      rect(x-54,y-30,108,43,v==='□'?'#ffe9b8':pale);
      svg.append(svgNode('text',{x,y,'text-anchor':'middle','font-size':22,fill:ink},v+unit));
    }
    svg.append(svgNode('text',{x:150,y,'text-anchor':'middle','font-size':22,fill:ink},'÷'));
  };
  text(81,17,length?'全部の長さ':'わられる数');text(219,17,length?'1 本分':'わる数');
  row(57,left,right,length?' m':'');row(161,a,b,length?' cm':'');
  for(const x of [81,219]){
    line(x,75,x,124);line(x-5,117,x,124);line(x+5,117,x,124);
    if(guide)text(x+32,105,factor+'倍');
  }
  return svg;
}

function fractionMarks(svg,line){
  const mark=(x,y,label,size=22)=>svg.append(svgNode('text',{x,y:y+size*.34,'text-anchor':'middle','font-size':size,fill:ink},label));
  const frac=(x,y,n,m)=>{
    mark(x,y-16,n);line(x-19,y,x+19,y,ink,{'stroke-width':2});mark(x,y+16,m);
  };
  return {mark,frac};
}

function fractionProductDiagram({a,b,c,d,phase}){
  const say=(n,m)=>m+' 分の '+n;
  const l=say(a,b),r=say(c,d),eq=l+' かける '+r;
  const mass=phase==='mass'||phase==='wire';
  const alt=mass?'上 1 メートルで '+l+' キログラム。下 '+r+' メートルで重さは空らん。'+(phase==='wire'?'上を3等分したうちの2つ分。':''):
    eq+({bottom:' は、分子が '+(a*c)+' で分母が空らんの分数。',change:'。下 '+say(a,b/2)+' かける '+say(c,d/2),
      grid:'。横11列、縦3行。左の2列と上の2行が重なる部分に色。',cancel:'。分母の14と分子の7を7でわると、2分の3 かける 10分の1。'}[phase]||'');
  const {svg,line,rect}=canvas(mass?194:phase==='grid'?200:phase==='change'||phase==='cancel'?162:82,alt);
  const {mark,frac}=fractionMarks(svg,line);
  if(mass){
    const scale=144/Math.max(1,c/d);
    for(const [y,w,label] of [[37,scale,'上'],[120,scale*c/d,'下']]){
      mark(12,y,label,17);rect(32,y-6,w,12);
      if(label==='上'){
        mark(32+w,y+26,'1 m',16);
        frac(239,y,a,b);mark(280,y,'kg',17);
      }else{
        frac(32+w,y+41,c,d);mark(62+w,y+41,'m',17);
        mark(239,y,'□');mark(280,y,'kg',17);
      }
    }
    if(phase==='wire')for(const k of [1,2]){
      const x=32+k*scale/d;
      line(x,26,x,48);line(x,48,x,114,ink,{'stroke-dasharray':'4 3'});
    }
    return svg;
  }
  const pair=(x,y,u,v,w,z)=>{
    frac(x,y,u,v);mark(x+60,y,'×');frac(x+120,y,w,z);
  };
  if(phase==='bottom'){
    pair(37,39,a,b,c,d);mark(210,39,'＝');
    frac(261,39,a*c,'□');return svg;
  }
  pair(90,37,a,b,c,d);
  if(phase==='change'){
    mark(25,37,'上',18);mark(25,124,'下',18);line(8,80,292,80,grid);
    pair(90,124,a,b/2,c,d/2);
  }else if(phase==='cancel'){
    mark(150,82,'↓',24);
    mark(39,53,'÷ 7',16);mark(261,21,'÷ 7',16);
    pair(90,127,a,b/7,c/7,d);
    for(const [x,y] of [[90,53],[210,21],[90,143],[210,111]]){
      svg.append(svgNode('rect',{x:x-20,y:y-14,width:40,height:28,fill:'none',stroke:accent,'stroke-width':2}));
    }
  }else if(phase==='grid'){
    for(let i=0;i<b;i++)for(let j=0;j<d;j++){
      rect(29+22*i,94+32*j,22,32,i<a&&j<c?'#81d2d3':'#fff');
    }
    line(29,87,29+22*a,87,accent,{'stroke-width':4});
    line(22,94,22,94+32*c,accent,{'stroke-width':4});
  }
  return svg;
}

function fractionDivisorDiagram({a,b,c,d,phase}){
  const say=(n,m)=>m+' 分の '+n;
  const l=say(a,b),r=say(c,d),inv=say(d,c),eq=l+' わる '+r;
  const strips=phase==='length'||phase==='strips';
  const alt=strips?'上のテープ '+l+' メートル、下のテープ '+r+' メートル'+(phase==='strips'?'。下を 3 等分。':''):
    eq+({factor:' と同じ答えになる '+l+' かける 空らん',check:'。商 かける 空らん は もう一方の数',
      scale:'。'+r+' かける '+inv+' は 1。両方に '+inv+' をかけると、'+l+' かける '+inv+' を 1 でわる式。',
      inverse:' は 2 分の 1。2 分の 1 かける '+r+' は '+l}[phase]||'');
  const {svg,line,rect}=canvas(phase==='whole'?74:strips?140:phase==='scale'?238:158,alt);
  const {mark,frac}=fractionMarks(svg,line);
  const blank=(x,y)=>{rect(x-20,y-20,40,40,'#ffe9b8');mark(x,y,'□');};
  if(strips){
    const scale=172/Math.max(a/b,c/d);
    for(const [y,n,m,name] of [[36,a,b,'上'],[104,c,d,'下']]){
      mark(13,y,name,17);rect(32,y-12,scale*n/m,24);
      frac(242,y,n,m);mark(280,y,'m',18);
    }
    if(phase==='strips')for(const k of [1,2]){
      const x=32+k*scale*c/d/3;
      line(x,92,x,116);
      if(k===2)line(x,48,x,92,ink,{'stroke-dasharray':'4 3'});
    }
    return svg;
  }
  const x=phase==='inverse'?42:88;
  frac(x,36,a,b);mark(x+62,36,'÷');frac(x+124,36,c,d);
  if(phase==='whole')return svg;
  line(8,78,292,78,grid);
  if(phase==='factor'){
    frac(88,120,a,b);mark(150,120,'×');blank(212,120);
  }else if(phase==='check'){
    mark(28,120,'商');mark(63,120,'×');blank(106,120);mark(151,120,'＝');mark(232,120,'もう一方の数',17);
  }else if(phase==='scale'){
    rect(8,83,284,70,pale);
    frac(46,118,c,d);mark(99,118,'×');frac(152,118,d,c);mark(205,118,'＝');mark(258,118,'1');
    mark(29,198,'(');frac(61,198,a,b);mark(103,198,'×');frac(144,198,d,c);mark(175,198,')');
    mark(212,198,'÷');mark(260,198,'1');
  }else if(phase==='inverse'){
    mark(222,36,'＝');frac(270,36,1,2);
    frac(42,120,1,2);mark(104,120,'×');frac(166,120,c,d);mark(222,120,'＝');frac(270,120,a,b);
  }
  return svg;
}

function missingStart({n,end,view}){
  const example=view==='example';
  const desc='はじめの枚数から '+n+' 枚わたすと、のこりは '+end+' 枚。はじめの枚数が四角。';
  const {svg,text,line,rect}=canvas(example?158:103,desc+(example?'のこりと、わたした分を合わせてはじめに戻す。':''));
  svg.style.fontSize='19px';
  if(example){
    const w=264/(n+end),split=18+w*end;
    text(150,23,'はじめ　□まい');
    line(18,37,282,37);line(18,32,18,43);line(282,32,282,43);
    for(let i=0;i<n+end;i++)rect(18+w*i,50,w,33,i<end?'#bce6ef':'#ffd77b');
    line(split,44,split,89,ink,{'stroke-width':2});
    text((18+split)/2,108,'のこり');text((282+split)/2,108,'わたした');
    text((18+split)/2,134,end+'まい');text((282+split)/2,134,n+'まい');
  }else{
    // The cards indicate roles, not lengths. No picture of the unknown total.
    ['はじめ','わたした','のこり'].forEach((label,i)=>{
      const x=45+i*105;
      text(x,25,label);rect(x-38,37,76,53,'#eff8fc');
      text(x,71,['□',n,end][i]+'まい');
    });
    text(97,71,'−');text(203,71,'＝');
  }
  return svg;
}

function waterChangeFigure({l,d,change,worked=false}){
  const action=change>0?'入れる':'使う';
  const label=(l?l+'L ':'')+d+'dL';
  const desc='はじめの 水は '+label+'。'+(change?Math.abs(change)+'dLを '+action+'。':'')+
    (worked?'1Lを 10こに 分けると 1こが 1dL。':'');
  const {svg,line,rect,text}=canvas(worked?176:142,desc);
  svg.style.fontSize='19px';
  const tank=(x,amount)=>{
    rect(x,36,34,60,'#f8fcff');
    rect(x,96-6*amount,34,6*amount,'#93dafa');
  };
  const center=change?100:150,x=center-(l*40+34)/2;
  text(center,23,'はじめ');
  for(let i=0;i<l;i++)tank(x+40*i,10);
  tank(x+40*l,d);
  if(l>1){
    const right=x+40*l-6;
    line(x,99,x,105);line(x,105,right,105);line(right,105,right,99);
  }
  if(l)text(x+20*l-3,127,l+'L');
  text(x+40*l+17,127,d+'dL');
  if(change){
    line(200,8,200,132,grid,{'stroke-dasharray':'4 3'});
    text(251,23,action);
    tank(234,Math.abs(change));
    text(251,127,Math.abs(change)+'dL');
  }
  if(worked){
    for(let i=1;i<10;i++)line(x,36+i*6,x+34,36+i*6,accent);
    text(150,161,'1L は 1dL の 10こ分');
  }
  return svg;
}

function scaleSpanFigure({lo,step,n,a,b,view}){
  const up=view==='up',worked=view==='example',labels=view==='labels'||worked;
  const ends=up?'下から上':'左から右';
  const desc=ends+'に '+lo+'cmから '+(lo+n*step)+'cmまで、等しい間が '+n+'つ。'+
    (labels?'Aは '+(lo+a*step)+'cm、Bは '+(lo+b*step)+'cmの目もり。':
      '最初の線を含めると、Aは '+(a+1)+'本目、Bは '+(b+1)+'本目の線。')+
    'テープはAからBまで。'+(worked?' ひと目もり5cmが2つ分。':'');
  const {svg,line,rect,text}=canvas(up?264:worked?156:116,desc);
  svg.style.fontSize='18px';
  const p=i=>up?238-210*i/n:24+252*i/n;
  if(up){
    rect(90,p(b),24,p(a)-p(b),'#a4e4dc');
    line(132,p(0),132,p(n));
    text(226,22,'cm');
  }else{
    rect(p(a),30,p(b)-p(a),20,'#a4e4dc');
    line(p(0),66,p(n),66);
    text(278,22,'cm');
  }
  for(let i=0;i<=n;i++){
    const v=p(i),tick=lo+i*step;
    if(up)line(132,v,154,v);else line(v,66,v,83);
    if(labels||!i||i===n){
      if(up)text(167,v+6,tick,'start');else text(v,105,tick);
    }
    if(i===a||i===b){
      const label=i===a?'A':'B',dash={'stroke-dasharray':'3 2','stroke-width':1.6};
      if(up){text(68,v+6,label);line(114,v,132,v,ink,dash);}
      else{text(v,22,label);line(v,50,v,66,ink,dash);}
    }
    if(worked&&i>=a&&i<b){
      const next=p(i+1);
      line(v,112,v,122);line(v,122,next,122);line(next,112,next,122);
      text((v+next)/2,145,step+'cm');
    }
  }
  return svg;
}

function lengthGapFigure({x,u,y,v,view}){
  const upright=view==='upright',example=view==='example';
  const a=u-x,b=v-y;
  const desc=upright?'下から数えて、左のテープは '+(x+1)+'ます目から '+u+'ます目、右は '+(y+1)+'ます目から '+v+'ます目。':
    '左から数えて、上のテープは '+(x+1)+'ます目から '+u+'ます目、下は '+(y+1)+'ます目から '+v+'ます目。';
  const {svg,rect,line,text}=canvas(example?236:upright?218:112,desc+(example?' 左端をそろえると、上だけが'+(a-b)+'こぶん出ます。':''));
  svg.style.fontSize='17px';
  const n=Math.max(u,v),size=upright?26:Math.min(38,Math.floor(278/n)),start=(300-size*n)/2;
  const draw=(l,r,row,off,paired=0)=>{
    for(let j=l;j<r;j++){
      const left=upright?91+row*92:start+size*j,top=upright?200-(j+1)*size:off+row*(size+11);
      rect(left,top,size,size,j<paired?'#e2e7ed':row?'#ffd684':'#afe2ef');
      if(j<paired)line(left+6,top+size-6,left+size-6,top+6,'#63788d',{'stroke-width':2});
    }
  };
  draw(x,u,0,10);draw(y,v,1,10);
  if(example){
    text(150,121,'↓　ひだりを そろえる');
    draw(0,a,0,132,b);draw(0,b,1,132,b);
    line(start+b*size,175,start+a*size,175);
    for(const k of [b,a])line(start+k*size,173,start+k*size,182);
    text(start+(a+b)*size/2,203,(a-b)+'こぶん');
  }
  return svg;
}

function trioCards({start,first,last,view,gains}){
  const example=view==='example',counts=[start,first,last],colors=['#afe2ef','#ffd684','#bce9d1'];
  const desc='はじめ '+start+'まい。'+first+'まい もらう。また '+last+'まい もらう。';
  const {svg,text,rect,line}=canvas(example?189:105,desc+(example?(gains?'もらったのは 5まい':'とちゅう 4まい')+'、ぜんぶで 7まい。':''));
  svg.style.fontSize='18px';
  counts.forEach((n,i)=>{
    const x=50+i*100;
    text(x,20,['はじめ','もらう','また もらう'][i]);
    rect(x-45,30,90,68,'#fbfdff');
    for(let j=0;j<n;j++)rect(x-10*n+20*j+2,38,16,26,colors[i]);
    text(x,88,n+'まい');
  });
  if(example){
    const brace=(left,right,y,label)=>{
      line(left,y,left,y+7);line(left,y+7,right,y+7);line(right,y+7,right,y);
      text((right+left)/2,y+30,label);
    };
    if(gains)brace(105,295,104,'もらった 5まい');
    else brace(5,195,104,'とちゅう 4まい');
    brace(5,295,148,'ぜんぶで 7まい');
  }
  return svg;
}

function swapGroups({a,b,view,left}){
  const example=view==='example';
  const label='上の しきは '+a+' たす '+b+'。二つの まとまりを 入れかえます。下の しきは '+
    (example?b+' たす '+a+'。ぜんぶで '+(a+b):left?'しかく たす '+a:b+' たす しかく')+'。';
  const {svg,text,rect,dot,line}=canvas(example?226:179,label);
  svg.style.fontSize='21px';
  const group=(x,y,n,striped,hidden)=>{
    rect(x-60,y,120,72,'#f8fbff');
    if(striped)line(x-55,y+5,x+55,y+5,ink,{'stroke-width':3});
    if(!hidden)for(let j=0;j<n;j++)dot(x+(j-(n-1)/2)*18,y+24,8,striped?'#afe2ef':'#ffd684');
    text(x,y+(hidden?46:61),hidden?'□':String(n));
  };
  group(69,4,a,true,false);group(231,4,b,false,false);
  group(69,102,b,false,!example&&left);group(231,102,a,true,!example&&!left);
  text(150,49,'＋');text(150,147,'＋');
  if(example){
    line(9,182,9,190);line(9,190,291,190);line(291,182,291,190);
    text(150,215,'ぜんぶで '+(a+b)+'こ');
  }
  return svg;
}

function undoStory({now,added,view}){
  const known=view==='undo',example=view==='example';
  const before=known?now-added:'□';
  const desc=example?'今の '+now+' このうち、あとで入れた '+added+' こを外すと、はじめの '+(now-added)+' こ。':
    'はじめ '+(known?before+' こ':'の数はまだ分かりません')+'。'+added+' こ入れて、今は '+now+' こ。';
  const {svg,text,rect,dot,line}=canvas(example?169:114,desc);
  svg.style.fontSize='18px';
  const arrow=(x,y,to)=>{
    line(x,y,to,y,ink,{'stroke-width':2});
    line(to-8,y-6,to,y,ink,{'stroke-width':2});
    line(to-8,y+6,to,y,ink,{'stroke-width':2});
  };
  if(example){
    text(150,20,'いまの '+now+'こ');
    for(let i=0;i<now;i++)dot(38+28*i,41,10,i<now-added?'#afe2ef':'#ffce70');
    line(166,27,166,59,ink,{'stroke-dasharray':'3 2'});
    text(91,80,'はじめ');text(222,80,'あとから');
    for(let i=0;i<now-added;i++)dot(33+26*i,108,10,'#afe2ef');
    line(168,93,168,123,ink,{'stroke-dasharray':'3 2'});
    for(let i=0;i<added;i++)dot(200+24*i,108,10,'#ffce70');
    text(85,147,'のこる '+(now-added)+'こ');text(235,147,added+'こ 出す');
  }else{
    text(55,22,'はじめ');text(245,22,'いま');
    // A single box at two times. The lid hides the unknown number.
    rect(3,33,104,74,known?'#f2fafb':'#d9e2ed');rect(193,33,104,74,'#f2fafb');
    text(55,known?55:77,before+'こ');text(150,50,added+'こ');text(150,71,'入れた');
    arrow(116,84,184);
    text(245,55,now+'こ');
    const beads=(x,n)=>{for(let i=0;i<n;i++)dot(x+19*(i%5),68+15*Math.floor(i/5),6,'#afe2ef');};
    if(known)beads(17,before);
    beads(207,now);
  }
  return svg;
}

function pollDiagram({groups,view}){
  const example=view==='example',table=view==='table';
  const desc=groups.map(([n,t],i)=>'AB'[i]+'班は全体 '+t+' 人のうち '+n+' 人が希望'+(example?'、'+(100*n/t)+'％':'')).join('。');
  const {svg,line,rect,text,dot}=canvas(table?124:example?176:184,desc);
  svg.style.fontSize='18px';
  if(table){
    rect(6,4,288,36,'#e1f2f4');
    text(40,29,'班');text(123,29,'全体');text(233,29,'希望した人');
    for(const x of [75,171])line(x,4,x,116);
    for(const y of [78,116])line(6,y,294,y);
    groups.forEach(([n,t],i)=>{
      const y=65+i*38;
      text(40,y,'AB'[i]);text(123,y,t+'人');text(233,y,n+'人');
    });
  }else if(example){
    groups.forEach(([n,t],i)=>{
      const y=30+i*84;
      text(150,y-7,'AB'[i]+'班　'+t+'人中 '+n+'人　'+(100*n/t)+'％');
      rect(20,y+4,260,36,'white');
      rect(20,y+4,260*n/t,36,'#79ceca');
      for(let j=1;j<10;j++)line(20+26*j,y+4,20+26*j,y+40);
    });
  }else{
    dot(40,15,5,ink);text(163,21,'は 希望した人（1点1人）');
    groups.forEach(([n,t],i)=>{
      const y=53+i*78;
      text(150,y,'AB'[i]+'班　全体 '+t+'人　希望 '+n+'人');
      // Ten people per row, with the same spacing in both groups.
      for(let k=0;k<t;k++)dot(42+24*(k%10),y+13+14*Math.floor(k/10),5,k<n?ink:'white');
    });
  }
  return svg;
}

function compareBars({unit,levels,top,horizontal,allTicks,example,sum}){
  const label='図書室に来た人数の'+(horizontal?'横':'たて')+'の棒グラフ。0 から '+top*unit+' 人まで '+top+' ます。'+
    levels.map((n,i)=>(i+1)+'組は '+n+' ます').join('、')+'。'+
    (example?(sum?'両方の棒を合わせます。':'長い棒のはみ出した分を示します。'):'');
  const {svg,line,rect,text}=canvas(horizontal?193:84+22*top,label);
  svg.style.fontSize='18px';
  const marks=Array.from({length:top+1},(_,i)=>i);
  const color='#8fcfd5',highlight='#ffd47a',rule='#88430b';
  if(horizontal){
    const x=n=>51+28*n;
    for(const i of marks){
      line(x(i),13,x(i),141,i?grid:ink);
      if(allTicks||i%2===0)text(x(i),163,i*unit);
    }
    text(267,185,'（人）');
    levels.forEach((n,i)=>{
      const y=26+i*63;
      text(44,y+23,(i+1)+'組','end');
      rect(x(0),y,x(n)-x(0),35,example&&sum?highlight:color);
      for(let k=1;k<n;k++)line(x(k),y+1,x(k),y+34,'#407580');
    });
    if(example&&!sum){
      const [a,b]=levels;
      rect(x(b),26,x(a)-x(b),35,highlight);
      for(let k=b+1;k<a;k++)line(x(k),27,x(k),60,rule);
      line(x(b),23,x(b),126,rule,{'stroke-width':2,'stroke-dasharray':'4 3'});
    }
  }else{
    const y=n=>44+(top-n)*22;
    text(38,24,'（人）');
    for(const i of marks){
      line(46,y(i),278,y(i),i?grid:ink);
      if(allTicks||i%2===0)text(38,y(i)+6,i*unit,'end');
    }
    line(46,y(0),46,y(top));
    levels.forEach((n,i)=>{
      const x=78+i*112;
      text(x+26,y(0)+26,(i+1)+'組');
      rect(x,y(n),52,y(0)-y(n),example&&sum?highlight:color);
      for(let k=1;k<n;k++)line(x+1,y(k),x+51,y(k),'#407580');
    });
    if(example&&!sum){
      const [a,b]=levels;
      rect(78,y(a),52,y(b)-y(a),highlight);
      for(let k=b+1;k<a;k++)line(79,y(k),129,y(k),rule);
      line(46,y(b),244,y(b),rule,{'stroke-width':2,'stroke-dasharray':'4 3'});
    }
  }
  return svg;
}

function readingDiagram({unit,top,heights,labels,allTicks,example=false,change,column}){
  const desc='水の深さの折れ線グラフ。たては 0 から '+top*unit+' cm まで '+top+' ます。'+
    labels.map((label,i)=>label+'は下から '+heights[i]+' ます').join('、')+'。'+(example?(change?'点線は '+labels[column]+'と'+labels[column+1]+'の点から左へ。二つの高さの差を示します。':'真ん中の点から左にたどると 8 cm。'):'');
  const bottom=46+top*22;
  const {svg,line,text,dot}=canvas(bottom+50,desc);
  svg.style.fontSize='18px';
  const x=i=>79+92*i,y=h=>bottom-h*22;
  text(49,24,'深さ（cm）');
  for(let i=0;i<=top;i++){
    const labelled=allTicks||i%2===0;
    line(47,y(i),287,y(i),i?grid:ink,{'stroke-width':labelled?1.4:0.8});
    if(labelled)text(39,y(i)+6,i*unit,'end');
  }
  line(47,46,47,bottom);
  labels.forEach((label,i)=>{
    line(x(i),46,x(i),bottom,grid);
    text(x(i),bottom+27,label);
    if(i)line(x(i-1),y(heights[i-1]),x(i),y(heights[i]),accent,{'stroke-width':3});
  });
  if(example){
    const guide={'stroke-width':3,'stroke-dasharray':'6 3'};
    if(change){
      for(const i of [column,column+1]){
        line(47,y(heights[i]),x(i),y(heights[i]),'#94480a',guide);
        line(54,y(heights[i]),66,y(heights[i]),'#94480a',{'stroke-width':3});
      }
      line(60,y(heights[column]),60,y(heights[column+1]),'#94480a',{'stroke-width':3});
    }else{
      line(x(1),bottom,x(1),y(heights[1]),'#94480a',guide);
      line(47,y(heights[1]),x(1),y(heights[1]),'#94480a',guide);
    }
  }
  heights.forEach((h,i)=>{
    const active=example&&(change?i===column||i===column+1:i===1);
    dot(x(i),y(h),active?8:6,active?'#ffe2a1':accent);
  });
  return svg;
}

function spreadDiagram({view,values,start,example}){
  const lo=Math.min(...values),hi=Math.max(...values),cards=view==='cards',ends=view==='ends';
  const description=ends?'最小値 '+lo+' 分、最大値 '+hi+' 分。':
    '読書時間（分）。'+(cards?'札 1 枚':'点 1 つ')+'が 1 人分。'+values.join('、')+'。';
  const {svg,line,rect,text,dot}=canvas(ends?95:cards?(example?156:94):example?192:139,
    description+(example?' 最小値 '+lo+' 分、最大値 '+hi+' 分。':''));
  svg.style.fontSize='18px';
  text(150,23,'読書時間（分）');
  if(ends){
    text(80,53,'最小値');text(220,53,'最大値');
    text(80,79,lo);text(220,79,hi);
  }else if(cards){
    values.forEach((n,i)=>{
      const x=27.5+49*i;
      rect(x-21,38,42,40,example&&(n===lo||n===hi)?'#ffe2a1':'#f6fbfc');
      text(x,64,n);
      if(example&&(n===lo||n===hi))text(x,103,n===lo?'最小':'最大');
    });
    if(example)text(150,137,hi+' − '+lo+' ＝ '+(hi-lo)+'（分）');
  }else{
    const steps=example?12:11;
    const x=n=>example?18+22*(n-start):15.25+24.5*(n-start);
    svg.style.fontSize=example?'16px':'17px';
    line(12,98,288,98);
    for(let n=start;n<=start+steps;n++){
      line(x(n),94,x(n),103);text(x(n),124,n);
      values.filter(v=>v===n).forEach((_,k)=>dot(x(n),80-21*k,8));
    }
    if(example){
      line(x(lo),134,x(lo),145);line(x(lo),145,x(hi),145);line(x(hi),134,x(hi),145);
      text((x(lo)+x(hi))/2,173,'範囲 '+(hi-lo)+' 分');
    }
  }
  return svg;
}

function medianDiagram({view,values}){
  const dots=view==='dots'||view==='dotExample',example=view==='example'||view==='dotExample';
  const sorted=values.slice().sort((a,b)=>a-b);
  const desc='読書時間（分）。'+(dots?'点 1 つ':'札 1 枚')+'が 1 人分。'+values.join('、')+'。'+
    (example?'小さい順では '+sorted.join('、')+'。中央の 2 枚は '+sorted.slice(2,4).join(' と ')+'。':'');
  const {svg,line,rect,text,dot}=canvas((dots?143:91)+(example?128:0),desc);
  svg.style.fontSize='19px';
  const cards=(nums,y,mark=false)=>{
    const step=nums.length===4?60:49;
    nums.forEach((n,i)=>{
      const x=150+(i-(nums.length-1)/2)*step;
      rect(x-21,y,42,40,mark&&(i===2||i===3)?'#ffe2a1':'#f6fbfc');
      text(x,y+27,n);
    });
  };
  text(150,23,'読書時間（分）');
  if(dots){
    const low=sorted[0],span=sorted.at(-1)-low,step=246/span;
    line(16,101,284,101);
    for(let i=0;i<=span;i++){
      const x=27+i*step;
      line(x,96,x,106);text(x,128,low+i);
      values.filter(v=>v===low+i).forEach((_,k)=>dot(x,82-25*k,10));
    }
  }else cards(values,38);
  if(example){
    const y=dots?176:126;
    text(150,y-13,'小さい順');
    cards(sorted,y,true);
    line(125.5,y+44,125.5,y+54);line(174.5,y+44,174.5,y+54);
    line(125.5,y+54,174.5,y+54);
    text(150,y+76,'中央の 2 枚');
  }
  return svg;
}

function modeDiagram({view,values}){
  const cards=view==='cards',table=view==='table',example=view==='example';
  const start=Math.min(...values),span=Math.max(...values)-start;
  const counts=Array.from({length:span+1},(_,j)=>values.filter(n=>n===start+j).length);
  const label=cards?'読んだ本の数（冊）。カード 1 枚が 1 人分。'+values.join('、'):
    (table?'冊数と人数の表。':'点 1 つが 1 人分。')+counts.map((n,i)=>(start+i)+' 冊が '+n+' 人').join('、');
  const {svg,line,rect,dot,text}=canvas(cards?126:table?110:example?214:180,label);
  svg.style.fontSize='19px';
  if(cards){
    text(150,22,'読んだ本の数（冊）');
    const cols=Math.ceil(values.length/2);
    values.forEach((v,i)=>{
      const x=150+56*(i%cols-(cols-1)/2),y=35+45*Math.floor(i/cols);
      rect(x-24,y,48,36,'#f6fbfc');text(x,y+25,v);
    });
  }else if(table){
    for(let j=0;j<2;j++){
      const y=8+44*j;
      rect(7,y,66,44,pale);text(40,y+29,j?'人数':'冊数');
      counts.forEach((n,i)=>{
        rect(73+44*i,y,44,44,'#fff');text(95+44*i,y+29,j?n:start+i);
      });
    }
  }else{
    const step=240/span;
    if(example){
      const x=30+step*counts.indexOf(Math.max(...counts));
      rect(x-24,37,48,104,'#e4f5f1');text(x,26,Math.max(...counts)+' 人');
    }
    line(17,112,283,112);
    counts.forEach((n,i)=>{
      const x=30+i*step;
      line(x,108,x,118);text(x,137,start+i);
      for(let k=0;k<n;k++)dot(x,94-22*k,9);
    });
    text(150,167,'読んだ本の数（冊）');
    if(example)text(150,201,'点 1 つが 1 人分');
  }
  return svg;
}

function frequencyDiagram({view,values}){
  const dots=view==='dots',hist=view==='example';
  const counts=hist?[4,8,12].map(a=>values.filter(v=>a<=v&&v<a+4).length):[];
  const desc='読書時間（分）。'+(dots?'点 1 つ':'カード 1 枚')+'が 1 人分。'+values.join('、')+'。'+
    (hist?'4 分ずつの階級。4 分以上から順に '+counts.join(' 人、')+' 人。':'');
  const {svg,line,rect,dot,text}=canvas(dots?148:hist?282:values.length>5?125:80,desc);
  svg.style.fontSize='19px';
  text(150,22,'読書時間（分）');
  if(dots){
    const first=values[0],step=40;
    for(let v=first;v<=values.at(-1);v++){
      const x=30+(v-first)*step;
      line(x,94,x,104);
      text(x,128,v);
      values.filter(n=>n===v).forEach((_,j)=>dot(x,78-27*j,10));
    }
    line(20,98,280,98);
    return svg;
  }
  const cols=values.length<=5?values.length:Math.ceil(values.length/2);
  values.forEach((v,i)=>{
    const x=150+56*(i%cols-(cols-1)/2),y=35+45*Math.floor(i/cols);
    rect(x-24,y,48,36,'#f6fbfc');text(x,y+25,v);
  });
  if(hist){
    text(32,119,'人');
    line(54,135,54,218,ink,{'stroke-width':2});
    for(let n=0;n<=3;n++){
      line(54,218-n*26,264,218-n*26,grid);
      text(43,224-n*26,n,'end');
    }
    counts.forEach((n,i)=>rect(54+70*i,218-n*26,70,n*26,i===1?'#85cfc8':pale));
    [4,8,12,16].forEach((n,i)=>text(54+70*i,244,n));
    text(159,271,'読書時間（分）');
  }
  return svg;
}

function plotDiagram({view,col,row,dx,dy,example}){
  const scale=view==='scale',all=view==='axis';
  const interval=all?1:scale?3:2;
  const yMarks=Array.from({length:6/interval},(_,i)=>(i+1)*interval*dy);
  const desc=(scale?'水の量の目盛り。':'原点からの直線。横は時間で、右に 2 目盛りで '+2*dx+' 分。')+
    '縦は水の量。下から '+interval+' 目盛りごとに 0、'+yMarks.join('、')+' L。点 A は 0 から '+
    (scale?'':'右に '+col+' 目盛り、')+'上に '+row+' 目盛り。';
  const {svg,line,dot,text}=canvas(scale?240:276,desc);
  svg.style.fontSize='17px';
  const x0=scale?125:49,y0=216,step=30,x=x0+col*step,y=y0-row*step;
  text(x0,22,'水の量（L）','start');
  for(let i=0;i<=6;i++){
    const px=x0+i*step,py=y0-i*step;
    if(!scale){
      line(x0,py,x0+180,py,i?grid:ink);
      line(px,y0,px,y0-180,i?grid:ink);
      if(i&&(!(i%2)||dx===1))text(px,240,i*dx);
    }
    line(x0-5,py,x0+(scale?9:0),py);
    if(i%interval===0)text(x0-10,py+6,i*dy,'end');
  }
  line(x0,y0,x0,y0-180,ink,{'stroke-width':2});
  if(!scale){
    text(x0+90,266,'時間（分）');
    line(x0,y0,x0+180,y0,ink,{'stroke-width':2});
    const k=180/Math.max(col,row);
    line(x0,y0,x0+k*col,y0-k*row,accent,{'stroke-width':3});
    if(example){
      const dash={'stroke-width':2.5,'stroke-dasharray':'6 4'};
      line(x,y,x0,y,'#9d4305',dash);line(x,y,x,y0,'#9d4305',dash);
    }
  }
  dot(x,y,6.5,'#ffcf42');text(x+13,y+12,'A','start');
  return svg;
}

function equivalentRatioDiagram({view,a,b,n,left,copies}){
  const red='#fce3de',blue='#d7eafa';
  if(view==='ratio'){
    const expr=a+'：'+b+' ＝ '+(left?'□：'+n:n+'：□');
    const {svg,text}=canvas(64,expr);
    svg.style.fontSize='25px';text(150,41,expr);
    return svg;
  }
  if(view==='cards'){
    const r=left?'□':n,s=left?n:'□';
    const {svg,line,text}=canvas(118,'赤と青の比は '+a+' 対 '+b+'。赤 '+r+' 枚、青 '+s+' 枚。');
    svg.style.fontSize='17px';
    for(const x of [100,198])line(x,3,x,115,grid);
    for(const y of [37,76])line(5,y,295,y,grid);
    text(149,25,'赤');text(247,25,'青');
    text(50,63,'比');text(149,63,a);text(247,63,b);
    text(50,102,'枚数');text(149,102,r+' 枚');text(247,102,s+' 枚');
    return svg;
  }
  if(view==='groups'){
    const {svg,text,rect}=canvas(126,'1 組に赤 '+a+' 枚。全部で '+n+' 枚。組の数は □。');
    svg.style.fontSize='17px';
    for(const [label,num,top] of [['1 組',a,7],['全部',n,59]]){
      text(45,top+23,label);
      for(let k=0;k<num;k++)rect(92+(k%10)*20,top+Math.floor(k/10)*27,16,23,red);
    }
    return svg;
  }
  if(view==='tape'){
    const {svg,text,rect}=canvas(148,'赤 '+a+' 区切りが '+n+' cm。青 '+b+' 区切りは □ cm。1 区切りの長さは同じ。');
    svg.style.fontSize='17px';
    text(150,24,'1 区切りの長さは同じ');
    for(const [name,num,top,fill,value] of [['赤',a,40,red,n],['青',b,99,blue,'□']]){
      text(23,top+20,name);
      for(let k=0;k<num;k++)rect(47+k*36,top,36,25,fill);
      text(263,top+20,value+' cm');
    }
    return svg;
  }
  const {svg,text,rect}=canvas(150,'同じ組が '+copies+' 組。赤は全部で '+a*copies+' 枚、青は全部で '+b*copies+' 枚。');
  svg.style.fontSize='17px';
  text(150,24,'線で囲んだところが 1 組');
  text(24,66,'赤');text(24,102,'青');
  const width=240/copies,step=Math.min(22,(width-12)/Math.max(a,b));
  for(let j=0;j<copies;j++){
    const start=46+j*width;
    rect(start,35,width-4,85,'#fff');
    for(const [num,top,fill] of [[a,46,red],[b,82,blue]])
      for(let k=0;k<num;k++)rect(start+5+k*step,top,step-3,25,fill);
  }
  text(150,143,'全部で　赤 '+a*copies+' 枚　青 '+b*copies+' 枚');
  return svg;
}

function inverseDiagram({view,x,y,n,example}){
  const area=view==='area',bands=view==='bags';
  const units=area?['cm','cm']:['袋','枚'],labels=area?['たて','横']:['袋の数','1 袋分'];
  const desc=(area?'同じ面積。':'同じ総枚数。')+labels[0]+'が '+x+' '+units[0]+' のとき、'+labels[1]+' は '+y+' '+units[1]+'。'+labels[0]+' が '+n+' '+units[0]+' のとき、'+labels[1]+' は □ '+units[1]+'。';
  // Only the worked 6 by 5 example is cut into two congruent pieces.
  if(area&&example){
    const {svg,text,rect}=canvas(154,desc+'上下に重ねた同じ長方形 2 枚を、横に並べます。');
    svg.style.fontSize='17px';
    const w=y*13,h=n*13;
    for(const [left,top,fill] of [[38,38,pale],[38,38+h,'#ffedac'],[157,58,pale],[157+w,58,'#ffedac']]){
      rect(left,top,w,h,fill);
    }
    text(38+w/2,25,'はじめ');text(157+w,25,'変えた後');
    text(19,74,x);text(19,93,'cm');text(130,84,'→');text(222,50,'たて '+n+' cm');
    text(38+w/2,139,y+' cm');text(157+w,121,'□ cm');
    return svg;
  }
  const {svg,line,rect,text}=canvas(bands?166:118,desc);
  svg.style.fontSize='17px';
  if(bands){
    text(150,25,'1 区切りが 1 袋分');
    for(const [k,num,top] of [[x,y,58],[n,'□',128]]){
      text(150,top-8,k+' 袋　1 袋に '+num+' 枚');
      for(let j=0;j<k;j++)rect(10+j*280/k,top,280/k,29,j===0?'#ffedac':pale);
      if(example)for(let j=0;j<x*y;j++)line(10+(j+.5)*280/(x*y),top+6,10+(j+.5)*280/(x*y),top+23,ink);
    }
  }else{
    for(const p of [94,195])line(p,3,p,115,grid);
    for(const p of [37,76])line(4,p,296,p,grid);
    text(144,25,'はじめ');text(246,25,'変えた後');
    for(const [i,a,b] of [[0,x,n],[1,y,'□']]){
      const top=63+39*i;
      text(48,top,labels[i]);text(144,top,a+' '+units[i]);text(246,top,b+' '+units[i]);
    }
  }
  return svg;
}

function percentBaseDiagram({view,p,known,forward,example}){
  const scale=view==='scale',cut=view==='cut',left=view==='left';
  const base=forward?known:'□',value=forward?'□':known;
  const rate=scale?p/100+' 倍':p+'%',one=scale?'1 倍':'100%';
  const desc=left?'切った部分 '+rate+'、残り □ %。全体は 100%。':
    one+' が '+base+' cm、'+rate+' が '+value+' cm。';
  const {svg,line,rect,text}=canvas(view==='table'?99:134,desc+(example?' 1 区切りは 20%。':''));
  svg.style.fontSize='17px';
  if(view==='table'){
    for(const x of [82,184])line(x,5,x,94,grid);
    line(3,49,297,49,grid);
    text(42,32,'割合');text(42,80,'長さ');
    text(133,32,one);text(241,32,rate);
    text(133,80,base+' cm');text(241,80,value+' cm');
  }else if(cut||left){
    const width=270*p/100,end=15+width;
    text(150,21,'切る前　100%'+(left?'':'　□ cm'));
    rect(15,55,width,27,pale);rect(end,55,270-width,27,'#ffedac');
    text(15+width/2,47,'切った分');text((285+end)/2,47,'残り');
    text(15+width/2,104,rate);text((285+end)/2,104,left?'□ %':'');
    if(cut)text(15+width/2,127,known+' cm');
    if(example)for(let j=1;j<5;j++)line(15+j*54,55,15+j*54,82);
  }else{
    const step=270/Math.max(p,100);
    for(const [n,label,len,y] of [[100,one,base,35],[p,rate,value,101]]){
      text(15,y-10,label,'start');
      if(step*n<120)text(24+step*n,y+17,len+' cm','start');
      else text(n>100?190:15+step*n,y-10,len+' cm','end');
      rect(15,y,step*n,22,n===100?pale:'#ffedac');
      if(example)for(let j=20;j<n;j+=20)line(15+step*j,y,15+step*j,y+22);
    }
    line(15+100*step,57,15+100*step,123,accent,{'stroke-dasharray':'4 4'});
  }
  return svg;
}

function densityDiagram({plots,unit,table,example}){
  const name=i=>plots.length===1?'':'ABCD'[i];
  const desc=plots.map(([area,n],i)=>name(i)+' '+area+' m² に全部で '+n+' '+unit).join('。');
  const {svg,text,line,rect,dot}=canvas(40+plots.length*46,desc+(example?'。同じ数ずつ分けたときの最初の 1 m² を色で示します。':''));
  svg.style.fontSize='17px';
  const side=example?38:19;
  if(table){
    text(107,23,'面積');text(236,23,unit==='人'?'全部の人数':'全部の本数');
    for(const x of [39,174])line(x,3,x,32+plots.length*46,grid);
  }else{
    text(109,23,example?'● は 1 人':'1 ますは 1 m²');
    text(249,23,'全部で');
  }
  line(4,32,296,32,grid);
  plots.forEach(([area,n],i)=>{
    const y=55+46*i;
    text(16,y+6,name(i));
    text(table?236:249,y+6,n+' '+unit);
    if(table){
      text(107,y+6,area+' m²');line(4,y+23,296,y+23,grid);
      return;
    }
    const start=example?31:32;
    for(let j=0;j<area;j++){
      const x=start+j*side;
      rect(x,example?y-side/2:y,side,side,example&&j===0?'#ffedac':pale);
      if(example)for(let k=0;k<n/area;k++){
        const count=n/area;
        dot(x+side/2+(k-(count-1)/2)*10,y,3.7);
      }
    }
    if(example)text(start+area*side+6,y+6,area+' m²','start');
    else text(start+area*side/2,y-4,area+' m²');
  });
  return svg;
}

function tripDiagram({view,unit,a,b,line:track,example}){
  if(example){
    const desc=view==='time'?a+' m を秒速 '+a/b+' m で進む時間は？':view==='rate'?a+' m を '+b+' 秒で進む速さは？':'秒速 '+a/b+' m で '+b+' 秒進む道のりは？';
    const {svg,line,text}=canvas(123,'一定の速さ。'+desc+' 上は道のり、下は時間。');
    svg.style.fontSize='17px';
    text(7,22,'道のり（m）','start');text(7,118,'時間（秒）','start');
    for(const y of [51,71])line(22,y,278,y,accent,{'stroke-width':2});
    for(let j=0;j<=b;j++){
      const x=22+j*256/b;
      line(x,46,x,76,ink);
      text(x,42,j===0?'0':view==='distance'&&j===b?'□':view==='rate'&&j===1?'□':j===b||j===1?j*a/b:'');
      text(x,94,j===0?'0':j===b&&view==='time'?'□':j);
    }
    return svg;
  }
  if(track){
    const {svg,line,text,dot}=canvas(105,'出発点から '+a+' m がゴール。1 '+unit+'で '+b+' m。');
    svg.style.fontSize='17px';
    const x=22+252*a/b;
    line(22,54,274,54,grid,{'stroke-width':4});
    line(22,54,x,54,accent,{'stroke-width':4});
    for(const pos of [22,x,274])dot(pos,54);
    text(22,39,'出発');text(x,22,'ゴール');text(x,42,a+' m');
    text(274,83,'1 '+unit+'で '+b+' m','end');
    return svg;
  }
  if(view==='groups'){
    const eq=b+' × □ ＝ '+a;
    const {svg,text}=canvas(55,eq);
    svg.style.fontSize='23px';text(150,36,eq);
    return svg;
  }
  const distance=view==='distance',rate=view==='rate';
  const first=rate?'□':distance?a:b,total=distance?'□':a,time=distance||rate?b:'□';
  const {svg,text,line}=canvas(96,'1 '+unit+'で '+first+' m。'+time+' '+unit+'で '+total+' m。');
  svg.style.fontSize='17px';
  text(50,33,'時間');text(50,76,'道のり');
  for(const [x,t,d] of [[147,1,first],[243,time,total]]){
    text(x,33,t+' '+unit);text(x,76,d+' m');
  }
  for(const x of [98,195])line(x,4,x,92,grid);
  line(6,48,294,48,grid);
  return svg;
}

function speedDiagram({records,unit,table,segments}){
  const desc=records.map(([d,t],i)=>'AB'[i]+' さんは '+t+' '+unit+'で '+d+' m').join('。');
  const {svg,rect,text,line}=canvas(132,desc+(segments?'。線で 1 秒分ずつに分けています。':''));
  svg.style.fontSize='17px';
  if(table){
    text(107,21,'かかった時間');text(237,21,'道のり');
    for(const y of [31,79,127])line(4,y,296,y,grid);
    for(const x of [40,177])line(x,3,x,127,grid);
  }else{
    text(108,21,'道のり');text(242,21,'かかった時間');
    line(183,3,183,127,grid);
  }
  const max=Math.max(...records.map(([d])=>d));
  records.forEach(([d,t],i)=>{
    const y=61+48*i;
    text(21,y,'AB'[i]);
    text(table?107:242,y,t+' '+unit);
    const width=136*d/max;
    text(table?237:40+width/2,table?y:y-9,d+' m');
    if(!table){
      rect(40,y-2,width,13);
      if(segments)for(let j=1;j<t;j++)line(40+width*j/t,y-2,40+width*j/t,y+11,accent,{'stroke-width':1.5});
    }
  });
  return svg;
}

function prismNetDiagram({view,n,ready}){
  const regular=(x,y,r,angle=-Math.PI/2,scale=1)=>Array.from({length:n},(_,i)=>{
    const a=angle+2*Math.PI*i/n;
    return [x+r*Math.cos(a),y+scale*r*Math.sin(a)];
  });
  const cap='#ffe4a3',side='#cbe4f4';
  const draw=(svg,points,fill)=>svg.append(svgNode('polygon',{
    points:points.map(p=>p.join(',')).join(' '),fill,stroke:ink,'stroke-width':2,'stroke-linejoin':'round'}));
  if(view==='shape'||view==='rim'||view==='trace'){
    const trace=view==='trace';
    const {svg,line,text,dot}=canvas(156,'底面の形。正'+n+'角形。'+(trace?'印をつけた辺から一周たどります。':''));
    const points=regular(150,66,60,-Math.PI/2+Math.PI/n);
    draw(svg,points,cap);
    if(trace){
      const [a,b]=[points.at(-1),points[0]];
      line(...a,...b,accent,{'stroke-width':5});
      dot((a[0]+b[0])/2,a[1],5,'#fff');
    }
    text(150,147,trace?'印のある辺から一周':'底面の形');
    return svg;
  }
  if(view==='solid'){
    const {svg,line,text}=canvas(189,n+'角柱の箱。上の底面をぬり、かくれた辺を点線で示しています。');
    const top=regular(150,43,85,n===3?-Math.PI/6:-Math.PI/2,.4);
    const lower=top.map(([x,y])=>[x,y+85]);
    const ends=new Set();
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      if(top[i][0]>top[j][0]){
        draw(svg,[top[i],top[j],lower[j],lower[i]],side);ends.add(i);ends.add(j);
      }
    }
    const hidden=(a,b)=>line(...a,...b,ink,{'stroke-dasharray':'4 4','stroke-width':1.4});
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      if(top[i][0]<top[j][0])hidden(lower[i],lower[j]);
      if(!ends.has(i))hidden(top[i],lower[i]);
    }
    draw(svg,top,cap);
    text(150,180,'点線はかくれた辺');
    return svg;
  }
  // The bottom edge of the polygon coincides with one full panel edge.
  const stock=view==='stock',both=view==='closed',w=n===6?41:46;
  const r=w/(2*Math.sin(Math.PI/n)),apothem=r*Math.cos(Math.PI/n);
  const y=9+apothem+r,h=53,x=150-ready*w/2;
  const total=Math.ceil(y+h+(both?apothem+r:0)+34);
  const {svg,rect,text,line}=canvas(total,'底面の '+n+'角形が '+(both?2:1)+' 枚、側面の長方形が '+ready+' 枚つながっています。');
  for(let i=0;i<ready;i++)rect(x+i*w,y,w,h,side);
  const center=x+(Math.floor((ready-1)/2)+.5)*w;
  const attach=sign=>{
    const base=sign===1?y:y+h;
    draw(svg,regular(center,base-sign*apothem,r,sign*Math.PI/2-Math.PI/n),cap);
    line(center-w/2,base,center+w/2,base,'#fff',{'stroke-width':2});
    line(center-w/2,base,center+w/2,base,ink,{'stroke-width':2,'stroke-dasharray':'5 3'});
  };
  attach(1);if(both)attach(-1);
  text(150,total-9,stock?'もうある面':both?'閉じた箱にする展開図':'底面を 1 枚つけたところ');
  return svg;
}

function prismDiagram({view,edge,depth,h,area}){
  const layers=view==='layers'||view==='stackGuide',guide=view==='stackGuide'||view==='axisGuide';
  const upright=layers||view==='upright';
  const desc=layers?'三角形の板を '+h+' 枚重ねた図。1 枚の体積は '+area+' cm³。':
    (upright?'上と下':'左と右')+'が三角形の面。'+(upright?'横':'たて')+'の辺が '+edge+' cm、'+
    (upright?'たて':'横')+'の辺が '+h+' cm。点線はかくれた辺。';
  const {svg,line,text}=canvas(225,desc);
  svg.style.fontSize='18px';
  // Oblique projection. Rotate the axis and the dimension marks together.
  const dx=depth*.40,dy=depth*.28;
  const k=Math.min(200/(upright?edge:h+dx),147/(upright?h+dx:edge));
  const x=54+(235-k*(upright?edge:h+dx))/2,y=44+(152-k*(upright?h+dx:edge))/2;
  const point=(a,b)=>[x+k*(upright?b:a),y+k*(upright?a:b)];
  const face=t=>[point(t,0),point(t,edge),point(t+dx,dy)];
  const [a,b,c]=face(0),[d,e,f]=face(h);
  function polygon(points,fill){
    svg.append(svgNode('polygon',{points:points.map(p=>p.join(',')).join(' '),fill,stroke:ink,'stroke-width':1.8}));
  }
  polygon([a,d,f,c],'#f2f7fa');polygon([b,e,f,c],'#e5edf4');
  if(layers){
    for(let i=1;i<h;i++){
      const [p,q,r]=face(i);
      for(const end of [p,q])line(...r,...end,accent,{'stroke-width':2});
    }
  }else line(...d,...e,ink,{'stroke-dasharray':'5 4'});
  polygon([a,b,c],'#aadfdc');
  if(guide&&!layers)line(...c,...f,accent,{'stroke-width':4});
  const across=(start,end,value)=>{
    const y0=start[1]-13;
    line(start[0],y0,end[0],y0);
    for(const p of [start,end])line(p[0],y0-5,p[0],y0+5);
    text((start[0]+end[0])/2,y0-7,value);
  };
  const down=(start,end,value)=>{
    const x0=start[0]-11;
    line(x0,start[1],x0,end[1]);
    for(const p of [start,end])line(x0-5,p[1],x0+5,p[1]);
    text(x0-7,(start[1]+end[1])/2+6,value,'end');
  };
  if(layers){
    down(a,d,h+' 枚');text(150,24,'1 枚の体積　'+area+' cm³');
  }else{
    across(a,upright?b:d,(upright?edge:h)+' cm');
    down(a,upright?d:b,(upright?h:edge)+' cm');
    text(150,216,guide?'太い線の向きに重ねる':view==='height'?'三角形の面が底面':'底面積　'+area+' cm²');
  }
  return svg;
}

function diameterDiagram({view,length}){
  const round=(x,y,r,attrs={})=>svgNode('circle',{cx:x,cy:y,r,fill:'none',stroke:ink,'stroke-width':2,...attrs});
  if(view==='tapes'){
    const {svg,rect,text,line}=canvas(126,'同じ長さのテープが 4 本。全体で '+length+' cm。最初の 1 本がはてな。');
    svg.style.fontSize='18px';
    text(150,22,length+' cm');
    line(18,34,282,34);for(const x of [18,282])line(x,28,x,40);
    for(let n=0;n<4;n++)rect(18+n*66,47,66,29,n%2?'#edf7f8':pale);
    line(18,88,84,88);for(const x of [18,84])line(x,82,x,94);
    text(51,112,'？ cm');
    return svg;
  }
  if(view==='wheel'||view==='compare'){
    const guide=view==='compare',diameter=72,left=37,right=left+diameter*3.14;
    const {svg,text,line,dot,rect}=canvas(guide?191:148,guide?
      '車輪 1 回転で進む長さを、直径 1 本分と比べた図。':
      '車輪の印が地面に着き、右へ 1 回転してまた地面に着きます。進んだ長さは '+length+' cm。');
    svg.style.fontSize='18px';
    svg.append(round(left,46,36),round(right,46,36,{'stroke-dasharray':'5 3'}));
    for(const x of [left,right]){line(x,10,x,82,accent,{'stroke-width':2});dot(x,46,3);}
    line(88,46,212,46);line(201,40,212,46);line(201,52,212,46);text(150,35,'1 回転');
    line(2,82,298,82,grid);line(left,82,right,82,accent,{'stroke-width':3});
    for(const x of [left,right])dot(x,82,5,'#f0a949');
    if(guide){
      rect(left,101,right-left,12,pale);text(150,136,'円周');
      rect(left,148,diameter,12,'#98cdd3');text(left+diameter/2,182,'直径');
    }else{
      for(const x of [left,right])line(x,95,x,109);
      line(left,102,right,102);text(150,132,length+' cm');
    }
    return svg;
  }
  const radius=view==='radius',guide=view==='halves';
  const label=guide?'直径は中心を通って円のふちからふちまで。中心がちょうどまん中です。':
    radius?'中心から右のふちまで '+length+' cm。左右のふちを結ぶ直径を求めます。':
    '円周は '+length+' cm。中心を通って左右のふちを結ぶ直径を求めます。';
  const {svg,line,text,dot}=canvas(231,label);
  svg.setAttribute('viewBox','0 -10 300 231');
  svg.style.fontSize='18px';
  svg.append(round(150,96,73,{stroke:radius||guide?ink:accent,'stroke-width':3}));
  if(!radius&&!guide){text(150,16,'円周 '+length+' cm');}
  line(77,96,223,96,ink,{'stroke-width':2,'stroke-dasharray':radius||guide?'none':'6 3'});
  if(radius||guide){
    line(150,96,223,96,accent,{'stroke-width':4});
    text(186.5,84,radius?length+' cm':'半径');if(guide)text(113.5,84,'半径');
  }
  dot(150,96,4);text(150,122,'中心');
  for(const x of [77,223]){line(x,100,x,184,grid,{'stroke-dasharray':'3 4'});line(x,173,x,187);}
  line(77,180,223,180);
  text(150,204,guide?'直径':'直径 ？ cm');
  return svg;
}

function cubicUnitsDiagram({view,n}){
  if(view==='edge')return volumeDiagram({view:'solid',w:n,d:n,h:n,metre:true});
  if(view==='face')return volumeDiagram({view:'top',w:n,d:n,h:1});
  if(view==='group'){
    const {svg,text}=canvas(132,'1 こが 1 m³ の立方体が '+n+' こ。');
    svg.style.fontSize='18px';
    text(150,20,'1 こが 1 m³');
    for(let i=0;i<n;i++){
      const col=i%7,row=Math.floor(i/7);
      const g=svgNode('g',{transform:'translate('+(11+40*col)+' '+(42+46*row)+')','data-cube':i});
      for(const [points,fill] of [['0,0 21,0 21,21 0,21',pale],['0,0 9,-8 30,-8 21,0','#effafa'],['21,0 30,-8 30,13 21,21','#98cdd3']])
        g.append(svgNode('polygon',{points,fill,stroke:ink}));
      svg.append(g);
    }
    return svg;
  }
  if(view==='guide'){
    const {svg,text}=canvas(180,'1 辺が 1 m の立方体。横、奥行き、高さはどれも 100 cm。');
    svg.style.fontSize='18px';
    for(const [points,fill] of [['90,52 188,52 188,150 90,150',pale],['90,52 135,18 233,18 188,52','#effafa'],['188,52 233,18 233,116 188,150','#98cdd3']])
      svg.append(svgNode('polygon',{points,fill,stroke:ink}));
    text(139,173,'100 cm');
    text(80,106,'100 cm','end');
    text(201,168,'100 cm','start');svg.lastChild.setAttribute('transform','rotate(-37 201 168)');
    return svg;
  }
  return null;
}

function volumeDiagram({view,w,d,h,metre=false}){
  if(view==='stack'){
    const {svg,rect,text}=canvas(36+h*32,'1 段に '+w*d+' こずつ、同じ段が全部で '+h+' 段。');
    svg.style.fontSize='18px';
    text(150,20,'1 段ずつの数');
    for(let n=0;n<h;n++){
      rect(69,29+32*n,162,30,n%2?pale:'#edf7f8');
      text(150,50+32*n,w*d+' こ');
    }
    return svg;
  }
  if(view==='top'){
    const {svg,rect,text}=canvas(65+d*27,'上から見た 1 段。手前に '+w+' こ、奥まで '+d+' 列。');
    svg.style.fontSize='18px';
    const x=150-w*13.5;
    text(150,20,'上から見た 1 段');
    for(let j=0;j<d;j++)for(let i=0;i<w;i++)rect(x+27*i,31+27*j,27,27,j%2?pale:'#edf7f8');
    text(150,54+27*d,'手前');
    return svg;
  }
  // Parallel projection. Draw only the three visible grids, sharing each boundary.
  const k=Math.min(32,222/(w+.65*d)),dx=k*.65,dy=k*.53;
  const x=55+(222-w*k-d*dx)/2,y=12+dy*d,bottom=y+h*k;
  const {svg,text,line}=canvas(bottom+36,metre?'1 辺 1 m の立方体。小さな立方体が横に '+w+' こ、奥に '+d+' 列、高さは '+h+' 段。':'1 cm³ の立方体を積んだ直方体。横 '+w+' cm、奥行き '+d+' cm、高さ '+h+' cm。');
  const point=(i,j,n)=>[x+k*i+dx*j,bottom-k*n-dy*j];
  function face(name,fill,cols,rows,at){
    const g=svgNode('g',{'data-face':name});
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const points=[at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1)].map(p=>p.join(',')).join(' ');
      g.append(svgNode('polygon',{points,fill,stroke:ink,'stroke-width':1}));
    }
    svg.append(g);
  }
  face('front',pale,w,h,(i,n)=>point(i,0,n));
  face('top','#effafa',w,d,(i,j)=>point(i,j,h));
  face('right','#98cdd3',d,h,(j,n)=>point(w,j,n));
  // Keep the depth dimension outside the solid so it cannot split a cell.
  svg.style.fontSize='18px';
  const a=x+w*k+12,b=a+dx*d;
  line(a,bottom+5,b,bottom+5-d*dy,accent,{'stroke-width':1.8});
  for(const [u,v] of [[a,bottom+5],[b,bottom+5-d*dy]])line(u-3,v-4,u+3,v+4,accent,{'stroke-width':1.8});
  text(242,bottom+26,metre?'奥行き 1 m':'奥行き '+d+' cm');
  text(x-7,y+h*k/2-2,'高さ','end');
  text(x-7,y+h*k/2+19,metre?'1 m':h+' cm','end');
  text(x+w*k/2,bottom+26,metre?'横 1 m':'横 '+w+' cm');
  return svg;
}

function splitAngleDiagram({total,start,parts}){
  const vertical=start===-90,right=total===90;
  const x=vertical?99:right?(start===0?84:216):150,y=vertical?137:142;
  const origin=vertical?'下':start===0?'右':'上';
  const description=parts.map(n=>n===null?'はてな':n+' 度').join('、');
  const {svg,line,dot}=canvas(vertical?274:160,(right?'直角':'一直線の角')+'。'+origin+'向きの辺から反時計回りに '+description);
  const at=(deg,r)=>[x+r*Math.cos(deg*Math.PI/180),y-r*Math.sin(deg*Math.PI/180)];
  const missing=total-parts.reduce((s,n)=>s+(n??0),0);
  const rays=[start];
  for(const n of parts){
    const begin=rays.at(-1),end=begin+(n??missing),target=n===null;
    rays.push(end);
    svg.append(svgNode('path',{d:'M '+x+' '+y+' L '+at(begin,72).join(' ')+
      ' A 72 72 0 0 0 '+at(end,72).join(' ')+' Z',
      fill:target?'#9adce1':pale,stroke:target?accent:ink,'stroke-width':1.6}));
    const [tx,ty]=at((begin+end)/2,104);
    svg.append(svgNode('text',{x:tx,y:ty+6,'text-anchor':'middle','font-size':target?24:19,
      'font-weight':target?700:500,fill:target?accent:ink},target?'？':n+'°'));
  }
  for(const a of rays)line(x,y,...at(a,126),ink,{'stroke-width':2.2});
  dot(x,y,3.5,ink);
  return svg;
}

function benchmarkDiagram({a,b,c,d,phase}){
  const pair='A は '+b+' 分の '+a+'、B は '+d+' 分の '+c;
  if(phase==='line'){
    const {svg,line,dot,text}=canvas(146,'0 から 1 を '+b+' 等分し、0 から右に '+a+' 目もり進んだ点 A。B は '+d+' 分の '+c);
    const {mark,frac}=fractionMarks(svg,line);
    const x=i=>18+264*i/b;
    line(18,42,282,42);
    for(let i=0;i<=b;i++)line(x(i),i&&i<b?35:30,x(i),i&&i<b?49:54);
    mark(x(a),17,'A',18);dot(x(a),42,5);text(18,75,'0');text(282,75,'1');
    mark(111,110,'B',18);frac(166,110,c,d);
    return svg;
  }
  if(phase==='strips'||phase==='half'){
    const half=phase==='half';
    const {svg,line,text,rect}=canvas(152,'同じ長さの帯。色の部分は '+pair+(half?'。中央に半分の線。':'。'));
    for(const [n,k,y,id] of [[a,b,38,'A'],[c,d,114,'B']]){
      text(14,y-10,id+'　'+n+'/'+k,'start');
      for(let j=0;j<k;j++)rect(15+j*270/k,y,270/k,27,j<n?'#65b9cb':'#fff');
    }
    if(half){
      text(150,22,'半分');
      line(150,28,150,148,'#994400',{'stroke-dasharray':'5 3','stroke-width':2});
    }
    return svg;
  }
  const blank=phase==='missing';
  const {svg,line}=canvas(82,blank?b+' 分の '+a+' は '+d+' 分の 四角':pair);
  const {mark,frac}=fractionMarks(svg,line);
  if(blank)mark(150,41,'＝');
  else {mark(36,41,'A',18);mark(184,41,'B',18);}
  frac(86,41,a,b);frac(234,41,blank?'□':c,d);
  return svg;
}

function fractionDecimalDiagram({n,d,phase,start}){
  if(phase==='share'){
    const {svg,rect,text}=canvas(138,n+' L を '+d+' 人で等分。上は 1 L ずつ、下の最初の 1 区切りが 1 人分。');
    for(const [count,y] of [[n,32],[d,102]])for(let i=0;i<count;i++)
      rect(14+i*272/count,y,272/count,26,y===102&&!i?'#65b9cb':'#fff');
    text(150,22,'全部で '+n+' L');
    for(let i=0;i<n;i++)text(14+(i+.5)*272/n,51,'1 L');
    text(150,92,d+' 人で等分（色の部分が 1 人分）');
    return svg;
  }
  if(phase==='grid'){
    const {svg,rect,text}=canvas(184,'たて 10、横 10 の正方形。上の列の左から '+n+' マスに色。');
    text(150,20,'たて 10 × 横 10');
    for(let i=0;i<100;i++)rect(75+15*(i%10),29+15*Math.floor(i/10),15,15,i<n?'#65b9cb':'#fff');
    return svg;
  }
  if(phase==='line'){
    const {svg,line,dot,text}=canvas(94,start+' から 2。1 から 2 を '+d+' 等分。1 の右に '+(n-d)+' 目もり進んだ点。');
    const x=i=>18+264*(i-start*d)/((2-start)*d);
    line(18,50,282,50);
    for(let i=start*d;i<=2*d;i++){
      const len=i%d?6:14;
      line(x(i),50-len,x(i),50+len);
      if(i%d===0)text(x(i),83,i/d);
    }
    dot(x(n),50,5);
    return svg;
  }
  const {svg,line}=canvas(76,d+' 分の '+n);
  fractionMarks(svg,line).frac(150,38,n,d);
  return svg;
}

function commonGridDiagram({a,b,c,d,phase,grid}){
  const pair=b+' 分の '+a+' と '+d+' 分の '+c;
  if(phase==='minimum'||phase==='left'){
    const {svg,line}=canvas(82,'左から '+pair);
    const {mark,frac}=fractionMarks(svg,line);
    frac(81,41,a,b);mark(150,41,'と',18);frac(219,41,c,d);
    return svg;
  }
  const {svg,rect,text,line}=canvas(grid?181:150,'同じ長さの帯。'+(a?'色の部分は上から '+pair:'上は '+b+' 等分、下は '+d+' 等分。')+
    (grid?'点線を足して両方を '+grid+' 等分。':''));
  const band=(y,n,k,label)=>{
    text(150,y-12,label+(grid?'　もとは ':'　')+(n?n+'/'+k:k+' 等分'));
    for(let j=0;j<k;j++)rect(15+j*270/k,y,270/k,35,j<n?'#65b9cb':'#fff');
    if(grid)for(let j=1;j<grid;j++){
      if(j*k%grid===0)continue;
      const x=15+270*j/grid;
      line(x,y,x,y+35,ink,{'stroke-dasharray':'4 3','stroke-width':1.5});
    }
  };
  band(32,a,b,'上');band(105,c,d,'下');
  if(grid)text(150,169,'点線でそろえると '+grid+' 等分');
  return svg;
}

function reductionDiagram({n,d,phase}){
  if(phase==='reduce'||phase==='continue'){
    const more=phase==='continue';
    const {svg,line}=canvas(80,d+' 分の '+n+(more?' は '+d/2+' 分の '+n/2:''));
    const {mark,frac}=fractionMarks(svg,line);
    frac(more?86:150,40,n,d);
    if(more){mark(150,40,'＝');frac(214,40,n/2,d/2);}
    return svg;
  }
  const guide=phase==='pair'||phase==='again';
  const {svg,text,line,rect}=canvas(guide?164:88,'帯を '+d+' 等分。左から '+n+' こに色。'+
    (guide?'下は同じ長さの帯を 2 こずつまとめたもの。':''));
  const band=(y,k)=>{
    const width=270/d*k;
    for(let i=0;i<d/k;i++)rect(15+i*width,y,width,32,i<n/k?'#65b9cb':'#fff');
  };
  text(150,20,d+' 等分したうち 色は '+n+' こ');
  band(32,1);
  if(guide){
    line(15+270*n/d,64,15+270*n/d,119,ink,{'stroke-dasharray':'3 3'});
    text(n*2>d?97:204,96,'2 こずつ ↓');
    band(119,2);
  }
  return svg;
}

function mixedNumberDiagram({w,r,d,phase}){
  const n=w*d+r,spoken=w+' と '+d+' 分の '+r;
  if(phase==='whole'||phase==='reverse'){
    const reverse=phase==='reverse';
    const {svg,line}=canvas(84,reverse?d+' 分の '+n+' は '+w+' と '+d+' 分の 空らん':
      spoken+' は '+d+' 分の 空らん');
    const {mark,frac}=fractionMarks(svg,line);
    const x=reverse?184:53;
    mark(x,41,w,30);frac(x+40,41,reverse?'□':r,d);
    mark(147,41,'＝');frac(reverse?75:215,41,reverse?n:'□',d);
    return svg;
  }
  if(phase==='units'){
    const {svg,line,rect,text}=canvas(188,'長さが 1 の帯が 4 本。下は 1 本を 5 等分した見本。');
    for(let i=0;i<w;i++){
      rect(53,4+i*30,190,21);text(264,20+i*30,'1');
    }
    line(10,128,290,128,grid);
    text(148,149,'1 本を 5 等分した 見本');
    for(let i=0;i<d;i++)rect(53+190*i/d,157,190/d,21,i===0?'#ffdc8c':'#fff');
    return svg;
  }
  if(phase==='end'||phase==='steps'){
    const limit=w+1,unit=254/(limit*d),x=i=>23+i*unit;
    const {svg,line,text,dot}=canvas(121,'数直線。1 を '+d+' 等分。点は '+spoken+'。');
    line(x(0),62,x(limit*d),62,ink,{'stroke-width':2});
    for(let i=0;i<=limit*d;i++){
      const whole=i%d===0,h=whole?14:7;
      line(x(i),62-h,x(i),62+h,ink,{'stroke-width':whole?2:1.5});
      if(whole)text(x(i),97,i/d);
    }
    if(phase==='steps'){
      line(x(w*d),62,x(n),62,accent,{'stroke-width':5});
      text(x(w*d)-13,24,'ここから');line(x(w*d),29,x(w*d),44,accent);
    }
    dot(x(n),62,6);text(x(n),24,'↓');
    return svg;
  }
  const split=phase==='split',pitch=252/n;
  const {svg,line,rect,text}=canvas(161,split?spoken+'。上の 1 を下では 7 等分。はしは同じ 2 こ。':
    d+' 分の '+n+'。'+n+' こから '+d+' こを 1 にまとめる。');
  const band=(y,joined)=>{
    if(joined){rect(24,y,d*pitch,30);text(24+d*pitch/2,y+20,'1');}
    for(let i=joined?d:0;i<n;i++)rect(24+pitch*i,y,pitch,30,i<d?pale:'#ffdc8c');
  };
  text(150,18,split?'1 と 7 分の 2':'9 分の 13');
  band(28,split);band(118,!split);
  line(24+d*pitch,58,24+d*pitch,118,ink,{'stroke-dasharray':'3 3'});
  text(24+d*pitch/2,93,split?'7 等分する ↓':'1 にまとめる ↓');
  return svg;
}

export function renderQuestionDiagram(q){
  if(q.boxTask)return {prompt:q.display,svg:['map','example'].includes(q.boxTask.view)?missingStart(q.boxTask):null};
  if(q.waterChange)return {prompt:q.display,svg:waterChangeFigure(q.waterChange)};
  if(q.scaleSpan)return {prompt:q.display,svg:scaleSpanFigure(q.scaleSpan)};
  if(q.lengthGap)return {prompt:q.display,svg:lengthGapFigure(q.lengthGap)};
  if(q.trioTask)return {prompt:q.display,svg:['cards','example'].includes(q.trioTask.view)?trioCards(q.trioTask):null};
  if(q.swapTask)return {prompt:q.display,svg:['picture','example'].includes(q.swapTask.view)?swapGroups(q.swapTask):null};
  if(q.undoTask)return {prompt:q.display,svg:['flow','undo','example'].includes(q.undoTask.view)?undoStory(q.undoTask):null};
  if(q.pollTask)return {prompt:q.display,svg:pollDiagram(q.pollTask)};
  if(q.barTask)return {prompt:q.display,svg:compareBars(q.barTask)};
  if(q.bandTask)return {prompt:q.display,svg:bandDiagram(q.bandTask)};
  if(q.pairTask)return {prompt:q.display,svg:medianDiagram(q.pairTask)};
  if(q.lineRead)return {prompt:q.display,svg:readingDiagram(q.lineRead)};
  if(q.spreadTask)return {prompt:q.display,svg:spreadDiagram(q.spreadTask)};
  if(q.modeTask)return {prompt:q.display,svg:modeDiagram(q.modeTask)};
  if(q.frequency)return {prompt:q.display,svg:frequencyDiagram(q.frequency)};
  if(q.plotTask)return {prompt:q.display,svg:plotDiagram(q.plotTask)};
  if(q.equalRatio)return {prompt:q.display,svg:equivalentRatioDiagram(q.equalRatio)};
  if(q.inverseTask)return {prompt:q.display,svg:inverseDiagram(q.inverseTask)};
  if(q.percentBase)return {prompt:q.display,svg:percentBaseDiagram(q.percentBase)};
  if(q.densityTask)return {prompt:q.display,svg:densityDiagram(q.densityTask)};
  if(q.tripTask)return {prompt:q.display,svg:tripDiagram(q.tripTask)};
  if(q.speedTask)return {prompt:q.display,svg:speedDiagram(q.speedTask)};
  if(q.netTask)return {prompt:q.display,svg:prismNetDiagram(q.netTask)};
  if(q.prismTask)return {prompt:q.display,svg:prismDiagram(q.prismTask)};
  if(q.diameterTask)return {prompt:q.display,svg:diameterDiagram(q.diameterTask)};
  if(q.cubicUnits)return {prompt:q.display,svg:cubicUnitsDiagram(q.cubicUnits)};
  if(q.volumeBox)return {prompt:q.display,svg:volumeDiagram(q.volumeBox)};
  if(q.splitAngle)return {prompt:q.display,svg:splitAngleDiagram(q.splitAngle)};
  if(q.benchmark)return {prompt:q.display,svg:benchmarkDiagram(q.benchmark)};
  if(q.fractionDecimal)return {prompt:q.display,svg:fractionDecimalDiagram(q.fractionDecimal)};
  if(q.commonGrid)return {prompt:q.display,svg:commonGridDiagram(q.commonGrid)};
  if(q.reduction)return {prompt:q.display,svg:reductionDiagram(q.reduction)};
  if(q.mixedNumber)return {prompt:q.display,svg:mixedNumberDiagram(q.mixedNumber)};
  if(q.fractionProduct)return {prompt:q.display,svg:fractionProductDiagram(q.fractionProduct)};
  if(q.fractionDivisor)return {prompt:q.display,svg:fractionDivisorDiagram(q.fractionDivisor)};
  if(q.decimalQuotient)return {prompt:q.display,svg:q.decimalQuotient.phase==='pieces'?null:decimalQuotientDiagram(q.decimalQuotient)};
  if(q.decimalProduct)return {prompt:q.display,svg:q.decimalProduct.phase==='mass'?null:decimalProductDiagram(q.decimalProduct)};
  if(q.exchange)return {prompt:q.display,svg:q.exchange.phase==='story'?null:exchangeDiagram(q.exchange)};
  if(q.columnProduct)return {prompt:q.display,svg:q.columnProduct.phase==='story'?null:productDiagram(q.columnProduct)};
  if(q.divisionWork)return {prompt:q.display,svg:divisionPrefix(q.divisionWork)};
  if(q.mean)return {prompt:q.display,svg:meanDiagram(q.mean,q.component||q.reviewMean,q.reviewMean)};
  if(q.elapsed)return {prompt:q.display,svg:q.component||q.reviewLine?elapsedLine(q.elapsed,q.reviewLine):null};
  if(q.squareUnits)return {prompt:q.display,svg:q.component||q.reviewUnit?squareUnitDiagram(q.squareUnits.edge,q.reviewUnit):null};
  if(q.triangle)return {prompt:q.display,svg:triangleDiagram(q.triangle,q.joinCopy)};
  if(q.ratioFigure)return {prompt:q.display,svg:ratioDiagram(q.ratioFigure)};
  if(q.band)return {prompt:q.display,svg:factorBands(q.band)};
  if(q.quantity)return {prompt:q.display,svg:q.circle?circleMeasure(q.circle):null};
  if(q.solids)return {prompt:q.prompt,svg:solidOptions(q)};
  if(q.net)return {prompt:q.prompt,svg:netDrawing(q.net)};
  if(q.point)return {prompt:q.prompt,svg:locationDrawing(q.point)};
  if(q.box)return {prompt:q.prompt,svg:boxDrawing()};
  if(q.diagonals)return {prompt:q.prompt,svg:diagonals()};
  const fig=diagramFor(q);
  if(!fig)return {prompt:q.prompt,svg:null};
  const {data:d,prompt}=fig;
  const renderers={line:lineGraph,points:lineGraph,bar:bars,scale,ruler:scale,tape:strips,blocks:strips,
    percent:composition,composition,dots};
  return {prompt:q.display||prompt,svg:renderers[d.type](d)};
}
