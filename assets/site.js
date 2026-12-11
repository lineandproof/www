/* Line & Proof, site 7. Plain script, no libraries. Every motion has a still version:
   the OS "reduce motion" setting or the footer switch turns the camera into cuts and draws lines at once. */
{
  const doc = document.documentElement;
  doc.classList.add('js');
  const lang = doc.lang === 'es' ? 'es' : 'en';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const osReduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---- motion preference (kept only in this browser) ----
  let pref = null;
  try { pref = localStorage.getItem('lp-motion'); } catch (e) { pref = null; }
  if (pref === 'off') doc.dataset.motion = 'off';
  const still = () => osReduce.matches || doc.dataset.motion === 'off';
  const prefBtn = $('[data-pref="motion"]');
  const paintPref = () => {
    if (!prefBtn) return;
    const on = !still();
    prefBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    const s = prefBtn.querySelector('span');
    if (s) s.textContent = on ? s.dataset.on : s.dataset.off;
  };
  paintPref();
  if (prefBtn) prefBtn.addEventListener('click', () => {
    const off = doc.dataset.motion !== 'off';
    if (off) doc.dataset.motion = 'off'; else delete doc.dataset.motion;
    try { localStorage.setItem('lp-motion', off ? 'off' : 'on'); } catch (e) { /* private mode: the switch still works for this visit */ }
    paintPref();
    if (film) film.kick();
  });

  // ---- the line draws, the square lights last (once, on arrival) ----
  const draws = $$('.line:not(.line--hero), .stamp');
  if ('IntersectionObserver' in window) {
    const drawObs = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); drawObs.unobserve(e.target); }
    }, { threshold: 0.35 });
    for (const el of draws) { el.setAttribute('data-draw', ''); drawObs.observe(el); }
  }

  // ---- the pier: the light travels Audit, Plan, Build and rests on Run ----
  const pier = $('.pier');
  if (pier && 'IntersectionObserver' in window) {
    const stops = $$('li', pier);
    const light = (i) => stops.forEach((s, j) => s.classList.toggle('is-lit', j === i));
    const pierObs = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      pierObs.disconnect();
      if (still()) { light(stops.length - 1); return; }
      stops.forEach((_, i) => setTimeout(() => light(i), 420 * i));
    }, { threshold: 0.5 });
    pierObs.observe(pier);
  }

  // ---- header and dock step aside while you read on a phone ----
  const hdr = $('[data-hdr]');
  const menu = $('[data-menu]');
  let lastY = window.scrollY;
  const narrow = window.matchMedia('(max-width: 899px)');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (hdr && narrow.matches && !(menu && menu.open) && !hdr.contains(document.activeElement)) {
      if (y > lastY + 6 && y > 140) hdr.classList.add('hdr--hidden');
      else if (y < lastY - 6 || y < 140) hdr.classList.remove('hdr--hidden');
    }
    lastY = y;
  }, { passive: true });
  if (hdr) hdr.addEventListener('focusin', () => hdr.classList.remove('hdr--hidden'));
  if (menu) {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); }
    });
    for (const a of $$('a', menu)) a.addEventListener('click', () => { menu.open = false; });
  }

  // ---- Houston time, live ----
  const clock = $('[data-clock]');
  if (clock && window.Intl) {
    const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { timeZone: 'America/Chicago', hour: 'numeric', minute: '2-digit' });
    const tick = () => { clock.textContent = 'Houston · ' + fmt.format(new Date()); };
    tick();
    setInterval(tick, 30000);
  }

  // ---- the film: one camera through one city (home only) ----
  const film = (() => {
    const box = $('[data-film]');
    const svg = box && $('svg', box);
    if (!svg) return null;
    const layers = $$('.lyr', svg).map((g) => ({ g, z: parseFloat(g.dataset.z) }));
    const [fx, fy] = svg.dataset.focus.split(' ').map(Number);
    const horizon = parseFloat(svg.dataset.horizon);
    const win = [$('.win-light', svg), $('.win-glow', svg), $('.win-spill', svg)];
    const marks = $$('[data-cam]').map((el) => ({ el, v: parseFloat(el.dataset.cam) }));
    let W = 0, H = 0, S0 = 1, C0x = 0, C0y = 0, A1x = 0, A1y = 0, Zmax = 20, keys = [];
    let q = 0, qt = 0, raf = 0, lastT = 0;

    function layout() {
      W = window.innerWidth; H = window.innerHeight;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      svg.setAttribute('preserveAspectRatio', 'none');
      const wide = W / H >= 1;
      S0 = wide ? Math.max(W / 1600, H / 1000) : Math.max(W / 1150, H / 1900);
      C0x = wide ? 800 : 860;
      C0y = horizon - (wide ? 0.15 : 0.21) * H / S0;
      A1x = wide ? 0.68 * W : 0.5 * W;
      A1y = wide ? 0.46 * H : 0.24 * H;
      Zmax = Math.max(8, (wide ? 0.22 * W : 0.36 * W) / (16 * S0));
      keys = marks.map((m) => ({ v: m.v, s: m.el.getBoundingClientRect().top + window.scrollY - H * 0.32 }));
    }

    function target() {
      const y = window.scrollY;
      if (!keys.length) return 0;
      if (y <= keys[0].s) return keys[0].v;
      for (let i = 0; i < keys.length - 1; i++) {
        const a = keys[i], b = keys[i + 1];
        if (y < b.s) {
          if (still()) return a.v;                          // cuts, no travel
          const t = (y - a.s) / Math.max(1, b.s - a.s);
          const u = t < 0.42 ? 0 : (t - 0.42) / 0.58;          // hold while you read, then travel
          const e = u * u * (3 - 2 * u);
          return a.v + (b.v - a.v) * e;
        }
      }
      return keys[keys.length - 1].v;
    }

    function apply() {
      const zoom = Math.pow(Zmax, q);
      const zc = 1 - 1 / zoom;
      const k = (1 - 1 / zoom) / (1 - 1 / Zmax);
      const camX = C0x + (fx - C0x) * k, camY = C0y + (fy - C0y) * k;
      const ax = W / 2 + (A1x - W / 2) * k, ay = H / 2 + (A1y - H / 2) * k;
      for (const L of layers) {
        const s = S0 * L.z / (L.z - zc);
        L.g.setAttribute('transform', `translate(${ax.toFixed(2)} ${ay.toFixed(2)}) scale(${s.toFixed(5)}) translate(${(-camX).toFixed(3)} ${(-camY).toFixed(3)})`);
      }
      const lit = Math.min(1, Math.max(0, (q - 0.9) / 0.1));
      const base = W / H >= 1 ? 0.42 : 0.3;               // dimmer on phones, where words cross the window
      const glowOn = base + (1 - base) * (lit * lit * (3 - 2 * lit));
      for (const el of win) if (el) el.setAttribute('opacity', glowOn.toFixed(3));
    }

    function frame(t) {
      raf = 0;
      const dt = lastT ? Math.min(64, t - lastT) : 16;
      lastT = t;
      qt = target();
      if (still()) q = qt;
      else q += (qt - q) * (1 - Math.pow(0.0025, dt / 1000));   // steadicam: eases into place, never bounces
      apply();
      if (Math.abs(qt - q) > 0.0004) raf = requestAnimationFrame(frame);
      else { q = qt; apply(); lastT = 0; }
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

    layout();
    q = qt = target();
    apply();
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', () => { layout(); kick(); });
    window.addEventListener('load', () => { layout(); kick(); });
    if (osReduce.addEventListener) osReduce.addEventListener('change', kick);
    return { kick };
  })();

  // ---- the calculator: their numbers, their Example ----
  const calc = $('[data-calc]');
  if (calc) {
    const f = (n) => '$' + Math.round(n).toLocaleString('en-US');
    const fields = $$('input', calc);
    const out = $('[data-out]', calc), how = $('[data-how]', calc);
    const read = (el) => {
      const min = +el.min, max = +el.max, raw = el.value.trim();
      const n = Number(raw);
      const ok = raw !== '' && Number.isFinite(n) && n >= min && n <= max;
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      const hint = $('#' + el.getAttribute('aria-describedby'));
      if (hint) hint.classList.toggle('hint--bad', !ok);
      return ok ? n : null;
    };
    const run = () => {
      const [mc, hr, jv] = fields.map(read);
      if (mc === null || hr === null || jv === null) { out.textContent = '—'; how.textContent = calc.dataset.fix; return; }
      const month = mc * 4.33 * (hr / 10) * jv;
      out.textContent = f(month);
      const calls = Math.round(mc * 4.33);
      how.textContent = lang === 'es'
        ? `${calls} llamadas perdidas al mes × ${hr} de cada 10 lo contratan × ${f(jv)} por trabajo. Su cuenta, no la nuestra.`
        : `${calls} missed calls a month × ${hr} in 10 hire you × ${f(jv)} a job. Your numbers, not ours.`;
    };
    for (const el of fields) el.addEventListener('input', run);
    run();
  }

  // ---- forms that are not live yet: they work in the preview, validate, and say plainly that nothing was sent ----
  // No network request: method="dialog" outside a dialog never submits, and the handler cancels the event anyway.
  // Without this script the submit stays disabled ("Coming live this week"), so nothing can be pressed that does nothing.
  const M = lang === 'es'
    ? { need: 'Falta este dato.', pick: 'Escoja una opción.', phone: 'Escriba un número de 10 dígitos.', title: 'Solo vista previa.', sent: 'Recibido.', fail: 'No se pudo enviar.', failText: 'Intente otra vez en un minuto o escriba a hello@lineandproof.com.' }
    : { need: 'Please fill this in.', pick: 'Please choose one.', phone: 'Please enter a 10-digit phone number.', title: 'Preview only.', sent: 'Received.', fail: 'That did not send.', failText: 'Try again in a minute, or email hello@lineandproof.com.' };
  const setErr = (el, msg) => {
    const id = el.name + '-err';
    let note = document.getElementById(id);
    if (msg) {
      if (!note) { note = document.createElement('small'); note.id = id; note.className = 'err'; el.insertAdjacentElement('afterend', note); }
      note.textContent = msg;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', id);
    } else if (note) {
      note.remove();
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    }
  };
  const digits = (v) => v.replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  for (const form of $$('form[data-pending]')) {
    const btn = $('button[type="submit"]', form);
    if (btn && btn.dataset.liveLabel) { btn.disabled = false; btn.textContent = btn.dataset.liveLabel; }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      for (const el of $$('[required]', form)) {
        const v = el.value.trim();
        let msg = '';
        if (!v) msg = el.tagName === 'SELECT' ? M.pick : M.need;
        else if (el.type === 'tel' && digits(v).length !== 10) msg = M.phone;
        setErr(el, msg);
        if (msg && !first) first = el;
      }
      if (first) { first.focus(); return; }
      const st = $('[data-status]', form);
      const show = (title, text, ok) => {
        if (!st) return;
        const head = $('b', st), line = $('p', st);
        if (head) head.textContent = title;
        if (line) line.textContent = text;
        st.classList.toggle('status--ok', ok);
        st.setAttribute('tabindex', '-1');
        st.focus();
      };
      if (!('live' in form.dataset)) { show(M.title, form.dataset.ok || '', true); return; }
      if (btn) btn.disabled = true;
      fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() })
        .then((r) => { if (!r.ok) throw new Error(r.status); form.reset(); show(M.sent, form.dataset.ok || '', true); })
        .catch(() => { if (btn) btn.disabled = false; show(M.fail, M.failText, false); });
    });
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, ''); });
  }
}
