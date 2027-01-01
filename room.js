'use strict'
const room=$('#atelier'),tv=$('.television'),avatar=$('.robot')
const navigation=all('nav a')
let mode='',channel=0,paused=reduce.matches
const channelStatus=el('span','sr')
channelStatus.setAttribute('role','status')
tv.after(channelStatus)
let channelTimer,tuneRequest=0,showing=0
function canRotate(){
 return !paused&&!mode&&!document.hidden&&!dlg.open&&!tv.matches(':hover,:focus')
}
function scheduleChannel(){
 clearTimeout(channelTimer)
 if(!paused)channelTimer=setTimeout(()=>{
   if(canRotate())setChannel(channel+1,true)
   else scheduleChannel()
 },8400)
}
async function setChannel(i,automatic=false){
 // The dial can run ahead of the glass while a cover loads.
 clearTimeout(channelTimer)
 const request=++tuneRequest
 channel=wrap(i,posts.length)
 const p=posts[channel],pic=new Image()
 pic.alt=tr('Read ','阅读')+p.title
 pic.src='assets/'+p.id+'/small.webp'
 try{
   await pic.decode()
 }catch{
   if(request!==tuneRequest)return
   if(!automatic)tell(tr('No signal. Try the next channel.','没收到信号，再拧一格试试。'))
   scheduleChannel()
   return
 }
 if(request!==tuneRequest)return
 if(automatic&&!canRotate())channel=showing
 else{
   showing=channel
   $('.inset',tv).replaceChildren(pic,el('i','sweep'))
   tv.href=page(p.id)
   if(!automatic)channelStatus.textContent=pic.alt
 }
 scheduleChannel()
}
function power(){
 const b=$('.power')
 b.innerHTML=ic(paused?'start':'pause')
 b.title=paused?tr('Play TV','让电视轮播'):tr('Pause TV','暂停电视轮播');b.setAttribute('aria-label',b.title)
 scheduleChannel()
}
function roomKey(e,d){
 if(d&&!mode&&!e.defaultPrevented){e.preventDefault();setChannel(channel+d)}
}
function wink(){if(reduce.matches||avatar.classList.contains("blinking"))return;avatar.classList.add('wink');setTimeout(()=>avatar.classList.remove('wink'),320)}
function lamp(){
 const on=document.body.classList.toggle('dimmed')
 $('.lamp').setAttribute('aria-pressed',on)
 wink()
}
avatar.addEventListener('pointerenter',wink)
function prints(){
 const track=$('.line')
 for(const i of [0,2]){
  const b=el('button'),im=imageFor(i,true)
  b.append(im);b.onclick=()=>{photo=i;lightbox(i)};track.append(b)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-cmd]')
 switch(b?.dataset.cmd){
  case 'rocket':openRocket();break
  case 'drawer':openDrawer();break
  case 'music':showTape();break
  case 'tune':setChannel(channel+1);break
  case 'lamp':lamp();break
  case 'pause':paused=!paused;power();break
 }
})
new IntersectionObserver(([e])=>{mode=e.isIntersecting?'':'about';document.dispatchEvent(new Event('roomview'))}).observe(room)
reduce.addEventListener('change',e=>{if(e.matches){paused=true;power()}})
prints();power()
function blink(){
 if(!mode&&!document.hidden&&!reduce.matches&&!dlg.open&&!avatar.matches('.wink,.blinking')){
   const sleepy=(new Date().getHours()<5||document.body.classList.contains('dimmed'))&&Math.random()<.34
   avatar.classList.toggle('sleepy',sleepy)
   avatar.classList.add('blinking')
   setTimeout(()=>avatar.classList.remove('blinking','sleepy'),sleepy?1660:300)
 }
}
function breathe(){
 blink()
 if(Math.random()<.19)setTimeout(blink,420)
 setTimeout(breathe,3300+Math.random()*3500)
}
setTimeout(breathe,1850)

