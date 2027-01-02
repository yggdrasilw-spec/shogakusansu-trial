const lecture=(()=>{
// [[BOARDS]]
 const clips=/*VOICE_FILES*/{}
 const audio=new Audio()
 const byId=id=>shows.find(c=>c.id===id)
 const film=document.getElementById('movie'),back=document.getElementById('close-film')
 const key='sansu.lecture.v1'
 const reviewPreview = new URLSearchParams(location.search).has('example');
 let positions={}
 try{
  const p=JSON.parse(localStorage.getItem(key))
  if(p&&typeof p==='object'&&!Array.isArray(p))positions=p
 }catch{}
 const icon=id=>{
  const pieces=(n,start,y,c)=>many(n,i=>at('i'+i,start+i*25,y,ball(9,c)))
  const icons={
   match:many(3,i=>at('a',23+i*36,27,fruit(i,'apple',.76))+at('b',23+i*36,60,ball(7))),
   count:many(3,i=>at('a',24+35*i,27,fruit(i,'apple',.74)))+word(60,72,'3こ',26),
   compare:pieces(4,20,22,sea)+pieces(3,20,55,sun),
   bundle:many(10,i=>box(6+i*6,10,5,54,'#6fc9b4',sea,2))+box(4,30,64,12,navy,navy,3)+box(84,10,8,54,sun,ink,2),
   ten:many(10,i=>box(4+i%5*22,16+24*Math.floor(i/5),19,20,i<7?sea:'white',sea,4)),
   together:at('a',21,37,fruit(0,'apple',.92))+at('b',59,37,fruit(1,'apple',.92))+at('c',97,37,fruit(2,'pear',.92)),
   packs:many(3,i=>box(5+i*38,7,31,62,'#eff8f7',sea,13)+at('c',20+38*i,24,ball(10))+at('d',20+38*i,52,ball(10))),
   times:many(3,i=>box(2+i*39,14,35,48,'#fff5df',ink,10)+at('a',19+39*i,28,fruit(i,'apple',.44))+at('b',19+39*i,48,fruit(i,'apple',.44))),
   pour:box(19,7,21,61,'white',ink,3)+box(19,34,21,34,'#69cced',ink,3)+box(61,27,44,41,'white',ink,3)+box(61,47,44,21,'#69cced',ink,3),
   litre:box(18,4,82,66,'#eafaff',navy,4)+word(59,47,'1 L',30),
   mean:many(3,i=>box(10+i*35,69-[56,20,38][i],25,[56,20,38][i],'#87d9c6',sea,1))+line(4,31,114,31,'#963b0b',4,'stroke-dasharray="5 5"'),
   milli:vessel(59,69,101,65,37)+word(59,57,'mL',26),
   tenths:many(10,i=>box(4+11*i,12,11,26,i===0?sun:'white',ink,0))+word(59,66,'0.1',25),
   parts:many(4,i=>box(7+i*26,13,26,52,i<3?'#79d2ba':'white',ink,0)),
   point:line(5,46,113,46)+many(11,i=>line(5+i*10.8,39,5+i*10.8,53))+at('p',59,46,ball(7,sun))+word(59,27,'0.5',23),
   hands:clockIcon(2,30),
   hours:clockIcon(9,0)+word(95,46,60,25),
   seconds:clockIcon(0,8,true)+word(94,46,'秒',25),
   pace:box(10,11,96,18,lengthGreen,ink,1)+many(3,i=>box(10+i*32,35,32,24,lengthPaper,ink,1)),
   patch:many(5,i=>box(18+(i%3)*25,10+25*Math.floor(i/3),25,25,lengthGreen,ink,0)),
   squareunit:box(37,5,40,40,lengthGreen,ink,0)+word(57,69,'1cm²',22),
   twos:many(2,j=>box(4+j*58,15,52,42,'#e5f4fb',ink,7)+many(2,i=>at('c'+j+i,20+j*58+i*20,36,ball(8)))+many(2,i=>at('w'+j+i,16+j*58+i*26,62,ball(5)))),
   gridstep:many(4,i=>box(24+i%2*36,6+Math.floor(i/2)*32,36,32,i===3?lengthPaper:'white',ink,0)+word(42+i%2*36,29+Math.floor(i/2)*32,[6,8,9,12][i],21)),
   inverse:word(60,31,'12 ÷ 3',25)+word(60,62,'3 × 4',25,sea),
   addpen:penIcon('＋','27','15'),subpen:penIcon('−','42','17'),mulpen:penIcon('×','16',' 2'),
   hundredths:many(10,i=>box(8+10*i,20,10,34,i<2?mint18:'white',sea,0)),
   pointsum:word(65,29,'0.20',24)+word(18,58,'＋',23)+word(65,58,'0.03',24)+line(11,66,108,66),
   ofset:pieces(3,30,21,sea)+pieces(3,30,51,sun)+box(16,6,54,60,'none',ink,6),
   crossgrid:many(6,i=>box(21+25*(i%3),12+25*Math.floor(i/3),25,25,i<2?sun:i===5?'white':mint,ink,1)),
   howmany:box(12,10,31,18,lemon,ink,2)+many(3,i=>box(12+31*i,41,31,18,i%2?mint:lemon,ink,2)),
   repeatfrac:many(6,i=>box(5+18*i,24,18,28,Math.floor(i/2)%2?sun:mint20,ink,1)),
   sharefrac:many(5,i=>box(9+20*i,22,20,30,i<2?sun:i<4?mint20:'white',ink,1))+guide20(49,9,65),
   blendfrac:many(3,j=>many(10,i=>box(9+10*i,10+18*j,10,18,i<6?(j<2?mint20:paper20):'white',ink,0))),
   splitprod:many(5,i=>box(9+20*i,13,20,44,'white',ink,0)+box(9+20*i,35,20,22,i<2?sun:mint20,ink,0))+guide20(49,4,67),
   sidestick:line(18,48,58,9,sea,5)+line(58,9,98,48,sea,5)+line(18,48,98,48,ink,5)+box(10,55,98,14,paper20,ink,1)+many(9,i=>line(18+i*10,55,18+i*10,62)),
   fanopen:sector22(25,62,60,-60,60,mint20)+sector22(25,62,50,-29,29,sun),
   zeroray:at('arcIcon',58,62,'<g transform="scale(.29)">'+dial22(1)+'</g>')+line(58,62,87,11,sea,4),
   slideguide:line(14,31,94,9,sea,5)+line(23,61,103,39,callout,5),
   sidepairs:poly23([[10,59],[101,59],[78,10],[30,10]])+line(10,59,101,59,sea,5)+line(30,10,78,10,sea,5),
   tilehalf:poly23([[6,62],[79,62],[35,9]],palette22[0])+poly23([[79,62],[35,9],[108,9]],palette22[1]),
   buildbox:group23(30,47,0,block23(0,1,0,23,palette22)+block23(0,0,0,23,palette22)+block23(1,0,0,23,palette22)+block23(0,0,1,23,palette22)),
   needleturn:ring24(56,35,29)+line(27,35,56,35,sea,5)+line(56,35,85,35,callout,5)+dot22(56,35),
   equalturn:ring24(56,35,30)+poly23(Array.from({length:6},(_,i)=>ray22(56,35,30,60*i)),palette22[0]),
   rollrim:ring24(67,32,27)+line(67,32,67,59,callout,4)+line(6,60,67,60,sea,4)+dot22(67,59,5,callout),
   morelayers:group23(36,48,0,block23(0,0,0,24,palette22)+block23(0,0,1,24,[sun,callout,palette22[1]])),
   foldpair:many(4,i=>box(12+i*21,24,21,21,i%2?'white':palette22[0],ink,0))+many(2,i=>box(33,3+i*42,21,21,'white',ink,0)),
   cubicstep:group23(26,45,0,block23(0,0,0,40,palette22)),
   fanstrip:many(8,i=>sector22(54,34,30,i*45,45,palette22[i%2])),
   tripile:poly23([[24,8],[24,38],[86,38],[86,8]],palette22[0])+poly23([[24,8],[48,30],[86,8]],palette22[1]),
   strawbox:many(3,i=>many(4,j=>line(10+30*i,12+j*13,33+30*i,12+j*13,colors26[i],6))),
   edgegap:poly23([[12,58],[72,58],[95,41],[35,41]],palette22[0])+line(12,17,72,17,colors26[1],7)+line(12,17,12,58,ink,2,dash23),
   twocaps:group23(45,42,0,pillar26(3,22,24)),
   wrapwalls:many(4,i=>box(12+21*i,21,21,26,palette22[2],ink,0))+box(33,1,21,20,palette22[0],ink,0)+box(33,47,21,20,palette22[1],ink,0),
   switchref:box(9,14,41,12,"#afe8df",sea,0)+box(9,39,82,12,"#ffdda6",ink,0)+line(50,10,50,57,ink,2),
   goalpct:word(48,29,"100％",22)+line(6,46,99,46,sea,7)+line(72,31,72,53,ink,3),
   warimark:word(52,28,"0.35",23,sea)+word(52,55,"35％",23),
   findbase:many(4,i=>box(9+23*i,35,23,19,i<2?sun:"#fff",ink,0))+word(55,26,"100％",22),
   endmark:box(9,12,65,12,mint28,sea,0)+line(9,45,98,45,ink,2)+line(74,24,74,48,sea,3)+word(74,65,1,17),
   frontback:word(53,42,"2：4",31,navy),
   samepack:many(2,i=>box(9+50*i,9,42,50,"#fff",ink,3)+many(2,j=>box(15+50*i+j*16,16,13,13,"#f9a0a4",ink,2))+many(3,j=>box(12+50*i+j*12,37,11,12,"#93c9fa",navy,2))),
   splitpool:many(5,i=>box(5+i*20,19,20,32,i<2?"#f9a0a4":"#93c9fa",ink,0)),
   tblgrow:many(3,i=>box(6+i*33,10,29,45,sky29,blue29,6)+many(2,j=>bead29(20+i*33,23+j*18,6,sun))),
   startgift:many(4,i=>bead29(20+i*22,33,10,i?sky29:sun)),
   waterline:line(14,7,14,56)+line(14,56,96,56)+line(14,56,90,10,sea,4)+bead29(52,33,5,sun),
   classmark:many(3,i=>box(13+i*30,61-[16,48,32][i],30,[16,48,32][i],i===1?sun:mint28,ink,0)),
   midpair:many(3,i=>box(3+37*i,14,34,42,i===1?sun:'white',ink,5)+word(20+37*i,44,[2,4,7][i],24)),
   tallest:many(3,i=>many([1,3,2][i],j=>bead29(27+30*i,55-j*19,9,i===1?sun:sky29))),
   pollpair:many(2,i=>box(4,11+31*i,105,19,'white',ink,0)+box(4,11+31*i,i?42:63,19,sun,ink,0)),
   tickgap:many(4,i=>line(20,7+i*17,88,7+i*17,ink,2))+box(38,24,32,17,sun,ink,0),
   barcap:box(20,34,28,26,sky29,ink,0)+box(65,8,28,52,sun,ink,0)+line(7,60,105,60),
   dotstack:many(4,i=>many([1,2,1,3][i],j=>bead29(22+23*i,55-j*19,9,i===1?sun:sky29))),
   dotspan:line(18,49,96,49,sea,6)+many(3,i=>bead29(18+i*39,26,10,i===1?sky29:sun)),
   fruitrow:many(2,i=>many(3-i,j=>at('icon'+i+j,22+j*33,20+i*31,fruit(0,i?'pear':'apple',.69)))),
   namegrid:many(2,i=>many(2+i,j=>box(25+i*34,46-j*20,26,19,i?sky29:sun,ink,2))),
   bargap:box(18,12,30,46,sky29,ink,0)+box(63,35,30,23,mint28,ink,0)+line(15,35,100,35,red29,3),
   dayrise:line(13,50,54,17,navy,5)+line(54,17,99,46,navy,5)+bead29(13,50,8,sun)+bead29(54,17,8,sun)+bead29(99,46,8,sky29),
   readtray:many(2,i=>box(9,6+i*31,96,27,'white',ink,6)+many(4,j=>bead29(24+22*j,20+i*31,8,sky29))),
   turntray:many(3,i=>box(15+i*30,6,27,56,'white',sea,6)+many(2,j=>bead29(28+i*30,21+j*25,9,i+j?sky29:sun))),
   cuttray:many(4,i=>many(3,j=>bead29(20+i*23+(i>=2?8:0),13+j*20,8,i<2?sun:sky29))),
   tenpacks:many(3,i=>box(6+36*i,11,31,45,mint28,ink,4)+word(22+36*i,41,'10',19)),
   storysign:box(4,13,69,46,'#edf7fa',ink,6)+many(3,i=>bead29(16+22*i,36,9,sky29))+bead29(94,36,11,sun),
   storyop:many(3,i=>box(7+34*i,4,30,60,'white',ink,5)+many(2,j=>bead29(22+34*i,20+27*j,10,sun))),
   backpart:box(4,19,61,32,sky29,ink,2)+box(75,19,32,32,sun,ink,2),
   boxstory:box(5,16,64,38,sky29,ink,2)+word(37,44,'□',25)+box(69,16,40,38,sun,ink,2)+word(89,43,'3',22),
   tilepair:many(2,i=>bead29(14+i*22,34,9,sky29))+many(3,i=>box(51+i*20,25,17,17,sun,ink,1)),
   twoarrivals:many(3,i=>box(7+35*i,12,28,42,[sky29,sun,mint28][i],ink,4)+word(21+35*i,40,3-i,20)),
   swapadd:box(12,8,28,21,sky29,ink,2)+box(40,8,61,21,sun,ink,2)+box(12,39,61,21,sun,ink,2)+box(73,39,28,21,sky29,ink,2),
   pairfirst:box(3,9,71,47,'white',sea,6)+many(3,i=>word(22+36*i,42,[6,4,3][i],22)),
   takeout:box(7,9,98,35,'#edf6fc',ink)+many(4,i=>bead29(23+i*22,27,9,i<2?sky29:sun))+many(2,i=>line(59+i*22,35,74+i*22,18,ink,3)),
   stepmark:line(9,39,106,39)+many(5,i=>line(9+24*i,33,9+24*i,45))+bead29(57,26,9,sun),
   takepacks:many(5,i=>box(10+i*19,i<3?7:22,13,31,i<3?mint28:sun,ink,1)),
   clothpart:box(7,16,36,25,sun,ink,1)+box(43,16,64,25,sky29,ink,1)+word(75,36,'□',21),
   endrank:many(4,i=>group23(16+26*i,35,0,fruit(i,'apple',.47)))+box(56,17,25,32,'none',navy,3),
   twoplaces:box(14,10,82,47,sky29,ink,2)+line(55,10,55,57)+word(35,42,2,25)+word(76,42,4,25),
   crosshundred:line(9,45,103,45)+many(3,i=>line(10+i*46,39,10+i*46,51))+word(56,29,100,24),
   lengthgap:box(8,10,62,18,sky29,ink,1)+box(70,10,34,18,sun,ink,1)+box(8,38,62,18,sky29,ink,1),
   roweq:many(2,j=>box(12,7+29*j,88,25,sky29,ink,10)+many(3,i=>group23(31+i*25,21+29*j,0,fruit(i,'apple',.42)))),
   addrow:many(3,j=>many(4,i=>group23(22+22*i,12+20*j,0,ball(8,j===2?sun:sea)))),
   emptyplate:many(3,i=>box(6+35*i,14,30,36,sky29,sea,14))+word(56,40,0,21),
   lastbox:many(3,i=>box(5+35*i,8,32,50,i===2?'#fff3cf':mint28,ink,3)+many(i===2?2:3,j=>group23(21+35*i,18+j*15,0,ball(6,i===2?sun:sea)))),
   retie:many(2,i=>box(10+49*i,15,43,34,mint28,sea,6)+many(2,j=>group23(21+49*i+j*20,32,0,ball(8)))),
   stride:line(8,45,104,45)+many(4,i=>line(8+i*32,38,8+i*32,52))+group23(72,23,0,ball(10,sun)),
   fitband:box(10,8,30,20,mint28,sea,1)+many(3,i=>box(10+i*30,33,30,20,sky29,navy,1)),
   gaprate:box(10,8,44,20,mint28,sea,1)+box(10,33,44,20,sky29,navy,1)+box(54,33,44,20,sun,ink,1),
   metreeye:box(6,9,86,13,'#ffd47c')+many(2,i=>box(6+i*49,33,48,23,mint28,sea,2)+word(30+i*49,50,'1m',15)),
   sameedge:box(6,13,96,38,'#ffe8af')+many(21,i=>line(9+i*4.5,14,9+i*4.5,i%10?24:36,ink,1.5)),
   roadkm:word(55,23,'1km',20)+many(10,i=>box(5+i*10,33,10,20,mint28,sea,1)),
   watertrade:box(7,9,42,48,sky29)+word(28,39,'1L',19)+many(10,i=>box(57+i%5*10,13+Math.floor(i/5)*23,9,17,sky29,sea,2)),
   prefix:word(55,20,'キロ',17)+many(10,i=>box(5+10*i,30,10,19,mint28,sea,1)),
   landunit:many(5,i=>many(5,j=>box(28+i*11,4+j*11,11,11,mint28,sea,0))),
   innerbox:box(21,6,68,52,'#ffdb9e')+box(30,10,50,39,sky29,navy,2)+word(55,36,'mL',19),
   crossmid:poly43([[10,33],[57,5],[104,33],[57,60]])+line(10,33,104,33)+line(57,5,57,60),
   wholeturn:poly43([[36,7],[105,7],[83,58],[14,58]],milk43)+line(36,7,83,58,warm43,4),
   walkrim:poly43([[60,6],[103,23],[88,59],[32,59],[17,23]])+dot43([60,6],warm43),
   pairedoff:poly43([[9,11],[51,17],[23,57]])+poly43([[105,56],[63,50],[91,10]],milk43),
   pourleft:box(27,5,54,54,'white',navy,1)+box(28,25,52,33,'#6bc6eb','none',0)+many(4,i=>line(28,15+i*11,45,15+i*11)),
   tenthex:many(10,i=>box(10+i*9,21,8,23,i<7?aqua45:gold45,sea,1)),
   stacktenth:many(3,i=>many(3,j=>box(29+18*i,5+18*j,16,16,j===1?gold45:aqua45,sea,2))),
   sharetenth:many(2,i=>box(5+i*52,14,46,36,'white',sea)+many(3,j=>at('ball'+i+j,15+i*52+13*j,32,ball(5)))),
   baseband:box(8,10,85,17,aqua45,sea)+box(8,36,43,17,gold45,orange45),
   piecesize:many(3,i=>box(5+i*33,22,33,23,i%2?aqua45:gold45,ink,1)),
   tinysquare:many(15,i=>box(12+i%5*17,6+Math.floor(i/5)*17,17,17,i%5<3?aqua45:'white',navy,0)),
   bothmove:word(54,23,'1.2 ÷ 0.3',18)+word(54,52,'12 ÷ 3',20,sea),
   bothparts:box(11,12,51,43,aqua45,sea,0)+box(69,12,26,43,gold45,orange45,0),
   manroom:many(5,i=>box(4+i*20,12,19,36,i?shade47:gold45,ink,2)+word(14+i*20,37,'30004'[i],17)),
   okutrade:many(10,i=>box(5+20*(i%5),9+23*Math.floor(i/5),17,20,aqua45,sea,3)),
   chopack:word(53,42,'億 → 兆',24,sea),
   beamfive:line(54,4,54,59)+line(14,28,94,28,ink,5)+box(38,7,32,16,gold45,ink)+box(38,34,32,12,aqua45,ink),
   beamdecimal:word(53,42,'0.07',31,navy),
   plotday:line(45,55,45,14,sea,4)+line(9,25,89,25,orange45,4)+dot22(45,25,8),
   tickread:many(4,i=>line(15,10+i*15,67,10+i*15,sea,2))+line(15,10,15,55)+word(85,38,'×3',19),
   twinlines:line(10,51,92,10,navy,4)+line(10,9,92,50,orange45,4)+dot22(10,51,6,navy)+marker49(15,15,true),
   startstep:many(3,i=>box(8+31*i,37-i*13,25,21,i?gold45:aqua45,ink,2)),
   rectpair:many(6,i=>box(9+i%3*29,8+Math.floor(i/3)*24,29,24,i%3===1?gold45:shade47,ink,1)),
   sidemove:box(11,6,75,21,aqua45,sea,2)+box(11,34,50,21,gold45,orange45,2),
   outerjoin:box(9,10,43,43,shade47,navy,0)+box(52,10,43,43,gold45,orange45,0)+line(52,10,52,53,ink,3,dash23),
   stairgain:many(6,i=>box(25+19*([0,0,1,0,1,2][i]),3+19*(i===0?0:i<3?1:2),19,19,aqua45,navy,0)),
   striprule:many(3,i=>box(8+30*i,16,30,30,shade47,ink,0))+line(8,16,8,46,orange45,6)+line(98,16,98,46,orange45,6),
   gridzoom:poly23([[8,53],[40,53],[8,32]],gold45)+poly23([[50,53],[102,53],[50,19]],aqua45),
   edgezoom:poly23([[8,52],[58,52],[8,24]],shade47)+poly23([[72,52],[72,9],[96,52]],aqua45)+line(8,52,58,52,navy,5)+line(72,52,72,9,sea,5),
   mapwalk:line(12,18,92,18,navy,5)+line(12,46,92,46,sea,5)+many(5,i=>line(12+20*i,11,12+20*i,53,ink,2)),
   mapback:many(3,i=>box(10+i*30,7,30,21,shade47,navy,0))+many(2,i=>box(10+i*30,36,30,21,aqua45,sea,0)),
   boxletter:many(2,i=>box(10+36*i,11,32,40,aqua45,ink,4)+many(3,j=>dot22(26+i*36,20+j*11,4,navy)))+dot22(93,33,6,orange45),
   insertcard:word(24,39,'3 ×',19)+box(46,11,28,40,gold45,ink,4)+word(60,39,'x',23)+word(93,39,'+2',18),
   pairflags:many(3,i=>line(14+31*i,12,14+31*i,52,ink,3)+poly23([[14+31*i,12],[39+31*i,22],[14+31*i,33]],[gold45,aqua45,shade47][i])),
   listcheck:many(3,i=>many(3,j=>box(28+18*i,5+18*j,18,18,i===j?shade47:i<j?aqua45:'white',ink,0))),
   bartop:many(3,i=>box(12+i*30,43-15*i,20,12+i*15,i===1?gold45:aqua45,ink,1))+line(8,28,62,28,ink,2),
   bandall:box(5,8,94,19,shade47,ink,1)+box(5,35,47,19,gold45,ink,1),
   bandjoin:box(4,19,30,28,shade47,ink,1)+box(34,19,27,28,gold45,ink,1)+line(61,10,61,54,ink,3),
   bandpart:box(6,13,90,24,aqua45,ink,1)+box(33,13,36,24,gold45,ink,1)+line(33,48,69,48,ink,4),
   sortmarks:many(3,i=>word(22+30*i,40,['●','▲','■'][i],22)),
   meetcell:many(4,i=>box(24+27*(i%2),8+24*Math.floor(i/2),27,24,i===1?gold45:shade47,ink,1)),
   levelmean:many(3,i=>many(1+2*i,j=>dot22(22+30*i,52-10*j,4,navy)))+line(9,27,93,27,orange45,3),
   whichstat:many(5,i=>word(13+19*i,39,[2,2,3,4,9][i],19,i===2?sea:ink)),
   onlyseen:line(8,43,96,43,ink,2)+many(4,i=>dot22(16+i*23,31,8,i>1?navy:gold45)),
   firstgroup:word(50,40,'(＋)×',23),
   cutcolumns:many(2,r=>many(4,c=>dot22(19+21*c,20+r*21,7,c<2?navy:orange45))),
   signbags:word(50,39,'○ ○ △',21),
   unitbag:many(3,i=>box(5+31*i,10,26,43,shade47,ink,5)+many(2,j=>dot22(18+i*31,22+18*j,6,navy))),
   allrows:many(3,r=>many(5,c=>box(11+15*c,9+15*r,15,15,r?shade47:gold45,ink,1))),
   stonepath:many(3,i=>dot22(20+30*i,32,10,sea)),
   whattool:vessel(32,52,16,45,45)+vessel(68,52,24,30,30),
   innercard:word(50,39,'(2＋□)',21),
   restorecheck:box(12,13,76,16,shade47,ink,1)+box(12,35,46,16,aqua45,ink,1)+box(58,35,30,16,gold45,ink,1),
   twobounds:line(19,34,81,34,sea,6)+mark58(19,34,true)+mark58(81,34,false),
   sphereview:dot22(26,32,19,sea)+box(55,12,32,40,gold45,ink,2),
   inout:box(6,11,58,44,aqua45,sea)+many(3,i=>at('mark59-'+i,22+26*i,34,fruit(i,'apple',.54))),
   dishturn:many(2,j=>box(5+51*j,12,45,44,'#fff',ink,18)+at('plate59-'+j,28+51*j,36,fruit(j,'apple',.68))),
   fullset:box(5,15,61,34,aqua45,sea)+many(4,i=>dot22(16+20*i+(i===3?9:0),32,7,i===3?sun:sea)),
   nearsum:line(9,33,97,33)+many(11,i=>line(9+i*8.8,27,9+i*8.8,39,ink,2))+dot22(26.6,33,7,sea)+word(14,58,20,15)+word(93,58,30,15),
   readmove:dot22(17,32,9,sea)+arrow60(32,88,32,'mini60')+word(58,19,'＋3',18),
   rewindtwo:arrow60(10,92,15,'forth60')+arrow60(92,10,46,'reverse60',rust60),
   tenshift:word(52,43,'×10',29,sea),
   betweenprod:line(6,33,95,33,navy)+line(12,20,12,46)+line(88,20,88,46)+dot22(45,33,8,sea),
   unitquot:box(4,12,73,42,'#ddf3ec',sea)+many(3,i=>dot22(17+i*23,33,7,sea))+dot22(91,33,7,sun),
   reachsix:word(50,43,'→ 6',30,sea),
   picksum:many(3,i=>dot22(15+i*22,33,8,sea))+word(85,42,'＋',26),
   whichleft:word(52,43,'5 − 2',27,navy),
   blanktime:word(50,43,'□＋2',28,sea),
   beadformula:many(3,j=>box(4+31*j,14,28,39,aqua45,sea,6)+dot22(18+31*j,33,6,sea)),
   rimback:ring24(50,33,26,sea)+line(24,33,76,33,navy,4),
   predictpath:line(4,46,94,46,ink,3)+many(5,i=>line(7+21*i,37,7+21*i,53,sea,3)),
   namebase:line(8,20,54,20,sea,8)+line(8,46,93,46,navy,8),
   countunits:many(3,i=>box(5+i*30,18,30,32,aqua45,sea,1)),
   bluepart:many(5,i=>box(4+i*19,16,15,34,i<2?navy:'white',navy,2)),
   fairtray:many(3,j=>box(4+j*31,14,28,38,aqua45,sea,6)+many(3,i=>box(15+j*31,18+11*i,6,6,navy,navy,2))),
   provearea:many(12,i=>box(8+i%4*21,6+Math.floor(i/4)*18,20,17,aqua45,sea,1)),
   matchscale:line(6,19,94,19,sea,8)+line(6,45,76,45,navy,8)+line(50,9,50,30,navy,3),
   faceprint:box(14,16,68,40,aqua45,sea,2),
   edgewalk:line(50,8,12,55,navy,6)+line(12,55,89,55,sea,6)+line(89,55,50,8,navy,6),
   twoends:line(5,32,95,32,navy,3)+many(3,i=>box(23+22*i,24,15,15,aqua45,sea,7)),
   everybox:many(3,i=>box(3+32*i,12,27,42,aqua45,sea,4)),
   pricecard:box(7,10,86,48,'#ffebbd',ochre61,6)+word(50,42,'円',24),
   floorpin:line(5,55,52,55)+line(52,55,83,37)+line(83,37,83,11)+dot22(83,11,7,sun),
   axisgap:line(53,4,53,61,navy,3,dash23)+line(20,34,86,34)+dot22(20,34,8,sea)+dot22(86,34,8,sun),
   foldspin:poly23([[13,51],[52,8],[91,51]],aqua45,sea,3)+line(52,4,52,61,ink,3,dash23),
   votesteps:word(31,41,'星',24,navy)+word(68,41,'花',24,sea),
   canask:many(3,i=>line(26+i*24,52,26+i*24,[27,10,18][i],sea,9)),
   fairtime:many(2,i=>line(18,18+i*26,82,18+i*26,navy,3)+dot22(18,18+i*26,7,sea)+dot22(82,18+i*26,7,orange45)),
   chooseview:many(3,i=>many([2,4,2][i],j=>box(11+27*i,45-j*11,24,11,aqua45,ink,2))),
   patchwork:poly23([[25,8],[25,54],[71,54]],aqua45)+poly23([[25,8],[71,8],[71,54]],gold45),
   loopside:poly23([[11,53],[47,7],[97,53]],aqua45)+dot22(11,53,5,orange45),
   papercorner:box(21,8,66,45,aqua45,ink,0)+box(21,32,21,21,gold45,orange45,0),
   turnbox:group23(54,31,0,boxView47([50,32,24],-30,24,3)),
   nearstep:line(9,36,100,36)+dot43([55,36],warm43,8)+word(55,20,35,20),
   roundspan:line(10,30,100,30)+box(29,20,52,20,cool43,sea)+dot43([29,30])+word(55,60,40,19),
   enoughyen:many(3,i=>'<image x="'+(4+i*35)+'" y="14" width="34" height="34" href="data:image/png;base64,'+filmDecimal.coins[100]+'"/>'),
   nearprod:many(6,i=>box(18+i%3*26,7+Math.floor(i/3)*26,25,25,cool43,sea,2)),
   roughgrid:box(16,4,78,57,lengthGreen,navy,20)+box(28,15,54,35,'none',ink,0,dash23),
   fixedshare:many(12,i=>box(12+21*(i%4),7+18*Math.floor(i/4),20,17,i<6?mint28:sky29,ink,0)),
   perbox:many(2,j=>box(6+51*j,15,45,38,'#ebf9f5',sea,5)+many(2,i=>group23(19+j*51+i*20,34,0,fruit(i,'apple',.57)))),
   yardrate:many(2,i=>box(6+50*i,11,46,46,'#fff2cc',ink,4)+many(1+i,j=>group23(29+50*i+(j-i/2)*20,35,0,bunny27()))),
   pacecar:many(2,i=>line(4,22+i*30,103,22+i*30,ink,2)+group23(40+i*42,15+i*30,0,car27(i))),
   triptime:many(3,i=>box(9+30*i,40,30,17,palette22[i],ink,0))+group23(69,25,0,car27(0)),
   straightcorners:many(3,i=>sector22(59,60,49,-180+60*i,60,palette22[i])),
   faircut:many(3,i=>box(5+i*36,17,36,38,i===0?sun:'#fff',ink,1)),
   halfmark:box(6,13,104,15,'white',ink,1)+box(6,13,52,15,sun,ink,1)+box(6,45,104,15,'white',ink,1)+box(6,45,70,15,'#a6e6de',ink,1)+line(58,6,58,68,callout,3,'stroke-dasharray="4 3"'),
   decimalmark:unitFraction(20,37,3,4,22)+word(51,44,'＝',21)+word(89,44,'0.75',23),
   threeways:many(3,j=>many(2,i=>box(21+36*i,8+j*22,36,19,j<2?'#a6e6de':'white',ink,1))),
   flipunit:unitFraction(28,36,2,3,22)+word(58,44,'→',22)+unitFraction(90,36,3,2,22),
   growten:word(58,30,'0.24',24)+word(58,60,'× 10',25,sea),
   splitten:word(58,30,'2.4',24)+word(58,60,'÷ 10',25,sea),
   chainadd:penIcon('＋','146','154'),pastzero:penIcon('−','302','117'),
   tensrow:penIcon('×','12','22'),
   addrows:word(75,29,46,26)+word(57,57,230,26,sea)+line(12,65,105,65),
   midzero:many(3,i=>box(4+38*i,14,36,50,i===1?pencilGold:'white',sea,3)+word(22+38*i,49,[2,0,2][i],28)),
   trydigit:word(30,49,3,33)+line(15,53,43,22,callout)+word(83,49,2,33,sea),
   putback:many(3,i=>box(3+30*i,22,26,32,pencilMint,sea)+word(16+30*i,46,4,20))+at('last',106,38,ball(10,sun)),
   restunit:many(7,i=>box(4+i*16,12,13,50,i===6?pencilGold:pencilMint,ink,3)),
   divpen:word(23,56,2,32)+word(81,56,52,32)+line(43,19,109,19)+'<path d="M43 19 Q57 41 43 65" fill="none" stroke="#12394b" stroke-width="3"/>',
   meeting:many(2,j=>many(12/(j+2),i=>box(6+i*9*(j+2),14+j*26,9*(j+2)-2,23,'#def6ed',ink,2)))+line(59,9,59,69,callout,4),
   parity:many(2,j=>box(4+j*44,15,40,51,'#def6ed',sea)+many(2,i=>at('p'+j+i,15+j*44+i*18,40,ball(8))))+at('last',105,40,ball(9,sun)),
   multiple:many(3,j=>box(6+j*37,6,31,63,'#def6ed',sea)+many(3,i=>at('dot'+j+i,21+j*37,19+i*18,ball(7)))),
   divisor:many(3,j=>box(5+j*36,25,36,32,'#def6ed',sea,0)+many(3,i=>line(14+i*9+j*36,25,14+i*9+j*36,57,ink,1))),
   greatest:many(2,j=>many(j+2,i=>box(5+36*i,11+j*33,34,25,'#def6ed',sea,2))),
   hundred:many(10,i=>box(11+6*i,10,6,60,lengthGreen,ink,0))+many(2,i=>box(84+12*i,10,6,60,lengthPaper,ink,0)),
   emptyplace:many(3,i=>box(6+i*36,11,36,56,i===1?lengthPaper:'white',ink,0)+word(24+i*36,51,[2,0,5][i],30)),
   hundredrest:many(2,i=>box(6+i*54,17,51,39,lengthGreen,ink,3)+word(31+i*54,44,100,20)),
   thousand:box(16,14,88,46,lengthGreen,ink,4)+word(60,46,'1000',28),
   interval:line(12,48,108,48)+many(5,i=>line(12+24*i,34,12+24*i,57))+spanMark(36,60,23),
   offset:box(5,36,110,24,'#fff3ce',ink,2)+many(8,i=>line(11+14*i,36,11+14*i,50))+box(39,15,56,19,lengthGreen,ink,1),
   needle:'<path d="M20 62 A45 45 0 0 1 100 62" fill="none" stroke="'+ink+'" stroke-width="4"/>'+line(60,43,82,18,callout,6)+box(56,39,8,8,ink),
   kilo:box(6,9,78,58,'#ebfaf7',sea)+many(10,i=>box(11+14*(i%5),15+25*Math.floor(i/5),12,20,lengthGreen,ink,2))+box(92,40,12,20,lengthPaper,ink,2),
   rectangle:many(8,i=>box(9+25*(i%4),13+25*Math.floor(i/4),25,25,i<4?lengthGreen:lengthPaper,ink,0)),
   align:box(14,12,87,18,lengthGreen,ink,1)+box(14,38,60,26,lengthPaper,ink,1)+endGuide(14,5,71),
   copy:box(8,8,61,14,lengthPaper,ink,1)+box(21,31,92,16,'#e4f6fa',navy,1)+line(35,31,35,47,callout,4)+line(96,31,96,47,callout,4)+box(35,54,77,14,lengthPaper,ink,1),
   centimetre:box(3,34,112,39,'#fff3ce',ink,3)+many(4,i=>line(14+i*30,34,14+i*30,46)+word(14+i*30,68,i,20))+box(14,9,60,19,lengthGreen,ink,1),
   millimetre:box(4,39,110,34,'#fff3ce',ink,1)+many(11,i=>line(9+i*10,39,9+i*10,i%5?52:67))+word(59,27,'1cm',26),
   elapsed:line(6,42,112,42)+line(59,24,59,57)+word(59,20,10,21)+line(17,36,56,36,sea,7)+line(62,36,100,36,callout,7),
   integers:many(2,j=>many(3,i=>box(3+j*58+i*18,24,18,36,mint,ink,0)))+word(30,20,1,20)+word(88,20,1,20),
   reduce:many(6,i=>box(5+i*18,10,18,20,i<4?mint:'white',ink,0))+many(3,i=>box(5+i*36,43,36,23,i<2?mint:'white',ink,0)),
   common:many(2,i=>box(5+i*54,9,54,24,i?'white':mint,ink,0))+many(3,i=>box(5+i*36,42,36,24,i?'white':lemon,ink,0))+many(5,i=>line(23+18*i,5,23+18*i,70,ink,2,'stroke-dasharray="4 4"')),
   order:box(5,9,54,22,mint,ink,0)+box(5,42,81,22,lemon,ink,0)+line(59,5,59,72,callout,3,'stroke-dasharray="4 4"'),
   ribbon:many(5,i=>box(4+i*22,38,22,23,'white',ink,0))+box(48,10,44,24,lemon,ink,1),
   boundary:many(2,j=>many(4,i=>box(4+56*j+13*i,20,13,34,!j||i===0?mint:'white',ink,0)))+line(58,8,58,68,callout,3),
   unbundle:box(4,8,63,22,mint,ink,0)+box(71,8,21,22,lemon,ink,0)+many(4,i=>box(4+i*21,43,21,22,i===3?lemon:mint,ink,0)),
   quotient:many(3,j=>many(2,i=>box(8+51*i,5+23*j,51,20,i?'white':lemon,ink,0))),
   farther:many(5,i=>box(4+i*22,8,22,24,i<1?sun:'white',ink,0)+box(4+i*22,42,22,24,i<3?'#7ed9c5':'white',ink,0)),
   join:many(6,i=>box(5+i*18,40,18,25,i===0?'#7ed9c5':i<3?sun:'white',ink,0))+word(41,29,'＋',28),
   redivide:many(3,i=>box(5+i*36,10,36,22,i?'white':sun,ink,0))+many(6,i=>box(5+i*18,43,18,22,i<2?sun:'white',ink,0)),
   carry:word(59,51,'8＋4',36),
   division:box(2,13,48,50,'#edf8f5',sea)+box(66,13,48,50,'#edf8f5',sea)+pieces(2,13,37,sea)+pieces(2,77,37,sea),
   fraction:many(3,i=>box(5+i*36,11,36,23,i?'white':'#68c9b4',ink,0))+many(6,i=>box(5+i*18,43,18,23,i?'white':sun,ink,0))
  }
  return `<svg viewBox="0 0 118 76" aria-hidden="true">${icons[id]}</svg>`
 }
 function penIcon(op,a,b){
  return word(75,29,a,29)+word(26,59,op,29)+word(b.trim().length===1?84:75,59,b.trim(),29)+line(14,67,105,67)
 }
 function catalogue(old){
  const card=g=>`<a href="#watch/${g.id}">${icon(g.id)}<span>${g.title}<small>${g.sub}</small></span></a>`
  const legacy=old.slice(old.indexOf('<div class="menu">'),old.lastIndexOf('<a href="../">'))
  const resume=old.includes('<section class="resume">')?old.slice(old.indexOf('<section class="resume">'),old.indexOf('<div class="menu">')):''
  const last=byId(positions.last)
  const partial=last&&positions[last.id]&&!positions[last.id].done
  return `<section class="catalogue"><small>個別レッスン β版</small><h1 tabindex="-1">うごきを 見て わかる 算数</h1>
    <p>先生の おはなしを ひとつずつ。<br>いつでも とめて、見なおせるよ。</p>
    ${partial?`<div class="actions"><a href="#watch/${last.id}" class="primary">つづき　${last.title}</a></div>`:''}
    ${resume}
    <h2>かずの はじめ</h2><div class="showgrid">${shows.slice(0,5).map(card).join('')}</div>
    <h2>まとめて かぞえる</h2><div class="showgrid">${shows.slice(5,8).map(card).join('')}</div>
    <h2>けいさんの しくみ</h2><div class="showgrid">${shows.slice(8,11).map(card).join('')}</div>
    <h2>かさと 平均</h2><div class="showgrid">${shows.slice(11,15).map(card).join('')}</div>
    <h2>小数と 分数</h2><div class="showgrid">${shows.slice(15,21).map(card).join('')}</div>
    <h2>分数で はかる・分ける</h2><div class="showgrid">${shows.slice(21,25).map(card).join('')}</div>
    <h2>分数を そろえて くらべる</h2><div class="showgrid">${shows.slice(25,29).map(card).join('')}</div>
    <h2>とけいと 時間</h2><div class="showgrid">${shows.slice(29,33).map(card).join('')}</div>
    <h2>ながさを はかる</h2><div class="showgrid">${shows.slice(33,37).map(card).join('')}</div>
    <h2>こまと ますで はかる</h2><div class="showgrid">${shows.slice(37,41).map(card).join('')}</div>
    <h2>目盛りと 重さ</h2><div class="showgrid">${shows.slice(41,45).map(card).join('')}</div>
    <h2>百と 千の くらい</h2><div class="showgrid">${shows.slice(45,49).map(card).join('')}</div>
    <h2>整数の 性質</h2><div class="showgrid">${shows.slice(49,53).map(card).join('')}</div>
    <h2>九九から 公倍数へ</h2><div class="showgrid">${shows.slice(53,57).map(card).join('')}</div>
    <h2>ひっ算の しくみ</h2><div class="showgrid">${shows.slice(57,61).map(card).join('')}</div>
    <h2>商と あまり</h2><div class="showgrid">${shows.slice(61,65).map(card).join('')}</div>
    <h2>位を つなぐ 筆算</h2><div class="showgrid">${shows.slice(65,69).map(card).join('')}</div>
    <h2>小数と 位</h2><div class="showgrid">${shows.slice(69,73).map(card).join('')}</div>
    <h2>分数を かける・わる</h2><div class="showgrid">${shows.slice(73,77).map(card).join('')}</div>
    <h2>分数を 見くらべる</h2><div class="showgrid">${shows.slice(77,81).map(card).join('')}</div>
    <h2>分数と 整数・小数の 計算</h2><div class="showgrid">${shows.slice(81,85).map(card).join('')}</div>
    <h2>三角形と 角の 大きさ</h2><div class="showgrid">${shows.slice(85,89).map(card).join('')}</div>
    <h2>平行と 四角形・面積と 体積</h2><div class="showgrid">${shows.slice(89,93).map(card).join('')}</div>
    <h2>円と 正多角形・体積の 変わり方</h2><div class="showgrid">${shows.slice(93,97).map(card).join('')}</div>
    <h2>展開図・体積の 単位・円と 三角柱</h2><div class="showgrid">${shows.slice(97,101).map(card).join('')}</div>
    <h2>箱の 辺と 面・角柱と 円柱</h2><div class="showgrid">${shows.slice(101,105).map(card).join('')}</div>
    <h2>1あたり・こみぐあい・速さ</h2><div class="showgrid">${shows.slice(105,109).map(card).join('')}</div>
    <h2>割合と 比</h2><div class="showgrid">${shows.slice(109,117).map(card).join('')}</div>
    <h2>比例と 反比例</h2><div class="showgrid">${shows.slice(117,121).map(card).join('')}</div>
    <h2>データの 見方</h2><div class="showgrid">${shows.slice(121,125).map(card).join('')}</div>
    <h2>目もりと グラフ</h2><div class="showgrid">${shows.slice(125,129).map(card).join('')}</div>
    <h2>絵から 表、グラフへ</h2><div class="showgrid">${shows.slice(129,133).map(card).join('')}</div>
    <h2>かけ算の まとまり</h2><div class="showgrid">${shows.slice(133,137).map(card).join('')}</div>
    <h2>おはなしと 式</h2><div class="showgrid">${shows.slice(137,141).map(card).join('')}</div>
    <h2>たしざんの まとまり</h2><div class="showgrid">${shows.slice(141,145).map(card).join('')}</div>
    <h2>ひく・もどる・のこる</h2><div class="showgrid">${shows.slice(145,149).map(card).join('')}</div>
    <h2>はし・くらい・ちがい</h2><div class="showgrid">${shows.slice(149,153).map(card).join('')}</div>
    <h2>ひと組と ぜんぶ</h2><div class="showgrid">${shows.slice(153,157).map(card).join('')}</div>
    <h2>くみの 数と 倍</h2><div class="showgrid">${shows.slice(157,161).map(card).join('')}</div>
    <h2>長さと かさの 単位</h2><div class="showgrid">${shows.slice(161,165).map(card).join('')}</div>
    <h2>単位と 広さ・容積</h2><div class="showgrid">${shows.slice(165,169).map(card).join('')}</div>
    <h2>図形の かどと 辺</h2><div class="showgrid">${shows.slice(169,173).map(card).join('')}</div>
    <h2>がい数と 見積もり</h2><div class="showgrid">${shows.slice(173,177).map(card).join('')}</div>
 <h2>0.1を 集める・分ける</h2><div class="showgrid">${shows.slice(177,181).map(card).join('')}</div>
 <h2>小数の 倍・かけ算と わり算</h2><div class="showgrid">${shows.slice(181,186).map(card).join('')}</div>
 <h2>かたちを つくる・しらべる</h2><div class="showgrid">${shows.slice(186,190).map(card).join('')}</div>
 <h2>万・億・兆と そろばん</h2><div class="showgrid">${shows.slice(190,195).map(card).join('')}</div>
 <h2>折れ線の 点と 目もり</h2><div class="showgrid">${shows.slice(195,199).map(card).join('')}</div>
 <h2>形と 数の 変わり方</h2><div class="showgrid">${shows.slice(199,204).map(card).join('')}</div>
 <h2>拡大図と 縮図</h2><div class="showgrid">${shows.slice(204,208).map(card).join('')}</div>
 <h2>文字と 式・組み合わせ</h2><div class="showgrid">${shows.slice(208,212).map(card).join('')}</div>
 <h2>ぼうグラフと 帯グラフ</h2><div class="showgrid">${shows.slice(212,216).map(card).join('')}</div>
 <h2>表と 記録の 見方</h2><div class="showgrid">${shows.slice(216,221).map(card).join('')}</div>
 <h2>式の 中の まとまり</h2><div class="showgrid">${shows.slice(221,226).map(card).join('')}</div>
 <h2>くらべる・もどす</h2><div class="showgrid">${shows.slice(226,230).map(card).join('')}</div>
 <h2>調べ方と 記録の 見方</h2><div class="showgrid">${shows.slice(230,234).map(card).join('')}</div>
 <h2>はしと ふちを 見る</h2><div class="showgrid">${shows.slice(234,236).map(card).join('')}</div>
 <h2>わける・まとめる</h2><div class="showgrid">${shows.slice(236,239).map(card).join('')}</div>
 <h2>見当と 数の うごき</h2><div class="showgrid">${shows.slice(239,242).map(card).join('')}</div>
 <h2>点の 位置と 対称</h2><div class="showgrid">${shows.slice(242,245).map(card).join('')}</div>
 <h2>十の まとまりと 計算</h2><div class="showgrid">${shows.slice(245,248).map(card).join('')}</div>
 <h2>たす・ひく おはなし</h2><div class="showgrid">${shows.slice(248,252).map(card).join('')}</div>
 <h2>図と 式を つなぐ</h2><div class="showgrid">${shows.slice(252,255).map(card).join('')}</div>
 <h2>もとを 決めて くらべる</h2><div class="showgrid">${shows.slice(255,258).map(card).join('')}</div>
 <h2>図を 使って たしかめる</h2><div class="showgrid">${shows.slice(258,261).map(card).join('')}</div>
 <h2>形や 数を 分ける</h2><div class="showgrid">${shows.slice(261,264).map(card).join('')}</div>
 <h2>式が 使える とき</h2><div class="showgrid">${shows.slice(264).map(card).join('')}</div>
    <details class="former"><summary>手を うごかす 練習から はじめる</summary>${legacy}</details>
    <a href="../">算数ステップに もどる</a></section>`
 }
 let show,index=0,part=0,other=false,frames=[],timer=0,playing=false,voice=true,generation=0,saying=false
 let animations=[],returnLesson
 let dialogue=false,pausedLine=false,rest=null
 const canTalk=()=>show?.id==='division'
 function pauseTalk(){
  if(!dialogue||saying||(!rest&&(audio.paused||!audio.onended)))return false
  if(rest)rest.remaining=Math.max(0,rest.until-performance.now())
  audio.pause()
  clearTimeout(timer)
  animations.forEach(a=>{if(a.playState==='running')a.pause()})
  pausedLine=true;playing=false;controls()
  return true
 }
 const node=id=>document.getElementById(id)
 const data=(action,title)=>`<button type="button" data-movie="${action}">${title}</button>`
 // The two bundle stories use the same recorded phrases until the final
 // number. Keep the visual cue on the media clock, including buffering.
 let bundleTick=0
 function stopBundleClock(){
  cancelAnimationFrame(bundleTick)
  bundleTick=0
 }
 function followBundle(stamp){
  if(show.id!=='bundle'||!animations.length)return
  const group=animations.slice()
  for(const a of group){a.pause();a.currentTime=0}
  const tick=()=>{
   if(stamp!==generation)return
   const time=audio.currentTime*1000
   for(const a of group)a.currentTime=Math.min(time,a.effect.getComputedTiming().endTime)
   bundleTick=requestAnimationFrame(tick)
  }
  bundleTick=requestAnimationFrame(tick)
 }
 function bundleCues(){
  const el=key=>node('filmBoard').querySelector('[data-ten="'+key+'"]')
  const cue=(key,frames,delay,duration)=>animations.push(el(key).animate(frames,{delay,duration,fill:'both',easing:'ease-in-out'}))
  const reveal=(key,delay,duration)=>cue(key,[{opacity:0},{opacity:1}],delay,duration)
  if(part===1)reveal('ten',80,520)
  if(part===2){
   cue('tie',[{transform:'scaleX(0)'},{transform:'scaleX(1)'}],1080,720)
   reveal('one',2130,240)
  }
  if(part===3){
   // “十のくらいの1” then trace from that 1 to the ten tied sticks.
   reveal('column',80,520)
   cue('one',[{opacity:.28},{opacity:1}],700,340)
   cue('link',[{strokeDasharray:'86',strokeDashoffset:'86'},{strokeDasharray:'86',strokeDashoffset:'0'}],1120,640)
   reveal('tag',1760,200)
  }
  if(part===4){
   reveal('ten',380,450)
   reveal('loose',1570,350)
   reveal('total',2590,330)
  }
 }
 function halt(){
  stopBundleClock()
  pausedLine=false;rest=null
  generation++
  clearTimeout(timer)
  audio.onended=audio.onerror=null
  audio.pause()
  if(saying)try{speechSynthesis.cancel()}catch{}
  saying=false
  playing=false
  animations.forEach(a=>a.cancel());animations=[]
 }
 function saveFrame(){
  if(reviewPreview)return;
  positions[show.id]={index,part,other,done:part===frames.length-1,...(dialogue?{dialogue:1,voice}:{})}
  positions.last=show.id
  try{localStorage.setItem(key,JSON.stringify(positions))}catch{}
 }
 const last=()=>part===frames.length-1
 function readVoice(){
  const control=film.querySelector('[data-movie=voice]')
  if(!control)return
  control.textContent=voice?'声 あり':'声 なし'
  control.setAttribute('aria-pressed',String(voice))
 }
 function controls(){
  node('filmPlay').textContent=playing?'とめる':pausedLine?'▶ つづき':last()?'はじめから':'▶ さいせい'
  node('filmPlay').setAttribute('aria-pressed',String(playing))
  node('filmNext').disabled=last()
  node('filmNext').textContent=last()?'おわり':'つぎへ'
  node('filmPrev').disabled=!part
  node('filmProgress').textContent=(part+1)+' / '+frames.length
  node('filmSteps').innerHTML=many(frames.length,i=>'<i class="'+(i<=part?'seen':'')+'"></i>')
  node('follow').hidden=!last()
  const compare=node('studyCompare')
  if(compare){
   compare.hidden=part<2||last()
   compare.querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
  }
  readVoice()
 }
 function coords(){
  return new Map([...film.querySelectorAll('[data-piece]')].map(el=>{
   const tr=el.transform.baseVal.getItem(0).matrix
   return [el.dataset.piece,el.hasAttribute('data-turn')?[tr.e,tr.f,+el.dataset.turn]:[tr.e,tr.f]]
  }))
 }
 function draw(from,forward=false){
  const f=frames[part]
  const prior28=show.id==='warimark'||show.id==='goalpct'?film.querySelectorAll('[data-cell="1"]').length:null
  const previousTraces=new Set([...film.querySelectorAll('[data-trace]')].map(el=>el.dataset.trace))
  node('filmBoard').innerHTML=f.art
  node('filmBoard').setAttribute('aria-label',f.caption)
  const caption=node('filmCaption')
  caption.textContent=f.caption
  if(dialogue){
   const child=f.speaker==='ami'
   const speaker=node('speaker')
   speaker.innerHTML=(child?amiFace:guideFace)+'<span>'+(child?'あみ':'先生')+'</span>'
   speaker.dataset.role=f.speaker
   caption.setAttribute('aria-label',(child?'あみ。':'先生。')+f.caption)
   caption.setAttribute('aria-live',voice?'off':'polite')
  }
  // Keep spoken fraction names together on a narrow display.
  caption.style.wordBreak=['bundle','farther','join','redivide','ribbon','boundary','unbundle','quotient','integers','reduce','common','order','faircut','halfmark','decimalmark','threeways','repeatfrac','sharefrac','blendfrac','splitprod','sidestick','fanopen','zeroray','straightcorners','slideguide','sidepairs','tilehalf','buildbox','needleturn','equalturn','rollrim','morelayers','foldpair','cubicstep','fanstrip','tripile','strawbox','edgegap','twocaps','wrapwalls','perbox','yardrate','pacecar','triptime','switchref','goalpct','warimark','findbase','endmark','frontback','samepack','splitpool','tblgrow','startgift','waterline','fixedshare','classmark','midpair','tallest','pollpair','tickgap','barcap','dotstack','dotspan','fruitrow','namegrid','bargap','dayrise','readtray','turntray','cuttray','tenpacks','storysign','storyop','backpart','boxstory','tilepair','twoarrivals','swapadd','pairfirst','takeout','stepmark','takepacks','clothpart','endrank','twoplaces','crosshundred','lengthgap','roweq','addrow','emptyplate','lastbox','retie','stride','fitband','gaprate','metreeye','sameedge','roadkm','watertrade','prefix','landunit','innerbox','roughgrid','crossmid','wholeturn','walkrim','pairedoff','nearstep','roundspan','enoughyen','nearprod','pourleft','tenthex','stacktenth','sharetenth','baseband','piecesize','tinysquare','bothmove','bothparts','patchwork','loopside','papercorner','turnbox','manroom','okutrade','chopack','beamfive','beamdecimal','plotday','tickread','twinlines','startstep','rectpair','sidemove','outerjoin','stairgain','striprule','gridzoom','edgezoom','mapwalk','mapback','boxletter','insertcard','pairflags','listcheck','bartop','bandall','bandjoin','bandpart','sortmarks','meetcell','levelmean','whichstat','onlyseen','firstgroup','cutcolumns','signbags','unitbag','allrows','stonepath','whattool','innercard','restorecheck','votesteps','canask','fairtime','chooseview','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(show.id)?'keep-all':''
  node('voiceStatus').textContent=''
  if(from&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   if(forward&&show.id==='bundle')bundleCues()
   if(forward&&show.id==='tensrow'&&part===3){
    const zero=film.querySelector('[data-piece="unitZero"]')
    if(zero)animations.push(zero.animate([{opacity:0},{opacity:0,offset:.75},{opacity:1}],{duration:810}))
   }
   if(forward&&prior28!==null)reveal28(node('filmBoard'),prior28,animations)
   if(forward&&(f.end43||f.turn43||f.rim43!==undefined))animateShapes43(film,animations,f)
   if(forward&&f.unitReveal)animateUnit42(film,animations,show.id,part,other)
   if(forward&&f.exchange)animateExchange(film,animations,f.exchange)
   if(forward&&f.tool)animateQuotientTool(film,animations,f.tool)
   if(show.id==='flipunit')resize19(node('filmBoard'),from,animations)
   if(forward&&f.transfer)animateTransfer(film,animations)
   // Trace only newly added spaces. In particular, never animate the needle
   // through a reading that is different from the one being explained.
   if(forward)for(const path of film.querySelectorAll('[data-trace]')){
    if(!previousTraces.has(path.dataset.trace))animations.push(path.animate(
     [{strokeDasharray:'1 1',strokeDashoffset:1},{strokeDasharray:'1 1',strokeDashoffset:0}],{duration:660}))
   }
   if(forward&&(show.id==='foldspin'||show.id==='axisgap'))transform61(film,animations)
   if(forward&&f.reveal48)reveal48(film,animations)
   if(forward&&show.id==='turnbox'&&!other)rollBox47(film,animations,show.examples[index],part)
   if(show.id==='sphereview'&&!other)turn58(film,animations,show.examples[index],part,forward)
   if(forward&&show.id==='cubicstep')grow25(film,animations)
   if(forward&&f.openBand&&from.has('bandStart'))openBand26(film,animations,f.openBand)
   if(f.fold25)animateFold25(film,animations,f.fold25,from)
   if(forward&&f.sweep)animateSweep24(film,animations,f.sweep)
   if(forward&&f.clock)animateClock(film,animations)
   const rollUp=forward&&show.id==='growten'&&part===3&&from.has('yenRow0_9')
   if(rollUp)convergeYen(node('filmBoard'),from,animations)
   // The previous height differs by one person, never by the whole bar.
   if(show.id==='classmark'&&other&&(forward?part===2:part===1)){
    const bar=node('filmBoard').querySelectorAll('[data-bar]')[index]
    const h=+bar.getAttribute('height'),ratio=(h+(forward?-34:34))/h
    bar.style.transformOrigin='0px 151px'
    animations.push(bar.animate([{transform:'scaleY('+ratio+')'},{transform:'scaleY(1)'}],{duration:770,easing:'ease-in-out'}))
   }
   if(show.id==='namegrid'&&forward&&!other&&(part===1||part===2)){
    const marks=film.querySelectorAll('[data-piece^="token'+(part-1)+'"]')
    marks.forEach((mark,i)=>animations.push(mark.animate([{opacity:0},{opacity:1}],
     {duration:220,delay:270*i,fill:'backwards'})))
   }
   if(show.id==='barcap'&&forward&&part===3){
    const bar=film.querySelector('[data-rise]')
    if(bar){
     bar.style.transformOrigin='0px 161px'
     animations.push(bar.animate([{transform:'scaleY(0)'},{transform:'scaleY(1)'}],{duration:850,easing:'ease-in-out'}))
    }
   }
   if(forward&&show.id==='roweq'&&part===2){
    film.querySelectorAll('[data-piece^="rank39-"]').forEach((el,i)=>{
     animations.push(el.animate([{opacity:0},{opacity:1}],{duration:150,delay:i*180,fill:'backwards'}))
    })
   }
   if(forward&&part===2&&(show.id==='addrow'||show.id==='emptyplate')){
    const mark=film.querySelector('[data-after-slide]')
    if(mark)animations.push(mark.animate([{opacity:0},{opacity:1}],{delay:770,duration:130,fill:'backwards'}))
   }
   if(forward&&show.id==='readtray'){
    const items=film.querySelectorAll('[data-piece^="tray"],[data-piece^="term"]')
    items.forEach((el,i)=>{
     if(!from.has(el.dataset.piece))animations.push(el.animate([{opacity:0},{opacity:1}],{duration:260,delay:i*240,fill:'backwards'}))
    })
   }
   if(forward&&show.id==='tenpacks'&&part===1){
    for(const el of film.querySelectorAll('[data-piece]')){
     if(!from.has(el.dataset.piece))animations.push(el.animate([{opacity:0},{opacity:1}],{delay:640,duration:300,fill:'backwards'}))
    }
   }
   // Keep returning cards and bands clear of the lower labels, in either direction.
   if(show.id==='boxstory'){
    const labels=film.querySelector('[data-after-join]')
    if(labels&&[...from.values()].some(([,y])=>y>=147))animations.push(labels.animate([{opacity:0},{opacity:1}],{delay:770,duration:130,fill:'backwards'}))
   }
   if(show.id==='gaprate'&&!other&&((forward&&part===1)||(!forward&&part===0))){
    const shape=film.querySelector('[data-stretch40]')
    const [a,n]=show.examples[index]
    shape.style.transformOrigin='43px 111px'
    animations.push(shape.animate([{transform:'scaleX('+(forward?a/n:n/a)+')'},{transform:'scaleX(1)'}],{duration:770,easing:'ease-in-out'}))
   }
   if(show.id==='gaprate'&&other&&forward&&part===1){
    film.querySelectorAll('[data-piece^="dot40-"]').forEach((el,i)=>{
     const j=i-show.examples[index][0]
     if(j>=0)animations.push(el.animate([{opacity:0},{opacity:1}],{duration:170,delay:90*j,fill:'backwards'}))
    })
   }
   if(forward&&show.id==='tinysquare'&&!other&&part===2){
    film.querySelectorAll('rect[fill="#b2eee3"]').forEach((el,i)=>{
     if(i)animations.push(el.animate([{fill:'white'},{fill:'#b2eee3'}],{duration:180,delay:180*Math.floor(i/show.examples[index][0]),fill:'backwards'}))
    })
   }
   const next=coords()
   for(const g of film.querySelectorAll('[data-piece]')){
    if(rollUp)continue
    const end=next.get(g.dataset.piece)
    let start=from.get(g.dataset.piece)
    if(forward&&!start&&show.id==='stacktenth'){
     if(g.dataset.piece.startsWith('strip45-'))start=[end[0],62]
     if(g.dataset.piece.startsWith('tile45-'))start=[end[0]+76,end[1]]
    }
    if(forward&&!start&&show.id==='fitband'&&g.dataset.piece.startsWith('copy40-'))start=[end[0],112]
    if(forward&&!start&&show.id==='stride'&&g.dataset.piece.startsWith('rod40-'))start=[end[0],75]
    if(forward&&!start&&show.id==='pollpair'&&g.dataset.piece.startsWith('copy'))start=from.get('vote0-'+g.dataset.piece.slice(4))
    if(forward&&!start&&show.id==='tblgrow'&&/^bag[12]$/.test(g.dataset.piece))start=from.get('bag0')
    if(forward&&!start&&show.id==='waterline'&&g.dataset.piece==='cursor')start=[192,174]
    if(forward&&!start&&show.id==='buildbox'&&g.dataset.piece.startsWith('cube')){
     const row=other?part>=3:part===2
     start=part===1&&!other?[end[0]+24,end[1]+10.8]:row?[end[0]+18,end[1]-14.4]:[end[0],end[1]-16]
    }
    if(forward&&!start&&show.id==='rectangle'&&g.dataset.piece.startsWith('square')){
     // Slide a whole row (or column) into the next empty strip.
     start=other?[end[0]+44,end[1]]:[end[0],end[1]+40]
    }
    if(forward&&!start&&show.id==='growten'&&part===1&&g.dataset.piece.startsWith('cut'))start=[end[0],44]
    if(forward&&!start&&part===1&&g.dataset.piece.startsWith('yenRow'))start=from.get(g.dataset.piece.split('_')[0]+'_0')
    if(forward&&show.id==='findbase'&&g.dataset.piece.startsWith('copy28'))start=from.get('quarter')
    if(forward&&!start&&show.id==='bothmove'&&g.dataset.piece.startsWith('num'))start=[end[0],161]
    if(forward&&!start&&/^(rope46|glass46|part46|price46)-/.test(g.dataset.piece)){
     const j=Number(g.dataset.piece.split('-').pop())
     const wait=show.id==='baseband'?75:210
     animations.push(g.animate([{opacity:0},{opacity:1}],{duration:200,delay:Math.max(0,j-1)*wait,fill:'backwards'}))
     continue
    }
    if(forward&&show.id==='baseband'&&part===2&&g.dataset.piece===(other?'tape46':'part46')){
     g.querySelectorAll('rect').forEach((el,i)=>{
      if(i)animations.push(el.animate([{opacity:0},{opacity:1}],{duration:170,delay:75*(i-1),fill:'backwards'}))
     })
    }
    if(!start||start.every((v,i)=>v===end[i]))continue
    if(dialogue){
     if(forward&&f.deal&&g.dataset.piece.startsWith('seed'))
      dealTalk(g,start,end,show.examples[index][0],animations)
     continue
    }
    if(forward&&show.id==='goalpct'&&g.dataset.piece==='runner'){run28(g,start,end,animations);continue}
    if((show.id==='pacecar'||show.id==='triptime')&&g.dataset.piece.startsWith('car')){drive27(g,start,end,animations);continue}
    if(show.id==='pairfirst'&&other&&g.dataset.piece==='window36'){
     const rect=g.querySelector('rect')
     const ratio=Number(rect.dataset.before)/rect.width.baseVal.value
     rect.style.transformOrigin='-6px 0px'
     animations.push(rect.animate([{transform:'scaleX('+ratio+')'},{transform:'scaleX(1)'}],{duration:770,easing:'ease-in-out'}))
    }
    if(g.hasAttribute('data-turn')){animateGeometry22(g,start,end,animations);continue}
    const translate=([x,y])=>'translate('+x+'px,'+y+'px)'
    if(show.id==='bundle'){
     if(forward&&part===2)animations.push(g.animate([start,end].map(p=>({transform:translate(p)})),
      {delay:170,duration:920,fill:'both',easing:'ease-in-out'}))
     continue
    }
    if(show.id==='dishturn'&&g.dataset.piece.startsWith('apple59-')){
     moveApple59(g,start,end,forward,other,part,show.examples[index][1],animations)
     continue
    }
    // Each transferred counter passes above the middle pile, never through it.
    if(show.id==='levelmean'&&g.dataset.piece.startsWith('unit54-')){
     if((forward&&part===4)||(!forward&&part===3)){
      animations.push(g.animate([{opacity:0},{opacity:1}],{duration:330}))
     }else{
      animations.push(g.animate([start,[start[0],50],[end[0],50],end].map(p=>({transform:translate(p)})),
       {duration:1100,easing:'ease-in-out'}))
     }
     continue
    }
    if(forward&&show.id==='sortmarks'&&!other&&part===3&&g.dataset.piece.startsWith('card54-')){
     const delay=Math.max(0,Number(g.dataset.piece.split('-')[1])-2)*370
     animations.push(g.animate([start,end].map(p=>({transform:translate(p)})),{delay,duration:460,fill:'backwards',easing:'ease-in-out'}))
     continue
    }
    if(show.id==='sharetenth'&&g.dataset.piece.startsWith('bean45-')){
     if(forward){
      const order=Math.floor(Number(g.dataset.piece.slice(7))/show.examples[index][1])
      animations.push(g.animate([start,[start[0],74],[end[0],74],end].map(p=>({transform:translate(p)})),
       {duration:610,delay:Math.max(0,order-1)*620,fill:'backwards',easing:'ease-in-out'}))
     }
     continue
    }
    if(show.id==='votesteps'&&!other&&g.dataset.piece.startsWith('vote57-')){
     if(forward&&part===3||!forward&&part===2){
      const path=ballotMove57(show.examples[index],Number(g.dataset.piece.slice(7)),start,end)
      animations.push(g.animate(path.map(p=>({transform:translate(p)})),{duration:1860,easing:'ease-in-out'}))
     }
     continue
    }
    const path=[start,end]
    // Spread rows vertically before closing the horizontal gaps.
    if(show.id==='retie'&&other&&g.dataset.piece.startsWith('keep40-')){
     path.splice(1,0,forward?[start[0],end[1]]:[end[0],start[1]])
    }
    if(show.id==='pollpair'&&g.dataset.piece.startsWith('copy'))path.splice(1,0,[start[0],47],[end[0],47])
    if(show.id==='pollpair'&&!other&&g.dataset.piece.startsWith('vote0-')){
     const rect=g.querySelector('rect')
     if(rect)animations.push(rect.animate([{transform:'scaleX(.5)'},{transform:'scaleX(1)'}],{duration:770,easing:'ease-in-out'}))
    }
    if(show.id==='fruitrow'&&g.dataset.piece.startsWith('item')){
     const up=forward?end:start
     const offset=Number(g.dataset.piece.slice(4))
     const via=up[1]>140?[[358,63],[358,up[1]]]:[[up[0],60]]
     const path33=[...Array(offset*2+1).fill(forward?start:end),...via,...Array(10-offset*2).fill(up)]
     path.splice(0,2,...(forward?path33:path33.reverse()))
    }
    // One record at a time. Put the lower cards down first.
    if((show.id==='tallest'||show.id==='classmark')&&g.dataset.piece.startsWith('record')){
     const index=Number(g.dataset.piece.slice(6)),n=show.id==='classmark'?(index===4?1:4):7
     const order=n===1?0:index
     const seq=[...Array(order+1).fill(forward?start:end),...Array(n-order).fill(forward?end:start)]
     path.splice(0,2,...(forward?seq:seq.reverse()))
    }
    if(show.id==='midpair'&&g.dataset.piece.startsWith('rank')){
     // Move from the original row to a separate sorted row in rank order.
     const [a,b]=forward?[start,end]:[end,start],v=show.examples[index]
     const rank=[...v].sort((l,r)=>l-r).indexOf(v[+g.dataset.piece.slice(4)])
     const lane=other?83:100
     const steps=[...Array(rank*3+1).fill(a),[a[0],lane],[b[0],lane],...Array((v.length-rank-1)*3+1).fill(b)]
     path.splice(0,2,...(forward?steps:steps.reverse()))
    }
    // Separate the groups vertically before sliding them to the shared
    // origin. Rewind along exactly the reverse path.
    if(show.id==='fixedshare'&&g.dataset.piece.startsWith('unit')){
     path.splice(1,0,part===2?[start[0],end[1]]:[end[0],start[1]])
    }
    if(show.id==='waterline'&&g.dataset.piece==='surface'){
     const water=film.querySelector('[data-litres]')
     if(water){
      water.style.transformOrigin='0px 174px'
      animations.push(water.animate([{transform:'scaleY('+((174-start[1])/(174-end[1]))+')'},{transform:'scaleY(1)'}],{duration:770,easing:'ease-in-out'}))
     }
    }
    // Each step is one quadratic hop. Rewind follows the same arc.
    if(g.dataset.piece==='redPoint')path.splice(1,0,[(start[0]+end[0])/2,144])
    if((show.id==='stepmark'&&g.dataset.piece==='foot37')||g.dataset.piece==='moving38'||['hop39','hop40'].includes(g.dataset.piece)){
     const lift=['hop39','hop40'].includes(g.dataset.piece)?180:show.id==='stepmark'?114:84
     for(let j=1;j<16;j++){
      const t=j/16
      path.splice(j,0,[start[0]+(end[0]-start[0])*t,start[1]-lift*t*(1-t)])
     }
    }
    // Move the known centimetre cells one by one while keeping each in its column.
    if(show.id==='clothpart'&&other&&g.dataset.piece.startsWith('segment37-')){
     const [total,known,leftBlank]=show.examples[index]
     const slot=Number(g.dataset.piece.slice(10))-(leftBlank?total-known:0)
     const delay=start[1]===99?slot:known-1-slot
     path.splice(0,2,...Array(delay+1).fill(start),...Array(known-delay).fill(end))
    }
    if(g.dataset.piece==='integerHop'){
     for(let j=1;j<16;j++){
      const t=j/16
      path.splice(j,0,[start[0]+t*(end[0]-start[0]),112-176*t*(1-t)])
     }
    }
    // Keep each row intact. First separate vertically, then line up the
    // tenths. When joining, slide horizontally before lifting the row.
    if(show.id==='blendfrac'&&/^unit[0-9]+$/.test(g.dataset.piece)){
     path.splice(1,0,[start[1]<end[1]?start[0]:end[0],Math.max(start[1],end[1])])
    }
    // Move through the gaps beside the glasses. Ribbon pieces leave
    // bottom first so one never covers the next. Follow the same path back.
    if(show.id==='threeways'&&/^share[0-9]+-0$/.test(g.dataset.piece)&&
       (start[1]===184||end[1]===184)&&Math.min(start[1],end[1])!==54){
     const [src,dst]=end[1]===184?[start,end]:[end,start]
     const bends=other?[[src[0]-51,src[1]],[src[0]-51,184]]:[]
     if(!other){
      const n=show.examples[index][0],row=(src[1]-43)/38
      for(let i=n-1;i>=0;i--)bends.push(...(i===row?[[src[0],184],dst]:i>row?[src,src]:[dst,dst]))
     }
     path.splice(1,0,...(end[1]===184?bends:bends.reverse()))
    }
    // Spread the pieces into distinct columns before gathering them.
    if(show.id==='quotient'&&g.dataset.piece.startsWith('shareCut'))path.splice(1,0,[end[0],start[1]])
    // Spread the tiles along their destination axis before bringing
    // them together. Reverse the order on rewind so no two stack.
    if(show.id==='patch'&&!other&&g.dataset.piece.startsWith('patch')){
     path.splice(1,0,[153,217].includes(end[0])?[start[0],end[1]]:[end[0],start[1]])
    }
    if(show.id==='squareunit'&&other&&g.dataset.piece.startsWith('unit')&&
       (start[1]===150||end[1]===150)){
     path.splice(1,0,end[1]===150?[end[0],start[1]]:[start[0],end[1]])
    }
    // Slide along the lower row before lifting. A diagonal would briefly
    // cover a piece that is already counted in the first addend.
    if(show.id==='join'&&g.dataset.piece.startsWith('slice')){
     path.splice(1,0,[end[0],start[1]])
    }
    // Keep the page strips clear of the missing record between Mon and Wed.
    if(g.dataset.piece.startsWith('page')&&Math.abs(end[0]-start[0])>200){
     const y=Math.min(start[1],end[1])-21
     path.splice(1,0,[start[0]+57,y],[end[0]-57,y])
    }
    if(forward&&['growten','splitten'].includes(show.id)&&g.dataset.piece==='slide1')path.unshift(start)
    animations.push(g.animate(path.map(p=>({transform:translate(p)})),{duration:show.id==='clothpart'&&other?1550:show.id==='fruitrow'||show.id==='midpair'||show.id==='tallest'?1850:show.id==='classmark'&&path.length>2?1250:770,easing:'ease-in-out'}))
   }
  }
  controls()
  saveFrame()
 }
 function speak(auto){
  const stamp=generation
  const current=frames[part]
  const dwell=Math.max(2350,current.spoken.length*170)
  let finished=false
  function after(delay){
   if(finished||stamp!==generation)return
   finished=true;clearTimeout(timer)
   if(bundleTick){
    stopBundleClock()
    animations.forEach(a=>a.cancel())
   }
   const advance=()=>{
    if(stamp!==generation)return
    if(auto&&!last())jump(part+1,true)
    else{playing=false;controls()}
   }
   if(dialogue)rest={advance,until:performance.now()+delay}
   timer=setTimeout(advance,delay)
  }
  if(!voice){after(dwell);return}
  function fallback(){
   if(stamp!==generation||finished)return
   audio.onended=audio.onerror=null
   audio.pause()
   if(bundleTick){
    stopBundleClock()
    animations.forEach(a=>a.cancel())
   }
   const v=localVoice()
   if(v){
   try{
    const u=new SpeechSynthesisUtterance(current.spoken)
    u.lang='ja-JP';u.voice=v;u.rate=.88
    if(dialogue&&current.speaker==='ami'){u.pitch=1.2;u.rate=.96}
    u.onend=()=>{if(stamp===generation){saying=false;after(1150)}}
    u.onerror=()=>after(dwell)
    timer=setTimeout(()=>after(0),Math.max(11000,dwell*2))
    saying=true;speechSynthesis.speak(u);return
   }catch{}
  }
   node('voiceStatus').textContent='声を 再生できないので、文字で すすむよ。'
   after(dwell)
  }
  let failed=false
  const fail=()=>{if(!failed){failed=true;fallback()}}
  audio.src='./voice/'+clips[current.spoken]+'.mp3'
  followBundle(stamp)
  audio.onended=()=>after(dialogue?(current.hold?1500:current.speaker==='ami'?380:710):875)
  audio.onerror=fail
  timer=setTimeout(fail,16000)
  audio.play().catch(fail)
 }
 function jump(n,auto,replay=false){
  halt()
  if(replay&&n>0)node('filmBoard').innerHTML=frames[n-1].art
  const from=coords()
  const forward=replay||n>part
  part=n;playing=auto
  draw(from,forward);speak(auto)
 }
 function tapeReturn(){
  const src=new URLSearchParams(location.search)
  if(src.get('from')!=='endmark'||!(show.id==='endmark'||returnLesson?.id==='endmark'))return ''
  const url=new URL('/sansu-hitotsuzutsu/#percentage-ratio/2',location.href)
  if(/^percentage-ratio\/2~[1-9]\d*$/.test(src.get('run')))url.searchParams.set('run',src.get('run'))
  if(['tb-m-reference-unit','tb-r5-percent-expression'].includes(src.get('topic')))url.searchParams.set('topic',src.get('topic'))
  if(['checkup','map'].includes(src.get('via')))url.searchParams.set('via',src.get('via'))
  if(src.get('lecture')==='endmark')url.searchParams.set('lecture','endmark')
  return url.href
 }
 function setup(){
  const options57=studyCompare57[show.id]||compare58[show.id]||compare59[show.id]||compare60[show.id]||compare61[show.id]||compare62[show.id]||compare63[show.id]||compare64[show.id]||compare65[show.id]||compare66[show.id]||compare67[show.id]||compare68[show.id]
  const backToTape=tapeReturn()
  back.textContent=backToTape?'練習に もどる':'もくじ'
  back.onclick=backToTape?()=>{halt();location.assign(backToTape)}:leave
  halt()
  film.classList.toggle('talking',dialogue)
  frames=dialogue?divisionTalk(show.examples[index]):sequence(show,index,other)
  if(!Number.isInteger(part)||part<0||part>=frames.length)part=0
  const variant=variants[show.id]
  const tenfold=['growten','splitten'].includes(show.id)
  const prior=byId(variant?.base)
  const bridge=returnLesson
    ?`<a href="#watch/${returnLesson.id}/resume">${returnLesson.title}に もどる</a>`
    :prior&&prior!==show?`<a href="#watch/${prior.id}/for-${show.id}">「${prior.title}」から みる</a>`:''
  const transition=index<3&&['halfmark','decimalmark','blendfrac'].includes(show.id)
    ?data('bridgeExample',show.id==='halfmark'?'両方が 半分を こえたら':show.id==='blendfrac'?'帯分数の ときも みる':'1を こえる ときも みる'):''
  const linked=new URLSearchParams(location.search).get('from')==='checkup'
  const view=other?'other':'main'
  const taking=show.id==='tenthex'&&show.examples[index][1]<0
  const practiceTopic=taking?'s3-dec-sub':show.topic
  const cutYen=show.id==='enoughyen'&&other
  const practiceContext=(linked?'&amp;from=checkup':'')+'&amp;view='+view
  // These broad DB pools ask about estimation or cross-sections, not the skill just demonstrated.
  const solo=show.id==='twobounds'?'rounding/16':show.id==='sphereview'?'circle/9':null
  const independent=solo?`/sansu-hitotsuzutsu/?lecture=${show.id}&amp;topic=${show.topic}${practiceContext}#${solo}`:`../?topic=${practiceTopic}`
  const practice=backToTape?data('backTape','練習の つづきへ'):Object.hasOwn(itineraries,show.id)
    ?data('practice','手を うごかす 練習')
    :`<a href="/sansu-hitotsuzutsu/?lecture=${show.id}${['pollpair','tickgap','barcap','dotstack','dotspan','fruitrow','namegrid','bargap','dayrise','readtray','turntray','cuttray','tenpacks','storysign','storyop','backpart','boxstory','tilepair','twoarrivals','swapadd','pairfirst','takeout','stepmark','takepacks','clothpart','endrank','twoplaces','crosshundred','lengthgap','roweq','addrow','emptyplate','lastbox','retie','stride','fitband','gaprate','metreeye','sameedge','roadkm','watertrade','prefix','landunit','innerbox','roughgrid','crossmid','wholeturn','walkrim','pairedoff','nearstep','roundspan','enoughyen','nearprod','pourleft','tenthex','stacktenth','sharetenth','baseband','piecesize','tinysquare','bothmove','bothparts','patchwork','loopside','papercorner','turnbox','manroom','okutrade','chopack','beamfive','beamdecimal','plotday','tickread','twinlines','startstep','rectpair','sidemove','outerjoin','stairgain','striprule','gridzoom','edgezoom','mapwalk','mapback','boxletter','insertcard','pairflags','listcheck','bartop','bandall','bandjoin','bandpart','sortmarks','meetcell','levelmean','whichstat','onlyseen','firstgroup','cutcolumns','signbags','unitbag','allrows','stonepath','whattool','innercard','restorecheck','votesteps','canask','fairtime','chooseview','twobounds','sphereview','inout','dishturn','fullset','nearsum','readmove','rewindtwo','floorpin','axisgap','foldspin','tenshift','betweenprod','unitquot','reachsix','picksum','whichleft','blanktime','beadformula','rimback','predictpath','namebase','countunits','bluepart','fairtray','provearea','matchscale','faceprint','edgewalk','twoends','everybox','pricecard'].includes(show.id)?'&amp;topic='+practiceTopic:''}${practiceContext}#${taking?'decimal-add-sub/4':cutYen?'rounding/2':show.route}">${taking?'1を くずして ひく':cutYen?'切りすてを 使う':({inout:"せんで かこむ",dishturn:"おさらに おく",fullset:"くみを 作る",nearsum:"近い 十を えらぶ",readmove:"矢印を 式に する",rewindtwo:"さいごから もどす",floorpin:"点の 位置を 読む",axisgap:"点を うつす",reachsix:"おなじ かずを つくる",picksum:"あわせる ぶんを えらぶ",whichleft:"こたえの ばしょを えらぶ",blanktime:"□の ところを えらぶ",beadformula:"式と 絵を むすぶ",rimback:"円周と 直径の 計算",predictpath:"表と 式で 求める",namebase:"もとの 帯を えらぶ",countunits:"何倍かを 求める",bluepart:"帯を 10こに 分ける",fairtray:"まとまりを 作る",provearea:"行を 動かす",matchscale:"単位を そろえる",faceprint:"まわして みる",edgewalk:"へんを しるす",twoends:"数を 分ける",everybox:"箱を 開いて たしかめる",pricecard:"買う 分に 値札を つける",foldspin:"対称を 見分ける",tenshift:"数字を 左へ 動かす",betweenprod:"十の 目もりを えらぶ",unitquot:"商と あまりを 求める",twobounds:"テープを つなぐ",sphereview:"見る 向きを かえる",votesteps:"調査を 進める",canask:"問いを えらぶ",fairtime:"調べ方を くらべる",chooseview:"比べ方を えらぶ",stonepath:"いしを うごかす",whattool:"どうぐを えらぶ",innercard:"カードを よける",restorecheck:"足して もどす",firstgroup:"かっこから 練習",cutcolumns:"点を 分ける",signbags:"ふくろを 数える",unitbag:"袋を 数える",allrows:"行を ふやす",sortmarks:"カードを 分ける",meetcell:"ますを えらぶ",levelmean:"同じ 数に する",whichstat:"最頻値から 練習",onlyseen:"言えることを えらぶ",bartop:"ぼうを 読む",bandall:"全体を 調べる",bandjoin:"区切りを 入れる",bandpart:"はばを 読む",boxletter:"箱の 数を えらぶ",insertcard:"数を 入れてみる",pairflags:"組を 記録する",listcheck:"記録を 調べる",gridzoom:"点を 置く",edgezoom:"何倍か 調べる",mapwalk:"縮尺を 使う",mapback:"図と 実際を 行き来する",rectpair:"表に 入れる",sidemove:"横の 変化を 見る",outerjoin:"外の 辺を 数える",stairgain:"1だん分を 調べる",striprule:"式を 使う",plotday:"点を 打つ",tickread:"目もりを 読む",twinlines:"2本を 比べる",startstep:"点を たどる",manroom:"あいた 位に 0を 書く",okutrade:"10こを まとめる",chopack:"億の 箱を つなぐ",beamfive:"玉を 動かす",beamdecimal:"小数の 玉を 動かす",patchwork:"さんかくを わくに おく",loopside:"へんに しるしを つける",papercorner:"直角カードを あてる",turnbox:"はこの めんを おす",baseband:"帯を 0.1倍ずつ のばす",piecesize:"商の 大きさを くらべる",tinysquare:"整数で かけて もどす",bothmove:"両方を 10倍に する",bothparts:"式を 2つに 分ける",pourleft:'1と 0.1を つなぐ',tenthex:'10こで 1を 作る',stacktenth:'同じ 組を ならべる',sharetenth:'同じ 数ずつ 配る',slideguide:"平行な 線を 引く 練習",sidepairs:"四角形を 分ける 練習",tilehalf:"2まいを 合わせる 練習",buildbox:"1段ずつ 重ねる 練習",needleturn:"直径を 分ける 練習",equalturn:"頂点を 置く 練習",rollrim:"円周を はかる 練習",morelayers:"高さを 変える 練習",foldpair:"展開図を たどる 練習",cubicstep:"立方単位を かえる 練習",fanstrip:"扇形を ならべる 練習",tripile:"三角柱の 体積の 練習",strawbox:"箱の 辺や 面を 数える 練習",edgegap:"辺と 面を くらべる 練習",twocaps:"底面から 名前を えらぶ 練習",wrapwalls:"底面を つなぐ 練習",perbox:"1m²あたりの 人数を 見る 練習",yardrate:"同じ 広さで くらべる 練習",pacecar:"1秒あたりを 求める 練習",switchref:"もとを 入れかえる 練習",goalpct:"割合を 求める 練習",warimark:"小数と ％の 練習",findbase:"もとの 量を 求める 練習",endmark:"はしに 合う 割合を えらぶ",frontback:"比の 値を 求める 練習",samepack:"等しい 比を つくる 練習",splitpool:"ぜんぶを 分ける 練習",tblgrow:"何倍かを たしかめる",startgift:"はじめの 数を 見る 練習",waterline:"表の 組を 点に する 練習",classmark:"階級に 分ける 練習",midpair:"小さい順に 並べる 練習",tallest:"最も 多い 値の 練習",pollpair:"二組の 割合を 比べる 練習",tickgap:"目もりを 読む 練習",barcap:"棒の 高さを 合わせる 練習",dotstack:"点を 数える 練習",dotspan:"2組の 点を 比べる 練習",fruitrow:"えを ならべる れんしゅう",namegrid:"名前を 見て うつす 練習",bargap:"ちがいと 合計の 練習",dayrise:"変化と 差の 練習",readtray:"式に 合う 組を 作る 練習",turntray:"たての 列に かえる 練習",cuttray:"一つ分を 分ける 練習",tenpacks:"十の 束に 分ける 練習",storysign:"しきに あう おはなしを つくる",storyop:"お話に 合う 式を えらぶ",backpart:"ふえる 前の 数を さがす",boxstory:"はじめと ふえた 分に □を おく",tilepair:"ふたつを えらんで しきに",twoarrivals:"カードを 2かい うごかす",swapadd:"順番を かえて とる 練習",pairfirst:"二つを まとめて 何十を 作る",takeout:"とって のこりに しるし",stepmark:"めもりを たどって しるしを つける",takepacks:"十の たばで ひきざん",clothpart:"図を 見て □の 式を 書く",endrank:"はしと ばしょを えらぶ",twoplaces:"十と 一に かきこむ",crosshundred:"100の そばの ならび",lengthgap:"おなじ こまで はかる",roweq:"ひと列を えらんで 式にする",addrow:"ひと組 ふやす",emptyplate:"0や 1で たしかめる",lastbox:"あまりを どうするか 決める",retie:"ちがう まとまりを 作る",stride:"同じ はばで 進む",fitband:"何倍かを 式にする",gaprate:"差と 倍を 使い分ける",metreeye:"1mを おいて みる",sameedge:"長さを 直す",roadkm:"kmと mを かえる",watertrade:"水を うつす",prefix:"キロと ミリを くらべる",landunit:"aと haを かえる",innerbox:"内のりを 使う",roughgrid:"広さを 見積もる",nearstep:"四捨五入する",roundspan:"はんいを 見つける",enoughyen:"切り上げを 使う",nearprod:"積を 見積もる",crossmid:"対角線を くらべる",wholeturn:"のこりの 角を 出す",walkrim:"三角形に 分ける",pairedoff:"重なる 辺と 角を 見る",fixedshare:"同じ 積を たしかめる",triptime:"時間を 求める 練習",sidestick:"辺の 長さで 分ける 練習",fanopen:"角を 重ねる 練習",zeroray:"目もりを 読む 練習",straightcorners:"残りの 角を 求める 練習",repeatfrac:"分数に 整数を かける 練習",sharefrac:"一人分を 帯で たしかめる",blendfrac:"帯分数や 小数を 直す 練習",splitprod:"両方に かける 練習",faircut:"紙の 分け方を えらぶ",halfmark:"分母を そろえて くらべる",decimalmark:"分数を 小数に 直す",threeways:"長さ・商・割合を たしかめる",splitten:"10倍 → 10で わる 練習",ofset:"紙を 分ける 練習",crossgrid:"分子と 分母を かける 練習",howmany:"帯で はかる 練習",flipunit:"逆数を 使う 練習"})[show.id]||"手を うごかす 練習"}</a>`
  const goal=(/*GOAL_PRACTICES*/{})[show.id]
  const relatedGoal=goal?`<a href="/sansu-hitotsuzutsu/?lecture=${show.id}&amp;topic=${goal.topic}${practiceContext}#${goal.route}">${goal.title}の 練習</a>`:''
  film.innerHTML=`<div class="filmline"><small>見て わかる 算数　れい ${index+1}</small><small id="filmProgress"></small></div>
${canTalk()?'<div class="talkChoice">':''}
   <h1 tabindex="-1">${show.title}${other?'　'+(variant.heading||variant.name):''}</h1>
   ${canTalk()?data('talk',dialogue?'いつもの 説明':'あみと 先生の 会話')+'</div>':''}
   <div class="sheet"><div class="stepmarks" id="filmSteps" aria-hidden="true"></div>
   <svg id="filmBoard" viewBox="0 0 400 228" role="img"></svg>
   ${dialogue?'<div class="speechStrip"><div id="speaker" aria-hidden="true"></div>':''}
   <p id="filmCaption" aria-live="polite"></p>${dialogue?'</div>':''}</div>
   <div class="transport"><button type="button" id="filmPrev" data-movie="prev">もどす</button>
   <button type="button" id="filmPlay" data-movie="play" class="primary"></button>
   <button type="button" id="filmNext" data-movie="next">つぎへ</button></div>
   ${options57?'<div id="studyCompare" '+(show.id==='foldspin'?'data-figures':options57.length===5?'data-four':'')+' role="group" aria-label="'+options57[0]+'" hidden><span>'+options57[0]+'</span>'+options57.slice(1).map((name,i)=>data('compare'+i,name)).join('')+'</div>':''}
   <div id="follow" hidden>
   ${practice}${relatedGoal}${transition}${show.id==="classmark"?`<a href="/sansu-hitotsuzutsu/?lecture=classmark${practiceContext}#data-investigation/2">棒の 高さを 合わせる 練習</a>`:""}${compare63[show.id]||compare68[show.id]?'':'<a href="'+independent+'">じぶんで たしかめる</a>'}
   ${data('home','ほかの おはなし')}</div>
   <div class="secondary">${data('again','ここを もう一度')}${data('voice','声')}</div>
   <small id="voiceStatus" role="status"></small><div id="filmMore">${data('change',tenfold&&index===2?'お金の れい':tenfold&&index===3?'リボンの れい':'べつの れい')}${tenfold&&index<2?data('coins','お金で みる'):''}${variant?data('variant',other?({slideguide:"定規で みる",sidepairs:"辺を 重ねる",tilehalf:"2まいで みる",buildbox:"段で みる",needleturn:"コンパスで みる",equalturn:"角で みる",rollrim:"車輪で みる",morelayers:"上に 重ねる",foldpair:"折って みる",cubicstep:"1cmから 見る",fanstrip:"切って みる",tripile:"段で みる",strawbox:"向きで 分ける",edgegap:"箱で 見る",twocaps:"向きを かえる",wrapwalls:"辺から 見る",perbox:"配って みる",yardrate:"1ますで 見る",pacecar:"1秒で みる",switchref:"リボンで 見る",goalpct:"道で 見る",warimark:"ますで 見る",findbase:"テープで 見る",endmark:"目盛りで 見る",frontback:"ひもで 見る",samepack:"組で 見る",splitpool:"皿で 見る",tblgrow:"玉で 見る",startgift:"シールで 見る",waterline:"水で 見る",classmark:"カードで 分ける",midpair:"カードで 見る",tallest:"カードを 積む",pollpair:"帯で 見る",tickgap:"間を 数える",barcap:"線で 見る",dotstack:"点を 積む",dotspan:"両はしを 見る",fruitrow:"えを うごかす",namegrid:"下から おく",bargap:"棒で 見る",dayrise:"線で 見る",readtray:"玉で 見る",turntray:"わくで 見る",cuttray:"切って 見る",tenpacks:"棒で 見る",storysign:"たまで みる",storyop:"玉で 見る",backpart:"玉で 見る",boxstory:"テープで 見る",tilepair:"タイルで みる",twoarrivals:"カードで みる",swapadd:"玉で 見る",pairfirst:"玉で 見る",takeout:"はこで みる",stepmark:"いしで みる",takepacks:"ぼうで みる",clothpart:"テープで 見る",endrank:"ゆびで たどる",twoplaces:"たばで みる",crosshundred:"つぶで みる",lengthgap:"おびで みる",roweq:"おさらで みる",addrow:"玉で みる",emptyplate:"おさらで みる",lastbox:"はこで みる",retie:"玉で みる",stride:"とんで みる",fitband:"おびで みる",gaprate:"おびで みる",metreeye:"ベンチで みる",sameedge:"目もりで みる",roadkm:"道で みる",watertrade:"ますで みる",prefix:"100ずつ 見る",landunit:"ならべて 見る",innerbox:"横から 重ねる",roughgrid:"内から 広げる",nearstep:"線で 近さを 見る",roundspan:"両はしを 見る",enoughyen:"足りるように",nearprod:"席を まとめる",inout:"りんごで みる",dishturn:"くばる",fullset:"玉で 見る",nearsum:"目もりで 見る",readmove:"玉で 見る",rewindtwo:"玉で もどす",tenshift:"束で 見る",betweenprod:"目もりで 見る",unitquot:"束で 見る",reachsix:"たまで みる",picksum:"りんごで みる",whichleft:"たまで みる",blanktime:"いれる ばめん",beadformula:"袋で 見る",rimback:"糸で 見る",predictpath:"車で 見る",namebase:"ひもで 見る",countunits:"差と 見くらべる",bluepart:"カードで 見る",fairtray:"皿で 見る",provearea:"式で 見る",matchscale:"区切って 見る",faceprint:"おして みる",edgewalk:"一周 する",twoends:"数の 線で 見る",everybox:"カードで 見る",pricecard:"買い物で 見る",floorpin:"立体で 見る",axisgap:"折って 見る",foldspin:"形で 見る",twobounds:"テープで 見る",sphereview:"向きを かえる",votesteps:"票で 見る",canask:"花で 見る",fairtime:"人と 道で 見る",chooseview:"本で 見る",stonepath:"はなす",whattool:"どうぐで 見る",innercard:"カードで 見る",restorecheck:"マスで 見る",firstgroup:"箱で 見る",cutcolumns:"点で 見る",signbags:"袋で 見る",unitbag:"袋で 見る",allrows:"図で 見る",sortmarks:"札で 見る",meetcell:"表で 見る",levelmean:"玉で 見る",whichstat:"図で 見る",onlyseen:"札で 見る",bartop:"上を たどる",bandall:"玉で 見る",bandjoin:"帯を つなぐ",bandpart:"両はしを 見る",boxletter:"箱で 見る",insertcard:"札で 見る",pairflags:"旗で 見る",listcheck:"記録で 見る",gridzoom:"方眼で 見る",edgezoom:"辺を さがす",mapwalk:"地図で 見る",mapback:"帯で 見る",rectpair:"図と 表",sidemove:"形で 見る",outerjoin:"辺で 見る",stairgain:"階だんで 見る",striprule:"辺で 見る",plotday:"表で 見る",tickread:"線で 見る",twinlines:"線で 見る",startstep:"カードで 見る",manroom:"位で 見る",okutrade:"札で 見る",chopack:"箱で 見る",beamfive:"玉で 見る",beamdecimal:"玉で 見る",patchwork:"さんかくで みる",loopside:"なぞって 見る",papercorner:"かみで 見る",turnbox:"まわして 見る",baseband:"帯で 見る",piecesize:"ひもで 見る",tinysquare:"ますで 見る",bothmove:"長さで 見る",bothparts:"長方形で 見る",pourleft:"水で 見る",tenthex:"カードで 見る",stacktenth:"組で 見る",sharetenth:"玉で 見る",crossmid:"まん中を 見る",wholeturn:"三角形に 分ける",walkrim:"ふちを たどる",pairedoff:"回して 重ねる",fixedshare:"玉で 見る",triptime:"車で 見る",sidestick:"ものさしで みる",fanopen:"開きを 重ねる",zeroray:"0°から みる",straightcorners:"角を 集める",repeatfrac:"テープで みる",sharefrac:"まとめて わける",blendfrac:"まとまりで みる",splitprod:"長方形を 分ける",faircut:"紙で みる",halfmark:"リボンで みる",decimalmark:"目もりで みる",threeways:"リボンで みる",ofset:"玉で みる",crossgrid:"紙で みる",howmany:"帯で みる",flipunit:"針金で みる",hundredths:'ますで みる',pointsum:'筆算で みる',growten:'数字を 動かす',splitten:'数字を 動かす',chainadd:'たばで みる',pastzero:'たばで みる',tensrow:'たばで みる',addrows:'ますで みる',midzero:'分けて みる',trydigit:'テープで みる',putback:'ふくろで みる',restunit:'束で みる',addpen:'束で みる',subpen:'束で みる',mulpen:'束で みる',divpen:'束で みる',twos:'電車で みる',gridstep:'表で みる',inverse:'玉で みる',meeting:'ベルで みる',parity:'玉で みる',multiple:'組で みる',divisor:'玉で みる',greatest:'ますで みる',hundred:'ぼうで みる',emptyplace:'数える',hundredrest:'箱で みる',thousand:'百の カード',interval:'間を みる',offset:'たどる',needle:'はかりで',kilo:'おもりで',pace:'ならべて みる',patch:'くみに する',squareunit:'しきつめる',rectangle:'横に みる',align:'ひだりを そろえる',copy:'かみで みる',centimetre:'ものさしで みる',millimetre:'ものさしで みる',hands:'いっしょに',hours:'時計で みる',seconds:'秒針で みる',elapsed:'時計で みる',integers:'板で みる',reduce:'帯で みる',common:'帯で みる',order:'帯で みる',ribbon:'リボンで みる',boundary:'板で みる',unbundle:'板で みる',quotient:'板で みる',farther:'帯で みる',join:'帯で みる',redivide:'帯で みる',milli:'ますで みる',tenths:'水で みる',parts:'長い 紙で みる',point:'数直線で みる',pour:'うつして みる',litre:'ますで みる',mean:'ならして みる',together:'ぜんぶ みる',packs:'ボタンで みる',times:'おさらで みる',compare:'くだもので みる',carry:'たまで みる',fraction:'帯で みる'})[show.id]:variant.name):''}</div>
   ${bridge}
   ${linked?'<a href="../checkup/">総チェックの 結果に もどる</a>':''}`
  draw()
  film.querySelector('h1').focus({preventScroll:true})
  scrollTo(0,0)
 }
 function leave(){
  halt()
  show=null
  film.hidden=true;root.hidden=false;back.hidden=true
  document.body.classList.remove('showing')
  history.replaceState(null,'',location.pathname)
  home=true;paint();scrollTo(0,0)
 }
 function enter(){
  const [,key,mode,parent]=location.hash.match(/^#watch\/([a-z]+)(?:\/(other|resume|for-([a-z]+)))?$/)||[]
  const lesson=byId(key)
  if(!lesson){if(show)leave();return}
  halt()
  stop()
  show=lesson
  returnLesson=parent&&variants[parent]?.base===key&&parent!==key?byId(parent):null
  const saved=positions[key]
  dialogue=canTalk()&&saved?.dialogue===1&&!returnLesson
  if(dialogue&&typeof saved.voice==='boolean')voice=saved.voice
  index=Number.isInteger(saved?.index)&&show.examples[saved.index]!==undefined?saved.index:0
  const query=new URLSearchParams(location.search)
  const fromPractice=query.get('return')==='practice'
  const view=fromPractice?query.get('view'):null
  other=!!(variants[key]&&(mode==='other'||(view==='other'||(view!=='main'&&saved?.other))))
  const changedView=!!saved&&other!==!!saved.other
  part=returnLesson||mode==='other'||changedView||(saved?.done&&mode!=='resume'&&!fromPractice)?0:saved?.part||0
  const review=query.get('example')?.match(/^([1-9][0-9]?)-(main|alt|talk)$/);
  if (review && show.examples[Number(review[1])-1]) {
   index=Number(review[1])-1;
   other=review[2]==='alt'&&!!variants[key];
   dialogue=review[2]==='talk'&&canTalk();
   const frame=Number(query.get('frame'));
   part=Number.isInteger(frame)&&frame>0?frame-1:0;
  }
  if(mode&&!returnLesson)history.replaceState(null,'',location.pathname+location.search+'#watch/'+key)
  document.body.classList.add('showing')
  film.hidden=false;back.hidden=false;root.hidden=true
  setup()
 }
 film.onclick=e=>{
  const cmd=e.target.closest('[data-movie]')?.dataset.movie
  if(!cmd||!show)return
  if(cmd==='backTape')return back.click()
  if(cmd==='home')return leave()
  if(cmd==='talk'&&canTalk()){
   dialogue=!dialogue;part=0;setup()
   film.querySelector('[data-movie=talk]').focus({preventScroll:true})
   if(dialogue)jump(0,true)
   return
  }
  if(cmd==='play'){
   if(playing&&pauseTalk())return
   if(pausedLine){
    const stamp=generation
    pausedLine=false;playing=true;controls()
    animations.forEach(a=>{if(a.playState==='paused')a.play()})
    if(rest){
     rest.until=performance.now()+rest.remaining
     timer=setTimeout(rest.advance,rest.remaining)
     return
    }
    timer=setTimeout(()=>{if(stamp===generation)jump(part,true,true)},16000)
    audio.play().catch(()=>{if(stamp===generation)jump(part,true,true)})
    return
   }
   if(playing){halt();controls()}
   else jump(last()?0:part,true,!last())
  }
  if(cmd==='again')jump(part,false,true)
  if(cmd==='prev'&&part)jump(part-1,false)
  if(cmd==='next'&&!last())jump(part+1,dialogue&&playing)
  if(cmd==='voice'){
   const resume=dialogue&&playing
   halt();voice=!voice;playing=resume;controls()
   if(dialogue){saveFrame();node('filmCaption').setAttribute('aria-live',voice?'off':'polite')}
   if(voice||resume)speak(resume)
  }
  if(cmd==='coins'&&['growten','splitten'].includes(show.id)){index=3;part=0;setup()}
  if(cmd==='bridgeExample'&&['halfmark','decimalmark','blendfrac'].includes(show.id)){index=3;part=0;setup()}
  if(/^compare[0-9]$/.test(cmd)&&Number(cmd.at(-1))<show.examples.length&&(studyCompare57[show.id]||compare58[show.id]||compare59[show.id]||compare60[show.id]||compare61[show.id]||compare62[show.id]||compare63[show.id]||compare64[show.id]||compare65[show.id]||compare66[show.id]||compare67[show.id]||compare68[show.id])&&part>=2&&!last()){
   // Hold the step and explanation type. Stop playback before the new narration.
   const next=Number(cmd.at(-1))
   if(index===next)return jump(part,false,true)
   halt();index=next
   frames=sequence(show,index,other)
   film.querySelector('.filmline small').textContent='見て わかる 算数　れい '+(index+1)
   // Rebuild the operation from its own prior frame, never from an unrelated arrangement.
   jump(part,false,true)
   return
  }
  if(cmd==='change'){index=(index+1)%show.examples.length;part=0;setup();if(dialogue)jump(0,true)}
  if(cmd==='variant'){
   // Replay the same change from the other frame of reference.
   const compare=['growten','splitten'].includes(show.id)&&part>=4
   other=!other;part=compare?5:0;setup()
   if(compare)jump(5,false,true)
  }
  if(cmd==='practice'){
   halt()
   s=fresh(show.id);home=false
   launchPath(false,{
    fromCheckup:new URLSearchParams(location.search).get('from')==='checkup',
    view:other?'other':'main'
   })
   if(!saved){film.hidden=true;root.hidden=false;back.hidden=true;document.body.classList.remove('showing');show=null}
  }
 }
 const suspend=()=>{if(show){halt();controls()}}
 addEventListener('pagehide',suspend)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
 addEventListener('hashchange',enter)
 window.speechSynthesis?.addEventListener?.('voiceschanged',readVoice)
 window.eduTeacherContext=()=>show?{
  unit:show.id,concept:show.concept,problem:show.id+'-example-'+(index+1),step:String(part+1),
  detail:(index+1)+'-'+(dialogue?'talk':other?'alt':'main'),state:'explanation'
 }:!home&&s?{unit:s.id,step:String(s.step+1),state:s.phase==='demo'?'example':s.phase==='help'?'hint':'practice'}:{};
 return {enter,catalogue,sequence,shows}
})()
