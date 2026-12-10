/* SWS · noyau : espace de noms, utilitaires, stockage sûr, bus d'évènements, transitions de page.
   Aucune dépendance. Tous les modules s'attachent à window.SWS. */
(function () {
  'use strict';
  var SWS = window.SWS = window.SWS || {};
  SWS.version = '2.0.0';

  /* ---------- DOM ---------- */
  SWS.$ = function (s, r) { return (r || document).querySelector(s); };
  SWS.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  SWS.el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  SWS.icon = function (name, cls) { return '<svg class="i' + (cls ? ' ' + cls : '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; };
  SWS.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  SWS.pad = function (n, w) { return String(n).padStart(w || 2, '0'); };
  SWS.clamp = function (v, a, b) { v = +v; if (!isFinite(v)) v = a; return Math.max(a, Math.min(b, v)); };
  SWS.round = function (v) { return Math.round(v); };

  /* ---------- Stockage : jamais d'exception, repli en mémoire ---------- */
  var mem = {};
  SWS.storage = {
    /* localStorage si disponible ; sinon repli en mémoire (navigation privée, stockage bloqué) */
    get: function (k) {
      var v; try { v = localStorage.getItem(k); } catch (e) { v = k in mem ? mem[k] : null; }
      var q = window.__SWS_QS;
      if (k === 'sws.prefs.v1' && q && (q.lang || q.theme)) { var o = {}; try { o = JSON.parse(v) || {}; } catch (e) {} if (q.lang) o.lang = q.lang; if (q.theme) o.theme = q.theme; v = JSON.stringify(o); }
      return v;
    },
    set: function (k, v) { try { localStorage.setItem(k, v); delete mem[k]; return true; } catch (e) { mem[k] = v; return false; } },
    del: function (k) { delete mem[k]; try { localStorage.removeItem(k); } catch (e) {} },
    json: function (k, fb) { try { var v = JSON.parse(this.get(k)); return v == null ? fb : v; } catch (e) { return fb; } },
    setJson: function (k, o) { return this.set(k, JSON.stringify(o)); }
  };

  /* ---------- Bus d'évènements ---------- */
  var subs = {};
  SWS.on = function (ev, fn) { (subs[ev] = subs[ev] || []).push(fn); return function () { subs[ev] = (subs[ev] || []).filter(function (f) { return f !== fn; }); }; };
  SWS.emit = function (ev, data) { (subs[ev] || []).slice().forEach(function (fn) { try { fn(data); } catch (e) { if (window.console) console.error('[SWS]', ev, e); } }); };

  /* ---------- Transition de page ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-nav]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    SWS.emit('leave');
    document.body.classList.add('is-leaving');
    var q = window.__SWS_QS || {}, href = a.href;
    if ((q.lang || q.theme) && href.indexOf('?') < 0) { var h = href.split('#'); href = h[0] + '?' + (q.lang ? 'lang=' + q.lang : '') + (q.lang && q.theme ? '&' : '') + (q.theme ? 'theme=' + q.theme : '') + (h[1] ? '#' + h[1] : ''); }
    setTimeout(function () { location.href = href; }, 340);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) document.body.classList.remove('is-leaving'); });
})();
