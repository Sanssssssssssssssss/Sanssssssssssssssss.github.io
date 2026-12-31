// One soundtrack for the room and the handheld. All timings come from the audio element.
;(()=>{
 const zh=document.documentElement.lang.startsWith('zh')
 const t=(en,cn)=>zh?cn:en,button=document.querySelector('#musicSwitch')
 const audio=new Audio(),source='assets/audio/up.mp3',pref='sans.up.enabled',timeKey='sans.up.position'
 const get=(key,fallback,tab=false)=>{try{return (tab?sessionStorage:localStorage).getItem(key)??fallback}catch{return fallback}}
 const save=(key,value,tab=false)=>{try{(tab?sessionStorage:localStorage).setItem(key,String(value))}catch{}}
 let enabled=get(pref,'yes')!=='no',local='',track='chilldspot · UP',waiting=false,trying=false
 let visible=true,position=Math.max(0,+get(timeKey,'0',true)||0)
 audio.preload='none'
 audio.loop=true
 audio.volume=Math.max(0,Math.min(1,Number(get('sans.up.volume','0.32'))||0))
 audio.src=source
 audio.id='soundtrack'
 document.body.append(audio)
 function show(){
   const playing=!audio.paused&&!audio.error&&!audio.ended
   const title=audio.error?t('Retry playback','重试播放'):playing?t('Pause','暂停'):t('Play','播放')
   button.title=title+' · '+track
   button.setAttribute('aria-label',button.title)
   button.setAttribute('aria-pressed',String(playing))
   button.classList.toggle('playing',playing)
   const board=document.querySelector('.world .board')
   if(board){
     board.classList.toggle('playing',playing)
     board.setAttribute('aria-label',t('Cassette controls','磁带播放器')+' · '+track)
     board.title=board.getAttribute('aria-label')
   }
   const tape=document.querySelector('.tapes')
   if(tape){
     tape.classList.toggle('spinning',playing)
     const label=tape.querySelector('.track')
     label.hidden=!local&&!audio.error
     label.textContent=audio.error?t('Track unavailable','暂时无法播放'):track
     tape.querySelector('.tapeLink').inert=!!local
     tape.classList.toggle('personalTape',!!local)
     const control=tape.querySelector('.listen')
     control.title=title
     control.setAttribute('aria-label',title)
     control.setAttribute('aria-pressed',String(playing))
     tape.querySelector('.useUp').hidden=!local
     volumeDial()
     progress()
   }
 }
 const clock=seconds=>Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
 function volumeDial(){
   const gain=document.querySelector('.tapes .gain')
   if(!gain)return
   gain.value=Math.round(audio.volume*100)
   gain.parentElement.style.setProperty('--angle',(gain.value*2.8-140)+'deg')
   gain.title=t('Volume','音量')+' · '+gain.value+'%'
 }
 function progress(){
   const seek=document.querySelector('.tapes .seek')
   if(!seek)return
   const duration=Number.isFinite(audio.duration)?audio.duration:0
   seek.max=duration||1;seek.disabled=!duration
   seek.value=audio.currentTime
   const end=duration?clock(duration):local?'–:––':'3:35'
   document.querySelector('.tapes .played').textContent=clock(audio.currentTime)
   document.querySelector('.tapes .length').textContent=end
   const fraction=duration?Math.min(1,audio.currentTime/duration):0
   seek.parentElement.style.setProperty('--elapsed',fraction*100+'%')
   seek.setAttribute('aria-valuetext',clock(audio.currentTime)+' / '+end)
   for(const hub of document.querySelectorAll('.tapes .hub')){
     const winding=hub.classList.contains('takeup')?1-fraction:fraction
     // Reels turn faster as their tape pack winds down.
     hub.getAnimations?.().forEach(a=>{a.playbackRate=.78+.6*winding})
   }
 }
 function remember(){
   if(!local&&audio.readyState>=1)save(timeKey,audio.currentTime,true)
 }
 function pause(){
   enabled=waiting=false;save(pref,'no');remember();audio.pause();show()
 }
 async function play(explicit=false){
   if(explicit){enabled=true;save(pref,'yes');if(audio.error)audio.load()}
   if(!enabled||!visible||document.hidden||trying||!audio.paused)return
   waiting=false;trying=true
   try{await audio.play()}
   catch(e){if(enabled&&e.name==='NotAllowedError')waiting=true}
   finally{trying=false;show()}
 }
 function toggle(){if(audio.paused)play(true);else pause()}
 function unlock(e){
   if(!enabled||!waiting||!e.isTrusted||e.target.closest?.('#musicSwitch,.listen,.chooseTrack,.useUp'))return
   if(e.type==='keydown'&&(e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.code==='KeyM'))return
   play()
 }
 function change(file){
   remember();audio.pause()
   if(local)URL.revokeObjectURL(local)
   local=file?URL.createObjectURL(file):''
   track=file?file.name:'chilldspot · UP'
   position=0;audio.src=local||source;trying=false;show();play(true)
 }
 audio.addEventListener('loadedmetadata',()=>{
   if(position>0&&position<audio.duration)audio.currentTime=position
   position=0;progress()
 })
 audio.addEventListener('timeupdate',progress)
 for(const e of ['play','playing','pause','error'])audio.addEventListener(e,show)
 for(const e of ['pointerdown','pointerup','click','keydown'])document.addEventListener(e,unlock,true)
 button.addEventListener('click',toggle)
 window.addEventListener('pagehide',()=>{visible=false;remember();audio.pause()})
 window.addEventListener('pageshow',event=>{
   if(!event.persisted)return
   visible=true;enabled=get(pref,'yes')!=='no'
   if(!local&&audio.duration)audio.currentTime=(+get(timeKey,'0',true)||0)%audio.duration
   if(enabled)play()
   show()
 })
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){
     remember()
     if(!audio.paused){audio.pause();waiting=enabled}
   }else if(waiting&&enabled)play()
 })
 window.addEventListener('storage',e=>{
   if(e.key===pref&&e.newValue==='no'){enabled=waiting=false;audio.pause();show()}
 })
 window.studioSound={toggle,change,show,setVolume:value=>{
   audio.volume=Math.max(0,Math.min(1,value))
   save('sans.up.volume',audio.volume)
   volumeDial()
 },seek,jump:delta=>seek(audio.currentTime+delta)}
 function seek(value){
   if(!Number.isFinite(audio.duration))return
   audio.currentTime=Math.max(0,Math.min(audio.duration-.02,value))
   progress()
 }
 show()
 if(!document.hidden)play()
 else waiting=enabled
})()
