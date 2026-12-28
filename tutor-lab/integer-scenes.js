// Grouping and hops adapted from 整数のせいしつ たんけん (#58).
// Keep the countable units identifiable. Gaps and outlines carry the grouping.
function integerFrame(caption,art){
 const names=['ぜろ','いち','に','さん','よん','ご','ろく','なな','ハチ','きゅう','じゅう','じゅういち','じゅうに']
 const spoken=caption.replace(/(\d+)こ/g,(_,n)=>({1:'いっこ',6:'ろっこ',8:'はっこ',10:'じゅっこ'}[n]||names[n]+'こ'))
  .replace(/最大の数は/g,'さいだいのかずわ、').replace(/つぎは/g,'つぎわ、').replace(/(9|5)は/g,'$1わ、').replace(/1回/g,'いっかい').replace(/何組/g,'なんくみ').replace(/1組/g,'ひとくみ').replace(/組/g,'くみ').replace(/\d+/g,n=>names[n])
  .replace(/最大公約数/g,'さいだいこうやくすう').replace(/公約数/g,'こうやくすう').replace(/約数/g,'やくすう')
  .replace(/倍数/g,'ばいすう').replace(/偶数/g,'ぐうすう').replace(/奇数/g,'きすう').replace(/正の/g,'せいの')
 return frame(caption,art,spoken)
}
const numberTrace=(key,d,c=sea)=>'<path data-trace="'+key+'" d="'+d+'" pathLength="1" stroke="'+c+'" stroke-width="5" stroke-linecap="round" fill="none"/>'
function hopTrack(step,count,max,target){
 const gap=348/max,x=k=>26+gap*k
 const axis=line(x(0),124,x(max),124)+many(max+1,k=>
  line(x(k),114,x(k),134)+(max===8||k%step===0?word(x(k),163,k,23):''))
 const jumps=many(count,j=>numberTrace('hop'+j,'M'+x(j*step)+' 112 q'+(step*gap/2)+' -88 '+(step*gap)+' 0')+
  word(x((j+.5)*step),53,'＋'+step,21,sea))
 const where=count*step
 return axis+jumps+at('integerHop',x(where),112,ball(8))+
  (target==null?'':pointLower(x(target),171))
}
function evenPairs(n,track){
 const even=n%2===0,pairs=Math.floor(n/2),name=even?'偶数':'奇数'
 const result=word(200,213,n+' は '+name,30)
 if(track){
  if(!n)return [
   integerFrame('0から 2ずつ とぶよ。',hopTrack(2,0,8)),
   integerFrame('0も 2かける 0。',hopTrack(2,0,8)+word(200,56,'2 × 0 ＝ 0',30)),
   integerFrame('出発点の 0も 偶数。',hopTrack(2,0,8)+result)]
  const list=[integerFrame('0から 2ずつ とぶよ。',hopTrack(2,0,8))]
  for(let k=1;k<=(even?3:4);k++){
   const line=k===1?'1回 とんで 2。':k===4?'6の つぎは 8。':k*2+'にも とまるよ。'
   list.push(integerFrame(line,hopTrack(2,k,8)))
  }
  list.push(integerFrame(even?'6は とまるから 偶数。':'7は とびこすから 奇数。',hopTrack(2,even?3:4,8,n)+word(69,212,n+' は '+name,25)))
  return list
 }
 if(!n){
  const tray=box(40,56,320,87,'#f5f9fa',ink)+word(200,35,'玉 0こ',26)
  return [integerFrame('玉が 0こ。',tray),integerFrame('0組で 余りも 0こ。',tray+word(200,111,'0 ÷ 2 ＝ 0',29)),integerFrame('だから 0も 偶数。',tray+result)]
 }
 const row=k=>word(200,34,n+'こ',26)+many(k,j=>box(34+j*97,75,87,61,'#def6ed',sea,14))+
  many(n,i=>{
   const j=Math.floor(i/2),packed=j<k
   return at('marble'+i,packed?60+j*97+i%2*35:53+i*46,packed?111:61,ball(14,!even&&k===pairs&&i===n-1?sun:sea))
  })
 const list=[integerFrame(n+'こを 2こずつ 組にするよ。',row(0))]
 if(even)list.push(integerFrame('2こで 1組。',row(1)))
 list.push(integerFrame(even?'3組。余りは 0こ。':'3組と 余り 1こ。',row(pairs)+word(180,173,'2 × 3'+(even?'':' ＋ 1')+' ＝ '+n,26)))
 list.push(integerFrame(even?'余らない 6は 偶数。':'1こ 余る 7は 奇数。',row(pairs)+result))
 return list
}
function growMultiples([s,m],track){
 const view=(k,summary=false)=>{
  const row=box(8,54,384,89,'#f5f9fa',ink,12)+many(k,j=>{
   const w=s*29
   return box(17+j*w,68,w-6,60,'#d5f4eb',sea,9)+many(s,i=>at('bead'+(j*s+i),29+j*w+i*29,98,ball(9)))})
  const label=summary?word(200,209,many(m,j=>(j?'、':'')+s*(j+1))+'、…',29,sea):word(200,209,s+' × '+k+' ＝ '+(s*k),30)
  return (track?hopTrack(s,k,12):row+word(200,33,s+'こずつ　'+k+'組',26))+label
 }
 const out=[integerFrame(track?'0から '+s+'ずつ とぶよ。':'1組は '+s+'こ。',view(track?0:1))]
 for(let k=track?1:2;k<=m;k++){
  const caption=track?k+'回で '+(s*k)+'。':k+'組で '+(s*k)+'こ。'
  out.push(integerFrame(caption,view(k)))
 }
 if(s===3&&m===3)out.push(integerFrame(track?'0の 次の 3が 1番目。':'3を 何組か 集めると 3の倍数。',view(m,true)+
  (track?point(113,94):'')))
 out.push(integerFrame((s*m)+'は '+s+'の '+m+'番目の 正の倍数。',view(m,true)))
 return out
}
// The same 12 units stay in order for every trial, even when two remain.
function testDivisor(size,strip){
 const q=Math.floor(12/size),rem=12%size
 const drawing=k=>{
  const packed=k*size,done=k===q
  let art=word(200,33,'12こ を '+size+'こずつ',27)
  if(strip){
   art+=many(12,i=>box(20+i*30,83,30,47,i<packed?'#cdf3e8':done?'#ffe4ab':'#f7fafa',ink,0))
   art+=many(k,j=>numberTrace('cut'+j,'M'+(25+j*30*size)+' 79 v-9 h'+(size*30-10)+' v9')+line(20+(j+1)*30*size,83,20+(j+1)*30*size,130,sea,5)+
    word(20+(j+.5)*30*size,59,size,23,sea))
   art+=at('edge',20+packed*30,79,line(0,0,0,57,callout,5))
  }else{
   const w=size*28+10
   art+=many(k,j=>box(11+j*w,78,size*28+1,56,'#d5f4eb',sea,9))
   art+=many(12,i=>at('divBall'+i,i<packed?26+28*i+10*Math.floor(i/size):29+31*i,i<packed?106:59,
    ball(11,done&&i>=packed?sun:sea)))
  }
  if(done)art+=rem?word(200,168,'12 ÷ '+size+' ＝ '+q+'　余り '+rem,25):word(146,168,'12 ÷',25)+word(200,168,size,25,sea)+word(251,168,'＝ '+q,25)
  return art
 }
 const out=[integerFrame(strip?size+'ますごとに 線を引くよ。':'12こを '+size+'こずつに 分けるよ。',drawing(0))]
 if(size===3)out.push(integerFrame(strip?'まず 3ます。':'まず 3こ。',drawing(1)))
 out.push(integerFrame(rem?'2組で 2こ 余るね。':q+'組で ぴったり。',drawing(q)))
 if(size===3)out.push(integerFrame('12を 割り切る 3に 注目。',drawing(q)+pointLower(200,175)))
 out.push(integerFrame(size+'は 12の 約数'+(rem?'ではないよ。':'だよ。'),drawing(q)+word(200,211,rem?'余り あり':'余り なし',25,rem?callout:sea)))
 return out
}
// Positive divisors, adapted from the shared integer manipulative (#63).
const positiveFactors=n=>Array.from({length:n},(_,i)=>i+1).filter(d=>n%d===0)
function commonSize(b,table){
 const a=8,A=positiveFactors(a),B=positiveFactors(b)
 const both=A.filter(d=>B.includes(d)),best=both.at(-1)
 const headline=word(200,31,'8 と '+b+' の 最大公約数',25)
 const finish=word(200,212,'最大公約数 は '+best,28,sea)
 if(table){
  // Align equal values, rather than equal ranks, in the two rows.
  const columns=[...new Set([...A,...B])].sort((x,y)=>x-y)
  const cx=d=>98+columns.indexOf(d)*45
  const grid=(second,marked)=>{
   const row=(n,y)=>word(39,y+8,n+'の',23)+many(columns.length,i=>{
    const d=columns[i]
    return box(cx(d)-22,y-23,44,46,'#f1f6f7','#9bb6bd',0)+(n%d?'':word(cx(d),y+9,d,26))
   })
   return word(200,30,'約数を ならべる',24)+row(a,75)+(second?row(b,131):'')+
    (marked?both.map(d=>box(cx(d)-20,48,40,110,'none',sea,10,'style="stroke-width:4"')).join(''):'')
  }
  return [
   integerFrame('8を 割り切る 数だよ。',grid(false,false)),
   integerFrame(b+'の 約数も 下に ならべるよ。',grid(true,false)),
   integerFrame('上下に あるのが 公約数。',grid(true,true)+pointLower(cx(1),161)),
   integerFrame('その中で 最大は '+best+'。',grid(true,true)+pointLower(cx(best),161)+word(242,215,'最大公約数 は '+best,24))]
 }
 const bars=d=>{
  const row=(n,y)=>word(30,y+9,n,27)+many(n,i=>box(57+27*i,y-17,27,34,d&&i>=n-n%d?'#ffdc95':'#e0f3ef',ink,0))+
   (d?many(Math.floor(n/d),j=>box(59+27*j*d,y-21,27*d-4,42,'none',sea,6,'style="stroke-width:4"')):'')
  return row(a,78)+row(b,135)
 }
 const out=[integerFrame('8と '+b+'。同じ 数ずつに 分けるよ。',headline+bars(0))]
 out.push(integerFrame('8の 約数を 大きい順に 試すよ。',word(200,31,'8の約数　8、4、2、1',25)+bars(0)))
 for(const d of A.slice().reverse()){
  const rem=b%d
  const caption=rem?d+'こずつだと 下で '+rem+'こ 余るよ。':d+'こずつなら 両方ぴったり。'
  const view=word(200,32,d+'こずつ',27)+bars(d)+at('cutGuide',57+27*d,54,line(0,-8,0,106,callout,4,'stroke-dasharray="5 5"'))
  out.push(integerFrame(caption,view+(rem?word(200,210,'下は '+rem+'こ 余る',25,callout):word(200,210,'どちらも 余り 0こ',24))))
  if(!rem){
   out.push(integerFrame('両方を 割り切る 最大の数は '+d+'。',view+finish))
   break
  }
 }
 return out
}
