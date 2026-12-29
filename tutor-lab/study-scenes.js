// Each example is a small fictitious record. A visual unit is one ballot,
// one plant or one book. Never add a data point for an absent observation.
const tell57=(s,art)=>({...frame(s,art,s
 .replaceAll('はかりました','ハカリマシタ').replaceAll('名札','ナフダ').replaceAll('分で 書','フンデ 書').replaceAll('は い。','ワ、イ。')
 .replaceAll('1冊','イッサツ').replaceAll('1班','イッパン').replaceAll('2班','ニハン').replaceAll('3班','サンパン')
 .replaceAll('1人','ヒトリ').replaceAll('2人','フタリ').replaceAll('8人','ハチニン')
 .replaceAll('1票','イッピョウ').replaceAll('2票','ニヒョウ').replaceAll('3票','サンピョウ').replaceAll('4票','ヨンヒョウ').replaceAll('5票','ゴヒョウ').replaceAll('6票','ロッピョウ')
 .replaceAll('12冊','ジュウニサツ').replaceAll('3冊','サンサツ').replaceAll('4冊','ヨンサツ').replaceAll('6冊','ロクサツ')
 .replaceAll('1日','イチニチ').replaceAll('3日間','ミッカカン').replaceAll('2本','ニホン').replaceAll('3本','サンボン').replaceAll('4本','ヨンホン')
 .replaceAll('％','パーセント').replaceAll('cm','センチメートル').replaceAll('□','しかく')
 .replaceAll('1組','イチクミ').replaceAll('2組','ニクミ').replaceAll('火曜','カヨウ').replaceAll('水曜','スイヨウ').replaceAll('月曜','ゲツヨウ')
 .replaceAll('前の日','マエノヒ').replaceAll('班','ハン').replaceAll('札','フダ').replaceAll('票','ヒョウ').replaceAll('問い','トイ')
 .replaceAll('本の','ホンノ').replaceAll('人に','ヒトニ').replaceAll('分け','ワケ').replaceAll('家','イエ').replaceAll('校門','コウモン')
 .replaceAll('−','ヒク').replaceAll('＝','ワ').replaceAll('÷','ワル').replace(/\d+/g,n=>number51(+n))),reveal48:true})
const tag57=(x,y,w,t,fill=shade47,size=19)=>box(x-w/2,y-23,w,34,fill,ink,6)+word(x,y,t,size)
const phase57=(names,k)=>many(names.length,i=>tag57(44+78*i,28,72,names[i],i===k?gold45:'white',17))
const up57=(i,x,y,c)=>at('vote57-'+i,x,y,box(-14,-14,28,28,c?gold45:aqua45,ink,4)+word(0,6,c?'花':'星',17))
// Give each of the eight ballots a lane before changing rows. Reverse
// the same path on rewind. Changing example replaces a dataset in place.
function ballotMove57([a,b],i,from,to){
 const j=i%4
 const lane=i<4?(j<a?j:b+j):(j<b?a+j:4+j)
 const x=86+32*lane
 return [from,[x,from[1]],[x,to[1]],to]
}
function votestepsStory([a,b],alt){
 // Each of the two groups has four votes. The last group alone can mislead.
 const votes=[a,b].flatMap(n=>[0,1,2,3].map(j=>Number(j>=n)))
 const s=a+b,f=8-s,tie=s===f,win=s>f?'星':'花'
 const answer=tie?'星も 花も 4票':'この 係では '+win+'が 多い'
 const lines=[
  'かざりは 星と 花。係で 人気の 形を 調べます。',
  '係の 8人に 同じ ことを 聞きます。1人 1票です。',
  alt?'班ごとに 星と 花を 数えて 表に 入れます。':'ふたつの 班から、4票ずつ 集めました。',
  alt?'たてに たすと、星が '+s+'票、花が '+f+'票です。':'同じ 形を よせると、星が '+s+'票、花が '+f+'票です。',
  tie?'今回は 同じ 数です。次は ほかの 形も 聞けます。':'この 係では '+win+'が 多いね。ほかの 係は まだです。']
 return lines.map((text,k)=>{
  let art=phase57(['問い','計画','集める','比べる','まとめ'],k)
  if(k===0)art+=word(200,78,'係の かざり',22)+word(125,151,'★',64,navy)+many(5,i=>dot22(275+18*Math.sin(2*Math.PI*i/5),131-18*Math.cos(2*Math.PI*i/5),13,orange45))+dot22(275,131,10,sun)+result51('どちらが 人気？')
  else if(alt&&k>=2){
   for(const [j,name] of ['班','星','花'].entries())art+=word(92+j*108,73,name,19)
   for(const [i,n] of [a,b,s].entries())if(i<2||k>=3)
    art+=step48(i*2,many(3,j=>tag57(92+j*108,105+i*37,106,[i===2?'合計':i+1,n,(i===2?8:4)-n][j],i===2?gold45:shade47,20)))
   art+=result51(k===4?answer:'1人 1票')
  }else{
   let counts=[0,0]
   for(const [i,c] of votes.entries()){
    const col=counts[c]++,sort=k>=3
    const x=sort?105+39*col:130+51*(i%4),y=sort?87+c*66:87+Math.floor(i/4)*66
    art+=k===1?at('vote57-'+i,x,y,box(-14,-14,28,28,'white',ink,4)+word(0,6,i+1,17)):up57(i,x,y,c)
   }
   art+=many(2,i=>word(49,94+i*66,k>=3?(i?'花':'星'):(i+1)+'班',21))
   if(k>=3)art+=many(2,i=>word(357,94+i*66,counts[i]+'票',19))
   art+=result51(k===4?answer:k===1?'8人に 1まいずつ':k===2?'4 ＋ 4 ＝ 8票':'星と 花に 分ける')
  }
  return tell57(text,art)
 })
}

