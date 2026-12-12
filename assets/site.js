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
    const fmt = new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { hour: 'numeric', minute: '2-digit' });
    const lbl = lang === 'es' ? 'Su hora' : 'Your time';
    const tick = () => { clock.textContent = lbl + ' · ' + fmt.format(new Date()); };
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
      // two paths, so no lead depends on one filter: the site's form log, and a direct email to the owner
      const payload = new URLSearchParams(new FormData(form)).toString();
      const post = (url) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: payload })
        .then((r) => { if (!r.ok) throw new Error(r.status); return true; });
      Promise.allSettled([post('/'), post('/.netlify/functions/lead')])
        .then((res) => {
          if (res.some((x) => x.status === 'fulfilled')) { form.reset(); show(M.sent, form.dataset.ok || '', true); }
          else { if (btn) btn.disabled = false; show(M.fail, M.failText, false); }
        });
    });
    form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, ''); });
  }

  // ---- hero live layer (Dec 10): demo night-shift feed, language wave, storm mode ----
  {
    const es = lang === 'es';

    // 1. demo night-shift feed: labelled demo, times on the visitor's own clock
    const row = $('[data-feed-row]');
    if (row) {
      const E = [
        ['Roofer · Katy, TX', 'Techero · Katy, TX', 'Leak call answered in Spanish, inspection booked for 8am', 'Llamada por gotera contestada en español, inspección agendada a las 8am', 'booked', 'agendado'],
        ['Plumber · Phoenix, AZ', 'Plomero · Phoenix, AZ', 'Missed call texted back in 41 seconds', 'Llamada perdida contestada por texto en 41 segundos', 'saved', 'salvada'],
        ['HVAC · Atlanta, GA', 'Aire · Atlanta, GA', 'No-heat emergency sent to the on-call tech', 'Emergencia sin calefacción enviada al técnico de guardia', 'urgent', 'urgente'],
        ['Electrician · Tampa, FL', 'Electricista · Tampa, FL', 'Quote request taken, sent to the owner to approve', 'Pedido de cotización tomado, enviado al dueño para aprobar', 'quote', 'cotización'],
        ['Handyman · Denver, CO', 'Reparaciones · Denver, CO', 'Asked for a price. It never guesses one; it booked a visit', 'Le pidieron precio. Nunca adivina uno; agendó una visita', 'rule held', 'regla cumplida'],
        ['Remodeler · Charlotte, NC', 'Remodelación · Charlotte, NC', '"Are you a robot?" It said yes, it is AI, and kept helping', '"¿Es un robot?" Dijo que sí, que es IA, y siguió ayudando', 'honest', 'honesto'],
        ['Roofer · Dallas, TX', 'Techero · Dallas, TX', 'Hail damage call booked for the first slot tomorrow', 'Llamada por granizo agendada a primera hora mañana', 'booked', 'agendado'],
        ['Dental office · Houston, TX', 'Dentista · Houston, TX', 'Toothache call at 9pm: booked the first opening tomorrow', 'Llamada por dolor de muela a las 9pm: agendó la primera cita de mañana', 'booked', 'agendado'],
        ['Gym · Miami, FL', 'Gimnasio · Miami, FL', 'Membership question answered in Spanish, tour booked', 'Pregunta de membresía contestada en español, visita agendada', 'booked', 'agendado'],
        ['Pest control · Orlando, FL', 'Control de plagas · Orlando, FL', 'Answered in Portuguese, booked Saturday morning', 'Contestó en portugués, agendó el sábado en la mañana', 'booked', 'agendado'],
        ['Plumber · Chicago, IL', 'Plomero · Chicago, IL', 'Burst pipe: owner texted the address in under a minute', 'Tubo roto: el dueño recibió la dirección por texto en menos de un minuto', 'urgent', 'urgente'],
        ['Garage doors · Las Vegas, NV', 'Puertas de garaje · Las Vegas, NV', 'Wrong number, polite goodbye, nothing logged', 'Número equivocado, despedida amable, nada registrado', 'handled', 'resuelto'],
        ['HVAC · Houston, TX', 'Aire · Houston, TX', 'Repeat customer recognized, booked with their usual tech', 'Cliente de siempre reconocido, agendado con su técnico', 'booked', 'agendado'],
        ['Electrician · Seattle, WA', 'Electricista · Seattle, WA', 'Caller said STOP; texts stopped on the spot', 'El cliente escribió STOP; los textos pararon al instante', 'rule held', 'regla cumplida']
      ];
      const tf = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', { hour: 'numeric', minute: '2-digit' });
      const now = new Date();
      const base = new Date(now); base.setHours(20, 2, 0, 0);
      if (now.getHours() >= 20 || now.getHours() < 6) { base.setTime(now.getTime() - 150 * 60000); }
      const esc = (x) => String(x).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
      const card = (e, i) => {
        const t = new Date(base.getTime() + i * 13 * 60000);
        return '<li class="fcard glass"><span class="fcard__dot" aria-hidden="true"></span><span class="fcard__t">' + tf.format(t) +
          '</span><span class="fcard__who">' + esc(e[es ? 1 : 0]) + '</span><span class="fcard__what">' + esc(e[es ? 3 : 2]) +
          '</span><span class="fcard__tag">' + esc(e[es ? 5 : 4]) + '</span></li>';
      };
      const html = E.map(card).join('');
      row.innerHTML = html + html.replace(/<li class="fcard/g, '<li aria-hidden="true" class="fcard');
      const tr = $('[data-trades]');
      if (tr) tr.innerHTML = tr.innerHTML + tr.innerHTML.replace(/<li>/g, '<li aria-hidden="true">');
      const feed = $('[data-feed]');
      const pb = $('[data-feed-pause]');
      if (pb && feed) pb.addEventListener('click', () => {
        const on = feed.classList.toggle('is-paused');
        pb.setAttribute('aria-pressed', String(on));
        pb.textContent = on ? (es ? 'Seguir' : 'Play') : (es ? 'Pausar' : 'Pause');
      });
    }

    // 2. language wave
    const w = $('[data-wave-word]');
    if (w) {
      const L = [['es', 'español'], ['vi', 'tiếng Việt'], ['pt', 'português'], ['ht', 'kreyòl'], ['zh', '中文'], ['tl', 'Tagalog'], ['ko', '한국어'], ['ar', 'العربية'], ['fr', 'français'], ['en', 'English']];
      let i = 0;
      setInterval(() => {
        if (still() || document.hidden) return;
        w.classList.add('is-out');
        setTimeout(() => { i = (i + 1) % L.length; w.lang = L[i][0]; w.textContent = L[i][1]; w.classList.remove('is-out'); }, 280);
      }, 2200);
    }

    // 3. storm mode: live severe-weather warnings from the National Weather Service (public API, no location asked)
    const st = $('[data-storm]');
    if (st && window.fetch) {
      const ev = ['Tornado Warning', 'Severe Thunderstorm Warning', 'Flash Flood Warning', 'Winter Storm Warning', 'Ice Storm Warning', 'Blizzard Warning', 'Hurricane Warning', 'Extreme Cold Warning', 'Extreme Heat Warning'];
      const url = 'https://api.weather.gov/alerts/active?status=actual&message_type=alert&event=' + encodeURIComponent(ev.join(','));
      fetch(url, { headers: { Accept: 'application/geo+json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          const f = d && Array.isArray(d.features) ? d.features : [];
          if (!f.length) return;
          const states = new Map();
          f.forEach((x) => ((x.properties && x.properties.geocode && x.properties.geocode.UGC) || []).forEach((u) => {
            const k = String(u).slice(0, 2); if (/^[A-Z]{2}$/.test(k)) states.set(k, (states.get(k) || 0) + 1);
          }));
          const top = [...states.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map((x) => x[0]);
          if (!top.length) return;
          const n = f.length;
          $('[data-storm-text]', st).textContent = es
            ? 'Ahora mismo: ' + n + (n === 1 ? ' alerta de clima severo' : ' alertas de clima severo') + ' en ' + top.join(', ') + '. Esta noche suenan los teléfonos de techos, plomería y aire.'
            : 'Right now: ' + n + (n === 1 ? ' severe weather warning' : ' severe weather warnings') + ' across ' + top.join(', ') + '. Roofing, plumbing and HVAC phones ring tonight.';
          st.hidden = false;
        })
        .catch(() => {});
    }
  }

  // ---- library: copy a lesson's link ----
  for (const a of $$('[data-copy-link]')) {
    a.addEventListener('click', (e) => {
      if (!navigator.clipboard) return;
      e.preventDefault();
      const url = location.href.split('#')[0] + a.getAttribute('href');
      navigator.clipboard.writeText(url).then(() => {
        const old = a.textContent; a.textContent = lang === 'es' ? 'Enlace copiado' : 'Link copied';
        setTimeout(() => { a.textContent = old; }, 1800);
      }).catch(() => { location.hash = a.getAttribute('href'); });
    });
  }
}

/* First-party visit counter. No cookies, no IP kept, no outside service: counts only.
   Team devices opt out once with ?team=1 (undo with ?team=0). Automated browsers are skipped. */
(() => {
  try {
    const q = new URLSearchParams(location.search);
    const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } };
    if (q.get('team') === '1') ls('lp_team', '1');
    if (q.get('team') === '0') ls('lp_team', null);
    if (ls('lp_team') === '1' || navigator.webdriver || location.pathname.startsWith('/stats')) { window.lpEvent = () => {}; return; }
    let ref = '';
    try { if (document.referrer) { const u = new URL(document.referrer); if (u.hostname !== location.hostname) ref = u.hostname; } } catch (e) {}
    const base = {
      p: location.pathname, r: ref,
      s: q.get('utm_source') || (q.get('fbclid') ? 'facebook' : ''),
      m: q.get('utm_medium') || '', c: q.get('utm_campaign') || '', k: q.get('k') || '',
      w: innerWidth < 760 ? 'm' : 'd', l: document.documentElement.lang || ''
    };
    const send = (extra) => {
      const b = JSON.stringify(Object.assign({}, base, extra));
      try {
        if (navigator.sendBeacon && navigator.sendBeacon('/.netlify/functions/hit', new Blob([b], { type: 'text/plain' }))) return;
        fetch('/.netlify/functions/hit', { method: 'POST', body: b, keepalive: true });
      } catch (e) {}
    };
    const first = !ls('lp_seen'); if (first) ls('lp_seen', '1');
    send({ n: first ? 1 : 0 });
    window.lpEvent = (name) => send({ e: String(name).slice(0, 40) });
    document.addEventListener('submit', (ev) => { const f = ev.target; if (f && f.name) window.lpEvent('submit:' + f.name); }, true);
  } catch (e) {}
})();

