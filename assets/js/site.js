/* Small touches: local time, copy email, and search and filters on the Work page. */
(function () {
  'use strict';

  // Local time, e.g. "Kolkata, India, where it's 3:40 pm". Hidden until the script fills it.
  document.querySelectorAll('[data-local-time]').forEach(function (el) {
    var tz = el.getAttribute('data-local-time');
    var place = el.getAttribute('data-place') || '';
    function tick() {
      try {
        var t = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: tz }).format(new Date());
        el.textContent = t.replace(/\s?(am|pm)$/i, function (m) { return ' ' + m.trim().toLowerCase(); }) + (place ? ' in ' + place : '');
        var wrap = el.parentNode;
        if (wrap && wrap.hasAttribute && wrap.hasAttribute('data-local-wrap')) wrap.hidden = false;
      } catch (e) { /* stays hidden */ }
    }
    tick();
    setInterval(tick, 30000);
  });

  // Copy email
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    var label = b.querySelector('[data-copy-label]');
    var original = label ? label.textContent : '';
    b.addEventListener('click', function () {
      var text = b.getAttribute('data-copy');
      var done = function () {
        if (label) label.textContent = 'Copied';
        b.setAttribute('aria-live', 'polite');
        setTimeout(function () { if (label) label.textContent = original; }, 2000);
        if (window.portfolioTrack) window.portfolioTrack('copy-email', 'Copied email');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.location.href = 'mailto:' + text; });
      } else { window.location.href = 'mailto:' + text; }
    });
  });

  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header: a hairline once the page scrolls under it
  var head = document.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('is-scrolled', window.scrollY > 4); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Back: return to the page the visitor came from, and say which
  var NAMES = { '': 'home', 'work': 'work', 'experience': 'experience', 'about': 'about' };
  document.querySelectorAll('[data-back]').forEach(function (a) {
    var ref;
    try { ref = document.referrer && new URL(document.referrer); } catch (e) { ref = null; }
    if (!ref || ref.origin !== location.origin || ref.href === location.href || history.length < 2) return;
    var parts = ref.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
    var last = parts[parts.length - 1] || '';
    var label = parts.indexOf('case-studies') !== -1 ? 'Back to the previous project' : ('Back to ' + (NAMES[last] || 'the previous page'));
    var span = a.querySelector('[data-back-label]'); if (span) span.textContent = label;
    a.addEventListener('click', function (e) { e.preventDefault(); history.back(); });
  });

  // Durations, LinkedIn style: "1 yr 10 mos"
  function months(v) { if (v === 'present') { var d = new Date(); return d.getFullYear() * 12 + d.getMonth() + 1; } var p = v.split('-'); return +p[0] * 12 + (+p[1]); }
  document.querySelectorAll('[data-dur-start]').forEach(function (el) {
    var end = el.getAttribute('data-dur-end'), m = months(end) - months(el.getAttribute('data-dur-start'));
    if (!(m > 0)) return;
    var y = Math.floor(m / 12), r = m % 12, out = [];
    if (y) out.push(y + (y === 1 ? ' yr' : ' yrs'));
    if (r) out.push(r + (r === 1 ? ' mo' : ' mos'));
    var text = out.join(' ');
    if (el.classList.contains('xp__dur')) el.textContent = text; else el.textContent = el.textContent.trim() + ', ' + text;
  });

  // Motion: the marker draws in, numbers count up, lists arrive in order. Skipped for reduced motion.
  if (!still && 'IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; seen.unobserve(el);
        if (el.matches('.mk-mark')) el.classList.add('is-drawn');
        else if (el.hasAttribute('data-count')) countUp(el);
        else el.classList.add('is-in');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.mk-mark').forEach(function (m) { seen.observe(m); });
    document.querySelectorAll('.path, .xp__roles').forEach(function (m) { seen.observe(m); });
    var groups = ['.mk-cards', '.mk-kpis', '.principles', '.glance', '.mk-stats', '.mk-swim__grid', '.mk-personas'];
    groups.forEach(function (g) {
      document.querySelectorAll(g).forEach(function (list) {
        var kids = g === '.mk-swim__grid' ? list.querySelectorAll('.mk-step') : list.children;
        Array.prototype.forEach.call(kids, function (k, i) {
          k.setAttribute('data-reveal-item', ''); k.style.setProperty('--d', Math.min(i, 10) * (g === '.mk-swim__grid' ? 110 : 70) + 'ms'); seen.observe(k);
        });
      });
    });
    document.querySelectorAll('.mk-autocover__value, .mk-kpi__value, .mk-stats dd').forEach(function (el) {
      var t = el.querySelector('mark') || el, m = /^(~?)(\d+)(.*)$/.exec(t.textContent.trim());
      if (!m || +m[2] < 2) return;
      t.setAttribute('data-count', m[2]); t.setAttribute('data-pre', m[1]); t.setAttribute('data-post', m[3]);
      seen.observe(t);
    });
  }
  function countUp(el) {
    var to = +el.getAttribute('data-count'), pre = el.getAttribute('data-pre'), post = el.getAttribute('data-post'), t0 = null;
    function step(ts) {
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 900), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(to * e) + post;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Links to other sites (booking, LinkedIn, GitHub, credentials) open in a new tab, so the visitor keeps this page.
  // Pages on this site open in the same tab, so Back works as expected. Email opens the mail app as usual.
  document.querySelectorAll('a[href^="http"]').forEach(function (a) {
    if (a.host === location.host) return;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    if (a.hasAttribute('aria-label')) { if (!/new tab/.test(a.getAttribute('aria-label'))) a.setAttribute('aria-label', a.getAttribute('aria-label') + ' (opens in a new tab)'); }
    else if (!a.querySelector('.mk-vh-inline')) { var s = document.createElement('span'); s.className = 'mk-vh-inline'; s.textContent = ' (opens in a new tab)'; a.appendChild(s); }
  });

  // Work page: search and filters
  var list = document.getElementById('work-list');
  if (!list) return;
  var items = Array.prototype.slice.call(list.querySelectorAll('li[data-areas]'));
  var chapters = Array.prototype.slice.call(list.querySelectorAll('.chapter'));
  var input = document.getElementById('work-search');
  var count = document.getElementById('work-count');
  var empty = document.getElementById('work-empty');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-area]'));
  var clear = document.getElementById('work-clear');
  var total = Number(count.getAttribute('data-total')) || items.length;
  var picked = [];   // areas chosen; a piece of work shows if it has any of them

  function syncUrl() {
    if (!window.history || !history.replaceState) return;
    var u = new URL(location.href);
    if (picked.length) u.searchParams.set('area', picked.join(',')); else u.searchParams.delete('area');
    history.replaceState(null, '', u.pathname + u.search.replace(/%2C/g, ',') + u.hash);
  }
  function setPicked(list, fromUrl) {
    var known = buttons.map(function (b) { return b.getAttribute('data-area'); });
    picked = list.filter(function (a) { return known.indexOf(a) !== -1; });
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(picked.indexOf(b.getAttribute('data-area')) !== -1)); });
    if (!fromUrl) syncUrl();
  }

  function apply() {
    var q = (input.value || '').trim().toLowerCase();
    var shown = 0;
    items.forEach(function (li) {
      var areas = (li.getAttribute('data-areas') || '').split('|');
      var text = (li.getAttribute('data-search') || '').toLowerCase();
      var inArea = !picked.length || picked.some(function (a) { return areas.indexOf(a) !== -1; });
      var ok = inArea && (!q || text.indexOf(q) !== -1);
      li.hidden = !ok;
      if (ok) shown++;
    });
    var filtered = picked.length || q;
    count.textContent = (filtered ? shown + ' of ' + total : total) + (total === 1 ? ' piece of work' : ' pieces of work') +
      (picked.length ? ', in ' + picked.join(' or ') : '');
    empty.hidden = shown !== 0;
    chapters.forEach(function (c) { c.hidden = !c.querySelector('li[data-areas]:not([hidden])'); });
    document.dispatchEvent(new CustomEvent('work:filter', { detail: { picked: picked.slice(), visible: items.filter(function (li) { return !li.hidden; }).map(function (li) { return li.getAttribute('data-folder'); }) } }));
    if (clear) clear.hidden = !(picked.length || q);
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-area');
      var next = picked.indexOf(a) === -1 ? picked.concat(a) : picked.filter(function (x) { return x !== a; });
      setPicked(next);
      apply();
      if (window.portfolioTrack && next.indexOf(a) !== -1) window.portfolioTrack('work-filter-' + a, 'Work filter: ' + a);
    });
  });
  window.workFilter = { toggle: function (a) { var b = buttons.filter(function (x) { return x.getAttribute('data-area') === a; })[0]; if (b) b.click(); }, picked: function () { return picked.slice(); } };
  if (clear) clear.addEventListener('click', function () { setPicked([]); input.value = ''; apply(); input.focus(); });
  try { var start = new URL(location.href).searchParams.get('area'); if (start) setPicked(start.split(','), true); } catch (e) {}
  var timer;
  input.addEventListener('input', function () {
    apply();
    clearTimeout(timer);
    timer = setTimeout(function () { if (input.value.trim() && window.portfolioTrack) window.portfolioTrack('work-search', 'Work search'); }, 1200);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input && !/input|textarea/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      input.focus();
    }
  });
  apply();
})();
