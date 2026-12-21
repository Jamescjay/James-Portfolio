// Clean addresses + in-page scrolling that never touches the address bar.
//   Home        ->  yoursite.com/
//   About       ->  yoursite.com/about
//   Case study  ->  yoursite.com/microsoft , yoursite.com/vialo
// Opened straight from a folder (file://) or a local dev server, the pages keep their .html names, because only a
// real host (Vercel, Netlify, GitHub Pages...) can answer to the short names.
(function(){
  var host=location.hostname;
  var clean=location.protocol!=='file:'&&!/^(localhost|127\.|192\.168\.|10\.|\[::1\])/.test(host);
  var base=location.pathname.replace(/[^/]*$/,'');

  // 1. Tidy the address bar: /index.html -> /   and   /about.html -> /about
  if(clean){
    var p=location.pathname,q=p.replace(/\/index\.html$/,'/').replace(/\.html$/,'');
    if(q!==p)history.replaceState(null,'',q+location.search+location.hash);
  }

  // 2. Links between pages use the short names
  function pretty(h){
    var m=h&&h.match(/^(?:\.\/)?([\w-]+)\.html(#.*)?$/);
    if(!m)return h;
    return base+(m[1]==='index'?'':m[1])+(m[2]||'');
  }
  document.addEventListener('DOMContentLoaded',function(){
    if(!clean)return;
    [].forEach.call(document.querySelectorAll('a[href]'),function(a){
      var h=a.getAttribute('href'),n=pretty(h);if(n!==h)a.setAttribute('href',n);
    });
  });

  // 3. Scrolling to a section: slide there, leave the address alone
  function onHome(){return !!document.querySelector('.hero')}
  function go(id){
    if(id==='top'){window.scrollTo({top:0,behavior:'smooth'});return}
    var el=document.getElementById(id);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
  }
  document.addEventListener('click',function(e){
    if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target==='_blank')return;
    var id=a.getAttribute('data-go'),href=a.getAttribute('href');
    if(id){
      if(onHome()){e.preventDefault();go(id)}
      else{try{sessionStorage.setItem('go',id)}catch(x){}}   // the home page picks this up and slides to it
      return;
    }
    if(href&&href.charAt(0)==='#'&&href.length>1){e.preventDefault();go(href.slice(1))}
  },true);

  // 4. Arrived from another page with somewhere to go
  window.addEventListener('load',function(){
    var id=null;try{id=sessionStorage.getItem('go');sessionStorage.removeItem('go')}catch(x){}
    if(id&&onHome())setTimeout(function(){go(id)},350);
    // A link that arrived with #something in it: keep the scroll, drop the #something
    if(location.hash)setTimeout(function(){history.replaceState(null,'',location.pathname+location.search)},400);
  });
})();
