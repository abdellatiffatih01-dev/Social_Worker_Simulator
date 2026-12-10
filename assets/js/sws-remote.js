/* SWS · adaptateur de classement distant (prêt pour Supabase, désactivé par défaut).
   Envoie seulement un résumé anonyme (pseudo choisi, XP, score, missions) et uniquement si le joueur l'a autorisé (profil → partage).
   Écrit pour l'API REST PostgREST de Supabase ; NON testé contre un projet réel dans cette livraison. */
(function () {
  'use strict';
  var SWS = window.SWS;
  function cfg() { return (window.SWS_CONFIG && window.SWS_CONFIG.supabase) || { enabled: false }; }
  function headers() { var c = cfg(); return { 'apikey': c.anonKey, 'Authorization': 'Bearer ' + c.anonKey, 'Content-Type': 'application/json', 'Prefer': 'resolution=merge-duplicates' }; }
  SWS.remote = {
    get enabled() { var c = cfg(); return !!(c.enabled && c.url && c.anonKey); },
    submit: function (summary) {
      if (!this.enabled || !SWS.engine.profile().settings.share) return Promise.resolve(false);
      var c = cfg();
      return fetch(c.url.replace(/\/$/, '') + '/rest/v1/' + c.table + '?on_conflict=player_id', {
        method: 'POST', headers: headers(),
        body: JSON.stringify({ player_id: summary.id, name: String(summary.name || '').slice(0, 40), xp: summary.xp, score: summary.score, missions: summary.missions, updated_at: new Date().toISOString() })
      }).then(function (r) { return r.ok; }).catch(function () { return false; });
    },
    fetchBoard: function (metric) {
      if (!this.enabled) return Promise.resolve(null);
      var c = cfg(), col = { xp: 'xp', score: 'score', missions: 'missions' }[metric] || 'xp';
      return fetch(c.url.replace(/\/$/, '') + '/rest/v1/' + c.table + '?select=player_id,name,xp,score,missions&order=' + col + '.desc&limit=50', { headers: headers() })
        .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    }
  };
  SWS.on('progress', function () { if (SWS.remote.enabled) SWS.remote.submit(SWS.engine.summary()); });
})();
