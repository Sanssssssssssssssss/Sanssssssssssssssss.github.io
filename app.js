'use strict';
const $=(s,n=document)=>n.querySelector(s), all=(s,n=document)=>[...n.querySelectorAll(s)];
const posts=JSON.parse($('#posts').textContent), home=document.body.dataset.page==='home', slug=$('[data-article]')?.dataset.article;
const cn=document.documentElement.lang==='zh-CN',tr=(en,zh)=>cn?zh:en,page=id=>id+(cn?'.zh.html':'.html')
const topics=cn?{games:'游戏',hardware:'硬件',ai:'AI',photos:'摄影'}:{games:'Games handheld',hardware:'Hardware',ai:'AI computation',photos:'Film'};
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), small=matchMedia('(max-width:660px)');
const el=(tag,cls='',content='')=>{let n=document.createElement(tag);n.className=cls;n.textContent=content;return n};
const ic=s=>'<svg aria-hidden="true" class="ic" viewBox="0 0 24 24"><use href="#i-'+s+'"/></svg>';
const art=n=>'<i class="art a'+n+'" aria-hidden="true"></i>';
const wrap=(n,len)=>(n%len+len)%len;
function get(k,d){try{return JSON.parse(localStorage.getItem('sans-'+k)??'null')??d}catch{return d}}
function save(k,v){try{localStorage.setItem('sans-'+k,JSON.stringify(v));return true}catch{return false}}
function enter(n,x=12,y=0,ms=460){
 if(!n||reduce.matches)return;
 n.animate([{opacity:.2,translate:x+'px '+y+'px'},{opacity:1,translate:'0 0'}],{duration:ms,easing:'cubic-bezier(.22,.8,.2,1)'})
}
let toastTimer;
function tell(txt){let t=$('#toast');t.textContent=txt;t.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('on'),1800)}
function pop(node,n=6){if(reduce.matches)return;const box=node.getBoundingClientRect(),spark=el('i','art fling a'+n);Object.assign(spark.style,{left:(box.left+box.width/2-14)+'px',top:box.top+'px'});document.body.append(spark);setTimeout(()=>spark.remove(),730)}

