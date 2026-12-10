/* SWS · audio : musique d'ambiance persistante + effets sonores synthétisés (aucun fichier).
   L'état (lecture, volumes, mute, position) est conservé d'une page à l'autre.
   Les navigateurs interdisent la lecture avant un premier geste : on l'attend. */
(function () {
  'use strict';
  var SWS = window.SWS, KEY = 'sws.audio.v1';
  var st = Object.assign({ music: 0.7, sfx: 0.8, muted: false, wants: true, time: 0 }, SWS.storage.json(KEY, {}) || {});
  ['music', 'sfx'].forEach(function (k) { st[k] = SWS.clamp(st[k], 0, 1); });
  function save() { SWS.storage.setJson(KEY, st); }

  var track = null;
  try { track = new Audio('through_the_open_window.mp3'); track.loop = true; track.preload = 'auto'; } catch (e) { track = null; }
  var ctx = null, out = null, playing = false, armed = false, resumed = false, listeners = [];

  function applyVol() {
    if (track) track.volume = st.muted ? 0 : st.music;
    if (out) out.gain.value = st.muted ? 0 : st.sfx;
  }
  function ensureCtx() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC(); out = ctx.createGain(); out.connect(ctx.destination); applyVol();
    return ctx;
  }
  function paint() {
    SWS.$$('[data-vinyl]').forEach(function (el) { el.classList.toggle('playing', playing); el.setAttribute('aria-pressed', String(playing)); });
    SWS.$$('[data-mute]').forEach(function (el) { el.setAttribute('aria-pressed', String(st.muted)); });
    SWS.$$('[data-mute-label]').forEach(function (el) { el.textContent = SWS.t(st.muted ? 'set.unmute' : 'set.mute'); });
    document.documentElement.classList.toggle('sw-muted', st.muted);
    listeners.forEach(function (fn) { try { fn(st); } catch (e) {} });
  }
  function play() {
    if (!track) return Promise.resolve(false);
    if (!resumed && st.time && isFinite(st.time)) { try { track.currentTime = st.time; } catch (e) {} resumed = true; }
    return Promise.resolve(track.play()).then(function () { playing = true; st.wants = true; save(); paint(); return true; }, function () { return false; });
  }
  function pause() { if (track) track.pause(); playing = false; st.wants = false; save(); paint(); }
  function toggle() { return playing ? (pause(), Promise.resolve(false)) : play(); }
  function toggleMute() { st.muted = !st.muted; applyVol(); save(); paint(); return st.muted; }

  function armGesture() {
    if (armed) return; armed = true;
    var evs = ['pointerdown', 'pointerup', 'keydown'];
    function go(e) {
      if (e.target && e.target.closest && e.target.closest('[data-vinyl],[data-mute]')) return;
      evs.forEach(function (t) { removeEventListener(t, go, true); });
      ensureCtx();
      if (st.wants && !playing) play();
    }
    evs.forEach(function (t) { addEventListener(t, go, true); });
  }

  function tone(f, t, d, type, v) {
    if (!ctx || st.muted) return;
    var now = ctx.currentTime + (t || 0), o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(v || 0.1, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + d);
    o.connect(g); g.connect(out); o.start(now); o.stop(now + d + 0.03);
  }
  var sfx = {
    click: function () { ensureCtx(); tone(660, 0, 0.09, 'triangle', 0.09); },
    soft:  function () { ensureCtx(); tone(440, 0, 0.06, 'sine', 0.06); },
    open:  function () { ensureCtx(); tone(392, 0, 0.1, 'sine', 0.07); tone(587.33, 0.06, 0.22, 'sine', 0.07); },
    good:  function () { ensureCtx(); tone(523.25, 0, 0.16, 'sine', 0.1); tone(783.99, 0.08, 0.3, 'sine', 0.1); },
    bad:   function () { ensureCtx(); tone(185, 0, 0.26, 'sawtooth', 0.045); tone(155.56, 0.11, 0.34, 'sawtooth', 0.04); },
    level: function () { ensureCtx(); [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) { tone(f, i * 0.09, 0.32, 'sine', 0.09); }); }
  };

  document.addEventListener('click', function (e) {
    var v = e.target.closest && e.target.closest('[data-vinyl]');
    if (v) { ensureCtx(); sfx.click(); toggle(); return; }
    var m = e.target.closest && e.target.closest('[data-mute]');
    if (m) { ensureCtx(); toggleMute(); sfx.click(); return; }
    var t = e.target.closest && e.target.closest('button,a[href],[role=button],[data-sfx]');
    if (t && t.getAttribute('data-sfx') !== 'none') { var k = t.getAttribute('data-sfx'); (sfx[k] || sfx.soft)(); }
  });

  var lastSave = 0;
  if (track) track.addEventListener('timeupdate', function () { var n = Date.now(); if (n - lastSave > 2000) { st.time = track.currentTime; save(); lastSave = n; } });
  addEventListener('pagehide', function () { if (track) st.time = track.currentTime || st.time; save(); });
  SWS.on('leave', function () { if (track) st.time = track.currentTime || st.time; save(); });

  function boot() { applyVol(); paint(); if (st.wants) play().then(function (ok) { if (!ok) armGesture(); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  SWS.i18n && SWS.i18n.onChange(paint);

  SWS.sfx = sfx; SWS.ensureCtx = ensureCtx;
  SWS.audio = {
    play: play, pause: pause, toggle: toggle, toggleMute: toggleMute, repaint: paint,
    setMusic: function (v) { st.music = SWS.clamp(v, 0, 1); applyVol(); save(); },
    setSfx: function (v) { st.sfx = SWS.clamp(v, 0, 1); applyVol(); save(); },
    state: function () { return st; }, onChange: function (fn) { listeners.push(fn); }
  };
})();
