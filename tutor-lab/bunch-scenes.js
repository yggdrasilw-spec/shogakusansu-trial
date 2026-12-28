// One row represents one group throughout. Keep a physical object on screen
// when its location changes, and let the equation appear after the model.
function roweqStory([a,b],alt){
 const out=[],unit=alt?'れつ':'さら',total=a*b
 const texts=alt?['よこに ならんだ 玉を 見るよ。', 'ひとれつに '+a+'こ。',a+'こずつ '+b+'れつ。',a+'を '+b+'かい 足しているね。','同じ 数の たし算を かけ算で 書けるよ。']:
 ['どの おさらも 同じ 数だよ。','おさら 1まいに '+a+'こ。','おさらは '+b+'まい あるね。','ひとさらに '+a+'こ。これが '+b+'さらぶん。','ぜんぶで '+total+'こだね。']
 for(let k=0;k<5;k++){
  let g=''
  const start=83-(b-1)*20
  for(let j=0;j<b;j++){
   const y=start+j*40,lit=k>=2||k===1&&!j
   g+=box(116-a*22,y-18,a*44,36,lit?'#fff3cf':alt?'white':sky29,lit?'#b55b15':alt?'white':navy,alt?4:18)
   g+=many(a,i=>at('unit39-'+j+'-'+i,116+(i-(a-1)/2)*41,y+2,alt?ball(12):fruit(i,'apple',.69)))
   if(k>=2)g+=at('rank39-'+j,226,y+8,word(0,0,j+1,22,navy))
  }
  if(k===1)g+=word(296,start+8,a+'こずつ',24,sea)
  if(k===2)g+=word(310,91,b+(alt?'れつ':'まい'),24,navy)
  if(k>=3){
   if(!alt||k===4){
    g+=word(315,63,'ひとつ分',20,sea)+word(315,96,a+'こ',28,sea)+word(315,134,b+unit+'ぶん',21,navy)
   }
   const sum=Array(b).fill(a).join(' ＋ ')
   g+=k===3&&alt?word(200,208,sum,27):word(119,208,a,32,sea)+word(161,208,'×',28)+word(203,208,b,32,navy)+(k===4?word(270,208,'＝ '+total,30):'')
  }
  if(k===1)g+=point(116+a*22+18,start+8).replace('finger','row39')
  if(k===2)g+=point(250,start+40*(b-1)+8)
  out.push(frame(texts[k],g,k===4?a+' かける '+b+' は、'+total+'。'+texts[k]:texts[k]))
 }
 return out
}
function addrowStory([a,b],alt){
 const out=[],total=a*b,next=total+a
 for(let k=0;k<4;k++){
  const added=k>=2
  let g=word(200,27,alt?'ひととびで '+a+' すすむ':'ひと列に '+a+'こ',22)
  if(!alt){
   const start=106-b*18
   for(let j=0;j<=b;j++){
    if(j===b&&!k)continue
    const x=j===b&&!added?300:112,y=start+j*36
    g+=at('row39-'+j,x,y,box(-a*20,-16,a*40,32,j===b?'#fff3cf':mint28,j===b?'#a25310':sea,6)+many(a,i=>group23((i-(a-1)/2)*37,0,0,ball(12,j===b?sun:sea))))
    if(j<b||added&&k===3)g+=word(223,y+7,(j+1)*a,21)
   }
   if(k===1)g+=word(300,start+b*36-29,'もう ひと列',19)
   if(k===2)g+=word(302,start+b*36+7,'＋ '+a+'こ',24,'#984609').replace('<text ','<text data-after-slide="true" ')
  }else{
   const d=336/next,span=d*a
   g+=line(32,128,368,128)+many(next+1,i=>line(32+d*i,128-(i%a?4:10),32+d*i,128+(i%a?4:10)))
   g+=many(b+2,i=>word(32+i*span,162,i*a,21))
   for(let i=0;i<b+Number(added);i++){
    const x=32+i*span
    g+='<path d="M'+x+' 128 q'+span/2+' -90 '+span+' 0 l-12 -9" fill="none" stroke="'+(i<b?sea:'#b2510a')+'" stroke-width="4"/>'
    g+=word(x+span/2,60,'＋'+a,21)
   }
   g+=at('hop39',32+(added?next:total)*d,128,ball(9,sun))
  }
  const before=a+' × '+b+' ＝ '+total,after=a+' × '+(b+1)+' ＝ '+next
  g+=word(200,208,k<2?before:k===2?total+' ＋ '+a+' ＝ '+next:after,28)
  const t=[alt?b+'かい とんで '+total+'まで 来たよ。':a+'こずつ '+b+'れつで '+total+'こ。',alt?'ここから もう ひととび。':'同じ れつを もう ひとつ。',alt?a+' すすんで '+next+'に ついたよ。':a+'こ ふえて '+next+'こに なったね。','ひと組 ふえると、答えは '+a+' ふえるよ。']
  out.push(frame(t[k],g,k===3?a+' かける '+(b+1)+' は '+next+'。'+t[k]:t[k]))
 }
 return out
}
function emptyplateStory([a,b],alt){
 const out=[],q=a/b,n=alt?'わく':'おさら'
 for(let k=0;k<4;k++){
  const x=i=>200+(i-(b-1)/2)*124
  let g=word(200,29,a+'こ を '+(alt?b+'つの わく':b+'まいの おさら')+'に',23)
  for(let i=0;i<b;i++){
   const focus=k>=2&&i===0
   g+=box(x(i)-57,99,114,68,focus?'#fff3cf':sky29,focus?'#a4540e':navy,alt?4:34)
   if(alt)g+=many(2,j=>line(x(i)-19+38*j,100,x(i)-19+38*j,166,navy,2))
  }
  if(!a)g+=word(200,76,'くばる ものは ないよ',22)
  g+=many(a,i=>{
   const moved=k>=2||k===1&&i<b
   return at('give39-'+i,moved?x(i%b)+38*(Math.floor(i/b)-(alt?1:(q-1)/2)):200+(i-(a-1)/2)*49,moved?133:66,alt?box(-13,-13,26,26,sea,ink,2):fruit(i,'apple',.79))
  })
  if(k>=2)g+=point(x(0),94).replace('<g ','<g data-after-slide="true" ')
  if(k===2)g+=word(x(0),205,q+'こ',25)
  if(k===3)g+=word(200,210,a+' ÷ '+b+' ＝ '+q,30)
  const t=[a?(alt?'タイル':'りんご')+'が '+a+'こ。'+n+'は '+b+(alt?'つ。':'まい。'):n+'は '+b+(alt?'つ。':'まい。')+'くばる ものは 0こ。',a?b===1?'まず 1こ 入れるよ。':'ひとつずつ くばるよ。':'どこにも 入らないね。',!a?'からっぽ。ひとつ分は 0こ。':q===2?'もう 1こずつ。ひとつ分は 2こ。':b===1?'ひとつに ぜんぶ 入るから '+a+'こ。':'ちょうど 1こずつ だね。',a+' ÷ '+b+' で、ひとつ分は '+q+'こ。']
  if(k===1&&!a)continue
  out.push(frame(t[k],g,k===3?a+' わる '+b+' は '+q+'。':t[k].replace('0こ','れいこ').replace('3つ','みっつ')))
 }
 return out
}
function lastboxStory([a,b,all],alt){
 const out=[],full=Math.floor(a/b),left=a%b,count=full+Number(!!all&&!!left)
 for(let k=0;k<5;k++){
  const extra=all&&left&&k>=3
  const label=all?'ぜんぶ 入れる':'いっぱいの はこだけ'
  let g=word(200,27,label,23)
  const x=(i)=>20+i*40,mid=i=>x(i)+20
  for(let i=0;i<3;i++){
   const open=i<full||extra
   if(!open&&!(alt&&k<3))continue
   const edge=i===2&&left?'#aa540e':navy
   if(alt){
    g+=many(b,j=>box(x(i*b+j)+1,92,38,46,open?sky29:'white',edge,2))
    g+=line(x(i*b)+4,145,x((i+1)*b)-4,145,edge,4)
   }else g+=box(x(i*b)+2,92,b*40-4,52,i===2&&left?'#fff3cf':sky29,edge,7)
   if((k>=1&&i<full)||(extra&&i===full))g+=word(x(i*b)+60,172,['①','②','③'][i],24)
  }
  for(let i=0;i<a;i++){
   const rest=i>=full*b,inBox=k>0&&(!rest||extra)
   g+=at('pack39-'+i,mid(i),inBox?116:61,alt?ball(13,rest&&k?sun:sea):fruit(i,'pear',.75))
  }
  if(k>=2&&left&&!extra)g+=word(179,68,'のこり '+left+'こ →',22,'#94490c')
  if(k===2)g+=word(200,211,a+' ÷ '+b+' ＝ '+full+(left?' あまり '+left:''),25)
  if(k===4)g+=word(200,211,extra?full+' ＋ 1 ＝ '+count+'はこ':(all?'ぜんぶで ':'いっぱいは ')+count+'はこ',25)
  const t=[a+'こ あるよ。1はこに '+b+'こまで。',b+'こずつ つめるよ。',full+'はこ いっぱい。'+(left?'のこりは '+left+'こ。':'のこりは ないよ。'),extra?'のこりの '+left+'こに、もう 1はこ。':left?'のこりでは いっぱいに ならないね。':'もう 1はこは いらないね。',all?'ぜんぶ 入れるには '+count+'はこ。':'いっぱいに できるのは '+count+'はこ。']
  out.push(frame(t[k],g,t[k].replaceAll('1はこ','ヒトハコ').replaceAll('2はこ','フタハコ').replaceAll('3はこ','サンハコ').replace('には サン','には、サン')))
 }
 return out
}
