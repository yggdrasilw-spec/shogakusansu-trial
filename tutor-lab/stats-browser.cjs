const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(121,125)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:720}})
 p.setDefaultTimeout(8000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,4)
 for(const g of shows){
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  const count=await p.evaluate(id=>{
   const g=lecture.shows.find(a=>a.id===id)
   const ctrl=k=>document.querySelector('[data-movie="'+k+'"]'),hit=k=>ctrl(k).click()
   if(ctrl('voice').getAttribute('aria-pressed')==='true')hit('voice')
   let frames=0
   const check=(condition,msg)=>{if(!condition)throw Error(id+' '+msg)}
   for(const alt of [false,true]){
    for(const [j,v] of g.examples.entries()){
     const seq=lecture.sequence(g,j,alt)
     check(seq.some((f,k)=>f.art!==lecture.sequence(g,j,!alt)[k]?.art),'duplicate views')
     for(const [k,f] of seq.entries()){
      if(k)hit('next')
      const svg=document.querySelector('#filmBoard'),key=alt+' '+j+' '+k
      check(document.querySelector('#filmCaption').textContent===f.caption,'step')
      check(document.documentElement.scrollWidth<=innerWidth,'page width')
      frames++
      const motion=svg.getAnimations({subtree:true}),box=svg.getBoundingClientRect()
      for(let i=0;i<=10;i++){
       for(const a of motion){a.pause();a.currentTime=i*a.effect.getComputedTiming().endTime/10}
       if((i===0||i===10)&&id==='midpair'){
        const boxes=[...svg.querySelectorAll('[data-piece^=rank]')].map(a=>a.getBoundingClientRect())
        check(boxes.every((a,j)=>boxes.slice(0,j).every(b=>a.right<=b.left||b.right<=a.left||a.bottom<=b.top||b.bottom<=a.top)),'median endpoints')
       }
       for(const el of svg.querySelectorAll('rect,circle,text,path')){
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const txt=svg.textContent
      if(id==='classmark'){
       if(k<3)check(svg.querySelectorAll('[data-piece^=record]').length===5,'conservation')
       if(k===2){
        const px=svg.querySelector('[data-piece="record4"]').transform.baseVal.getItem(0).matrix.e
        check(px===[112,206,300][j],'boundary')
       }
       if(k===3){
        const bars=[...svg.querySelectorAll('[data-bar]')]
        check(bars.length===3&&txt.includes('分')&&txt.includes('人'),'axis units')
        ;[3,7,9,11,v[0]].forEach(n=>check(n>=2&&n<14,'scope'))
        bars.forEach((r,i)=>{
         const n=[3,7,9,11,v[0]].filter(a=>a>=2+i*4&&a<6+i*4).length
         check(+r.getAttribute('height')===34*n&&+r.getAttribute('y')===151-34*n,'count')
         check(+r.getAttribute('x')===65+94*i&&+r.getAttribute('width')===94,'bounds')
        })
       }
      }
      if(id==='midpair'){
       const sorted=v.slice().sort((a,b)=>a-b),m=(sorted[Math.ceil(v.length/2)-1]+sorted[Math.floor(v.length/2)])/2
       check(svg.querySelectorAll('[data-piece^=rank]').length===v.length,'records')
       if(k===4)check(txt.includes('中央値　'+m+'分'),'median')
      }
      if(id==='tallest'&&k===3){
       const freq=new Map(v.map(x=>[x,v.filter(a=>x===a).length]))
       const modes=[...freq].filter(([,f])=>f===Math.max(...freq.values())).map(([x])=>x).sort()
       check(txt.endsWith('最頻値は '+modes.join('冊 と ')+'冊'),'mode and ties')
      }
      if(id==='pollpair'&&k===3){
       check(txt.includes('60%')&&txt.includes(v[0]*10+'%')&&txt.includes(['Ａが 高い','同じ','Ｂが 高い'][j]),'comparison')
       if(alt)check(svg.querySelectorAll('[data-piece^=copy]').length===5,'copies')
       else for(let i=0;i<2;i++){
        const cells=[...svg.querySelectorAll('[data-piece^="vote'+i+'-"] rect')]
        const sum=rs=>rs.reduce((a,r)=>a+Number(r.getAttribute('width')),0)
        check(sum(cells)===270&&sum(cells.filter(c=>c.getAttribute('fill')!=='white'))===27*(i?v[0]:6),'base and share')
       }
      }
     }
     hit('change')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  const act=id=>p.locator('#g6-'+id).tap()
  for(const route of g.id==='classmark'?[g.route,'data-investigation/2']:[g.route]){
   const last=await p.locator('#filmCaption').innerText()
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   if(route==='data-investigation/1'){
    for(const c of [0,1,1,2]){await act('pick-'+c);await act('check')}
   }else if(route==='data-investigation/2'){
    if(await p.locator('#g6-histogram-height-3').count()){
     await act('histogram-height-3');await p.reload()
     assert.equal(await p.locator('#g6-histogram-height-3').getAttribute('aria-pressed'),'true')
     console.log('direct bar height and restore')
    }else for(let i=0;i<3;i++)await act('plus')
    await act('check');await p.fill('#g6-value','7');await act('check')
   }else if(g.id==='midpair'){
    if(await p.locator('#g6-stats-sort-0').count()){
     for(const i of [0,1,1,3,2,4,2,4,3,4])await act('stats-sort-'+i)
     console.log('direct ordering')
    }else await act('plus')
    await act('check');await p.fill('#g6-value','7');await act('check')
   }else if(g.id==='tallest'){
    await p.fill('#g6-value','5');await act('check')
   }else{
    assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
    assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
    const tap=a=>p.locator('[data-action="'+a+'"]').tap()
    for(const i of [0,1]){
     await tap('upperratioBase-'+i+'-0');await tap('upperratioPart-'+i+'-1')
     const rate=i?50:60
     for(let k=0;k<rate/5;k++)await tap('upperbarUp-'+i)
     await p.fill('input[data-answer="rate'+i+'"]',''+rate)
    }
    await tap('upperanswer-compare-2');await tap('check')
    assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('sansu-hitotsuzutsu-foundation-operations-v1'))['g5-ratio-two-bases'].draft.done))
   }
   if(g.id!=='pollpair')await p.locator('#g6-next').waitFor()
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   assert.equal(new URL(p.url()).hash,'#watch/'+g.id)
  }
  await p.goto(base+'?from=checkup#watch/'+g.id)
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,count,'frames + operation + return + checkup')
 }
 await p.goto(new URL('/sansu-hitotsuzutsu/?topic=tb-d5-stat-conclude#g5-ratio-two-bases/1',base).href)
 const dest=new URL(await p.locator('.lesson-db a').getAttribute('href'))
 assert.equal(dest.searchParams.get('topic'),'tb-d5-stat-conclude')
 await p.goto(new URL(dest.pathname+dest.search,base).href)
 await p.waitForFunction(()=>document.querySelector('#topic')?.value==='tb-d5-stat-conclude')
 console.log('PASS topic return')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
