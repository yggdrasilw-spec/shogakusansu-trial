// Optional explanation of the two roles of the divisor. Reuse build's actual
// assignments and round order. No response, score or learner state here.
const amiFace="<svg viewBox=\"0 0 36 36\" width=\"34\" height=\"34\"><circle cx=\"18\" cy=\"18\" r=\"14\" fill=\"#fbcfe8\"/><circle cx=\"9\" cy=\"10\" r=\"5\" fill=\"#78350f\"/><circle cx=\"27\" cy=\"10\" r=\"5\" fill=\"#78350f\"/><path d=\"M7 16 C7 8, 29 8, 29 16 Z\" fill=\"#78350f\"/><circle cx=\"13\" cy=\"19\" r=\"2\" fill=\"#1f2937\"/><circle cx=\"23\" cy=\"19\" r=\"2\" fill=\"#1f2937\"/><circle cx=\"18\" cy=\"25\" r=\"2\" fill=\"#dc2626\"/><text x=\"27\" y=\"14\" font-size=\"12\" font-weight=\"900\" fill=\"#dc2626\">?</text></svg>"
const guideFace='<svg viewBox="0 0 36 36"><path fill="#214c55" d="M2 25V15a16 15 0 1132 0v10Z"/><circle cx="18" cy="20" r="14" fill="#ffdfbb"/><path fill="#214c55" d="M3 16Q8 -5 29 8L33 17L21 10Q14 16 3 16"/><g stroke="#12394b" stroke-width="1.7" fill="none"><circle cx="12" cy="20" r="5"/><circle cx="24" cy="20" r="5"/><path d="M17 20h2M14 28q4 4 8 0"/></g><circle cx="12" cy="20" r="1.6"/><circle cx="24" cy="20" r="1.6"/></svg>'
function divisionTalk([d,q]){
 const total=d*q,seq=[]
 const push=(speaker,caption,art,extra={})=>{
  const spoken=caption.replaceAll("12","じゅうに").replaceAll("6 ÷","ろく ÷").replaceAll('1人分','ひとりぶん').replaceAll('の 3って','の さんって').replaceAll('同じ 4でも','おなじ よんでも').replaceAll('同じ 3でも','おなじ さんでも')
   .replaceAll('3こ','さんこ').replaceAll('2こ','にこ').replaceAll('4こ','よんこ')
   .replaceAll('3組','さんくみ').replaceAll('4組','よんくみ').replaceAll('1組','ひとくみ')
   .replaceAll('÷','わる').replaceAll('＝','は')
  seq.push({...frame(caption,art,spoken),speaker,...extra})
 }
 const equation=total+' ÷ '+d+' ＝ '+q
 const person=x=>'<g fill="'+navy+'"><circle cx="'+x+'" cy="149" r="8"/><path d="M'+(x-15)+' 171a15 11 0 0 1 30 0Z"/></g>'
 for(const share of [true,false]){
  const states=build({topic:share?'b-share':'b-group',parameters:{d,q}},'lesson').frames
  const width=372/(share?d:q),center=i=>14+(i+.5)*width
  const trays=state=>state.groups.map((g,i)=>box(center(i)-width/2+4,90,width-8,48,'white',share?navy:sea,13)+
   (share?person(center(i)):word(center(i),167,i+1+'組',19,sea))).join('')
  const picture=k=>{
   const state=states[k],end=!!state.answer
   const title=share?d+'人に 同じ 数ずつ':d+'こずつ 1組'
   const answer=share?'1人分は '+q+'こ':q+'組 できた'
   const count=share?q:d
   let art=word(200,27,title,23,share?navy:sea)+trays(state)
   if(end)art+=many(share?1:q,i=>halo(center(i)-width/2+4,90,width-8,48))+
    (share?point(center(0),83):'')
   else if(k===0&&!share)art+=box(200-(total-1)*13-15,43,(d-1)*26+30,32,'#fff3cf','#995114',10)
   state.objects.forEach((o,i)=>{
    const moved=o.group!==undefined,j=share?Math.floor(i/d):i%d
    const x=moved?center(o.group)+(j-(count-1)/2)*25:200+(i-(total-1)/2)*26
    art+=at('seed'+i,x,moved?114:59,ball(10))
   })
   return art+word(200,209,end?answer:total+' ÷ '+d,26,end?'#93400b':ink)
  }
  if(share){
   push('ami',d===3?'12 ÷ 3 の 3って、3こ？':'6 ÷ 2。2人なら、どう配るの？',picture(0))
   push('guide','ここは '+d+'人だよ。1こずつ 配るよ。',picture(1),{deal:1})
   push('guide','みんなに 1こずつ、なくなるまで 配るよ。',picture(q),{deal:1})
   push('guide','1人分の 玉を 数えるよ。'+q+'こだね。',picture(q+1),{hold:true})
  }else{
   push('ami',d===3?'3こずつなら、3人に 配るの？':'2こずつなら、どうするの？',picture(0),{reset:true})
   push('guide',d+'こで 1組。人数は 決めないよ。',picture(1),{deal:1})
   push('guide','のこりも '+d+'こずつ まとめるよ。',picture(q),{deal:1})
   push('guide','今度は わくを 数えるよ。'+q+'組だね。',picture(q+1),{hold:true})
  }
 }
 const mini=(x,y,n,active=true)=>box(x-39,y-16,78,32,active?'#fff3cf':'white',active?'#995114':navy,9)+
  many(n,i=>at('dot'+y+'-'+x+'-'+i,x+(i-(n-1)/2)*18,y,ball(7)))
 const summary=word(200,26,equation,25)+
  word(75,58,d+'人に',21,navy)+word(310,58,'1人分 '+q+'こ',21,navy)+
  many(d,i=>mini(200+(i-(d-1)/2)*93,86,q,i===0))+
  line(24,114,376,114,'#abcac7',2)+word(83,145,d+'こずつ',22,sea)+word(310,145,q+'組',22,sea)+
  many(q,i=>mini(200+(i-(q-1)/2)*93,177,d))
 push('ami','同じ '+q+'でも、1人分の '+q+'こと、'+q+'組なんだね。',summary)
 return seq
}
// First spread the active row below the pool, then lower it. Leave every
// waiting ball and every completed row untouched while a new round moves.
function dealTalk(g,start,end,d,animations){
 const i=Number(g.dataset.piece.slice(4)),turn=Math.floor(i/d)
 const route=[start,[start[0],83],[end[0],83],end]
 animations.push(g.animate(route.map(([x,y])=>({transform:'translate('+x+'px,'+y+'px)'})),
  {duration:720,delay:Math.max(0,turn-1)*730,easing:'ease-in-out',fill:'backwards'}))
}
