// The four films share the drawing primitives, not a question or answer state.
// Every movable piece retains its identity and original dimensions.
function walkUnit([n,u],single){
 const x=68,r=x+n*u
 const band=box(x,55,n*u,33,lengthGreen,ink,0)+endGuide(x,42,154)+endGuide(r,42,154)
 const unit=(id,left,y,label='')=>at('block'+id,left,y,box(0,0,u,43,lengthPaper,ink,0)+word(u/2,30,label,26))
 const row=k=>many(k,j=>unit(j,x+j*u,95,j+1))
 if(single){
  const frames=[frame('こまは ひとつ。しるしを のこすよ。',band+unit(0,x,166))]
  for(let k=1;k<=n;k++){
   const marks=many(k,j=>line(x+(j+1)*u,55,x+(j+1)*u,88,navy,4)+word(x+(j+.5)*u,80,j+1,23))
   frames.push(frame(k===1?'ひだりに おいて、みぎに しるし。':k===2?'しるしから また おくよ。':k+'こめ。',band+marks+unit(0,x+(k-1)*u,95)+point(x+k*u,46)))
  }
  frames.push(frame(n+'かいで ぴったり。'+n+'こぶんだね。',band+many(n,j=>line(x+(j+1)*u,55,x+(j+1)*u,88,navy,4)+word(x+(j+.5)*u,80,j+1,23))+unit(0,r-u,95)+spanMark(x,r,163)+word((x+r)/2,203,n+'こぶん',27)))
  return frames
 }
 const start=band+many(n,i=>unit(i,x+i*u,164))
 const frames=[frame(u===80?'おおきな こまで はかるよ。':'おなじ おおきさの こまを つかうよ。',start)]
 for(let k=1;k<=n;k++){
  const pending=many(n-k,j=>unit(k+j,x+(k+j)*u,164))
  frames.push(frame(k===1?'ひだりの はしを そろえるよ。':k===2?'すきまを あけずに つなぐよ。':k+'こ。',band+row(k)+pending+point(x+(k-1)*u,47)))
 }
 // A reference strip of the same length remains visible for the final contrast.
 if(u===80){
  const four=many(4,i=>at('small'+i,x+60*i,160,box(0,0,60,43,'#e4edf9',ink,0)+word(30,30,i+1,26)))
  frames.push(frame('おなじ ながさでも、おおきい こまなら 3こ。',band+row(n)+four))
 }else frames.push(frame('はしまで '+n+'こぶんだね。',band+row(n)+spanMark(x,r,163)+word((x+r)/2,203,n+'こぶん',27)))
 return frames
}

