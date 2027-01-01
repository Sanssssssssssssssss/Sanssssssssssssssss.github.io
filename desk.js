'use strict'
;(()=>{
 // One bounded entry per article, one flag per discovered object. No visitor ID.
 const readKey=id=>'leaf-1-'+id, objects=['key','rocket','gbc','terminal','board','notes','dial','lamp']
 const valid=x=>Number.isSafeInteger(x?.at)&&x.at>0&&typeof x.anchor==='string'&&
   Number.isFinite(x.offset)&&x.offset>=0&&x.offset<=1&&Number.isInteger(x.pc)&&x.pc>=0&&x.pc<=100
 function recent(){
   return posts.map(post=>({post,mark:get(readKey(post.id))})).filter(({mark})=>valid(mark))
     .sort((a,b)=>b.mark.at-a.mark.at)
 }
 function ticket({post,mark}){
   const a=el('a','silk')
   a.href=page(post.id)+'#resume'
   a.append(el('b','',post.name),el('span','',mark.pc+'%'))
   a.setAttribute('aria-label',tr('Continue reading ','接着读 ')+post.title+' · '+mark.pc+'%')
   a.style.setProperty('--point',mark.pc+'%')
   return a
 }
 function refresh(){
   if(!home)return
   const old=$('#atelier .silk'),last=recent().find(r=>r.mark.pc<99)
   if(last){
     if(old)old.replaceWith(ticket(last))
     else $('#atelier').append(ticket(last))
   }else old?.remove()
   for(const key of objects) $('.world .'+key)?.classList.toggle('found',get('found-'+key)===true)
 }
 if(home){
   refresh()
   if(get('visited')===true){
     setTimeout(()=>{if(!document.hidden&&!dlg.open&&!mode)wink()},950)
   }else save('visited',true)
   // Remember the object only when it was opened, never on hover.
   document.addEventListener('click',e=>{
     const n=e.target.closest('.spot')
     const key=objects.find(k=>n?.classList.contains(k))
     if(key){save('found-'+key,true);n.classList.add('found')}
   },true)
   for(const [hash,key] of [['#player-two','key'],['#snap','rocket'],['#tape','board']]){
     if(location.hash===hash){save('found-'+key,true);refresh()}
   }
   addEventListener('pageshow',refresh)
   addEventListener('storage',e=>{
     if(e.key===null||/^sans-(?:leaf-|found-|visited)/.test(e.key))refresh()
   })
 }
 let cancel=()=>{}
 document.addEventListener('showmarks',()=>{
   const marks=recent()
   const last=marks.find(r=>r.mark.pc<99),list=$('.hits',panel)
   const shelf=el('div','shelf'),note=el('div','shelf-note')
   if(last){
     const go=el('a','resume-note'),name=el('strong','',last.post.name)
     go.href=page(last.post.id)+'#resume'
     go.append(el('span','',tr('Keep reading','接着读')),name)
     const line=el('span','readline'),meter=el('i')
     meter.style.setProperty('--point',last.mark.pc+'%')
     line.append(meter,el('small','',last.mark.pc+'%'));go.append(line)
     note.append(go)
   }else{
     const browse=el('button','ink-link',tr('Browse the notes','去翻翻手记'))
     browse.type='button';browse.onclick=()=>library()
     note.append(el('strong','',list.childElementCount?tr('For another night','留着慢慢看'):tr('Save a page for later','留一页，明晚看')))
     if(!list.childElementCount){
       const hint=el('span','save-hint')
       hint.innerHTML=tr('Tap '+ic('saved')+' on a note.','点文章上的 '+ic('saved')+' 就好。')
       note.append(hint)
     }
     note.append(browse)
   }
   shelf.append(bookplate('night-reader'),note)
   panel.prepend(shelf)
   if(list.childElementCount&&last)list.before(el('div','shelf-label',tr('Saved notes','收藏的手记')))
   if(!marks.length&&!get('visited')&&!objects.some(k=>get('found-'+k)))return
   const details=el('details','desk-marks')
   details.append(el('summary','',marks.length?tr('Reading history','阅读记录'):tr('On this device','这台设备上的记录')))
   for(const r of marks)details.append(ticket(r))
   const clear=el('button','',tr('Clear reading positions and discoveries','清除阅读进度和彩蛋记录'))
   clear.onclick=()=>{
     if(!clear.armed){clear.armed=true;clear.textContent=tr('Clear now? Bookmarks and scores stay.','再点一次清除。收藏和最高分会保留');return}
     cancel()
     try{
       for(const p of posts)localStorage.removeItem('sans-'+readKey(p.id))
       for(const k of objects)localStorage.removeItem('sans-found-'+k)
       localStorage.removeItem('sans-visited')
       refresh();library(true);$('[data-cmd=close]',dlg)?.focus()
       tell(tr('Reading history cleared','阅读进度和彩蛋记录已清除'))
     }catch{tell(tr('Browser storage unavailable','本地存储不可用'))}
   }
   details.append(clear);panel.append(details)
 })

 if(slug){
   // Store a location between durable landmarks. Localised paragraphs may split or merge.
   const prose=$('.prose'),key=readKey(slug)
   // Three translations open a section in a paragraph where the other has a heading.
   // Locate the paragraph by its accompanying demo, independent of translated text.
   const intro=$('link[href="plates.css"]')&&{udp:!cn&&'p:has(+ .udp-recording)',fold:!cn&&'p:has(+ p + #workshop)',pi:cn&&'p:has(+ #mail)'}[slug]
   const seen=new Map()
   let section=0
   const stops=all(':scope > :is(h2,h3,figure,details,.proof'+(intro?','+intro:'')+')',prose).map(node=>{
     const name=node.id||node.tagName.toLowerCase(),i=(seen.get(name)||0)+1
     seen.set(name,i)
     const legacy=name+'-'+i
     return {node,legacy,id:node.matches('h2,p')?'section-'+(++section):legacy}
   })
   stops.unshift({node:prose,id:'start'})
   const checkpoints=()=>stops.filter(s=>s.node.offsetHeight>0).map(s=>({...s,y:s.node.getBoundingClientRect().top+scrollY}))
   const lead=()=>Math.min(132,innerHeight*.19)
   const range=()=>Math.max(1,$('article').getBoundingClientRect().bottom+scrollY-innerHeight)
   let dirty=false,pending,restoring=false,lastRead=0
   cancel=()=>{dirty=false;clearTimeout(pending)}
   function record(){
     if(!dirty||restoring||dlg.open)return
     cancel()
     const y=scrollY+lead(),st=checkpoints()
     if(y<st[0].y||scrollY<60)return
     let at=st[0],next
     for(const s of st){if(s.y>y){next=s;break}at=s}
     const offset=next?Math.min(1,(y-at.y)/Math.max(1,next.y-at.y)):0
     lastRead=Date.now()
     save(key,{at:lastRead,anchor:at.id,offset,pc:Math.min(100,Math.round(100*scrollY/range()))})
   }
   function resume(){
     const mark=get(key)
     if(!valid(mark))return
     lastRead=mark.at
     restoring=true
     function place(){
       const st=checkpoints(),i=st.findIndex(s=>s.id===mark.anchor||s.legacy===mark.anchor)
       const y=i<0?range()*mark.pc/100:st[i].y+((st[i+1]?.y||st[i].y)-st[i].y)*mark.offset-lead()
       scrollTo({top:Math.max(0,y),behavior:'instant'})
     }
     // Keep the target steady through late fonts and media, release on first input.
     const ready=new ResizeObserver(place),events=['wheel','touchstart','pointerdown','keydown']
     function stop(){
       if(!restoring)return
       ready.disconnect();restoring=false
       events.forEach(e=>removeEventListener(e,stop))
     }
     ready.observe(prose)
     events.forEach(e=>addEventListener(e,stop,{passive:true}))
     place();setTimeout(stop,2400)
   }
   // All the figure scripts have now run, so a deep link has a stable target.
   const figure=location.hash&&document.getElementById(location.hash.slice(1))
   if(figure&&figure.matches('figure')&&prose.contains(figure)){
     figure.scrollIntoView({block:'start',behavior:'instant'})
   }
   if(location.hash==='#resume'){
     try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
     resume()
   }
   addEventListener('hashchange',()=>{if(location.hash==='#resume')resume()})
   addEventListener('scroll',()=>{
     if(restoring||document.hidden||dlg.open)return
     dirty=true;clearTimeout(pending);pending=setTimeout(record,320)
   },{passive:true})
   addEventListener('pagehide',record)
   document.addEventListener('visibilitychange',()=>{if(document.hidden)record()})
   addEventListener('storage',e=>{if(e.key===null||e.key==='sans-'+key&&e.newValue===null)cancel()})
   $('.language').addEventListener('click',e=>{
     record()
     // The language link lives above the prose. Return to this visit's last paragraph.
     if(lastRead&&get(key)?.at===lastRead)e.currentTarget.hash='resume'
   })
 }
 const camera=$('.contact-end .wave')
 if(camera){
   camera.insertAdjacentHTML('beforeend','<svg class="rangefinder" viewBox="0 0 58 44" aria-hidden="true"><g stroke="#241f1c" stroke-width="2.2"><rect x="4" y="10" width="48" height="28" rx="4" fill="#263335"/><path fill="#e8c28c" d="M5 19V11H52V19ZM8 7H18V11H8Z"/><path stroke="#b3e6df" d="M40 15h7"/><circle cx="27" cy="25" r="12" fill="#edd6ad"/><circle cx="27" cy="25" r="8" fill="#215966"/><path stroke="#c7f8ef" d="M22 24q2-4 5-4"/></g><path class="popflash" fill="#fffac8" d="M44 1l2 10 10-3-7 7 8 6-11-2-2 10-2-10-10 2 8-6-8-7 10 3Z"/></svg>')
   camera.addEventListener('click',()=>{
     if(reduce.matches)return
     $('.popflash',camera).animate([{opacity:0},{opacity:1,offset:.12},{opacity:0}],{duration:460})
   })
 }
 // Load moving frames only in view. The still and the original zoom link always work.
 for(const v of all('video[data-loop]')){
   let visible=false
   const render=()=>{
     if(!visible||reduce.matches||document.hidden){v.pause();v.classList.remove('rolling');return}
     if(!v.hasAttribute('src'))v.src=v.dataset.loop // never request a clip before it enters the viewport
     v.muted=true
     v.play().catch(()=>v.classList.remove('rolling'))
   }
   v.onplaying=()=>{if(visible&&!reduce.matches)v.classList.add('rolling')}
   v.onerror=()=>{if(!reduce.matches)$('img',v.parentNode).src=v.closest('a').href}
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;render()}).observe(v)
   document.addEventListener('visibilitychange',render)
   reduce.addEventListener('change',render)
 }
})()
