/* SWS · internationalisation AR (défaut) · FR · EN
   - dictionnaire : SWS.i18n.add([[clé, ar, fr, en], …])
   - HTML : data-i18n="clé"  |  data-i18n-html="clé"  |  data-i18n-attr="aria-label:clé;title:clé"
   - JS   : SWS.t('clé', {var:1})   SWS.L({ar:…, fr:…, en:…})  (repli en → fr → ar)
   - SWS.i18n.onChange(fn) pour redessiner les vues dynamiques. */
(function () {
  'use strict';
  var SWS = window.SWS, LANGS = ['ar', 'fr', 'en'], KEY = 'sws.prefs.v1';
  var D = {}, subs = [];
  var prefs = SWS.storage.json(KEY, {}) || {};
  var lang = LANGS.indexOf(prefs.lang) > -1 ? prefs.lang : 'ar';

  function save() { prefs.lang = lang; SWS.storage.setJson(KEY, prefs); }
  function chain(l) { return l === 'en' ? ['en', 'fr', 'ar'] : l === 'fr' ? ['fr', 'ar'] : ['ar']; }
  function pick(obj, l) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    var c = chain(l || lang);
    for (var i = 0; i < c.length; i++) if (obj[c[i]] != null && obj[c[i]] !== '') return obj[c[i]];
    return '';
  }
  function fill(s, vars) {
    if (!vars) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  function t(key, vars) { var e = D[key]; return e ? fill(pick(e), vars) : key; }

  function add(rows) {
    rows.forEach(function (r) { D[r[0]] = { ar: r[1], fr: r[2], en: r[3] }; });
  }

  function apply(root) {
    root = root || document;
    SWS.$$('[data-i18n]', root).forEach(function (n) { n.textContent = t(n.getAttribute('data-i18n')); });
    SWS.$$('[data-i18n-html]', root).forEach(function (n) { n.innerHTML = t(n.getAttribute('data-i18n-html')); });
    SWS.$$('[data-i18n-attr]', root).forEach(function (n) {
      n.getAttribute('data-i18n-attr').split(';').forEach(function (pair) {
        var p = pair.split(':'); if (p.length === 2) n.setAttribute(p[0].trim(), t(p[1].trim()));
      });
    });
    SWS.$$('[data-lang]', root).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
  }

  function set(l, silent) {
    if (LANGS.indexOf(l) < 0) return;
    lang = l; save();
    var d = document.documentElement;
    d.lang = l; d.dir = l === 'ar' ? 'rtl' : 'ltr';
    apply(document);
    if (!silent) { subs.forEach(function (fn) { try { fn(l); } catch (e) { if (window.console) console.error(e); } }); SWS.emit('lang', l); }
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-lang]');
    if (b) set(b.getAttribute('data-lang'));
  });

  SWS.i18n = {
    add: add, apply: apply, set: set, pick: pick, t: t,
    get lang() { return lang; },
    get dir() { return lang === 'ar' ? 'rtl' : 'ltr'; },
    onChange: function (fn) { subs.push(fn); },
    dict: D
  };
  SWS.t = t;
  SWS.L = function (o) { return pick(o); };
  SWS.fmtNum = function (n) { try { return new Intl.NumberFormat(lang === 'ar' ? 'en-US' : lang === 'fr' ? 'fr-FR' : 'en-US').format(n); } catch (e) { return String(n); } };
  SWS.fmtDate = function (ts, opts) {
    try { return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-MA-u-nu-latn' : lang === 'fr' ? 'fr-MA' : 'en-GB', opts || { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(ts)); }
    catch (e) { return new Date(ts).toLocaleDateString(); }
  };
})();