// Bounds and paths are in pixels of the two original illustrations.
// Cut the glass out along its inner edge, and leave the clothespins in front.
const layouts=[
 {width:1672,height:941,
  eyes:['15 4.85 -4.95 15 700.07 455.14','15.6 5.1 -4.94 14.9 732.96 465.48'],
  surfaces:[
   [1188,330,120,104,'M1195 339 Q1196 336 1200 335.4 C1227 331 1262 329 1299 334.3 Q1305 335 1305.5 340 C1306.7 365 1304 403 1301.5 424 Q1301 430 1295 431 C1265 434 1222 433 1196 428 Q1191 427 1190.5 423 C1188.2 400 1189 362 1195 339Z'],
   [469,423,146,111,'M471 432 Q471 427 476 427 Q537 423.4 602 425.2 Q607 425.2 608 430 C611 459 613 501 613.7 521 Q614 526 610 526.8 Q550 531.8 482 532.4 Q477 532.5 476 527 Q472.6 477 471 432Z'],
   [1377,112,67,102,'M1384.6 119.1 L1415.6 115.9 L1415.5 118.3 Q1416.6 121 1423.7 119 L1424.4 114.9 L1443 112.5 L1434.8 208.6 L1377.8 213Z',-4.1,-5.6],
   [1458,93,49,87,'M1461.7 104.2 L1477.2 100.6 L1478 103.9 L1486.8 102.5 L1486.6 98.5 L1506 93.5 L1506.4 171 L1462.9 179Z',.8,-11.6],
   [1522,54,55,75,'M1522.3 70 L1539.5 64.8 L1540.8 68 L1549 66 L1549 61.5 L1572.1 54.5 L1576 114 L1526 127.9Z',-3.6,-16]
  ],
  outlines:{
   rocket:'M602 148 Q603 151 590 158 Q579 165 564 168 Q566 186 553 189 L551 174 L557 173 L557 169 Q543 171 534 170 L532 174 L530 168 L527 167 Q517 174 506 174 Q508 169 519 162 Q512 161 515 156 Q506 155 498 150 Q501 144 524 149 Q528 145 536 142 L534 132 Q537 129 542 130 L550 138 Q564 134 579 138 Q596 141 602 148Z',
   board:'M257 704 L258 672 L251 656 L256 654 L263 655 L264 645 L275 640 L286 644 L314 638 L319 642 L388 627 L414 642 L411 652 L466 640 L511 641 L520 653 L520 664 L532 671 L492 685 L472 697 L418 705 L372 720 L355 732 L355 743 L321 749 L301 739 L297 722 L257 705 Z',
   hardware:'M100 436 Q96 431 96 414 L96 316 Q95 293 104 293 L123 292 Q205 295 274 303 Q284 304 284 315 L286 427 Q286 435 277 436 L213 440 L200 440 L170 442 L154 443 L113 444 Q98 444 99 433',
   ai:'M420 543 Q413 541 417 509 L422 460 Q426 424 432 419 Q439 413 476 411 Q534 410 610 409.5 Q621 410 623 419 L634 535 Q635 542 626 544 L623 544 L633 544 Q638 545 645 552 Q628 550 616 563 Q610 572 619 574 L637 579 L647 585 Q626 586 626 608 L539 622 Q532 623 525 619 L458 599 L457 580 Q467 555 439 558 L438 550 Q436 545 415 544',
   games:'M1184 581 L1184 554 L1186.5 540 Q1187 536 1193 534 L1255 513 L1256 498 Q1256 493 1261 492 C1286 484 1321 488 1342 500 L1342 524 L1403 529 Q1411 530 1411 537 L1412 548 L1412 582 L1402 587 Q1376 585 1372 593 L1371 601 L1360 608 L1306 600 Q1287 603 1287 611 L1266 608 L1242 607 C1244 623 1234 654 1223 660 Q1209 667 1209 650 L1208 631 L1191 629 Q1162 672 1149 665 Q1137 661 1149 622 Q1112 659 1106 630 Q1107 607 1128 590 Q1140 573 1172 578 Q1181 576 1189 580',
   photos:'M1239 764 L1239 698 Q1229 697 1232 688 Q1233 685 1239 686 L1240 664 Q1240 659 1262 657 L1262 655 C1263 649 1289 650 1293 656 Q1304 651 1325 657 L1332 659 L1349 652 L1381 656 L1388 663 L1427 667 Q1442 670 1441 682 L1440 711 Q1447 711 1445 722 L1440 726 L1440 788 Q1439 805 1416 803 L1343 790 Q1319 791 1305 785 L1245 774 Q1239 773 1239 761',
   robot:'M661 631 Q627 625 626 593 Q627 586 651 583 Q652 581 660 581 L649 581 L643 578 C628 578 633 569 615 574 Q611 566 619 563 Q629 549 643 553 Q654 539 673 550 L679 549 Q679 543 689 541 Q691 535 686 534 Q682 526 689 520 Q679 509 699 505 L696 499 Q662 486 667 465 Q657 445 677 429 Q688 401 740 408 L747.8 395.7 C735 386 741 365.3 758.1 365.3 C779.7 365.3 780.7 397.7 759.7 399 L751.7 412.7 Q800 421 795 461 Q805 477 787 500 L780 504 Q784 511 766 516 C788 529 794 508 816 506 Q827 504 832 516 Q804 515 821 541 L821 556 Q801 543 783 552 L777 553 L777 568 L781 570 L781 585 Q791 600 771 618 C750 635 714 637 680 629 Q658 635 648 628',
   notes:'M481 692 Q546 657 590 652 Q609 649 626 665 Q643 646 795 627 Q802 626 810 634 L880 691 L797 715 L823 740 L800 741 L797 757 L765 766 L764 778 L742 783 L727 776 L689 781 L682 778 L648 786 L539 819 Q527 823 519 813 L484 756 L490 749 L478 728 L472 694 Z',
   key:'M871 637 Q871 633 876 632 L899 626 Q897 621 903 619 Q912 615 918 618 L926 626 Q927 633 920 634 Q913 635 910 632 L897 636 L895 640 L890 640 L887 644 L882 644 L879 641 Q873 643 871 637',
   gbc:'M918 770 L1001 659 Q1006 654 1018 656 L1089 670 Q1097 671 1097 682 L1096 690 L1031 803 Q1024 815 1009 812 L928 795 Q912 792 918 770',
   lamp:'M1351 299 Q1352 292 1360 291 Q1383 259 1424 255 Q1426 248 1432 247 L1440 228 Q1445 220 1458 221 Q1468 209 1474 226 L1481 232 Q1484 235 1477 253 L1480 259 L1479 274 Q1509 307 1502 341 C1503 387 1345 336 1351 299',
   dial:'M1265 453 C1266 441 1316 440 1314 454 C1314 468 1262 465 1265 452',
   print0:'M1180 456 Q1171 454 1171 438 Q1167 364 1178 322 Q1180 314 1190 314 L1205 312 L1206 300 L1258 296 L1273 298 L1273 309 L1327 311 Q1353 313 1362 325 L1386 355 Q1391 381 1387 411 L1379 426 L1371 454 Q1367 462 1312 464 Q1248 466 1178 456',
   terminal:'M466 550 Q461 550 460 537 L456 423 Q456 414 465 413 Q531 410 610 410 Q621 410 622 419 L633 535 Q634 542 624 544 L467 552 Z',
   print2:'M1381 113 L1416 109.5 L1418 83.5 L1428 82.7 L1426 107.7 L1449 104.6 L1439.5 218 L1372 222.4 Z',
   print3:'M1457.5 97 L1476.6 92.4 L1475.4 53.6 L1485 51.8 L1486.3 89.6 L1510.6 84.5 L1511.1 181 L1457.9 190 Z',
   print4:'M1517.2 64 L1538 57 L1535.8 23 L1546.6 21 L1548.5 53 L1577.5 43 L1582.2 124.4 L1521.4 139.5 Z'
  }},
 {width:941,height:1672,
  eyes:['15.45 5.35 -5.42 15.64 420.54 790.19','15.75 5.38 -5.39 15.52 454.21 801.42'],
  surfaces:[
   [635,661,99,92,'M639.3 668 Q639.7 664.2 644 664 C668 661 706 664 729 669 Q733 670 733 674 C733 700 732 727 729.4 747 Q729 752 723 752 C697 753 666 750 642 745 Q637 744 637 739 C635 717 636 685 639.3 668Z'],
   [215,739,138,120,'M217 755 Q217 749 223 748 Q275 743 337 740.2 Q342.5 740 343 745 Q350 788 352 836 Q352 842 347 842 Q285 853 230 858 Q224.8 858 224 852 Q217 797 217 755Z'],
   [750,307,59,96,'M752.6 315.8 L776.5 312.6 L776.5 314 L785.8 313 L786 311.2 L808 307.7 L804.7 396.6 L750.5 402Z',-1.6,-7],
   [819,266,50,84,'M824.6 278.6 L839.5 274 L840 277 L849 275 L849 271.6 L866.5 266 L869 339 L826.4 348.8Z',-2,-14.8],
   [877,239,49,74,'M877.5 256 L889 252.1 L889.6 254.6 L899 252 L899 248.2 L921 239.8 L925.6 299 L882.8 311.8Z',-4.7,-18]
  ],
  outlines:{
   rocket:'M376 320 Q379 322 372 329 Q360 341 340 346 Q341 364 329 366 L326 350 L332 349 L332 347 Q318 350 309 349 L306 354 L304 348 L302 347 Q291 356 280 356 Q284 350 293 344 Q288 343 290 337 L271 332 Q272 325 297 329 Q302 324 310 321 L306 310 Q310 307 315 308 L323 315 Q351 307 376 320Z',
   board:'M132 1098 L128 1070 L140 1066 L140 1058 L166 1050 L186 1058 L190 1039 L267 1011 L290 1022 L290 1040 L361 1013 L405 1028 L417 1049 L358 1077 L308 1091 L273 1103 L213 1132 L210 1148 L181 1135 L149 1116 L144 1099 Z',
   hardware:'M54 733 Q47 728 47 709 L45 604 Q45 590 57 590 L66 590 Q138 590 210 593 Q216 594 217 604 L221 710 Q221 720 214 720 L74 736 Q49 737 52 730',
   ai:'M164 900 L159 889 L162 825 L172 745 Q172 734 182 733 Q204 725 273 724 L345 723 Q356 723 356 735 L370 852 Q371 860 361 860 L369 861 L381 873 Q358 869 338 891 Q333 901 360 911 L383 920 Q339 925 342 952 L283 966 L234 950 L232 930 L214 918 L211 903 L167 900',
   games:'M669 884 L670 874 L672 865 Q673 862 680 859 L731 846 L732 832 Q732 825 741 825 Q772 819 801 839 L801 863 L849 877 Q858 880 858 887 L860 923 L820 943 L704 914 L696 913 Q688 893 668 888 M699 996 Q705 967 718 960 Q722 950 740 948 Q758 946 762 951 Q773 946 788 952 Q830 963 829 990 Q827 1036 809 1035 Q798 1035 800 1002 L784 1001 Q752 1042 740 1039 Q731 1037 738 1001 L732 996 Q709 1019 701 1011 Q697 1006 701 990',
   photos:'M691 1207 L691 1140 Q682 1141 684 1135 Q686 1131 691 1130 L691 1111 Q690 1103 713 1100 L713 1095 C716 1091 731 1093 742 1095 Q748 1089 774 1093 L781 1097 L792 1093 L819 1097 L829 1105 L875 1113 Q887 1115 884 1133 L884 1159 Q891 1159 888 1168 L883 1171 L883 1231 Q881 1246 858 1241 L797 1231 Q778 1244 756 1224 L696 1212 Q691 1212 691 1203',
   robot:'M396 979 Q342 984 338 943 Q336 928 359 931 L358 922 L385 921 L373 918 Q348 917 338 902 Q342 889 358 888 Q362 877 375 877 Q381 870 395 877 L400 875 Q397 860 406 856 Q395 846 410 842 L406 831 Q379 823 381 801 Q373 778 395 761 Q406 727 457 740 L463 726.8 C452.2 717.6 457 696.8 475.1 696.8 C498 696.8 498.3 731.4 474.6 731.4 L469.6 744.5 Q516 758 512 801 Q522 817 499 838 Q486 841 483 843 Q509 867 524 841 Q536 832 546 850 Q514 848 530 882 L527 889 L499 886 L481 889 L481 905 Q493 924 478 949 Q461 981 421 981 Q390 980 384 977',
   notes:'M213 1148 L228 1134 Q290 1090 340 1075 Q351 1072 360 1082 Q369 1072 483 1027 Q490 1024 497 1031 L602 1118 L559 1130 L549 1128 L454 1188 L453 1204 L431 1212 L400 1230 L292 1282 L276 1241 L264 1216 L247 1223 L242 1210 L246 1203 L211 1150',
   key:'M517 1007 Q516 1002 520 1000 L546 991 Q546 986 552 984 Q558 982 563 985 Q574 982 569 990 Q576 1000 561 1000 L554 996 L533 1003 L535 1008 L530 1009 L529 1013 L524 1013 L522 1009 Q516 1010 517 1005',
   gbc:'M490 1231 L565 1124 Q569 1117 580 1119 L651 1134 Q661 1135 660 1152 L597 1266 Q590 1280 577 1277 L498 1255 Q487 1254 490 1231',
   lamp:'M696 586 Q714 550 754 544 L761 536 L770 516 Q773 510 786 511 Q798 499 802 514 L809 517 Q813 521 805 541 L805 556 C837 597 844 647 795 639 Q726 628 699 603 Q692 596 696 586',
   dial:'M701 770 C700 759 742 759 743 773 C742 784 699 783 701 768',
   print0:'M620 759 Q615 695 623 651 Q625 641 665 640 C694 639 755 644 778 651 Q785 653 795 678 L796 693 L789 696 L799 739 L790 745 L787 764 L783 772 Q773 780 742 781 C706 781 634 772 625 768 Q619 766 620 756',
   terminal:'M207 852 L202 745 Q201 733 212 731 Q271 723 347 724 Q355 724 357 742 L369 848 Q370 857 361 859 L223 878 Q214 880 213 868 L207 850',
   print2:'M747.5 309 L776.5 305 L777.6 279 L786 278.8 L786 303.8 L812.6 299.5 L809 404.5 L745 410.7 Z',
   print3:'M818.1 271.7 L837.3 265.9 L835.5 234.6 L844.4 232.3 L847 263.6 L870 256 L874.1 348.4 L822 360.2 Z',
   print4:'M873 248.3 L888.1 243 L883 212 L892.7 209.3 L897.2 238.1 L925.1 229 L931.2 307.2 L879 323 Z'
  }}
]
// One highlight for the scene and its navigation. The two crops have different geometry.
;(()=>{
 const world=$('.world'),portrait=matchMedia('(max-aspect-ratio: 1/1)')
 const screens=[tv,$('.terminal'),...all('.line>*')]
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.classList.add('pencil')
 svg.setAttribute('preserveAspectRatio','none')
 svg.setAttribute('aria-hidden','true')
 svg.innerHTML='<defs><radialGradient id="pool" gradientUnits="userSpaceOnUse"><stop offset=".37" stop-color="#ffc785" stop-opacity=".11"/><stop offset=".68" stop-color="#130e18" stop-opacity=".06"/><stop offset="1" stop-color="#02030c" stop-opacity=".32"/></radialGradient></defs><g class="selection"><rect fill="url(#pool)" width="100%" height="100%"/><path class="trace" pathLength="1"/><path class="rays" d="M-8 -6l-2 -13 M1 -4l8 -19 M10 2l13 -8"/></g>'
 world.append(svg)
 const defs=$('defs',svg),pool=$('#pool',svg),trace=$('.trace',svg),rays=$('.rays',svg)
 // The painted eye remains still. Each shutter hides its full extent as the light narrows.
 const visor=document.createElementNS(svg.namespaceURI,'g')
 visor.classList.add('visor')
 defs.insertAdjacentHTML('beforeend','<radialGradient id="shutter"><stop stop-color="#101820"/><stop offset=".78" stop-color="#101820"/><stop offset="1" stop-color="#101820" stop-opacity="0"/></radialGradient>')
 for(const side of ['left','right']){
   visor.insertAdjacentHTML('beforeend','<g class="'+side+'"><circle r="1" fill="url(#shutter)"/><rect class="pupil" x="-.5" y="-.5" width="1" height="1" rx=".07" fill="#85e4b9"/></g>')
 }
 svg.prepend(visor)
 const items=[...all('.spot',world),...screens.filter(n=>!n.matches('.spot'))]
 const names=new Map(items.map(n=>[n,n.classList.contains('spot')?n.classList[1]:'print'+screens.indexOf(n)]))
 // Trace and pointer hit area use the same silhouette. Retain generous touch areas.
 const hits=items.map(n=>{
   const hit=document.createElementNS(svg.namespaceURI,'svg')
   hit.setAttribute('class','hit')
   hit.setAttribute('preserveAspectRatio','none')
   hit.setAttribute('aria-hidden','true')
   hit.append(document.createElementNS(svg.namespaceURI,'path'));n.append(hit)
   return hit
 })
 const pointer=document.createElementNS(svg.namespaceURI,'g')
 pointer.classList.add('pencilClue')
 pointer.innerHTML='<path d="M-69 -16Q-58 -35 -43 -27C-32 -21 -46 -10 -50 -20S-35 -35 -22 -18Q-12 -5 0 0M-10 -1L1 0L-3 -10" stroke-linecap="round" stroke-linejoin="round"/><path d="M-75 -10v10m-5 -5h10" stroke-linecap="round"/>'
 $('.selection',svg).append(pointer)
 const routes=new Map(navigation.map(n=>[n.dataset.route,n]))
 const links=new Map(navigation.map(n=>[n,$('.spot.'+n.dataset.route)]))
 const maskPaths=screens.map((n,i)=>{
   const inside=el('span','inset')
   inside.append(n.firstElementChild);n.append(inside)
   const cp=document.createElementNS(svg.namespaceURI,'clipPath')
   cp.id='edge'+i;cp.setAttribute('clipPathUnits','objectBoundingBox')
   cp.append(document.createElementNS(svg.namespaceURI,'path'));defs.append(cp)
   inside.style.clipPath='url(#edge'+i+')'
   return cp.firstChild
 })
 let layout,active,guided
 function select(item){
   const target=guided||links.get(item)||item
   if(active===target)return
   active?.classList.remove('lit')
   routes.get(names.get(active))?.classList.remove('marked')
   svg.classList.remove('drawing')
   active=target
   if(!active)return
   const key=names.get(active)
   active.classList.add('lit')
   routes.get(key)?.classList.add('marked')
   trace.setAttribute('d',layout.outlines[key])
   const {x,y,width:w,height:h}=trace.getBBox()
   const size=Math.max(w,h)
   pool.setAttribute('cx',x+w/2);pool.setAttribute('cy',y+h/2);pool.setAttribute('r',Math.max(188,1.56*size))
   rays.setAttribute('transform','translate('+(x+w+4)+' '+(y+3)+') scale('+Math.min(1.35,.56+size/340)+')')
   if(guided){
     const unit=layout.width/world.offsetWidth,side=x+w/2>layout.width/2?1:-1
     const bottom=key==='rocket'&&!portrait.matches
     pointer.setAttribute('transform','translate('+(side===1?x-6*unit:x+w+6*unit)+' '+(y+h/2)+') scale('+(unit*side)+' '+(unit*(bottom?-1:1))+')')
   }
   svg.classList.add('drawing')
 }
 function fit(){
   layout=layouts[+portrait.matches]
   const {width,height,surfaces}=layout
   svg.setAttribute('viewBox','0 0 '+width+' '+height)
   layout.eyes.forEach((matrix,i)=>visor.children[i].setAttribute('transform','matrix('+matrix+')'))
   surfaces.forEach(([x,y,w,h,d,skewX,skewY],i)=>{
     const n=screens[i]
     for(const [prop,value] of Object.entries({x:x/width,y:y/height,w:w/width,h:h/height})){
       n.style.setProperty('--'+prop,value*100+'%')
     }
     maskPaths[i].setAttribute('d',d)
     maskPaths[i].setAttribute('transform','scale('+(1/w)+' '+(1/h)+') translate('+(-x)+' '+(-y)+')')
     if(i>1)$('img',n).style.transform='skew('+skewX+'deg,'+skewY+'deg)'
   })
   hits.forEach((hit,i)=>{
     const n=items[i],style=getComputedStyle(n)
     const bounds=['x','y','w','h'].map((k,j)=>parseFloat(style.getPropertyValue('--'+k))*(j%2?height:width)/100)
     hit.setAttribute('viewBox',bounds.join(' '))
     hit.firstChild.setAttribute('d',layout.outlines[names.get(n)])
   })
   const prev=active;active=null;select(prev)
 }
 // Keyboard focus takes precedence until the pointer moves into another object.
 for(const n of [...items,...navigation]){
   n.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')select(n)})
   n.addEventListener('pointerdown',()=>select(n))
   n.addEventListener('focus',()=>select(n))
   n.addEventListener('blur',()=>{if(active===(links.get(n)||n))select(null)})
   n.addEventListener('pointerleave',()=>{
     if(active===(links.get(n)||n))select(document.activeElement.matches(':focus-visible')&&(names.has(document.activeElement)||links.has(document.activeElement))?document.activeElement:null)
   })
 }
 document.addEventListener('pointercancel',()=>select(null))
 window.addEventListener('blur',()=>select(null))
 window.addEventListener('pagehide',()=>select(null))
 // The guide points to the same objects people can tap without a hint.
 // Their silhouette and target stay registered when the room changes crop.
 const touch=matchMedia('(max-width:780px), (any-pointer:coarse)')
 const trail=el('div','fireflies')
 const title=tr('Find secrets','找彩蛋')
 const sigil=`<svg class="littleLight" viewBox="0 0 55 32" fill="none" aria-hidden="true">
   <path d="M1 23C15 31 30 6 21 7C12 8 20 32 37 18" stroke="currentColor" stroke-width="1.5" stroke-dasharray="1 4" stroke-linecap="round"/>
   <path class="sparkWing" d="M41 4Q42 14 51 15Q43 16 41 26Q40 16 31 15Q40 14 41 4Z" fill="#ffde88"/>
   <path d="M50 2v7m-3-3h6M32 19v6m-3-3h6" stroke="#fff2c9" stroke-linecap="round"/></svg>`
 trail.innerHTML=`<button class="findSecrets" aria-expanded="false" aria-controls="clues">${sigil}<span>${title}</span></button>
   <div id="clues" hidden role="group" aria-label="${title}">
     <button aria-label="${tr('Previous clue','上一件')}">${ic('left')}</button>
     <button class="follow"><span aria-live="polite"></span>${ic('upRight')}</button>
     <button aria-label="${tr('Next clue','下一件')}">${ic('right')}</button>
     <button aria-label="${tr('Put the clues away','收起提示')}">${ic('close')}</button>
   </div>`
 room.append(trail)
 const launcher=$('.findSecrets',trail),strip=$('#clues',trail)
 const [previous,follow,next,close]=all('button',strip)
 const stops=[
   ['key','Red key','红钥匙'],['terminal','Little whale','屏幕里的小鲸'],
   ['rocket','Toy rocket','窗边的火箭'],['gbc','Pocket console','透明掌机'],
   ['notes','Open book','摊开的书'],['board','Circuit board','桌上的电路板'],
   ['dial','TV dial','电视旋钮'],['lamp','Desk lamp','小台灯']
 ].map(([key,en,zh])=>({key,node:$('.spot.'+key,world),label:tr(en,zh)}))
 let cursor=0
 function show(i){
   cursor=wrap(i,stops.length)
   const {node,label,key}=stops[cursor]
   guided=node
   room.classList.add('seeking')
   launcher.setAttribute('aria-expanded','true')
   launcher.hidden=true
   strip.hidden=false
   $('span',follow).textContent=label
   const action=node.getAttribute('aria-label')
   follow.setAttribute('aria-label',action&&!action.includes(label)?label+' · '+action:action||label)
   select(node)
   // Start a new pencil stroke even after the previous one has finished.
   if(!paused&&!reduce.matches)trace.animate([{strokeDasharray:1,strokeDashoffset:1},{strokeDasharray:1,strokeDashoffset:0}],{duration:330,easing:'ease-out'})
   svg.classList.toggle('tinyFind',key==='dial'||key==='key')
 }
 function fold(restore=false){
   if(!guided)return
   guided=null
   cursor=wrap(cursor+1,stops.length)
   room.classList.remove('seeking')
   svg.classList.remove('tinyFind')
   strip.hidden=true;launcher.hidden=false
   launcher.setAttribute('aria-expanded','false')
   select(null)
   if(restore&&touch.matches)launcher.focus({preventScroll:true})
 }
 function move(step){show(cursor+step)}
 launcher.onclick=()=>{
   const j=stops.findIndex((_,offset)=>!stops[wrap(cursor+offset,stops.length)].node.classList.contains('found'))
   show(cursor+Math.max(0,j))
   follow.focus({preventScroll:true})
 }
 previous.onclick=()=>move(-1)
 next.onclick=()=>move(1)
 close.onclick=()=>fold(true)
 follow.onclick=()=>{
   const target=guided
   if(!target)return
   fold(true)
   target.click()
 }
 swipe(strip,move)
 strip.onkeydown=e=>{
   if(e.key==='Escape')fold(true)
   else if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(e.key==='ArrowLeft'?-1:1)
   else return
   e.preventDefault();e.stopPropagation()
 }
 document.addEventListener('click',e=>{if(guided&&!trail.contains(e.target))fold()},true)
 document.addEventListener('focusin',e=>{if(guided&&!trail.contains(e.target))fold()})
 document.addEventListener('roomview',()=>{if(mode)fold()})
 touch.addEventListener('change',()=>{if(!touch.matches)fold()})
 window.addEventListener('pagehide',()=>fold())

 portrait.addEventListener('change',fit);fit()
})()

