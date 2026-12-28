// Fruit keeps its identity when rows are combined. The card covers
// exactly the counted prefix, leaving the first uncounted fruit visible.
function together([a,b,reverse],cover){
 const first=reverse?'なし':'りんご',next=reverse?'りんご':'なし'
 const n=a+b,start=200-(n-1)*30,cut=start+60*a-30
 const picture=(joined,count,done=false)=>{
  let art=done?halo(start-28,52,60*n-4,111):''
  if(!joined)art+=box(8,30,384,79,'#eff9f6',sea,30)+box(8,126,384,79,'#eff9f6',sea,30)
  for(let i=0;i<n;i++){
   const initial=i<a,j=initial?i:i-a
   const [dx]=getLocalDots(initial?a:b,'horizontal',26)[j]
   const x=joined?start+i*60:200+dx,y=joined?95:initial?71:168
   art+=at('fruit'+i,x,y,fruit(i,initial!==reverse?'apple':'pear'))
   if(joined&&i<count)art+=word(x,151,i+1,25,i<a?sea:navy)
  }
  if(joined){
   if(cover&&count>a&&!done)art+=box(start-28,53,60*a-4,111,'#d6f4ee',sea,12)+word(start+(a-1)*30,120,a+'こ',30)
   if(count===a)art+=line(start-23,165,cut-7,165,sea)
   if(!done&&count>a)art+=point(start+60*(count-1),60)
   if(done)art+=word(200,209,'くだもの　'+n+'こ',28)
  }
  return art
 }
 const intro=!reverse?'りんごと なし。どちらも くだものだね。':
  b===3?'こんどは なしから かぞえるよ。':'りんごを 1こ ふやしたよ。'
 const out=[frame(intro,picture(false,0)),
  frame(first+'は '+a+'こ。'+(cover?'この かずを のこすよ。':'ここから つづけるよ。'),picture(true,a))]
 for(let i=1;i<=b;i++)out.push(frame(i===1?a+'の つぎ。ここが '+(a+1)+'こめ。':(a+i)+'。',picture(true,a+i)))
 out.push(frame(next+'も いれて、ぜんぶで '+n+'こ。',picture(true,n,true)))
 return out
}

function packs([size,groups,left],scale){
 const n=size*groups+left,stride=45,origin=200-(n-1)*stride/2
 const steps=equalRows(groups,size).map(row=>row.length)
 if(left)steps.push(left)
 const out=[]
 const where=i=>origin+(i-.5)*stride
 const label=size===2?'ふたつ':'みっつ'
 const start=[[67,94],[105,148],[134,72],[192,137],[224,80],[283,145],[330,81]]
 const button=(on)=>ball(16,on?sun:sea)+[-5,5].map(x=>`<circle cx="${x}" r="3" fill="white"/>`).join('')
 for(let k=0;k<=steps.length;k++){
  const total=steps.slice(0,k).reduce((s,t)=>s+t,0)
  const last=k===steps.length
  let art=word(200,30,label+'ずつ',24)
  if(scale){
   art+=line(where(0),153,where(n),153)
   for(let i=0;i<=n;i++)art+=line(where(i),146,where(i),161)+word(where(i),187,i,20)
  }
  for(let j=0;j<k;j++){
   const len=steps[j],a=where(j*size),b=where(j*size+len),rest=len<size
   if(scale){
    const color=rest?'#a44506':navy
    art+=`<path d="M${a} 140 Q${(a+b)/2} ${rest?101:70} ${b} 140" fill="none" stroke="${color}" stroke-width="4"/>`+word((a+b)/2,rest?114:96,'＋'+len,20,color)
   }else{
    art+=box(a+2,69,b-a-4,75,rest?'#fff2d5':'#e6f7f3',rest?'#a44506':sea,18)
    if(rest)art+=word((a+b)/2,65,'1こ',19,'#95430b')
   }
  }
  for(let i=0;i<n;i++){
   const lit=i>=total-steps[k-1]&&i<total
   const [x,y]=scale?[origin+i*stride,57]:k?[origin+i*stride,106]:start[i]
   art+=at('button'+i,x,y,button(lit))
  }
  if(scale)art+=at('cursor'+total,where(total),153,ball(7,sun))
  if(!scale&&k){
   const lo=where(0)+3,hi=where(total)-3
   art+=line(lo,155,hi,155,navy)+line(lo,146,lo,155,navy)+line(hi,146,hi,155,navy)
   art+=word((lo+hi)/2,189,(last?'ぜんぶで ':k===1?'':'ここまで ')+total+'こ',22,navy)
  }
  if(scale&&last)art+=word(200,220,'ぜんぶで '+n+'こ',24)
  const text=k===0?(scale?'ボタン '+size+'こで、'+label+' すすむよ。':size===3?'おなじ 7こを、みっつずつ。':left?'こんどは 1こ ふやすよ。':'ボタンを '+label+'ずつ まとめるよ。'):
   last&&left?'のこりは 1こ。'+(n-1)+'の つぎで '+n+'こ。':
   k===1?'はじめの '+size+'こ。':'また '+size+'こで、'+total+'こ。'
  out.push(frame(text,art))
 }
 return out
}

