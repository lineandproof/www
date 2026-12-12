(function () {
  var pc = document.querySelector('[data-pc]'); if (!pc) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { pc.classList.toggle('on', e.isIntersecting); }); }, { threshold: .2 });
  io.observe(pc);

  // tabs (click + arrow keys)
  var tabs = [].slice.call(pc.querySelectorAll('[data-pc-tab]'));
  function pick(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) t.focus();
    if (t.dataset.pcTab === '2') play();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { pick(t, false); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); pick(tabs[(i + 1) % tabs.length], true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pick(tabs[(i - 1 + tabs.length) % tabs.length], true); }
    });
  });

  // pest picker on the concept site
  var pk = pc.querySelector('[data-pick]');
  if (pk) {
    var chips = [].slice.call(pk.querySelectorAll('[data-pest]'));
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () {
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c); });
        var r = (pk.getAttribute('data-r' + i) || '').split('|');
        pk.querySelector('[data-res-n]').textContent = r[0] || '';
        pk.querySelector('[data-res-p]').textContent = r[1] || '';
        pk.querySelector('[data-res-s]').textContent = r[2] || '';
      });
    });
  }

  // text thread
  var th = pc.querySelector('[data-thread]'), timers = [];
  function play() {
    if (!th) return;
    timers.forEach(clearTimeout); timers = [];
    var ms = [].slice.call(th.children);
    ms.forEach(function (m) { m.classList.remove('shown'); });
    ms.forEach(function (m, i) { timers.push(setTimeout(function () { m.classList.add('shown'); }, reduce ? 0 : 250 + i * 700)); });
  }
  var rp = pc.querySelector('[data-replay]'); if (rp) rp.addEventListener('click', play);

  // tech app: done
  var dn = pc.querySelector('[data-done]'), sent = pc.querySelector('[data-sent]');
  if (dn && sent) dn.addEventListener('click', function () { sent.hidden = false; });
})();
