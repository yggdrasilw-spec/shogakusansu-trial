// Keep one identity per observation, including zero. Unknown values never enter a count.
const say54=(s,art)=>({...frame(s,art,s.replaceAll('1つ','ひとつ').replaceAll('2つ','ふたつ').replaceAll('1回','いっかい').replaceAll('1だん','いちだん')
 .replaceAll('行ごと','ギョウゴト').replaceAll('丸は','マルワ').replaceAll('玉の 数','タマノカズ').replaceAll('冊数','サッスウ').replaceAll('5分以上','ゴフンイジョウ').replaceAll('1人','ひとり').replaceAll('2人','ふたり').replaceAll('4人','よにん').replaceAll('5人','ごにん').replaceAll('3人','さんにん')
 .replaceAll('5つ','いつつ').replaceAll('5分','ごふん').replaceAll('1枚','いちまい').replaceAll('1こ','いっこ').replaceAll('6こ','ろっこ')
 .replaceAll('赤','あか').replaceAll('青','あお').replaceAll('行を','ギョウを').replaceAll('行と','ギョウと').replaceAll('行に','ギョウに')
 .replaceAll('列を','れつを').replaceAll('印','しるし').replaceAll('札','フダ').replaceAll('丸','まる').replaceAll('星','ほし')
 .replaceAll('20冊','ニジュッサツ').replaceAll('4冊','ヨンサツ').replaceAll('2冊','ニサツ').replaceAll('冊','さつ').replaceAll('9こ','きゅうこ').replaceAll('10こ','じゅっこ').replaceAll('0こ','れいこ')
 .replace(/\d+/g,n=>number51(+n))),reveal48:true})
const sym54=['●','▲','■'],forms54=['丸','三角','四角']
const tally54=(seq,target)=>[...seq].filter(x=>+x===target).length
function sortmarksStory([seq,j],alt){
 const marks=[...seq].map(Number),n=tally54(seq,j),shape=forms54[j]
 const lines=['形の カードが 5枚 あります。',
  alt?'左の 1枚を 見て、同じ 形の 行に 印を つけます。':'左の 1枚を、同じ 形の 行に 入れます。',
  alt?'次の カードにも、印は 1つです。':'次も 形を 合わせます。',
  alt?'カード 1枚に 印が 1つ。全部で 5つです。':'全部 分けたら、行ごとに 数えます。',
  n?shape+'は '+n+'枚です。':'四角は 1枚も ないので 0枚です。']
 return lines.map((s,k)=>{
  const used=[0,1,2,5,5][k]
  let art=many(3,i=>{
   const y=63+43*i,on=k===4?i===j:k>0&&k<3&&i===marks[used-1]
   return box(18,y,364,43,on?gold45:'white',ink,1)+line(97,y,97,y+43,ink,2)+line(291,y,291,y+43,ink,2)+
    word(57,y+29,forms54[i],20)+(k===4?word(337,y+29,tally54(seq,i)+'枚',20):'')
  })
  marks.forEach((v,i)=>{
   const x=64+68*i,y=84+v*43,slot=132+tally54(seq.slice(0,i),v)*51,done=i<used
   art+=at('card54-'+i,!alt&&done?slot:x,!alt&&done?y:30,box(-21,-19,42,38,alt&&done?shade47:'white',ink,3)+word(0,8,sym54[v],23))
   if(alt&&done)art+=step48(k===3&&i>=2?(i-2)*3:0,line(slot-5,y+12,slot+5,y-12,navy,5))
  })
  return say54(s,art+result51(k===4?shape+'　'+n+'枚':!used?'1枚ずつ 見る':alt?'印は '+used+'つ':used+'枚 分けた'))
 })
}
const shape54=v=>v%2?'★':'●',hue54=v=>v<2?'赤':'青'
function meetcellStory([seq,row,col],alt){
 const a=[...seq].map(Number),j=row*2+col,n=tally54(seq,j),color=hue54(j),shape=col?'星':'丸'
 const lines=[color+'の '+shape+'を 数えます。',alt?color+'い 札だけ 残します。':'左で '+color+'の 行を 見つけます。',
  alt?'その中の '+shape+'だけ 見ます。':'上で '+shape+'の 列を 見つけます。',
  alt?n?'色も 形も 合う 札を 並べます。':'青い 札の 中に 星は ありません。':n?'行と 列が 重なる ますに 入れます。':'両方に 合う 札が ないので、0を 書きます。',
  color+'の '+shape+'は '+n+'枚です。']
 return lines.map((s,k)=>{
  const cx=i=>186+118*i,cy=i=>122+45*i
  let art=''
  if(!alt){
   art=many(2,i=>word(86,cy(i)+8,hue54(i*2),22,i===row&&k>=1?sea:ink)+word(cx(i),86,i?'星':'丸',22,i===col&&k>=2?sea:ink))
   art+=many(4,i=>{
    const x=cx(i%2),y=cy(i>>1)
    return box(x-59,y-22,118,45,k>=2&&i===j?gold45:k>=1&&(i>>1)===row||k>=2&&i%2===col?shade47:'white',ink,0)+
     ((k===4||k===3&&!n)&&i===j?word(x,y+8,n+'枚',23):'')
   })
   if(k===1)art+=line(112,cy(row),351,cy(row),sea,3,trace23('row54'))
   if(k===2)art+=line(cx(col),89,cx(col),189,sea,3,trace23('col54'))
  }else{
   art=word(200,92,k===0?'色と 形':k===1?color+'だけ':color+'の '+shape,22)
   art+=box(30,111,340,68,k>=2?gold45:shade47,ink,4)
   if(k>=2&&!n)art+=word(200,155,'なし',23)
  }
  a.forEach((v,i)=>{
   const match=v===j,selected=alt?(k===1?(v>>1)===row:k>=2&&match):k===3&&match
   if((!alt&&k===4&&match)||(alt&&k>0&&!selected))return
   const count=k===1?a.filter(q=>(q>>1)===row).length:n
   const before=a.slice(0,i).filter(q=>k===1?(q>>1)===row:q===j).length
   const x=!selected?46+i*61:alt?200+63*(before-(count-1)/2):cx(col)+52*(before-(n-1)/2)
   const y=!selected?30:alt?145:cy(row)
   art+=at('tile54-'+i,x,y,box(-25,-17,50,34,'white',ink,4)+word(0,7,hue54(v)+shape54(v),19,v<2?'#9c2d28':navy))
  })
  return say54(s,art+result51(color+'の '+shape+(k===4?'　'+n+'枚':'')))
 })
}
const piles54=(values,positions,base,top,step)=>{let offset=0
 return values.map((n,i)=>many(n,()=>{
  const [dest,h]=positions[offset]
  return at('unit54-'+offset++,base+dest*step,top-h*20,dot22(0,0,9,dest===i?navy:orange45))
 })).join('')}
