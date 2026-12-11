(()=>{const C=JSON.parse(document.getElementById('quiz-cfg').textContent);const q=document.querySelector('[data-quiz]');if(!q)return;
const steps=[...q.querySelectorAll('[data-step]')],bar=q.querySelector('.quiz__bar i'),lab=q.querySelector('[data-steplabel]'),back=q.querySelector('[data-back]'),res=q.querySelector('[data-result]'),f=document.getElementById('quiz-form');
let i=0;const a={};const fmt=n=>'$'+Math.round(n).toLocaleString('en-US');
const show=k=>{i=k;steps.forEach((s,j)=>s.hidden=j!==k);res.hidden=k<C.n;if(k>=C.n&&window.lpEvent)window.lpEvent('quiz_result');bar.style.width=(Math.min(k,C.n)/C.n*100)+'%';lab.textContent=k<C.n?C.step+' '+(k+1)+' '+C.of+' '+C.n:'';back.hidden=k===0;const h=k<C.n?steps[k].querySelector('h2'):res.querySelector('h2');if(h&&k>0){h.setAttribute('tabindex','-1');h.focus();}};
q.addEventListener('click',e=>{const b=e.target.closest('[data-pick]');if(!b)return;const n=b.dataset.pick,v=b.dataset.val;a[n]=v;b.parentNode.querySelectorAll('[data-pick]').forEach(x=>x.setAttribute('aria-pressed',x===b));const inp=f.querySelector('input[name="'+n+'"]');if(inp)inp.value=v;if(i+1<C.n)show(i+1);else finish();});
back.addEventListener('click',()=>show(Math.max(0,i-1)));
function finish(){const out=res.querySelector('[data-out]');const m=a.quiz_missed,j=+a.quiz_job_value;
if(m==='not_sure'||!m){out.innerHTML='<p>'+C.unknown+'</p>';f.querySelector('[name=quiz_estimate]').value='unknown';}
else{const yr=(+m)*j;f.querySelector('[name=quiz_estimate]').value=yr;out.innerHTML='<p class="quiz__big">'+fmt(yr)+'</p><p>'+C.year+'</p><div class="quiz__nums"><span><b>'+m+'</b> '+C.calls+'</span><span><b>'+fmt(j)+'</b> '+C.job+'</span></div><p><small>'+C.note+'</small></p>';}
show(C.n);}
show(0);})();
