/* SWS · amorçage (chargé dans <head>, avant le premier rendu)
   Applique langue, sens d'écriture et thème pour éviter tout « flash ». */
(function () {
  var p = {};
  try { p = JSON.parse(localStorage.getItem('sws.prefs.v1')) || {}; } catch (e) {}
  /* lien partageable : ?lang=fr&theme=light (prioritaire sur les préférences enregistrées ; utile aussi quand le stockage est bloqué) */
  var qs = {};
  try { var u = new URLSearchParams(location.search); if (u.get('lang')) qs.lang = u.get('lang'); if (u.get('theme')) qs.theme = u.get('theme'); } catch (e) {}
  window.__SWS_QS = qs;
  if (qs.lang) p.lang = qs.lang; if (qs.theme) p.theme = qs.theme;
  var lang = ['ar', 'fr', 'en'].indexOf(p.lang) > -1 ? p.lang : 'ar';
  var pref = ['auto', 'light', 'dark'].indexOf(p.theme) > -1 ? p.theme : 'auto';
  var h = new Date().getHours();
  var theme = pref === 'auto' ? (h >= 6 && h < 18 ? 'light' : 'dark') : pref;
  var d = document.documentElement;
  d.lang = lang; d.dir = lang === 'ar' ? 'rtl' : 'ltr';
  d.setAttribute('data-theme', theme); d.setAttribute('data-pref', pref);
  d.style.background = theme === 'light' ? '#f7f4ef' : '#0a0808';
})();
