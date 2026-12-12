(() => {
  const d = document, root = d.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');
  const hero = d.querySelector('.hero');
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('on')));

  // Language toggle: every [data-es] swaps with its English text
  let lang = 'en';
  try { if (localStorage.getItem('tg-lang') === 'es') lang = 'es'; } catch (e) {}
  const qp = new URLSearchParams(location.search).get('lang'); if (qp === 'es' || qp === 'en') lang = qp;
  const els = [...d.querySelectorAll('[data-es]')];
  els.forEach(el => { el.dataset.en = el.innerHTML; });
  const langBtn = d.querySelector('[data-lang]');
  const setLang = l => {
    lang = l; root.lang = l;
    els.forEach(el => { el.innerHTML = l === 'es' ? el.dataset.es : el.dataset.en; });
    langBtn.textContent = l === 'es' ? 'EN' : 'ES';
    langBtn.setAttribute('aria-label', l === 'es' ? 'EN, switch to English' : 'ES, cambiar a español');
    try { localStorage.setItem('tg-lang', l); } catch (e) {}
    calcOrm(); calcReady(); calcTen(); renderDays(); renderSlots(); d.dispatchEvent(new CustomEvent('tg-lang',{detail:l}));
  };
  langBtn.addEventListener('click', () => setLang(lang === 'es' ? 'en' : 'es'));
  const T = (en, es) => lang === 'es' ? es : en;

  // nav + story line progress
  const nav = d.querySelector('.nav');
  const onScroll = () => { nav.classList.toggle('solid', scrollY > 30); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('on');
    if (e.target.matches('.r5bar')) e.target.style.setProperty('--r5', String(440 / 500));
    io.unobserve(e.target);
  }), { threshold: .35 });
  d.querySelectorAll('.rounds li, .r5bar').forEach(el => io.observe(el));

  // Program tabs (arrow keys too)
  const tabs = [...d.querySelectorAll('.corner [role=tab]')];
  const pick = t => {
    tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; d.getElementById(x.getAttribute('aria-controls')).hidden = !on; });
    t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') pick(tabs[(i + 1) % tabs.length]);
      if (e.key === 'ArrowLeft') pick(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });

  // 1RM: load the bar
  const orm = d.querySelector('[data-orm]'), gil = 440 * (1 + 5 / 30);
  const ormErr = d.querySelector('[data-orm-err]'), bL = d.querySelector('[data-left]'), bR = d.querySelector('[data-right]'), ps = d.querySelector('[data-perside]');
  const PL = [[45, 46, 13], [35, 40, 12], [25, 34, 11], [10, 26, 9], [5, 20, 8], [2.5, 16, 7]];
  let lastKey = '';
  function plates(w) {
    let side = Math.max(0, (w - 45) / 2), out = [];
    PL.forEach(([p]) => { while (side >= p - 1e-9) { out.push(p); side -= p; } });
    return { out, left: Math.round(side * 2 * 10) / 10 };
  }
  function drawBar(w) {
    const { out, left } = plates(w), key = out.join(',');
    const svgNS = 'http://www.w3.org/2000/svg';
    const build = (g, dir) => { g.textContent = ''; let x = dir < 0 ? 118 : 402;
      out.slice(0, 9).forEach((p, i) => { const [, h, wd] = PL.find(q => q[0] === p); const r = d.createElementNS(svgNS, 'rect');
        const xx = dir < 0 ? x - wd : x; r.setAttribute('x', xx); r.setAttribute('y', 75 - h); r.setAttribute('width', wd - 1); r.setAttribute('height', h * 2); r.setAttribute('rx', 2);
        r.setAttribute('class', 'pl pl--' + (p === 2.5 ? 2 : p) + (key !== lastKey ? ' in' : '')); r.style.setProperty('--dx', (dir * 40) + 'px'); r.style.animationDelay = (i * 60) + 'ms'; g.appendChild(r); x += dir * wd; }); };
    build(bL, -1); build(bR, 1); lastKey = key;
    ps.innerHTML = out.length ? T('Per side: ', 'Por lado: ') + '<b>' + out.join(' · ') + '</b>' + (left ? T(' (+' + left + ' lb off)', ' (+' + left + ' lb sin poner)') : '') : T('Just the bar.', 'Solo la barra.');
  }
  function calcOrm() {
    const wv = orm.w.value.trim(), rv = +orm.r.value;
    const bad = !wv || +wv <= 0 || +wv > 1000 ? T('Enter the weight you lifted, 1 to 1,000 lb.', 'Escribe el peso que levantaste, de 1 a 1,000 libras.')
      : !rv || rv < 1 || rv > 12 ? T('Reps must be between 1 and 12 for a fair estimate.', 'Las repeticiones deben ser de 1 a 12 para un estimado justo.') : '';
    ormErr.hidden = !bad; ormErr.textContent = bad;
    orm.w.setAttribute('aria-invalid', String(!wv || +wv <= 0 || +wv > 1000)); orm.r.setAttribute('aria-invalid', String(!rv || rv < 1 || rv > 12));
    if (bad) { d.querySelector('[data-orm-out]').textContent = '—'; return; }
    const w = +wv, r = Math.min(12, Math.max(1, rv)), max = r === 1 ? w : w * (1 + r / 30), pct = Math.min(1, max / gil);
    d.querySelector('[data-orm-out]').textContent = Math.round(max);
    d.querySelector('[data-vs]').style.setProperty('--v', String(pct));
    d.querySelector('[data-vs-t]').textContent = pct >= 1 ? T('You passed Gil. He wants a rematch.', 'Le pasaste a Gil. Quiere la revancha.') : T(Math.round(pct * 100) + '% of the way to Gil', 'Vas al ' + Math.round(pct * 100) + '% de Gil');
    drawBar(w);
  }
  orm.addEventListener('input', calcOrm); orm.addEventListener('submit', e => e.preventDefault());

  // Readiness gauge
  const rf = d.querySelector('[data-ready]'), v = d.querySelector('[data-verdict]'), needle = d.querySelector('[data-needle]'), sc = d.querySelector('[data-score]');
  function calcReady() {
    const s = +rf.sleep.value, so = +rf.sore.value, st = +rf.stress.value;
    ['sleep', 'sore', 'stress'].forEach(k => { rf.querySelector(`[data-o=${k}]`).textContent = rf[k].value; });
    const score = Math.round(Math.max(0, Math.min(100, (s / 8) * 50 + (10 - so) * 2.5 + (10 - st) * 2.5)));
    needle.style.transform = 'rotate(' + (-90 + score * 1.8) + 'deg)'; sc.textContent = score;
    v.className = 'verdict' + (score < 55 ? ' low' : score < 75 ? ' mid' : '');
    v.innerHTML = score >= 75 ? T('<b>Go heavy</b> Green light. Work is work.', '<b>A darle duro</b> Luz verde. El trabajo es trabajo.')
      : score >= 55 ? T('<b>Train smart</b> Keep the plan, drop the top set 10%.', '<b>Entrena inteligente</b> Sigue el plan, baja la serie fuerte un 10%.')
      : T('<b>Recover</b> Mobility and a walk. Gil moves the heavy day.', '<b>Recupera</b> Movilidad y caminar. Gil mueve el día pesado.');
  }
  rf.addEventListener('input', calcReady);

  // You in 10 years
  const tf = d.querySelector('[data-ten]'), fmt = n => Math.round(n).toLocaleString(lang === 'es' ? 'es-US' : 'en-US');
  let tenAnim = 0;
  function calcTen() {
    const dd = +tf.d.value, mm = +tf.m.value; tf.querySelector('[data-o=d]').textContent = dd; tf.querySelector('[data-o=m]').textContent = mm;
    const S = dd * 52 * 10, H = S * mm / 60, R = S * mm / 3, tgt = { s: S, h: H, r: R };
    cancelAnimationFrame(tenAnim); const t0 = performance.now(), from = {};
    Object.keys(tgt).forEach(k => { from[k] = +(tf.querySelector(`[data-t=${k}]`).dataset.v || 0); });
    const step = now => { const p = reduce ? 1 : Math.min(1, (now - t0) / 600), e = 1 - Math.pow(1 - p, 3);
      Object.keys(tgt).forEach(k => { const el = tf.querySelector(`[data-t=${k}]`), val = from[k] + (tgt[k] - from[k]) * e; el.textContent = fmt(val); el.dataset.v = val; });
      if (p < 1) tenAnim = requestAnimationFrame(step); };
    tenAnim = requestAnimationFrame(step);
  }
  tf.addEventListener('input', calcTen); tf.addEventListener('submit', e => e.preventDefault());

  // Booking demo
  const days = d.querySelector('[data-days]'), slots = d.querySelector('[data-slots]'), note = d.querySelector('[data-booked]');
  // Gil's real hours (call, Dec 12): weekdays 6:00 to 9:30 PM; Sat and Sun 6 to 11 AM and 3 to 9 PM. After 9 PM is a late session.
  const WK = ['6:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'], WE = ['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM', '10:00 AM', '3:00 PM', '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM', '8:00 PM'];
  let times = WK;
  let pD = 0, pT = 0;
  const base = new Date(); base.setDate(base.getDate() + 1);
  const dates = []; for (let i = 0; dates.length < 6; i++) { const x = new Date(base); x.setDate(base.getDate() + i); dates.push(x); }
  const loc = () => lang === 'es' ? 'es-US' : 'en-US';
  function renderDays() { days.innerHTML = dates.map((x, i) => `<button type="button" aria-pressed="${i === pD}" data-i="${i}"><small>${x.toLocaleDateString(loc(), { weekday: 'short' })}</small>${x.getDate()}</button>`).join(''); }
  function renderSlots() { const wd = dates[pD].getDay(); times = (wd === 0 || wd === 6) ? WE : WK; if (pT >= times.length) pT = 0;
    slots.innerHTML = times.map((t, i) => { const off = (i * 3 + pD) % 5 === 0 && i !== pT; const late = t === '9:00 PM'; return `<button type="button" aria-pressed="${i === pT && !off}" data-i="${i}" ${off ? 'disabled' : ''}>${t}${late ? `<small>${T('late', 'tarde')}</small>` : ''}</button>`; }).join(''); }
  days.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; pD = +b.dataset.i; renderDays(); renderSlots(); });
  slots.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; pT = +b.dataset.i; renderSlots(); });
  d.querySelector('[data-confirm]').addEventListener('click', () => {
    const x = dates[pD].toLocaleDateString(loc(), { weekday: 'long', month: 'short', day: 'numeric' });
    const lateNote = times[pT] === '9:00 PM' ? T(' Late session, +$15.', ' Sesión tarde, +$15.') : '';
    note.textContent = T(`Held: ${x}, ${times[pT]}. $25 intro.${lateNote} Gil texts you tonight. (Demo, nothing booked.)`, `Apartado: ${x}, ${times[pT]}. Sesión de inicio $25.${lateNote} Gil te escribe esta noche. (Demo, no se reservó nada.)`);
  });

  if (lang === 'es') setLang('es'); else { calcOrm(); calcReady(); calcTen(); renderDays(); renderSlots(); }
})();
