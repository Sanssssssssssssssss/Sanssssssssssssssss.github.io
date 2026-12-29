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
   const names=tr(['Listen','Think','Explain','Side glance','Concern'],['倾听','思考','讲解','吐槽','关心'])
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
   // Pairs with a 1,024-token shared prefix from reports/2026-05-09-vllm-awq-marlin-prefix-cache-blocks.md
   const unique=tr('Distinct','独立前缀'),shared=tr('Shared','共用前缀')
   const clocks=tr(['First token','Whole request'],['等到首字','等到结束'])
   fig.innerHTML=choice(clocks,tr('Time until','计时终点'),'clocks')+
    '<div class="legend"><span>●　'+shared+'</span><span>○　'+unique+'</span></div>'
   // Fields from the case_a and case_b rows in the four 2026-05-09 CSVs. Times in ms except prefill in s.
   const data=[
    {first:486.20,tail:664.79,end:1345.72,endTail:1538.97,prefill:5.0183,hits:0,queries:10220,rate:22.57,tokens:320},
    {first:54.50,tail:64.48,end:484.60,endTail:729.01,prefill:0.4665,hits:10240,queries:10631,rate:33.53,tokens:185},
    {first:498.22,tail:771.10,end:1361.17,endTail:1698.91,prefill:5.3528,hits:0,queries:10220,rate:21.75,tokens:320},
    {first:57.57,tail:60.81,end:497.22,endTail:730.58,prefill:0.4679,hits:10240,queries:10631,rate:32.98,tokens:185},
    {first:491.01,tail:681.30,end:1339.71,endTail:1522.58,prefill:5.1003,hits:0,queries:10220,rate:22.52,tokens:320},
    {first:53.68,tail:64.63,end:497.10,endTail:748.05,prefill:0.4583,hits:10240,queries:10631,rate:32.67,tokens:185},
    {first:501.59,tail:720.90,end:1384.75,endTail:1624.66,prefill:5.2816,hits:0,queries:10220,rate:21.77,tokens:320},
    {first:58.04,tail:64.82,end:490.88,endTail:726.30,prefill:0.4726,hits:10240,queries:10631,rate:33.18,tokens:185}
   ]
   let u=data[0],s=data[1],entire=false
   const refresh=draw(w=>{
     const scale=entire?1800:800,tick=entire?300:100
     const x=v=>49+(w-82)*v/scale
     const step=w<435?tick*2:tick
     let marks=range(1+scale/step).map(t=>rule(x(t*step),11,x(t*step),171)+label(x(t*step),192,t*step)).join('')
     marks+=label(0,192,'ms',ink,'start')
     for(const [metric,y,key] of [['p50',49,entire?'end':'first'],['p95',133,entire?'endTail':'tail']]){
       const a=s[key],b=u[key]
       marks+=label(0,y+5,metric,ink,'start','strong')
        +path('M'+x(a)+' '+y+'H'+x(b),'#718792',1.6)
        +dot(x(a),y,5.7,mint)+dot(x(b),y,6,sand,false)
        +label(x(a),y-15,a.toFixed(2),mint,'middle','value')
        +label(Math.min(x(b),w-30),y-15,b.toFixed(2),sand,'middle','value')
       if(metric==='p50')marks+=label((x(a)+x(b))/2,78,'−'+(b-a).toFixed(2)+' ms',ink,'middle','hand')
     }
     return plot(w,204,clocks[+entire]+tr(' · shared vs distinct, milliseconds',' · 共用与独立两组，毫秒'),marks)
   })
   fig.insertAdjacentHTML('beforeend',choice(['16 · SHA256','32 · SHA256','16 · xxHash','32 · xxHash'],tr('Block size and hash','块长和哈希方法'),'blocks')+
    '<div class="benchRows" aria-live="polite"></div>'+cap(tr('10 requests per batch · concurrency 1. The runs produced different numbers of tokens. See the last row before comparing times.','每组 10 次请求，并发为 1。对比整段耗时之前，先看末行两组各写了多少个 token。')))
   const rate=r=>(100*r.hits/r.queries).toFixed(2)+'%'
   function readout(){
     refresh()
     const latency=r=>(entire?r.end:r.first).toFixed(2)
     find('.benchRows').innerHTML=table(['',shared,unique],[
       [clocks[+entire]+' p50 (ms)',latency(s),latency(u)],
       [tr('Prefill sum (s)','预填充合计 (s)'),s.prefill.toFixed(4),u.prefill.toFixed(4)],
       [tr('Hits / queries','命中 / 查询'),s.hits+' / '+s.queries,u.hits+' / '+u.queries],
       [tr('Cache hit rate','命中率'),rate(s),rate(u)],
       [tr('Output (tok/s)','输出 (tok/s)'),s.rate.toFixed(2),u.rate.toFixed(2)],
       [tr('Tokens out in all','总输出 token'),s.tokens,u.tokens]])
   }
   choose(i=>{entire=!!i;readout()},0,'.clocks')
   choose(i=>{u=data[i*2];s=data[i*2+1];readout()},0,'.blocks')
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
     const after=edge
     m+=label(0,247,'I2',ink,'start','strong')
       +path('M'+x(0)+' 231H'+(after-6)+'l6 10-6 10H'+x(0),mint,1.6)
       +path('M'+x(n)+' 231H'+(after+6)+'l-6 10 6 10H'+x(n),sand,1.6)
       +label((x(0)+after)/2,246,'O3',mint,'middle','value')
       +label((x(n)+after)/2+1,246,'O0',sand,'middle','value')
     return plot(w,260,tr('Final beat accepted at rising edge ','最后一拍完成交接的上升沿 ')+(stop+1),m)
   })
   fig.insertAdjacentHTML('beforeend','<output class="inkLine"></output>'+cap(tr('Each column ends at a rising edge. In this example O3 accepts the tail and O0 wins input I2 on the same edge.','每格右端采样。这里假设 O3 接走包尾的那一拍，O0 恰好赢得输入 I2。')))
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
     choice(tr(['One lost','Two lost','After fill'],['丢一行','连丢两行','补完以后']),tr('Loss and recovery','丢包与补行'))+
     '<button class="restore"></button>'+cap(tr('Tap the first missing strip. In the last view the receiver fills each gap from the row above.','点左图选第一条丢失的行。最后一档把帧尾空位用上一行填上。'))
   const input=find('input'),toggle=find('.restore')
   let drop=true,mode=0
   function packet(){
     const lost=drop?+input.value-1:-1
     const count=drop?(mode?2:1):0
     find('output').value=drop?(mode?input.value+'–'+(+input.value+1):input.value):'—'
     toggle.textContent=drop?tr('Restore all rows','全部放回'):tr('Drop again','再抽一次')
     find('.strip-pair').innerHTML=names.map((title,i)=>{
       const order=range(6)
       if(i&&drop){
         order.splice(lost,count)
         while(order.length<6)order.push(mode===2?order[order.length-1]:-1)
       }
       return '<div><b>'+title+'</b><ol>'+order.map((n,j)=>`<li class="${n<0?'blank':!i&&j>=lost&&j<lost+count?'removed':i&&mode===2&&j>=6-count?'filled':i&&j!==n?'shift':''}"><span>${n<0?'—':n+1}</span>${n<0?'':'<img src="assets/udp/demo_reference.png" alt="" style="top:'+(-100*n)+'%;--y:'+(100*n/6)+'%">'}</li>`).join('')+'</ol></div>'
     }).join('')
   }
   find('.strip-pair').onclick=e=>{
     const strip=e.target.closest('li')
     if(!strip||strip.parentElement!==find('ol'))return
     const pos=list('.strip-pair>div:first-child li').indexOf(strip)+1
     const start=Math.min(+input.max,pos)
     drop=+input.value!==start||!drop;input.value=start;packet()
   }
   input.oninput=()=>{drop=true;packet()}
   toggle.onclick=()=>{drop=!drop;packet()}
   choose(i=>{mode=i;drop=true;input.max=i?5:6;input.value=Math.min(+input.value,+input.max);packet()})
  },
  scope(){
   const steps=tr(['With presets','Leave configs/ behind'],['带上预设','漏带 configs/'])
   fig.innerHTML=`<div class="instrument"><div class="crt"></div><div class="knob" aria-hidden="true"><i></i><span>LEVEL</span></div></div>`+
      stepper(tr('Trigger','触发电平'),-12,12,4)+choice(steps,tr('Package contents','序列包内容'))+'<output class="inkLine"></output>'+
      cap(tr('Drag the dial up or down. This ±1 V sine is generated in your browser.','上下拖动旋钮。振幅 1 V 的正弦波由浏览器生成，没接仪器。'))
   const input=find('input');let ready
   function sweep(){
     const t=+input.value/10,y=84-55*t,hit=Math.abs(t)<1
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
     find('.inkLine').value=!ready?tr('Wave Cap needs the missing preset.','Wave Cap 找不到预设，先把目录带全。'):hit?tr('Rising edge at '+t.toFixed(1)+' V','在 '+t.toFixed(1)+' V 处触发'):Math.abs(t)===1?tr('Touches the line without crossing.','刚好碰到，没穿过去。'):tr('Outside the waveform. Waiting…','信号够不着触发线。')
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
 if(!show[fig.dataset.study])return
 show[fig.dataset.study]()
 // A second, independent exercise can sit beside the line of code it explains.
 const bench=$('#bench')
 if(bench){
   bench.hidden=false
   const q=sel=>bench.querySelector(sel)
   const exercises={
    pixel(){
     bench.innerHTML='<div class="neighbors"></div>'+stepper('u',0,8,1)+stepper('v',0,8,1)+cap(tr('The first eight output intervals, at 5/8 of a source pixel per step. The four weights add up to 64/64.','从方窗左上角走八步。每步跨过 5/8 个源像素，四个权重之和始终是 64/64。'))
     const [u,v]=bench.querySelectorAll('input')
     function sample(){
       const x=u.value*5,y=v.value*5,a=x%8,b=y%8,ix=Math.floor(x/8),iy=Math.floor(y/8)
       for(const i of [u,v])i.nextElementSibling.value=i.value
       const p=78+a*18,t=48+b*18
       let m=''
       for(let k=0;k<=8;k++)m+=rule(78+k*18,48,78+k*18,192)+rule(78,48+k*18,222,48+k*18)
       for(let j=0;j<4;j++){
         const right=j%2,bottom=j>>1,x0=78+144*right,y0=48+144*bottom
         const weight=(right?a:8-a)*(bottom?b:8-b)
         const align=right?'start':'end',x1=right?244:56
         m+=path('M'+x0+' '+y0+'L'+p+' '+t,grid,1.2)
           +dot(x0,y0,2+Math.sqrt(weight)*1.55,weight?mint:grid,!!weight)
           +label(x1,y0-6,'('+ (ix+right)+', '+(iy+bottom)+')',slate,align)
           +label(x1,y0+14,weight+'/64',ink,align,'value')
       }
       const desc='('+u.value+', '+v.value+') → ('+x/8+', '+y/8+')'
       m+=label(150,16,desc,sand,'middle','value')+dot(p,t,4,sand)
         +path('M'+p+' '+(t-9)+'v18m-9 -9h18',sand,1.4)
       q('.neighbors').innerHTML=plot(300,215,desc,m)
     }
     u.oninput=v.oninput=sample
     sample()
    },
    cartlane(){
     const games=[5,133,6,261]
     const slots=new Map([[5,5]])
     bench.innerHTML=choice(games.map(g=>'#'+g),tr('Request cover','查看封面'))+'<div class="tags"></div><output class="inkLine"></output><button class="restore">'+tr('Reset to #5','重新放入 5 号')+'</button>'+cap(tr('Two of the 128 slots. A miss loads the requested cover before the next click. Try 5 → 133 → 5.','只看 128 个槽里的两个。未命中时先把封面调入，下一次再查。试试 5 → 133 → 5。'))
     const buttons=bench.querySelectorAll('.picks button')
     function lookup(index,initial=false){
       const g=games[index],s=g%128,prev=slots.get(s)
       buttons.forEach((btn,j)=>btn.setAttribute('aria-pressed',String(j===index)))
       let m=label(150,24,'#'+g+'  mod 128  →  '+s,sand,'middle','value')
       for(let slot=5;slot<7;slot++){
         const x=12+(slot-5)*148,active=s===slot,c=active?sand:grid,value=active?g:slots.get(slot)
         for(let pin=0;pin<8;pin++)m+=path('M'+(x+15+pin*14)+' 50v9m0 74v9',c,4)
         m+=path('M'+x+' 66v-7h128v74h-128V66',c,1.6)+dot(x+9,68,1.6,c)
           +label(x+64,81,'SLOT 0'+slot,slate)
           +label(x+64,113,value===undefined?'—':'#'+value,value===undefined?grid:mint,'middle','hand')
       }
       slots.set(s,g)
       q('.tags').innerHTML=plot(300,158,'#'+g+' → '+s,m)
       q('output').value=initial?tr('Slot 5 starts with #5.','5 号槽里已经有了 5 号封面。'):prev===g?tr('Hit · keep #','命中，直接读 ')+g:prev===undefined?tr('Empty · load #','空槽，装入 ')+g:tr('Miss · replace #','未命中，换出 ')+prev+tr(' with #','，装入 ')+g
     }
     buttons.forEach((btn,i)=>btn.onclick=()=>lookup(i))
     q('.restore').onclick=()=>{slots.clear();slots.set(5,5);lookup(0,true)}
     lookup(0,true)
    },
    threads(){
     bench.innerHTML='<div class="tiles"></div>'+stepper(tr('Block rows left','剩余块行'),1,8,4)+'<output class="inkLine"></output>'+
       cap(tr('One outer iteration owns a whole block row. A diagonal tile only needs its lower half.','外层循环一次拿走一整行块。对角块只更新下三角。'))
     const slider=q('input')
     slider.oninput=()=>{
       const n=Number(slider.value),d=176/n,x=33
       slider.nextElementSibling.value=n
       let m=''
       for(let i=0;i<n;i++){
         const y=i*d+12,c=i%2?sand:mint
         for(let j=0;j<=i;j++)m+='<path d="M'+(x+d*j)+' '+y+'v'+(d-3)+'h'+(d-3)+(i===j?'':'v-'+(d-3))+'Z" stroke="'+c+'" fill="'+c+'" fill-opacity=".36" stroke-width=".9"/>'
         m+=rule(x+d*(i+1)+2,y+d/2,228,y+d/2)+label(244,y+d/2+4,i+1,c,'start','value')
       }
       const count=n*(n+1)/2
       q('.tiles').innerHTML=plot(300,204,n+' → '+count,m)
       q('output.inkLine').value=n===1?tr('1 block left · serial','剩下 1 块，串行更新'):tr(count+' tiles · at most '+n+' busy threads',count+' 块，最多 '+n+' 个线程有活干')
     }
     slider.oninput()
    }
   }
   exercises[fig.dataset.study]()
 }
 // A fragment can be visited before a late-loading diagram has acquired its height.
 const target=location.hash==='#demo'?fig:location.hash==='#bench'?bench:null
 if(target)target.scrollIntoView({block:'start',behavior:'instant'})
})()
