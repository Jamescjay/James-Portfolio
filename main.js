const glow=document.createElement('div');glow.className='glow';document.body.prepend(glow);
const root=document.documentElement,links=[...document.querySelectorAll('.rail a[href*="#"]')];
const U='<svg viewBox="0 0 100 10" preserveAspectRatio="none"><path pathLength="1" d="M2 6 C25 1,50 10,98 3"/></svg>';
// Wrap lines (<br>-separated in [data-lines]) so each can slide up from a mask.
document.querySelectorAll('[data-lines]').forEach(el=>{
  el.innerHTML=el.innerHTML.split(/<br\s*\/?>/).map((t,i)=>`<span class="ln"><span style="--i:${i}">${t}</span></span>`).join('');});
document.querySelectorAll('.note').forEach(n=>n.insertAdjacentHTML('beforeend',U));
// Colour worlds: the page crossfades to whichever scene fills the screen.
// Light mode uses each scene's own colours. Dark mode is pitch black (#000) with white text,
// and each scene's accent is lifted toward white so it stays readable on black.
const isDark=()=>root.dataset.mode==='dark';
const lift=hex=>{const n=parseInt(hex.slice(1),16),c=[n>>16&255,n>>8&255,n&255];
  if((.299*c[0]+.587*c[1]+.114*c[2])/255>.6)return hex;return'#'+c.map(v=>Math.round(v+(255-v)*.45).toString(16).padStart(2,'0')).join('')};
const metaTheme=document.querySelector('meta[name=theme-color]');let cur=null;
const paint=()=>{if(!cur)return;const dk=isDark();
  root.style.setProperty('--bg',dk?'#000000':cur.bg);root.style.setProperty('--fg',dk?'#FFFFFF':cur.fg);root.style.setProperty('--accent',dk?lift(cur.accent):cur.accent);
  if(metaTheme)metaTheme.content=dk?'#000000':cur.bg};
const sw=document.querySelector('.theme');
const setMode=m=>{if(m==='dark')root.dataset.mode='dark';else delete root.dataset.mode;
  try{localStorage.setItem('theme',m)}catch(e){}
  if(sw)sw.setAttribute('aria-checked',m==='dark');paint();
  if(!cur&&metaTheme)metaTheme.content=m==='dark'?'#000000':'#F4F6FB'};
if(sw){sw.setAttribute('aria-checked',isDark());sw.addEventListener('click',()=>setMode(isDark()?'light':'dark'))}
const worlds=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting||!e.target.dataset.bg)return;const d=e.target.dataset;
  document.body.classList.toggle('copilot',d.theme==='copilot');cur={bg:d.bg,fg:d.fg,accent:d.accent};paint();
  links.forEach(a=>a.classList.toggle('on',a.getAttribute('href').endsWith('#'+e.target.id)));
  const wk=document.querySelector('.rail a[href="index.html#microsoft"]');if(wk&&document.getElementById('microsoft'))wk.classList.toggle('on',['microsoft','vialo','kemi','cravea'].includes(e.target.id));
}),{threshold:.45});
document.querySelectorAll('.scene').forEach(s=>worlds.observe(s));
// Reveals + count-up.
const count=el=>{const to=+el.dataset.to,t0=performance.now();(function f(t){const p=Math.min((t-t0)/1400,1);
  el.textContent=Math.round(to*(1-Math.pow(1-p,3))).toLocaleString()+(el.dataset.s||'');if(p<1)requestAnimationFrame(f)})(t0)};
const rv=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('in');
  if(e.target.dataset.to)count(e.target);rv.unobserve(e.target)}),{threshold:.2});
document.querySelectorAll('[data-lines],.rv,figure,.note,[data-to],.msl').forEach(x=>rv.observe(x));
// Reading progress.
// Cursor dot, with a label over projects; buttons lean toward the pointer.
const dot=document.querySelector('.dot'),lab=dot.querySelector('b');
addEventListener('pointermove',e=>{dot.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
  const t=e.target.closest('a,figure');dot.classList.toggle('big',!!t);lab.textContent=t?(t.matches('a')?'Open':(t.matches('figure')&&!t.closest('[data-soon]')?'':'Soon')):'';
  document.querySelectorAll('.btn').forEach(b=>{const r=b.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
    b.style.transform=Math.hypot(dx,dy)<110?`translate(${dx*.25}px,${dy*.25}px)`:''})});

// Expanders.
document.querySelectorAll('.dt>button').forEach(b=>b.addEventListener('click',()=>{
  const o=b.parentElement.classList.toggle('open');b.setAttribute('aria-expanded',o);b.firstChild.textContent=o?'Hide details':'Show details';}));
