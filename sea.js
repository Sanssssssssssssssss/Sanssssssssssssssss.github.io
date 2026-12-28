/* Two drawings share one clock. The CRT has a tiny 80×60 pixel world.
   The window has its own high resolution sky, tail joints, ink and stars. */
;(()=>{
 const monitor=$('#water'),sky=$('#sky'),button=$('.terminal')
 monitor.width=80;monitor.height=60
 const scr=monitor.getContext('2d',{alpha:false}),ctx=sky.getContext('2d')
 const trail=document.createElement('canvas'),w=700,h=340
 sky.width=w*2;sky.height=h*2;ctx.scale(2,2)
 trail.width=w;trail.height=h
 const tctx=trail.getContext('2d')
 const {sin,cos,PI}=Math
 let anim=0,last=0,launched=0,trails,held=false
 const stars=Array.from({length:63},()=>[Math.random()*w,Math.random()*h,Math.random()])
 function pixels(ms,empty){
    const g=scr.createRadialGradient(40,30,6,40,30,48)
    g.addColorStop(0,'#112b30');g.addColorStop(1,'#051011')
    scr.fillStyle=g;scr.fillRect(0,0,80,60)
    for(const [x,y,z] of stars.slice(0,17)){
      scr.fillStyle='rgba(136,252,228,'+(.5+sin(z*17+ms*.0014)*.36)+')'
      scr.fillRect(x*.11|0,y*.17|0,z>.87?2:1,1)
    }
    if(empty){
      scr.fillStyle='#ff9285';[6,15,15,6].forEach((_,i)=>{
        const row=['0110110','1111111','0111110','0011100','0001000'][i]
        for(let col=0;col<7;col++)if(row[col]==='1')scr.fillRect(33+2*col,25+i*2,2,2)
      });scr.fillRect(39,33,2,2);return
    }
    const X=Math.round(24+sin(ms*.001)*3),Y=Math.round(28+sin(ms*.002)*2)
    const block=(x,y,b,a,c='#53ddcd')=>{scr.fillStyle=c;scr.fillRect(X+x*2,Y+y*2,b*2,a*2)}
    block(1,1,11,5);block(2,0,9,1);block(0,2,13,3);block(12,1,2,3);block(13,0,2,3)
    block(1,5,10,1,'#baf6db');block(3,6,6,1,'#96ecde');block(2,3,1,1,'#05141b')
    block(7,5,2,2,'#35baa9');block(8,7,2,1,'#35baa9')
    const y=sin(ms*.003)>0?-2:-1
    block(14,y,1,3);block(13,y,3,1);block(12,y-1,2,1);block(15,y-1,2,1)
    for(let i=0;i<3;i++){let f=(ms*.001+.33*i)%1;block(4+Math.round(f*(i-1)*3),-1-Math.round(5*f),1,1,'#8cf8ff')}
 }
 function whale(time,k){
    const T=time/1000,tail=sin(3*T)*15,fin=cos(T*3)*7
    ctx.save()
    ctx.translate(485-293*k,124+14*sin(3.9*k+2.7))
    ctx.rotate(.10*cos(4*k)-.14)
    const scale=.43+.35*sin(PI*k)
    ctx.scale(scale,scale)
    ctx.globalAlpha=Math.min(1,k*9,(1-k)*7)
    ctx.lineWidth=1.45
    ctx.shadowColor='#0de0ec';ctx.shadowBlur=12
    const body=new Path2D('M -152 11 C -142 -41 -64 -55 6 -35 Q 73 -12 110 '+tail+' Q 124 '+(tail+1)+' 126 '+(tail-15)+' C 110 '+(tail-40)+' 126 '+(tail-42)+' 108 '+(tail-63)+' Q 139 '+(tail-54)+' 139 '+(tail-31)+' Q 151 '+(tail-45)+' 191 '+(tail-39)+' Q 167 '+(tail-34)+' 160 '+(tail-18)+' C 154 '+(tail-7)+' 135 '+(tail-9)+' 131 '+(tail+2)+' Q 122 '+(tail+23)+' 69 20 C 18 37 -24 56 -91 42 Q -150 34 -152 11Z')
    const paint=ctx.createLinearGradient(0,-40,0,45)
    paint.addColorStop(0,'#6efdfeb5');paint.addColorStop(.45,'#0e8ee569');paint.addColorStop(.76,'#39cce67f');paint.addColorStop(1,'#bdffffbf')
    ctx.fillStyle=paint;ctx.strokeStyle='#98fff7'
    ctx.fill(body);ctx.stroke(body)
    ctx.save();ctx.clip(body);ctx.shadowBlur=0
    for(let i=0;i<173;i++){
      ctx.fillStyle=i%3===0?'#fff9ce':'#afffff';let a=(i*17.11)%341-152,b=sin(i*773)*52
      ctx.fillRect(a,b,1.25+sin(i+T*1.6),1.2)
    }
    for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(-151,15);ctx.quadraticCurveTo(-110,16+i*5,-62+i*4,8+i*11);ctx.strokeStyle='#cef9ffa1';ctx.lineWidth=.85;ctx.stroke()}
    ctx.restore()
    ctx.beginPath();ctx.moveTo(-41,23);ctx.bezierCurveTo(-29,52,11,64+fin,27,60+fin);ctx.quadraticCurveTo(2,48,-6,22)
    ctx.fillStyle='#1d749e';ctx.fill();ctx.stroke()
    ctx.beginPath();ctx.arc(-81,5,2.4,0,PI*2);ctx.fillStyle='#fff9be';ctx.fill()
    for(let i=0;i<27;i++){
      const a=(i*17+28*T)%137
      ctx.fillStyle=i%4?'#befef9b0':'#ffe9a9';ctx.beginPath();ctx.arc(132+a,tail-7+sin(i+T)*a*.24,(1-a/137)*2,0,PI*2);ctx.fill()
    }
    ctx.restore()
 }
 function clear(){
   launched=0;held=false;ctx.clearRect(0,0,w,h);pixels(0,false)
   button.setAttribute('aria-label',tr('Set the whale free','放小鲸出去'))
 }
 function draw(ms){
   anim=0
   if(document.hidden||mode)return
   if(ms-last>34){
     last=ms
     const elapsed=ms-launched
     pixels(reduce.matches||paused?0:ms,!!launched)
     ctx.clearRect(0,0,w,h)
     if(launched){
       if(elapsed>8800&&!held)clear()
       else{
         let k=held?.46:Math.min(1,elapsed/8800)
         if(!held&&k<.73)trails()
         ctx.globalAlpha=Math.min(.36,Math.max(0,(1-k)*3.8))
         ctx.drawImage(trail,0,0)
         ctx.globalAlpha=1
         whale(held?0:elapsed,k)
       }
     }
   }
   if((!reduce.matches&&!paused)||(launched&&!held))anim=requestAnimationFrame(draw)
 }
 function resume(){if(anim)cancelAnimationFrame(anim);last=-50;anim=requestAnimationFrame(draw)}
 function launch(){
   if(launched){clear();resume();return}
   wink();launched=performance.now();held=reduce.matches||paused
   button.setAttribute('aria-label',tr('Bring the whale back','把小鲸接回屏幕'))
   tctx.clearRect(0,0,w,h);trails=window.starTrails(tctx,w,h)
   resume()
 }
 button.removeAttribute('title');button.addEventListener('click',launch)
 $('.power').addEventListener('click',()=>{clear();resume()})
 window.addEventListener('hashchange',()=>{clear();resume()})
 document.addEventListener('visibilitychange',resume)
 document.addEventListener('roomview',resume)
 reduce.addEventListener('change',()=>{clear();resume()})
 clear();resume()
})()
