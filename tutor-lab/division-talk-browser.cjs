const {chromium}=require('playwright'),assert=require('node:assert/strict')
const server=require('./preview.cjs')()
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/'
 const p=await b.newPage({viewport:{width:390,height:640},hasTouch:true})
 p.setDefaultTimeout(30000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('https://**',r=>r.abort())
 await p.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play
  window.seen=[]
  HTMLMediaElement.prototype.play=function(){
   const board=document.querySelector('#filmBoard')
   if(board&&document.querySelector('#speaker')){
    window.liveClip=this
    seen.push([this.src.split('/').pop(),document.querySelector('#filmCaption').textContent,document.querySelector('#speaker').dataset.role])
   }
   return play.call(this)
  }
 })
 const hit=k=>p.tap('[data-movie="'+k+'"]')
 const cap=()=>p.innerText('#filmCaption')
 const progress=()=>p.innerText('#filmProgress')
 const playing=()=>p.getAttribute('#filmPlay','aria-pressed')
 const shot=async id=>{if(process.env.TALK_SHOTS)await p.screenshot({path:process.env.TALK_SHOTS+'/talk-'+id+'.png'})}
 const events=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sansu.scenes.v1'))?.events||[])
 await p.goto(base)
 await p.tap('.tutor-entry')
 await p.tap('.showgrid a[href="#watch/division"]')
 assert.equal(await progress(),'1 / 12')
 const before=await events()
 await hit('talk')
 await p.waitForFunction(()=>window.liveClip?.currentTime>.12)
 await hit('play')
 const t=await p.evaluate(()=>liveClip.currentTime)
 await p.waitForTimeout(350)
 assert(await p.evaluate(t=>liveClip.paused&&Math.abs(liveClip.currentTime-t)<.05,t))
 await p.press('#filmPlay','Enter')
 await p.waitForFunction(()=>document.querySelector('#filmProgress').textContent==='9 / 9'&&document.querySelector('#filmPlay').getAttribute('aria-pressed')==='false',null,{timeout:75000})
 const actual=await p.evaluate(()=>seen)
 const expected=[
  'じゅうに わる 3 の さんって、さんこ？','ここは 3人だよ。1こずつ 配るよ。',
  'みんなに 1こずつ、なくなるまで 配るよ。','ひとりぶんの 玉を 数えるよ。よんこだね。',
  'さんこずつなら、3人に 配るの？','さんこで ひとくみ。人数は 決めないよ。',
  'のこりも さんこずつ まとめるよ。','今度は わくを 数えるよ。よんくみだね。',
  'おなじ よんでも、ひとりぶんの よんこと、よんくみなんだね。'
 ]
 const clips=require('./lecture-lines.json')
 assert.deepEqual(actual.slice(1).map(([file,,who])=>[file,who]),expected.map((key,i)=>[clips[key]+'.mp3',[0,4,8].includes(i)?'ami':'guide']))
 assert.equal(new Set(actual.map(([,line])=>line)).size,9)
 assert.equal(await p.innerText('#voiceStatus'),'')
 await shot('end')
 console.log('9 synced lines, keyboard resume, full autoplay')
 await hit('change')
 await hit('next')
 await hit('voice')
 await hit('next')
 await hit('play')
 assert.equal(await progress(),'3 / 9')
 const times=()=>p.evaluate(()=>document.getAnimations().map(a=>[a.playState,Math.floor(a.currentTime)]))
 await p.waitForTimeout(130)
 const frozen=await times()
 assert(frozen.length&&frozen.every(([state])=>state==='paused'))
 await p.waitForTimeout(280)
 assert.deepEqual(await times(),frozen)
 await hit('play')
 await p.waitForFunction(()=>document.querySelector('#filmProgress').textContent==='4 / 9')
 await hit('play')
 const title=await cap()
 await p.reload()
 await p.waitForSelector('#speaker')
 assert.equal(await cap(),title)
 assert.equal(await playing(),'false')
 assert.equal(await p.getAttribute('[data-movie=voice]','aria-pressed'),'false')
 assert.deepEqual(await events(),before)
 await hit('again')
 await hit('prev')
 assert.equal(await progress(),'3 / 9')
 await hit('talk')
 assert.equal(await p.locator('#speaker').count(),0)
 console.log('silent pause, animation resume, reload, explanation switch')
 await p.goto(base+'tutor-lab/?from=checkup#watch/division')
 await p.waitForSelector('#filmPlay')
 if(await p.getAttribute('[data-movie=voice]','aria-pressed')==='true')await hit('voice')
 await hit('talk')
 await hit('play')
 for(const width of [320,1366]){
  await p.setViewportSize({width,height:width===320?640:768})
  await p.emulateMedia({reducedMotion:width===320?'no-preference':'reduce'})
  for(const d of [2,3]){
   if(width!==320||d!==2){await hit('change');await hit('play')}
   for(let i=0;i<9;i++){
    if(i)await hit('next')
    const q=d+1
    const result=await p.evaluate(({d,q,i})=>{
     const svg=document.getElementById('filmBoard'),a=svg.getAnimations({subtree:true})
     const seeds=[...svg.querySelectorAll('[data-piece^=seed],[data-piece^=dot]')]
     const bad=msg=>{throw new Error([msg,innerWidth,d,i].join('/'))}
     if(document.documentElement.scrollWidth>innerWidth||document.querySelector('#filmNext').getBoundingClientRect().bottom>innerHeight)bad('layout')
     if(i===8&&document.querySelector('[data-movie=practice]').getBoundingClientRect().bottom>innerHeight)bad('practice')
     if(seeds.length!==d*q*(i===8?2:1))bad('quantity')
     if(innerWidth===320&&[1,2,5,6].includes(i)&&!a.length)bad('missing motion')
     if(innerWidth===1366&&a.length)bad('reduced motion')
     if(a.length){
      for(let t=0;t<=2200;t+=40){
       a.forEach(m=>{m.pause();m.currentTime=t})
       const pos=seeds.map(o=>o.getCTM())
       const r=svg.getCTM().a
       if(pos.some((u,k)=>pos.slice(k+1).some(v=>Math.hypot(u.e-v.e,u.f-v.f)<19.9*r)))bad('balls overlap '+t)
      }
      a.forEach(m=>m.finish())
     }
     const {x,y,width,height}=svg.getBBox()
     if(x<0||y<0||x+width>400||y+height>228)bad('svg')
     return document.getElementById('speaker').dataset.role
    },{d,q,i})
    assert.equal(result,[0,4,8].includes(i)?'ami':'guide')
    if(width===320||i===8)await shot(width+'-'+d+'-'+i)
   }
  }
 }
 console.log('36 frames, count, paths, small and reduced motion')
 const end=await cap()
 await hit('practice')
 await p.waitForSelector('#lesson-pause')
 assert.match(p.url(),/#division\/1/)
 await shot('hands')
 await p.tap('#lesson-pause')
 await p.waitForSelector('[data-act=practice]')
 await p.tap('a[href*="return=practice"]')
 await p.waitForSelector('#speaker')
 assert.equal(await cap(),end)
 assert.equal(await playing(),'false')
 assert.match(p.url(),/from=checkup/)
 assert.deepEqual(errors,[])
 console.log('practice entry, pause, return, checkup context preserved')
 }finally{await b.close();server.close()}
})()
