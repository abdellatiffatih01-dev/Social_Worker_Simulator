/* Tests unitaires du moteur de progression (Node, sans dépendance) */
const assert = require('assert');
const A = require('path').join(__dirname, '..', 'assets', 'js') + '/';
let store = {};
global.window = global;
global.document = { addEventListener(){}, readyState: 'complete', documentElement: { setAttribute(){}, classList:{toggle(){}}, style:{} }, querySelectorAll(){return []}, querySelector(){return null} };
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.addEventListener = () => {};
['sws-core.js', 'sws-data.js', 'sws-engine.js'].forEach(f => require(A + f));
const E = SWS.engine;
let T = Date.UTC(2026, 10, 6, 10, 0, 0); E._setClock(() => T);
let n = 0; const ok = (name, fn) => { try { fn(); n++; console.log('  ✓', name); } catch (e) { console.log('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const fresh = () => { store = {}; E._reload(); };

ok('parseTags : grammaire behavior+/-', () => {
  const o = E.parseTags('listening++ ethics- foo+ confidentiality--- bad');
  assert.deepStrictEqual(o, [{ b: 'listening', w: 2 }, { b: 'ethics', w: -1 }, { b: 'confidentiality', w: -3 }]);
});
ok('poids des compétences = 100 %', () => assert.strictEqual(SWS.data.COMP.reduce((a, c) => a + c.w, 0), 100));
ok('évaluation : bonnes décisions → score élevé', () => {
  const ev = E.evaluate(E.parseTags('listening++ communication+ confidentiality++ assessment++ planning++ coordination+ autonomy+'));
  assert(ev.valid); assert(ev.professional >= 85, 'score ' + ev.professional);
  assert(ev.perComp.ethique.score > 80);
  assert.strictEqual(ev.xp.explain.filter(r => r.kind === 'award').length, 7);
});
ok('évaluation : mauvaises décisions → score bas, XP bloqué', () => {
  const ev = E.evaluate(E.parseTags('listening-- ethics-- confidentiality- autonomy--'));
  assert(ev.professional < 40, 'score ' + ev.professional); assert(ev.blocked); assert.strictEqual(ev.xp.total, 0);
});
ok('moins de 3 observations → mission non valide, aucun XP', () => {
  const ev = E.evaluate(E.parseTags('listening++ planning+'));
  assert(!ev.valid); assert.strictEqual(ev.xp.total, 0);
});
ok('compétence sans observation = non évaluée (null) et exclue de la moyenne', () => {
  const ev = E.evaluate(E.parseTags('listening+ listening+ listening+'));
  assert.strictEqual(ev.perComp.reseau.score, null); assert.strictEqual(ev.professional, ev.perComp.ecoute.score);
});
ok('pénalités expliquées et retranchées', () => {
  const ev = E.evaluate(E.parseTags('listening+ listening+ confidentiality+ ethics-'));
  const pen = ev.xp.explain.find(r => r.kind === 'penalty'); assert(pen && pen.xp < 0);
  assert.strictEqual(ev.xp.total, Math.max(0, ev.xp.gross - ev.xp.penalty + ev.xp.outcomeBonus + ev.xp.qualityBonus));
});
ok('barème XP de référence (+20 écoute, +30 confidentialité, +25 évaluation, +40 planification, +20 coordination, +30 autonomie)', () => {
  const B = SWS.data.BEH;
  assert.deepStrictEqual([B.listening.xp, B.confidentiality.xp, B.assessment.xp, B.planning.xp, B.coordination.xp, B.autonomy.xp], [20, 30, 25, 40, 20, 30]);
});
ok('la vitesse / le nombre de clics ne changent rien', () => {
  const a = E.evaluate(E.parseTags('listening+ planning+ ethics+'), { seconds: 1, clicks: 99 });
  const b = E.evaluate(E.parseTags('listening+ planning+ ethics+'), { seconds: 999, clicks: 1 });
  assert.strictEqual(JSON.stringify(a.xp), JSON.stringify(b.xp));
});

const good = E.parseTags('listening++ communication+ confidentiality++ assessment++ planning++ coordination+ autonomy+');
ok('mission : XP crédité une fois, rejouer à l’identique = 0 XP (anti-doublon)', () => {
  fresh();
  const r1 = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'run1' });
  assert(r1.credited > 0); const xp1 = E.profile().xp; assert.strictEqual(xp1, r1.credited + r1.challenges.reduce((a, c) => a + c.xp, 0) + r1.achievements.reduce((a, c) => a + c.xp, 0));
  const dup = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'run1' });
  assert(dup.duplicate); assert.strictEqual(E.profile().xp, xp1, 'double clic = pas de XP');
  const r2 = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'run2' });
  assert.strictEqual(r2.credited, 0, 'même qualité = pas de nouveau XP');
  assert.strictEqual(E.profile().missions.tr_001.attempts, 2);
});
ok('mission : seul le PROGRÈS est crédité', () => {
  fresh();
  const mid = E.parseTags('listening+ planning+ ethics+ assessment-');
  const a = E.completeMission({ id: 'tr_002', kind: 'training', obs: mid, runId: 'a1' });
  const b = E.completeMission({ id: 'tr_002', kind: 'training', obs: good, runId: 'a2' });
  assert(b.credited > 0 && b.credited === b.evaluation.xp.total - a.evaluation.xp.total, `credit ${b.credited} vs ${b.evaluation.xp.total - a.evaluation.xp.total}`);
  const c = E.completeMission({ id: 'tr_002', kind: 'training', obs: mid, runId: 'a3' });
  assert.strictEqual(c.credited, 0);
  assert.strictEqual(E.profile().missions.tr_002.best.score, b.evaluation.professional, 'la meilleure tentative est conservée');
});
ok('rangs : 8 rangs, seuils croissants, passage de rang détecté avec déblocages', () => {
  fresh(); assert.strictEqual(SWS.data.RANKS.length, 8);
  assert.strictEqual(E.rankFor(0).index, 0); assert.strictEqual(E.rankFor(199).index, 0); assert.strictEqual(E.rankFor(200).index, 1); assert.strictEqual(E.rankFor(99999).index, 7);
  let up = null;
  for (let i = 0; i < 6; i++) { const r = E.completeMission({ id: 'edu_' + (i + 1), kind: 'career', obs: good, outcome: 100, runId: 'r' + i }); if (r.rankUp && !up) up = r; }
  assert(E.profile().xp >= 200); assert(up, 'rank up'); assert(up.unlocked.length > 0);
});
ok('contenu verrouillé tant que le rang n’est pas atteint', () => {
  fresh(); assert(E.isUnlocked('ma_1').unlocked); assert(!E.isUnlocked('ma_5').unlocked); assert(E.isUnlocked('edu_1').unlocked, 'les scénarios d’origine restent ouverts');
});
ok('défis quotidiens : une seule récompense par période', () => {
  fresh();
  const r1 = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'd1' });
  assert(r1.challenges.some(c => c.id === 'd_mission'));
  const r2 = E.completeMission({ id: 'tr_003', kind: 'training', obs: good, runId: 'd2' });
  assert(!r2.challenges.some(c => c.id === 'd_mission'), 'déjà réclamé aujourd’hui');
  T += 86400000; // lendemain
  const r3 = E.completeMission({ id: 'tr_004', kind: 'training', obs: good, runId: 'd3' });
  assert(r3.challenges.some(c => c.id === 'd_mission'), 'nouveau jour = nouveau défi'); T -= 86400000;
});
ok('badges : « premier dossier » attribué une seule fois', () => {
  fresh();
  const r1 = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'b1' }); assert(r1.badges.includes('first'));
  const r2 = E.completeMission({ id: 'tr_002', kind: 'training', obs: good, runId: 'b2' }); assert(!r2.badges.includes('first'));
});
ok('réalisations à paliers : XP unique par palier', () => {
  fresh();
  const r = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'c1' });
  const m = r.achievements.find(a => a.id === 'missions'); assert(m && m.tier === 1 && m.xp === SWS.data.ACH_XP_PER_TIER);
  const r2 = E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'c2' });
  assert(!r2.achievements.some(a => a.id === 'missions'));
});
ok('anti-farming : répéter une mission n’augmente pas les compteurs de comportements', () => {
  fresh();
  for (let i = 0; i < 8; i++) E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'f' + i });
  const st = E.statsView(); assert.strictEqual(st.behavior.listening.pos, 1); assert.strictEqual(st.missions, 1);
  assert(!E.badgesView().find(b => b.id === 'listener').earned);
});
ok('série de jours (streak)', () => {
  fresh(); const t0 = T;
  for (let d = 0; d < 3; d++) { T = t0 + d * 86400000; E.completeMission({ id: 'tr_00' + (d + 1), kind: 'training', obs: good, runId: 's' + d }); }
  assert.strictEqual(E.statsView().streak, 3); assert(E.badgesView().find(b => b.id === 'streak').earned); T = t0;
});
ok('carrière : résultat final pondéré 80 % compétences / 20 % issue', () => {
  const ev = E.evaluate(E.parseTags('listening++ ethics+ planning+'), { outcome: 0 });
  const ev2 = E.evaluate(E.parseTags('listening++ ethics+ planning+'), { outcome: 100 });
  assert(ev2.professional > ev.professional); assert(ev2.xp.outcomeBonus === 30 && ev.xp.outcomeBonus === 0);
});
ok('profils : création, bascule, classement local trié', () => {
  fresh(); E.update({ name: 'Amina' });
  E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'l1' });
  const p2 = E.createProfile('Youssef'); assert(p2 && E.profile().name === 'Youssef');
  E.completeMission({ id: 'tr_001', kind: 'training', obs: E.parseTags('listening+ planning+ ethics+'), runId: 'l2' });
  const lb = E.leaderboard({ scope: 'global', metric: 'xp' });
  assert.strictEqual(lb.length, 2); assert(lb[0].value >= lb[1].value); assert.strictEqual(lb[0].name, 'Amina'); assert(lb.some(r => r.you));
  assert(E.leaderboard({ scope: 'weekly', metric: 'score' }).length === 2);
  assert(E.leaderboard({ scope: 'competency', comp: 'ecoute' }).length === 2);
  assert(E.leaderboard({ scope: 'challenge' }).length === 2);
  assert(E.switchProfile(lb[0].id)); assert(E.deleteProfile(p2.id)); assert(!E.deleteProfile(E.profile().id), 'dernier profil protégé');
});
ok('données corrompues : sauvegarde + redémarrage propre, sans exception', () => {
  store = { 'sws.v1': '{this is not json' }; E._reload();
  assert(E.recovered); assert.strictEqual(E.profile().xp, 0); assert.strictEqual(store['sws.v1.corrupt'], '{this is not json');
  store = { 'sws.v1': JSON.stringify([1, 2, 3]) }; E._reload(); assert.strictEqual(E.profile().xp, 0);
  store = { 'sws.v1': 'null' }; E._reload(); assert.strictEqual(E.profile().xp, 0);
});
ok('données altérées : valeurs assainies (XP négatif, types faux, clés hostiles)', () => {
  store = { 'sws.v1': JSON.stringify({ v: 1, active: 'zz', profiles: { zz: { id: 'zz', name: '<img onerror=x>', xp: -50, avatar: 5, deco: 'ruby',
    missions: { 'a b': { attempts: 1 }, edu_1: { kind: 'hack', attempts: 'x', best: { score: 900, xp: 'NaN', comps: { ethique: 400 }, beh: { listening: { pos: -3, neg: 'q' } } } } },
    badges: { first: 'yes' }, challenges: { 'bad key': {} }, runs: [1, 'ok1'], events: 'nope' } } }) }; E._reload();
  const p = E.profile(); assert.strictEqual(p.xp, 0); assert(!/[<>]/.test(p.name)); assert.strictEqual(p.deco, 'ruby');
  assert(!('a b' in p.missions)); assert.strictEqual(p.missions.edu_1.best.score, 100); assert.strictEqual(p.missions.edu_1.best.comps.ethique, 100);
  assert.strictEqual(p.missions.edu_1.kind, 'training'); assert.deepStrictEqual(p.runs, ['ok1']); assert(Array.isArray(p.events));
  E.completeMission({ id: 'edu_2', kind: 'career', obs: good, runId: 'z1' });
});
ok('export / import de profil', () => {
  fresh(); E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'x1' }); const xp = E.profile().xp; const dump = E.exportJSON();
  assert(E.importJSON(dump).ok); assert.strictEqual(E.profile().xp, xp); assert(!E.importJSON('{oops').ok); assert(!E.importJSON('{"profile":5}').ok);
});
ok('id de mission invalide rejeté', () => { fresh(); assert.throws(() => E.completeMission({ id: '../x', obs: good })); });
ok('stockage indisponible : repli mémoire sans exception', () => {
  const real = global.localStorage; global.localStorage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  E._reload(); E.completeMission({ id: 'tr_001', kind: 'training', obs: good, runId: 'm1' }); assert(E.profile().xp > 0); global.localStorage = real;
});
console.log(`\n${n} tests passés`);
