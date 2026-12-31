// A closed, extruded cartridge profile. Coordinates in hundredths of the case
// width. CSS 3D keeps the model usable offline without a GPU or texture loader.
function bayCartridge(root){
 const body=root.querySelector('.cartridge'),rim=document.createDocumentFragment()
 const h=116.8,depth=12
 const path=[]
 function arc(x,y,r,start){
   for(let a=start;a<=start+90;a+=15){
     const f=a*Math.PI/180
     path.push([x+r*Math.cos(f),y+r*Math.sin(f)])
   }
 }
 // Shoulders, three grip ribs, lower guides and the recessed edge connector.
 arc(7,7,7,180)
 arc(93,7,7,270)
 const rail=[[100,15.9],[98.2,16.9],[98.2,20.3]]
 for(const y of [20.6,25.6,30.6])rail.push([100,y],[100,y+2.2],[98.5,y+2.6],[98.5,y+4.7])
 rail.push([99,h-4])
 path.push(...rail)
 arc(95,h-4,4,0)
 path.push([86,h],[85,h-4],[15,h-4],[14,h])
 arc(5,h-4,4,90)
 path.push(...rail.slice(0,-1).reverse().map(([x,y])=>[100-x,y]))
 function panel(cls,x,y,w,d,angle,z=0){
   const side=document.createElement('i')
   side.className=cls
   side.style.cssText=`left:${x-w/2}cqw;top:${y-d/2}cqw;width:${w}cqw;height:${d}cqw;transform:translateZ(${z}cqw) rotateZ(${angle}rad) rotateX(90deg)`
   rim.append(side)
   return side
 }
 for(let i=0;i<path.length;i++){
   const [x,y]=path[i],[endX,endY]=path[(i+1)%path.length]
   const a=Math.atan2(endY-y,endX-x),w=Math.hypot(endX-x,endY-y)
   const wall=panel('rim',(x+endX)/2,(y+endY)/2,w+.16,depth,a)
   wall.style.setProperty('--light',(.36+.3*Math.cos(a)+.14*Math.sin(a)).toFixed(2))
   if(w>=69&&y>110&&y===endY)wall.classList.add('socket')
 }
 // A thin PCB sits inside the cutout. Its gold ends are visible from below.
 panel('edgePins',50,h-1.6,68,2.2,Math.PI)
 for(const sign of [-1,1]){
   const fingers=document.createElement('i')
   fingers.className='pads'
   fingers.style.transform=`rotateY(${sign<0?180:0}deg) translateZ(1.1cqw)`
   rim.append(fingers)
 }
 body.append(rim)
 // Hold the animation clock alongside the LCD. Loading a texture mid spin,
 // a slow frame, a hidden tab or a second insertion cannot desync the switch.
 let tracks=[]
 const end=2600
 return {
   end,
   start(){
     tracks=root.parentElement.getAnimations({subtree:true}).filter(a=>a.animationName?.startsWith('bay-')&&a.playState!=='idle')
     for(const track of tracks){track.pause();track.currentTime=0}
   },
   pose(ms){for(const track of tracks)track.currentTime=Math.min(ms,end)},
   stop(){tracks=[]}
 }
}