function openRocket(){
 const alt=tr('A photo collage. Rocket leans over a railing beside Thanos in gold armour.','实拍拼照。火箭浣熊从栏杆后探出头，身旁站着穿金色盔甲的灭霸。')
 modal(tr('A snapshot from orbit','一张太空合照'),
  '<div class="keepsake snapshot"><figure>'+
   '<div class="photoBooth" role="img" aria-label="'+alt+'">'+
   '<img src="assets/art/rocket.jpg" alt=""><img class="titan" src="assets/art/thanos.png" alt="">'+
   '<img class="rail" src="assets/art/rocket.jpg" alt=""></div>'+
   '<figcaption>'+tr('One snap. Everyone’s still here.','咔嚓一声，谁也没消失。')+
    '<svg viewBox="0 0 80 50" aria-hidden="true"><path d="M8 32C9 10 23 9 29 24C38 6 55 11 50 24Q46 34 24 43Q17 33 11 28M59 10l5-7M62 18l12-5M61 25l8 2"/></svg>'+
   '</figcaption></figure>'+
    '<a class="photoSources" href="assets/art/credits.html" target="_blank" rel="noopener">'+
    tr('Photo collage · Contributor19 &amp; Chris','实拍拼照 · Contributor19 与 Chris')+' ↗</a></div>')
}