// Fast page loads: prefetch pages on hover/touch and once the browser is idle. No transition overlay.
const pf=new Set(),warm=a=>{if(pf.has(a.href))return;pf.add(a.href);const l=document.createElement('link');l.rel='prefetch';l.href=a.href;document.head.append(l)};
const pages=[...document.querySelectorAll('a[href$=".html"],a[href*=".html#"]')];
pages.forEach(a=>{a.addEventListener('pointerenter',()=>warm(a),{once:true});a.addEventListener('touchstart',()=>warm(a),{once:true,passive:true})});
(window.requestIdleCallback||setTimeout)(()=>pages.forEach(warm));
// Images lean toward the pointer and drift as you scroll.
document.querySelectorAll('figure:not(.strip figure):not(.cut)').forEach(f=>{const i=f.querySelector('img');
  f.addEventListener('pointermove',e=>{const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    i.style.transform=`scale(1.04) rotateY(${x*5}deg) rotateX(${-y*5}deg)`});
  f.addEventListener('pointerleave',()=>i.style.transform='')});

// Mobile menu.
const rail=document.querySelector('.rail'),mb=document.querySelector('.menu');
const shut=()=>{rail.classList.remove('open');mb.setAttribute('aria-expanded',false);document.body.style.overflow=''};
mb.addEventListener('click',()=>{const o=rail.classList.toggle('open');mb.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''});
addEventListener('keydown',e=>{if(e.key==='Escape')shut()});matchMedia('(min-width:821px)').addEventListener('change',e=>{if(e.matches)shut()});
rail.querySelectorAll('ul a').forEach(a=>a.addEventListener('click',()=>{rail.classList.remove('open');document.body.style.overflow=''}));
// Hero: a glass bubble drifts behind the name, breathes, and leans toward the cursor.
const hero=document.querySelector('.hero');
if(hero){
 const cv=hero.querySelector('canvas'),ctx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let W,H,mx=.5,my=.5,px=0,py=0,boost=0,vis=true;const N=72,TAU=Math.PI*2;
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=hero.clientWidth;H=hero.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)};
 size();addEventListener('resize',size);
 hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height;boost=1});
 new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(hero);
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
 const path=p=>{ctx.beginPath();let m=mid(p[N-1],p[0]);ctx.moveTo(m[0],m[1]);for(let i=0;i<N;i++){m=mid(p[i],p[(i+1)%N]);ctx.quadraticCurveTo(p[i][0],p[i][1],m[0],m[1])}ctx.closePath()};
 (function frame(ts){requestAnimationFrame(frame);if(!vis)return;const t=calm?0:ts/1000;
  px+=((mx-.5)*W*.1-px)*.04;py+=((my-.5)*H*.08-py)*.04;boost*=.97;
  const R=Math.min(W*.34,H*.36),cx=W/2+px,cy=H*.48+py+Math.sin(t*.6)*H*.012,pts=[];
  for(let i=0;i<N;i++){const a=i/N*TAU,k=1+(.07+.05*boost)*Math.sin(3*a+t*.9)+(.05+.04*boost)*Math.sin(5*a-t*1.3)+.035*Math.sin(2*a+t*.55)+.02*Math.sin(8*a+t*1.8);
   pts.push([cx+Math.cos(a)*R*k*1.12,cy+Math.sin(a)*R*k*.98])}
  ctx.clearRect(0,0,W,H);
  // soft floor shadow so it reads as an object, not a stain
  const dk=isDark();
  let g=ctx.createRadialGradient(cx,cy+R*1.12,0,cx,cy+R*1.12,R*.9);g.addColorStop(0,dk?'rgba(90,120,255,.14)':'rgba(40,60,120,.16)');g.addColorStop(1,dk?'rgba(90,120,255,0)':'rgba(40,60,120,0)');
  ctx.save();ctx.translate(0,cy+R*1.12);ctx.scale(1,.18);ctx.translate(0,-(cy+R*1.12));ctx.fillStyle=g;ctx.fillRect(0,0,W,H*3);ctx.restore();
  path(pts);g=ctx.createRadialGradient(cx-R*.35,cy-R*.45,R*.05,cx,cy,R*1.3);
  if(dk){g.addColorStop(0,'rgba(62,68,98,.95)');g.addColorStop(.5,'rgba(24,27,42,.95)');g.addColorStop(1,'rgba(7,8,14,.95)')}
  else{g.addColorStop(0,'rgba(255,255,255,.98)');g.addColorStop(.5,'rgba(226,232,246,.85)');g.addColorStop(1,'rgba(150,168,214,.7)')}ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();
  g=ctx.createLinearGradient(0,cy,0,cy+R*1.1);g.addColorStop(0,'rgba(59,91,255,0)');g.addColorStop(1,dk?'rgba(90,120,255,.34)':'rgba(59,91,255,.22)');ctx.fillStyle=g;ctx.fillRect(0,cy,W,R*1.2);
  ctx.beginPath();ctx.ellipse(cx-R*.42,cy-R*.58,R*.36,R*.15,-.6,0,TAU);g=ctx.createRadialGradient(cx-R*.42,cy-R*.58,0,cx-R*.42,cy-R*.58,R*.36);
  g.addColorStop(0,dk?'rgba(255,255,255,.3)':'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fill();ctx.restore();
  g=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);if(dk){g.addColorStop(0,'rgba(255,255,255,.7)');g.addColorStop(.5,'rgba(120,140,220,.28)');g.addColorStop(1,'rgba(255,255,255,.5)')}
  else{g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(180,195,235,.5)');g.addColorStop(1,'rgba(255,255,255,.9)')}
  ctx.lineWidth=2.5;ctx.strokeStyle=g;path(pts);ctx.stroke()
 })(0)}

