/* SWS · thème jour / nuit
   Mode « auto » : clair de 06 h à 18 h (heure locale), sombre ensuite. Cycle : auto → jour → nuit. */
(function () {
  'use strict';
  var SWS = window.SWS, KEY = 'sws.prefs.v1';
  var prefs = SWS.storage.json(KEY, {}) || {};
  var pref = ['auto', 'light', 'dark'].indexOf(prefs.theme) > -1 ? prefs.theme : 'auto';
  var subs = [], timer = null;

  function resolve() {
    if (pref !== 'auto') return pref;
    var h = new Date().getHours();
    return h >= 6 && h < 18 ? 'light' : 'dark';
  }
  function paint() {
    var d = document.documentElement, th = resolve();
    d.setAttribute('data-theme', th); d.setAttribute('data-pref', pref);
    var m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', th === 'light' ? '#f7f4ef' : '#0a0808');
    SWS.$$('[data-theme-btn]').forEach(function (b) {
      b.setAttribute('aria-label', SWS.t('theme.' + pref));
      b.setAttribute('title', SWS.t('theme.' + pref));
    });
    SWS.$$('[data-theme-set]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-theme-set') === pref)); });
    subs.forEach(function (fn) { try { fn(th, pref); } catch (e) {} });
    SWS.emit('theme', { theme: th, pref: pref });
  }
  function set(p) {
    if (['auto', 'light', 'dark'].indexOf(p) < 0) return;
    pref = p; prefs = SWS.storage.json(KEY, {}) || {}; prefs.theme = p; SWS.storage.setJson(KEY, prefs); paint();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-theme-btn]');
    if (b) { set(pref === 'auto' ? 'light' : pref === 'light' ? 'dark' : 'auto'); return; }
    var s = e.target.closest && e.target.closest('[data-theme-set]');
    if (s) set(s.getAttribute('data-theme-set'));
  });
  timer = setInterval(function () { if (pref === 'auto') paint(); }, 60000);

  SWS.theme = {
    get pref() { return pref; }, get current() { return resolve(); },
    set: set, repaint: paint, onChange: function (fn) { subs.push(fn); }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', paint); else paint();
})();