// A postcard from the desk. Links are reachable only when the card is face down.
function openDrawer(){
 const title=tr('For Player Two','写给 2P')
 const best=get('bay-score',0)
 const caption=Number.isSafeInteger(best)&&best>0?tr('Your best at Lantern Bay · ','灯火湾，最高分还在 · ')+best.toLocaleString():tr('I saved you the yellow one.','给你留了个黄色的手柄。')
 const invite=tr('Turn it over','翻到背面'),back=tr('See the picture','看正面')
 modal(title,
  '<div class="keepsake"><div class="turntable">'+
   '<div class="pictureFace"><div class="padPicture">'+
    '<img src="assets/art/drawer.webp" alt="'+tr('The cat watches as the little computer offers a controller.','猫盯着小金人递来的黄色手柄。')+'">'+
    '<a class="takePad" href="'+page('harbour')+'" aria-label="'+tr('Take the gold controller. Play Lantern Bay.','接过金色手柄，玩灯火湾。')+'">'+
    '<svg viewBox="916 209 354 226" fill="none" aria-hidden="true">'+
    '<path class="padWire" d="M956 351Q944 310 980 276Q1011 246 1068 268L1174 283Q1224 291 1231 324Q1198 322 1213 346L1225 351Q1214 372 1184 383L1174 402L1045 378Q982 404 956 351Z"/>'+
    '<g class="padLights"><ellipse cx="1129" cy="334" rx="18" ry="16"/><ellipse cx="1178" cy="326" rx="18" ry="16"/></g>'+
    '<path class="padStar" d="M1168 213Q1169 241 1190 242Q1169 244 1168 270Q1166 244 1144 242Q1166 241 1168 213ZM1210 239Q1211 256 1223 257Q1211 259 1210 275Q1209 259 1197 257Q1209 256 1210 239Z"/>'+
    '</svg></a></div><span>'+caption+'</span><i aria-hidden="true"></i>'+
    '<button class="turnPhoto" aria-label="'+caption+' '+invite+'"></button></div>'+
   '<div class="letterFace" inert><div class="stamp"><img alt="" src="assets/art/leica.webp"><svg viewBox="0 0 124 60" aria-hidden="true"><path d="M3 19C25 34 40 1 65 17M3 27C25 42 40 9 65 25M3 35C25 50 40 17 65 33"/><circle cx="85" cy="28" r="25"/><circle cx="85" cy="28" r="22"/></svg></div>'+
   '<strong>'+tr('Dear Player Two,','嘿，2P，')+'</strong>'+
   '<p>'+tr('Your pick. I’m still browsing the ','今晚你挑吧。要我来，光翻')+
    '<a href="'+page('cartlane')+'">'+tr('cartridge covers','卡带封面')+'</a>'+tr('.','就能翻一晚上。')+'</p>'+
   '<p>'+tr('Before we quit, ','关机前记得')+'<a href="'+page('museum')+'">'+tr('leave a note','留张纸条')+'</a>'+tr(' for tomorrow. “Back to the docks for the key.”','，写一句「明天回码头拿钥匙」。')+'</p>'+
   '<p><a href="'+page('coop')+'">'+tr('Same time tomorrow?','明晚还这个点儿？')+'</a></p>'+
   '<img class="autograph" alt="Sans" src="assets/art/sans.webp"></div>'+
  '</div><div class="postcardActions"><a class="playCard" href="'+page('harbour')+'">'+
   '<svg viewBox="0 0 36 24" fill="none" aria-hidden="true"><path d="M5 7Q7 1 14 4Q18 5 22 4Q29 1 31 7L34 18Q34 24 28 20L24 16H12L8 20Q2 24 2 18Z" fill="#ffd477" stroke="#ffedbb" stroke-width="1.3"/><path d="M10 7V13M7 10H13" stroke="#33271a" stroke-linecap="round" stroke-width="2.2"/><circle cx="22" cy="11" r="1.65" fill="#703f22"/><circle cx="26" cy="8" r="1.65" fill="#703f22"/></svg>'+
   tr('Play Lantern Bay','玩灯火湾')+'</a><button class="flipPrint"><span>'+invite+'</span><svg viewBox="0 0 42 26" aria-hidden="true"><path d="M2 5 Q26 34 39 5 M27 10 L39 4 40 18"/></svg></button></div></div>')
 const scene=$('.keepsake'),front=$('.pictureFace'),letter=$('.letterFace'),flip=$('.flipPrint')
 function turn(){
   resetPad()
   const shown=scene.classList.toggle('turned')
   front.inert=shown;letter.inert=!shown
   $('span',flip).textContent=shown?back:invite
   flip.focus({preventScroll:true})
 }
 const pad=$('.takePad',front)
 let timer
 function resetPad(){
   clearTimeout(timer);pad.classList.remove('starting')
 }
 function cleanup(){
   resetPad()
   window.removeEventListener('pageshow',resetPad)
   dlg.removeEventListener('keydown',arrows)
 }
 pad.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||reduce.matches)return
   e.preventDefault()
   if(pad.classList.contains('starting'))return
   pad.classList.add('starting')
   timer=setTimeout(()=>{if(dlg.open&&pad.isConnected&&!front.inert)location.assign(pad.href);else resetPad()},440)
 }
 $('.playCard',scene).onclick=e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();pad.click()}}
 window.addEventListener('pageshow',resetPad)
 $('.turnPhoto',front).onclick=flip.onclick=turn
 letter.onclick=e=>{if(!e.target.closest('a'))turn()}
 function arrows(e){
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();turn()}
 }
 dlg.addEventListener('keydown',arrows)
 dlg.addEventListener('close',cleanup,{once:true})
 swipe(front,turn)
}