// Frame positions are measured in source pixels. Keep boots and board registered, with uneven holds.
const cycles={
 hello:[[45,534,1025,46,535,1025],0,514,[0,1,2,3,4,3,4,5,0],[105,54,68,96,141,90,155,175,0]],
 tester:[[35,535,1034,36,536,1036],8,520,[0,1,2,3,4,5,0],[185,150,113,100,305,200,0]],
 play:[[48,528,1008,47,527,1007],8,520,[0,1,2,3,4,5,0],[145,128,76,184,170,132,0]],
 code:[[52,537,1019,52,537,1019],0,512,[0,1,0,1,2,3,4,5,0],[75,120,80,130,80,119,280,90,0]],
 book:[[56,536,1016,56,536,1016],7,519,[0,1,2,3,4,5,0],[180,140,89,150,350,170,0]]
}
function frame(n,index){
 const [x,y,mid]=cycles[n.dataset.motion];
 n.firstElementChild.style.backgroundPosition=(100*x[index]/1056)+'% '+(100*(index<3?y:mid)/544)+'%'
}
function play(n,blink=false,manual=false){
 if(!n||n.running||(!manual&&reduce.matches)||document.hidden||!n.isConnected)return;
 n.running=true;const cycle=cycles[n.dataset.motion],frames=blink?[0,1,2,1,0]:cycle[3],ms=blink?[32,45,80,65,0]:cycle[4];
 let i=0;
 function step(){if(i>=frames.length||document.hidden||(!manual&&(reduce.matches||n.offscreen))||!n.isConnected){frame(n,0);n.running=false;return}
 frame(n,frames[i]);setTimeout(step,ms[i++])}
 step()
}
function wire(n){
 frame(n,0);
 const parent=n.closest('a,button')||n;
 for(let key of ['pointerenter','focus','pointerdown'])parent.addEventListener(key,()=>play(n));
 let visible=false,timer=0
 function idle(){
   clearTimeout(timer)
   if(!visible||document.hidden||reduce.matches||!n.isConnected)return
   play(n)
   const gap={hello:5100,play:3800,tester:5200,code:4600,book:6200}[n.dataset.motion]
   timer=setTimeout(idle,gap+Math.random()*1250)
 }
 const watch=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;n.offscreen=!visible;idle()
 },{threshold:.22})
 watch.observe(n)
 document.addEventListener('visibilitychange',idle)
 reduce.addEventListener('change',idle)
}
all('.buddy').forEach(wire);
all('.wave').forEach(b=>b.onclick=()=>play($('.buddy',b),false,true))
let saved=get('saved',[]);if(!Array.isArray(saved))saved=[];
function savedUI(){
 const active=saved.includes(slug),saveBtn=$('[data-cmd=save]');
 if(saveBtn){saveBtn.setAttribute('aria-pressed',active);saveBtn.title=active?tr('Remove bookmark','取消收藏'):tr('Bookmark this page','收藏这篇');saveBtn.setAttribute('aria-label',saveBtn.title)}
 $('[data-cmd=saved]').toggleAttribute('data-has',!!saved.length)
}
savedUI();
window.addEventListener('pageshow',()=>{saved=get('saved',saved);savedUI()})
const dlg=$('#overlay'),panel=$('#panel');
function modal(title,contents,viewer=false){
 $('#dlgtitle').textContent=title;dlg.classList.toggle('viewer',viewer);panel.innerHTML=contents;
 if(!dlg.open){dlg.showModal();enter(dlg,0,14,245)}
 dlg.scrollTop=0
}
dlg.onclick=e=>{if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dlg.close()}};
dlg.addEventListener('close',()=>{
 // A second dialog can already be active when the previous close event arrives.
 if(dlg.open)return
 panel.replaceChildren(); light=false;
})
function bookplate(kind){
 const art=el('span','bookplate '+kind),pic=el('img')
 art.setAttribute('aria-hidden','true')
 pic.width=3;pic.height=2;pic.alt='';pic.src='assets/art/'+kind+'.webp'
 art.append(pic,el('i'))
 return art
}
function library(only=false){
 light=false
 modal(only?tr('Bookmarks','收藏夹'):tr('Field notes','查找手记'),(only?'':'<input aria-label="'+tr('Search notes','搜索文章')+'" autocomplete="off" placeholder="'+tr('Title, project or subject…','标题、项目名、分区…')+'" id="query">')+'<div class="hits"></div>')
 const list=$('.hits'),input=$('#query')
 const words=s=>s.normalize('NFKC').toLowerCase().replace(/[-_\/·]+/g,' ').trim()
 const vocabulary={games:'games handheld 游戏 掌机',hardware:'hardware 硬件',ai:'ai computation 计算 人工智能',photos:'film 摄影 胶片'}
 const index=posts.map(p=>words([p.title,p.id,p.name,p.repo,p.description,topics[p.topic],vocabulary[p.topic],
   {jingy:'小鲸 gingy jingy',bindery:'manga loader 漫画',ecg:'心电 心电图',mri:'磁共振',museum:'像素馆'}[p.id]].join(' ')))
 function fill(){
   const query=words(input?.value||'').split(/\s+/).filter(Boolean)
   if(query.length&&$('.lost',list)&&!index.some(line=>query.every(w=>line.includes(w))))return
   list.replaceChildren()
   for(const [i,p] of posts.entries()){
     if(only&&!saved.includes(p.id))continue;
     if(!query.every(w=>index[i].includes(w)))continue
     const a=el('a');a.href=page(p.id);const pic=el('img');pic.src='assets/'+p.id+'/small.webp';pic.alt='';a.append(pic,el('span','',p.title));list.append(a)
   }
   if(!list.childElementCount&&!only){
     const lost=el('div','lost'),copy=el('div'),message=el('strong','',tr('No trace of that one.','猫也没翻到。'))
     message.setAttribute('role','status')
     const reset=el('button','ink-link',tr('See all notes','翻翻全部手记'))
     reset.type='button'
     reset.onclick=()=>{input.value='';fill();input.focus()}
     copy.append(message,reset)
     lost.append(bookplate('lost-note'),copy);list.append(lost)
   }
 }
 if(input){input.addEventListener('input',fill);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.querySelector('a')?.click()}});input.focus()}
 fill()
 if(only){
   document.dispatchEvent(new Event('showmarks'))
   if(!panel.querySelector('.shelf')&&!list.childElementCount)list.append(el('p','',tr('Tap the bookmark on a note to keep it here.','喜欢哪篇，点一下文章上的书签。')))
 }
}
function swipe(n,action){
 let start=null,ignore=false;
 n.addEventListener('pointerdown',e=>{if(!e.isPrimary)return;start=[e.clientX,e.clientY];ignore=false;e.target.setPointerCapture?.(e.pointerId)});
 n.addEventListener('pointercancel',()=>{start=null});
 n.addEventListener('pointerup',e=>{
  if(!start)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.6){ignore=true;action(dx<0?1:-1)}
 })
 n.addEventListener('click',e=>{if(ignore){e.preventDefault();e.stopImmediatePropagation();ignore=false}},true)
}
const photoOrder=JSON.parse($('#roll-order').textContent)
const captions=cn?['斜塔与一双手','广场的三个切面','街边的午后','海滩与斜阳','从船头看水城','夜色里的两个人','屋顶与拱窗','路灯后的钟楼','亮起来的喷泉','暖光里的小店','雪峰下的小镇','树梢间的尖塔','穹顶与长廊','广场与玻璃穹顶','背影','山谷里的水面','石墙与拱门','天窗下的雕像','傍晚的石塔','车窗外的草地','石巷尽头','橱窗与雕塑','金色的光柱','树间的雕像','彩窗与吊灯','日落时的球场','圆形天窗','橙色云层下的飞鸟','门洞里的夜市','水上的小船']:['The tower and two hands','Three views of the square','An afternoon out','Last light on the beach','Venice from the bow','Two after dark','A view through the arch','A lamp and a bell tower','Fountain at night','A warm little shop','A town below the peak','A spire in the trees','Dome and gallery','The glass arcade','A figure in the shadows','Across the valley','The stone arches','A statue in the skylight','A stone tower at dusk','Grass through a train window','At the end of the lane','The window display','A shaft of light','A statue in the trees','Stained glass','Dusk on the pitch','An opening in the dome','Birds under orange clouds','The night market','Boats on the water']
let photo=0,light=false,lightIndex=0;
function imageFor(i){
 const id=photoOrder[wrap(i,30)],im=el('img');im.src='assets/photos/'+id+'.jpg';im.alt=captions[id-1];im.draggable=false;im.dataset.photo=wrap(i,30);return im
}
function lightbox(i){
 light=true;lightIndex=wrap(i,30);
 const im=imageFor(lightIndex);
 if(!dlg.open){
   modal('', '<div class="photoBig"></div><div class="views"><button data-cmd="lightPrev" aria-label="'+tr("Previous","上一张")+'">'+ic('left')+'</button><button data-cmd="lightNext" aria-label="'+tr("Next","下一张")+'">'+ic('right')+'</button></div>',true);
   swipe($('.photoBig'),step=>lightbox(lightIndex+step))
 }
 $('#dlgtitle').textContent=im.alt;
 $('.photoBig').replaceChildren(im);enter(im,0,5,230)
}
function activeTopic(key){
 all('[data-route]').forEach(n=>{if(n.dataset.route===key)n.setAttribute('aria-current','page');else n.removeAttribute('aria-current')})
}
activeTopic(document.body.dataset.page)
if(slug){
 const p=$('#reading');
 function update(){p.value=100*window.scrollY/Math.max(1,$('article').getBoundingClientRect().bottom+window.scrollY-innerHeight)}
 window.addEventListener('scroll',update,{passive:true});update()
}
document.addEventListener('click',e=>{
 const print=e.target.closest('[data-print]')
 if(print){lightbox(+print.dataset.print);return}
 if(e.target.closest('.snap')){lightbox(Math.floor(Math.random()*photoOrder.length));return}
 const zoom=e.target.closest('a.zoom')
 if(zoom){
   e.preventDefault();light=false;const pic=$('img',zoom);modal(pic.alt,'',true);let image=el('img');image.src=zoom.href;image.alt=pic.alt
   if(zoom.closest('figure.plate, #panorama, .hall, #outfits, .mri-study, #ctviews, #roi')||zoom.href.includes('museum-posters')){
     const detail=el('button','inspect')
     detail.setAttribute('aria-label',tr('Toggle full resolution','切换原始尺寸'))
     detail.setAttribute('aria-pressed','false')
     detail.onclick=e=>{
       const big=detail.getAttribute('aria-pressed')==='true',box=image.getBoundingClientRect()
       const x=e.detail?(e.clientX-box.x)/box.width:.5,y=e.detail?(e.clientY-box.y)/box.height:.5
       detail.setAttribute('aria-pressed',String(!big))
       detail.scrollLeft=big?0:image.width*x-detail.clientWidth/2
       detail.scrollTop=big?0:image.height*y-detail.clientHeight/2
     }
     detail.append(image);panel.append(detail)
   }else panel.append(image)
   return
 }
 const target=e.target.closest('button');if(!target)return;

 switch(target.dataset.cmd){

 case 'search':library();break
 case 'saved':library(true);break
 case 'save':{
   const add=!saved.includes(slug);saved=add?[...saved,slug]:saved.filter(s=>s!==slug);const ok=save('saved',saved);savedUI();if(add)pop(target,7);tell(ok?(add?tr('Bookmarked','已加入收藏夹'):tr('Bookmark removed','已移出收藏夹')):tr('Local storage unavailable','浏览器未开启本地存储'));break}
 case 'close':dlg.close();break
 case 'up':window.scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});break
 case 'lightPrev':lightbox(lightIndex-1);break
 case 'lightNext':lightbox(lightIndex+1);break

 }
})
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.target.matches('input,textarea,select')||e.altKey||e.ctrlKey||e.metaKey)return;
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(d&&dlg.open&&light)lightbox(lightIndex+d)
 else if(!dlg.open&&e.key==='/'){e.preventDefault();library()}

 else if(home&&!dlg.open){
   if(d||e.key==='Escape')roomKey(e,d)
 }
})
all('.print img').forEach(pic=>{
 const button=pic.closest('[data-print]')
 pic.alt=captions[photoOrder[+button.dataset.print]-1]
 button.setAttribute('aria-label',tr('View ','放大查看')+pic.alt)
})
$('.language').addEventListener('click',e=>{if(location.hash)e.currentTarget.hash=location.hash})
if(!home&&location.hash==='#selected-work')library()
if(home){
 const hashes={games:'museum',hardware:'switch',ai:'prefix',photos:'photos',photography:'photos',tools:'bindery'}
 const k=location.hash.slice(1)
 if(Object.hasOwn(hashes,k))location.replace(page(hashes[k]))
 else if(k.startsWith('story-')&&posts.some(p=>'story-'+p.id===k))location.replace(page(k.slice(6)))
 else if(k==='hello'||k==='contact')location.hash='about'
}
