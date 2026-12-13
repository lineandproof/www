(()=>{const b=[...document.querySelectorAll('nav button')],p=[...document.querySelectorAll('.pg')];let i=0;
function go(n){i=(n+p.length)%p.length;p.forEach((x,k)=>x.classList.toggle('on',k===i));b.forEach((x,k)=>x.classList.toggle('on',k===i));scrollTo(0,0);}
b.forEach(x=>x.onclick=()=>go(+x.dataset.p));
addEventListener('keydown',e=>{if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1);if(/^[1-5]$/.test(e.key))go(+e.key-1);});})();