const greenPatch=[0,1,3,4,5]
const goldPatch=[0,1,3,4,7,6]
// Comparing by pairs does not require counting. In the other view the
// protruding green square goes around the corner into the matching row.
function patchArea(n,fit){
 const size=30
 const post=(b,p)=>[59+187*b+p%3*size,65+Math.floor(p/3)*size]
 const cells=[greenPatch,goldPatch.slice(0,n)]
 const result=n===5?'おなじ ひろさだね。':(n===4?'ひだり':'みぎ')+'が 1ます ひろいね。'
 const heading=word(104,34,'ひだり',22)+word(291,34,'みぎ',22)
 const board=heading+many(2,b=>many(9,p=>box(...post(b,p),size,size,'white','#a2b4bc',0)))
 function draw(mode,marked=false){
  return cells.map((patch,b)=>patch.map((p,i)=>{
   const special=!b&&p===5
   const loc=mode==='pairs'?[153+64*b,18+i*size]:post(b,special&&mode==='corner'?8:special&&mode==='fit'?7:p)
   const extra=marked&&i>=Math.min(5,n)
   return at('patch'+b+'-'+p,...loc,box(0,0,size,size,b?lengthPaper:lengthGreen,ink,0)+
    (extra?box(2,2,size-4,size-4,'none',callout,1,'style="stroke-width:4"')+word(15,23,'●',18,callout):''))
  }).join('')).join('')
 }
 const start=frame('いろの ついた ところを くらべるよ。',board+draw('start'))
 if(fit)return [start,
  frame('ひだりの 1まいを したに ずらすよ。',board+draw('corner')+pointLower(post(0,8)[0]+15,163)),
  frame('となりへ。ずらしても ひろさは おなじ。',board+draw('fit')),
  frame(result,board+draw('fit',true)+word(200,208,n===5?'かたちも ぴったり':'● の ところが あまるよ',24,callout))]
 const links=many(Math.min(5,n),i=>line(185,33+i*size,215,33+i*size,navy,3))
 const pairs=word(92,98,'ひだり')+word(307,98,'みぎ')+draw('pairs')
 return [start,
  frame('いろの ますだけ ならべるよ。',pairs),
  frame('よこに ひとつずつ くみに するよ。',pairs+links),
  frame(result,word(92,98,'ひだり')+word(307,98,'みぎ')+draw('pairs',true)+links+
   word(200,222,n===5?'あまり なし':'1ます あまるよ',22,callout))]
}
// Same square lattice as GradeFourModel.tilePositions. Only coloured cells
// are counted. The first row can have a white notch at the upper right.
function unitPatch([w,h,cut],lineUp){
 const size=45,x=195,y=69
 const ids=Array.from({length:w*h},(_,k)=>k).filter(k=>k>=w||k<w-cut)
 const n=ids.length
 const xy=k=>[x+(k%w)*size,y+Math.floor(k/w)*size]
 const guide=at('unit0',57,y,box(0,0,size,size,lengthPaper,ink,0))+spanMark(57,102,y-13)+word(80,37,'1cm')+
  line(44,y,44,y+size,callout)+line(38,y,50,y,callout)+line(38,y+size,50,y+size,callout)+word(80,145,'1cm²',26)
 const field=many(w*h,k=>box(...xy(k),size,size,ids.includes(k)?'#e1f4ee':'white','#94a4ad',0))
 const pieces=(k,flat=false)=>ids.slice(0,k).map((id,j)=>{
  const pos=flat?[200-n*size/2+j*size,150]:xy(id)
  return at('unit'+id,...pos,box(0,0,size,size,lengthGreen,ink,0)+word(size/2,31,j+1,25))
 }).join('')
 const first=frame('1辺が 1cmの 正方形。広さは 1cm²。',guide+field,'いっぺんが いっせんちめーとるの せいほうけい。ひろさは いちへいほうせんちめーとる。')
 const answer=frame(n+'こで '+n+'cm²だね。',(lineUp?pieces(n,true):field+pieces(n))+word(lineUp?200:104,lineUp?99:122,n+'cm²',33,navy),n+'こで '+n+'へいほうせんちめーとるだね。')
 if(lineUp)return [
  first,
  frame(cut?'白い ますは のこすよ。':'色の ますだけ はずすよ。',field+pieces(n)),
  frame('1列に ならべても、1つの 広さは 同じ。',pieces(n,true)+box(202-n*size/2,152,size-4,size-4,'none',callout,1,'style="stroke-width:4"')+word(200-(n-1)*size/2,133,'1cm²',23,callout),'いちれつに ならべても、ひとつの ひろさは おなじ。'),
  answer]
 const frames=[first]
 ids.forEach((id,i)=>{
  const [X,Y]=xy(id)
  const caption=!i?'ひだりうえに 1つ おくよ。':id!==ids[i-1]+1?'白い ますを とばして '+(i+1)+'こ。':(i+1)+'こ。'
  frames.push(frame(caption,field+pieces(i+1)+box(X+2,Y+2,size-4,size-4,'none',callout,1,'style="stroke-width:4"')))
 })
 return [...frames,answer]
}

function tileProduct([w,h],columns){
 const step=37,x=200-w*step/2,y=108-h*step/2
 const unit=columns?h:w,repeats=columns?w:h,total=w*h
 const name=columns?'たて':'横',axis=columns?'列':'だん'
 const border=box(x,y,w*step,h*step,'#edf7f7',ink,0)+
   word(200,y-10,w+'cm',23)+word(x-41,116,h+'cm',23)
 const tiles=(n,numbered=false)=>many(n,k=>many(unit,j=>{
  const c=columns?k:j,r=columns?j:k
  return at('square'+c+'-'+r,x+c*step,y+r*step,
    box(0,0,step,step,k%2?lengthPaper:lengthGreen,ink,0)+(numbered?word(step/2,26,j+1,23):''))
 }))
 const frames=[frame('1cm²の ますを しきつめるよ。',border+at('square0-0',x,y,box(0,0,step,step,lengthGreen,ink,0)),'いちへいほうせんちめーとるの ますを しきつめるよ。'),
  frame(name+'に '+unit+'こで ひとまとまり。',border+tiles(1,true))]
 for(let k=2;k<=repeats;k++){
  const dir=columns?pointLower(x+(k-.5)*step,y+h*step+3):at('finger',x+w*step+7,y+(k-.5)*step,'<path d="M13 -9 L0 0 L13 9 M0 0 H28" fill="none" stroke="#aa460e" stroke-width="5"/>')
  frames.push(frame(unit+'こずつ '+k+axis+'。',border+tiles(k,true)+dir,
    unit+'こずつ '+k+(columns?'れつ。':'だん。')))
 }
 frames.push(frame('ぜんぶで '+total+'cm²だよ。',border+tiles(repeats)+word(200,218,unit+' × '+repeats+' ＝ '+total+'cm²',26),
   unit+' かける '+repeats+' は '+total+'。'+total+'へいほうせんちめーとるだよ。'))
 return frames
}
