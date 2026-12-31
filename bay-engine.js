// Lantern Bay v1. A watch lasts 40 deliveries. Every visitor gets the same cargo.
// Inputs and gravity share a 50 Hz clock. Keep v1 stable so old voyages remain playable.
const Bay=(()=>{
 const W=8,H=12,limit=40,tick=20,stageMs=300,maxTime=32000,maxMoves=2200
 const moves=['left','right','turn','down','drop']
 // Old BAY1 slips use every integer through 5 * maxTime + 4. Use the disjoint
 // range above it for a single counterclockwise turn, including its own kicks.
 const reverseBase=moves.length*(maxTime+1)
 // The origin of each cluster is a lantern. The other tiles are painted crates.
 const shapes=[
   [[0,0],[-1,0],[1,0]], [[0,0],[1,0],[0,-1]],
   [[0,0],[-1,0]], [[0,0],[0,-1],[-1,-1],[1,0],[1,-1]],
   [[0,0],[-1,0],[1,0],[-1,-1],[1,-1]], [[0,0],[0,-1],[0,1],[-1,0],[1,0]],
   [[0,0],[1,0],[2,0]], [[0,0],[0,-1],[0,-2],[1,0],[2,0]]
 ]
 const deck=[0,1,2,6,4,1,2,0,3,6,1,0,7,2,4,1,6,2,5,0,1,2,4,7,0,2,1,6,3,4,1,2,0,5,6,1,2,7,0,4]
 function piece(index){
   const id=deck[index],color=2+(index*3+id)%4
   return shapes[id].map(([x,y],i)=>[x,y,i?color:1])
 }
 function cells(s,x=s.x,y=s.y,part=s.part){return part.map(([a,b,v])=>[a+x,b+y,v])}
 function fits(s,x,y,p=s.part){
   for(const [a,b] of p){
     if(x+a<0||x+a>=W||y+b<0||y+b>=H||s.grid[(y+b)*W+x+a])return false
   }
   return true
 }
 function floor(s){
   if(!s.part.length)return s.y
   let y=s.y
   while(fits(s,s.x,y+1))y++
   return y
 }
 function spawn(s){
   s.age=s.rest=0
   if(s.count===limit){s.finished='dawn';s.score+=300;s.part=[];return}
   s.part=piece(s.count);s.x=3;s.y=-Math.min(...s.part.map(p=>p[1]))
   if(!fits(s,s.x,s.y)){s.finished='full';s.part=[]}
 }
 function start(visual=false){
   const s={visual,impact:null,grid:Array(W*H).fill(0),t:0,score:0,count:0,lines:0,lights:0,finished:'',last:0,chain:0}
   spawn(s)
   return s
 }
 function resolve(s,impact){
   let chain=0,points=0
   while(true){
     const remove=new Set(),seen=new Set()
     let lines=0,lights=0
     for(let y=0;y<H;y++){
       const i=y*W
       if(s.grid.slice(i,i+W).every(Boolean)){
         lines++
         for(let j=0;j<W;j++)remove.add(i+j)
       }
     }
     for(let i=0;i<W*H;i++){
       if(s.grid[i]!==1||seen.has(i))continue
       const group=[i];seen.add(i)
       for(const n of group){
         const near=[n-W,n+W]
         if(n%W>0)near.push(n-1)
         if(n%W<W-1)near.push(n+1)
         for(const k of near)if(s.grid[k]===1&&!seen.has(k)){seen.add(k);group.push(k)}
       }
       if(group.length>=3){lights+=group.length;for(const k of group)remove.add(k)}
     }
     if(!remove.size)break
     chain++;points+=chain*(lines*100+lights*30)
     s.lines+=lines;s.lights+=lights
     // Capture actual positions before clearing, so the renderer can follow
     // each survivor through a cascade. Score verification skips these copies.
     const stage=impact&&{before:s.grid.slice(),remove,lines,lights,fall:[],points}
     for(const k of remove)s.grid[k]=0
     for(let x=0;x<W;x++){
       let write=H-1
       for(let y=H-1;y>=0;y--){
         const v=s.grid[y*W+x]
         if(v){
           if(stage)stage.fall.push([x,y,write,v])
           s.grid[y*W+x]=0;s.grid[write--*W+x]=v
         }
       }
     }
     if(stage)impact.stages.push(stage)
   }
   s.chain=chain;s.last=points
   s.score+=points
 }
 function land(s,distance=0){
   const locked=cells(s)
   for(const [x,y,v] of locked)s.grid[y*W+x]=v
   s.count++;s.score+=5
   const impact=s.visual?{locked,distance,stages:[],at:s.t,hit:distance?Math.min(60,16+4*distance):0}:null
   resolve(s,impact)
   s.impact=impact
   if(s.visual)s.motion=null
   spawn(s)
 }
 function act(s,key){
   if(s.finished)return false
   if(key==='drop'){const from=s.y;s.y=floor(s);land(s,s.y-from);return true}
   if(key==='turn'||key==='back'){
     const dir=key==='turn'?1:-1
     const p=s.part.map(([x,y,v])=>[-dir*y,dir*x,v])
     for(const [dx,dy] of [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,2],[0,-2]]){
       if(fits(s,s.x+dx,s.y+dy,p)){s.x+=dx;s.y+=dy;s.part=p;return true}
     }
     return false
   }
   const x=s.x+(key==='left'?-1:key==='right'?1:0),y=s.y+(key==='down'?1:0)
   if((x===s.x&&y===s.y)||!fits(s,x,y))return false
   s.x=x;s.y=y
   if(key==='down')s.age=0
   return true
 }
 function step(s){
   if(s.finished)return
   s.t++
   if(!fits(s,s.x,s.y+1)){
     if(++s.rest>=22)land(s)
   }else if(++s.age>=42-Math.floor(s.count/5)*4){
     s.age=0;s.y++
   }
   if(s.t>=maxTime&&!s.finished){s.finished='dawn';s.part=[]}
 }
 // The public slip only contains elapsed ticks and the player's inputs. Never trust a submitted score.
 function encode(s,log){
   if(!s.finished||log.length>maxMoves)return ''
   let bytes='',last=0
   function put(n){while(n>=128){bytes+=String.fromCharCode((n&127)|128);n>>>=7}bytes+=String.fromCharCode(n)}
   put(s.t)
   for(const [t,key] of log){
     const delta=t-last
     put(key==='back'?reverseBase+delta:delta*moves.length+moves.indexOf(key))
     last=t
   }
   return 'BAY1:'+btoa(bytes).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 function decode(code){
   if(typeof code!=='string'||!/^BAY1:[\w-]{2,9000}$/.test(code))return null
   try{
     const bytes=atob(code.slice(5).replaceAll('-','+').replaceAll('_','/'))
     let index=0,time=0
     function read(){
       let v=0
       for(let n=0;n<=14&&index<bytes.length;n+=7){
         const b=bytes.charCodeAt(index++)
         v|=(b&127)<<n
         if(b<128)return v
       }
       throw Error('incomplete replay')
     }
     const end=read(),log=[]
     if(end>maxTime)return null
     while(index<bytes.length){
       const v=read(),back=v>=reverseBase
       time+=back?v-reverseBase:Math.floor(v/moves.length)
       if(time>end||log.length>=maxMoves)return null
       log.push([time,back?'back':moves[v%moves.length]])
     }
     const s=start()
     for(const [t,key] of log){
       while(!s.finished&&s.t<t)step(s)
       if(!act(s,key))return null
     }
     while(!s.finished&&s.t<end)step(s)
     if(!s.finished||s.t!==end||encode(s,log)!==code)return null
     return {score:s.score,lines:s.lines,lights:s.lights,count:s.count,end,log,code}
   }catch{return null}
 }
 return {W,H,limit,tick,stageMs,maxMoves,start,step,act,floor,cells,piece,encode,decode}
})()
if(typeof module==='object'&&module.exports)module.exports=Bay
