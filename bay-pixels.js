// Draw directly into the little 160 × 144 LCD. A different tide on every frame.
function harbourDisplay(lcd){
 const ctx=lcd.getContext('2d',{alpha:false}),cream='#fff0b5',sea='#83ebd9',sky='#132143',gold='#ffbf52',night='#080e24'
 const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:+-/!?."
 const glyphs=[
  '0e11111f111111','1e11111e11111e','0f10101010100f','1e11111111111e','1f10101e10101f',
  '1f10101e101010','0f10101711110f','1111111f111111','0e04040404040e','0702020212120c',
  '11121418141211','1010101010101f','111b1515111111','11191915131311','0e11111111110e',
  '1e11111e101010','0e11111115120d','1e11111e141211','0f10100e01011e','1f040404040404',
  '1111111111110e','11111111110a04','1111111515150a','11110a040a1111','11110a04040404',
  '1f01020408101f','0e11131519110e','040c040404040e','0e11010204081f','1e01010e01011e',
  '02060a121f0202','1f101e0101011e','0e10101e11110e','1f010204080808','0e11110e11110e',
  '0e11110f01010e','00040000000400','0004041f040400','0000001f000000','01020204080810',
  '04040404040004','0e110102040004','00000000000404'
 ].map(x=>x.match(/../g).map(v=>parseInt(v,16)))
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
 function type(t,x,y,c=cream,n=1,center=false){
   t=String(t)
   if(center)x-=Math.floor((t.length*6-1)*n/2)
   for(const ch of t){
     const glyph=glyphs[chars.indexOf(ch)]
     if(glyph)for(let j=0;j<7;j++)for(let i=0;i<5;i++)if(glyph[j]&(16>>i))rect(x+i*n,y+j*n,n,n,c)
     x+=6*n
   }
 }
 function star(x,y,c,size=1){rect(x-size,y,size*2+1,1,c);rect(x,y-size,1,size*2+1,c)}
 function hill(x,y,w,h,c){
   for(let i=-w;i<=w;i++)rect(x+i,y-Math.round((1-Math.abs(i/w))*h),1,Math.round((1-Math.abs(i/w))*h)+1,c)
 }
 function beam(x,y,t,len){
   const f=.55+.36*Math.sin(t*.83)
   ctx.save()
   for(let i=0;i<len;i++){
     const h=1+i*.08*f
     ctx.globalAlpha=.29*(1-i/len)
     rect(x-i,y-i*.15-h,1,h*2+1,cream)
   }
   ctx.restore()
 }
 function tower(x,y,t){
   beam(x,y-28,t,78)
   rect(x-5,y-19,11,19,'#913d47')
   rect(x-4,y-21,8,21,'#ecd5a0')
   rect(x+2,y-21,3,21,'#a78372')
   rect(x-4,y-15,9,5,'#ce5746')
   rect(x-5,y-6,10,6,'#df714b')
   rect(x-1,y-5,3,5,night)
   rect(x-7,y-23,15,3,night)
   rect(x-5,y-31,11,8,'#59354c')
   rect(x-4,y-30,9,6,gold);rect(x-2,y-29,5,5,'#fff6be')
   rect(x-6,y-32,13,2,night)
   hill(x,y-33,5,3,'#eb724e')
   rect(x,y-40,1,5,'#eea864')
   if(Math.sin(t*3)>0)star(x-5,y-28,cream,2)
 }
 function dusk(t,result=''){
   const dawn=result==='dawn'
   const shades=dawn?['#0d1d43','#162851','#233363','#34436c','#594c71','#8e5a72','#c56c61','#eb8959','#ffa65c','#ffc575']:['#090f2b','#101e46','#172a54','#1a3861','#234976','#37547c','#59587a','#8b596b','#ca6b60','#f49968']
   shades.forEach((c,i)=>rect(0,10*i,160,10,c))
   for(let i=1;i<=58;i++){
     const x=(i*37)%160,y=(i*23+i*i)%82
     const k=Math.sin(t*2+i)
     if(k>.94&&i%3===0)star(x,y,cream)
     else rect(x,y,1,1,k>0?'#ffdf92':'#a5c4f1')
   }
   const sx=dawn?110:result?144:127,sy=dawn?82:result?43:26,r=result&&!dawn?8:12
   for(let h=-r;h<=r;h++){
     const w=Math.round(Math.sqrt(r*r-h*h))
     rect(sx-w,sy+h,w*2+1,1,dawn?'#fff0ad':'#ffda86')
   }
   rect(sx-32,sy+6,47,1,dawn?'#ffb975':'#9c7790');rect(sx-14,sy+8,15,1,'#d88a6f')
   for(const [x,w,h] of [[5,30,15],[38,32,11],[88,32,14],[122,22,12],[155,27,23]])hill(x,100,w,h,'#593e61')
   rect(0,99,160,45,dawn?'#51446d':'#183559')
   for(let k=0;k<100;k++){
     const x=(k*57+Math.round(3*Math.sin(t+k)))%160,y=100+(k*k*3+7*k)%43
     rect(x,y,k%7+1,1,Math.abs(x-(sx-3))<9?(k%2?'#ffbe6d':'#d97760'):'#29547c')
   }
   tower(result?147:132,95,t)
   hill(131,101,29,9,night);hill(151,101,16,14,night)
   for(let j=0;j<6;j++){
     const x=7+j*12,h=5+(j*7)%9,y=104-h
     rect(x,y,11,h,'#0d203a');hill(x+5,y,6,5,night)
     rect(x+3,y+2,2,3,gold);rect(x+7,y+2,2,3,j%2?gold:'#ae5d50')
     rect(x+4,108+(j%3),3,1,'#de8358')
   }
   for(let j=0;j<6;j++){
     const x=(18+j*41)%159,y=72+((j*17)%40)+Math.sin(t+j)*2
     rect(x,y,4,5,'#ff9350');rect(x+1,y,2,4,cream);rect(x+1,y+5,2,1,'#b44344')
   }
   if(dawn){
     ctx.save();ctx.translate(-31,-15);keeper(t,.76);ctx.restore()
     for(let i=0;i<3;i++){
       const x=158-((t*14+i*14)%180),y=81+Math.sin(i+t)*2+i*3
       const lift=Math.sin(5*t+i)>0?1:-1
       rect(x,y,1,1,night);rect(x-2,y-lift,2,1,night);rect(x+1,y-lift,2,1,night)
     }
   }
   rect(0,119,160,25,night)
 }
 function title(t,level){
   dusk(t)
   for(const [word,x,y,n] of [['LANTERN',52,17,2],['BAY',53,37,4]]){
     type(word,x+2,y+3,'#101124',n,true)
     type(word,x,y+2,'#b44a35',n,true)
     type(word,x,y,word==='BAY'?gold:cream,n,true)
   }
   if(Math.sin(4*t)>-.5)star(98,14,cream,2)
   rect(0,120,160,24,night)
   const pulse=Math.round(1.3*Math.sin(t*5))
   for(const sign of [-1,1])for(let i=-3;i<=3;i++)rect(79+sign*(54+pulse-Math.abs(i)),128+i,3,1,gold)
   type('LEVEL '+String(level).padStart(2,'0'),80,124,cream,1,true)
   type('START / ENDLESS',80,135,sea,1,true)
 }
 const colors=[null,['#ffb539','#b9522b','#ffef93','#fffdca'],['#4bc9ad','#186666','#a0ffd6','#28938b'],['#9394f5','#484097','#e1cbff','#6565d2'],['#fa816a','#a13459','#ffd79f','#d5575f'],['#62b5f1','#345094','#b6f7ff','#3f80cb']]
 // One pixel per LCD dot, even when a piece is moving at an angle.
 const sprites=colors.map((palette,i)=>{
   if(!i)return
   const tile=document.createElement('canvas')
   tile.width=tile.height=10
   const pen=tile.getContext('2d')
   const rows=i===1?[
     '...2222...','..111111..','.20033000.','2003333000','2033333300',
     '0033333320','0003333201','.10033001.','..111111..','....00....'
   ]:[
     '.22222220.','2200000001','2011111031','2013303031','2013033031',
     '2010333031','2033333031','2000000031','0333333331','.11111111.'
   ]
   rows.forEach((line,y)=>[...line].forEach((n,x)=>{
     if(n!=='.'){pen.fillStyle=palette[n];pen.fillRect(x,y,1,1)}
   }))
   return tile
 })
 function tile(x,y,v){ctx.drawImage(sprites[v],Math.round(x),Math.round(y))}
 // The side panel stays put. Archive replays centre their narrower field.
 let columns=Bay.W,edge=3
 const px=x=>edge+10*x,py=y=>12+10*y
 function guide(x,y,v){
   const c=v===1?gold:colors[v][0]
   ctx.globalAlpha=.17
   rect(x,y,10,10,c)
   ctx.globalAlpha=.93
   for(const i of [0,1])for(const j of [0,1]){
     rect(x+i*7,y+j*9,3,1,c)
     rect(x+i*9,y+j*7,1,3,c)
   }
   if(v===1)star(x+5,y+5,cream,1)
   ctx.globalAlpha=1
 }
 function active(s,now,still,showGuide){
   const floor=Bay.floor(s),rest=s.rest/(s.legacy?22:Bay.lock(s.level,s.version)),m=s.motion
   if(showGuide&&floor>s.y){
     for(const [x,y,v] of Bay.cells(s,s.x,floor))guide(px(x),py(y),v)
   }
   let x=s.x,y=s.y,angle=0
   if(m&&!still){
     const dir=m.command==='turn'?1:m.command==='back'?-1:0
     const dt=now-m.at*Bay.tick
     if(dt>=0&&dt<90){
       const left=Math.max(0,1-dt/(dir?90:43))**2
       x+=(m.x-s.x)*left;y+=(m.y-s.y)*left
       angle=-dir*Math.PI*.5*left
     }
   }
   const c=Math.cos(angle),d=Math.sin(angle)
   if(angle){
     // A thin arc shows which way the cargo is turning around the lamp.
     for(const [dx,dy] of s.part.slice(1)){
       for(let i=1;i<=4;i++){
         const a=angle+Math.sign(angle)*i*.13
         rect(px(x+dx*Math.cos(a)-dy*Math.sin(a))+5,py(y+dx*Math.sin(a)+dy*Math.cos(a))+5,1,1,i>2?'#657193':cream)
       }
     }
   }
   for(const [dx,dy,v] of s.part){
     const a=px(x+dx*c-dy*d),b=py(y+dx*d+dy*c)
     tile(a,b,v)
     if(rest&&floor===s.y)rect(a,b+9,Math.ceil(10*rest),1,cream)
   }
 }
 // Same eight-dot sprites as the Downbeat cartridge (impact.cjs).
 // Paint them once at LCD size. Transparent ink stays transparent.
 const cellsFX={
   WAKE0:'0123321001233210102332101123322021233221222333222233333223333333',
   WAKE1:'0023200100232101012321000123210001233100012331000123321001233210',
   WAKE2:'1013200010132010101320100013201000132000001320000023200000232001',
   WAKE3:'0012200000122000001220000012200000132000101320001013200010132000',
   WAKE4:'0002100000021000001210000012101000121000001220000012200000122000',
   WAKE5:'0001100000011000000210000002100000021000000210000002100000021000',
   WAKE6:'0000000000010000000100000001000000010000000100000001100000011000',
   WAKE7:'0000000000000000000000000001000000000000000000000001000000010000',
   ECHO0:'0003100001031000000310200003200000032000101320001023301000233200',
   ECHO1:'0002000000020000000200000002000000030000000300000003000000030000',
   ECHO2:'0000000000010000000100000001000000020000000200000002000000020000',
   ECHO3:'0000000000000000000000000000000000000000000100000001000000010000',
   RAIL:'1111111112222221222222223333333333333333222222221222222111111111',
   HOT:'1122222322222333223333333333333333333333223333332222233311222223',
   BLADE:'0000001200001223012223333333333333333333012223330000122300000012',
   FLARE:'0002010000032000012332102233333233333333012332100002300000012000',
   NEEDLE:'0000000000000000011100002222222233333333000011110000000000000000',
   SPLIT:'0000020002001000000000000112222322233333000000120000200000100000',
   DUST:'0000200000200000000000020000300001000021000000000002000001000002',
   SLASH:'0000002300000232000023200002320000232000023200001320000021000000',
   CROSS:'0003000000030000002320003333333300232000000300000003000000030000',
   STAR:'0000000000020000000300000233320000030000000200000000000000000000',
   GEM:'0000000000000000000300000023200000030000000000000000000000000000',
   FLECK:'0000000000000000000000000003000000001000000000000000000000000000',
   POINT:'0000000000000000000000000002000000000000000000000000000000000000',
   HALF:'0000000000000000000000000001000000000000000000000000000000000000',
   KICK:'2000000002000000003000000003200001003200002223310000023300000012',
   KICK2:'0000000001000000002000000000000000000000020000000022100000000000',
   KICK3:'1000000000000000000000000000000000000000000000000000000000000000'
 }
 const inkFX=[
   ['#b34226','#ffac2d','#fffbd8'],
   ['#1a6199','#20dae8','#dcffff'],
   ['#a83362','#ff7890','#fff1c9']
 ]
 const stamps=new Map()
 function stamp(name,x,y,ink=0,flip=false){
   const key=name+ink+Number(flip)
   let image=stamps.get(key)
   if(!image){
     image=document.createElement('canvas')
     image.width=image.height=10
     const pen=image.getContext('2d'),bits=cellsFX[name]
     for(let j=0;j<10;j++)for(let i=0;i<10;i++){
       const u=Math.floor((i+.5)*.8),v=Math.floor((j+.5)*.8)
       const c=+bits[v*8+(flip?7-u:u)]
       if(c){pen.fillStyle=inkFX[ink][c-1];pen.fillRect(i,j,1,1)}
     }
     stamps.set(key,image)
   }
   ctx.drawImage(image,Math.round(x),Math.round(y))
 }
 // Draw only behind the highest box in each column, clipped at its true origin.
 function wake(hit,left,ms){
   if(!hit.distance||ms>=86)return
   const travel=hit.distance-left
   const middle=hit.locked[0][0]
   for(const [x,y,v] of hit.locked){
     if(hit.locked.some(([a,b])=>a===x&&b<y))continue
     const top=py(y-left),ink=x===middle?0:v===3||v===4?2:1
     const fade=ms>0?ms/86:0
     const length=Math.min(10*travel,80*(1-fade))
     if(length<1)continue
     ctx.save();ctx.beginPath();ctx.rect(px(x),Math.round(top-length),10,Math.ceil(length));ctx.clip()
     ctx.globalAlpha=1-fade*fade
     for(let i=0;i<Math.ceil(length/10);i++){
       const name=ms<26?'WAKE'+i:'ECHO'+Math.min(3,i+Math.floor((ms-26)/22))
       stamp(name,px(x),top-10*(i+1),ink,x>middle)
     }
     ctx.restore()
   }
 }
 function falling(hit,ms,settled){
   const f=1+ms/hit.hit,left=hit.distance*(1-f*f)
   const grid=hit.stages[0]?.before||settled
   for(let i=0;i<grid.length;i++){
     if(grid[i]&&!hit.locked.some(([x,y])=>x+y*columns===i))tile(px(i%columns),py(Math.floor(i/columns)),grid[i])
   }
   wake(hit,left,ms)
   for(const [x,y,v] of hit.locked)tile(px(x),py(y-left),v)
 }
 function contact(hit,ms){
   if(ms>=150)return
   if(hit.stages.length&&ms>=40)return
   wake(hit,0,ms)
   const [x,y]=hit.locked[0]
   if(ms<35)stamp('STAR',px(x),py(y))
   const row=Math.max(...hit.locked.map(p=>p[1]))
   for(const side of [-1,1]){
     const end=side<0?Math.min:Math.max
     const col=end(...hit.locked.map(p=>p[0]))
     const name=ms<30?'KICK':ms<58?'KICK2':ms<90?'GEM':ms<122?'FLECK':'POINT'
     stamp(name,px(col)+side*(9+ms*.052),py(row)-ms*.066,0,side===1)
   }
 }
 function bars(stage){
   const result=[]
   for(const i of stage.remove){
     const x=i%columns,y=Math.floor(i/columns)
     if(x&&stage.remove.has(i-1))continue
     let n=1
     while(x+n<columns&&stage.remove.has(i+n))n++
     result.push({x,y,n})
   }
   return result
 }
 const sweep=[
   ['HOT','RAIL','RAIL','RAIL','RAIL'],
   ['FLARE','BLADE','NEEDLE','NEEDLE','NEEDLE'],
   ['DUST','SPLIT','FLARE','BLADE','NEEDLE'],
   [null,'DUST','DUST','SPLIT','FLARE']
 ]
 function cascade(stage,ms,depth){
   stage.bars??=bars(stage)
   for(const [x,y,to,v] of stage.fall){
     const u=Math.max(0,Math.min(1,(ms-104)/129))
     tile(px(x),py(y+(to-y)*u*u),v)
   }
   if(ms<40){
     for(const i of stage.remove)tile(px(i%columns),py(Math.floor(i/columns)),stage.before[i])
     return
   }
   const phase=ms<82?0:ms<108?1:ms<134?2:3
   for(const [row,{x,y,n}] of stage.bars.entries()){
     const ink=n<columns||depth>1||stage.lines>=3||row%2?0:1
     const half=(n-1)/2
     if(ms<160){
       for(let j=0;j<n;j++){
         const d=Math.floor(Math.abs(j-half)*10/n)
         const tileName=sweep[phase][d]
         if(tileName)stamp(tileName,px(x+j),py(y),ink,j>half)
       }
     }
     if(ms<126)continue
     const t=(ms-126)/124
     const mid=px(x+half),width=n*5
     for(const side of [-1,1])for(let i=0;i<3;i++){
       const a=mid+side*((.7-.22*i)*width+(12+i*3)*t)
       const b=py(y)-t*(22+i*11)+14*t*t
       const spark=['CROSS','STAR','GEM','FLECK','POINT','HALF'][Math.min(5,Math.floor(t*6)+i)]
       stamp(spark,a,b,i===1?1-ink:ink)
     }
   }
 }
 function water(t){
   rect(0,0,160,144,night)
   const width=columns*10
   rect(edge-2,10,width+4,124,'#4d728d')
   rect(edge-1,11,width+2,122,'#101934')
   for(let y=0;y<12;y++){
     if(y>4)rect(edge,py(y),width,10,['#14203d','#172641','#1c2a49','#20314e','#273b56','#142b49','#122340'][y-5])
     for(let x=0;x<columns;x++)rect(px(x)+4,py(y)+4,1,1,'#344464')
   }
   for(let i=0;i<23;i++)rect(edge+(i*31)%width,14+(i*47)%78,1,1,Math.sin(i+t*1.5)>.91?'#70859d':'#374765')
   for(const [x,w,h] of [[22,13,7],[42,19,9],[64,20,14],[81,12,8]])hill(x,111,w,h,'#17243d')
   for(let j=0;j<columns;j++){
     const x=px(j)+1,h=3+j*7%10
     rect(x,114-h,8,h,'#101d35')
     rect(x+2,116-h,2,1,j%2?'#755259':'#96704d')
     rect(x+2+Math.sin(t*1.3+j)*2,115+j*7%15,j%3+2,1,j%3?'#354564':'#544452')
   }
   for(let j=0;j<12;j++)rect(edge-3,py(j)+4,2,1,j%3?'#375068':sea)
   for(const x of [edge-2,edge+width-1])for(const y of [10,131])rect(x,y,3,3,gold)
 }
 function keeper(t,cheer){
   const x=112,y=119-Math.round(cheer*6+Math.sin(t*3)*.8)
   rect(x-3,132,8,2,night)
   rect(x-4,y+5,8,6,'#d8753d');rect(x-3,y+6,5,4,gold)
   for(const i of [-5,2])rect(x+i,y+11,4,2,'#bc7952')
   rect(x,y-9,1,4,gold);rect(x-1,y-10,3,3,cream)
   rect(x-6,y-5,13,10,gold);rect(x-8,y-2,17,5,'#f0933c')
   rect(x-5,y-4,11,8,'#ffda80');rect(x-5,y-3,10,6,night)
   for(const i of [-4,1]){
     if(cheer>.24){rect(x+i,y-1,3,1,sea);rect(x+i,y,1,1,sea);rect(x+i+2,y,1,1,sea)}
     else rect(x+i,y-1,2,Math.sin(t*2.2)>.977?1:3,sea)
   }
   rect(x-5,y+4,11,2,'#fe6143');rect(x+5,y+5,7,2,'#ff834c')
   rect(x+11,y+4+Math.sin(t*6),3,2,'#fe6143')
   for(const i of [-1,1])rect(x+i*6-1,y+6-cheer*5,3,3,gold)
 }
 function panel(s,t,replay,ms,depth,still){
   const inClear=s.chain&&ms>=0&&ms<s.chain*Bay.stageMs+360
   const cheer=inClear&&depth<s.chain?Math.sin(Math.PI*(ms%Bay.stageMs)/Bay.stageMs):0
   const points=inClear?s.impact.stages[Math.min(depth,s.chain-1)].points:0
   let score=s.score
   if(ms<0)score-=s.last+5+(s.legacy&&s.count===40?300:0)
   if(inClear){
     const prev=s.impact.stages[depth-1]?.points||0
     const roll=depth>=s.chain?1:Math.min(1,Math.max(0,(ms%Bay.stageMs-40)/156))
     score-=s.last-prev-Math.round((points-prev)*roll)
   }
   type(replay?'REPLAY':'SCORE',133,6,sea,1,true)
   const digits=String(score).padStart(4,'0')
   // Draw the counter on whole pixels. Five and six digits keep the same
   // height as four, with narrower strokes as the score grows.
   if(digits.length>6)type(digits,133,21,inClear?gold:cream,1,true)
   else{
     const w=digits.length===4?10:digits.length===5?9:7
     const left=133-Math.floor((digits.length*(w+1)-1)/2)
     for(let i=0;i<digits.length;i++){
       const glyph=glyphs[chars.indexOf(digits[i])]
       for(let y=0;y<7;y++)for(let x=0;x<w;x++){
         const col=Math.round(x*4/(w-1))
         if(glyph[y]&(16>>col))rect(left+i*(w+1)+x,18+y*2,1,2,inClear||y>4?gold:cream)
       }
     }
   }
   const promoted=!s.legacy&&s.t-s.promotedAt<50
   rect(109,37,48,2,'#374271')
   if(!s.legacy){
     const max=s.level===Bay.maxLevel
     const fill=max?48:Math.floor(score%Bay.perLevel*48/Bay.perLevel)
     rect(109,37,fill,2,max?gold:sea)
     if(fill>0)rect(108+fill,37,1,2,cream)
   }
   type(promoted?'LEVEL UP':'NEXT',133,44,promoted?gold:'#a6bedc',1,true)
   if(!s.legacy||s.count<39){
     const p=Bay.piece(s.count+1),xs=p.map(c=>c[0]),ys=p.map(c=>c[1])
     const a=128-(Math.max(...xs)+Math.min(...xs))*5.5,b=65-(Math.max(...ys)+Math.min(...ys))*5.5
     for(const [x,y,v] of p)tile(a+11*x,b+11*y,v)
   }else type('DAWN',133,64,gold,1,true)
   const combo=Math.min(s.chain,depth+1)
   const label=s.legacy?s.count+' / 40':'LEVEL '+String(s.level).padStart(2,'0')
   type(inClear&&!promoted?(combo>1?'CHAIN '+combo:'+'+points):label,133,87,inClear||promoted||s.level===Bay.maxLevel?gold:sea,1,true)
   shoreline(t,cheer,inClear,still)
 }
 function shoreline(t,cheer,inClear,still,cartridge=false){
   const start=cartridge?96:106
   ctx.save();ctx.beginPath();ctx.rect(start,98,160-start,46);ctx.clip()
   if(!cartridge)ctx.translate(5,0)
   for(const [i,c] of ['#111b39','#233858','#55496b','#af5b65','#de7956','#1d395c'].entries())rect(97,98+7*i,63,11,c)
   hill(109,132,20,11,'#3b3758');tower(145,135,t)
   hill(142,137,22,7,night);hill(102,139,27,10,'#111a32')
   for(let i=0;i<10;i++)rect(98+(i*23)%60+Math.sin(t+i)*2,137+i%6,3+i%5,1,i%3?'#3e6079':'#d97c51')
   keeper(t,cheer)
   if(!still&&inClear)for(let i=0;i<5;i++)star(99+i*8,106+Math.sin(t*6+i)*6,i%2?sea:gold,1)
   ctx.restore()
 }
 function play(s,t,replay,now,still){
   const hit=s.impact,ms=hit&&!still?Math.max(0,now-hit.at*Bay.tick)-hit.hit:Infinity
   const depth=Math.floor(ms/Bay.stageMs),stage=hit?.stages[depth]
   columns=s.width;edge=53-columns*5
   water(t)
   ctx.save();ctx.beginPath();ctx.rect(edge-1,11,columns*10+2,122);ctx.clip()
   if(ms<0)falling(hit,ms,s.grid)
   else if(stage)cascade(stage,ms%Bay.stageMs,depth+1)
   else for(let i=0;i<s.grid.length;i++)if(s.grid[i])tile(px(i%columns),py(Math.floor(i/columns)),s.grid[i])
   if(ms>=0&&ms<270)contact(hit,ms)
   ctx.restore()
   if(!s.finished&&(ms>=0||s.motion))active(s,now,still,!stage||s.motion||s.age>18)
   panel(s,t,replay,ms,depth,still)
 }
 function banner(top,bottom){
   rect(9,47,142,51,'#060c20');rect(9,47,142,1,gold);rect(9,97,142,1,gold)
   type(top,80,58,cream,2,true);type(bottom,80,81,sea,1,true)
 }
 function boot(ms){
   rect(0,0,160,144,'#08090c')
   if(ms<1660)return
   const f=Math.min(1,(ms-1660)/235)
   const h=Math.ceil(70*f*f)
   rect(1,71-h,158,2+2*h,sky)
   if(f<1){rect(2,71+h,156,1,sea);return}
   const t=ms-1895,x=80,y=Math.round(51-17*Math.exp(-t/140)*Math.cos(t/63))
   for(let j=0;j<11;j++)if(t>j*43)star((j*61+23)%156,(j*31+10)%135,j%2?gold:sea)
   rect(x-1,y-22,3,12,gold);rect(x-3,y-26,7,6,gold)
   rect(x-20,y-8,41,26,gold);rect(x-23,y,48,9,gold)
   rect(x-16,y-5,33,19,night)
   const eye=t<138||t>436&&t<515?1:6
   for(const a of [-10,6])rect(x+a,y+5-(eye>>1),5,eye,sea)
   rect(x-13,y+18,24,3,'#fa6b51');rect(x+10,y+20,11,4,'#fa6b51')
   for(let j=0;j<4;j++)if(t>100+70*j)type('SANS'[j],56+j*12,86,cream,2)
   for(let j=0;j<5;j++)if(t>390+47*j)type('COLOR'[j],66+j*6,107,['#f98198','#88a9ff','#a3e06b',gold,sea][j])
 }
 return (s,mode,t,best,replay,bootMs,now=0,still=false)=>{
   if(mode==='keeper'){rect(0,0,160,144,night);shoreline(t,s.cheer,!!s.cheer,false,true);return}
   if(mode==='skyline'){dusk(t);return}
   if(mode==='boot'){boot(bootMs);return}
   if(mode==='title'){title(t,s.startLevel);return}
   if(mode==='done'&&!still&&s.impact&&now-s.impact.at*Bay.tick<s.impact.hit+220+s.chain*Bay.stageMs){
     play(s,t,replay,now,still)
     return
   }
   if(mode==='done'){
     dusk(t,s.finished)
     const title=replay?'REPLAY':s.newBest?'NEW BEST':'BAY FULL'
     const etched=(label,x,y,c,n=1)=>{
       type(label,x+1,y+1,night,n,true);type(label,x,y,c,n,true)
     }
     const elapsed=now-(s.impact?.at||0)*Bay.tick-(s.impact?.hit||0)-220-s.chain*Bay.stageMs
     const f=still?1:Math.max(0,Math.min(1,elapsed/460))
     const points=String(Math.round(s.score*(1-(1-f)**3))).padStart(5,'0')
     const size=points.length>9?1:points.length>6?2:3
     for(const x of [39,121]){
       rect(x-7,10,15,1,'#845d52')
       star(x,10,s.newBest?gold:sea,Math.sin(t*6)>0?2:1)
     }
     etched(title,80,7,s.newBest?gold:sea)
     type(points,80,24,'#813c30',size,true)
     type(points,80,21,cream,size,true)
     if(s.newBest&&f===1)star(80+points.length*size*3,23+2*Math.sin(t*5),gold,2)
     const line=s.legacy?s.count+' / 40':'LV '+s.startLevel+'-'+s.level+'   '+s.count+' LOADS'
     etched(line,80,51,sea)
     etched(s.lines+' ROWS   '+s.lights+' LAMPS',80,63,cream)
     if(s.newBest){ctx.save();ctx.translate(-26,-14);keeper(t,.56+.44*Math.cos(t*4));ctx.restore()}
     type(replay?'START  BACK':'START  RETRY',80,123,cream,1,true)
     type('SELECT  TITLE',80,134,sea,1,true)
     return
   }
   play(s,t,replay,now,still)
   if(mode==='pause')banner('PAUSED','START PLAY  SELECT TITLE')
 }
}
