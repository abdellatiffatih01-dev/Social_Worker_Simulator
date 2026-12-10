/* SWS · moteur de progression professionnelle
   - évaluation par compétences à partir des DÉCISIONS (jamais de la vitesse ni du nombre de clics)
   - XP crédité uniquement en cas de progrès sur une mission déjà jouée (pas de doublon)
   - rangs, badges, réalisations, défis, récompenses, certificats, classement LOCAL
   - stockage versionné, assaini, avec sauvegarde si les données sont corrompues
   Aucun accès au DOM : testable sous Node. */
(function () {
  'use strict';
  var SWS = window.SWS, D = SWS.data, KEY = 'sws.v1', H = D.helpers;
  var clock = function () { return Date.now(); };
  var MAX_PROFILES = 12, MULT = { 1: 1, 2: 1.5, 3: 2 };
  var MIN_OBS = 3, MIN_SCORE_FOR_XP = 40;

  /* ====================== utilitaires ====================== */
  function num(v, def, min, max) { v = +v; if (!isFinite(v)) v = def; return Math.max(min, Math.min(max, v)); }
  function int(v, def, min, max) { return Math.round(num(v, def, min, max)); }
  function str(v, max, def) { return typeof v === 'string' ? v.slice(0, max) : (def || ''); }
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function dayKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function monthKey(ts) { var d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1); }
  function weekKey(ts) { /* semaine ISO, lundi = premier jour */
    var d = new Date(ts); d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dn = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - dn);
    var y0 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return d.getUTCFullYear() + '-W' + pad(Math.ceil(((d - y0) / 86400000 + 1) / 7));
  }
  function validId(k) { return typeof k === 'string' && /^[A-Za-z0-9_\-]{1,40}$/.test(k); }
  function uid() { return 'p' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }

  /* ====================== profil ====================== */
  function blank(id, name) {
    var t = clock();
    return { id: id, name: name || '', avatar: 'sw_f1', deco: 'none', created: t, updated: t,
      xp: 0, missions: {}, modes: {}, days: [], challenges: {}, periods: {}, badges: {}, ach: {}, certs: {}, unlocked: {},
      runs: [], events: [], settings: { share: false } };
  }
  function sanitizeProfile(raw, fallbackId) {
    var p = blank(validId(raw && raw.id) ? raw.id : (fallbackId || uid()), '');
    if (!isObj(raw)) return p;
    p.name = str(raw.name, 40).replace(/[<>]/g, '');
    p.avatar = str(raw.avatar, 40) || 'sw_f1';
    p.deco = D.DECOS.some(function (d) { return d.id === raw.deco; }) ? raw.deco : 'none';
    p.created = num(raw.created, p.created, 0, 4e12); p.updated = num(raw.updated, p.created, 0, 4e12);
    p.xp = int(raw.xp, 0, 0, 1e7);
    if (isObj(raw.missions)) Object.keys(raw.missions).slice(0, 300).forEach(function (k) {
      var m = raw.missions[k]; if (!validId(k) || !isObj(m)) return;
      var r = { kind: ['training', 'career', 'multiplayer'].indexOf(m.kind) > -1 ? m.kind : 'training',
        attempts: int(m.attempts, 0, 0, 1e5), xpBest: int(m.xpBest, 0, 0, 1e5), best: null, last: null };
      if (isObj(m.best)) {
        r.best = { score: int(m.best.score, 0, 0, 100), xp: int(m.best.xp, 0, 0, 1e5), outcome: m.best.outcome == null ? null : int(m.best.outcome, 0, 0, 100), at: num(m.best.at, 0, 0, 4e12), comps: {}, beh: {} };
        if (isObj(m.best.comps)) D.COMP.forEach(function (c) { if (m.best.comps[c.id] != null) r.best.comps[c.id] = int(m.best.comps[c.id], 0, 0, 100); });
        if (isObj(m.best.beh)) Object.keys(D.BEH).forEach(function (b) { var x = m.best.beh[b]; if (isObj(x)) r.best.beh[b] = { pos: int(x.pos, 0, 0, 99), neg: int(x.neg, 0, 0, 99) }; });
      }
      if (isObj(m.last)) r.last = { score: int(m.last.score, 0, 0, 100), xp: int(m.last.xp, 0, 0, 1e5), credited: int(m.last.credited, 0, 0, 1e5), at: num(m.last.at, 0, 0, 4e12) };
      p.missions[k] = r;
    });
    if (isObj(raw.modes)) ['training', 'career', 'multiplayer'].forEach(function (k) { if (raw.modes[k]) p.modes[k] = true; });
    if (Array.isArray(raw.days)) p.days = raw.days.filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); }).slice(-400);
    if (isObj(raw.challenges)) Object.keys(raw.challenges).slice(0, 400).forEach(function (k) {
      var c = raw.challenges[k]; if (!/^[a-z_]{1,20}@[\w\-]{1,12}$/.test(k) || !isObj(c)) return;
      p.challenges[k] = { p: int(c.p, 0, 0, 1e4), done: num(c.done, 0, 0, 4e12), set: Array.isArray(c.set) ? c.set.filter(function (s) { return typeof s === 'string'; }).slice(0, 5) : [] };
    });
    if (isObj(raw.periods)) Object.keys(raw.periods).slice(-80).forEach(function (k) {
      var q = raw.periods[k]; if (!/^[wm]:[\w\-]{1,10}$/.test(k) || !isObj(q)) return;
      p.periods[k] = { xp: int(q.xp, 0, 0, 1e6), missions: int(q.missions, 0, 0, 1e5), sum: num(q.sum, 0, 0, 1e7), n: int(q.n, 0, 0, 1e5) };
    });
    ['badges', 'certs', 'unlocked'].forEach(function (f) {
      if (isObj(raw[f])) Object.keys(raw[f]).slice(0, 200).forEach(function (k) { if (/^[\w:\-]{1,40}$/.test(k)) p[f][k] = num(raw[f][k], 0, 0, 4e12); });
    });
    if (isObj(raw.ach)) Object.keys(raw.ach).forEach(function (k) { if (D.ACHIEVEMENTS.some(function (a) { return a.id === k; })) p.ach[k] = int(raw.ach[k], 0, 0, 20); });
    if (Array.isArray(raw.runs)) p.runs = raw.runs.filter(validId).slice(-60);
    if (Array.isArray(raw.events)) p.events = raw.events.filter(isObj).slice(-120).map(function (e) {
      return { t: num(e.t, 0, 0, 4e12), ty: str(e.ty, 14), id: str(e.id, 40), xp: int(e.xp, 0, -1e5, 1e5), s: e.s == null ? null : int(e.s, 0, 0, 100) };
    });
    if (isObj(raw.settings)) p.settings.share = !!raw.settings.share;
    return p;
  }

  /* ====================== stockage ====================== */
  var root = null, recovered = false;
  function fresh() { var id = uid(); var r = { v: 1, active: id, profiles: {} }; r.profiles[id] = blank(id, ''); return r; }
  function load() {
    var raw = SWS.storage.get(KEY), obj = null;
    if (raw) {
      try { obj = JSON.parse(raw); } catch (e) { obj = null; }
      if (!isObj(obj) || !isObj(obj.profiles)) { SWS.storage.set(KEY + '.corrupt', raw); recovered = true; obj = null; }
    }
    if (!obj) { root = fresh(); persist(); return; }
    var out = { v: 1, active: '', profiles: {} };
    Object.keys(obj.profiles).slice(0, MAX_PROFILES).forEach(function (k) { if (validId(k)) out.profiles[k] = sanitizeProfile(obj.profiles[k], k); });
    if (!Object.keys(out.profiles).length) { root = fresh(); persist(); return; }
    out.active = out.profiles[obj.active] ? obj.active : Object.keys(out.profiles)[0];
    root = out;
  }
  function persist() { if (root) SWS.storage.set(KEY, JSON.stringify(root)); }
  function active() { if (!root) load(); return root.profiles[root.active]; }
  function touch(p) { p.updated = clock(); }

  /* ====================== évaluation par compétences ====================== */
  function parseTags(s) {
    var out = [];
    String(s || '').split(/\s+/).forEach(function (tok) {
      var m = /^([a-z]+)(\+{1,3}|-{1,3})$/.exec(tok); if (!m || !D.BEH[m[1]]) return;
      out.push({ b: m[1], w: (m[2][0] === '+' ? 1 : -1) * m[2].length });
    });
    return out;
  }
  function normObs(o) {
    if (!o || !D.BEH[o.b]) return null;
    var w = Math.round(+o.w); if (!w || !isFinite(w)) return null;
    return { b: o.b, w: Math.max(-3, Math.min(3, w)) };
  }
  function evaluate(obs, opts) {
    opts = opts || {};
    var list = (obs || []).map(normObs).filter(Boolean);
    var per = {}, behNet = {}, behCount = {};
    D.COMP.forEach(function (c) { per[c.id] = { id: c.id, w: c.w, sum: 0, abs: 0, pos: 0, neg: 0, n: 0, score: null, strengths: [], weaknesses: [], recs: [] }; });
    list.forEach(function (o) {
      var c = per[D.BEH[o.b].comp];
      c.sum += o.w; c.abs += Math.abs(o.w); c.n++; o.w > 0 ? c.pos++ : c.neg++;
      behNet[o.b] = (behNet[o.b] || 0) + o.w;
      var bc = behCount[o.b] = behCount[o.b] || { pos: 0, neg: 0, posW: 0, negW: 0 };
      if (o.w > 0) { bc.pos++; bc.posW += o.w; } else { bc.neg++; bc.negW += -o.w; }
    });
    var wsum = 0, ssum = 0;
    D.COMP.forEach(function (cd) {
      var c = per[cd.id];
      if (c.abs > 0) { c.score = Math.round(Math.max(0, Math.min(100, 50 + 50 * c.sum / (c.abs + 0.5)))); wsum += cd.w; ssum += cd.w * c.score; }
    });
    var prof = wsum ? ssum / wsum : null;
    var outcome = opts.outcome == null ? null : int(opts.outcome, 0, 0, 100);
    var professional = prof == null ? null : Math.round(outcome == null ? prof : 0.8 * prof + 0.2 * outcome);
    Object.keys(behNet).forEach(function (b) {
      var c = per[D.BEH[b].comp];
      if (behNet[b] > 0) c.strengths.push(b);
      else if (behNet[b] < 0) { c.weaknesses.push(b); c.recs.push('beh.' + b + '.rec'); }
    });
    D.COMP.forEach(function (cd) { var c = per[cd.id]; if (c.score != null && !c.weaknesses.length && c.score < 90) c.recs.push('comp.' + cd.id + '.rec'); });

    /* XP : barème par comportement, pondéré par la force de la décision */
    var rows = {}, gross = 0, penalty = 0;
    list.forEach(function (o) {
      var base = D.BEH[o.b].xp, k = MULT[Math.abs(o.w)];
      var r = rows[o.b] = rows[o.b] || { b: o.b, aw: 0, pn: 0, na: 0, np: 0 };
      if (o.w > 0) { var a = Math.round(base * k); r.aw += a; r.na++; gross += a; }
      else { var q = Math.round(base * k * 0.5); r.pn += q; r.np++; penalty += q; }
    });
    var valid = list.length >= MIN_OBS && professional != null;
    var outcomeBonus = valid && outcome != null ? Math.round(outcome * 0.3) : 0;
    var qualityBonus = !valid ? 0 : professional >= 85 ? 25 : professional >= 70 ? 10 : 0;
    var blocked = valid && professional < MIN_SCORE_FOR_XP;
    var total = !valid || blocked ? 0 : Math.max(0, gross - penalty + outcomeBonus + qualityBonus);
    var explain = [];
    Object.keys(rows).forEach(function (b) {
      var r = rows[b];
      if (r.aw) explain.push({ kind: 'award', b: b, count: r.na, xp: r.aw });
      if (r.pn) explain.push({ kind: 'penalty', b: b, count: r.np, xp: -r.pn });
    });
    if (outcomeBonus) explain.push({ kind: 'bonus', key: 'xp.outcome', xp: outcomeBonus });
    if (qualityBonus) explain.push({ kind: 'bonus', key: 'xp.quality', xp: qualityBonus });

    var strengths = [], weaknesses = [], recs = [];
    Object.keys(behNet).sort(function (a, b) { return behNet[b] - behNet[a]; }).forEach(function (b) {
      if (behNet[b] > 0) strengths.push(b); else if (behNet[b] < 0) { weaknesses.push(b); recs.push('beh.' + b + '.rec'); }
    });
    if (!recs.length) {
      var low = D.COMP.filter(function (c) { return per[c.id].score != null; }).sort(function (a, b) { return per[a.id].score - per[b.id].score; })[0];
      recs.push(low && per[low.id].score < 90 ? 'comp.' + low.id + '.rec' : 'rec.keepgoing');
    }
    var beh = {}; Object.keys(behCount).forEach(function (b) { beh[b] = { pos: behCount[b].pos, neg: behCount[b].neg }; });
    return { observations: list, perComp: per, behCount: beh, professional: professional, outcome: outcome, valid: valid, blocked: blocked,
      xp: { gross: gross, penalty: penalty, outcomeBonus: outcomeBonus, qualityBonus: qualityBonus, total: total, explain: explain },
      strengths: strengths.slice(0, 5), weaknesses: weaknesses.slice(0, 5), recs: recs.slice(0, 5) };
  }

  /* ====================== rang / niveau ====================== */
  function rankFor(xp) {
    var R = D.RANKS, i = 0; while (i + 1 < R.length && xp >= R[i + 1]) i++;
    var min = R[i], next = i + 1 < R.length ? R[i + 1] : null;
    return { index: i, key: 'rank.' + i, min: min, next: next, progress: next == null ? 1 : (xp - min) / (next - min), toNext: next == null ? 0 : next - xp };
  }
  function levelFor(xp) { return Math.floor(xp / 100) + 1; }

  /* ====================== agrégats dérivés (anti-farming : meilleure tentative par mission) ====================== */
  function derive(p) {
    var comp = {}, beh = {};
    D.COMP.forEach(function (c) { comp[c.id] = { sum: 0, n: 0 }; });
    Object.keys(p.missions).forEach(function (k) {
      var b = p.missions[k].best; if (!b) return;
      Object.keys(b.comps).forEach(function (c) { if (comp[c]) { comp[c].sum += b.comps[c]; comp[c].n++; } });
      Object.keys(b.beh).forEach(function (x) { var t = beh[x] = beh[x] || { pos: 0, neg: 0 }; t.pos += b.beh[x].pos; t.neg += b.beh[x].neg; });
    });
    return Object.assign({}, p, { comp: comp, beh: beh });
  }
  function streaks(p) {
    var days = Array.from(new Set(p.days)).sort(), best = 0, run = 0, prev = null;
    days.forEach(function (d) {
      var t = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
      run = prev != null && Math.round((t - prev) / 86400000) === 1 ? run + 1 : 1; prev = t; if (run > best) best = run;
    });
    var cur = 0;
    if (days.length) {
      var now = new Date(clock()); var today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
      var last = days[days.length - 1], lt = Date.UTC(+last.slice(0, 4), +last.slice(5, 7) - 1, +last.slice(8, 10));
      if (Math.round((today - lt) / 86400000) <= 1) {
        cur = 1; for (var i = days.length - 2; i >= 0; i--) {
          var a = Date.UTC(+days[i].slice(0, 4), +days[i].slice(5, 7) - 1, +days[i].slice(8, 10)), b = Date.UTC(+days[i + 1].slice(0, 4), +days[i + 1].slice(5, 7) - 1, +days[i + 1].slice(8, 10));
          if (Math.round((b - a) / 86400000) === 1) cur++; else break;
        }
      }
    }
    return { current: cur, best: best };
  }
  function ctxFor(p) { var s = streaks(p); return { streak: s.current, bestStreak: s.best, rankIndex: rankFor(p.xp).index }; }

  function period(p, key) { return p.periods[key] || (p.periods[key] = { xp: 0, missions: 0, sum: 0, n: 0 }); }
  function pushEvent(p, e) { e.t = clock(); p.events.push(e); if (p.events.length > 120) p.events.splice(0, p.events.length - 120); }
  function chKey(def, ts) { return def.type === 'daily' ? dayKey(ts) : def.type === 'weekly' ? weekKey(ts) : 'all'; }
  function chEntry(p, def, ts) { var k = def.id + '@' + chKey(def, ts); return p.challenges[k] || (p.challenges[k] = { p: 0, done: 0, set: [] }); }

  function grantXp(p, n, ts) {
    if (!n) return;
    p.xp += n;
    period(p, 'w:' + weekKey(ts)).xp += n; period(p, 'm:' + monthKey(ts)).xp += n;
    Object.keys(p.periods).sort().slice(0, Math.max(0, Object.keys(p.periods).length - 60)).forEach(function (k) { delete p.periods[k]; });
  }

  /* ====================== fin de mission ====================== */
  var lastResults = {};
  function completeMission(m) {
    var p = active(), ts = clock();
    if (!m || !validId(m.id)) throw new Error('mission id invalide');
    var runId = validId(m.runId) ? m.runId : null;
    if (runId && p.runs.indexOf(runId) > -1) { var prev = lastResults[runId]; return prev ? Object.assign({}, prev, { duplicate: true, credited: 0 }) : { duplicate: true, credited: 0, valid: false, evaluation: evaluate([]) }; }
    var kind = ['training', 'career', 'multiplayer'].indexOf(m.kind) > -1 ? m.kind : 'training';
    var ev = evaluate(m.obs, { outcome: m.outcome });
    var before = rankFor(p.xp), levelBefore = levelFor(p.xp), xpBefore = p.xp;
    var rec = p.missions[m.id] || (p.missions[m.id] = { kind: kind, attempts: 0, xpBest: 0, best: null, last: null });
    var firstTime = !rec.best, credited = 0, improvedBest = false;
    rec.attempts++; rec.kind = kind;
    if (ev.valid) {
      var total = ev.xp.total;
      credited = Math.max(0, total - rec.xpBest);
      if (total > rec.xpBest) rec.xpBest = total;
      var better = !rec.best || ev.professional > rec.best.score || (ev.professional === rec.best.score && total > rec.best.xp);
      if (better) {
        improvedBest = true;
        var comps = {}, beh = {};
        D.COMP.forEach(function (c) { if (ev.perComp[c.id].score != null) comps[c.id] = ev.perComp[c.id].score; });
        Object.keys(ev.behCount).forEach(function (b) { beh[b] = { pos: ev.behCount[b].pos, neg: ev.behCount[b].neg }; });
        rec.best = { score: ev.professional, xp: total, outcome: ev.outcome, at: ts, comps: comps, beh: beh };
      }
      rec.last = { score: ev.professional, xp: total, credited: credited, at: ts };
      p.modes[kind] = true;
      var dk = dayKey(ts); if (p.days.indexOf(dk) < 0) { p.days.push(dk); p.days = p.days.slice(-400); }
      grantXp(p, credited, ts);
      ['w:' + weekKey(ts), 'm:' + monthKey(ts)].forEach(function (k) { var q = period(p, k); q.missions++; q.sum += ev.professional; q.n++; });
    }
    if (runId) { p.runs.push(runId); p.runs = p.runs.slice(-60); }
    pushEvent(p, { ty: 'mission', id: m.id, xp: credited, s: ev.valid ? ev.professional : null });

    var res = { duplicate: false, id: m.id, kind: kind, valid: ev.valid, evaluation: ev, credited: credited, previousBestXp: rec.xpBest - (credited > 0 ? credited : 0),
      firstTime: firstTime, improvedBest: improvedBest, rankBefore: before, levelBefore: levelBefore, xpBefore: xpBefore,
      challenges: [], badges: [], achievements: [], certs: [], unlocked: [] };
    res.previousBestXp = Math.max(0, (rec.xpBest) - credited);

    if (ev.valid) {
      /* défis */
      D.CHALLENGES.forEach(function (def) {
        if (def.rank != null && rankFor(p.xp).index < def.rank) return;
        var e = chEntry(p, def, ts); if (e.done) return;
        if (def.special === 'modes') { if (e.set.indexOf(kind) < 0) e.set.push(kind); e.p = e.set.length; }
        else e.p = Math.min(def.goal, e.p + (def.metric ? def.metric({ valid: true, evaluation: ev }) : 0));
        if (e.p >= def.goal) { e.done = ts; grantXp(p, def.xp, ts); res.challenges.push({ id: def.id, type: def.type, xp: def.xp }); pushEvent(p, { ty: 'challenge', id: def.id, xp: def.xp }); }
      });
      /* badges, réalisations (récompense XP unique par palier), certificats */
      var guard = 0, changed = true;
      while (changed && guard++ < 4) {
        changed = false;
        var view = derive(p), ctx = ctxFor(p);
        D.BADGES.forEach(function (b) {
          if (p.badges[b.id]) return; var pr = b.prog(view, ctx);
          if (pr[0] >= pr[1]) { p.badges[b.id] = ts; res.badges.push(b.id); pushEvent(p, { ty: 'badge', id: b.id }); changed = true; }
        });
        D.ACHIEVEMENTS.forEach(function (a) {
          var v = a.value(view, ctx), tier = 0; a.tiers.forEach(function (t, i) { if (v >= t) tier = i + 1; });
          var had = p.ach[a.id] || 0;
          if (tier > had) { var xp = (tier - had) * D.ACH_XP_PER_TIER; p.ach[a.id] = tier; grantXp(p, xp, ts); res.achievements.push({ id: a.id, tier: tier, xp: xp }); pushEvent(p, { ty: 'ach', id: a.id, xp: xp }); changed = true; }
        });
        D.CERTS.forEach(function (c) { if (!p.certs[c.id] && c.need(view)) { p.certs[c.id] = ts; res.certs.push(c.id); changed = true; } });
      }
    }
    var after = rankFor(p.xp);
    res.rankAfter = after; res.levelAfter = levelFor(p.xp); res.xpAfter = p.xp; res.rankUp = after.index > before.index;
    if (res.rankUp) {
      var rangeOk = function (r) { return r > before.index && r <= after.index; };
      Object.keys(D.LOCKS).forEach(function (id) { if (rangeOk(D.LOCKS[id].rank)) { res.unlocked.push({ type: 'mission', id: id }); p.unlocked['mission:' + id] = ts; } });
      D.INSTITUTIONS.forEach(function (i) { if (rangeOk(i.rank)) { res.unlocked.push({ type: 'inst', id: i.id }); p.unlocked['inst:' + i.id] = ts; } });
      D.DECOS.forEach(function (d) { if (rangeOk(d.rank) && d.id !== 'none') { res.unlocked.push({ type: 'deco', id: d.id }); p.unlocked['deco:' + d.id] = ts; } });
      pushEvent(p, { ty: 'rank', id: 'rank.' + after.index });
    }
    touch(p); persist();
    if (runId) lastResults[runId] = res;
    SWS.emit('progress', res);
    return res;
  }

  /* ====================== vues ====================== */
  function isUnlocked(id) {
    var l = D.LOCKS[id]; if (!l) return { unlocked: true };
    var idx = rankFor(active().xp).index;
    return idx >= l.rank ? { unlocked: true } : { unlocked: false, rank: l.rank, missing: D.RANKS[l.rank] - active().xp };
  }
  function badgesView() {
    var p = active(), v = derive(p), ctx = ctxFor(p);
    return D.BADGES.map(function (b) { var pr = b.prog(v, ctx); return { id: b.id, icon: b.icon, special: !!b.special, earned: p.badges[b.id] || 0, value: Math.min(pr[0], pr[1]), goal: pr[1] }; });
  }
  function achievementsView() {
    var p = active(), v = derive(p), ctx = ctxFor(p);
    return D.ACHIEVEMENTS.map(function (a) {
      var val = a.value(v, ctx), tier = 0; a.tiers.forEach(function (t, i) { if (val >= t) tier = i + 1; });
      var nextGoal = tier < a.tiers.length ? a.tiers[tier] : null;
      return { id: a.id, tier: tier, tiers: a.tiers, value: val, goal: nextGoal, prevGoal: tier ? a.tiers[tier - 1] : 0 };
    });
  }
  function challengesView() {
    var p = active(), ts = clock(), idx = rankFor(p.xp).index;
    return D.CHALLENGES.map(function (def) {
      var e = p.challenges[def.id + '@' + chKey(def, ts)] || { p: 0, done: 0 };
      return { id: def.id, type: def.type, goal: def.goal, xp: def.xp, progress: Math.min(e.p, def.goal), done: !!e.done, locked: def.rank != null && idx < def.rank, rank: def.rank };
    });
  }
  function rewardsView() {
    var p = active(), idx = rankFor(p.xp).index, out = [];
    Object.keys(D.LOCKS).forEach(function (id) { out.push({ type: 'mission', id: id, rank: D.LOCKS[id].rank, unlocked: idx >= D.LOCKS[id].rank, at: p.unlocked['mission:' + id] || 0 }); });
    D.INSTITUTIONS.forEach(function (i) { out.push({ type: 'inst', id: i.id, icon: i.icon, rank: i.rank, unlocked: idx >= i.rank, at: p.unlocked['inst:' + i.id] || 0 }); });
    D.DECOS.forEach(function (d) { if (d.id !== 'none') out.push({ type: 'deco', id: d.id, rank: d.rank, unlocked: idx >= d.rank, at: p.unlocked['deco:' + d.id] || 0, c1: d.c1, c2: d.c2 }); });
    var v = derive(p);
    D.CERTS.forEach(function (c) { var pr = c.prog(v); out.push({ type: 'cert', id: c.id, unlocked: !!p.certs[c.id], at: p.certs[c.id] || 0, value: pr[0], goal: pr[1] }); });
    return out;
  }
  function statsView() {
    var p = active(), v = derive(p), s = streaks(p), done = H.missionsDone(p);
    var comps = D.COMP.map(function (c) { var x = v.comp[c.id]; return { id: c.id, w: c.w, avg: x.n ? Math.round(x.sum / x.n) : null, n: x.n }; });
    var evald = comps.filter(function (c) { return c.avg != null; });
    var wsum = evald.reduce(function (a, c) { return a + c.w; }, 0);
    var bestScore = 0, attempts = 0; Object.keys(p.missions).forEach(function (k) { attempts += p.missions[k].attempts; if (p.missions[k].best && p.missions[k].best.score > bestScore) bestScore = p.missions[k].best.score; });
    var kinds = { training: 0, career: 0, multiplayer: 0 }; Object.keys(p.missions).forEach(function (k) { if (p.missions[k].best) kinds[p.missions[k].kind]++; });
    return { xp: p.xp, level: levelFor(p.xp), rank: rankFor(p.xp), missions: done, attempts: attempts, avgScore: Math.round(H.avgScore(p)), bestScore: bestScore,
      competencies: comps, overall: wsum ? Math.round(evald.reduce(function (a, c) { return a + c.w * c.avg; }, 0) / wsum) : null,
      streak: s.current, bestStreak: s.best, kinds: kinds, challengesDone: Object.keys(p.challenges).filter(function (k) { return p.challenges[k].done; }).length,
      badges: Object.keys(p.badges).length, days: new Set(p.days).size, behavior: v.beh, events: p.events.slice(-12).reverse() };
  }

  /* ====================== classement local ====================== */
  function summaryOf(p, nowTs) {
    var v = derive(p), done = H.missionsDone(p), comps = D.COMP.map(function (c) { var x = v.comp[c.id]; return x.n ? x.sum / x.n : null; }).filter(function (x) { return x != null; });
    var wk = p.periods['w:' + weekKey(nowTs)] || { xp: 0, missions: 0, sum: 0, n: 0 }, mo = p.periods['m:' + monthKey(nowTs)] || { xp: 0, missions: 0, sum: 0, n: 0 };
    return { id: p.id, name: p.name, avatar: p.avatar, deco: p.deco, xp: p.xp, rankIndex: rankFor(p.xp).index,
      score: Math.round(H.avgScore(p)), missions: done, comps: comps.length ? Math.round(comps.reduce(function (a, b) { return a + b; }, 0) / comps.length) : 0,
      comp: v.comp, week: wk, month: mo, challenges: Object.keys(p.challenges).filter(function (k) { return p.challenges[k].done; }).length };
  }
  function leaderboard(o) {
    o = o || {}; var ts = clock(), scope = o.scope || 'global', metric = o.metric || 'xp';
    var rows = Object.keys(root.profiles).map(function (k) { return summaryOf(root.profiles[k], ts); }).map(function (s) {
      var val;
      if (scope === 'competency') { var c = s.comp[o.comp || 'ethique']; val = c && c.n ? Math.round(c.sum / c.n) : 0; }
      else if (scope === 'challenge') val = s.challenges;
      else {
        var src = scope === 'weekly' ? s.week : scope === 'monthly' ? s.month : null;
        if (metric === 'xp') val = src ? src.xp : s.xp;
        else if (metric === 'missions') val = src ? src.missions : s.missions;
        else if (metric === 'score') val = src ? (src.n ? Math.round(src.sum / src.n) : 0) : s.score;
        else val = s.comps;
      }
      return { id: s.id, name: s.name, avatar: s.avatar, deco: s.deco, rankIndex: s.rankIndex, value: val, xp: s.xp, you: s.id === root.active };
    });
    rows.sort(function (a, b) { return b.value - a.value || b.xp - a.xp; });
    rows.forEach(function (r, i) { r.pos = i + 1; });
    return rows;
  }

  /* ====================== profils ====================== */
  function profiles() { active(); return Object.keys(root.profiles).map(function (k) { var p = root.profiles[k]; return { id: p.id, name: p.name, avatar: p.avatar, xp: p.xp, active: p.id === root.active }; }); }
  function createProfile(name, avatar) {
    active(); if (Object.keys(root.profiles).length >= MAX_PROFILES) return null;
    var id = uid(), p = blank(id, str(name, 40).replace(/[<>]/g, '')); if (avatar) p.avatar = str(avatar, 40);
    root.profiles[id] = p; root.active = id; persist(); SWS.emit('profile', p); return p;
  }
  function switchProfile(id) { active(); if (!root.profiles[id]) return false; root.active = id; persist(); SWS.emit('profile', root.profiles[id]); return true; }
  function update(fields) {
    var p = active();
    if (fields.name != null) p.name = str(fields.name, 40).replace(/[<>]/g, '');
    if (fields.avatar != null) p.avatar = str(fields.avatar, 40) || p.avatar;
    if (fields.deco != null && D.DECOS.some(function (d) { return d.id === fields.deco; })) {
      var d = D.DECOS.filter(function (x) { return x.id === fields.deco; })[0];
      if (rankFor(p.xp).index >= d.rank) p.deco = d.id;
    }
    if (fields.share != null) p.settings.share = !!fields.share;
    touch(p); persist(); SWS.emit('profile', p); return p;
  }
  function deleteProfile(id) {
    active(); var ks = Object.keys(root.profiles); if (ks.length < 2 || !root.profiles[id]) return false;
    delete root.profiles[id]; if (root.active === id) root.active = Object.keys(root.profiles)[0]; persist(); SWS.emit('profile', active()); return true;
  }
  function resetProfile() { var p = active(), n = blank(p.id, p.name); n.avatar = p.avatar; root.profiles[p.id] = n; persist(); SWS.emit('profile', n); return n; }
  function exportJSON() { active(); return JSON.stringify({ app: 'social-worker-simulator', v: 1, profile: root.profiles[root.active] }); }
  function importJSON(text) {
    var o; try { o = JSON.parse(text); } catch (e) { return { ok: false, reason: 'json' }; }
    if (!isObj(o) || !isObj(o.profile)) return { ok: false, reason: 'format' };
    active(); var p = sanitizeProfile(o.profile); if (root.profiles[p.id]) p.id = uid();
    if (Object.keys(root.profiles).length >= MAX_PROFILES) return { ok: false, reason: 'full' };
    p.id = validId(p.id) ? p.id : uid(); root.profiles[p.id] = p; root.active = p.id; persist(); SWS.emit('profile', p); return { ok: true, profile: p };
  }

  addEventListener && addEventListener('storage', function (e) { if (e.key === KEY) { root = null; SWS.emit('profile', active()); } });

  SWS.engine = {
    MIN_OBS: MIN_OBS, MIN_SCORE_FOR_XP: MIN_SCORE_FOR_XP,
    parseTags: parseTags, evaluate: evaluate, completeMission: completeMission,
    rankFor: rankFor, levelFor: levelFor, isUnlocked: isUnlocked,
    profile: function () { return active(); }, profiles: profiles, createProfile: createProfile, switchProfile: switchProfile, update: update,
    deleteProfile: deleteProfile, resetProfile: resetProfile, exportJSON: exportJSON, importJSON: importJSON,
    badgesView: badgesView, achievementsView: achievementsView, challengesView: challengesView, rewardsView: rewardsView, statsView: statsView,
    leaderboard: leaderboard, summary: function () { return summaryOf(active(), clock()); },
    get recovered() { return recovered; },
    _setClock: function (fn) { clock = fn; }, _reload: function () { root = null; return active(); }, _keys: { dayKey: dayKey, weekKey: weekKey, monthKey: monthKey }, _sanitizeProfile: sanitizeProfile
  };
})();