function showTape(){
 const sound=window.studioSound
 const icon=d=>`<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`
 const key=(cls,title,d)=>`<button class="${cls}" aria-label="${title}" title="${title}">${icon(d)}</button>`
 // RMS of the supplied recording, in equal windows across the tape.
 const envelope=[2,2,2,2,2,2,2,3,17,17,17,16,17,18,18,17,18,17,18,17,18,20,20,20,21,19,21,21,19,15,17,18,19,21,19,19,23,23,22,22,23,22,22,20,18,18,19,21,20,19,20,20,18,20,20,19,20,20,17,19,19,21,20,19,21,22,22,14,14,14,21,21,22,21,23,23,23,22,23,21,23,24,26,24,24,25,24,25,27,16,2,2]
 const bars=envelope.map((h,i)=>`M${i*3+1} ${15-h/2}v${h}`).join('')
 modal(tr('Tonight’s tape','今晚的磁带'),`<div class="tapes">
   <div class="deckHead">
     <img src="assets/art/sans.webp" alt="Sans">
     <i class="deckStripes"></i><span>STEREO</span><i class="deckLight"></i>
     <i class="grille"></i>
   </div>
   <div class="bayGlass">
     <a class="tapeLink" href="https://lnk.to/chilldspot_Up" target="_blank" rel="noopener noreferrer" aria-label="chilldspot · UP ↗" title="chilldspot · UP ↗">
       <img src="assets/art/up-cassette.webp" alt="chilldspot · UP" width="1110" height="694">
       <i class="hub supply"></i><i class="hub takeup"></i>
     </a>
     <span class="track" hidden></span>
     <button class="useUp" hidden>↶ UP</button>
   </div>
   <div class="dialGlass">
     <output class="played">0:00</output>
     <label class="tapePath">
       <svg viewBox="0 0 276 30" preserveAspectRatio="none" aria-hidden="true"><path d="${bars}"/></svg>
       <svg viewBox="0 0 276 30" preserveAspectRatio="none" aria-hidden="true"><path d="${bars}"/></svg>
       <i></i>
       <input class="seek" aria-label="${tr('Seek','播放进度')}" type="range" min="0" step="0.1" value="0">
     </label>
     <output class="length">3:35</output>
   </div>
   <div class="deckBottom">
     <div class="piano">
       ${key('rew',tr('Back 10 seconds','后退 10 秒'),'M11 5v14L1 12Zm11 0v14l-10-7Z')}
       <button class="listen">${icon('M5 3v18l15-9Z')}${icon('M5 4h5v16H5zM14 4h5v16h-5z')}</button>
       ${key('fwd',tr('Forward 10 seconds','前进 10 秒'),'M2 5v14l10-7Zm11 0v14l10-7Z')}
       ${key('chooseTrack',tr('Load local audio','换一盘本机音乐'),'M3 14l9-11 9 11ZM3 17h18v3H3Z')}
     </div>
     <label class="dial" title="${tr('Volume','音量')}">
       <i></i><span></span><b>VOL</b>
       <input type="range" class="gain" min="0" max="100" aria-label="${tr('Volume','音量')}">
     </label>
   </div>
 </div>`)
 const deck=$('.tapes'),gain=$('.gain',deck)
 const input=el('input');input.type='file';input.accept='audio/*'
 $('.chooseTrack',deck).onclick=()=>input.click()
 $('.listen',deck).onclick=sound.toggle
 $('.rew',deck).onclick=()=>sound.jump(-10)
 $('.fwd',deck).onclick=()=>sound.jump(10)
 $('.seek',deck).oninput=e=>sound.seek(+e.target.value)
 $('.useUp',deck).onclick=()=>sound.change()
 input.onchange=()=>{if(input.files?.[0])sound.change(input.files[0])}
 // Drag vertically or sideways. A tap sets the knob to the indicated angle.
 let drag
 gain.onpointerdown=e=>{
   e.preventDefault()
   gain.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,start:+gain.value,moved:false}
 }
 gain.onpointermove=e=>{
   if(!drag||!gain.hasPointerCapture(e.pointerId))return
   const d=e.clientX-drag.x+drag.y-e.clientY
   if(Math.abs(d)>2)drag.moved=true
   if(drag.moved)sound.setVolume((drag.start+d*.77)/100)
 }
 gain.onpointerup=e=>{
   if(!drag)return
   if(!drag.moved){
     const r=gain.getBoundingClientRect()
     const a=Math.atan2(e.clientX-r.x-r.width/2,r.y+r.height/2-e.clientY)
     sound.setVolume(.5+a*180/Math.PI/280)
   }
   drag=null
 }
 gain.onpointercancel=()=>{drag=null}
 gain.onwheel=e=>{e.preventDefault();sound.setVolume((+gain.value-Math.sign(e.deltaY)*4)/100)}
 gain.oninput=()=>sound.setVolume(+gain.value/100)
 sound.show()
}

function openKeepsake(){
 const hash=location.hash
 if(hash==='#player-two'&&!dlg.open)openDrawer()
 else if(hash==='#snap')openRocket()
 else if(hash==='#tape')showTape()
 else return
 // A dismissed keepsake should stay closed on reload or language change.
 dlg.addEventListener('close',()=>{
   if(!dlg.open&&location.hash===hash){
     try{history.replaceState(history.state,'',location.href.split('#')[0])}catch{}
   }
 },{once:true})
}
window.addEventListener('hashchange',openKeepsake)
openKeepsake()