function levelmeanStory(values,alt){
 const total=values.reduce((s,v)=>s+v,0),mean=total/3
 const original=values.flatMap((n,i)=>Array.from({length:n},(_,j)=>[i,j]))
 const lines=alt?['3人の 玉の 数です。','全部 足すと '+total+'こです。','3人で 同じ 数に 分けます。',
  '平均は '+mean+'こです。',values.includes(mean)?'もとの 数は、同じで なくても いいのです。':'もとに 3この 人が いなくても、平均は 3こです。']:
  ['3人の 玉を ならします。','多い 右から 左へ 1こ 移します。','右から もう 1こ 移します。',
  values[0]===0?'真ん中からも 1こ。3人が そろいました。':'3人とも '+mean+'こ。これが 平均です。',
  'もとに 戻しても、平均は '+mean+'こです。']
 return lines.map((s,k)=>{
  const positions=original.map(p=>p.slice())
  if(!alt&&k>0&&k<4){
   for(let r=0;r<Math.min(2,k);r++)positions[total-1-r]=[0,values[0]+r]
   if(k===3&&values[0]===0)positions[values[1]-1]=[0,2]
  }
  let art=''
  if(alt&&k<4){
   const xs=values.map((n,i)=>80+120*i)
   art=many(3,i=>part51('amt54-'+i,xs[i]-43,7,86,44,shade47,values[i]+'こ'))
   if(k>=1)art+=word(200,94,values.join(' ＋ ')+' ＝ '+total,24)
   if(k>=2)art+=many(3,i=>box(xs[i]-49,113,98,64,aqua45,ink,4)+many(mean,j=>dot22(xs[i]+(j-(mean-1)/2)*22,145,9,navy)))
  }else{
   art=word(200,24,k===4?'もとの 数':'合計　'+total+'こ',20)+line(28,161,372,161,ink,2)
   art+=piles54(values,positions,80,150,120)
   art+=many(3,i=>word(80+120*i,184,positions.filter(([x])=>x===i).length+'こ',20))
   if(k>=3)art+=line(35,160-20*mean,365,160-20*mean,sea,3,dash23)
  }
  return say54(s,art+result51(k===4?'平均　'+mean+'こ':alt&&k>=2?total+' ÷ 3'+(k===3?' ＝ '+mean:''):k===3?'平均　'+mean+'こ':alt?'3人の 記録':'合計は 同じ'))
 })
}

