// One whole always has fixed length. Based on nl in bunsu_shosu_seisu,
// tape/cv in onaji_okisa_bunsuu and the paired strips from DecimalFractionData.
const lemon='#ffd178',mint='#7ed9c5'
const fracVoice=(n,d)=>sayDigit[d]+'ぶんの'+sayDigit[n]
const fracSign=(x,y,n,d,op,m,e=d)=>unitFraction(x-63,y,n,d)+word(x,y+10,op,30)+unitFraction(x+63,y,m,e)
function fifthsRow(top,n,axis,animate,highlight){
 const x=76,y=top?49:126,w=60,c=top?lemon:mint
 const fraction=n?unitFraction(35,y,n,5,23):''
 let s=animate?revealAt(n*280,fraction):fraction
 if(axis){
  s+=line(x,y,x+300,y)+many(6,i=>line(x+i*w,y-8,x+i*w,y+8))
  s+=word(x,y+31,0,20)+word(x+300,y+31,1,20)
 }else s+=many(5,i=>box(x+i*w,y-21,w,42,'white',ink,0))
 for(let i=0;i<n;i++){
  const a=x+w*i
  const cell=axis?'<path d="M'+a+' '+y+' q30 -49 60 0" fill="none" stroke="'+(top?callout:sea)+'" stroke-width="4"/>':
   box(a,y-21,w,42,c,ink,0)+word(a+30,y+8,i+1,23)
  s+=animate?revealAt(i*280,cell):cell
 }
 const edge=x+w*n
 const end=axis?at(top?'up'+n:'low'+n,edge,y,ball(8,top?sun:sea)):line(edge,y-25,edge,y+25,top?callout:sea,5)
 return !n?s:s+(animate?revealAt(n*280,end):end)+(highlight?box(x,y-23,w,46,'none',callout,1,'stroke-dasharray="6 4"'):'')
}
function fartherStory([a,b,d],axis){
 const first=a===1,frames=[]
 const draw=(n,m,go=false,spot=false)=>fifthsRow(true,n,axis,go,spot)+fifthsRow(false,m,axis,go&&first,spot)
 // Keep labels off an uncoloured row until the pieces are counted.
 const starter=draw(0,0)
 if(first){
  frames.push(frame(axis?'0から 1までを 5等分するよ。':'同じ 長さの 帯を 5等分するよ。',starter+word(200,207,'5等分',26),axis?'ぜろから いちまでを ごとうぶんするよ。':'おなじ ながさの おびを ごとうぶんするよ。'))
  frames.push(frame(axis?'一歩は どちらも 5分の1。':'一つ分は どちらも 5分の1。',draw(1,1,false,!axis)+word(200,211,axis?'同じ 一歩':'同じ はば',24),axis?'いっぽは どちらも ごぶんのいち。':'ひとつぶんは どちらも ごぶんのいち。'))
 }
 const note=first?axis?'上は 1歩、下は 3歩。':'上は 1こ分、下は 3こ分。':a===4?axis?'上は 4歩 進むよ。':'上を 4こ分に のばすよ。':axis?'上も 3歩 進むよ。':'上も 3こ分に するよ。'
 const read=first?axis?'うえは いっぽ、したは さんぽ。':'うえは いっこぶん、したわ さんこぶん。':a===4?axis?'うえは よんほ すすむよ。':'うえを よんこぶんに のばすよ。':axis?'うえも さんぽ すすむよ。':'うえも さんこぶんに するよ。'
 frames.push(moving(note,draw(a,b,true),read))
 const ref=76+60*b
 const guide=line(ref,axis?57:74,ref,axis?118:101,navy,3,'stroke-dasharray="6 6"')
 const symbol=a===b?'＝':a<b?'＜':'＞'
 const tell=a===b?'同じ ところで ぴったり。':first?'下の ほうが 右まで のびたね。':'今度は 上の 先が 右まで のびたね。'
 const spoken=a===b?'おなじ ところで ぴったり。':first?'したの ほうが みぎまで のびたね。':'こんどは うえが みぎまで のびたね。'
 const result=a===b?'大きさも 同じ。':d+'分の'+Math.max(a,b)+'の ほうが 大きいよ。'
 frames.push(frame(tell,draw(a,b)+guide+word(200,209,a===b?'同じ':first?'下の 先が 右':'上が 右',23),spoken))
 frames.push(frame(result,draw(a,b)+guide+fracSign(200,192,a,d,symbol,b),a===b?'おおきさも おなじ。':fracVoice(Math.max(a,b),d)+'の ほうが おおきいよ。'))
 return frames
}