function times([each,n],tape){
 const rows=equalRows(n,each),layout=tapeLayout(n)
 const total=each*n
 const out=[]
 for(let k=0;k<4;k++){
  const strip=tape&&k>0
  const summands=rows.map(group=>group.length).join(' ＋ ')
  let art=word(200,29,k===0?'ひとさらに '+each+'こ':each+'こずつ　'+n+'さら',24)
  for(const [j,items] of rows.entries()){
   const {x,width}=layout[j],unit=strip?each*29:k?Math.min(134,width-6):136
   if(!k&&j)continue
   const cx=strip?200+(x-200)*unit/width:k?x:200,y=k?91:105
   let shape=box(-unit/2,-39,unit,78,strip?(j%2?'#a0dfd3':'#d2f5ed'):'#fff6de',strip?sea:'#9d5a1f',strip?0:35)
   for(const i of items){
    const dx=(i-(each-1)/2)*(strip?29:Math.min(39,unit/each))
    if(strip&&i)shape+=line(dx-14.5,-36,dx-14.5,36,sea,1,'stroke-dasharray="4 4"')
    shape+=at('food'+j+'-'+i,dx,0,strip?ball(8):fruit(i,'apple',Math.min(.84,unit/(each*48))))
   }
   art+=at('plate'+j,cx,y,shape)
   if(k===1)art+=word(cx,158,strip?'①②③④'[j]:(j+1)+'さらめ',21)
   if(k===2)art+=word(cx,158,each+'こ',22,sea)
  }
  if(k===0)art+=word(200,196,'これが ひとつぶん',24)
  if(k===1&&strip)art+=word(200,206,'ひとさらずつ　'+n+'さら',23)
  if(k===2&&strip){
   const a=200-total*14.5,b=400-a
   art+=line(a,171,b,171,navy)+line(a,164,a,171,navy)+line(b,164,b,171,navy)+word(200,207,'ぜんぶで '+total+'こ',25)
  }else if(k===2)art+=word(200,207,summands+' ＝ '+total,24)
  if(k===3){
   art+=word(91,167,'ひとさら',19,sea)+word(199,167,'さらの かず',19,navy)+word(310,167,'ぜんぶ',19)
   art+=word(91,209,each,31,sea)+word(145,209,'×',25)+word(199,209,n,31,navy)+word(254,209,'＝',25)+word(310,209,total,31)
  }
  out.push(frame([
   n===4?'ひとさらは 3このまま。':each===3?'こんどは ひとさらに 3こ。':'ひとさらに りんごが '+each+'こ。',
   tape?'この テープが '+n+'さらぶん。':'同じ かずの おさらが '+n+'さら。',
   tape?'はしまで かぞえると '+total+'こ。':rows.map(()=>each).join(' たす ')+' で '+total+'こ。',
   each+'こが '+n+'さらぶん。'+each+' かける '+n+' は '+total+'。'
  ][k],art))
  if(!k&&tape){
   let demo=word(200,28,'ひとさらぶん',24)+box(200-each*14.5,146,each*29,46,'#d2f5ed',sea,0)
   for(let i=0;i<each;i++){
    const dx=200+(i-(each-1)/2)*29
    demo+=at('apple'+i,dx,76,fruit(i,'apple',.66))+line(dx,101,dx,137,sea,2,'stroke-dasharray="3 4"')+at('cell'+i,dx,169,ball(8))
    if(i)demo+=line(dx-14.5,146,dx-14.5,192,sea,1,'stroke-dasharray="4 4"')
   }
   out.push(frame('りんご 1こに、テープの ひとます。',demo))
  }
 }
 return out
}
