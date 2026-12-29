/* Small, local experiments. Data in a report plate always stays separate from a simulation. */
;(()=>{
 const root=$('#demo')
 const T=tr, times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)), buttons=(a,label)=>'<div role="group" aria-label="'+label+'" class="picks">'+a.map(x=>'<button type="button">'+x+'</button>').join('')+'</div>'
 function select(g,fn,initial=0){
   const keys=all('button',g),pick=i=>{keys.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));fn(i)}
   keys.forEach((b,i)=>b.onclick=()=>pick(i));pick(initial)
 }
 const fader=(label,min,max,x,step=1)=>`<label class="scaleLine"><span>${label}</span><input type="range" step="${step}" min="${min}" max="${max}" value="${x}"><output></output></label>`
 const control=(el,fn,unit='')=>{
   const r=$('input',el)
   r.oninput=()=>{$('output',el).textContent=r.value+unit;fn(+r.value)}
   r.oninput()
 }
 function mount(id,html){
   const el=$('#'+id)
   el.hidden=false;el.innerHTML=html;return el
 }
 const note=s=>'<figcaption>'+s+'</figcaption>'
 const local=(dir,name)=>'assets/'+dir+'/'+name+'.webp'
 function photo(src,label,wh=''){return `<a href="${src}" class="zoom"><img loading="lazy" src="${src}" alt="${label}" ${wh}></a>`}
 if(slug==='jingy'){
   const faces=T(['Hello','Giggle','Lecture','Side-eye','Protest','Oh dear','Bravo'],['招呼','偷笑','讲道理','偷看','抗议','扶额','鼓掌'])
   const url=local('jingy','jingy-expressions')
   const n=mount('outfits',`<div class="expression"><a class="zoom" href="${url}" aria-label="${T('All 28 drawings','查看 28 张原画')}"><img width="1792" height="1024" alt="${T('Expression sheet','表情原画')}" src="${url}"></a><div><b></b>${buttons(T(['Fox','Café','Sakura','Headphones'],['狐面','女仆','樱花','耳机']),T('Outfit','装束'))}</div></div><div class="takes" role="group" aria-label="${T('Expressions','表情')}">${faces.map((f,i)=>`<button type="button" style="--u:${i*100/6}%" aria-label="${f}" title="${f}"></button>`).join('')}</div>`)
   select($('.picks',n),i=>n.style.setProperty('--v',i*100/3+'%'))
   select($('.takes',n),i=>{n.style.setProperty('--u',i*100/6+'%');$('b',n).textContent=faces[i]},3)
 }
 if(slug==='museum'){
   const bg=['summit','forest','isles','prism'],names=T(['Sunset','Forest','Isles','Prism'],['落日','森林','群岛','棱镜'])
   const n=mount('panorama',photo(local('museum',bg[0]),names[0],'width="2172" height="724"')+'<div class="filmstrip" role="group" aria-label="'+T('Backgrounds','背景图')+'">'+bg.map((v,i)=>`<button type="button"><img src="${local('museum',v)}" alt="" loading="lazy">${names[i]}</button>`).join('')+'</div>')
   select(n,i=>{const pic=$('a img',n);pic.alt=names[i];$('a',n).href=pic.src=local('museum',bg[i]);if(!reduce.matches)pic.animate([{opacity:.66},{opacity:1}],{duration:240})})
 }
 if(slug==='bindery'){
   const n=mount('contract',buttons(T(['Read chapter 10','Still building','Interrupted','Need EPUB'],['读第 10 话','制作中','中断了','想要 EPUB']),T('Request','请求'))+'<div class="receipt"><strong></strong><pre></pre><span></span></div>'+note(T('Starport · illustrative decisions from the skill contract','星港 · 按技能约定模拟的分支')))
   select(n,i=>{
     $('strong',n).textContent=['completed  /  PDF ✓','running  /  …','interrupted  /  plan ✓','completed  /  PDF ✓'][i]
     $('pre',n).textContent=['locate --job $job --chapter "第10话"','watch --job $job','resume --job $job','status --job $job'][i]
     $('.receipt span',n).textContent=T(['Volume 2, page 1 in the original split.','Watch the existing job.','Check the frozen plan before resuming.','The PDF is ready. The EPUB receipt is missing.'],['按最初的分册，第二册第 1 页。','跟着已有任务看进度。','核对锁定的原计划，按原参数续做。','只有 PDF 回执。还缺 EPUB 交付记录。'])[i]
   })
 }
 if(slug==='udp'||slug==='pixel'){
   const isPC=slug==='udp'
   const steps=isPC?[
    ['QUdpSocket','readyRead','RX',T('Read up to 1,024 datagrams per batch. A batch can cross a frame boundary.','每批最多 1,024 包，一批可以跨过帧尾。')],
    ['enqueue','DirectConnection','RX',T('Count packets under a mutex. Drop whole batches above 2,412.','收包线程内持锁计数，超过 2,412 包就整批淘汰。')],
    ['drain','QueuedConnection','PIPE',T('Schedule one wake-up. Take each batch under the lock, then release it to parse.','只投递一次唤醒。锁内取批，锁外解包。')],
    ['RGB565','AA → 400 → BB','PIPE',T('Consume rows in arrival order. Repair missing tail slots in sequence before parallel conversion.','按到达顺序写行。帧尾串行修补空位，然后并行做颜色转换。')],
    ['QImage','RGB888','PIPE',T('Keep the raw frame for inference. Flip, filter and draw boxes on a separate display buffer.','给推理保留原图。滤镜、翻转和检测框画在另一块显示缓冲上。')],
    ['GUI','16 ms','GUI',T('Only the last pending composite goes to the next repaint.','每轮绘制只取最后交到前端的那张合成图。')],
    ['YOLO','1 + 1','AI',T('Check the mailbox before copying raw pixels. Return boxes to the pipeline.','复制原图前先检查邮箱，算出的框送回流水线。')],
    ['Writer','6 frames','REC',T('Composite → BGR → encoder. The worker queue limit begins after delivery.','合成图转 BGR 再编码。六帧队列从录像线程收到图才开始算。')]
   ]:[
    ['OV6946','OV426 · DVP','PCLK',T('400 × 400 samples. One eight-bit Bayer value per site.','400 × 400，每个采样点只来一个 8 位 Bayer 值。')],
    ['RAW8','Bayer → RGB','PCLK',T('Choose the neighbours from row parity, column parity and mirror mode.','由行列奇偶和镜像设置选取邻居，补出 RGB。')],
    ['3 × Q16','400 → 640','200M',T('Three interpolators share the same geometry. Red supplies output validity.','三路分开插值，输出有效信号取自红路。')],
    ['AXI / DDR3','32 b · 640²','DDR',T('Write at 200 MHz, cross the DDR core clock, then read on the display clock.','200 MHz 写入侧，经 DDR 核心时钟，切回显示像素时钟读出。')],
    ['720p','DE → mask','PIX',T('The LCD requests data before the window mask. Check delivered pixels at the FIFO.','读取请求先于开窗遮罩。要在 FIFO 出口数实际交付的点。')],
    [T('Bilateral','双边滤波'),'3 × 3','PIX',T('Nine normalised weights per colour. The divider keeps ten fractional bits.','每个通道归一化九个权重，除法保留十位小数。')],
    [T('Sharpen','锐化'),'5C − N₄','PIX',T('Four axial neighbours, signed subtraction and saturation to eight bits.','减去四邻域，在有符号域计算，最后限幅到八位。')],
    ['HDMI','RGB888','TMDS',T('Delayed VS, HS and DE accompany RGB. The serializer uses five times the pixel clock.','延迟后的 VS、HS、DE 跟随 RGB，串行器使用五倍像素时钟。')],
    ['UDP','565 → FIFO','ETH',T('Pack 16 bits, read bytes across the FIFO and reconcile the row size with the PC.','按 16 位打包，FIFO 另一头按字节读出。行宽还要与电脑端核对。')]
   ]
   const card=([a,b,d],i)=>`<button type="button"><small>${d}</small><b>${a}</b><span>${b}</span></button>`
   const lanes=isPC?[2,3,3]:[3,2,2,2]
   let pos=0
   const n=mount('pipeline',`<div class="schematic ${isPC?'pc':'fpga'}"><div class="indexTitle">${isPC?'UDP VISION':'FPGA_TEST'}<i>${T('Trace a stage','点选节点')}</i></div><div class="circuit">${lanes.map((size,i)=>{const cards=times(size,()=>{const j=pos++;return card(steps[j],j)});return `<div class="route ${i===lanes.length-1?'split':''}" style="--nodes:${size}">${cards.join('')}</div>`}).join('')}</div><div class="readout" aria-live="polite"></div></div>`)
   select(n,i=>{$('.readout',n).textContent=steps[i][3]},isPC?1:3)
 }
 if(slug==='udp'){
   const n=mount('queue','<div class="packetStack"></div>'+fader(T('Third batch','第三批'),1,1024,365)+'<div class="verdict" aria-live="polite"></div>'+note(T('Worked example · queue starts with two batches of 1,024 · no drain during arrival','排队推演 · 已有两个满批，期间没有出队')))
   control(n,x=>{
     const evict=x>364
     $('.packetStack',n).innerHTML=[1024,1024,x].map((v,i)=>`<span class="${evict&&!i?'out':''}" style="width:${v/30.72}%">${v>260?v:''}</span>`).join('')
     $('.verdict',n).textContent=evict?(2048+x)+' − 1,024 = '+(1024+x)+T(' left · wait for AA',' 包 · 等待 AA 帧头'):(2048+x)+T(' / 2,412 · keep parsing',' / 2,412 包 · 接着解析')
   })
 }
 if(slug==='pixel'){
   const n=mount('kernel','<div class="convolve"><div></div><span>→</span><strong></strong></div>'+buttons(T(['Bright edge','Flat field','Dark edge'],['亮边','平坦区','暗边']),T('Patch','邻域'))+fader(T('Centre','中心值'),0,255,170)+'<div class="verdict"></div>'+note(T('Laplacian stage · one channel, interior pixel','拉普拉斯锐化 · 单通道内部像素')))
   const values=[40,80,80,40,0,130,40,80,80],r=$('input',n)
   control(n,x=>{
     values[4]=x
     const neighbours=values[1]+values[3]+values[5]+values[7],v=5*x-neighbours,y=Math.min(255,Math.max(0,v))
     const shade=k=>'background:rgb('+[k,k,k].join(',')+');color:'+(k>133?'#111':'white')
     $('.convolve div',n).innerHTML=values.map((v,i)=>`<span style="${shade(v)}">${i%2||i===4?v:''}</span>`).join('')
     const result=$('.convolve strong',n);result.textContent=y;result.style.cssText=shade(y)
     $('.verdict',n).textContent='5 × '+x+' − '+neighbours+' = '+v+'  →  '+y
   })
   select($('.picks',n),i=>{values.splice(0,9,...[[40,80,80,40,170,130,40,80,80],Array(9).fill(128),[125,180,180,125,40,220,125,180,180]][i]);r.value=values[4];r.oninput()})
 }

 if(slug==='ecg'){
   root.innerHTML=`<div class="indexTitle">125 Hz · 10 s<i>${T('Synthetic ECG','合成心电示例')}</i></div><div class="traces"></div>`+buttons(T(['Clean','Burst','Baseline drift'],['干净波形','短噪声','基线漂移']),T('Signal','信号'))+fader(T('Position','位置'),.5,9.5,6.2,.1)+note(T('Window-normalised signal · absolute high-pass detail averaged over 31 and 125 samples. No classifier is running.','窗内归一化波形与去基线残差的绝对值均线。这里演示特征提取，未运行分类器。'))
   const mean=(a,w)=>{
     let s=0
     const pref=[0,...a.map(x=>s+=x)],r=(w-1)/2
     return a.map((_,i)=>{let l=Math.max(0,i-r),h=Math.min(a.length,i+r+1);return(pref[h]-pref[l])/(h-l)})
   }
   const g=(x,w)=>Math.exp(-.5*(x/w)**2),cycle=.83
   let kind=1
   const x=times(1250,i=>i/125)
   const base=x.map(t=>{
     const a=(t+.12)%cycle
     return .09*g(a-.16,.028)-.16*g(a-.28,.012)+g(a-.31,.011)-.27*g(a-.343,.015)+.22*g(a-.56,.055)+.028*Math.sin(t*3)
   })
   function draw(pos){
     const raw=base.map((v,i)=>v+(kind===1?.38*g(x[i]-pos,.14)*(Math.cos(i*1.53)+Math.sin(i*2.45)):kind===2?.52*g(x[i]-pos,.65):0))
     const sorted=[...raw].sort((a,b)=>a-b),z=raw.map(v=>(v-sorted[625])/((sorted[937]-sorted[312])/1.349+1e-8))
     const hp=mean(z,251).map((b,i)=>Math.abs(z[i]-b))
     const tracks=[z,mean(hp,31),mean(hp,125)]
     const dx=640/1250
     const lines=tracks.map((v,k)=>{
       const height=[94,213,293][k],scale=[4.4,17,17][k]
       return `<path fill="none" stroke="${['#eee9d3','#8bdfcf','#fbc472'][k]}" stroke-width="1.7" d="M${v.map((y,j)=>(dx*j).toFixed(1)+','+(height-scale*y).toFixed(1)).join('L')}"/><text x="6" y="${[24,147,243][k]}">${['z','B₃₁','B₁₂₅'][k]}</text>`
     }).join('')
     $('.traces',root).innerHTML=`<svg viewBox="0 0 640 335" role="img" aria-label="${T('ECG with fast and slow detail tracks','心电、快速细节和慢速细节')}"><defs><pattern id="sq" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 16V0H16" stroke="#263940" fill="none"/></pattern></defs><rect width="640" height="306" fill="url(#sq)"/>${times(5,i=>`<path d="M${160*i} 0v306" stroke="#435661"/><text text-anchor="${i?i===4?'end':'middle':'start'}" x="${160*i}" y="330">${i*2.5}s</text>`).join('')}<rect x="${pos*64-15}" width="30" height="306" fill="#f3ac56" opacity=".13"/>${lines}</svg>`
   }
   control(root,draw,' s')
   select($('.picks',root),i=>{kind=i;draw(+$('input',root).value)},1)
 }
 if(slug==='mri'){
   // Decoded frames from slides 17, 19 and 5. Keep paired frames on the same setting.
   const frame=(id,index,label,size)=>photo(local('mri',id+'-'+index),label,size)
   function change(a,name,i,description){
     const image=$('img',a);image.alt=description
     a.href=image.src=local('mri',name+'-'+i)
   }
   root.innerHTML='<div class="indexTitle">Coil 5<i>'+T('From slide 17','答辩第 17 页')+'</i></div><div class="duet">'+frame('spectrum',3,T('Frequency response','频谱响应'),'width="1305" height="757"')+frame('coil5',3,T('Coil five','第 5 路线圈'),'width="780" height="780"')+'</div><div class="params">'+buttons(['D₀ = 40','D₀ = 80'],T('Radius','半径'))+buttons(['n = 2','n = 4','n = 8'],T('Order','阶数'))+'</div>'+note(T('Six matched frames from the original animations. Select a panel to enlarge it.','从两段原始动画里抽出六组对应帧。点图可以放大。'))
   let radius=1,order=0
   function display(){
     const i=3*radius+order, suffix=' · D₀ = '+[40,80][radius]+' · n = '+[2,4,8][order]
     const [left,right]=all('.duet a',root)
     change(left,'spectrum',i,T('Frequency response','频率响应')+suffix)
     change(right,'coil5',i,T('Coil five','第 5 路线圈')+suffix)
   }
   const [cutoffs,orders]=all('.params .picks',root)
   select(cutoffs,i=>{radius=i;display()},1)
   select(orders,i=>{order=i;display()})
   const names=T(['Full view','Find the patch','Enlarge'],['全图','标出位置','放大细节'])
   const roi=mount('roi',frame('combined',2,names[2],'width="1280" height="400"')+buttons(names,T('View','视野'))+note(T('Slide 19 · Original, bilateral on all coils, then a different filter for each coil.','答辩第 19 页 · 原始合成、全双边、分路处理。')))
   select(roi,i=>change($('a',roi),'combined',i,names[i]),2)
   const ct=mount('ctviews','<div class="ctPair">'+frame('backproject',2,'FBP','width="680" height="316"')+frame('iteration',2,'GD','width="680" height="316"')+'</div>'+buttons(['I₀ = 10²','I₀ = 10³','I₀ = 10⁵'],T('Incident intensity','初始光子数'))+'<div class="metrics"></div>'+note(T('Slide 5 · PSNR in dB from the report appendix. Each row goes from 20 to 360 views.','答辩第 5 页 · PSNR 取自报告附表，单位 dB。每行从左至右依次为 20、90、360 个角度。')))
   const values=[[[5.081,5.249,5.569],[10.073,10.472,10.922]],[[5.365,6.003,7.251],[12.093,11.990,13.158]],[[10.327,16.323,21.970],[22.218,19.415,23.225]]]
   select(ct,i=>{
     const [a,b]=all('.ctPair a',ct)
     change(a,'backproject',i,'FBP · I₀ = '+[100,1000,100000][i])
     change(b,'iteration',i,'GD · I₀ = '+[100,1000,100000][i])
     $('.metrics',ct).innerHTML='<table><thead><tr><th>PSNR</th><th>20</th><th>90</th><th>360</th></tr></thead><tbody>'+values[i].map((v,k)=>'<tr><th scope="row">'+['FBP','GD'][k]+'</th>'+v.map(x=>'<td>'+x.toFixed(3)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
   },2)
   const grating=mount('grating','')
   grating.innerHTML=`<div class="indexTitle">H(D) · n = 2<i>${T('Synthetic gratings','合成条纹')}</i></div><canvas width="1024" height="356" aria-label="${T('Unfiltered stripes, frequency mask and filtered stripes','原始条纹、频域掩膜、滤波后条纹')}"></canvas><div class="triptych"><span>${T('Input','输入')}</span><span>k · H</span><span>${T('Filtered','滤波结果')}</span></div>`+buttons(['D = 40','D = 80','D = 160'],T('Stripe frequency','条纹频率'))+fader(T('Cutoff D₀','截止半径 D₀'),20,200,80,5)+'<div class="verdict"></div>'+note(T('A magnified patch of three cosines on a 512 × 512 grid. Gold dots mark the variable frequency pair.','512 × 512 网格上三组余弦的局部放大。金点标出可调条纹的一对频率。'))
   const ctx=$('canvas',grating).getContext('2d'),side=340,mask=ctx.createImageData(side,side)
   let freq=80
   const draw=cut=>{
     const gain=d=>1/(1+(d/cut)**4)
     for(let y=0;y<side;y++)for(let x=0;x<side;x++){
       const v=gain(Math.hypot(x-170,y-170)*512/side)*205,o=(y*side+x)*4
       mask.data.set([v*.72+10,v+16,v+22,255],o)
     }
     ctx.putImageData(mask,342,8)
     for(const sign of [-1,1]){
       ctx.beginPath();ctx.fillStyle='#ffb449';ctx.arc(512+sign*freq*side/512,178,6,0,Math.PI*2);ctx.fill()
     }
     for(const offset of [0,684]){
       const a=ctx.createImageData(68,68),amp=d=>offset?gain(d):1,w=Math.PI/256
       for(let y=0;y<68;y++)for(let x=0;x<68;x++){
         const v=123+48*amp(5)*Math.cos(w*(3*x+4*y))+29*amp(25)*Math.cos(w*(15*x-20*y))+54*amp(freq)*Math.cos(w*freq*x)
         a.data.set([v,v,v,255],(y*68+x)*4)
       }
       const sample=document.createElement('canvas');sample.width=sample.height=68;sample.getContext('2d').putImageData(a,0,0);ctx.drawImage(sample,offset,8,side,side)
     }
     $('.verdict',grating).textContent='H('+freq+') = '+gain(freq).toFixed(4)+'   ·   '+(gain(freq)*100).toFixed(1)+'% '+T('amplitude','振幅保留')
   }
   control(grating,draw)
   select($('.picks',grating),i=>{freq=[40,80,160][i];draw(+$('input',grating).value)},1)
 }
 if(slug==='pi'){
   root.innerHTML=`<div class="indexTitle">Pi · asyncio<i>${T('Simulated clock','模拟时钟')}</i></div><div class="events"></div>`+buttons(T(['Parallel','Sequential'],['并行','串行']),T('Tool execution','调度方式'))+fader(T('Send “wait”','发出「等等」'),0,1100,150,10)+'<div class="verdict"></div>'+note(T('Two successful reads, no cancellation. A steering poll is shown at the end of this batch.','两次读取都成功，期间没有取消。竖虚线表示本轮末尾读取消息的时机。'))
   let serial=false
   const draw=time=>{
     const gate=serial?900:800,seen=time<gate
     $('.events',root).innerHTML=`<div class="timeline"><div style="width:72.727%">A　800 ms</div><div style="width:9.09%;margin-left:${serial?72.727:0}%">B</div><i style="left:${gate/11}%"></i><b style="left:${time/11}%"></b></div><div class="scoreline"><span>${T('Tool end','完成顺序')}</span>${serial?'A → B':'B → A'}</div><div class="scoreline"><span>${T('Context','写回顺序')}</span>A → B ${seen?'→ “'+T('wait','等等')+'”':''}</div>`
     $('.verdict',root).textContent=T('Poll at ','读取时刻 ')+gate+' ms · '+(time===gate?T('A race at the boundary','同一时刻，取决于事件顺序'):seen?T('Next call sees it','下一轮能读到'):T('Already sent to model','已经发给模型，等下次轮询'))
   }
   control(root,draw,' ms')
   select($('.picks',root),i=>{serial=!!i;draw(+$('input',root).value)})
 }
 if(location.hash==='#demo'||location.hash==='#bench')$(location.hash)?.scrollIntoView({block:'start',behavior:'instant'})
})()
