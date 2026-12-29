/* Each article has one small experiment. All assets and data live beside the page. */
;(()=>{
 const fig=$('[data-study]')
 if(!fig)return
 const find=sel=>$(sel,fig),list=sel=>all(sel,fig)
 const range=n=>Array.from({length:n},(_,i)=>i)
 const cap=s=>'<figcaption>'+s+'</figcaption>'
 const choice=(names,label,cls='')=>`<div class="picks ${cls}" role="group" aria-label="${label}">${names.map(n=>'<button type="button">'+n+'</button>').join('')}</div>`
 function choose(fn,start=0,sel='.picks'){
   const btns=list(sel+' button')
   const go=i=>{
     btns.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
     fn(i)
   }
   btns.forEach((b,i)=>b.onclick=()=>go(i))
   go(start)
   return go
 }
 function reveal(n){
   if(!reduce.matches)n.animate([{opacity:.44,translate:'0 5px'},{opacity:1,translate:'0 0'}],{duration:250,easing:'ease-out'})
 }
 function stepper(name,min,max,value,unit=''){
   return `<label class="fader"><span>${name}</span><input type="range" min="${min}" max="${max}" value="${value}"><output>${value}${unit}</output></label>`
 }
 const mint='#87dbce',sand='#ffcc80',ink='#f6edda',slate='#9caebd',grid='#435563'
 const plot=(w,h,title,marks,extra='')=>'<svg class="chart '+extra+'" role="img" aria-label="'+title+'" viewBox="0 0 '+w+' '+h+'"><title>'+title+'</title>'+marks+'</svg>'
 const path=(d,stroke=grid,width=1,attrs='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+width+'" '+attrs+'/>'
 const dot=(x,y,r,color,filled=true)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+color+'" stroke-width="2.1" fill="'+(filled?color:'#0c1117')+'"/>'
 const label=(x,y,s,color=slate,anchor='middle',cl='')=>'<text x="'+x+'" y="'+y+'" fill="'+color+'" text-anchor="'+anchor+'" class="'+cl+'">'+s+'</text>'
 const rule=(x,y,a,b)=>path('M'+x+' '+y+'L'+a+' '+b,grid,1,'stroke-dasharray="2 5"')
 const head=s=>'<div class="chartTitle">'+s+'</div>'
 const table=(headings,rows)=>'<table><thead><tr>'+headings.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 // Redraw just the axes when the available column changes, including narrow split views.
 function draw(render){
   const region=el('div','plate');fig.append(region)
   let last
   function update(force){
     const w=Math.max(276,Math.round(region.getBoundingClientRect().width))
     if(last===w&&force!==true)return
     last=w;region.innerHTML=render(w)
   }
   update();new ResizeObserver(update).observe(region);return ()=>update(true)
 }
 const show={
  museum(){
   const devices=['GBA','Brick']
   const names=tr(['Third floor','Back at the pier'],['灯塔三楼','码头边'])
   const notes=tr(['Go back for the key. The boat leaves at dusk.','Ask the ferryman about the blue door.'],['回码头找钥匙。天黑前还有一班船。','问问船夫，那扇蓝门怎么开。'])
   fig.innerHTML=`<div class="pier"><img src="assets/museum/the-dock.svg" alt="${tr('Fishing for the key at sunset','落日下钓起一把红钥匙')}">
    <div class="paperNote"><div><b></b><small>LIGHTHOUSE.SAV</small></div>
    <textarea rows="2" maxlength="78" spellcheck="false" aria-label="${tr('Leave a note','写给下次开机的自己')}"></textarea><span role="status"></span></div></div>`+
    choice(devices,tr('Sample device','示例掌机'))+cap(tr('Write a line, then switch machines. This sample notebook stays in this browser.','写一句，再换台掌机。这里的两份示例手记只存在本机浏览器里。'))
   const box=find('textarea'),status=find('[role=status]')
   const drafts=devices.map((d,i)=>get('dock-'+d+'-'+cn,notes[i]))
   choose(i=>{
     find('.paperNote b').textContent=names[i]
     box.value=drafts[i]
     status.textContent=tr('For next time','下次开机再看')
     box.oninput=()=>{
       drafts[i]=box.value
       status.textContent=save('dock-'+devices[i]+'-'+cn,box.value)?tr('Saved here ✓','已记下 ✓'):tr('This tab only','仅本页有效')
     }
     reveal(find('.paperNote'))
   })
  },
  bindery(){
   const chapters=[1,2,10],names=tr(['First train','Paper boats','The light'],['头班车','纸船','灯亮了'])
   fig.innerHTML=`<div class="folioBook"><div class="verso"><small>${tr('Star Harbour','星港')}</small><b></b><em></em><output></output></div><div class="recto" role="img"></div></div>`+
     choice(chapters.map(x=>tr('Ch. '+x,'第 '+x+' 话')),tr('Bookmark','章节书签'))+
     `<button class="rebind"></button>`+cap(tr('Three chapters, three pages each. The pictures show their opening pages.','每话三页，画的是三话各自的扉页。试试换个地方分册。'))
   const bind=find('.rebind')
   let split=6,current
   function locate(i){
     current=i
     const n=i*3,second=n>=split,p=n-(second?split:0)+1
     find('.verso b').textContent=String(chapters[i]).padStart(2,'0')
     find('.verso em').textContent=names[i]
     find('.verso output').textContent=tr('Vol. '+(second?'II':'I')+' · p. '+p,'第'+(second?'二':'一')+'册 · 第 '+p+' 页')
     const leaf=find('.recto')
     leaf.setAttribute('aria-label',names[i]);leaf.style.backgroundPositionX=(i*50)+'%'
     bind.textContent=tr('Rebind after chapter ','改在第 ')+(split===6?1:2)+tr(' ↻',' 话后分册 ↻')
     if(!reduce.matches)leaf.animate([{transform:'perspective(520px) rotateY(-57deg)',filter:'brightness(.58)'},{transform:'perspective(520px) rotateY(0)',filter:'brightness(1)'}],{duration:420,easing:'ease-out'})
   }
   choose(locate,2)
   bind.onclick=()=>{split=9-split;locate(current)}
  },
  cartlane(){
   const menu=[['GB','GBC',tr('Classics','经典收藏')],tr(['Action','Sports','Puzzle','RPG'],['动作冒险','体育赛车','益智桌面','角色扮演'])]
   const keys=tr(['Left','Right','B · Systems','A · GBC genres'],['左','右','B · 返回机种','A · GBC 分类'])
   fig.innerHTML=`<div class="pocketSet"><div class="machine"><img src="assets/cartlane/handheld.webp" alt=""><img class="gameGlass" src="assets/cartlane/platforms-0.png" alt="GB">
    ${keys.map((s,i)=>`<button class="thumb key${i}" aria-label="${s}" title="${s}">${['‹','›','B','A'][i]}</button>`).join('')}</div>
    <div class="sideNote"><output></output><div class="pips" aria-hidden="true"></div>
    <span>${tr('Tap the D-pad.','按一下十字键。')}</span>
    <small>${tr('A opens the GBC shelf. B takes you back.','A 看 GBC 分类，B 回到机种。')}</small></div></div>`+
    cap(tr('Seven stills from two RTL simulations, inside an illustrated shell. Use ← → and A / B.','七张画面逐帧取自两段 RTL 仿真，机壳为插画。也可以按键盘 ← → 和 A、B。'))
   let level=0
   const cursor=[0,0],glass=find('.gameGlass'),buttons=list('.thumb')
   function tap(i){
     if(i===2)level=0
     else if(i===3){level=1;cursor[0]=1}
     else cursor[level]=wrap(cursor[level]+(i?1:-1),menu[level].length)
     const j=cursor[level]
     glass.src='assets/cartlane/'+(level?'genres':'platforms')+'-'+j+'.png'
     glass.alt=menu[level][j];find('output').textContent=(level?'GBC / ':'')+glass.alt
     find('.pips').innerHTML=menu[level].map((_,k)=>'<i class="'+(k===j?'now':'')+'"></i>').join('')
     reveal(glass)
   }
   buttons.forEach((b,i)=>b.onclick=()=>tap(i))
   fig.onkeydown=e=>{
     if(e.metaKey||e.ctrlKey||e.altKey)return
     const i=['arrowleft','arrowright','b','a'].indexOf(e.key.toLowerCase())
     if(i<0)return
     e.preventDefault();buttons[i].focus({preventScroll:true});tap(i)
   }
   tap(2)
  },
  jingy(){
   const names=tr(['Front','Smile','Frown','Side glance','Laugh'],['正视','微笑','皱眉','侧眼','笑眼'])
   const cuts=[12,32,54,76,116,144,178,216]
   fig.innerHTML=`<div class="lightTable"><div class="eyes" role="img"></div>
    <div class="exposures">${range(5).map(i=>`<button aria-label="${tr('Pose ','原画 ')}${i+1}" style="background-position-x:${i*25}%"></button>`).join('')}</div></div>`+
    choice(names,tr('Expression','表情'))+stepper(tr('Blink','眨眼'),0,236,46,' ms')+
    '<button class="playSlow">'+tr('Replay at ¼ speed','放慢四倍看')+'</button>'
   const slider=find('input'),eye=find('.eyes'),out=find('output'),cells=list('.exposures button')
   let anim
   function paint(t){
     const i=cuts.filter(n=>t>=n).length,j=Math.min(i,8-i)
     eye.style.backgroundPositionX=j*25+'%'
     cells.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===j)))
     out.value=t+' ms';slider.value=t
   }
   choose(i=>{
     for(const n of [eye,...cells])n.style.backgroundPositionY=i*25+'%'
     eye.setAttribute('aria-label',names[i])
   },3)
   cells.forEach((b,i)=>b.onclick=()=>{cancelAnimationFrame(anim);paint([0,19,46,65,100][i])})
   slider.oninput=()=>{cancelAnimationFrame(anim);paint(+slider.value)}
   find('.playSlow').onclick=()=>{
     cancelAnimationFrame(anim)
     const start=performance.now()
     function tick(now){const t=Math.max(0,Math.min(236,Math.floor((now-start)/4)));paint(t);if(t<236)anim=requestAnimationFrame(tick)}
     requestAnimationFrame(tick)
   }
   paint(46)
  },
  brick(){
   const steps=tr(['Friday','Saturday','Undo border'],['周五换框','周六过关','周日还原外框'])
   fig.innerHTML=`<div class="weekend"><div class="brickFace" aria-hidden="true"><div class="lcd"><img src="assets/museum/the-dock.svg" alt=""><b></b></div><i></i><u></u><s></s></div>
     <div class="ledger"><div>GB <small>/ TG4040</small></div><dl><dt>overlay</dt><dd></dd><dt>save</dt><dd></dd></dl><output></output></div></div>`+
    choice(steps,tr('Weekend timeline','周末时间线'))+cap(tr('A paper rehearsal. No files on your handheld are touched.','拿示例存档试一次。这里不会访问掌机或存储卡。'))
   choose(i=>{
     find('.lcd').classList.toggle('framed',i!==2)
     find('.lcd b').textContent='LV. 0'+(i===0?6:7)
     list('dd')[0].textContent=i===2?tr('Original','原来的框'):tr('New border','新边框')
     list('dd')[1].textContent=tr('Level ','第 ')+(i===0?6:7)+tr('',' 关')
     find('output').textContent=tr(['Back up both files.','Only the save changed.','Still on level 7.'],['配置和存档各存一份','今天只动了存档','框换回去了，第七关还在'])[i]
     reveal(find('.lcd'))
   },1)
  },
  coop(){
   const choices=tr(['Pair once','Change address','Pair again'],['第一次配对','换个地址','重新配对'])
   fig.innerHTML=`<div class="exchange">
    <svg viewBox="0 0 560 145" aria-hidden="true">
     <g stroke="#ffc980" stroke-width="3" fill="#171d2b" stroke-linejoin="round"><path d="M17 50Q18 39 31 38H136Q146 39 147 50L151 103Q148 119 132 109L125 101H38L28 110Q10 116 12 100Z"/>
     <path d="M45 48H118V91H45Z" fill="#273852"/><path d="M21 68H39M30 59V77"/><circle cx="128" cy="73" r="3"/><circle cx="138" cy="64" r="3"/></g>
     <g stroke="#84cece" stroke-width="3" fill="#182737" stroke-linejoin="round"><path d="M416 99V31Q416 24 423 24H532Q539 24 539 31V99Z"/><path d="M405 100H550L543 110H410Z"/><path d="M428 37H527V87H428Z"/></g>
     <path d="M162 67Q281 -10 398 65M396 82Q284 160 162 86" fill="none" stroke="#d1a872" stroke-width="2" stroke-dasharray="4 6"/>
     <path d="M391 48L399 65 381 62M171 104L161 86 183 88" fill="none" stroke="#d1a872" stroke-width="3"/>
     <g font-family="monospace" font-size="17" text-anchor="middle" fill="#f7deb5"><text x="280" y="19"></text><text x="280" y="142">Phone.zip</text><text x="82" y="76"></text><text x="476" y="71"></text></g>
     <g class="mail"><path d="M253 55H307V90H253Z" fill="#f5deac"/><path d="M253 55L280 76L307 55M253 90L272 70M307 90L287 70" fill="none" stroke="#9b5430" stroke-width="2"/><circle r="6" cx="280" cy="74" fill="#ad3b26"/></g>
    </svg><div><span>GameHub · ${tr('host','开世界')}</span><span>Windows · ${tr('join','加入')}</span></div></div>`+
    choice(choices,tr('Compare pairing decisions','对比两种选择'))+'<output class="inkLine"></output>'+cap(tr('Fictional identities and addresses. Nothing is sent.','玩家编号和地址都是示例，页面不发包。'))
   choose(i=>{
     const txt=list('.exchange text')
     txt[0].textContent='192.0.2.'+(i===0?'17':'62')
     txt[2].textContent=i===2?'P 38':'P 07';txt[3].textContent=i===2?'P 39':'P 08'
     find('output').textContent=tr(['Windows prepares both launchers.','Same pair, new address.','New IDs and password. The old saves still belong to the first pair.'],['电脑生成两份启动器。','只更新地址，还是 07 和 08。','重新配对换了编号和密码。原来的角色要用旧身份找。'])[i]
     if(!reduce.matches)find('.mail').animate(i===1?[{translate:'-94px -19px'},{translate:'90px -19px'},{translate:'0 0'}]:[{translate:'95px 9px'},{translate:'-95px 12px'},{translate:'0 0'}],{duration:900,easing:'ease-in-out'})
   })
  },
  odoo(){
   fig.innerHTML=`<div class="ticket"><header>S00012 <small>${tr('SALES ORDER','销售单')}</small></header>
    <div>${tr('Untaxed','未税')}<b>¥1,824.00</b></div>
    <div>${tr('Tax','税额')}<b>¥237.12</b></div>
    <div>${tr('Total','价税合计')}<b>¥2,061.12</b></div>
    <div class="stampLine"><span>${tr('Compare','比较字段')}</span><strong></strong></div></div>`+
    choice(tr(['Untaxed','Total'],['按未税金额','按含税金额']),tr('Compare field','比较字段'))+
    stepper(tr('Below','低于'),1500,5000,2000,'')+
    '<output class="inkLine"></output>'+cap(tr('Try ¥2,000, then ¥5,000. Local calculation only. The real run is below.','拖到 5,000 元再换字段。这里仅试算，实机记录在下面。'))
   const input=find('input')
   let tax
   function result(){
     const amount=tax?2061.12:1824,ok=amount<+input.value
     find('.fader output').value='¥'+input.value
     find('.stampLine span').textContent=tr('S00009 · draft','S00009 · 草稿')
     const status=find('.ticket strong')
     status.textContent=ok?tr('Eligible','可确认'):tr('Hold','暂缓')
     status.classList.toggle('hold',!ok)
     find('.inkLine').value='¥'+amount.toFixed(2)+(ok?' < ':' ≥ ')+'¥'+input.value
     list('.ticket>div').forEach((n,i)=>n.classList.toggle('checked',i===(tax?2:0)))
   }
   input.oninput=result
   choose(i=>{tax=i;result()})
  },
  annual(){
   fig.innerHTML=`<div class="proofName"><s>澄川装贝</s><span>→</span><b>澄川装备</b></div>`+
     choice(tr(['Confirm Chengchuan','Both firms','Start over'],['确认是澄川装备','两家公司一起查','重来']),tr('Resolve query','确定范围'))+
     '<div class="clipping"></div><output class="inkLine"></output>'+cap(tr('Fictional data from scripts/demo_offline.py. Select a company before opening the table.','年报取自离线脚本中的虚构样本，点公司名看第二页。'))
   const clip=find('.clipping')
   function page(i){
     const company=['澄川装备','云岚电力'][i],amount=[1200,2300][i]
     clip.innerHTML=`<div class="cutting"><div><strong>${company}　2024</strong><span>p. 02</span></div><small>99000${i+1}-2024　·　${tr('¥10,000 units','单位　万元')}</small>
       <table><thead><tr><th>${tr('Item','项目')}</th><th>${tr('2024','本期金额')}</th><th>${tr('2023','上期金额')}</th></tr></thead>
       <tbody><tr><th>${tr('Revenue','营业收入')}</th><td><b>${amount}</b></td><td>1000</td></tr></tbody></table></div>`
     find('.inkLine').textContent=tr('Change from last year','比上期多')+'　+'+(amount/1000*100-100).toFixed(0)+'%'
     reveal(clip)
   }
   choose(i=>{
     if(i===0){page(0);return}
     clip.innerHTML=`<div class="cutting unopened"><small>2024　 /　 ${i===1?'990001 + 990002':'990001 · 澄川装备'}</small>${i===1?tr('Pick one report','先选一份报告'):tr('Confirm this report?','要打开这份年报吗？')}${i===1?'<div><button>澄川装备</button><button>云岚电力</button></div>':''}</div>`
     list('.unopened button').forEach((b,k)=>b.onclick=()=>page(k))
     find('.inkLine').textContent=i===1?tr('Two matches','两份报告'):tr('Candidate 990001-2024','候选报告 990001-2024')
   },2)
  },
  fold(){
   const labels=tr(['Read','Edit','Recall','Read again'],['读文件','改一行','取旧记录','重新读'])
   fig.innerHTML=`<div class="sourceFold"><div><small>main.py</small><b></b></div><div class="line42"><span>42</span><code></code></div>
    <div class="slip"><small>${tr('Last read','上次读到')}</small><code></code></div></div>`+
    choice(labels,tr('Replay a change','回放一次改动'))+'<output class="inkLine"></output>'+cap(tr('Four moments in a sample session. The note follows a file version.','四步回放，代码用的是例子。旧记录保留当时的版本。'))
   choose(i=>{
     const lines=['if ready: return','if ready: send()']
     find('.sourceFold b').textContent=i?'v2':'v1'
     find('.line42 code').textContent=lines[+!!i]
     find('.slip code').textContent=(i===3?'v2  ':'v1  ')+lines[+(i===3)]
     find('.slip').classList.toggle('expired',i===2)
     find('output').textContent=tr(['Observation saved with v1.','The file changed. The note still says v1.','Out of date. Read the file again.','Now both copies say send().'],['记下第 42 行，版本 v1。','文件改了，纸条上还是 v1。','两份内容对不上，旧记录作废。','重新读取 v2，这次要调用 send()。'])[i]
     reveal(find(i===1?'.line42':'.slip'))
   },1)
  },
  prefix(){
   // 1,024-token pairs from reports/2026-05-09-vllm-awq-marlin-prefix-cache-blocks.md
   const unique=tr('Distinct','独立前缀'),shared=tr('Shared','共用前缀')
   const title=tr('Time to first token','首个 token 的等待时间')
   fig.innerHTML=head(title+' <span>ms</span>')+'<div class="legend"><span>●　'+shared+'</span><span>○　'+unique+'</span></div>'
   // Rows are distinct/shared pairs in the same order as the report.
   const data=[[486.2,664.79,5.0183,0,0,22.57],[54.5,64.48,0.4665,10240,0.9632,33.53],[498.22,771.1,5.3528,0,0,21.75],[57.57,60.81,0.4679,10240,0.9632,32.98],[491.01,681.3,5.1003,0,0,22.52],[53.68,64.63,0.4583,10240,0.9632,32.67],[501.59,720.9,5.2816,0,0,21.77],[58.04,64.82,0.4726,10240,0.9632,33.18]]
   let u=data[0],s=data[1]
   const refresh=draw(w=>{
     const x=v=>49+(w-82)*v/800
     let marks=[0,100,200,300,400,500,600,700,800].map(t=>rule(x(t),11,x(t),171)+label(x(t),192,t)).join('')
     for(const [metric,y,a,b] of [['p50',49,s[0],u[0]],['p95',133,s[1],u[1]]]){
       marks+=label(0,y+5,metric,ink,'start','strong')
        +path('M'+x(a)+' '+y+'H'+x(b),'#718792',1.6)
        +dot(x(a),y,5.7,mint)+dot(x(b),y,6,sand,false)
        +label(x(a),y-15,a.toFixed(2),mint,'middle','value')
        +label(Math.min(x(b),w-30),y-15,b.toFixed(2),sand,'middle','value')
     }
     const c=(x(s[0])+x(u[0]))/2
     marks+=label(c,78,'−'+(u[0]-s[0]).toFixed(2)+' ms',ink,'middle','hand')
     return plot(w,204,tr('Median and 95th percentile, shared versus distinct prompts, milliseconds','两组请求的中位数和第 95 百分位，毫秒'),marks)
   })
   fig.insertAdjacentHTML('beforeend',choice(['16 · SHA256','32 · SHA256','16 · xxHash','32 · xxHash'],tr('Block size and hash','块长和哈希方法'))+
    '<div class="benchRows" aria-live="polite"></div>'+cap(tr('Ten requests per batch, 1,024 tokens each. Choose a block size and hash to switch between recorded runs.','每组十次请求，前缀长 1,024 个 token。选块长和哈希方法，切换原始测试记录。')))
   choose(i=>{
     u=data[i*2];s=data[i*2+1]
     refresh()
     find('.benchRows').innerHTML=table(['',shared,unique],[
       [tr('Prefill sum (s)','预填充合计 (s)'),s[2].toFixed(4),u[2].toFixed(4)],
       [tr('Cache hit rate','命中率'),(s[4]*100).toFixed(2)+'%','0%'],
       [tr('Output (tok/s)','输出 (tok/s)'),s[5].toFixed(2),u[5].toFixed(2)]])
   })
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
   let index=3
   const refresh=draw(w=>{
    const x=n=>46+Math.log2(n)*(w-83)/5,y=t=>227-2.85*t
    let marks=[0,20,40,60].map(t=>rule(32,y(t),w-5,y(t))+label(21,y(t)+4,t)).join('')
    marks+=path('M'+observations.map(([n,values])=>x(n)+' '+y(median(values))).join('L'),mint,2)
    observations.forEach(([n,values])=>{
      const t=median(values)
      marks+=dot(x(n),y(t),4.7,mint)+label(x(n),y(t)-(n===32?28:11),t.toFixed(2),ink,'middle','value')+label(x(n),249,n)
    })
    marks+=label(w/2,274,tr('Threads','线程数'),ink)
    return plot(w,282,tr('Median time by thread count in milliseconds','各线程数的运行时间中位数，单位毫秒'),marks)
   })
   fig.insertAdjacentHTML('beforeend',choice(['1 → 2','2 → 4','4 → 16','16 → 32'],tr('Compare two runs','选两档线程数'))+
     '<output class="inkLine"></output><div class="runs"></div>'+cap(tr('Seven runs after warm-up. Each dot below the curve is one run, plotted on a separate time scale for its row.','曲线取中位数。下面的两排点各用自己的刻度，点代表七次实测，竖线是中位数。'))+
     '<details><summary>'+tr('All 35 measurements','查看 35 次原始计时')+'</summary>'+table([tr('Run','轮次'),...observations.map(v=>v[0])],range(7).map(i=>[i+1,...observations.map(d=>d[1][i].toFixed(6))]))+'</details>')
   choose(i=>{
     index=i;refresh()
     const pair=observations.slice(i,i+2),[a,b]=pair.map(v=>median(v[1]))
     find('output').value=tr('Saved ','省下 ')+(a-b).toFixed(3)+' ms　·　'+((a-b)*100/a).toFixed(1)+'%'
     find('.runs').innerHTML=pair.map(([n,vs])=>{
       const min=Math.min(...vs),max=Math.max(...vs),pos=t=>((t-min)/(max-min)*95+2.5)+'%'
       return `<div><b>${n}</b><span>${min.toFixed(3)}</span><i>${vs.map(t=>`<u style="left:${pos(t)}"></u>`).join('')}<s style="left:${pos(median(vs))}"></s></i><span>${max.toFixed(3)}</span></div>`
     }).join('')
   },3)
  },

  pixel(){
   fig.innerHTML=`<div class="raster"><div class="crop"><img src="assets/photos/11.jpg" alt="${tr('Mountain from my film roll','相册里的山峰')}"><span>640 × 640</span></div><b>1280 × 720</b></div>`+
    stepper('X',0,640,320)+stepper('Y',0,80,40)+
    '<button class="recenter">'+tr('Centre the image','回到正中')+'</button>'+
    cap(tr('Drag the square or use the sliders. Coordinates refer to its top left corner. This is a layout study using my own photo.','拖动方窗或滑动 X、Y。数值是左上角坐标，拿自己的照片试一下摆放位置。'))
   const box=find('.raster'),crop=find('.crop'),[x,y]=list('input')
   function drawWindow(){
     crop.style.left=(x.value/12.8)+'%';crop.style.top=(y.value/7.2)+'%'
     list('output').forEach((o,i)=>o.value=[x,y][i].value)
   }
   x.oninput=y.oninput=drawWindow
   find('.recenter').onclick=()=>{x.value=320;y.value=40;drawWindow()}
   let touch
   crop.onpointerdown=e=>{
     const r=box.getBoundingClientRect()
     touch=[e.clientX,e.clientY,+x.value,+y.value,1280/r.width,720/r.height]
     crop.setPointerCapture(e.pointerId)
   }
   crop.onpointermove=e=>{
     if(!touch||!crop.hasPointerCapture(e.pointerId))return
     x.value=touch[2]+(e.clientX-touch[0])*touch[4]
     y.value=touch[3]+(e.clientY-touch[1])*touch[5]
     drawWindow()
   }
   crop.onlostpointercapture=()=>{touch=null}
   drawWindow()
  },
  switch(){
   fig.innerHTML=stepper(tr('Stalled cycles','等几拍'),0,4,2)
   const input=find('input')
   const refresh=draw(w=>{
     const stop=1+Number(input.value),n=7,x=i=>65+i*(w-77)/n,period=x(1)-x(0),edge=x(stop+1)
     let m='<rect x="'+x(1)+'" y="10" width="'+(edge-x(1))+'" height="174" fill="#f0bf721a"/>'
     for(let i=0;i<=n;i++)m+=rule(x(i),6,x(i),196)
     const signals=['CLK','VALID','READY','LAST']
     signals.forEach((name,i)=>{
       const y=25+i*43
       let d='M'+x(0)+' '+(y+10)
       if(!i)for(let k=0;k<n;k++)d+='v-19h'+period/2+'v19h'+period/2
       else d+='H'+x(i===2?stop:1)+'v-19H'+(i===2?x(n):edge)+(i===2?'':'v19H'+x(n))
       m+=label(0,y+5,name,i===2?sand:ink,'start','strong')+path(d,i===2?sand:i===0?slate:mint,i?2.2:1.4)
     })
     m+=path('M'+edge+' 6v180',ink,1.6,'stroke-dasharray="4 3"')+path('M'+(edge-4)+' 181l4 7 4 -7',ink,1.5)
     const msg=tr('accepted','交接')
     m+=label(Math.max(95,Math.min(edge,w-49)),211,msg,mint,'middle','hand')
     return plot(w,224,tr('Final beat accepted at rising edge ','最后一拍完成交接的上升沿 ')+(stop+1),m)
   })
   fig.insertAdjacentHTML('beforeend','<output class="inkLine"></output>'+cap(tr('Illustrative trace. Each column ends at a rising edge. READY moves, LAST stays asserted until the handshake.','时序示意。每格右端采样，让 READY 晚几拍，看看 LAST 要多等多久。')))
   input.oninput=()=>{
     find('.fader output').value=input.value
     find('.inkLine').value=tr('FIFO empty at edge 1. Release at edge ','第 1 拍 FIFO 已空，第 ')+(+input.value+2)+tr('.',' 拍才放行。')
     refresh()
   }
   input.oninput()
  },
  udp(){
   const names=tr(['Sent','Received'],['发送','接收'])
   fig.innerHTML='<div class="strip-pair"></div>'+stepper(tr('Drop strip','抽掉第几条'),1,6,3)+
     '<button class="restore"></button>'+cap(tr('Tap a strip on the left. Hatching marks the tail to fill.','点左图抽掉一条，再点放回。斜纹标出帧尾待补的位置。'))
   const input=find('input'),toggle=find('.restore')
   let drop=true
   function packet(){
     const lost=drop?+input.value-1:-1
     find('output').value=drop?input.value:'—'
     toggle.textContent=drop?tr('Put it back','把它塞回去'):tr('Lose one strip','再抽一条')
     find('.strip-pair').innerHTML=names.map((title,i)=>{
       const order=range(6)
       if(i&&drop){order.splice(lost,1);order.push(-1)}
       return '<div><b>'+title+'</b><ol>'+order.map((n,j)=>`<li class="${n<0?'blank':!i&&j===lost?'removed':i&&j!==n?'shift':''}"><span>${n<0?'—':n+1}</span>${n<0?'':'<img src="assets/udp/demo_reference.png" alt="" style="top:'+(-100*n)+'%;--y:'+(100*n/6)+'%">'}</li>`).join('')+'</ol></div>'
     }).join('')
   }
   find('.strip-pair').onclick=e=>{
     const strip=e.target.closest('li')
     if(!strip||strip.parentElement!==find('ol'))return
     const pos=list('.strip-pair>div:first-child li').indexOf(strip)+1
     drop=+input.value!==pos||!drop;input.value=pos;packet()
   }
   input.oninput=()=>{drop=true;packet()}
   toggle.onclick=()=>{drop=!drop;packet()}
   packet()
  },
  scope(){
   const steps=tr(['With presets','Leave configs/ behind'],['带上预设','漏带 configs/'])
   fig.innerHTML=`<div class="instrument"><div class="crt"></div><div class="knob" aria-hidden="true"><i></i><span>LEVEL</span></div></div>`+
      stepper(tr('Trigger','触发电平'),-12,12,4)+choice(steps,tr('Package contents','序列包内容'))+'<output class="inkLine"></output>'+
      cap(tr('Drag the dial up or down. This ±1 V sine is generated in your browser.','上下拖动旋钮。振幅 1 V 的正弦波由浏览器生成，没接仪器。'))
   const input=find('input');let ready
   function sweep(){
     const t=+input.value/10,y=84-55*t,hit=Math.abs(t)<=1
     find('.knob i').style.rotate=(t*112)+'deg'
     find('.fader output').value=t.toFixed(1)+' V'
     let m=''
     for(let n=0;n<11;n++)m+=path('M'+(n*32)+' 0v168','#264945')
     for(let n=0;n<8;n++)m+=path('M0 '+(n*24)+'H320','#264945')
     if(ready){
       const phase=hit?Math.asin(t):0
       const curve=range(321).map(i=>i+' '+(84-55*Math.sin((i-64)*Math.PI/64+phase)).toFixed(2))
       m+=path('M'+curve.join('L'),mint,2.5)+path('M0 '+y+'H320',sand,1.5,'stroke-dasharray="6 4"')
       if(hit)m+=dot(64,y,4,sand)
     }else m+=label(160,89,'configs/ ?',sand,'middle','strong')
     find('.crt').innerHTML=plot(320,168,tr('Illustrative waveform','正弦波示意'),m)
     find('.inkLine').value=!ready?tr('Wave Cap needs the missing preset.','Wave Cap 找不到预设，先把目录带全。'):hit?tr('Rising edge at '+t.toFixed(1)+' V','在 '+t.toFixed(1)+' V 处触发'):tr('Outside the waveform. Waiting…','信号够不着触发线。')
   }
   const knob=find('.knob')
   let origin
   knob.onpointerdown=e=>{
     if(input.disabled)return
     knob.setPointerCapture(e.pointerId)
     origin=[e.clientY,Number(input.value)]
   }
   knob.onpointermove=e=>{
     if(!knob.hasPointerCapture(e.pointerId)||input.disabled)return
     input.value=origin[1]+Math.round((origin[0]-e.clientY)/4)
     sweep()
   }
   input.oninput=sweep
   choose(i=>{ready=!i;input.disabled=!!i;sweep()})
  }
 }
 show[fig.dataset.study]()
 // A fragment can be visited before a late-loading diagram has acquired its height.
 if(location.hash==='#demo')fig.scrollIntoView({block:'start',behavior:'instant'})
})()
