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
 function dusk(t){
   const shades=['#090f2b','#101e46','#172a54','#1a3861','#234976','#37547c','#59587a','#8b596b','#ca6b60','#f49968']
   shades.forEach((c,i)=>rect(0,10*i,160,10,c))
   for(let i=1;i<=58;i++){
     const x=(i*37)%160,y=(i*23+i*i)%82
     const k=Math.sin(t*2+i)
     if(k>.94&&i%3===0)star(x,y,cream)
     else rect(x,y,1,1,k>0?'#ffdf92':'#a5c4f1')
   }
   for(let h=-12;h<=12;h++){
     const w=Math.round(Math.sqrt(144-h*h))
     rect(127-w,26+h,w*2+1,1,'#ffda86')
   }
   rect(95,32,47,1,'#9c7790');rect(113,34,15,1,'#d88a6f')
   for(const [x,w,h] of [[5,30,15],[38,32,11],[88,32,14],[122,22,12],[155,27,23]])hill(x,100,w,h,'#593e61')
   rect(0,99,160,45,'#183559')
   for(let k=0;k<100;k++){
     const x=(k*57+Math.round(3*Math.sin(t+k)))%160,y=100+(k*k*3+7*k)%43
     rect(x,y,k%7+1,1,Math.abs(x-124)<9?(k%2?'#ffbe6d':'#d97760'):'#29547c')
   }
   tower(132,95,t)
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
   rect(0,119,160,25,night)
 }
 function title(t,best){
   dusk(t)
   for(const [word,x,y,n] of [['LANTERN',52,17,2],['BAY',53,37,4]]){
     type(word,x+2,y+3,'#101124',n,true)
     type(word,x,y+2,'#b44a35',n,true)
     type(word,x,y,word==='BAY'?gold:cream,n,true)
   }
   if(Math.sin(4*t)>-.5)star(98,14,cream,2)
   type('PRESS START',80,123,cream,1,true)
   type('BEST '+String(best).padStart(5,'0'),80,134,sea,1,true)
 }
 const tileColors=[null,[gold,'#c16428','#fff5a0'],['#69dcc1','#286d75','#b8ffdc'],['#9199fa','#494ba5','#cac6ff'],['#ff9183','#b44968','#ffd6a6'],['#6bb4ee','#325eaa','#b8ffff']]
 function tile(x,y,v,ghost=false){
   const [main,dark,light]=tileColors[v]
   if(ghost){
     ctx.globalAlpha=.63
     for(const a of [0,7])for(const b of [0,7])rect(x+a,y+b,3,3,main)
     rect(x+1,y+1,8,8,'#102235');ctx.globalAlpha=1
     return
   }
   rect(x,y,10,10,dark);rect(x,y,10,8,main);rect(x,y,9,1,light);rect(x,y,1,7,light)
   if(v===1){rect(x+1,y+1,8,8,'#f78a32');star(x+5,y+4,cream,3);rect(x+4,y+3,3,3,'#ffffec')}
   else{rect(x+2,y+2,6,1,dark);rect(x+2,y+3,1,4,dark);rect(x+6,y+4,1,2,light)}
 }
 function play(s,t,replay){
   rect(0,0,160,144,night);rect(3,4,91,135,'#346076');rect(4,5,89,133,'#0c1729')
   for(let y=0;y<Bay.H;y++)for(let x=0;x<Bay.W;x++){
     const v=s.grid[y*Bay.W+x]
     if(v)tile(5+x*11,6+y*11,v)
     else rect(9+x*11,10+y*11,1,1,'#304760')
   }
   if(!s.finished){
     for(const [x,y,v] of Bay.cells(s,s.x,Bay.floor(s)))tile(5+x*11,6+y*11,v,true)
     for(const [x,y,v] of Bay.cells(s))tile(5+x*11,6+y*11,v)
   }
   const age=s.t-s.flash
   if(s.fx.length&&age<17){
     ctx.globalAlpha=1-age/17
     for(const [x,y] of s.fx)star(10+11*x,11+11*y-age*.38,cream,Math.floor(1+age/4))
     ctx.globalAlpha=1
   }
   type(replay?'REPLAY':'SCORE',127,7,sea,1,true)
   type(String(s.score).padStart(5,'0'),127,18,cream,2,true)
   type('NEXT',127,40,'#b5c6e0',1,true)
   if(s.count+1<Bay.limit){
     const p=Bay.piece(s.count+1),xs=p.map(c=>c[0]),ys=p.map(c=>c[1])
     const a=121-(Math.max(...xs)+Math.min(...xs))*5.5,b=63-(Math.max(...ys)+Math.min(...ys))*5.5
     for(const [x,y,v] of p)tile(a+11*x,b+11*y,v)
   }else type('DAWN',127,62,gold,1,true)
   if(s.last&&age<45)type('+'+s.last,127,91,gold,1,true)
   else type(s.count+' / 40',127,91,'#aec5dc',1,true)
   ctx.save();ctx.beginPath();ctx.rect(97,99,63,45);ctx.clip()
   rect(97,100,63,44,sky);hill(109,139,22,13,'#36486d');tower(145,139,t);hill(141,141,23,7,night)
   rect(97,141,63,3,'#376b8b');rect(126+Math.sin(t)*5,142,14,1,gold)
   ctx.restore()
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
 return (s,mode,t,best,replay,bootMs)=>{
   if(mode==='boot'){boot(bootMs);return}
   if(mode==='title'){title(t,best);return}
   if(mode==='done'){
     dusk(t)
     type(replay?'REPLAY':s.finished==='full'?'BAY FULL':'DAYBREAK',80,18,cream,2,true)
     type(String(s.score).padStart(5,'0'),80,42,gold,3,true)
     type(s.lines+' ROWS / '+s.lights+' LIGHTS',80,75,cream,1,true)
     type(replay?'START / BACK':'START / AGAIN',80,123,cream,1,true)
     type('SELECT / SCORES',80,134,sea,1,true)
     return
   }
   play(s,t,replay)
   if(mode==='pause')banner('PAUSED','PRESS START')
 }
}
