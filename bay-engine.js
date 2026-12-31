// Lantern Bay. Live runs are endless. BAY1 replays keep their 40-delivery rules.
// Inputs and gravity share a 50 Hz clock with the Chromatic cartridge.
const Bay=(()=>{
 const W=10,H=12,tick=20,stageMs=300,maxTime=32000,maxMoves=24000
 const rates=[40,34,29,25,21,18,15,13,11,9,8,7,6,5,4]
 const maxLevel=rates.length,perLevel=2000
 const gravity=level=>rates[level-1]
 const lock=level=>22-Math.floor((level-1)*3/4)
 const strides=[1,11,19,3,7,17,13,9]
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
   // Each stride is coprime to 40, so a watch reshuffles the load without
   // changing the proportion of small and large cargo, including NEXT.
   const leg=Math.floor(index/40)%40
   const id=deck[(13*leg+index%40*strides[leg%8])%40],color=2+(index*3+id)%4
   return shapes[id].map(([x,y],i)=>[x,y,i?color:1])
 }
 function cells(s,x=s.x,y=s.y,part=s.part){return part.map(([a,b,v])=>[a+x,b+y,v])}
 function fits(s,x,y,p=s.part){
   const W=s.width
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
   if(s.legacy&&s.count===40){s.finished='dawn';s.score+=300;s.part=[];return}
   s.part=piece(s.count);s.x=s.width/2-1;s.y=-Math.min(...s.part.map(p=>p[1]))
   if(!fits(s,s.x,s.y)){s.finished='full';s.part=[]}
 }
 function start(visual=false,legacy=false,startLevel=1){
   if(!Number.isInteger(startLevel)||startLevel<1||startLevel>maxLevel)throw RangeError('Invalid starting level')
   const width=legacy?8:W
   const s={visual,legacy,width,startLevel,level:startLevel,impact:null,grid:Array(width*H).fill(0),t:0,score:0,count:0,lines:0,lights:0,finished:'',last:0,chain:0}
   spawn(s)
   return s
 }
 function resolve(s,impact){
   const W=s.width
   let chain=0,points=0
   while(true){
     const remove=new Set()
     let lines=0,lights=0
     for(let y=0;y<H;y++){
       const i=y*W
       if(s.grid.slice(i,i+W).every(Boolean)){
         lines++
         for(let j=0;j<W;j++)remove.add(i+j)
       }
     }
     if(s.legacy){
       // Old posted runs still use connected groups in four directions.
       const seen=new Set()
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
     }else{
       // Stop at each bank, even if the next row also starts with a lamp.
       for(let y=0;y<H;y++){
         const row=y*W
         for(let x=0;x<W;){
           if(s.grid[row+x]!==1){x++;continue}
           const start=x
           while(x<W&&s.grid[row+x]===1)x++
           if(x-start<3)continue
           lights+=x-start
           for(let j=start;j<x;j++)remove.add(row+j)
         }
       }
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
   for(const [x,y,v] of locked)s.grid[y*s.width+x]=v
   s.count++;s.score+=5
   const impact=s.visual?{locked,distance,stages:[],at:s.t,hit:distance?Math.min(60,16+4*distance):0}:null
   resolve(s,impact)
   if(!s.legacy){
     const level=Math.min(maxLevel,s.startLevel+Math.floor(s.score/perLevel))
     if(level>s.level)s.promotedAt=s.t
     s.level=level
   }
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
     if(++s.rest>=(s.legacy?22:lock(s.level)))land(s)
   }else if(++s.age>=(s.legacy?42-Math.floor(s.count/5)*4:gravity(s.level))){
     s.age=0;s.y++
   }
   if(s.legacy&&s.t>=maxTime&&!s.finished){s.finished='dawn';s.part=[]}
 }
 // The public slip only contains elapsed ticks and the player's inputs. Never trust a submitted score.
 const modern=[...moves,'back']
 const maxTicks=1500000
 function encode(s,log){
   if(!s.finished||log.length>maxMoves||s.t>maxTicks)return ''
   let bytes='',last=0
   function put(n){while(n>=128){bytes+=String.fromCharCode((n&127)|128);n>>>=7}bytes+=String.fromCharCode(n)}
   if(!s.legacy)put(s.startLevel)
   put(s.t)
   for(const [t,key] of log){
     const delta=t-last
     if(s.legacy)put(key==='back'?reverseBase+delta:delta*moves.length+moves.indexOf(key))
     else put(delta*modern.length+modern.indexOf(key))
     last=t
   }
   return (s.legacy?'BAY1:':'BAY3:')+btoa(bytes).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 }
 function decode(code){
   if(typeof code!=='string'||!/^BAY[13]:[\w-]{2,62000}$/.test(code))return null
   try{
     const legacy=code.startsWith('BAY1:')
     if(legacy&&code.length>9005)return null
     const bytes=atob(code.slice(5).replaceAll('-','+').replaceAll('_','/'))
     let index=0,time=0
     function read(){
       let v=0
       for(let n=0;n<=21&&index<bytes.length;n+=7){
         const b=bytes.charCodeAt(index++)
         v|=(b&127)<<n
         if(b<128)return v
       }
       throw Error('incomplete replay')
     }
     const startLevel=legacy?1:read(),end=read(),log=[]
     if(startLevel<1||startLevel>maxLevel)return null
     if(end>(legacy?maxTime:maxTicks))return null
     while(index<bytes.length){
       const v=read(),keys=legacy?moves:modern,back=legacy&&v>=reverseBase
       time+=back?v-reverseBase:Math.floor(v/keys.length)
       if(time>end||log.length>=(legacy?2200:maxMoves))return null
       log.push([time,back?'back':keys[v%keys.length]])
     }
     const s=start(false,legacy,startLevel)
     for(const [t,key] of log){
       while(!s.finished&&s.t<t)step(s)
       if(!act(s,key))return null
     }
     while(!s.finished&&s.t<end)step(s)
     if(!s.finished||s.t!==end||encode(s,log)!==code)return null
     return {startLevel,level:s.level,score:s.score,lines:s.lines,lights:s.lights,count:s.count,end,log,code}
   }catch{return null}
 }
 return {W,H,maxLevel,perLevel,tick,stageMs,maxMoves,gravity,lock,start,step,act,floor,cells,piece,encode,decode}
})()
if(typeof module==='object'&&module.exports)module.exports=Bay
