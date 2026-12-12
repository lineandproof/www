(function(){var f=document.querySelector('[data-rh]');if(!f)return;var es=document.documentElement.lang==='es';
function n(id,mx){var v=Number(document.getElementById(id).value);return isFinite(v)?Math.max(0,Math.min(mx,v)):0}
function go(){var j=Math.round(n('rh-j',200)),p=n('rh-p',100),m=n('rh-m',60);var moved=p>=60?Math.round(j*0.6):0;var mins=moved*m;
f.querySelector('[data-rh-out]').textContent=es?moved+' movidos':moved+' moved';
f.querySelector('[data-rh-how]').textContent=moved?(es?'Las rutas de la tarde (alrededor de 6 de cada 10 trabajos) pasan a la próxima ventana seca. Cada cliente recibe un texto con su nueva hora. Su oficina se ahorra unos '+mins+' minutos de llamadas.':'Afternoon stops (about 6 in 10 jobs) move to the next dry window. Every customer gets a text with the new time. Your office saves about '+mins+' minutes of calls.'):(es?'Con menos de 60% de lluvia, la ruta sigue igual. Nadie tiene que llamar.':'Under 60% rain, the route runs as planned. Nobody has to call.')}
f.addEventListener('input',go);go()})();
