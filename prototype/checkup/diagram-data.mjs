// Presentation data only. Diagram extraction never reads the answer.
export const diagramFamilies=Object.freeze({
  G4LINE:'line',G4B2READ:'line',G4B2TWO:'line',G4B4GRAPH:'points',
  G3BAR:'bar',G3B3BARREAD:'bar',CHARTCOPY:'bar',G3B3BARSCALE:'scale',G3B2SCALE:'scale',
  G3B3TICKS:'ruler',G3B3TAPE:'tape',ALIGN:'blocks',TRACE:'blocks',LENDIFF:'blocks',
  G3FWHOLE:'blocks',G3DMEAN:'blocks',EQUALPIECE:'blocks',
  G5CHART:'percent',G5B2GRAPHTOTAL:'composition',G5B3BAND:'composition',G6DOT:'dots',
});

export function diagramFor(q){
  if(q.barTask)return {prompt:q.display,data:{type:'bar',rows:[['',q.barTask.levels]],unitPerTick:q.barTask.unit}};
  const family=q.lineRead?.change?'G4LINE':q.lineRead?'G4B2READ':q.id.replace(/-?\d+$/,'');
  const type=diagramFamilies[family];
  if(!type)return null;
  const lines=q.prompt.split('\n');
  const omitted=new Set();
  const take=(line,i)=>{omitted.add(i);return line;};
  let data;
  if(type==='line'||type==='points'){
    const series=[[],[]],ticks=[];
    lines.forEach((line,i)=>{
      const match=/^\s*(\d+)｜(.+)$/.exec(line);
      if(!match)return;
      take(line,i);
      const y=Number(match[1]);ticks.unshift(y);
      const cells=match[2].trim().split(/\s+/);
      cells.forEach((mark,col)=>{
        const x=type==='line'?col/2:col;
        if(mark==='●'||mark==='◎')series[0].push([x,y]);
        if(mark==='○'||mark==='◎')series[1].push([x,y]);
      });
    });
    lines.forEach((line,i)=>{if(/^\s*(?:A\s+B\s+C|0\s+1\s+2)\s*$/.test(line))take(line,i);});
    if(q.lineRead)omitted.add(lines.indexOf(q.lineRead.labels.join('　')));
    if(!ticks.length)return null;
    const unit=/単位は\s*([^\s。]+)/.exec(lines[0])?.[1]||(family==='G4LINE'?'回':'');
    data={type,ticks,series:series.filter(s=>s.length).map(s=>s.sort((a,b)=>a[0]-b[0])),labels:q.lineRead?.labels??(type==='line'?['A','B','C']:['0','1','2']),unit};
  }else if(type==='bar'){
    const rows=[];
    const [a,b,...rest]=q.args;
    if(family==='CHARTCOPY'){
      const optionMode=rest.at(-1)===0;
      if(optionMode){
        const values=rest.slice(0,6);
        for(let i=0;i<3;i++)rows.push([String(i+1),values.slice(i*2,i*2+2)]);
      }else rows.push(['',[a,b]]);
      lines.forEach((line,i)=>{if(line.includes('■')||/^[123]：A：.*なし/.test(line))take(line,i);});
    }else if(family==='G3BAR'){
      const factor=Number(/■1こ分は\s*(\d+)/.exec(q.prompt)?.[1]);
      if(!factor||a%factor||b%factor)return null;
      const original=lines.filter(line=>/^[AB]\s+■/.test(line));
      const counts=original.map(line=>[...line.matchAll(/■/g)].length);
      const converted=[a/factor,b/factor];
      // Preserve the source order where it is consistent, otherwise use the assessed quantities.
      rows.push(['',counts.length===2&&counts.slice().sort().join()===converted.slice().sort().join()?counts:converted]);
      lines.forEach((line,i)=>{if(/^[AB]\s+■/.test(line))take(line,i);});
    }else{
      rows.push(['',[b]]);
      lines.forEach((line,i)=>{if(/^0\s*→/.test(line))take(line,i);});
    }
    if(family==='G3B3BARREAD'){
      const index=lines.findIndex(line=>line.includes('■一つが'));
      if(index>=0)lines[index]=lines[index].replace('■一つが','1目盛りが');
      data={type,rows,unitPerTick:a};
    }else data={type,rows};
  }else if(type==='scale'||type==='ruler'){
    const i=lines.findIndex(line=>/^[│▲AB](?:\s+[│▲AB])+$/.test(line.trim()));
    if(i<0)return null;
    const marks=take(lines[i],i).trim().split(/\s+/);
    const bounds=lines[i-1].match(/\d+\s*(?:cm|g|こ)/g);
    if(bounds?.length!==2)return null;
    data={type,marks,bounds,vertical:family==='G3B3BARSCALE'};
  }else if(type==='tape'){
    const i=lines.findIndex(line=>/^［.+｜.+］$/.test(line));
    if(i<0)return null;
    const labels=take(lines[i],i).slice(1,-1).split('｜');
    data={type,labels,total:lines[i-1],leftKnown:!labels[0].includes('□'),whole:q.args[0],known:q.args[1]};
    take(lines[i-1],i-1);
  }else if(type==='blocks'){
    const rows=[];
    lines.forEach((line,i)=>{
      const m=/^(.*?)[　： ]*([■□](?:\s+[■□])*)$/.exec(line);
      if(!m)return;
      take(line,i);
      rows.push([m[1].replace(/[　： ]+$/,'').trim(),m[2].replace(/\s/g,'')]);
    });
    if(!rows.length)return null;
    data={type,rows};
  }else if(type==='dots'){
    const rows=[];
    lines.forEach((line,i)=>{
      const m=/^(\d+)｜(●+)$/.exec(line);
      if(m){take(line,i);rows.push([Number(m[1]),m[2].length]);}
    });
    if(!rows.length)return null;
    data={type,rows};
  }else if(type==='percent'){
    const m=/「([^」]+)」の部分は\s*(\d+)%\s*の目盛から\s*(\d+)%/.exec(q.prompt);
    if(!m)return null;
    data={type,label:m[1],start:Number(m[2]),end:Number(m[3])};
  }else{
    const parts=family==='G5B3BAND'
      ? [{label:'選んだ部分',total:q.args[1],ratio:q.args[0]/q.args[1]}]
      : [...q.prompt.matchAll(/([AB])は全体\s*(\d+)\s*人、その\s*(\d+)%/g)]
        .map(([,label,total,num])=>({label,total:Number(total),ratio:Number(num)/100}));
    if(!parts.length)return null;
    data={type,parts,pie:q.prompt.includes('円グラフ')};
  }
  return {data,prompt:lines.filter((_,i)=>!omitted.has(i)).join('\n')};
}
