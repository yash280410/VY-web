const SUPABASE_URL='YOUR_SUPABASE_URL', KEY='YOUR_PUBLISHABLE_KEY';
const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let data=[],tab='All';
// ripple on every button
addEventListener('pointerdown',e=>{const b=e.target.closest('button,.btn');if(!b||b.matches('.heart'))return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='rip';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),500)});
// velocity tilt
function tilt(el){let px=0,pt=0;el.addEventListener('pointermove',e=>{if(calm||el.dataset.drag)return;const v=(e.clientX-px)/Math.max(e.timeStamp-pt,16);px=e.clientX;pt=e.timeStamp;el.style.transform=`rotateY(${Math.max(-14,Math.min(14,v*9))}deg)`});el.addEventListener('pointerleave',()=>el.style.transform='')}
// skeleton, then content
const cards=$('#cards');
cards.innerHTML='<div class="card skel"><div class="bar short"></div><div class="bar"></div></div>'.repeat(4);
function render(){const q=$('#q').value.toLowerCase(),list=data.filter(p=>(tab=='All'||p.g==tab)&&(p.t+p.d).toLowerCase().includes(q));cards.innerHTML=list.map(p=>`<article class="card"><h3>${p.t}</h3><p>${p.d}</p></article>`).join('');$('#empty').hidden=!!list.length;cards.querySelectorAll('.card').forEach(tilt)}
fetch('projects.json').then(r=>r.json()).then(j=>{data=j;render()}).catch(()=>cards.textContent='Demos could not load. Open the site through a web server.');
// tabs
const move=b=>{$('#pill').style.width=b.offsetWidth+'px';$('#pill').style.transform=`translateX(${b.offsetLeft}px)`};
all('.tabs button').forEach(b=>b.onclick=()=>{$('.tabs .on').classList.remove('on');b.classList.add('on');tab=b.textContent;move(b);render()});
document.fonts.ready.then(()=>move($('.tabs .on')));
// search
$('#sbtn').onclick=()=>{if($('.search').classList.toggle('open'))$('#q').focus()};
$('#q').oninput=()=>{render();$('#demo').scrollIntoView()};
// menu opens from its button
const menu=$('#menu'),mb=$('#mbtn');
const setMenu=o=>{menu.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
mb.onclick=()=>{const r=mb.getBoundingClientRect();menu.style.top=r.bottom+8+'px';menu.style.right=innerWidth-r.right+'px';menu.style.transformOrigin='top right';setMenu(!menu.classList.contains('open'))};
addEventListener('click',e=>{if(e.target!==mb&&!mb.contains(e.target))setMenu(false)});
// magnetic
all('.mag').forEach(b=>{b.onpointermove=e=>{if(calm||e.pointerType!='mouse')return;const r=b.getBoundingClientRect();b.style.translate=`${(e.clientX-r.x-r.width/2)*.25}px ${(e.clientY-r.y-r.height/2)*.4}px`};b.onpointerleave=()=>b.style.translate=''});
// draggable window and heart
const w=$('#drag');let x=0,y=0,sx,sy;tilt(w);
w.onpointerdown=e=>{if(e.target.closest('button'))return;w.dataset.drag=1;sx=e.clientX-x;sy=e.clientY-y;w.setPointerCapture(e.pointerId)};
w.addEventListener('pointermove',e=>{if(!w.dataset.drag)return;x=Math.max(-60,Math.min(60,e.clientX-sx));y=Math.max(-60,Math.min(60,e.clientY-sy));w.style.translate=`${x}px ${y}px`});
w.onpointerup=w.onpointercancel=()=>delete w.dataset.drag;
$('.heart').onclick=e=>{const h=e.currentTarget;h.setAttribute('aria-pressed',h.getAttribute('aria-pressed')!='true')};
$('#theme').onchange=e=>document.documentElement.classList.toggle('dark',e.target.checked);
// keep send button above the keyboard
const vv=window.visualViewport;
vv&&vv.addEventListener('resize',()=>document.documentElement.style.setProperty('--kb',Math.max(0,innerHeight-vv.height-vv.offsetTop)+'px'));
// form
let id=crypto.randomUUID();
$('#f').onsubmit=async e=>{e.preventDefault();const f=e.target,b=$('.send'),m=$('#msg'),d=Object.fromEntries(new FormData(f));if(d.website)return;delete d.website;d.consent=true;d.id=id;
b.disabled=true;b.classList.add('busy');m.textContent='Sending…';
try{const r=await fetch(SUPABASE_URL+'/rest/v1/leads',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(d)});if(!r.ok&&r.status!=409)throw 0;m.textContent='Enquiry received. Reference: '+id.slice(0,8);f.reset();id=crypto.randomUUID()}
catch{m.textContent='Not saved. Please message us on WhatsApp.'}
b.disabled=false;b.classList.remove('busy')};
