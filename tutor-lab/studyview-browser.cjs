const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path')
const server=require('./preview.cjs')()
const shows=require('./lecture-data.js').slice(230,234)
const {exerciseSteps}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'db-links.js'))
const cycle=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'stat-study-steps.js'))
;(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({channel:'chrome'})
 try{
 const base='http://127.0.0.1:'+server.address().port+'/shogakusansu-trial/tutor-lab/'
 const p=await b.newPage({hasTouch:true,viewport:{width:320,height:640}})
 p.setDefaultTimeout(55000)
 await p.route('https://**',r=>r.abort())
 p.on('pageerror',e=>{throw e})
 assert.equal(shows.length,4)
 for(const [index,g] of shows.entries()){
  assert(exerciseSteps.some(([r,,...ids])=>r===g.route&&ids.includes(g.topic)))
  await p.goto(base+'?from=checkup&qa='+g.id+'#watch/'+g.id)
  await p.waitForSelector('#filmCaption')
  {
   await p.tap('[data-movie=play]')
   await p.waitForFunction(()=>document.querySelector('#filmProgress').textContent==='2 / 5')
   assert.equal(await p.innerText('#voiceStatus'),'')
   await p.tap('[data-movie=play]')
   await p.tap('[data-movie=prev]')
  }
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
       if(id==='votesteps'&&!alt){
        const cards=[...svg.querySelectorAll('[data-piece^=vote57] rect')].map(el=>el.getBoundingClientRect())
        for(const [m,u] of cards.entries())for(const r of cards.slice(m+1))
         check(u.right<=r.left||u.left>=r.right||u.bottom<=r.top||u.top>=r.bottom,'crossing ballots '+key+' '+i)
       }
       for(const el of svg.querySelectorAll('rect,circle,text,path,image,polygon')){
        if(el.closest('defs'))continue // pattern geometry is local to the painted seat box
        const r=el.getBoundingClientRect()
        check(r.left>=box.left-1&&r.right<=box.right+1&&r.top>=box.top-1&&r.bottom<=box.bottom+1,key+' clipped '+el.outerHTML)
       }
      }
      const labels=[...svg.querySelectorAll('text')].map(e=>e.getBoundingClientRect())
      for(const [i,u] of labels.entries())for(const v of labels.slice(i+1))
       check(u.right<=v.left+1||u.left>=v.right-1||u.bottom<=v.top+1||u.top>=v.bottom-1,key+' label collision')


      const [a,b,c,d]=v,txt=svg.textContent
      const count=prefix=>svg.querySelectorAll('[data-piece^="'+prefix+'-"]').length
      if(id==='votesteps'){
       if(!alt&&k){
        check(count('vote57')===8,'one ballot per person')
        if(k>=2)check([...svg.querySelectorAll('[data-piece^=vote57]')].filter(el=>el.textContent==='星').length===a+b,'star total')
       }
       if(alt&&k>=3)check(txt.includes('合計'+(a+b)+(8-a-b)),'table totals')
       if(k===4)check(txt.endsWith(a+b===4?'星も 花も 4票':'この 係では '+(a+b>4?'星':'花')+'が 多い'),'conclusion')
      }else if(id==='canask'){
       if(!alt)check(count('plant57')===3,'plants')
       if(k)check([8,12,10].every(h=>txt.includes(h)),'observations')
       if(k===4)check(txt.endsWith(['い　12cm','次に 2組でも はかる','次に 日当たりも 記録'][a]),'scope')
      }else if(id==='fairtime'){
       const students=k<3&&(a!==1||k<2)
       if(students&&k){
        const n=alt?(txt.match(/✓/g)||[]).length:svg.querySelectorAll('[data-piece^=person57] rect[width="46"]').length
        check(n===(a===0&&k===1?2:a===2&&k===2?4:8),key+' invitations '+n)
       }else if(!students){
        const end=alt?txt.includes('教室まで'):[...svg.querySelectorAll('[data-piece^=end57]')].some(e=>e.getAttribute('transform').includes('333'))
        check(end===(a===1&&k===2),'endpoints '+key)
       }
      }else if(id==='chooseview'){
       if(!alt){
        check(count('book57')===12,'book conservation')
        if(k>=3&&a===2)for(const x of [80,200,320])check([...svg.querySelectorAll('[data-piece^=book57]')].filter(t=>t.getAttribute('transform').startsWith('translate('+x)).length===4,'mean')
        if(k>=3&&a===1)check(svg.querySelectorAll('[data-piece^=book57-1-]').length===6,'share')
       }
       if(k===4)check(txt.endsWith(['水曜　3冊 減った','火曜　50％','平均　4冊'][a]),'analysis')
      }
     }
     hit('change')
    }
    hit('variant')
   }
   for(const alt of [false,true]){
    hit('next');hit('next')
    for(const j of [2,1,0]){
     hit('compare'+j)
     check(document.querySelector('#filmCaption').textContent===lecture.sequence(g,j,alt)[2].caption,'matched moment')
     check(ctrl('compare'+j).getAttribute('aria-pressed')==='true','active example')
     check(document.querySelector('#filmPlay').getAttribute('aria-pressed')==='false','stopped playback')
    }
    hit('variant')
   }
   return frames
  },g.id)
  for(const step of ['next','next','compare2','compare1','compare0'])await p.tap('[data-movie="'+step+'"]')
  assert.equal(await p.innerText('#filmProgress'),'3 / 5')
  const area=await p.locator('#studyCompare').boundingBox()
  assert(area.y+area.height<=640,g.id+' compare below viewport '+JSON.stringify(area))
  for(let k=0;k<9&&!await p.locator('#follow').isVisible();k++)await p.locator('#filmNext').press('Enter')
  {
   const route=g.route
   const last=await p.locator('#filmCaption').innerText()
   const rect=await p.locator('#follow a').first().boundingBox()
   assert(rect.height>=44&&rect.y>=0&&rect.y+rect.height<=640,JSON.stringify(rect))
   await p.locator('#follow a[href$="#'+route+'"]').tap()
   await p.waitForSelector('.lesson-panel')
   assert.equal(new URL(p.url()).searchParams.get('topic'),g.topic)
   assert.equal(new URL(await p.locator('.lesson-db a').getAttribute('href')).searchParams.get('topic'),g.topic)
   if(process.env.STUDY57_SHOTS)await p.screenshot({path:process.env.STUDY57_SHOTS+'/exercise57-'+index+'.png'})
   if(g.id==='votesteps'){
    const act=step=>p.tap('#study-'+step)
    for(let i=0;i<3;i++)await act('model-action')
    for(const i of cycle.example.groups.keys())await act('batch-'+i)
    for(const step of ['collected','model-action','compare-'+cycle.winner(cycle.example),'compared','model-action','next','pick-'+cycle.actions(cycle.stages[0].rows[0],0).right,'check'])await act(step)
    assert.equal(await p.locator('#study-model-action').count(),0)
   }else if(g.id==='canask'){
    const data=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'stat-questions.js'))
    const row=data.stages[0].rows[0]
    for(const step of ['model-next','model-next','next',...([0,1].flatMap(i=>['pick-'+data.options(row,i).right,'check']))])await p.tap('#statq-'+step)
    await p.waitForSelector('#statq-next')
   }else if(g.id==='fairtime'){
    const {stages}=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'fair-study-plan.js'))
    for(const step of ['model','model','model','next','who-'+stages[0].rows[0].limit,'how-same','check'])await p.tap('#fair-'+step)
    await p.waitForSelector('#fair-next')
   }else if(g.id==='chooseview'){
    const d=require(path.resolve(process.env.LECTURE_PRACTICE_ROOT,'stat-record-analysis.js'))
    for(const step of ['model','model','next'])await p.tap('#analysis-'+step)
    const row=d.stages[0].rows[0]
    assert.equal(row.kind,'share')
    await p.tap('#analysis-method-share')
    for(const step of ['tue','total'])await p.tap('#analysis-cell-'+step)
    await p.fill('#analysis-answer',String(row.values[1]*100/row.values.reduce((a,b)=>a+b)))
    await p.tap('#analysis-check')
    await p.waitForSelector('#analysis-next')
   }
   await p.locator('a[href*="return=practice"]').tap()
   await p.waitForSelector('#follow')
   assert.equal(await p.locator('#filmCaption').innerText(),last)
   const restored=new URL(p.url())
   assert.equal(restored.hash,'#watch/'+g.id)
   assert.equal(restored.searchParams.get('from'),'checkup')
   assert.equal(restored.searchParams.get('view'),'main')
   assert.equal(restored.searchParams.get('return'),'practice')
   assert(await p.locator('#movie a[href="../checkup/"]').isVisible())
  }
  // Follow the restored link directly, without injecting the marker again.
  await p.locator('#movie a[href="../checkup/"]').tap()
  await p.waitForSelector('#checkup')
  console.log('PASS',g.id,g.route,count,'frames + practice + return + checkup')
 }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