// ---- industry pages (Dec 11): thread plays once in view (replay button), flow draws, board card walks the columns (pause button) ----
(() => {
  const doc = document.documentElement;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || doc.dataset.motion === 'off';
  const onView = (el, fn) => {
    if (!('IntersectionObserver' in window)) { fn(); return; }
    const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { fn(); o.disconnect(); } }, { threshold: 0.3 });
    o.observe(el);
  };
  for (const t of document.querySelectorAll('[data-thread].ph')) {
    const lis = [...t.querySelectorAll('.ph__list>li')];
    let timers = [];
    const play = () => {
      timers.forEach(clearTimeout); timers = [];
      lis.forEach(l => l.classList.remove('is-shown', 'is-gone'));
      if (reduce()) { lis.forEach(l => l.classList.add('is-shown')); return; }
      let at = 300;
      lis.forEach(l => {
        if (l.classList.contains('ph__ty')) {
          timers.push(setTimeout(() => l.classList.add('is-shown'), at));
          at += 1100;
          timers.push(setTimeout(() => l.classList.add('is-gone'), at));
        } else {
          timers.push(setTimeout(() => l.classList.add('is-shown'), at));
          at += l.classList.contains('bub--in') ? 1500 : 1300;
        }
      });
    };
    onView(t, play);
    const again = t.querySelector('[data-thread-again]');
    if (again) again.addEventListener('click', play);
  }
  for (const t of document.querySelectorAll('[data-thread]:not(.ph)')) {
    onView(t, () => t.classList.add('is-on'));
    const again = t.querySelector('[data-thread-again]');
    if (again) again.addEventListener('click', () => {
      t.classList.remove('is-on'); void t.offsetWidth;
      requestAnimationFrame(() => t.classList.add('is-on'));
    });
  }
  for (const f of document.querySelectorAll('[data-flow]')) onView(f, () => f.classList.add('is-on'));
  const b = document.querySelector('[data-board]');
  if (b) {
    const cols = [...b.querySelectorAll('[data-board-col]')];
    const card = b.querySelector('[data-board-card]');
    const btn = b.querySelector('[data-board-pause]');
    const es = doc.lang === 'es';
    let i = 0, timer = null, paused = false;
    const step = () => {
      i = (i + 1) % cols.length;
      cols[i].prepend(card);
      card.classList.remove('crd--in'); void card.offsetWidth; card.classList.add('crd--in');
    };
    const start = () => { if (!timer && !paused && !reduce()) timer = setInterval(step, 2200); };
    const stop = () => { clearInterval(timer); timer = null; };
    if (btn) {
      if (reduce()) { paused = true; btn.setAttribute('aria-pressed', 'true'); btn.textContent = es ? 'Reproducir' : 'Play'; }
      btn.addEventListener('click', () => {
        paused = !paused;
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        btn.textContent = paused ? (es ? 'Reproducir' : 'Play') : (es ? 'Pausar' : 'Pause');
        if (paused) stop(); else { if (reduce()) { step(); } else start(); }
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es2) => { for (const e of es2) { if (e.isIntersecting) start(); else stop(); } }, { threshold: 0.2 }).observe(b);
    }
  }
})();

