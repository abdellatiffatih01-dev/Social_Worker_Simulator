/* SWS · définitions de la progression (données pures, aucun texte affiché ici).
   Les libellés se trouvent dans sws-lang-game.js (clés comp.*, beh.*, rank.*, badge.*, ach.*, ch.*, inst.*, deco.*, cert.*). */
(function () {
  'use strict';
  var SWS = window.SWS;

  /* ----- 6 compétences et pondérations (total 100 %) ----- */
  var COMP = [
    { id: 'ethique',       w: 20, icon: 'scale' },
    { id: 'ecoute',        w: 20, icon: 'ear' },
    { id: 'evaluation',    w: 20, icon: 'clipboard' },
    { id: 'planification', w: 15, icon: 'route' },
    { id: 'autonomie',     w: 15, icon: 'key' },
    { id: 'reseau',        w: 10, icon: 'network' }
  ];

  /* ----- comportements observables → compétence + XP de base -----
     Les XP de référence suivent le cahier des charges :
     écoute active +20, confidentialité +30, évaluation sociale +25,
     planification +40, coordination institutionnelle +20, respect de l'autonomie +30. */
  var BEH = {
    listening:       { comp: 'ecoute',        xp: 20 },
    communication:   { comp: 'ecoute',        xp: 15 },
    confidentiality: { comp: 'ethique',       xp: 30 },
    ethics:          { comp: 'ethique',       xp: 25 },
    assessment:      { comp: 'evaluation',    xp: 25 },
    planning:        { comp: 'planification', xp: 40 },
    problemsolving:  { comp: 'planification', xp: 25 },
    coordination:    { comp: 'reseau',        xp: 20 },
    autonomy:        { comp: 'autonomie',     xp: 30 }
  };

  /* ----- 8 rangs (seuils d'XP cumulée) ----- */
  var RANKS = [0, 200, 550, 1100, 1800, 2700, 3800, 5000];

  /* ----- Missions : verrous de récompenses (pistes « Maroc » ajoutées) -----
     Les 14 scénarios d'origine restent ouverts : rien n'est retiré à l'existant. */
  var LOCKS = {
    ma_1: { rank: 0 },
    ma_2: { rank: 0 },
    ma_3: { rank: 1 },
    ma_4: { rank: 2 },
    ma_5: { rank: 3 },
    ma_6: { rank: 2 },
    mp_ma1: { rank: 0 },
    mp_ma2: { rank: 1 }
  };

  /* ----- Institutions virtuelles (cadre des études de cas) ----- */
  var INSTITUTIONS = [
    { id: 'quartier', rank: 0, icon: 'home' },
    { id: 'ecole',    rank: 0, icon: 'school' },
    { id: 'hopital',  rank: 1, icon: 'medical' },
    { id: 'esj',      rank: 2, icon: 'users' },
    { id: 'tribunal', rank: 3, icon: 'scale' },
    { id: 'uipec',    rank: 4, icon: 'shield' }
  ];

  /* ----- Décorations de profil ----- */
  var DECOS = [
    { id: 'none',    rank: 0, c1: '#9a9087', c2: '#9a9087' },
    { id: 'bronze',  rank: 1, c1: '#b8773c', c2: '#e2a56b' },
    { id: 'silver',  rank: 3, c1: '#9aa4ae', c2: '#dde3e8' },
    { id: 'gold',    rank: 5, c1: '#c9a24a', c2: '#f2dc8f' },
    { id: 'emerald', rank: 6, c1: '#1f8f68', c2: '#7be0b6' },
    { id: 'ruby',    rank: 7, c1: '#b3202c', c2: '#ff7a82' }
  ];

  /* ----- Badges : check(profile, ctx) → booléen ; prog() → [valeur, objectif] ----- */
  function cnt(p, b, sign) { var x = p.beh[b]; return x ? x[sign] : 0; }
  function doneIds(p, prefix) { return Object.keys(p.missions).filter(function (k) { return k.indexOf(prefix) === 0 && p.missions[k].attempts > 0; }).length; }
  function compAvg(p, c) { var x = p.comp[c]; return x && x.n >= 3 ? x.sum / x.n : null; }
  function missionsDone(p) { return Object.keys(p.missions).filter(function (k) { return p.missions[k].attempts > 0; }).length; }
  function highCount(p, th) { return Object.keys(p.missions).filter(function (k) { return p.missions[k].best && p.missions[k].best.score >= th; }).length; }

  var BADGES = [
    { id: 'first',      icon: 'flag',    prog: function (p) { return [missionsDone(p), 1]; } },
    { id: 'five',       icon: 'folder',  prog: function (p) { return [missionsDone(p), 5]; } },
    { id: 'twenty',     icon: 'briefcase', prog: function (p) { return [missionsDone(p), 20]; } },
    { id: 'listener',   icon: 'ear',     prog: function (p) { return [cnt(p, 'listening', 'pos'), 10]; } },
    { id: 'secret',     icon: 'lock',    prog: function (p) { return [cnt(p, 'confidentiality', 'pos'), 6]; } },
    { id: 'assessor',   icon: 'clipboard', prog: function (p) { return [cnt(p, 'assessment', 'pos'), 8]; } },
    { id: 'planner',    icon: 'route',   prog: function (p) { return [cnt(p, 'planning', 'pos'), 8]; } },
    { id: 'networker',  icon: 'network', prog: function (p) { return [cnt(p, 'coordination', 'pos'), 6]; } },
    { id: 'autonomy',   icon: 'key',     prog: function (p) { return [cnt(p, 'autonomy', 'pos'), 6]; } },
    { id: 'guardian',   icon: 'scale',   prog: function (p) { var c = p.comp.ethique; return [c && c.n >= 5 ? Math.round(c.sum / c.n) : 0, 80]; }, note: 'avg5' },
    { id: 'excellence', icon: 'star',    prog: function (p) { return [highCount(p, 90) ? 1 : 0, 1]; } },
    { id: 'steady',     icon: 'trophy',  prog: function (p) { return [highCount(p, 85), 3]; } },
    { id: 'explorer',   icon: 'compass', prog: function (p) { return [Object.keys(p.modes).length, 3]; } },
    { id: 'trainee',    icon: 'cap',     prog: function (p) { return [doneIds(p, 'tr_'), 5]; } },
    { id: 'veteran',    icon: 'briefcase', prog: function (p) { return [doneIds(p, 'edu_') + doneIds(p, 'med_') + doneIds(p, 'law_'), 9]; } },
    { id: 'morocco',    icon: 'pin',     prog: function (p) { return [doneIds(p, 'ma_'), 5]; }, special: true },
    { id: 'team',       icon: 'users',   prog: function (p) { return [doneIds(p, 'mp_'), 2]; } },
    { id: 'streak',     icon: 'flame',   prog: function (p, ctx) { return [ctx.streak, 3]; } },
    { id: 'senior',     icon: 'shield',  prog: function (p, ctx) { return [ctx.rankIndex >= 4 ? 1 : 0, 1]; }, special: true },
    { id: 'challenger', icon: 'target',  prog: function (p) { return [Object.keys(p.challenges).filter(function (k) { return p.challenges[k].done; }).length, 10]; } }
  ];

  /* ----- Réalisations à paliers ----- */
  var ACHIEVEMENTS = [
    { id: 'missions',  tiers: [1, 5, 15, 30, 60],        value: function (p) { return missionsDone(p); } },
    { id: 'xp',        tiers: [250, 1000, 2500, 4000, 5500], value: function (p) { return p.xp; } },
    { id: 'quality',   tiers: [1, 5, 10, 20],            value: function (p) { return highCount(p, 80); } },
    { id: 'mastery',   tiers: [1, 3, 6],                 value: function (p) { return COMP.filter(function (c) { var a = compAvg(p, c.id); return a != null && a >= 80; }).length; } },
    { id: 'regular',   tiers: [2, 5, 10, 20],            value: function (p, ctx) { return ctx.bestStreak; } },
    { id: 'challenges',tiers: [1, 5, 15, 30],            value: function (p) { return Object.keys(p.challenges).filter(function (k) { return p.challenges[k].done; }).length; } },
    { id: 'modes',     tiers: [1, 2, 3],                 value: function (p) { return Object.keys(p.modes).length; } }
  ];
  var ACH_XP_PER_TIER = 10;

  /* ----- Défis ----- metric : fonction(résultat de mission) → quantité gagnée par mission ----- */
  function begCount(r, b) { return r.evaluation.observations.filter(function (o) { return o.b === b && o.w > 0; }).length; }
  var CHALLENGES = [
    { id: 'd_mission',  type: 'daily',        goal: 1, xp: 30,  metric: function (r) { return r.valid ? 1 : 0; } },
    { id: 'd_quality',  type: 'daily',        goal: 1, xp: 40,  metric: function (r) { return r.valid && r.evaluation.professional >= 70 ? 1 : 0; } },
    { id: 'd_listen',   type: 'daily',        goal: 3, xp: 30,  metric: function (r) { return begCount(r, 'listening'); } },
    { id: 'd_ethics',   type: 'daily',        goal: 2, xp: 35,  metric: function (r) { return begCount(r, 'ethics') + begCount(r, 'confidentiality'); } },
    { id: 'd_plan',     type: 'daily',        goal: 2, xp: 35,  metric: function (r) { return begCount(r, 'planning'); } },
    { id: 'w_missions', type: 'weekly',       goal: 5, xp: 120, metric: function (r) { return r.valid ? 1 : 0; } },
    { id: 'w_modes',    type: 'weekly',       goal: 3, xp: 100, metric: null, special: 'modes' },
    { id: 'w_quality',  type: 'weekly',       goal: 3, xp: 130, metric: function (r) { return r.valid && r.evaluation.professional >= 75 ? 1 : 0; } },
    { id: 'p_assess',   type: 'professional', goal: 8, xp: 150, metric: function (r) { return begCount(r, 'assessment'); } },
    { id: 'p_network',  type: 'professional', goal: 6, xp: 150, metric: function (r) { return begCount(r, 'coordination'); } },
    { id: 'e_secret',   type: 'ethical',      goal: 5, xp: 160, metric: function (r) { return begCount(r, 'confidentiality'); } },
    { id: 'e_clean',    type: 'ethical',      goal: 3, xp: 180, metric: function (r) { var c = r.evaluation.perComp.ethique; return r.valid && c.score != null && c.score >= 80 && c.neg === 0 ? 1 : 0; } },
    { id: 'a_expert',   type: 'advanced',     goal: 3, xp: 260, rank: 3, metric: function (r) { return r.valid && r.evaluation.professional >= 85 ? 1 : 0; } }
  ];

  /* ----- Certificats ----- */
  var CERTS = [
    { id: 'foundation', need: function (p) { var a = avgScore(p); return missionsDone(p) >= 5 && a >= 60; }, prog: function (p) { return [Math.min(missionsDone(p), 5), 5]; } },
    { id: 'ethics',     need: function (p) { var c = p.comp.ethique; return !!c && c.n >= 5 && c.sum / c.n >= 80; }, prog: function (p) { var c = p.comp.ethique; return [c ? Math.min(c.n, 5) : 0, 5]; } },
    { id: 'field',      need: function (p) { return doneIds(p, 'ma_') >= 5; }, prog: function (p) { return [doneIds(p, 'ma_'), 5]; } }
  ];
  function avgScore(p) {
    var ks = Object.keys(p.missions).filter(function (k) { return p.missions[k].best; });
    if (!ks.length) return 0;
    return ks.reduce(function (a, k) { return a + p.missions[k].best.score; }, 0) / ks.length;
  }

  SWS.data = {
    COMP: COMP, BEH: BEH, RANKS: RANKS, LOCKS: LOCKS, INSTITUTIONS: INSTITUTIONS, DECOS: DECOS,
    BADGES: BADGES, ACHIEVEMENTS: ACHIEVEMENTS, ACH_XP_PER_TIER: ACH_XP_PER_TIER, CHALLENGES: CHALLENGES, CERTS: CERTS,
    helpers: { missionsDone: missionsDone, doneIds: doneIds, compAvg: compAvg, avgScore: avgScore, highCount: highCount }
  };
})();