function canaskStory([kind],alt){
 const heights=[8,12,10],names=['あ','い','う']
 const question=['いちばん 高いのは？','2組でも 同じ？','高く なった わけは？'][kind]
 const missing=['高さ','2組の 記録','育て方の 記録'][kind]
 const lines=[
  '1組の あさがおを 3本、今朝 はかりました。',
  '名札と 高さを 組に して 残します。',
  ['一番 高い ものは、高さの 数で 比べられます。','2組と 比べるには、2組の 高さも いります。','育ち方の ちがいを 調べるには、日当たりなども 見ます。'][kind],
  ['一番 大きい 数は 12です。名札は い。','ここに あるのは 1組だけです。','高さだけでは 理由を 決められません。'][kind],
  ['今朝の 3本では、いが 12cmで 一番 高いね。','同じ 朝に 2組でも はかる 計画を 立てます。','日当たりも 記録して、次に 比べます。'][kind]]
 return lines.map((s,k)=>{
  let art=word(200,26,k>=2?question:'1組　今朝の あさがお',22)
  if(alt){
   art+=tag57(74,68,106,'いつ',shade47)+tag57(74,110,106,'どこ',shade47)+tag57(74,152,106,'高さ',k>=2&&!kind?gold45:shade47)
   art+=tag57(249,68,236,'今朝','white')+tag57(249,110,236,'1組',kind===1&&k>=2?gold45:'white')
   if(k)art+=many(3,i=>step48(i*2,tag57(169+80*i,152,76,names[i]+' '+heights[i],k>=3&&!kind&&i===1?gold45:'white')))
   else art+=tag57(249,152,236,'これから 記録','white')
   art+=word(313,183,'（cm）',16)
  }else{
   art+=line(20,161,376,161,ink,2)
   art+=many(3,i=>{
    const x=80+i*120,y=161-7*heights[i],hit=i===1&&k>=3&&!kind
    return (hit?box(x-51,37,102,154,'#fff4d4',orange45,7):'')+
     at('plant57-'+i,x,161,line(0,0,0,y-161,sea,5)+
       '<path d="M0 -26 Q-31 -21 -30 -45 Q-6 -42 0 -26 M0 -14 Q27 -9 31 -32 Q8 -32 0 -14" fill="'+sea+'"/>')+
     line(x-38,161,x-38,y,navy,2)+line(x-42,y,x-34,y,navy,2)+
     word(x,184,names[i],20)+(k?step48(i*2,word(x,y-11,heights[i]+'cm',19)):'')
   })
  }
  const note=[k===4?'い　12cm':'高さを 比べる',k===4?'次に 2組でも はかる':'2組の 記録が ない',k===4?'次に 日当たりも 記録':'理由は まだ 分からない'][kind]
  return tell57(s,art+result51(k<2?'1組の 3本':k===2?'いるもの　'+missing:note))
 })
}

