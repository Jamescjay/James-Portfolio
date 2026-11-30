// Embedded Vialo prototype: a 1440px-wide virtual screen scaled to fit, with a full-screen toggle.
(function(){
  const p=document.querySelector('.proto'); if(!p) return;
  const frame=p.querySelector('.pframe'),scale=p.querySelector('.pscale'),ifr=scale.querySelector('iframe'),fs=p.querySelector('.pfs');
  // Fit: keep the app 1440px wide and scale it to the frame; its height follows the frame (900px normally, taller in full screen).
  const fit=()=>{const s=frame.clientWidth/1440;scale.style.width='1440px';scale.style.height=(frame.clientHeight/s)+'px';scale.style.transform=`scale(${s})`};
  new ResizeObserver(fit).observe(frame);fit();
  // Load once, when the section is near the screen.
  let loaded=false;const load=()=>{if(!loaded){loaded=true;ifr.src=p.dataset.src}};
  new IntersectionObserver(e=>{if(e[0].isIntersecting)load()},{rootMargin:'600px'}).observe(p);
  // Full screen: the browser API where it exists, otherwise a fixed-position fallback (e.g. iPhone Safari).
  const api=frame.requestFullscreen||frame.webkitRequestFullscreen;
  const isFull=()=>document.fullscreenElement===frame||document.webkitFullscreenElement===frame||frame.classList.contains('full');
  const sync=()=>{const f=isFull();frame.classList.toggle('full',f&&!(document.fullscreenElement||document.webkitFullscreenElement));
    fs.setAttribute('aria-label',f?'Exit full screen':'Expand to full screen');fs.title=f?'Exit full screen':'Full screen';
    frame.classList.toggle('isfull',f);document.body.style.overflow=frame.classList.contains('full')?'hidden':'';fit()};
  const enter=()=>{if(api){(frame.requestFullscreen?frame.requestFullscreen():frame.webkitRequestFullscreen()).catch?.(()=>{frame.classList.add('full');sync()})}else{frame.classList.add('full');sync()}};
  const exit=()=>{if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}else{frame.classList.remove('full');sync()}};
  fs.addEventListener('click',()=>isFull()?exit():enter());
  ['fullscreenchange','webkitfullscreenchange'].forEach(ev=>document.addEventListener(ev,()=>{sync();setTimeout(fit,50)}));
  addEventListener('keydown',e=>{if(e.key==='Escape'&&frame.classList.contains('full'))exit()});
  // The cursor dot cannot follow the pointer into an iframe, so hide it there.
  const dot=document.querySelector('.dot');
  frame.addEventListener('pointerenter',()=>{if(dot)dot.style.visibility='hidden'});
  frame.addEventListener('pointerleave',()=>{if(dot)dot.style.visibility=''});
})();