// ---- the office console: reveal in sequence, count the numbers up, type the stock lookup; Replay plays it again ----
(() => {
  const doc = document.documentElement;
  const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || doc.dataset.motion === 'off';
  for (const cs of document.querySelectorAll('[data-console]')) {
    const rvs = [...cs.querySelectorAll('.rv')];
    rvs.forEach((el, i) => { el.style && el.classList.add('rv'); el.dataset.i = i; });
    const counts = [...cs.querySelectorAll('[data-count]')];
    const typer = cs.querySelector('[data-type]');
    const play = () => {
      cs.classList.remove('is-on');
      void cs.offsetWidth;
      rvs.forEach((el, i) => { el.style.transitionDelay = still() ? '0s' : (0.12 * i + 0.2) + 's'; });
      cs.classList.add('is-on');
      for (const el of counts) {
        const end = +el.dataset.count;
        if (still() || !end) { el.textContent = end; continue; }
        const t0 = performance.now(), dur = 1100;
        const tick = (now) => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
        el.textContent = '0'; requestAnimationFrame(tick);
      }
      if (typer) {
        const word = typer.dataset.type || '';
        if (still()) { typer.textContent = word; } else {
          typer.textContent = ''; let n = 0;
          const iv = setInterval(() => { typer.textContent = word.slice(0, ++n); if (n >= word.length) clearInterval(iv); }, 70);
        }
      }
    };
    if ('IntersectionObserver' in window) {
      const o = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { play(); o.disconnect(); } }, { threshold: 0.25 });
      o.observe(cs);
    } else play();
    const rb = cs.querySelector('[data-console-replay]');
    if (rb) rb.addEventListener('click', play);
  }
})();