function fairtimeStory([kind],alt){
 // Two independent checks. The second pair changes the start/end
 // convention only. A lottery gives access without interviewing everyone.
 const sample=kind===2
 const lines=[
  '1組と 2組の 通学時間を 比べます。',
  ['校門の 近くに 住む 人だけに 聞くと、遠い 人が 抜けます。','両方の 組で 全員に 聞きます。','全員に 聞けないので、くじを 使います。'][kind],
  ['両方の 組で 全員に 声を かけます。','1組は 校門まで。2組は 教室まで。終わりが 違います。','全員の 札から、くじで 各組 2人ずつ 選びます。'][kind],
  'どちらも 家を 出てから、校門に 着くまでを 分で 書きます。',
  sample?'くじで 選んだ 人の 記録として 比べます。':'参加できる 人と、はかり方を 確かめました。']
 return lines.map((s,k)=>{
  const attendees=k<3&&(kind!==1||k<2),narrow=kind===0&&k===1
  const title=attendees?'だれに 聞く？':'どこまで はかる？'
  let art=word(200,24,title,21)
  for(const i of [0,1]){
   const y=64+76*i
   art+=word(36,y+7,(i+1)+'組',20)
   if(attendees){
    const picks=sample&&k===2?[i,3-i]:narrow?[0]:[0,1,2,3]
    if(alt){
     art+=box(76,y-20,287,44,'white',ink,4)
     art+=many(4,j=>tag57(112+71*j,y+7,65,(picks.includes(j)&&k?'✓':'')+(j+1)+'番',picks.includes(j)&&k?gold45:shade47,17))
    }else{
     art+=many(4,j=>{
      const x=101+77*j,chosen=k&&picks.includes(j)
      const person=dot22(0,-8,9,navy)+box(-13,4,26,17,aqua45,navy,6)
      return at('person57-'+i+'-'+j,x,y, (chosen?box(-23,-23,46,50,gold45,ink,8):'')+person+(narrow?word(0,43,j===0?'近い':'遠い',15):sample&&k===2&&chosen?word(0,43,'当たり',15):''))
     })
    }
   }else{
    const bad=kind===1&&k===2&&i===1
    if(alt){
     art+=tag57(118,y+5,89,'家から')+word(178,y+5,'→',18)+tag57(246,y+5,110,bad?'教室まで':'校門まで',bad?gold45:aqua45)+tag57(342,y+5,64,'分')
    }else{
     art+=line(100,y+10,333,y+10,ink,2)
     art+=line(100,y+10,bad?333:217,y+10,sea,7,trace23('walk57-'+i))
     art+=at('end57-'+i,bad?333:217,y+10,box(-6,-8,12,16,gold45,ink,1))
     art+=many(3,j=>word(100+j*117,y-7,['家','校門','教室'][j],18,bad&&j===2?orange45:ink))
    }
   }
  }
  return tell57(s,art+result51(attendees?(k===0?'通学時間を 比べる':narrow?'近くの 人だけ':sample?(k===1?'全員の 札を 入れる':'くじで 2人ずつ'):'どちらの 組も 全員'):k===2?'終わりが ちがう':sample?'くじ ＋ 同じ はかり方':'全員 ＋ 同じ はかり方'))
 })
}

