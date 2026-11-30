/* Progressive enhancement; content remains visible without JavaScript. */
const root=document.documentElement;
const menu=document.querySelector('.menu'),nav=document.querySelector('.nav');
const mq=matchMedia('(prefers-reduced-motion: reduce)'),mobile=matchMedia('(max-width:900px)');
function closeMenu(){if(!menu||!nav)return;menu.setAttribute('aria-expanded','false');nav.classList.remove('open')}
if(menu&&nav){menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));nav.classList.toggle('open',open)});nav.addEventListener('click',e=>{if(e.target.closest('a'))closeMenu()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});mobile.addEventListener('change',closeMenu);root.classList.add('js')}
let reveal;
function setupReveal(){
 if(reveal)reveal.disconnect();
 const items=[...document.querySelectorAll('[data-motion]')];
 items.forEach(el=>el.classList.remove('motion-pending'));
 if(mq.matches||!('IntersectionObserver' in window))return;
 reveal=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.remove('motion-pending');entry.target.classList.add('motion-in');reveal.unobserve(entry.target)}}},{threshold:.08,rootMargin:'0px 0px -24px'});
 for(const el of items){if(el.getBoundingClientRect().top>innerHeight+30&&!el.classList.contains('motion-in')){el.classList.add('motion-pending');reveal.observe(el)}}
}
setupReveal();mq.addEventListener('change',setupReveal);
const progress=document.querySelector('.progress'),hero=document.querySelector('.hero-media'),timeline=document.querySelector('.timeline');
let queued=false;
function frame(){queued=false;const scroll=scrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight);if(progress)progress.style.transform='scaleX('+Math.min(1,scroll/max)+')';if(hero){const rect=hero.getBoundingClientRect();const y=(!mq.matches&&!mobile.matches&&rect.bottom>0&&rect.top<innerHeight)?Math.max(-18,Math.min(18,scroll*.04)):0;hero.style.setProperty('--shift',y+'px')}if(timeline){const rect=timeline.getBoundingClientRect();const f=mq.matches?1:Math.max(0,Math.min(1,(innerHeight*.82-rect.top)/(Math.max(rect.height,240))));timeline.style.setProperty('--progress',f)}}
function schedule(){if(!queued){queued=true;requestAnimationFrame(frame)}}
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule,{passive:true});mq.addEventListener('change',schedule);schedule();
const toc=[...document.querySelectorAll('.toc a')];
if(toc.length&&'IntersectionObserver' in window){const obs=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){toc.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id))}}},{rootMargin:'-15% 0px -65% 0px'});document.querySelectorAll('.article section[id]').forEach(s=>obs.observe(s))}
addEventListener('pageshow',()=>{closeMenu();setupReveal();schedule()});
