(()=>{
const R=document.getElementById('r');
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cap=(v,n)=>esc(String(v==null?'':v).slice(0,n));
// sources may only link to public-record hosts; anything else is shown as plain text
const OK=/^https:\/\/([a-z0-9-]+\.)*(census\.gov|bls\.gov|weather\.gov|noaa\.gov|ncei\.noaa\.gov|fema\.gov|sba\.gov|usa\.gov|data\.gov|texas\.gov|tdlr\.texas\.gov|google\.com|maps\.google\.com|bbb\.org|lineandproof\.com)(\/|$)/i;
const link=(u,t)=>OK.test(String(u||''))?'<a href="'+esc(u)+'" rel="noopener nofollow" target="_blank">'+cap(t||'source',120)+'</a>':cap(t||'',120);
const fail=()=>{R.innerHTML='<p class="err">This report link is incomplete. Ask us for a fresh one: <a href="mailto:hello@lineandproof.com">hello@lineandproof.com</a></p>';};
const k=new URLSearchParams(location.search).get('k');
if(k){if(!/^[a-z0-9]{6,24}$/.test(k)){fail();return;}
fetch('/r/d/'+k+'.json',{credentials:'omit'}).then(r=>{if(!r.ok)throw 0;return r.json();}).then(render).catch(fail);return;}
try{const h=location.hash.slice(1);if(!h)throw 0;const b=h.replace(/-/g,'+').replace(/_/g,'/');render(JSON.parse(decodeURIComponent(escape(atob(b+'==='.slice((b.length+3)%4))))));}
catch(e){fail();}
function render(d){if(!d||typeof d!=='object'){fail();return;}
const es=(d.lang||'en')==='es';document.documentElement.lang=es?'es':'en';
const L=es?{tag:'Reporte nocturno · preparado para',lede:'Lo que encontramos en público sobre su negocio y su mercado. Cada número trae su fuente. Nada inventado.',mkt:'Su <em>mercado</em>',seen:'Lo que <em>vimos</em>',move:'La <em>jugada</em>',cta:'¿Quiere saber qué pasa cuando suena su teléfono a las 8pm?',ctaP:'Un día entre semana a las 8, nuestro equipo llama una vez a su línea, como un cliente, y le decimos exactamente qué pasó. Gratis, sin firmar nada.',b1:'Quiero mi chequeo gratis',b2:'Guardar como PDF',prep:'Preparado por el equipo de Line & Proof',on:'el',quiz:'/es/quiz'}
:{tag:'Night Report · prepared for',lede:'What we found in public about your business and your market. Every number shows its source. Nothing made up.',mkt:'Your <em>market</em>',seen:'What we <em>saw</em>',move:'The <em>move</em>',cta:'Want to know what happens when your phone rings at 8pm?',ctaP:'On a weeknight at 8, our team calls your line once, like a customer would, and tells you exactly what happened. Free, nothing to sign.',b1:'Get my free 8pm check',b2:'Save as PDF',prep:'Prepared by the Line & Proof team',on:'on',quiz:'/quiz'};
const mkt=(d.market||[]).slice(0,6).map(m=>'<div class="card"><p class="num">'+cap(m.value,24)+'</p><p class="lab">'+cap(m.label,160)+'</p><p class="src">'+link(m.url,m.source)+(m.date?' · '+cap(m.date,20):'')+'</p></div>').join('');
const seen=(d.seen||[]).slice(0,8).map(f=>'<li><b>'+cap(f.label,60)+'</b><span><i class="flag'+(f.state==='ok'?' flag--ok':f.state==='bad'?' flag--bad':'')+'" aria-hidden="true"></i>'+cap(f.value,220)+(f.source?' <span class="src">· '+link(f.url,f.source)+'</span>':'')+'</span></li>').join('');
const book=L.quiz+'?b='+encodeURIComponent(String(d.biz||'').slice(0,80));
R.innerHTML='<header class="top"><img class="dark" src="/brand/wordmark-dark.svg" alt="Line & Proof" width="141" height="38"><img class="light" src="/brand/wordmark-ink.svg" alt="" width="141" height="38"><span class="tag">'+cap(d.date,24)+'</span></header>'
+'<p class="tag tag--top">'+L.tag+'</p><h1>'+cap(d.biz,90)+'</h1>'
+'<p class="lede">'+(d.city?cap(d.trade,40)+' · '+cap(d.city,60)+'. ':'')+L.lede+'</p>'
+(d.hook?'<p class="move">'+cap(d.hook,320)+'</p>':'')
+(mkt?'<h2>'+L.mkt+'</h2><div class="grid">'+mkt+'</div>':'')
+(seen?'<h2>'+L.seen+'</h2><ul class="facts">'+seen+'</ul>':'')
+(d.move?'<h2>'+L.move+'</h2><p class="move">'+cap(d.move,420)+'</p>':'')
+'<section class="cta"><h2>'+L.cta+'</h2><p>'+L.ctaP+'</p><a class="btn noprint" href="'+esc(book)+'">'+L.b1+'</a><button class="btn btn--line noprint" type="button" data-print>'+L.b2+'</button><p class="src">lineandproof.com'+L.quiz+' · hello@lineandproof.com</p></section>'
+'<footer class="foot"><span><span class="sig">'+L.prep+'</span><br>'+(d.by?cap(d.by,60)+' · ':'')+'hello@lineandproof.com · lineandproof.com</span><span>Line &amp; Proof · 12436 FM 1960 Rd W #369, Houston, TX 77065</span></footer>';
const pb=R.querySelector('[data-print]');if(pb)pb.addEventListener('click',()=>window.print());
document.title=(d.biz?String(d.biz).slice(0,60)+' · ':'')+(es?'Reporte nocturno':'Night Report')+' · Line & Proof';
}
})();

/* count report opens (report id only; no cookies, no IP kept) */
(()=>{try{let t=false;try{t=localStorage.getItem('lp_team')==='1'}catch(e){}if(t||navigator.webdriver)return;const q=new URLSearchParams(location.search);const b=JSON.stringify({p:'/r/',k:q.get('k')||'',r:'',s:q.get('utm_source')||'',m:q.get('utm_medium')||'',c:q.get('utm_campaign')||'',w:innerWidth<760?'m':'d',l:document.documentElement.lang||'',e:'report_open'});if(!(navigator.sendBeacon&&navigator.sendBeacon('/.netlify/functions/hit',new Blob([b],{type:'text/plain'}))))fetch('/.netlify/functions/hit',{method:'POST',body:b,keepalive:true});}catch(e){}})();