// Walkthrough player: steps through the annotated screens like a short video.
const STEPS=[
 ['Before approval','Pull signals','The person asks Copilot to look for evidence in their work. Nothing runs in the background.'],
 ['Before approval','Signals wait for review','Each objective shows how many signals need a decision. The banner says what approving them unlocks.'],
 ['Before approval','Edit or archive','Objectives can be edited or archived. Archived ones are kept for 30 days, then deleted.'],
 ['After approval','Approve, and Copilot steps in','Once the signals are approved, the objective gains emerging insights and a reflection.'],
 ['After approval','Emerging insights','Copilot ties the approved signals into one thread, with dates, so each claim can be traced.'],
 ['After approval','Reflection','A short read on how the objective is going, including what the evidence does not show yet.'],
 ['After approval','Labelled and dated','The block is marked as Copilot-generated. Other objectives keep their own review queue.']];
const DUR=4200,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('.demo').forEach(d=>{
  const st=d.querySelector('.stage'),cap=d.querySelector('.cap'),segs=[...d.querySelectorAll('.seg button')],pp=d.querySelector('.pp');
  let i=0,t,paused=still,inView=false;d.style.setProperty('--dur',DUR+'ms');
  const show=n=>{i=n;st.dataset.img=n>=3?'after':'before';
    st.querySelectorAll('.bx').forEach(b=>b.classList.toggle('on',b.dataset.s.split(' ').includes(''+n)));
    cap.classList.add('sw');setTimeout(()=>{const s=STEPS[n];cap.children[0].textContent=s[0];cap.children[1].textContent=s[1];cap.children[2].textContent=s[2];cap.classList.remove('sw')},still?0:250);
    segs.forEach((g,k)=>{g.classList.remove('cur');g.classList.toggle('done',k<n)});void d.offsetWidth;segs[n].classList.add('cur')};
  const run=()=>{clearTimeout(t);if(paused||!inView)return;t=setTimeout(()=>{show((i+1)%STEPS.length);run()},DUR)};
  const setPaused=p=>{paused=p;d.classList.toggle('paused',p);pp.setAttribute('aria-label',p?'Play walkthrough':'Pause walkthrough');clearTimeout(t);if(!p){show(i);run()}};
  pp.addEventListener('click',()=>setPaused(!paused));
  segs.forEach((g,k)=>g.addEventListener('click',()=>{show(k);run()}));
  new IntersectionObserver(es=>{inView=es[0].isIntersecting;if(inView){if(!paused){show(i);run()}}else clearTimeout(t)},{threshold:.5}).observe(d);
  d.classList.toggle('paused',paused);show(0);
});

// Section navigator (right side): highlights the stage in view, click to jump.
(()=>{const nav=document.querySelector('.toc');if(!nav)return;const L=[...nav.querySelectorAll('a')],S=L.map(a=>document.querySelector(a.getAttribute('href')));
const spy=()=>{let k=0;S.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<innerHeight*.4)k=i});
if(innerHeight+scrollY>=document.body.scrollHeight-4)k=S.length-1;L.forEach((a,i)=>a.classList.toggle('on',i===k))};
addEventListener('scroll',spy,{passive:true});addEventListener('resize',spy);spy()})();

// Research carousel
document.querySelectorAll('.car').forEach(c=>{const t=c.querySelector('.track'),sl=[...t.children],d=c.querySelector('.dots');
  sl.forEach((_,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label','Go to card '+(i+1));b.onclick=()=>go(i);d.appendChild(b)});
  const dots=[...d.children],cur=()=>Math.round(t.scrollLeft/t.clientWidth),go=i=>t.scrollTo({left:((i%sl.length)+sl.length)%sl.length*t.clientWidth,behavior:'smooth'});
  const mark=()=>dots.forEach((b,i)=>b.classList.toggle('on',i===cur()));
  c.querySelector('.prev').onclick=()=>go(cur()-1);c.querySelector('.next').onclick=()=>go(cur()+1);
  t.addEventListener('scroll',mark,{passive:true});addEventListener('resize',mark);mark()});
