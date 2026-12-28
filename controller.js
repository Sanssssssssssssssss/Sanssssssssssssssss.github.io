/* Navigate the studio and the reading room via Folio's actual pad implementation.
   No events are forwarded to any other application. */
;(()=>{
 if(!window.FolioPad||!navigator.getGamepads)return
 const pad=new window.FolioPad()
 let req=0,idle=true,neutral=true
 function move(nodes,delta){
   const i=nodes.indexOf(document.activeElement)
   const n=nodes[i<0?(delta>0?0:nodes.length-1):wrap(i+delta,nodes.length)]
   if(!n)return
   n.focus({preventScroll:true});n.scrollIntoView({block:'nearest'})
 }
 function press({name}){
   if(idle||document.hidden||!document.hasFocus())return
   document.body.classList.add('pad')
   const d=({left:-1,right:1,l1:-1,r1:1})[name],v=({up:-1,down:1})[name],ok=name==='cross',cancel=name==='circle'
   if(dlg.open){
     if(cancel)dlg.close()
     else if(d&&light)lightbox(lightIndex+d)
     else if(d||v)move(all('button,a',dlg),v||d)
     else if(ok)(document.activeElement.closest('button,a')||$('a',dlg))?.click()
     return
   }
   if(name==='select'){library(true);return}
   if(name==='start'){if(slug)$('[data-cmd=save]').click();else location.href=page('index')+'#about';return}
   if(!home||mode){
     if(v)window.scrollBy({top:v*innerHeight*.6,behavior:reduce.matches?'instant':'smooth'})
     if(cancel){if(home)window.scrollTo(0,0);else location.href=page('index')}
     if(d)move(all('main .print,main .letter a,main .paths a,.study button,.prose summary,.prose figure a,.proof a,.thread'),d)
     if(ok)document.activeElement?.click()
     return
   }
   if(d)move(navigation,d)
   if(v)move(all('.spot,.television,.line a,.line button'),v)
   if(ok)(document.activeElement.closest('a,button')||$('[data-route=games]')).click()
   if(name==='square')$('.terminal').click()
   if(name==='triangle')$('.lamp').click()
 }
 pad.events.on('down',press)
 function poll(){
   req=0
   if(document.hidden||!document.hasFocus())return
   try{
     if(!Array.from(navigator.getGamepads()).some(Boolean)){idle=true;return}
     pad.update()
   }catch{idle=true;return}
   const {safeX:x,safeY:y}=pad.joysticks.left
   if(neutral&&Math.max(Math.abs(x),Math.abs(y))>.6){
     neutral=false
     press({name:Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up')})
   }
   if(Math.hypot(x,y)<.32)neutral=true
   idle=false
   req=requestAnimationFrame(poll)
 }
 function run(){if(!req){idle=true;req=requestAnimationFrame(poll)}}
 for(let e of ['gamepadconnected','focus','pageshow'])window.addEventListener(e,run)
 window.addEventListener('pointerdown',()=>document.body.classList.remove('pad'))
 run()
})()
