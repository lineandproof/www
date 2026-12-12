(() => {
  document.querySelectorAll('[data-sty]').forEach(el => el.dataset.sty.split(';').forEach(p => { const i = p.indexOf(':'); if (i > 0) el.style.setProperty(p.slice(0, i).trim(), p.slice(i + 1).trim()); }));
  const d = document, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Corner: background follows the chosen tab
  const bgs = [...d.querySelectorAll('.corner__bg img')], ctabs = [...d.querySelectorAll('.corner [role=tab]')];
  const syncBg = () => ctabs.forEach((t, i) => bgs[i] && bgs[i].classList.toggle('on', t.getAttribute('aria-selected') === 'true'));
  new MutationObserver(syncBg).observe(d.querySelector('.corner .tabs'), { attributes: true, subtree: true, attributeFilter: ['aria-selected'] });

  // App: six screens, auto-advance while in view, tap a step to jump and stop
  const appSec = d.querySelector('.app'), scrs = [...d.querySelectorAll('[data-scr]')], steps = [...d.querySelectorAll('[data-go]')], cos = [...d.querySelectorAll('[data-co]')];
  let cur = 0, timer = 0, auto = true, inView = false, raf = 0;
  const DWELL = [2600, 4800, 5600, 5200, 4800, 4800, 4800, 5200];
  function count(el) {
    const to = +el.dataset.count, t0 = performance.now();
    const f = now => { const p = reduce ? 1 : Math.min(1, (now - t0) / 900), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e).toLocaleString('en-US'); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function enter(n) {
    const s = scrs[n];
    s.querySelectorAll('[data-count]').forEach(count);
    const ring = s.querySelector('[data-ring]');
    if (ring) { ring.style.setProperty('--rv', 0); requestAnimationFrame(() => requestAnimationFrame(() => ring.style.setProperty('--rv', 82))); }
    if (n === 2) runRest();
    if (n === 3) syncFuel();
  }
  function show(n) {
    if (n === cur) { enter(n); schedule(); return; }
    scrs.forEach((s, i) => { s.classList.toggle('is-on', i === n); s.classList.toggle('is-out', i === cur); });
    setTimeout(() => scrs.forEach(s => s.classList.remove('is-out')), 520);
    steps.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)));
    cos.forEach((c, i) => c.classList.toggle('is-on', i === n));
    cur = n; enter(n); schedule();
  }
  function schedule() { clearTimeout(timer); if (auto && inView && !reduce) timer = setTimeout(() => show((cur + 1) % scrs.length), DWELL[cur]); }
  steps.forEach((b, i) => b.addEventListener('click', () => { auto = false; appSec.classList.add('paused'); show(i); }));
  new IntersectionObserver(es => es.forEach(e => { inView = e.isIntersecting; schedule(); }), { threshold: .35 }).observe(appSec);
  d.querySelector('[data-device]').addEventListener('pointerdown', () => { auto = false; appSec.classList.add('paused'); clearTimeout(timer); });

  const rp = d.querySelector('[data-rest]'), rt = d.querySelector('[data-rest-t]');
  function runRest() {
    cancelAnimationFrame(raf); const t0 = performance.now(), dur = 90;
    const f = now => { const el = reduce ? 0 : Math.min(dur, (now - t0) / 1000 * 18), left = dur - el;
      rp.style.strokeDashoffset = String(100 * el / dur); rt.textContent = Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0');
      if (el < dur && cur === 2) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  }
  // Shared state: Gil's panel drives Marcus's phone
  const st = { p: 190, k: 2650, haveP: 142, haveK: 1840 };
  const q = s => d.querySelector(s);
  function syncFuel(flash) {
    const left = Math.max(0, st.k - st.haveK);
    q('[data-p-tgt]').textContent = st.p; q('[data-kcal-left]').textContent = left.toLocaleString();
    q('[data-p-bar]').style.setProperty('--m', Math.min(1, st.haveP / st.p).toFixed(3));
    q('[data-kc]').style.setProperty('--kv', Math.min(100, st.haveK / st.k * 100).toFixed(1));
    q('[data-o-p]').textContent = st.p; q('[data-o-k]').textContent = st.k;
    if (flash) { const k = q('.kcal'); k.classList.remove('pulse'); void k.offsetWidth; k.classList.add('pulse'); }
  }
  const sp = q('[data-set-p]'), sk = q('[data-set-k]');
  const fromPanel = () => { st.p = +sp.value; st.k = +sk.value; syncFuel(true);
    if (cur !== 3) { auto = false; appSec.classList.add('paused'); show(3); } };
  sp.addEventListener('input', fromPanel); sk.addEventListener('input', fromPanel);
  syncFuel();

  // Panel tabs (arrow keys) and one-tap actions
  const ptabs = [...d.querySelectorAll('.lap__nav [role=tab]')];
  const ppick = (t, focus) => { ptabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); if (focus) t.focus(); };
  ptabs.forEach((t, i) => { t.addEventListener('click', () => ppick(t)); t.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); ppick(ptabs[(i + 1) % ptabs.length], true); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); ppick(ptabs[(i - 1 + ptabs.length) % ptabs.length], true); } }); });
  d.querySelectorAll('[data-act]').forEach(b => b.addEventListener('click', () => {
    const es = d.documentElement.lang === 'es';
    d.querySelector(`[data-ack="${b.dataset.act}"]`).textContent = es ? b.dataset.doneEs : b.dataset.done;
    b.disabled = true;
  }));
  // Pricing coach (Example range $55 to $95 a session)
  const pf = q('[data-pricer]');
  function price() {
    const es = d.documentElement.lang === 'es';
    const pp = +pf.pp.value, pc = +pf.pc.value, rc = +pf.rc.value;
    ['pp', 'pc', 'rc'].forEach(k => { pf.querySelector(`[data-o=${k}]`).textContent = pf[k].value; });
    const mrr = Math.round(pp * 2 * 52 / 12 * pc + rc * 150);
    q('[data-mrr]').textContent = '$' + mrr.toLocaleString('en-US');
    q('[data-band]').style.setProperty('--b', ((pp - 40) / 110).toFixed(3));
    q('[data-pr-tip]').textContent = pp < 55 ? (es ? 'Por debajo del rango. Subir a $60 con un paquete de 12 sube el ingreso sin perder a nadie.' : 'Under the range. $60 with a 12-pack raises revenue without losing anyone.')
      : pp > 95 ? (es ? 'Arriba del rango. Funciona si la ficha y los resultados lo respaldan.' : 'Above the range. Works when the record and results back it up.')
      : (es ? 'Dentro del rango. Paquetes de 12 con 10% menos cierran más rápido.' : 'In range. 12-packs at 10% off close faster.');
  }
  pf.addEventListener('input', price); pf.addEventListener('submit', e => e.preventDefault()); price();
  d.addEventListener('tg-lang', price);
  // The story film: pinned, frames cut on scroll (static stack when reduced motion)
  const film = q('.film'), frs = [...d.querySelectorAll('[data-fr]')], fps = [...d.querySelectorAll('[data-fp]')], prog = q('[data-fprog]');
  if (film && !reduce) {
    film.classList.add('cine'); film.style.setProperty('--frames', frs.length);
    let last = 0;
    const onF = () => { const r = film.getBoundingClientRect(), total = film.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / total)), n = Math.min(frs.length - 1, Math.floor(p * frs.length));
      prog.style.setProperty('--fp', p.toFixed(3));
      if (n !== last) { frs.forEach((f, i) => f.classList.toggle('on', i === n)); fps.forEach((f, i) => f.classList.toggle('on', i === n)); last = n; } };
    addEventListener('scroll', onF, { passive: true }); onF();
  } else { fps.forEach((f, i) => f.classList.toggle('on', i === 0)); frs.forEach(f => f.classList.add('on')); }
  enter(0);
})();
