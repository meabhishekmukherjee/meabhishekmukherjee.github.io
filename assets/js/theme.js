/* Theme switch (Marker component "Theme switch").
   The site follows the visitor's device until they choose; the choice is kept in their browser.
   The <head> applies a saved choice before the page paints, so there is no flash. */
(function () {
  'use strict';
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function saved() {
    try { var t = localStorage.getItem('theme'); return t === 'light' || t === 'dark' ? t : null; } catch (e) { return null; }
  }
  function current() {
    return root.getAttribute('data-theme') || (media && media.matches ? 'dark' : 'light');
  }
  function paint() {
    var t = current();
    document.querySelectorAll('[data-theme-set]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === t));
    });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest ? ev.target.closest('[data-theme-set]') : null;
    if (!b) return;
    var t = b.getAttribute('data-theme-set');
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    paint();
    if (window.portfolioTrack) window.portfolioTrack('theme-' + t, 'Theme: ' + t);
  });

  if (media && media.addEventListener) {
    media.addEventListener('change', function () { if (!saved()) paint(); });
  }
  paint();
})();
