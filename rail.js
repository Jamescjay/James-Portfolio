// One sidebar for every page. Edit the markup here once and all pages update.
(function(){
  // LAYOUT: 'navbar' = top bar, 'sidebar' = the previous left sidebar. Change this one word to switch back.
  var LAYOUT='navbar';
  if(LAYOUT==='navbar')document.documentElement.classList.add('nav-top');
  var page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  if(page.indexOf('.')<0)page+='.html'; // live addresses have no .html (/about, /microsoft)
  var html="<nav class=\"rail\" aria-label=\"Sections\"><a class=\"mark\" href=\"index.html\" data-go=\"top\" aria-label=\"Home\"><svg class=\"logo\" viewBox=\"0 0 48 48\" aria-hidden=\"true\"><path d=\"M33 9V27A11 11 0 0 1 22 38H20A11 11 0 0 1 9 27\"/><circle cx=\"12\" cy=\"11\" r=\"4.8\"/></svg></a><button class=\"theme\" type=\"button\" role=\"switch\" aria-checked=\"false\" aria-label=\"Dark mode\" title=\"Toggle dark mode\"><svg class=\"i-moon\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg><svg class=\"i-sun\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg></button><button class=\"menu\" aria-expanded=\"false\" aria-label=\"Menu\"><span></span><span></span><span></span></button><ul>\n<li><a href=\"index.html\" data-go=\"microsoft\">Work</a></li>\n<li><a href=\"about.html\">About</a></li><li><a href=\"#contact\">Contact</a></li></ul></nav>";
  var d=document.createElement('div');d.innerHTML=html;var nav=d.firstElementChild;
  var cs=['microsoft.html','vialo.html','kemi.html'];
  if(page==='about.html'||cs.indexOf(page)>-1){
    var cur=nav.querySelector('a[href="'+page+'"]');if(cur)cur.setAttribute('aria-current','page');
  }
  if(cs.indexOf(page)>-1){var w=nav.querySelector('a[data-go="microsoft"]');if(w)w.className='here'}
  document.currentScript.parentNode.insertBefore(nav,document.currentScript);
  // Navbar only: scrolling down shrinks it to a small pill (logo, or the section you are in); scrolling up brings the full bar back.
  if(LAYOUT==='navbar'){
    var now=document.createElement('span');now.className='now';now.setAttribute('aria-hidden','true');
    nav.insertBefore(now,nav.querySelector('.mark').nextSibling);
    var min=false,hover=false,lastY=window.scrollY,pending=false;
    var curLabel=function(){var as=nav.querySelectorAll(':scope>ul>li>a');
      for(var i=0;i<as.length;i++){var a=as[i];if(a.classList.contains('on')||a.classList.contains('here')||a.hasAttribute('aria-current'))return a.textContent.trim()}return ''};
    var apply=function(){
      var txt=curLabel();now.textContent=txt;nav.classList.toggle('has-label',!!txt);
      var on=min&&!hover;nav.classList.toggle('is-min',on);
      if(on)nav.style.setProperty('--minw',(txt?Math.ceil(now.getBoundingClientRect().width)+44:58)+'px');else nav.style.removeProperty('--minw');
    };
    window.addEventListener('scroll',function(){
      var y=Math.max(0,Math.min(window.scrollY,document.documentElement.scrollHeight-window.innerHeight)),d=y-lastY; // ignore overscroll bounce
      if(y<=80)min=false;else if(Math.abs(d)>6)min=d>0;
      if(Math.abs(d)>6||y<=80)lastY=y;
      if(!pending){pending=true;requestAnimationFrame(function(){requestAnimationFrame(function(){pending=false;apply()})})}
    },{passive:true});
    // open while the pointer is on it, or while a keyboard user has focus in it (a mouse click's leftover focus does not count)
    var mouseIn=false,keyIn=false,sync=function(){hover=mouseIn||keyIn;apply()};
    nav.addEventListener('pointerenter',function(e){if(e.pointerType==='mouse'){mouseIn=true;sync()}});
    nav.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'){mouseIn=false;sync()}});
    nav.addEventListener('focusin',function(e){keyIn=!!(e.target.matches&&e.target.matches(':focus-visible'));sync()});
    nav.addEventListener('focusout',function(e){if(!e.relatedTarget||!nav.contains(e.relatedTarget)){keyIn=false;sync()}});
    nav.addEventListener('click',function(e){if(nav.classList.contains('is-min')){e.preventDefault();min=false;apply()}});
    window.addEventListener('resize',apply);
  }
})();

// The password screen doesn't load main.js, so it needs its own light/dark switch.
// (Checked after the page has loaded, because main.js is added further down the page.)
document.addEventListener('DOMContentLoaded',function(){
  if(document.querySelector('script[src*="main.js"]'))return;
  var sw=document.querySelector('.theme'),root=document.documentElement,meta=document.querySelector('meta[name=theme-color]');
  var paint=function(){var dk=root.dataset.mode==='dark',s=root.style;
    s.setProperty('--bg',dk?'#000000':'#FFFFFF');s.setProperty('--fg',dk?'#FFFFFF':'#0E1020');s.setProperty('--accent',dk?'#93A5FF':'#3B5BFF');
    if(meta)meta.content=dk?'#000000':'#FFFFFF';if(sw)sw.setAttribute('aria-checked',dk)};
  paint();
  if(sw)sw.addEventListener('click',function(){var dk=root.dataset.mode!=='dark';
    if(dk)root.dataset.mode='dark';else delete root.dataset.mode;
    try{localStorage.setItem('theme',dk?'dark':'light')}catch(e){}paint()});
});
