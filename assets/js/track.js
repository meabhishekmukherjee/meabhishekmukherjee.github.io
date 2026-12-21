/* Visit counting with GoatCounter only (no cookies). Only you see the numbers, in your GoatCounter dashboard.
   - Links with data-goatcounter-click are counted by GoatCounter itself.
   - A visit that arrives with ?campaign= or ?ref= is also logged as one event, so it stands out.
   - YouTube walkthroughs (case studies that set `youtube:`) log play, 25/50/75% and finished.
   With no goatcounter code in _config.yml, nothing is sent anywhere. */
(function () {
  'use strict';
  var pending = [];
  function ready() { return window.goatcounter && typeof window.goatcounter.count === 'function'; }
  function flush() {
    if (!ready()) return;
    while (pending.length) {
      var e = pending.shift();
      window.goatcounter.count({ path: e.name, title: e.title || e.name, event: true });
    }
  }
  function track(name, title) {
    if (!name) return;
    pending.push({ name: String(name).slice(0, 180), title: title });
    flush();
  }
  window.portfolioTrack = track;
  var tries = 0;
  var timer = setInterval(function () { flush(); if (ready() || ++tries > 40) clearInterval(timer); }, 250);

  // Campaign links, e.g. ?campaign=sprinto&ref=email
  function param(n) {
    var m = new RegExp('[?&]' + n + '=([^&#]*)').exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')).toLowerCase().slice(0, 60) : '';
  }
  var campaign = param('campaign') || param('utm_campaign');
  var source = param('ref') || param('utm_source');
  if (campaign || source) {
    track('landing-' + (campaign || 'none') + (source ? '-' + source : ''), 'Landing from ' + (campaign || source));
  }

  // YouTube walkthroughs
  var holder = document.getElementById('yt-player');
  if (!holder) return;
  var slug = holder.getAttribute('data-slug') || 'video';
  var title = holder.getAttribute('data-title') || slug;
  var sent = {}, poll = null, player = null;
  function once(key, label) { if (!sent[key]) { sent[key] = true; track('video-' + key + '-' + slug, title + ': ' + label); } }
  function progress() {
    if (!player || !player.getDuration) return;
    var d = player.getDuration(); if (!d) return;
    var pct = player.getCurrentTime() / d * 100;
    [25, 50, 75].forEach(function (m) { if (pct >= m) once(m + 'pct', 'watched ' + m + '%'); });
  }
  var previous = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = function () {
    if (typeof previous === 'function') previous();
    player = new window.YT.Player('yt-player', {
      host: 'https://www.youtube-nocookie.com',
    videoId: holder.getAttribute('data-video-id'),
      playerVars: { rel: 0, playsinline: 1 },
      events: {
        onStateChange: function (e) {
          var S = window.YT.PlayerState;
          if (e.data === S.PLAYING) { once('play', 'started'); if (!poll) poll = setInterval(progress, 2000); }
          else if (e.data === S.ENDED) { once('complete', 'watched to the end'); clearInterval(poll); poll = null; }
          else if (e.data === S.PAUSED) { progress(); }
        }
      }
    });
  };
  var s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  s.async = true;
  document.head.appendChild(s);
})();
