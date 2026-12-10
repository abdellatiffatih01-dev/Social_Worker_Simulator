/* sws-tools.js — logique pure de l'Atelier d'outils (génogramme, écocarte, arbre à problèmes, rapport social).
   Aucune dépendance au DOM : testable sous Node. Les formats de données :
   diagramme  : { nodes:[{id,x,y,type,label,age,note,dead,index,cat}], edges:[{id,a,b,type}] }
   arbre      : { problem, goal, causes:[{t,o}], effects:[{t,o}] }
   rapport    : { code,date,author,inst, reason,family,housing,health,strengths,needs,analysis,reco, plan:[{o,a,w,d}] }            */
(function (root) {
  'use strict';
  var SWS = root.SWS = root.SWS || {};

  /* ---------- génogramme ---------- */
  var PARTNER = { marriage: 1, divorce: 1, union: 1 };

  function byId(list) { var m = {}; (list || []).forEach(function (x) { m[x.id] = x; }); return m; }

  /* génération de chaque personne : on suit les liens « enfant » (parent → enfant) ; une personne sans parent connu a la génération 0 */
  function generations(g) {
    var nodes = (g && g.nodes) || [], edges = (g && g.edges) || [], gen = {}, parents = {};
    nodes.forEach(function (n) { gen[n.id] = 0; });
    edges.forEach(function (e) { if (e.type === 'child') (parents[e.b] = parents[e.b] || []).push(e.a); });
    var changed = true, guard = 0;
    while (changed && guard++ < 40) {
      changed = false;
      Object.keys(parents).forEach(function (c) {
        var want = Math.max.apply(null, parents[c].map(function (p) { return (gen[p] || 0) + 1; }));
        if (want > (gen[c] || 0) && want < 12) { gen[c] = want; changed = true; }
      });
      /* les conjoints partagent la génération la plus basse atteinte */
      edges.forEach(function (e) {
        if (!PARTNER[e.type]) return; var m = Math.max(gen[e.a] || 0, gen[e.b] || 0);
        if (gen[e.a] !== m || gen[e.b] !== m) { gen[e.a] = gen[e.b] = m; changed = true; }
      });
    }
    return gen;
  }

  function genogramCheck(g) {
    var nodes = (g && g.nodes) || [], edges = (g && g.edges) || [], people = nodes.filter(function (n) { return n.type !== 'sys' && n.type !== 'fam'; });
    var gen = generations(g), levels = {}; people.forEach(function (n) { levels[gen[n.id]] = 1; });
    var aged = people.filter(function (n) { return String(n.age == null ? '' : n.age).trim() !== ''; }).length;
    var rel = edges.filter(function (e) { return e.type !== 'child'; }).length;
    var labelled = people.length && people.every(function (n) { return String(n.label || '').trim() !== ''; });
    var items = [
      { k: 'people', ok: people.length >= 5 },
      { k: 'gens', ok: Object.keys(levels).length >= 3 },
      { k: 'index', ok: people.some(function (n) { return n.index; }) },
      { k: 'ages', ok: people.length > 0 && aged / people.length >= 0.6 },
      { k: 'rels', ok: rel >= 2 },
      { k: 'labels', ok: !!labelled }
    ];
    return finish(items);
  }

  /* ---------- écocarte ---------- */
  function ecomapCheck(g) {
    var nodes = (g && g.nodes) || [], edges = (g && g.edges) || [], fam = nodes.filter(function (n) { return n.type === 'fam'; }), sys = nodes.filter(function (n) { return n.type === 'sys'; });
    var cats = {}; sys.forEach(function (n) { if (n.cat) cats[n.cat] = 1; });
    var famIds = {}; fam.forEach(function (n) { famIds[n.id] = 1; });
    var linked = {}; edges.forEach(function (e) { if (famIds[e.a]) linked[e.b] = 1; if (famIds[e.b]) linked[e.a] = 1; });
    var types = {}; edges.forEach(function (e) { types[e.type] = 1; });
    var items = [
      { k: 'fam', ok: fam.length === 1 },
      { k: 'sys', ok: sys.length >= 5 },
      { k: 'cats', ok: Object.keys(cats).length >= 4 },
      { k: 'linked', ok: sys.length > 0 && sys.every(function (n) { return linked[n.id]; }) },
      { k: 'mix', ok: !!(types.strong && (types.stress || types.weak)) },
      { k: 'labels', ok: sys.length > 0 && sys.every(function (n) { return String(n.label || '').trim() !== ''; }) }
    ];
    return finish(items);
  }

  /* ---------- arbre à problèmes ---------- */
  function filled(a) { return (a || []).filter(function (x) { return String((x && x.t) || '').trim() !== ''; }); }
  function treeCheck(tr) {
    tr = tr || {}; var c = filled(tr.causes), e = filled(tr.effects), problem = String(tr.problem || '').trim();
    var all = c.concat(e), withObj = all.filter(function (x) { return String(x.o || '').trim() !== ''; });
    var items = [
      { k: 'problem', ok: problem.length >= 8 && problem.length <= 140 },
      { k: 'causes', ok: c.length >= 3 },
      { k: 'effects', ok: e.length >= 2 },
      { k: 'objectives', ok: all.length > 0 && withObj.length === all.length },
      { k: 'goal', ok: String(tr.goal || '').trim().length >= 8 }
    ];
    return finish(items);
  }

  function finish(items) {
    var ok = items.filter(function (i) { return i.ok; }).length;
    return { items: items, ok: ok, total: items.length, score: Math.round(100 * ok / items.length) };
  }

  /* ---------- rapport : garde-fous de confidentialité et de style ---------- */
  var JUDGE = {
    ar: ['كسول', 'مهمل', 'فاشل', 'غير مسؤول', 'ضعيف الشخصية', 'مجنون', 'منحرف', 'متخلف', 'كذاب', 'أناني'],
    fr: ['paresseux', 'paresseuse', 'négligent', 'négligente', 'irresponsable', 'menteur', 'menteuse', 'dégénéré', 'cas social désespéré', 'fou', 'folle', 'pervers'],
    en: ['lazy', 'irresponsible', 'neglectful', 'liar', 'crazy', 'retard', 'hopeless case', 'pervert', 'selfish']
  };
  var RX = {
    phone: /(?:\+|00)?(?:212|0)[\s.\-]?[5-7](?:[\s.\-]?\d){8}\b|\b\d{10,}\b/,
    email: /[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/i,
    cin: /(?:^|[^A-Za-z])[A-Z]{1,2}\s?\d{5,6}(?![\dA-Za-z])/,
    url: /https?:\/\/\S+|www\.\S+/i
  };
  function lint(text) {
    text = String(text || ''); var out = [];
    ['phone', 'email', 'cin', 'url'].forEach(function (k) { var m = text.match(RX[k]); if (m) out.push({ k: k, m: m[0].trim() }); });
    var low = text.toLowerCase();
    ['ar', 'fr', 'en'].forEach(function (l) {
      JUDGE[l].forEach(function (w) {
        var i = low.indexOf(w.toLowerCase());
        if (i < 0) return;
        var before = low.charAt(i - 1), after = low.charAt(i + w.length), edge = /[\s.,;:!?()«»"'\-]|^$/;
        if (l === 'ar' || (edge.test(before) && edge.test(after))) out.push({ k: 'judge', m: w });
      });
    });
    return out;
  }

  var REPORT_SECTIONS = ['reason', 'family', 'housing', 'health', 'strengths', 'needs', 'analysis', 'reco'];
  function reportText(r) { r = r || {}; var s = REPORT_SECTIONS.map(function (k) { return r[k] || ''; }).join('\n'); (r.plan || []).forEach(function (p) { s += '\n' + [p.o, p.a, p.w, p.d].join(' '); }); return s + '\n' + [r.code, r.author, r.inst].join(' '); }
  function reportCheck(r) {
    r = r || {}; var done = REPORT_SECTIONS.filter(function (k) { return String(r[k] || '').trim().length >= 40; }).length;
    var plan = (r.plan || []).filter(function (p) { return String(p.o || '').trim() && String(p.a || '').trim(); });
    var warns = lint(reportText(r));
    var items = [
      { k: 'sections', ok: done >= 6 },
      { k: 'strengths', ok: String(r.strengths || '').trim().length >= 40 },
      { k: 'plan', ok: plan.length >= 2 && plan.every(function (p) { return String(p.d || '').trim() && String(p.w || '').trim(); }) },
      { k: 'code', ok: String(r.code || '').trim().length >= 2 },
      { k: 'lint', ok: warns.length === 0 }
    ];
    var res = finish(items); res.warns = warns; res.sections = done; return res;
  }

  /* ---------- résumés texte (insérables dans le rapport) ---------- */
  var REL = { marriage: ['متزوجان', 'mariés', 'married'], divorce: ['منفصلان', 'séparés/divorcés', 'separated/divorced'], union: ['يعيشان معاً', 'en union libre', 'living together'], close: ['علاقة وثيقة', 'relation proche', 'close'], conflict: ['علاقة صراعية', 'relation conflictuelle', 'conflictual'], distant: ['علاقة بعيدة', 'relation distante', 'distant'], cutoff: ['قطيعة', 'rupture', 'cut-off'], strong: ['علاقة قوية/داعمة', 'lien fort/soutenant', 'strong/supportive'], weak: ['علاقة ضعيفة', 'lien faible', 'weak'], stress: ['علاقة مجهِدة', 'lien source de stress', 'stressful'], flow: ['يقدّم موارد', 'apporte des ressources', 'provides resources'] };
  var AGE = ['سنة', 'ans', 'y/o'], DEAD = ['متوفّى', 'décédé(e)', 'deceased'], IDX = ['الشخص المحوري', 'personne centrale', 'index person'];
  function li(lang) { return lang === 'fr' ? 1 : lang === 'en' ? 2 : 0; }

  function diagramText(g, lang) {
    var i = li(lang), nodes = (g && g.nodes) || [], edges = (g && g.edges) || [], m = byId(nodes), gen = generations(g), lines = [];
    nodes.filter(function (n) { return n.type !== 'sys' && n.type !== 'fam'; }).sort(function (a, b) { return (gen[a.id] || 0) - (gen[b.id] || 0); }).forEach(function (n) {
      var bits = [n.label || '?']; if (String(n.age || '').trim() !== '') bits.push(n.age + ' ' + AGE[i]); if (n.dead) bits.push(DEAD[i]); if (n.index) bits.push(IDX[i]);
      lines.push('• ' + bits.join(' — '));
    });
    nodes.filter(function (n) { return n.type === 'sys'; }).forEach(function (n) {
      var links = edges.filter(function (e) { return e.a === n.id || e.b === n.id; }).map(function (e) { return (REL[e.type] || [e.type, e.type, e.type])[i]; });
      lines.push('• ' + (n.label || '?') + (links.length ? ' — ' + links.join(', ') : ''));
    });
    edges.filter(function (e) { return e.type !== 'child' && m[e.a] && m[e.b] && m[e.a].type !== 'fam' && m[e.b].type !== 'fam' && m[e.a].type !== 'sys' && m[e.b].type !== 'sys'; }).forEach(function (e) {
      lines.push('↔ ' + (m[e.a].label || '?') + ' / ' + (m[e.b].label || '?') + ' : ' + (REL[e.type] || [e.type, e.type, e.type])[i]);
    });
    return lines.join('\n');
  }

  function treeText(tr, lang) {
    var i = li(lang), L = [['المشكلة المحورية', 'Problème central', 'Core problem'], ['الأسباب', 'Causes', 'Causes'], ['الآثار', 'Effets', 'Effects'], ['الهدف العام', 'Objectif général', 'Overall goal']];
    tr = tr || {}; var s = L[0][i] + ' : ' + (tr.problem || '—');
    s += '\n' + L[1][i] + ' : ' + (filled(tr.causes).map(function (x) { return x.t; }).join(' ; ') || '—');
    s += '\n' + L[2][i] + ' : ' + (filled(tr.effects).map(function (x) { return x.t; }).join(' ; ') || '—');
    if (tr.goal) s += '\n' + L[3][i] + ' : ' + tr.goal;
    return s;
  }

  /* découpe un texte en lignes de n caractères au plus (pour le dessin SVG) */
  function wrap(text, n, maxLines) {
    var words = String(text || '').split(/\s+/).filter(Boolean), lines = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > n && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) lines.push(cur);
    if (maxLines && lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, '') + '…'; }
    return lines;
  }

  SWS.tools = { generations: generations, genogramCheck: genogramCheck, ecomapCheck: ecomapCheck, treeCheck: treeCheck, reportCheck: reportCheck, lint: lint, diagramText: diagramText, treeText: treeText, wrap: wrap, REPORT_SECTIONS: REPORT_SECTIONS };
  if (typeof module !== 'undefined' && module.exports) module.exports = SWS.tools;
})(typeof window !== 'undefined' ? window : global);
