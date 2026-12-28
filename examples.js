/* In-article figures. The captures in build.py work without scripts. */
;(()=>{
 const fig=$('[data-study]')
 function annotate(){
   if(!window.RoughNotation)return
   for(const n of all('[data-pencil],.pencilNote')){
     const note=RoughNotation.annotate(n,{type:n.dataset.pencil||'underline',color:n.dataset.ink||'#f4ba62',padding:3,iterations:2,strokeWidth:1.6,animationDuration:620,animate:!reduce.matches})
     const watch=new IntersectionObserver(entries=>{
       if(entries.some(e=>e.isIntersecting)){note.show();watch.disconnect()}
     },{threshold:.4})
     watch.observe(n)
   }
 }
 if(!fig){document.fonts.ready.then(annotate);return}
 const mint='#87dbce',sand='#ffcc80',ink='#f6edda',slate='#9caebd',grid='#435563'
 const plot=(w,h,title,marks,extra='')=>'<svg class="chart '+extra+'" role="img" aria-label="'+title+'" viewBox="0 0 '+w+' '+h+'"><title>'+title+'</title>'+marks+'</svg>'
 const path=(d,stroke=grid,width=1,attrs='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" '+attrs+'/>'
 const dot=(x,y,r,color,filled=true)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+color+'" stroke-width="2.1" fill="'+(filled?color:'#0c1117')+'"/>'
 const label=(x,y,s,color=slate,anchor='middle',cl='')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+anchor+'" class="'+cl+'">'+s+'</text>'
 const rule=(x,y,a,b)=>path('M'+x+' '+y+'L'+a+' '+b,grid,1,'stroke-dasharray="2 5"')
 const cap=s=>'<figcaption>'+s+'</figcaption>'
 const head=s=>'<div class="chartTitle">'+s+'</div>'
 const range=n=>Array.from({length:n},(_,i)=>i)
 const group=(x,y,marks)=>'<g transform="translate('+x+' '+y+')">'+marks+'</g>'
 const image=(name,x,y,w,h)=>'<image href="assets/'+name+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice"/>'
 const table=(headings,rows)=>'<table><thead><tr>'+headings.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 // Redraw just the axes when the available column changes, including narrow split views.
 function draw(render){
   const region=el('div','plate');fig.append(region)
   let last
   function update(){
     const w=Math.max(310,Math.round(region.getBoundingClientRect().width))
     if(last===w)return
     last=w;region.innerHTML=render(w)
   }
   update();new ResizeObserver(update).observe(region)
 }
 const show={
  prefix(){
   // reports/2026-05-09-vllm-awq-marlin-prefix-cache-blocks.md · 16, sha256, 1024 tokens.
   const unique=tr('Distinct','独立前缀'),shared=tr('Shared','共用前缀')
   const title=tr('Time to first token','首个 token 的等待时间')
   fig.innerHTML=head(title+' <span>ms</span>')+'<div class="legend"><span>●　'+shared+'</span><span>○　'+unique+'</span></div>'
   draw(w=>{
     const x=v=>49+(w-76)*v/700
     let marks=[0,100,200,300,400,500,600,700].map(t=>rule(x(t),11,x(t),171)+label(x(t),192,t)).join('')
     for(const [metric,y,a,b] of [['p50',49,54.50,486.20],['p95',133,64.48,664.79]]){
       marks+=label(0,y+5,metric,ink,'start','strong')
        +path('M'+x(a)+' '+y+'H'+x(b),'#718792',1.6)
        +dot(x(a),y,5.7,mint)+dot(x(b),y,6,sand,false)
        +label(x(a),y-15,a.toFixed(2),mint,'middle','value')
        +label(Math.min(x(b),w-30),y-15,b.toFixed(2),sand,'middle','value')
     }
     const c=(x(54.50)+x(486.2))/2
     marks+=label(c,78,'−431.70 ms',ink,'middle','hand')
     return plot(w,204,tr('Median and 95th percentile, shared versus distinct prompts, milliseconds','两组请求的中位数和第 95 百分位，毫秒'),marks)
   })
   fig.insertAdjacentHTML('beforeend',table(['',shared,unique],[
     [tr('Total prefill (s)','累计预填充 (s)'),'0.4665','5.0183'],
     [tr('Output (tok/s)','输出 (tok/s)'),'33.53','22.57']])+cap(tr('10 requests per run · 16 tokens per block · RTX 4070 Laptop','每组 10 次请求，每块 16 个 token，RTX 4070 Laptop')))
  },
  threads(){
   // thread_scaling.txt. Seven measured runs after warmup in each column, in ms.
   const observations=[
    [1,[66.835936,66.823806,66.834901,66.826474,66.830807,66.824433,66.823692]],
    [2,[36.964468,36.961236,37.030653,36.918103,36.949405,36.936633,36.901568]],
    [4,[21.745234,21.62024,21.719356,21.740903,21.760593,21.731237,21.7187]],
    [16,[11.084686,10.920569,10.999190,11.001078,11.064525,11.059419,11.115644]],
    [32,[10.696978,10.665043,10.589607,10.652454,10.702443,10.702745,10.786678]]
   ]
   const median=a=>[...a].sort((a,b)=>a-b)[3]
   fig.innerHTML=head(tr('Cholesky factorisation','Cholesky 分解用时')+' <span>ms</span>')
   draw(w=>{
    const x=n=>46+Math.log2(n)*(w-83)/5,y=t=>227-2.85*t
    let marks=[0,20,40,60].map(t=>rule(32,y(t),w-5,y(t))+label(21,y(t)+4,t)).join('')
    marks+=path('M'+observations.map(([n,values])=>x(n)+' '+y(median(values))).join('L'),mint,2)
    observations.forEach(([n,values])=>{
      const t=median(values)
      marks+=dot(x(n),y(t),4.7,mint)+label(x(n),y(t)-13,t.toFixed(2),ink,'middle','value')+label(x(n),249,n)
    })
    marks+=label(w/2,274,tr('Threads','线程数'),ink)
    const detailWidth=Math.min(w*.5,290),dx=w-detailWidth-4
    const detailY=t=>132-(t-10.5)*135
    let detail=label(0,14,tr('Last two settings','末两组放大'),sand,'start','strong')
    for(const t of [10.6,11,11.2])detail+=label(0,detailY(t)+4,t.toFixed(1),slate,'start')+rule(34,detailY(t),detailWidth,detailY(t))
    observations.slice(-2).forEach(([n,a],i)=>{
      const cx=40+(detailWidth-40)*(.25+.5*i)
      detail+=label(cx,149,n,ink)
      a.forEach((v,j)=>detail+=dot(cx+(j-3)*Math.min(6,detailWidth/34),detailY(v),1.9,mint))
      detail+=path('M'+(cx-21)+' '+detailY(median(a))+'h42',sand,2)
    })
    return plot(w,282,tr('Median time by thread count. The inset shows every run at 16 and 32 threads.','每档耗时的中位数，右上角为 16 和 32 线程每次实测。'),marks+group(dx,3,detail))
   })
   fig.insertAdjacentHTML('beforeend',cap(tr('Median of seven runs. Inset dots are individual runs, gold lines mark the medians.','每档七次取中位数。右上图每个点对应一次运行，金线为中位数。'))+
   '<details><summary>'+tr('All 35 measurements','查看 35 次原始计时')+'</summary>'+table([tr('Run','轮次'),...observations.map(v=>v[0])],range(7).map(i=>[i+1,...observations.map(d=>d[1][i].toFixed(6))]))+'</details>')
  },
  pixel(){
   // Illustrative Bayer tile only. Sensor phase and board alignment remain unverified.
   const colour=['#e69777','#89d6a5','#89d6a5','#839edb']
   draw(w=>{
     const stacked=w<495
     const left=stacked?w:w*.34,step=Math.min(25,left/7),tw=step*6,tx=(left-tw)/2
     const right=stacked?w:w-left-14,frameW=right-8,frameH=frameW*9/16,side=frameW/2
     const center=stacked?tw+112+frameH/2:Math.max(tw,frameH)/2+60
     const fy=center-frameH/2
     let mosaic=''
     for(let j=0;j<6;j++)for(let i=0;i<6;i++){
       const c=j%2*2+i%2
       mosaic+=group(i*step,j*step,'<rect width="'+(step-1.5)+'" height="'+(step-1.5)+'" fill="'+colour[c]+'"/>'+label((step-1)/2,step*.68,'RGGB'[c],'#0c1c20','middle','letter'))
     }
     const ty=stacked?29:center-tw/2
     let marks=group(tx,ty,mosaic)+label(left/2,ty-13,'RAW8',ink,'middle','strong')+label(left/2,ty+tw+21,'400 × 400',sand,'middle','value')
     if(!stacked)marks+=path('M'+(left-2)+' '+center+'h17m-6 -5l6 5 -6 5',sand,1.6)
     const x=frameW/4,y=(frameH-side)/2
     let scope='<defs><pattern id="reticle" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0 H0 V18" stroke="#273745" fill="none"/></pattern></defs>'
     scope+='<rect width="'+frameW+'" height="'+frameH+'" fill="url(#reticle)" stroke="#7b909e"/>'
     scope+=label(frameW/2,-14,'1280 × 720  /  HDMI',ink,'middle','strong')+image('photos/11.jpg',x,y,side,side)
     for(const a of [x,x+side])for(const b of [y,y+side])
       scope+=path('M'+a+' '+(b+(b===y?13:-13))+'V'+b+'h'+(a===x?13:-13),sand,2.4)
     scope+=path('M'+x+' '+(frameH+6)+'v8M'+x+' '+(frameH+10)+'h'+side+'m0 -4v8',mint,1.3)
     scope+=label(frameW/2,frameH+32,'640 × 640   RGB',mint,'middle','value')
     scope+=path('M'+(x-12)+' '+(frameH/2)+'h24M'+(x+side-12)+' '+(frameH/2)+'h24',sand,1)
     marks+=group(stacked?4:left+18,fy,scope)
     return plot(w,fy+frameH+44,tr('A Bayer tile and a 640 pixel square inside a 720p raster.','拜耳采样局部示意和 720p 有效区内的 640 像素方窗。'),marks)
   })
   fig.insertAdjacentHTML('beforeend',cap(tr('Bayer detail and a centred window drawn to scale. The mountain comes from my film roll. Board alignment still needs testing.','拜耳采样局部示意。用相册里的山峰演示按比例居中的窗口，实际位置仍待上板校准。')))
  },
  switch(){
   fig.innerHTML=head(tr('Who owns the port?','端口什么时候释放？'))
   draw(w=>{
    const x=i=>64+i*(w-72)/6,period=x(1)-x(0),edge=x(4)
    let marks='<rect x="'+x(1)+'" y="12" width="'+(edge-x(1))+'" height="169" fill="#f0bf7210"/>'
    for(let i=0;i<7;i++)marks+=rule(x(i),10,x(i),184)
    const signals=[['CLK',null],['VALID',[0,1,1,1,1,0]],['READY',[0,0,0,1,1,1]],['LAST',[0,1,1,1,1,0]]]
    signals.forEach(([name,a],i)=>{
      const y=24+i*43
      let d='M'+x(0)+' '+(y+10)
      if(i===0)for(let k=0;k<6;k++)d+='v-19h'+period/2+'v19h'+period/2
      else a.forEach((v,j)=>{d+='V'+(y+10-19*v)+'H'+x(j+1)})
      marks+=label(0,y+5,name,i===2?sand:ink,'start','strong')+path(d,i===2?sand:i===0?slate:mint,i?2.2:1.4)
    })
    marks+=path('M'+edge+' 5v179',ink,1.4,'stroke-dasharray="4 3"')+path('M'+(edge-5)+' 177l5 8 5 -8',ink,1.5)
    marks+=label(x(2),208,tr('held','保持'),sand,'middle','hand')+label(edge+10,208,tr('accepted','接收'),mint,'middle','hand')
    return plot(w,222,tr('Illustrative clock trace, VALID and LAST remain high until a rising edge with READY.','示意时序，最后一拍等到 READY 为高的上升沿。'),marks)
   })
   fig.insertAdjacentHTML('beforeend',cap(tr('Illustrative timing. The marked rising edge samples VALID, READY and LAST high together.','时序示意。标记的上升沿同时采到三个高电平，才允许释放端口。')))
  },
  udp(){
   const input=tr('Source','发送图像'),output=tr('Reassembled','重组结果')
   fig.innerHTML='<div class="strip-pair"></div><label class="drop">'+tr('Omit strip','抽掉第')+' <output>3</output>'+tr('','条')+'<input type="range" min="1" max="6" value="3"></label>'+cap(tr('Six enlarged strips from the receiver’s test image. The empty space ends up at the bottom.','把工程参考图放大为六条看，丢失的位置改变，末尾总要补齐。'))
   const ctrl=$('input',fig)
   ctrl.oninput=()=>{
    let lost=+ctrl.value-1
    $('output',fig).value=ctrl.value
    $('.strip-pair',fig).innerHTML=[input,output].map((title,i)=>{
     let order=range(6)
     if(i){order.splice(lost,1);order.push(-1)}
     return '<div><b>'+title+'</b><ol>'+order.map((n,j)=>'<li class="'+(n<0?'blank':!i&&j===lost?'removed':i&&j!==n?'shift':'')+'"><span>'+(n<0?'—':n+1)+'</span>'+(n<0?'':'<img src="assets/udp/demo_reference.png" alt="" style="top:'+(-100*n)+'%;--y:'+(100*n/6)+'%">')+'</li>').join('')+'</ol></div>'
    }).join('')
   }
   ctrl.oninput()
  },
  annual(){
   fig.innerHTML='<div class="proofName"><s>澄川装贝</s><span>→</span><b>澄川装<span data-pencil="circle">备</span></b></div>'+
    '<div class="cutting"><div><strong>澄川装备　2024 年年度报告</strong><span>02</span></div><small>财务摘要　单位：万元</small>'+
    table(['项目','本期金额','上期金额'],[['营业收入','<b data-pencil="underline" data-ink="#cf5e33">1200</b>','1000']])+'</div>'+
    cap(tr('Reconstructed from the fictional report in scripts/demo_offline.py. Check the company name before using page 2.','按离线脚本中的虚构年报重排。确认公司名称后才进入第 2 页。'))
  },
  fold(){
   fig.innerHTML='<div class="diff"><div class="line42"><span>42</span><s>if ready: return</s><em>'+tr('read','已读')+'</em></div>'+
    '<div class="line42"><span>42</span><b>if ready: send()</b><em>'+tr('edited','已修改')+'</em></div>'+
    '<div class="arrowNote">'+tr('Read 42 again.','第 42 行，重读。')+'<svg viewBox="0 0 90 63" aria-hidden="true"><path d="M80 50 Q29 64 9 6 M7 23 L9 5 L26 14"/></svg></div></div>'+
    cap(tr('Example edit. A note taken before the edit now points to the old file.','示意改动。第一次读取的记录对应的是旧文件。'))
   const old=$('.line42 s',fig)
   old.dataset.pencil='strike-through';old.dataset.ink='#e89a79'
  },
  brick(){
   const rows=[
     [tr('Fri','周五'),tr('New border','换了边框'),tr('Level 6','第 6 关')],
     [tr('Sat','周六'),tr('New border','新边框'),tr('Level 7','第 7 关')],
     [tr('Sun','周日'),tr('Original border','原来的边框'),'<b data-pencil="circle">'+tr('Level 7','第 7 关')+'</b>']]
   fig.innerHTML='<div class="weekend"><div class="brickFace" aria-hidden="true"><div class="lcd"><img src="assets/museum/the-dock.svg" alt=""></div><i></i><u></u><s></s></div>'+
    '<div>'+table(['',tr('Display','画面'),tr('Save','存档')],rows)+'<span class="pencilNote">'+tr('Keep Saturday’s save.','留下周六的存档。')+'</span></div></div>'+
    cap(tr('A weekend sketched in the margin. Only the display settings roll back.','周末示意。恢复清单里的显示设置，进度留在第七关。'))
  },
  bindery(){
   const chapters=[1,2,10]
   const make=(i)=>'<div class="bound v'+i+'"><b>'+tr('Vol. ','第 ')+['I','II'][i]+tr('',' 册')+'</b><div>'+range(i?3:6).map(j=>'<i style="--p:'+j+'">'+(j+1)+'</i>').join('')+'</div></div>'
   fig.innerHTML='<div class="chapters" role="group" aria-label="'+tr('Choose a chapter','选择章节')+'">'+chapters.map(n=>'<button>'+tr('Ch. ','第 ')+n+tr('',' 话')+'</button>').join('')+'</div><div class="boundPair">'+make(0)+make(1)+'</div><output class="pencilNote"></output>'+cap(tr('Star Harbour · nine pages in two volumes','《星港》样书 · 九页，两册'))
   const buttons=all('button',fig)
   buttons.forEach((b,n)=>b.onclick=()=>{
    buttons.forEach((other,i)=>other.setAttribute('aria-pressed',n===i))
    all('.bound i',fig).forEach((p,i)=>p.classList.toggle('ribbon',i===n*3))
    $('output',fig).value=tr('Open vol. '+(n===2?'II':'I')+' at page '+(n===1?4:1),'翻到第'+(n===2?'二':'一')+'册，第 '+(n===1?4:1)+' 页')
   })
   buttons[2].click()
  },
  coop(){
   const handheld=path('M-48 -19 Q-47 -32 -35 -32 H35 Q47 -32 48 -19 L51 17 Q49 30 40 30 Q33 29 27 21 H-27 Q-47 43 -51 18 Z',sand,2.2)+path('M-24 -22 H24 V13 H-24Z M-42 -6 H-30 M-36 -12 V0',sand,2)+dot(35,-4,2,sand)+dot(40,-12,2,sand)
   const laptop=path('M-43 19 V-29 Q-43 -35 -35 -35 H35 Q43 -35 43 -29 V19 L52 28 H-52 L-43 19 H43 M-15 22 H15',mint,2.2)+path('M-14 -11l-7 7 7 6 M-6 3H9',mint,2)
   const arrow=(x,y,d,col)=>path('M'+x+' '+y+'q'+(d/2)+' -9 '+d+' -1m'+(d<0?8:-8)+' -6 l'+(d<0?-8:8)+' 6 '+(d<0?9:-9)+' 5',col,1.9)
   draw(w=>{
     const l=58,r=w-58,dx=r-l-117
     return plot(w,179,tr('Handheld sends its address, PC returns Phone.zip.','掌机发地址，电脑把 Phone.zip 传回。'),
      group(l,82,handheld)+group(r,82,laptop)+label(l,143,'GameHub',ink,'middle','strong')+label(r,143,'Windows',ink,'middle','strong')
      +arrow(l+59,63,dx,sand)+label(w/2,40,'IPv4',sand,'middle','hand')
      +arrow(r-58,105,-dx,mint)+label(w/2,132,'Phone.zip',mint,'middle','hand'))
   })
   fig.insertAdjacentHTML('beforeend',cap(tr('Android opens the world. Windows prepares both launchers.','掌机开世界，电脑准备两份启动器。')))
  },
  blink(){
     // JIngy, duo/actor.js. The fourth row preserves the direction of her glance.
     const cuts=[12,32,54,76,116,144,178,216]
     fig.innerHTML=tr('<div class="blink"><div class="eyes" role="img" aria-label="JIngy glancing sideways"></div><div><label for="ms">JIngy　/　236 ms</label><output for="ms"></output><input type="range" id="ms" min="0" max="236" value="46"><button>Play at ¼ speed</button></div></div>','<div class="blink"><div class="eyes" role="img" aria-label="小鲸侧眼的眨眼原画"></div><div><label for="ms">小鲸　/　236 ms</label><output for="ms"></output><input type="range" id="ms" min="0" max="236" value="46"><button>放慢四倍</button></div></div>')
     const ms=$('#ms'),eye=$('.eyes'),out=$('output',fig);let anim
     function paint(t){
       const i=cuts.filter(n=>t>=n).length,step=Math.min(i,8-i)
       eye.style.backgroundPositionX=step*25+'%';out.value=t+' ms';ms.value=t;ms.setAttribute('aria-valuetext',t+tr(' milliseconds',' 毫秒'))
     }
     ms.oninput=()=>{cancelAnimationFrame(anim);paint(+ms.value)}
     $('button',fig).onclick=()=>{
       cancelAnimationFrame(anim)
       const begin=performance.now()
       function tick(now){const t=Math.max(0,Math.min(236,Math.floor((now-begin)/4)));paint(t);if(t<236)anim=requestAnimationFrame(tick)}
       tick(begin)
     }
     paint(46)
  }
 }
 show[fig.dataset.study]()
 document.fonts.ready.then(annotate)
})()