function whichstatStory([goal],alt){
 const sets=[2,9,3,2,4],answers=[4,3,2],titles=['平均','中央値','最頻値'],title=titles[goal]
 const task=['同じ 数に ならす','順に 並べた 真ん中','いちばん 多く 出る 数'][goal]
 const lines=['5人が 読んだ 本の 冊数です。',['同じ 数に ならします。','順に 並べた 真ん中を 見ます。','いちばん 多く 出る 数を 探します。'][goal],
  [alt?'5人の 冊数を 全部 足します。':'全部の 本を 集めます。',alt?'小さい 方から 順番を つけます。':'少ない 順に 並べます。',alt?'冊数ごとに、何人か 数えます。':'同じ 数の 札を 重ねます。'][goal],
  ['20冊を 5人で 分けると 4冊です。','真ん中の 3番目は 3冊です。','2冊は 2人。ほかは 1人ずつです。'][goal],
  ['ならした 数は、平均の 4冊です。','真ん中の 数は、中央値の 3冊です。','いちばん 多く 出た 数は、最頻値の 2冊です。'][goal]]
 return lines.map((s,k)=>{
  const x=i=>56+i*72
  let art=word(200,25,k?task:'読んだ 本',21)
  const order=[0,4,2,1,3]
  sets.forEach((n,i)=>{
   const pos=goal===1&&k>=2?order[i]:i
   const stacked=goal===2&&!alt&&k>=2
   const px=stacked?[90,315,165,90,240][i]:x(pos),py=stacked?(i===3?63:116):62
   if(alt&&goal===2&&k>=2)return
   art+=part51('book54-'+i,px-31,py-19,62,38,k>=3&&goal&&n===answers[goal]?gold45:shade47,n+'冊')
  })
  if(k>=2&&!goal){
   if(alt)art+=word(200,123,'2＋9＋3＋2＋4 ＝ 20',23)+(k>=3?word(200,170,'20 ÷ 5 ＝ 4',25):'')
   else{
    for(let i=0;i<20;i++)art+=at('copy54-'+i,k===2?78+i%10*27:x(i%5),k===2?117+Math.floor(i/10)*28:100+Math.floor(i/5)*22,box(-10,-8,20,16,gold45,ink,1))
   }
  }
  if(k>=2&&goal===1){
   if(alt)art+=many(5,i=>word(x(i),122,(i+1)+'番',20,i===2?sea:ink))
   else art+=line(56,116,160,116,navy,3,trace23('in54'))+line(344,116,240,116,navy,3,trace23('back54'))+word(200,124,'↑',26)
   if(k>=3)art+=word(200,172,'左に 2人　右に 2人',20)
  }
  if(k>=2&&goal===2){
   if(alt)art+=many(4,i=>cell50(70+86*i,74,86,48,[2,3,4,9][i]+'冊',k>=3&&!i)+cell50(70+86*i,122,86,48,(i?1:2)+'人',k>=3&&!i))
   else if(k>=3)art+=many(4,i=>word(90+i*75,171,(i?1:2)+'人',21))
  }
  return say54(s,art+result51(k>=4?title+'　'+answers[goal]+'冊':k>=2?['合計　20冊','順番を 見る','人数を くらべる'][goal]:'同じ 5人の 記録'))
 })
}
function onlyseenStory([a,b,c,d,limit],alt){
 const data=[a,b,c,d],count=data.filter(v=>v>=5).length
 const outside=limit===0?'ほかの 人':'火曜日'
 const lines=['月曜日に 4人の 読書時間を 調べました。','5分以上は、5分も 入れます。',
  alt?'5分の 点と、その 右の 点を 数えます。':'5分以上の 札に 印を つけます。',
  outside+'は、まだ 調べて いません。','月曜日の この 4人では、5分以上は '+count+'人です。']
 return lines.map((s,k)=>{
  let art=word(200,26,'月曜日　4人',22)
  if(alt){
   const x=v=>44+v*51
   if(k>=1)art+=box(x(5)-14,39,81,89,gold45,ink,3)
   art+=line(44,95,350,95,ink,2)+many(7,i=>line(x(i),90,x(i),101,ink,2)+word(x(i),122,i,19))
   art+=word(377,122,'分',17)
   data.forEach((v,i)=>{art+=at('read54-'+i,x(v),73,dot22(0,0,10,k>=2&&v>=5?sea:navy)+(k>=2&&v>=5?word(0,-17,'✓',19):''))})
  }else{
   data.forEach((v,i)=>{const on=v>=5&&k>=2
    art+=part51('read54-'+i,31+88*i,54,74,53,on?gold45:shade47,v+'分')+(on?word(68+88*i,135,'✓',23,sea):'')
   })
  }
  if(k>=3)art+=box(41,147,318,40,'white',ink,4)+word(200,174,outside+'　記録なし',20)
  return say54(s,art+result51(k===0?'調べた 人と 日':k===1?'5分も 入る':(k===4?'月曜の 4人で　':'')+'5分以上　'+count+'人'))
 })
}
