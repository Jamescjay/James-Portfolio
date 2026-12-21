const glow=document.createElement('div');glow.className='glow';document.body.prepend(glow);
const root=document.documentElement,links=[...document.querySelectorAll('.rail a[href*="#"],.rail a[data-go]')],key=a=>a.dataset.go||(a.getAttribute('href').split('#')[1]||'');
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
  if(!cur&&metaTheme)metaTheme.content=m==='dark'?'#000000':'#FFFFFF'};
if(sw){sw.setAttribute('aria-checked',isDark());sw.addEventListener('click',()=>setMode(isDark()?'light':'dark'))}
const activate=t=>{if(!t||!t.dataset.bg)return;const d=t.dataset;
  document.body.classList.toggle('copilot',d.theme==='copilot');cur={bg:d.bg,fg:d.fg,accent:d.accent};paint();
  links.forEach(a=>a.classList.toggle('on',key(a)===t.id));
  const wk=document.querySelector('.rail a[data-go="microsoft"]');if(wk&&document.getElementById('microsoft'))wk.classList.toggle('on',['microsoft','vialo','kemi','cravea'].includes(t.id));
  links.forEach(a=>a.classList.contains('on')?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))};
// The scene on the line across the middle of the screen sets the colours (the last scene at the very bottom),
// so a tall section can never be left on the previous colour when you scroll back up.
const scenes=[...document.querySelectorAll('.scene')];let shown=null,tick=false,wasF=false;
const pick=()=>{tick=false;const mid=innerHeight/2;let t=scenes.find(s=>{const r=s.getBoundingClientRect();return r.top<=mid&&r.bottom>mid});
  const ft=document.getElementById('contact'),inF=!!ft&&ft.getBoundingClientRect().top<innerHeight*.55;
  document.body.classList.toggle('at-end',!!ft&&ft.getBoundingClientRect().top<innerHeight*.85);
  if(inF){links.forEach(a=>{a.classList.toggle('on',a.getAttribute('href')==='#contact');a.classList.contains('on')?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')});wasF=true;return}
  if(t&&(t!==shown||wasF)){shown=t;wasF=false;activate(t)}};
const queue=()=>{if(!tick){tick=true;requestAnimationFrame(pick)}};
addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue);pick();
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
// Water lens: redraws the hero text as seen through the bubble, so it bends with the surface.
function makeLens(hero,cv){
 const g=document.createElement('canvas'),src=document.createElement('canvas'),x=src.getContext('2d'),gl=g.getContext('webgl');
 if(!gl)return null;
 const sh=(type,code)=>{const s=gl.createShader(type);gl.shaderSource(s,code);gl.compileShader(s);return s},pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
 gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D s;uniform vec2 size,c;uniform float R,t,b,d;
 void main(){vec2 p=vec2(gl_FragCoord.x,size.y*d-gl_FragCoord.y)/d;vec2 q=(p-c)/R;vec2 n=q/vec2(1.12,.98);float a=atan(n.y,n.x);
  float w=(.07+.05*b)*sin(3.*a+t*.9)+(.05+.04*b)*sin(5.*a-t*1.3)+.035*sin(2.*a+t*.55)+.02*sin(8.*a+t*1.8);
  float f=1.-smoothstep(.35,.96,length(n)/(1.+w));
  vec2 o=q*(1.-.11*f)-q*w*.35*f;
  o+=(.022+.012*b)*f*vec2(sin(q.y*5.+t*1.7),sin(q.x*4.-t*1.4));
  gl_FragColor=texture2D(s,(c+o*R)/size);}`));
 gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
 [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const u=n=>gl.getUniformLocation(pr,n),range=document.createRange();let last='';
 // letters only move while the page settles, resizes or changes theme, so measure them only then
 let until=0,cache=null,key='';const wake=()=>{until=performance.now()+3000};wake();
 addEventListener('resize',wake);document.fonts&&document.fonts.ready.then(wake);
 const mo=new MutationObserver(wake);[document.documentElement,document.body].forEach(n=>mo.observe(n,{attributes:true}));
 // every letter is placed where the page really puts it, so the two layers line up
 const letters=()=>{const o=cv.getBoundingClientRect(),out=[];
  hero.querySelectorAll('h1,.role').forEach(el=>{const walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;
   while(n=walk.nextNode()){const s=getComputedStyle(n.parentNode),up=s.textTransform==='uppercase';
    for(let i=0;i<n.length;i++){if(!n.data[i].trim())continue;range.setStart(n,i);range.setEnd(n,i+1);const r=range.getBoundingClientRect();
     out.push([up?n.data[i].toUpperCase():n.data[i],Math.round((r.left-o.left)*2)/2,Math.round((r.top-o.top)*2)/2,r.height,`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,s.color,1])}}});
  return out};
 return (W,H,cx,cy,R,t,b)=>{const d=Math.min(devicePixelRatio||1,2);if(!cache||performance.now()<until){cache=letters();key=[W,H,d,cache].join()}const L=cache;
  if(key!==last){last=key;g.width=src.width=W*d;g.height=src.height=H*d;x.setTransform(d,0,0,d,0,0);
   L.forEach(([ch,l,top,h,font,color,alpha])=>{x.font=font;x.fillStyle=color;x.globalAlpha=alpha;const m=x.measureText(ch),a=m.fontBoundingBoxAscent,z=m.fontBoundingBoxDescent;x.fillText(ch,l,top+(h-a-z)/2+a)});
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)}
  gl.viewport(0,0,g.width,g.height);gl.uniform2f(u('size'),W,H);gl.uniform2f(u('c'),cx,cy);
  gl.uniform1f(u('R'),R);gl.uniform1f(u('t'),t);gl.uniform1f(u('b'),b);gl.uniform1f(u('d'),d);gl.drawArrays(gl.TRIANGLES,0,3);return g}}