function chooseviewStory([kind],alt){
 const days=['月','火','水'],v=[3,6,3],total=v.reduce((a,b)=>a+b),avg=total/3
 const question=['前の日より 減った 日','火曜の 割合','1日 平均'][kind]
 const lines=[
  '図書室で 貸した 本は、月曜 3冊、火曜 6冊、水曜 3冊です。',
  ['減った 日を 調べます。となりの 日を 比べます。','火曜の 分が 全体の どれだけかを 調べます。','1日あたりの 平均を 出します。'][kind],
  ['月曜から 火曜は、3冊から 6冊に 増えました。','3日間で 12冊。これが 全体です。','3日間で 12冊です。'][kind],
  ['火曜から 水曜は、6冊から 3冊に 減りました。','火曜は 6冊。12冊の 半分です。',alt?'12冊を 3日分に 同じ 数ずつ 分けます。':'火曜の 山から、左右に 1冊ずつ 動かします。'][kind],
  ['前の日より 減ったのは 水曜。3冊 減りました。','全体の うち 火曜は 50％です。','ならすと、1日 平均 4冊です。'][kind]]
 return lines.map((s,k)=>{
  let art=word(200,25,k?question:'本の 貸し出し',21)
  const selected=i=>k>0&&(kind===2||kind===1&&(i===1||k===2)||!kind&&(k<3?i<2:i>0))
  const table=()=>many(3,i=>part51('day57-'+i,39+109*i,47,104,48,selected(i)?gold45:shade47,days[i]+' '+v[i]+'冊'))
  if(alt){
   art+=table()
   if(k>=2){
    const desc=[k===2?'3 → 6　3冊 ふえた':'6 → 3　3冊 へった',k===2?'3 ＋ 6 ＋ 3 ＝ 12':'6 ÷ 12 ＝ 0.5',k===2?'3 ＋ 6 ＋ 3 ＝ 12':'12 ÷ 3 ＝ 4'][kind]
    art+=word(200,141,desc,23)
    if(kind===1&&k>=3)art+=many(12,i=>box(50+25*i,158,25,24,i>=3&&i<9?gold45:shade47,ink,1))
    if(kind===2&&k>=3)art+=many(3,i=>many(4,j=>dot22(58+109*i+22*j,171,9,sea)))
   }
  }else if(kind===1&&k>=2){
   const positions=[...Array(12).keys()].map(i=>i<3?[0,i]:i<9?[1,i-3]:[2,i-9])
   art+=word(200,65,'全体　12冊',21)+line(32,79,368,79,sea,3)
   art+=positions.map(([i,j],n)=>at('book57-'+i+'-'+j,46+28*n,113,box(-14,-22,28,44,k>=3&&i===1?gold45:shade47,ink,1))).join('')
   art+=many(3,i=>word([74,200,326][i],168,days[i]+' '+v[i],18))
  }else{
   const even=kind===2&&k>=3
   art+=line(29,161,371,161,ink,2)
   art+=many(3,i=>many(v[i],j=>{
    const moved=even&&i===1&&j>=avg,to=moved?(j===4?0:2):i,h=moved?3:j
    return at('book57-'+i+'-'+j,80+120*to,151-20*h,box(-30,-10,60,19,moved?gold45:selected(i)?aqua45:shade47,ink,3)+line(-19,-7,-19,7,navy,2))
   }))
   art+=many(3,i=>word(80+i*120,185,(even?'':days[i]+' ')+(even?avg:v[i])+'冊',20))
   if(even)art+=line(37,80,362,80,sea,3,dash23)
   if(!kind&&k>=2)art+=box(k===2?39:159,34,202,133,'none',orange45,5)
  }
  const footer=[k>=3?'水曜　3冊 減った':'火曜　3冊 増えた',k===2?'3日間で 12冊':k===3?'12冊の うち 6冊':'火曜　50％',k===2?'3日間で 12冊':k===3?'同じ 数ずつ':'平均　4冊'][kind]
  return tell57(s,art+result51(k===0?'月曜から 水曜まで':k<2?['となりの 2日','部分と 全体','同じ 数に ならす'][kind]:footer))
 })
}

// Compare corresponding moments after the model is visible. No quiz or score.
const studyCompare57={
 votesteps:['票を かえる','れい 1','れい 2','れい 3'],
 canask:['問いを かえる','高さ','2組','理由'],
 fairtime:['計画を かえる','近い人','終わり','くじ'],
 chooseview:['調べることを かえる','増減','割合','平均']
}
