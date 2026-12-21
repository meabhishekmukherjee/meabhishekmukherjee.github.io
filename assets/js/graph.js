/* Work page map: every project linked to its chapter and its areas, laid out by a small force simulation.
   Click a project to open it, an area to filter the list, a chapter to jump to it. Drag any node.
   Built from the JSON in #work-graph-data; no libraries. */
(function () {
  'use strict';
  var stage = document.getElementById('work-graph');
  var dataEl = document.getElementById('work-graph-data');
  var section = document.getElementById('work-map');
  if (!stage || !dataEl || !section || !document.createElementNS) return;
  var data;
  try { data = JSON.parse(dataEl.textContent); } catch (e) { return; }
  section.hidden = false;

  var NS = 'http://www.w3.org/2000/svg';
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = [], links = [], byId = {};
  var LMAX = stage.clientWidth < 500 ? 20 : 26;

  function add(n) { nodes.push(n); byId[n.id] = n; return n; }
  data.chapters.forEach(function (c) { add({ id: 'ch:' + c.n, kind: 'chapter', label: c.name, num: c.n, r: 13 }); });
  var tags = {};
  data.work.forEach(function (w) {
    var card = document.querySelector('[data-folder="' + w.id + '"] .mk-card__link');
    add({ id: 'w:' + w.id, kind: 'work', label: w.title.length > LMAX ? w.title.slice(0, LMAX - 2) + '…' : w.title, full: w.title, href: card ? card.getAttribute('href') : w.url, folder: w.id, r: 7 });
    (w.tags || []).forEach(function (t) {
      if (!tags[t]) tags[t] = add({ id: 't:' + t, kind: 'tag', label: t, tag: t, r: 5 });
      links.push({ s: 'w:' + w.id, t: 't:' + t, len: 120 });
    });
  });
  data.chapters.forEach(function (c) {
    (c.work || []).forEach(function (f) { if (byId['w:' + f]) links.push({ s: 'ch:' + c.n, t: 'w:' + f, len: 85 }); });
  });
  links.forEach(function (l) { l.a = byId[l.s]; l.b = byId[l.t]; });
  var near = {};
  nodes.forEach(function (n) { near[n.id] = {}; near[n.id][n.id] = true; });
  links.forEach(function (l) { near[l.s][l.t] = true; near[l.t][l.s] = true; });

  // ---- Drawing ----
  var W = stage.clientWidth, H = stage.clientHeight;
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  svg.setAttribute('aria-label', 'Map of the work: ' + data.work.length + ' projects linked to their chapters and areas');
  var gEdges = document.createElementNS(NS, 'g'), gNodes = document.createElementNS(NS, 'g');
  svg.appendChild(gEdges); svg.appendChild(gNodes); stage.appendChild(svg);

  links.forEach(function (l) {
    l.el = document.createElementNS(NS, 'line'); l.el.setAttribute('class', 'g-edge'); gEdges.appendChild(l.el);
  });
  nodes.forEach(function (n, i) {
    var g = document.createElementNS(NS, n.kind === 'work' ? 'a' : 'g');
    g.setAttribute('class', 'g-node g-' + n.kind);
    g.setAttribute('tabindex', '0');
    if (n.kind === 'work') { g.setAttribute('href', n.href); g.setAttribute('aria-label', 'Open ' + n.full); }
    else { g.setAttribute('role', 'button'); g.setAttribute('aria-label', n.kind === 'tag' ? 'Filter by ' + n.label : 'Go to chapter ' + n.num + ': ' + n.label); }
    if (n.kind === 'work') { var halo = document.createElementNS(NS, 'circle'); halo.setAttribute('class', 'g-halo'); halo.setAttribute('r', n.r + 5); g.appendChild(halo); }
    var c = document.createElementNS(NS, 'circle'); c.setAttribute('r', n.r); g.appendChild(c);
    if (n.kind === 'chapter') { var num = document.createElementNS(NS, 'text'); num.setAttribute('class', 'g-num'); num.textContent = n.num; g.appendChild(num); }
    var t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'g-label'); t.setAttribute('x', n.r + 6); t.setAttribute('y', 4); t.textContent = n.label; g.appendChild(t);
    gNodes.appendChild(g); n.el = g;
    // start near the middle, spread on a small circle, so the map "opens" as it settles
    var a = (i / nodes.length) * Math.PI * 2;
    n.x = W / 2 + Math.cos(a) * 30; n.y = H / 2 + Math.sin(a) * 30; n.vx = 0; n.vy = 0;
  });

  // ---- Simulation ----
  var alpha = 1, K = Math.max(0.6, Math.min(1, W / 900));
  function tick() {
    var i, j, n, m, dx, dy, d2, d, f;
    for (i = 0; i < nodes.length; i++) {          // repulsion
      n = nodes[i];
      for (j = i + 1; j < nodes.length; j++) {
        m = nodes[j]; dx = m.x - n.x; dy = m.y - n.y; d2 = dx * dx + dy * dy || 0.01;
        f = (n.kind === 'tag' || m.kind === 'tag' ? 4200 : 7000) * K / d2 * alpha;
        d = Math.sqrt(d2); dx /= d; dy /= d;
        n.vx -= dx * f; n.vy -= dy * f; m.vx += dx * f; m.vy += dy * f;
        var min = n.r + m.r + 22;
        if (d < min) { var push = (min - d) / 2; n.x -= dx * push; n.y -= dy * push; m.x += dx * push; m.y += dy * push; }
      }
    }
    links.forEach(function (l) {                  // springs
      dx = l.b.x - l.a.x; dy = l.b.y - l.a.y; d = Math.sqrt(dx * dx + dy * dy) || 1;
      f = (d - l.len * K) * 0.05 * alpha; dx /= d; dy /= d;
      l.a.vx += dx * f; l.a.vy += dy * f; l.b.vx -= dx * f; l.b.vy -= dy * f;
    });
    nodes.forEach(function (p) {                  // gravity, damping, bounds
      p.vx += (W / 2 - p.x) * 0.0025 * alpha; p.vy += (H / 2 - p.y) * 0.006 * alpha;
      if (p.fixed) { p.vx = 0; p.vy = 0; return; }
      p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
      var pad = p.r + 8, right = W - pad - (p.kind === 'tag' ? 70 : 120);
      p.x = Math.max(pad, Math.min(Math.max(pad, right), p.x)); p.y = Math.max(pad + 4, Math.min(H - pad, p.y));
    });
    alpha *= 0.985;
  }
  function draw() {
    links.forEach(function (l) { l.el.setAttribute('x1', l.a.x); l.el.setAttribute('y1', l.a.y); l.el.setAttribute('x2', l.b.x); l.el.setAttribute('y2', l.b.y); });
    nodes.forEach(function (n) { n.el.setAttribute('transform', 'translate(' + n.x.toFixed(1) + ',' + n.y.toFixed(1) + ')'); });
  }
  var running = false;
  function run() {
    if (running) return; running = true;
    (function loop() { tick(); draw(); if (alpha > 0.02) requestAnimationFrame(loop); else running = false; })();
  }
  if (still) { for (var k = 0; k < 400; k++) tick(); draw(); alpha = 0; }
  else run();

  // ---- Focus: a node and its neighbours ----
  var graphBox = section;
  function focus(n) {
    graphBox.classList.toggle('is-focus', !!n);
    nodes.forEach(function (m) { m.el.classList.toggle('is-near', !!n && !!near[n.id][m.id]); m.el.classList.toggle('is-hot', !!n && m === n); });
    links.forEach(function (l) { l.el.classList.toggle('is-near', !!n && (l.a === n || l.b === n)); });
  }
  nodes.forEach(function (n) {
    n.el.addEventListener('pointerenter', function () { if (!dragging) focus(n); });
    n.el.addEventListener('pointerleave', function () { if (!dragging) focus(null); });
    n.el.addEventListener('focus', function () { focus(n); });
    n.el.addEventListener('blur', function () { focus(null); });
    n.el.addEventListener('keydown', function (e) { if ((e.key === 'Enter' || e.key === ' ') && n.kind !== 'work') { e.preventDefault(); activate(n); } });
  });
  function activate(n) {
    if (n.kind === 'tag' && window.workFilter) window.workFilter.toggle(n.tag);
    if (n.kind === 'chapter') { var h = document.getElementById('wch-' + n.num); if (h) h.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }
  }

  // ---- Drag (a short press without moving is a click) ----
  var dragging = null, moved = false, start = null;
  function pt(e) { var r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; }
  nodes.forEach(function (n) {
    n.el.addEventListener('pointerdown', function (e) {
      dragging = n; moved = false; start = pt(e); n.fixed = true;
      n.el.classList.add('is-dragging'); n.el.setPointerCapture && n.el.setPointerCapture(e.pointerId);
    });
    n.el.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); return; }
      if (n.kind !== 'work') { e.preventDefault(); activate(n); }
    });
  });
  svg.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var p = pt(e);
    if (!moved && Math.abs(p.x - start.x) + Math.abs(p.y - start.y) < 4) return;
    moved = true; dragging.x = p.x; dragging.y = p.y;
    if (!still) { alpha = Math.max(alpha, 0.35); run(); } else draw();
  });
  function endDrag() { if (!dragging) return; dragging.fixed = false; dragging.el.classList.remove('is-dragging'); dragging = null; }
  svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);

  // ---- Follow the filters and search on the page ----
  document.addEventListener('work:filter', function (e) {
    var picked = e.detail.picked || [], visible = e.detail.visible || [];
    var vis = {}; visible.forEach(function (f) { vis['w:' + f] = true; });
    var all = visible.length === data.work.length && !picked.length;
    nodes.forEach(function (n) {
      if (n.kind === 'tag') n.el.classList.toggle('is-on', picked.indexOf(n.tag) !== -1);
      if (n.kind === 'work') n.el.classList.toggle('is-dim', !all && !vis[n.id]);
    });
    links.forEach(function (l) { var w = l.a.kind === 'work' ? l.a : l.b; l.el.classList.toggle('is-dim', !all && !vis[w.id]); });
  });

  // the list may already be filtered from the address (?area=…)
  if (window.workFilter) {
    var vis0 = Array.prototype.map.call(document.querySelectorAll('#work-list li[data-folder]:not([hidden])'), function (li) { return li.getAttribute('data-folder'); });
    document.dispatchEvent(new CustomEvent('work:filter', { detail: { picked: window.workFilter.picked(), visible: vis0 } }));
  }

  // ---- Keep it fitted to the box ----
  var rw;
  window.addEventListener('resize', function () {
    clearTimeout(rw);
    rw = setTimeout(function () {
      var w = stage.clientWidth, h = stage.clientHeight; if (w === W && h === H) return;
      nodes.forEach(function (n) { n.x *= w / W; n.y *= h / H; });
      W = w; H = h; K = Math.max(0.6, Math.min(1, W / 900)); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
      if (still) { draw(); } else { alpha = Math.max(alpha, 0.3); run(); }
    }, 150);
  });
})();
