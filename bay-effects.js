// Short mechanical sounds only. Never sample the music or the replay.
function bayEffects(control){
 let ctx,noise,bus
 const pending=new Set()
 function cancel(){
   for(const tone of pending)tone.stop()
   pending.clear()
 }
 try{control.checked=localStorage.getItem('sans.bay.foley')!=='off'}catch{}
 const active=()=>control.checked&&ctx?.state==='running'&&!document.hidden
 function unlock(){
   if(!control.checked||!window.AudioContext)return
   try{
     if(!ctx){
       ctx=new AudioContext()
       bus=ctx.createGain();bus.gain.value=.52;bus.connect(ctx.destination)
       noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.24),ctx.sampleRate)
       const data=noise.getChannelData(0)
       for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }catch{}
 }
 control.onchange=()=>{
   try{localStorage.setItem('sans.bay.foley',control.checked?'on':'off')}catch{}
   unlock()
   if(!control.checked)cancel()
   if(bus)bus.gain.value=control.checked ? .52 : 0
 }
 for(const e of ['pointerdown','keydown','touchend'])document.addEventListener(e,unlock,{capture:true,passive:true})
 function pulse(delay,frequency,life,level,crack=false,pan=0,ring=false){
   if(!active())return
   const start=ctx.currentTime+delay,env=ctx.createGain()
   env.gain.setValueAtTime(.0001,start)
   env.gain.exponentialRampToValueAtTime(level,start+.003)
   env.gain.exponentialRampToValueAtTime(.0001,start+life)
   const src=crack?ctx.createBufferSource():ctx.createOscillator()
   if(crack){
     src.buffer=noise
     const f=ctx.createBiquadFilter()
     f.type='bandpass';f.frequency.value=frequency;f.Q.value=1.1
     src.connect(f);f.connect(env)
   }else{
     src.type=ring?'sine':'triangle'
     src.frequency.setValueAtTime(frequency,start)
     src.frequency.exponentialRampToValueAtTime(frequency*(ring ? .992 : .24),start+life*.8)
     src.connect(env)
   }
   if(ctx.createStereoPanner){
     const p=ctx.createStereoPanner();p.pan.value=pan;env.connect(p);p.connect(bus)
   }else env.connect(bus)
   src.onended=()=>pending.delete(src)
   src.start(start);src.stop(start+life+.005);pending.add(src)
 }
 function button(key){
   if(key==='turn'||key==='back'){
     const side=key==='turn'?1:-1
     pulse(0,1260,.04,.13,true,-side*.32)
     pulse(.018,730,.045,.1,false,side*.3)
   }else if(key==='left'||key==='right')pulse(0,1200,.029,.085,true)
 }
 function hit(distance){
   const power=Math.min(1,distance/10)
   pulse(0,174,.09+.06*power,.20+.23*power)
   pulse(.002,700,.07,.3,true)
   pulse(.012,3700,.065,.1+.1*power,true)
 }
 // A short percussive chime, with a separate transient on each accent.
 // Schedule on the audio clock. A late animation frame must not swallow a note.
 function accent(index,total,chain,delay){
   const pitch=[440,659.25,880,1108.73][index]*(chain>1?1.125:1)
   const last=index===total-1,pan=index?(index%2 ? .21 : -.21):0
   if(!index)pulse(delay,220,.11,.28)
   pulse(delay,pitch,last ? .19 : .085,last ? .32 : .26,false,pan,true)
   pulse(delay,pitch*2.012,.056,.08,false,pan,true)
   pulse(delay,1800+index*580,.043,index ? .14 : .23,true,pan)
 }
 function latch(){
   pulse(0,910,.07,.25,true)
   pulse(.015,216,.097,.32)
   pulse(.043,2610,.05,.15,true)
 }
 return {button,hit,accent,cancel,latch,fall:()=>pulse(0,610,.085,.19,true),rush:()=>pulse(0,2100,.082,.11,true)}
}