/* Showcase: tabs, concept site, CRM, workflow; hero words fall */
(() => {
  const doc = document.documentElement;
  const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches || doc.dataset.motion === 'off';
  for (const h of document.querySelectorAll('.ih h1')) {
    let i = 0;
    const wrap = (node) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement('span'); s.className = 'w'; s.textContent = p;
            s.style.transitionDelay = (0.25 + i++ * 0.09) + 's'; frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) wrap(n);
      }
    };
    wrap(h);
    requestAnimationFrame(() => requestAnimationFrame(() => h.classList.add('fall')));
  }

  const sx = document.querySelector('[data-sx]');
  if (!sx) return;
  const tabs = [...sx.querySelectorAll('[data-sx-tab]')];
  const panels = Object.fromEntries([...sx.querySelectorAll('[data-sx-panel]')].map(p => [p.dataset.sxPanel, p]));
  let timers = [], auto = true, autoT = null, started = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  const DUR = { site: 9000, crm: 10000, flow: 11000, phone: 13000 };

  for (const b of sx.querySelectorAll('.cr-tl')) {
    const cols = +b.dataset.cols;
    for (const i of b.querySelectorAll('i')) {
      const [a, e] = i.dataset.b.split(',').map(Number);
      i.style.left = (a / cols * 100) + '%'; i.style.width = ((e - a) / cols * 100 - 1) + '%';
    }
  }
  const reveal = (p, gap) => p.querySelectorAll('.rv').forEach((el, i) => { el.classList.remove('on'); later(() => el.classList.add('on'), 200 + i * gap); });
  const count = (p) => p.querySelectorAll('[data-count]').forEach(el => {
    const to = +el.dataset.count, pre = el.dataset.pre || '';
    if (reduce()) { el.textContent = pre + to.toLocaleString('en-US'); return; }
    const t0 = performance.now(), d = 1400;
    const step = (t) => { const k = Math.min(1, (t - t0) / d), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
      el.textContent = pre + v.toLocaleString('en-US'); if (k < 1 && !p.hidden) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  const run = {
    site(p) {
      const fs = [...p.querySelectorAll('[data-type]')];
      const rs = [...p.querySelectorAll('.cx-r')];
      rs.forEach(r => r.classList.remove('on'));
      if (reduce()) { rs.forEach(r => r.classList.add('on')); return; }
      fs.forEach(f => f.textContent = '');
      let at = 300;
      fs.forEach(f => { const v = f.dataset.type; [...v].forEach((ch, i) => later(() => f.textContent = v.slice(0, i + 1), at + i * 110)); at += v.length * 110 + 250; });
      rs.forEach((r, i) => later(() => r.classList.add('on'), at + 400 + i * 260));
    },
    crm(p) {
      reveal(p, 120); count(p);
      const hero = p.querySelector('.cc-hero__img');
      if (hero) {
        hero.classList.remove('on'); later(() => hero.classList.add('on'), 250);
        p.querySelectorAll('.cc-bar i').forEach((b, i) => { b.style.height = '0'; later(() => b.style.height = (b.dataset.h * 0.78) + '%', 600 + i * 150); });
        const q = p.querySelector('.cc-ask [data-type]'), ans = p.querySelector('.cc-ans');
        if (q && !reduce()) { const v = q.dataset.type; q.textContent = ''; ans.classList.remove('on'); [...v].forEach((ch, i) => later(() => q.textContent = v.slice(0, i + 1), 900 + i * 45)); later(() => ans.classList.add('on'), 1200 + v.length * 45); }
        if (hero.dataset.spin && !hero.dataset.mounted) {
          hero.dataset.mounted = 1;
          const n = +hero.dataset.spinN, base = hero.dataset.spin, frames = [];
          const cv = document.createElement('canvas'); cv.className = 'cc-3d'; cv.width = 400; cv.height = 400; hero.appendChild(cv);
          const g = cv.getContext('2d');
          let f = 0, loaded = 0, playing = !reduce(), zoom = 1, last = 0, drag = null;
          const draw = () => { const im = frames[Math.round(f) % n]; if (!im || !im.complete) return; g.clearRect(0, 0, 400, 400); const s = 400 * zoom, o = (400 - s) / 2; g.drawImage(im, o, o, s, s); };
          for (let i = 0; i < n; i++) { const im = new Image(); im.decoding = 'async'; im.src = base + String(i).padStart(2, '0') + '.webp'; im.onload = () => { if (++loaded === n) { hero.classList.add('is-3d'); draw(); } }; frames.push(im); }
          const tick = (t) => { requestAnimationFrame(tick); if (p.hidden || !playing || loaded < n) return; if (t - last > 70) { f = (f + 1) % n; last = t; draw(); } };
          requestAnimationFrame(tick);
          cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, f }; playing = false; cv.setPointerCapture(e.pointerId); });
          cv.addEventListener('pointermove', e => { if (!drag) return; f = ((drag.f - (e.clientX - drag.x) / 12) % n + n) % n; draw(); });
          cv.addEventListener('pointerup', () => { drag = null; });
          p.querySelectorAll('[data-spin-zoom]').forEach(b => b.addEventListener('click', () => { zoom = Math.min(1.4, Math.max(0.8, zoom + 0.1 * b.dataset.spinZoom)); draw(); }));
          const rs = p.querySelector('[data-spin-reset]'); if (rs) rs.addEventListener('click', () => { zoom = 1; f = 0; playing = !reduce(); draw(); });
        }
        if (!hero.dataset.tiltOn && !hero.dataset.spin) { hero.dataset.tiltOn = 1;
          hero.addEventListener('pointermove', e => { if (reduce()) return; const r = hero.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; hero.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
          hero.addEventListener('pointerleave', () => hero.style.transform = ''); }
        return;
      }
      const cols = [...p.querySelectorAll('[data-crm-col] ul')];
      const card = p.querySelector('[data-crm-live]');
      if (!card) return;
      cols[0].prepend(card);
      if (reduce()) return;
      [1, 2, 3, 4].forEach((c, k) => later(() => { cols[c].prepend(card); card.classList.remove('cr-c--in'); void card.offsetWidth; card.classList.add('cr-c--in'); }, 1800 + k * 1900));
    },
    flow(p) {
      const vs = [...p.querySelectorAll('.wv')];
      vs.forEach((v, i) => { v.classList.remove('on'); if (reduce()) v.classList.add('on'); else later(() => v.classList.add('on'), 200 + i * 450); });
      const ns = [...p.querySelectorAll('.wf-n')], es = [...p.querySelectorAll('.wf-f')];
      ns.forEach(n => n.classList.remove('on')); es.forEach(e => e.classList.remove('on'));
      if (reduce()) { ns.forEach(n => n.classList.add('on')); es.forEach(e => e.classList.add('on')); return; }
      const order = [[0], [1, 0], [2, 1], [3, 2], [4, 3], [5, 4], [6, 5], [6, 6], [7, 7], [8, 8], [9, 9]];
      order.forEach(([n, e], k) => later(() => { if (ns[n]) ns[n].classList.add('on'); if (k && es[e]) es[e].classList.add('on'); }, 250 + k * 520));
    },
    phone(p) { const again = p.querySelector('[data-thread-again]'); if (again) again.click(); }
  };
  const show = (k, user) => {
    clear(); clearTimeout(autoT);
    if (user) auto = false;
    tabs.forEach(t => { const on = t.dataset.sxTab === k; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
      const bar = t.querySelector('.sx-tab__bar'); bar.classList.remove('run'); if (on && auto && !reduce()) { t.style.setProperty('--sx-dur', DUR[k] + 'ms'); void bar.offsetWidth; bar.classList.add('run'); } });
    Object.entries(panels).forEach(([n, p]) => p.hidden = n !== k);
    run[k](panels[k]);
    if (auto && !reduce()) autoT = setTimeout(() => { const i = tabs.findIndex(t => t.dataset.sxTab === k); show(tabs[(i + 1) % tabs.length].dataset.sxTab); }, DUR[k]);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.sxTab, true));
    t.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; n.focus(); show(n.dataset.sxTab, true); } });
  });
  sx.addEventListener('pointerdown', (e) => { if (!e.target.closest('[data-sx-tab]')) { auto = false; clearTimeout(autoT); tabs.forEach(t => t.querySelector('.sx-tab__bar').classList.remove('run')); } });
  const io = new IntersectionObserver((es) => { es.forEach(e => { if (e.isIntersecting && !started) { started = true; show('site'); } }); }, { threshold: 0.25 });
  io.observe(sx);
})();
