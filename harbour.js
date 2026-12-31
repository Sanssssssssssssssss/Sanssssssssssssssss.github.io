'use strict'
;(()=>{
 const q=sel=>document.querySelector(sel),zh=document.documentElement.lang.startsWith('zh'),t=(en,cn)=>zh?cn:en
 const lcd=q('canvas'),paint=harbourDisplay(lcd),board=q('#board'),guide=q('#guide')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const effects=bayEffects(q('#effects')),cart=bayCartridge(q('.bootCart'))
 const onKey={left:'left',right:'right',up:'drop',down:'down',a:'turn',b:'back',start:'start',select:'title'}
 const keyMap={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up',KeyA:'a',KeyB:'b',KeyZ:'b',KeyX:'a',Space:'up',Enter:'start',KeyP:'start',KeyS:'select'}
 const held=new Map(),local='sans.lantern-bay.v4',oldKey='sans.lantern-bay.v1'
 let state=Bay.start(true),record=null,mode='title',replay=null,log=[],elapsed=0,carry=0,storage=true,playIndex=0
 const editions={long:4,classic:3,old:1}
 const emptyBoards=()=>({4:new Map(),3:new Map(),1:new Map()})
 let startLevel=1,archive=null,classic=null,edition=4,ranking=emptyBoards()
 const personal=()=>edition===1?archive:edition===3?classic:record
 let clock=0,finishMs=0,previous=null,booting=false,bootMs=0
 function readBest(value){
   if(!value?.startsWith('LOCAL:'))return Bay.decode(value)
   // Very long runs can outgrow a public comment. Keep the score on this device.
   const score=Number(value.slice(6))
   return Number.isSafeInteger(score)&&score>0?{score}:null
 }
 try{
   archive=Bay.decode(localStorage.getItem(oldKey))
   classic=readBest(localStorage.getItem('sans.lantern-bay.v3'))
   record=readBest(localStorage.getItem(local))
 }catch{storage=false}
 const best=()=>record?.score||0
 const describe=()=>t('Score ','得分 ')+state.score+' · '+ (state.legacy?state.count+'/40':t('Level ','等级 ')+state.level)
 const status=s=>{q('#live').textContent=s}
 const blocked=()=>board.open||guide.open
 // Music has its own clock. Impact sounds follow the animation clock, including pauses.
 const simTime=()=>state.t*Bay.tick+carry+finishMs
 const age=()=>state.impact?simTime()-state.impact.at*Bay.tick:Infinity
 function playImpact(){
   const hit=state.impact
   if(!hit||mode==='pause')return
   const ms=age()-hit.hit
   if(ms<0)return
   if(!hit.heard){
     if(ms<90)effects.hit(hit.distance)
     hit.heard=true
   }
   const i=Math.floor(ms/Bay.stageMs),stage=hit.stages[i]
   if(!stage)return
   const localMs=ms-i*Bay.stageMs
   if(!stage.heard){
     const count=i>0?4:Math.min(4,Math.max(2,stage.lines+1))
     const interval=7500/(110+2*state.level)
     for(let note=0;note<count;note++){
       const until=40+note*interval-localMs
       if(until>-38)effects.accent(note,count,i+1,Math.max(0,until)/1000)
     }
     stage.heard=true
   }
   if(localMs>=224&&!stage.landed){
     if(stage.fall.some(([,from,to])=>from!==to))effects.fall()
     stage.landed=true
   }
 }
 function draw(){
   if(booting){
     if(bootMs<cart.end)cart.pose(bootMs)
     paint(state,'boot',0,best(),false,bootMs-520)
     return
   }
   playImpact()
   paint(state,mode,reduce.matches?0:elapsed/1000,best(),!!replay,0,simTime(),reduce.matches)
   const label=mode==='title'?t('Press Start','按下开始'):mode==='pause'?t('Resume','继续'):mode==='play'?t('Pause','暂停'):replay?t('Back','返回'):t('Play again','再玩一局')
   if(q('#begin').textContent!==label)q('#begin').textContent=label
 }
 function recordDisplay(){
   q('#best').textContent=String(best()).padStart(5,'0')
   const run=personal()
   q('#record').textContent=String(run?.score||0).padStart(5,'0')
   q('#runFacts').textContent=run?.code?(edition===1?'':'Lv '+run.startLevel+' → '+run.level+'  ·  ')+run.count+t(' loads',' 组'):''
   q('#watchMine').hidden=q('#submit').hidden=!personal()?.code
   for(const [id,v] of Object.entries(editions))q('#'+id).setAttribute('aria-pressed',String(v===edition))
   q('#notice').textContent=!storage?t('Storage is disabled. Your best only lasts for this tab.','浏览器限制了存储，最高分只保留到关闭本页。'):personal()&&!personal().code?t('This run exceeds the replay limit. Your score is saved here.','这局超过了回放长度，本机最高分已保存。'):''
 }
 function release(id){
   const h=held.get(id)
   if(h){
     const resume=horizontal()===h
     held.delete(id)
     if(resume&&horizontal())horizontal().next=clock+1
     if(![...held.values()].some(k=>k.key===h.key))q('.key.'+h.key)?.classList.remove('pressed')
   }
 }
 function horizontal(){
   let recent
   for(const h of held.values())if(h.key==='left'||h.key==='right')recent=h
   return recent
 }
 function releaseAll(){for(const id of held.keys())release(id)}
 function chooseLevel(direction){
   releaseAll()
   startLevel=(startLevel-1+direction+Bay.maxLevel)%Bay.maxLevel+1
   state=Bay.start(true,false,startLevel);mode='title';carry=finishMs=0
   if(direction)effects.button(direction<0?'left':'right')
   lcd.focus({preventScroll:true})
   status(t('Start at level ','起始等级 ')+startLevel);draw()
 }
 function newRun(run=null){
   releaseAll();state=Bay.start(true,run?.version===1,run?.startLevel??startLevel,run?.version??4);log=[];replay=run;playIndex=0;finishMs=carry=0;mode='play';last=performance.now()
   status(run?t('Replay','回放'):t('Level ','第 ')+state.level+t('',' 级'));draw()
 }
 function finish(){
   if(mode==='done')return
   mode='done';releaseAll()
   if(!replay&&state.score>best()){
     state.newBest=true
     const code=Bay.encode(state,log)
     record=Bay.decode(code)||{score:state.score}
     try{localStorage.setItem(local,record.code||'LOCAL:'+record.score)}catch{storage=false}
     recordDisplay()
   }
   status(describe());draw()
 }
 function apply(command){
   const {x,y}=state
   if(!Bay.act(state,command))return false
   if(command==='drop'){
     state.impact.at+=carry/Bay.tick
     if(state.impact.distance>1)effects.rush()
   }else{
     state.motion={at:state.t+carry/Bay.tick,command,x,y}
     effects.button(command)
   }
   return true
 }
 function move(command){
   if(mode!=='play'||replay)return
   if(apply(command)){
     if(log.length<=Bay.maxMoves)log.push([state.t,command])
     if(state.finished)finish()
   }
 }
 function pause(){
   if(mode==='play'){mode='pause';effects.cancel();releaseAll();status(t('Paused','暂停'));draw()}
 }
 function toggle(){
   if(booting||document.body.classList.contains('cold'))skipBoot()
   if(mode==='play'){pause();return}
   if(mode==='pause'){mode='play';last=performance.now();draw();return}
   if(mode==='done'&&replay){
     state=previous.state;mode=previous.mode;log=previous.log;finishMs=previous.finishMs;carry=previous.carry;previous=null;replay=null;draw();return
   }
   newRun()
 }
 function watch(run){
   if(!run)return
   if(!replay)previous={state,mode,log,finishMs,carry}
   board.close();lcd.focus({preventScroll:true});newRun(run)
 }
 function stopReplay(){
   if(!replay)return
   mode='done';toggle()
 }
 function press(key,id){
   if(held.has(id)||blocked())return
   if(booting)skipBoot()
   if(key==='select'){
     effects.cancel();replay=previous=finger=null;log=[];playIndex=0
     chooseLevel(0);return
   }
   if(mode==='title'&&(key==='left'||key==='right')){
     chooseLevel(key==='left'?-1:1);return
   }
   if(mode==='done'&&!replay&&key==='b'){chooseLevel(0);return}
   if(key==='start'||mode!=='play'&&(key==='a'||key==='b'))toggle()
   else if(replay){if(key==='b')stopReplay();else if(key==='a')toggle();return}
   else move(onKey[key])
   if(mode==='play'&&!blocked()){
     held.set(id,{key,next:clock+(key==='down'?3:7)})
     q('.key.'+key)?.classList.add('pressed')
   }
   draw()
 }
 function step(){
   clock++
   if(mode!=='play')return
   if(replay){
     while(playIndex<replay.log.length&&replay.log[playIndex][0]===state.t)apply(replay.log[playIndex++][1])
     if(state.finished){finish();return}
   }else for(const h of held.values()){
     if(clock>=h.next&&(h.key==='down'||h===horizontal())){
       move(onKey[h.key]);h.next=clock+(h.key==='down'?1:2)
     }
   }
   Bay.step(state)
   if(state.finished)finish()
 }
 function advance(ms){
   if(booting){
     const from=bootMs
     bootMs+=ms
     if(from<cart.end*.72&&bootMs>=cart.end*.72&&ms<130)effects.latch()
     if(from<cart.end*.84&&bootMs>=cart.end*.84&&ms<130)effects.button('left')
     if(from<cart.end&&bootMs>=cart.end){cart.stop();document.body.classList.remove('boot')}
     if(bootMs>=3520)skipBoot()
     draw()
     return
   }
   if(mode==='pause')return
   elapsed+=ms
   if(mode==='done')finishMs+=ms
   else{
     carry+=ms
     while(carry>=Bay.tick&&mode!=='done'){carry-=Bay.tick;step()}
     if(mode==='done'){finishMs+=carry;carry=0}
   }
   draw()
 }
 let last=performance.now(),manual=false
 function tick(now){
   const ms=Math.min(100,now-last)
   const animating=booting||mode==='play'||(mode==='done'&&finishMs<600+state.chain*Bay.stageMs)
   if(!manual&&!document.hidden&&(animating||(mode==='title'||mode==='done')&&!reduce.matches&&ms>=50)){
     last=now
     advance(ms)
   }
   requestAnimationFrame(tick)
 }
 window.advanceTime=ms=>{manual=true;advance(Math.max(0,Math.min(18000,Number(ms)||0)))}
 window.render_game_to_text=()=>JSON.stringify({mode,version:state.version,booting,bootMs,replay:!!replay,dialog:board.open?'scores':guide.open?'help':null,coordinates:state.width+'x12. Origin top left, +x right, +y down. 0 empty, 1 lantern, 2-5 crates.',grid:Array.from({length:Bay.H},(_,i)=>state.grid.slice(i*state.width,(i+1)*state.width).join('')),active:mode==='title'?[]:Bay.cells(state),landingY:Bay.floor(state),next:!state.finished&&(!state.legacy||state.count<39)?Bay.piece(state.count+1):[],score:state.score,best:best(),deliveries:state.count,limit:state.legacy?40:null,startLevel:state.startLevel,level:state.level,nextLevelAt:state.legacy||state.level===Bay.maxLevel?null:(state.level-state.startLevel+1)*Bay.perLevel,fallMs:(state.legacy?42-Math.floor(state.count/5)*4:Bay.gravity(state.level,state.version))*Bay.tick,lines:state.lines,lights:state.lights,chain:state.chain,impact:state.impact?{distance:state.impact.distance,elapsed:Math.floor(age()),hit:state.impact.hit,clears:state.chain}:null,tick:state.t,rest:state.rest,end:state.finished})
 for(const btn of document.querySelectorAll('[data-key]')){
   const key=btn.dataset.key
   bayTouch(btn,(phase,pos,ts,e)=>{
     const id='p'+e.pointerId
     if(phase==='start'){press(key,id);btn.blur()}
     if(phase==='end'||phase==='cancel')release(id)
   })
   btn.onclick=e=>{
     if(!e.detail){press(key,'assist');release('assist')}
     if(!blocked())lcd.focus({preventScroll:true})
   }
 }
 let finger=null
 bayTouch(lcd,(phase,pos,ts,e)=>{
   if(phase==='start'&&finger===null){
     finger={id:e.pointerId,x:pos.x,y:pos.y,moved:false,started:mode==='play'}
     return
   }
   if(!finger||finger.id!==e.pointerId)return
   if(phase==='move'&&finger.started&&mode==='play'&&!replay){
     const dx=pos.x-finger.x
     if(Math.abs(dx)>=.085){
       const n=Math.min(8,Math.floor(Math.abs(dx)/.085))
       for(let i=0;i<n;i++)move(dx>0?'right':'left')
       finger.x+=Math.sign(dx)*.085*n;finger.moved=true;draw()
     }
   }
   if(phase==='end'){
     if(mode==='title'&&!booting&&pos.y>.7&&(pos.x<.33||pos.x>.67))chooseLevel(pos.x<.5?-1:1)
     else if(!finger.started||replay)toggle()
     else if(Math.abs(pos.y-finger.y)>.16)move('drop')
     else if(!finger.moved)move(pos.x<.5?'back':'turn')
     draw()
   }
   if(phase==='end'||phase==='cancel')finger=null
 })
 function zoom(){
   skipBoot()
   const active=document.body.classList.toggle('zoom')
   q('#zoom').setAttribute('aria-pressed',String(active))
   lcd.focus({preventScroll:true})
 }
 async function fullscreen(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen()
     else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
     else zoom()
   }catch{zoom()}
 }
 window.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return
   if(blocked()){
     if(e.code==='KeyS'&&!e.repeat&&!e.target.matches('textarea,input')){
       if(board.open)board.close()
       if(guide.open)guide.close()
       press('select','KeyS')
     }
     return
   }
   if(e.code==='Escape'){if(replay)stopReplay();else if(document.body.classList.contains('zoom'))zoom();else pause();return}
   if(e.code==='KeyM'){e.preventDefault();if(!e.repeat)window.studioSound?.toggle();return}
   if(e.code==='KeyF'){e.preventDefault();if(!e.repeat)fullscreen();return}
   if(e.target.matches('a,button')&&['Space','Enter'].includes(e.code)&&e.target.matches(':focus-visible'))return
   const key=keyMap[e.code]
   if(!key)return
   e.preventDefault()
   if(!e.repeat)press(key,e.code)
 })
 window.addEventListener('keyup',e=>release(e.code))
 function leave(){pause();finger=null;releaseAll()}
 window.addEventListener('blur',leave)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
 window.addEventListener('pagehide',leave)
 for(const d of [board,guide])d.addEventListener('close',()=>lcd.focus({preventScroll:true}))
 q('#musicSwitch').addEventListener('click',e=>{if(e.detail&&mode==='play')lcd.focus({preventScroll:true})})
 q('#zoom').onclick=zoom
 q('#begin').onclick=()=>{toggle();lcd.focus({preventScroll:true})}
 q('.help').onclick=()=>{skipBoot();leave();guide.showModal()}
 q('#cat').onclick=()=>{
   const heart=q('#heart')
   heart.animate(reduce.matches?[{opacity:1},{opacity:0}]:[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-38px) scale(1.4)'}],{duration:680})
 }
 if(window.FolioPad&&navigator.getGamepads){
   const pad=new window.FolioPad(),keys={cross:'a',circle:'b',up:'up',down:'down',left:'left',right:'right',start:'start',select:'select'}
   pad.events.on('down',({name})=>{if(document.hasFocus()&&keys[name])press(keys[name],'pad-'+name)})
   pad.events.on('up',({name})=>release('pad-'+name))
   let polling=false
   const poll=()=>{
     polling=false
     try{
       if(!Array.from(navigator.getGamepads()).some(Boolean))return
       pad.update();polling=true;requestAnimationFrame(poll)
     }catch{}
   }
   window.addEventListener('gamepadconnected',()=>{if(!polling)poll()})
   window.addEventListener('gamepaddisconnected',releaseAll)
   poll()
 }
 let fetching=false,lastFetch=0
 const info=q('#net'),leaders=q('#leaders')
 function list(){
   const entries=ranking[edition]
   if(!fetching||lastFetch)info.textContent=entries.size?t('Top 20 · Choose a score to watch.','最高 20 位，点分数看回放。'):t('The first place is still open.','第一名还空着。')
   const rows=Array.from(entries.values()).sort((a,b)=>b.score-a.score||a.id-b.id).slice(0,20)
   leaders.replaceChildren()
   rows.forEach((run,i)=>{
     const row=document.createElement('li'),button=document.createElement('button'),name=document.createElement('span'),score=document.createElement('b')
     name.textContent=(i+1)+'. '+run.user
     score.textContent=run.score+' · '+(edition===1?run.count:'L'+run.startLevel+'→'+run.level)+'  ▷'
     button.setAttribute('aria-label',t('Replay ','回放 ')+run.user+' · '+run.score)
     button.append(name,score);button.onclick=()=>watch(run)
     row.append(button);leaders.append(row)
   })
 }
 async function loadScores(){
   if(fetching)return
   const groups=emptyBoards(),refresh=q('#refresh')
   fetching=refresh.disabled=true
   const was=leaders.childElementCount
   info.textContent=t('Reading the logbook…','正在翻成绩册…')
   try{
     const endpoint=q('#issue').href.replace('https://github.com/','https://api.github.com/repos/')+'/comments'
     for(let page=1;page<=30;page++){
       const request=new AbortController(),timer=setTimeout(()=>request.abort(),11500)
       let rows
       try{
         const r=await fetch(endpoint+'?per_page=100&page='+page,{signal:request.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'})
         if(!r.ok)throw Error('GitHub unavailable')
         rows=await r.json()
       }finally{clearTimeout(timer)}
       if(!Array.isArray(rows))throw Error('No comments')
       for(let i=0;i<rows.length;i++){
         const comment=rows[i]
         if(i&&i%10===0)await new Promise(ok=>setTimeout(ok,0))
         const match=typeof comment.body==='string'&&comment.body.match(/^[ \t]*(BAY[134]:[\w-]{2,62000})[ \t]*\r?$/m)
         if(!match||!comment.user?.login||comment.user.type==='Bot')continue
         const run=Bay.decode(match[1]),id=comment.user.id
         if(!run)continue
         const entries=groups[run.version]
         if(entries.get(id)?.score>=run.score)continue
         entries.set(id,{...run,user:comment.user.login,id:comment.id})
       }
       if(rows.length<100)break
       if(page===30)throw Error('Page budget')
     }
     ranking=groups;lastFetch=Date.now();list()
   }catch{
     info.textContent=was?t('Showing the last scores. GitHub is unavailable.','暂时连不上 GitHub，显示上次的榜单。'):t('The board is offline. Local scores still work.','暂时连不上成绩帖，本机纪录照常保存。')
   }finally{fetching=refresh.disabled=false}
 }
 function openBoard(){
   skipBoot();leave();edition=state.version;recordDisplay()
   if(!board.style.getPropertyValue('--bay')){
     const still=document.createElement('canvas');still.width=160;still.height=144
     harbourDisplay(still)(state,'skyline',.42)
     board.style.setProperty('--bay','url('+still.toDataURL()+')')
   }
   board.showModal();board.scrollTop=0
   if(lastFetch)list()
   q('#slip').hidden=true
   q('#copy').textContent=t('Copy replay','复制对局码')
   if(Date.now()-lastFetch>45000)loadScores()
 }
 for(const b of document.querySelectorAll('.scores'))b.onclick=openBoard
 q('#refresh').onclick=loadScores
 for(const id of Object.keys(editions))q('#'+id).onclick=()=>{
   edition=editions[id];q('#slip').hidden=true;q('#slip').value=''
   q('#copy').textContent=t('Copy replay','复制对局码')
   recordDisplay();list()
 }
 q('#watchMine').onclick=()=>watch(personal())
 q('#copy').onclick=async()=>{
   const slip=q('#slip')
   slip.value=personal().code
   try{await navigator.clipboard.writeText(slip.value);q('#copy').textContent=t('Copied ✓','复制好了 ✓')}
   catch{slip.hidden=false;slip.focus();slip.select()}
 }
 window.addEventListener('storage',e=>{
   if(e.key===local){
     const next=readBest(e.newValue)
     if(next&&next.score>best()){record=next;recordDisplay()}
   }
 })
 recordDisplay()
 function skipBoot(){
   cart.stop();booting=false;bootMs=0
   document.body.classList.remove('cold','boot')
   last=performance.now();carry=0;draw()
 }
 function powerOn(){
   leave();skipBoot()
   if(reduce.matches)return
   document.body.classList.remove('zoom')
   q('#zoom').setAttribute('aria-pressed','false')
   q('#begin').textContent=t('Skip','跳过')
   void q('.console').offsetWidth
   document.body.classList.add('boot')
   cart.start();booting=true;draw()
 }
 q('#again').onclick=q('.cart').onclick=e=>{
   if(booting)skipBoot()
   else powerOn()
   if(e.detail)lcd.focus({preventScroll:true})
 }
 lcd.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space')e.preventDefault()})
 q('.console').addEventListener('pointerdown',e=>{
   if(booting&&e.target!==lcd){skipBoot();e.preventDefault()}
 })
 reduce.addEventListener('change',()=>{if(booting)skipBoot()})
 // Keep the insertion and LED timing aligned even with an empty image cache.
 // Hidden faces can defer decode until their first visible frame. Load the
 // bytes first and let the compositor decode when the model comes on stage.
 function imageReady(img){
   return img.complete||new Promise(done=>{
     img.addEventListener('load',done,{once:true})
     img.addEventListener('error',done,{once:true})
   })
 }
 const ready=Promise.all(Array.from(document.querySelectorAll('.shell,.face img'),imageReady))
 Promise.race([ready,new Promise(done=>setTimeout(done,3500))]).then(()=>{
   if(document.body.classList.contains('cold')&&mode==='title')powerOn()
   else document.body.classList.remove('cold')
   last=performance.now();requestAnimationFrame(tick)
 })
})()