// The orange pieces retain their identities during the translation. The
// empty source row is removed only once the new edge is in place.
function joinStory([a,b,d],axis){
 const x=32,w=336/d,sum=a+b,first=a===1,frames=[]
 function art(k){
  const start=k===0,joined=k>=2
  let s=''
  if(axis){
   const y=111
   s+=line(x,y,368,y)+many(7,i=>line(x+i*w,y-10,x+i*w,y+10))+word(x,y+36,0)+word(368,y+36,1)
   const jump=(i,c)=>'<path d="M'+(x+w*i)+' '+y+' q28 -63 56 0" stroke="'+c+'" stroke-width="4" fill="none"/>'
   s+=many(a,i=>jump(i,sea))
   if(joined)s+=many(b,i=>k===2?revealAt(i*300,jump(i+a,callout)):jump(i+a,callout))
   s+=at('from',x+a*w,y,ball(7,sea))
   if(joined){
    const end=at('to',x+sum*w,y,ball(7,sun))
    s+=k===2?revealAt(300*b,end):end
   }
   // Show only step counts over the arcs. The equation stays below.
   s+=many(a,i=>word(x+(i+.5)*w,54,i+1,23,sea))
   if(joined)s+=many(b,i=>{
    const label=word(x+(a+i+.5)*w,54,a+i+1,23,callout)
    return k===2?revealAt(i*300,label):label
   })
  }else{
   const slot=(y,i)=>box(x+w*i,y,w,43,'white',ink,0)
   s+=many(d,i=>slot(45,i))
   s+=many(a,i=>box(x+w*i,45,w,43,mint,ink,0)+word(x+w*(i+.5),75,i+1,22))
   if(!start){
    if(k===1)s+=many(d,i=>slot(100,i))
    s+=many(b,i=>at('slice'+i,x+w*(i+(joined?a:0)),joined?45:100,box(0,0,w,43,lemon,ink,0)+
     (k===2?'':word(w/2,30,i+(joined?a:0)+1,22))))
   }
   s+=word(200,28,'1',24)+line(32,22,177,22,ink,2)+line(223,22,368,22,ink,2)
  }
  const expr=unitFraction(59,190,a,d)
   +(!start?word(110,201,'＋',27)+unitFraction(158,190,b,d):'')
   +(k===3?word(210,201,'＝',27)+unitFraction(261,190,sum,d)+(sum===d?word(335,201,'＝ 1',27):''):'')
  return s+expr
 }
 if(first)frames.push(frame(axis?'0から 一歩。6分の1だよ。':'6等分した 帯の 一つ分だよ。',art(0),axis?'ぜろから いっぽ。ろくぶんのいちだよ。':'ろくとうぶんした おびの ひとつぶんだよ。'))
 frames.push(frame('6分の'+a+'に 6分の'+b+'を たすよ。',art(1),fracVoice(a,d)+'に '+fracVoice(b,d)+'を たすよ。'))
 const msg=axis?'そこから 同じ はばで あと '+b+'歩。':'すきまを あけずに つなぐよ。'
 frames.push(moving(msg,art(2),axis?'そこから おなじ はばで あと '+({1:'いっぽ',2:'にほ',4:'よんほ'})[b]+'。':'すきまを あけずに つなぐよ。'))
 const finish=sum===d?'6分の6で ちょうど 1。':first?'一つ分は 6分の1の まま。3こで 6分の3。':'順番を かえても 6分の3だね。'
 frames.push(frame(finish,art(3),sum===d?'ろくぶんのろくで ちょうど いち。':first?'ひとつぶんは ろくぶんのいちの まま。さんこで ろくぶんのさん。':'じゅんばんを かえても ろくぶんのさんだね。'))
 return frames
}

// The faded area is never cleared or resized. On a strip cut vertically,
// on a sheet cut across every column in one stroke.
function redivideStory([n,d,k],grid){
 const a=n*k,b=d*k,first=k===2,frames=[]
 const x=38,w=324,y=21,h=grid?118:78,edge=x+n*w/d
 function image(stage){
  const split=stage>0,count=stage>=2
  let s=box(x,y,w,h,'white',ink,0)+box(x,y,edge-x,h,lemon,'none',0)
  s+=many(d-1,i=>line(x+w*(i+1)/d,y,x+w*(i+1)/d,y+h,ink,3))
  s+=box(x,y,w,h,'none',ink,0)+line(edge,y-11,edge,y+h+10,callout,4)
  if(split){
   const cut=(px,py,ex,ey)=>line(px,py,ex,ey,navy,2.6,'stroke-dasharray="7 4"')
   s+=many(k-1,j=>{
    const py=y+h*(j+1)/k
    const extra=grid?cut(x,py,x+w,py):many(d,i=>{
     const px=x+w*(i*k+j+1)/b
     return cut(px,y,px,y+h)
    })
    return stage===1?revealAt(280*j+230,extra):extra
   })
  }
  if(count)s+=many(a,i=>{
   const cx=x+(grid?(i% n+.5)/d:(i+.5)/b)*w
   const cy=y+h*(grid?(Math.floor(i/n)+.5)/k:.5)
   const digit=word(cx,cy+8,i+1,23)
   return stage===2?revealAt(i*190,digit):digit
  })
  if(!grid&&stage!==1)s+=word(200,140,!split?'3等分':b+'等分',22,navy)
  if(stage===1)return s+word(200,191,'色の はしは そのまま',22,callout)
  return s+(stage===3?fracSign(200,191,n,d,'＝',a,b):unitFraction(200,191,stage===2?a:n,stage===2?b:d))
 }
 frames.push(frame(n===1?'ぬったのは 3分の1。':'今度は 3分の2から。',image(0),n===1?'ぬったのは さんぶんのいち。':'こんどは さんぶんのにから。'))
 const msg=first?'色の ところも 白い ところも 半分に。':'どの 部分も 3等分するよ。'
 frames.push(moving(msg,image(1),first?'いろの ところも しろい ところも はんぶんに。':'どの ぶぶんも さんとうぶんするよ。'))
 frames.push(moving('全部で '+b+'こ。ぬったのは '+a+'こ。',image(2),'ぜんぶで '+(b===6?'ろっこ':'きゅうこ')+'。ぬったのは '+({2:'にこ',3:'さんこ',6:'ろっこ'})[a]+'。'))
 frames.push(frame('ぬった '+(grid?'広さ':'長さ')+'は 同じ。 '+d+'分の'+n+'と '+b+'分の'+a+'だよ。',image(3),'ぬった '+(grid?'ひろさ':'ながさ')+'は おなじ。'+fracVoice(n,d)+'と、'+fracVoice(a,b)+'だよ。'))
 return frames
}