// Hero: a glass bubble drifts behind the name, breathes, and leans toward the cursor.
const hero=document.querySelector('.hero');
if(hero){
 const cv=hero.querySelector('canvas'),ctx=cv.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let W,H,mx=.5,my=.5,px=0,py=0,boost=0,vis=true;const N=72,TAU=Math.PI*2;
 const size=()=>{const d=Math.min(devicePixelRatio||1,2);W=cv.clientWidth||hero.clientWidth;H=cv.clientHeight||hero.clientHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)};
 size();addEventListener('resize',size);
 const lens=makeLens(hero,cv);if(lens)hero.classList.add('wet');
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
  let g=ctx.createRadialGradient(cx,cy+R*1.12,0,cx,cy+R*1.12,R*.9);g.addColorStop(0,dk?'rgba(90,120,255,.22)':'rgba(30,45,100,.28)');g.addColorStop(1,dk?'rgba(90,120,255,0)':'rgba(40,60,120,0)');
  ctx.save();ctx.translate(0,cy+R*1.12);ctx.scale(1,.18);ctx.translate(0,-(cy+R*1.12));ctx.fillStyle=g;ctx.fillRect(0,0,W,H*3);ctx.restore();
  // Lit from the upper left; the light slides with the cursor so the form reads as solid.
  const lx=cx-R*(.42+(mx-.5)*.3),ly=cy-R*(.5+(my-.5)*.25);
  path(pts);
  g=ctx.createRadialGradient(lx,ly,R*.05,cx+R*.1,cy+R*.15,R*1.35);
  if(dk){g.addColorStop(0,'rgba(92,102,150,1)');g.addColorStop(.35,'rgba(38,44,76,1)');g.addColorStop(.75,'rgba(12,14,28,1)');g.addColorStop(1,'rgba(4,5,12,1)')}
  else{g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(226,233,250,1)');g.addColorStop(.7,'rgba(160,178,226,1)');g.addColorStop(1,'rgba(98,120,190,1)')}
  ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();
  // bounce light from the floor, a cool crescent along the bottom edge
  g=ctx.createRadialGradient(cx,cy+R*1.18,R*.2,cx,cy+R*1.18,R*1.05);
  g.addColorStop(0,dk?'rgba(110,140,255,.55)':'rgba(120,150,255,.6)');g.addColorStop(1,'rgba(120,150,255,0)');ctx.fillStyle=g;ctx.fillRect(cx-R*1.6,cy-R*1.6,R*3.2,R*3.2);
  // faint iridescent tint, warm on one side and cool on the other
  g=ctx.createRadialGradient(cx+R*.55,cy+R*.1,0,cx+R*.55,cy+R*.1,R*.7);g.addColorStop(0,dk?'rgba(255,140,200,.16)':'rgba(255,170,210,.28)');g.addColorStop(1,'rgba(255,170,210,0)');ctx.fillStyle=g;ctx.fillRect(cx-R*1.6,cy-R*1.6,R*3.2,R*3.2);
  g=ctx.createRadialGradient(cx-R*.5,cy+R*.45,0,cx-R*.5,cy+R*.45,R*.6);g.addColorStop(0,dk?'rgba(90,220,255,.14)':'rgba(120,230,255,.24)');g.addColorStop(1,'rgba(120,230,255,0)');ctx.fillStyle=g;ctx.fillRect(cx-R*1.6,cy-R*1.6,R*3.2,R*3.2);
  // fresnel rim: glass is brightest where it turns away from you
  g=ctx.createRadialGradient(cx,cy,R*.62,cx,cy,R*1.2);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.8,dk?'rgba(160,180,255,.22)':'rgba(255,255,255,.35)');g.addColorStop(1,dk?'rgba(200,215,255,.5)':'rgba(255,255,255,.85)');ctx.fillStyle=g;ctx.fillRect(cx-R*1.6,cy-R*1.6,R*3.2,R*3.2);
  // soft glow, then a crisp two-pane window reflection
  ctx.beginPath();ctx.ellipse(lx,ly,R*.34,R*.2,-.65,0,TAU);g=ctx.createRadialGradient(lx,ly,0,lx,ly,R*.34);g.addColorStop(0,dk?'rgba(255,255,255,.35)':'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.translate(lx-R*.04,ly-R*.04);ctx.rotate(-.62);ctx.fillStyle=dk?'rgba(255,255,255,.55)':'rgba(255,255,255,.97)';
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();ctx.fill()};
  rr(-R*.21,-R*.07,R*.19,R*.14,R*.04);rr(R*.01,-R*.07,R*.19,R*.14,R*.04);ctx.restore();
  // pinpoint kick on the lower right
  ctx.beginPath();ctx.arc(cx+R*.5,cy+R*.52,R*.035,0,TAU);ctx.fillStyle=dk?'rgba(255,255,255,.5)':'rgba(255,255,255,.9)';ctx.fill();
  ctx.restore();
  g=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);if(dk){g.addColorStop(0,'rgba(255,255,255,.6)');g.addColorStop(.5,'rgba(120,140,220,.2)');g.addColorStop(1,'rgba(255,255,255,.4)')}
  else{g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(150,170,225,.35)');g.addColorStop(1,'rgba(255,255,255,.9)')}
  ctx.lineWidth=1.5;ctx.strokeStyle=g;path(pts);ctx.stroke();
  // the name goes on last, so no shine or rim ever washes a letter out
  if(lens){ctx.save();path(pts);ctx.clip();ctx.drawImage(lens(W,H,cx,cy,R,t,boost),0,0,W,H);ctx.restore()}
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
