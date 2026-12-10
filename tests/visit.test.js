/* Tests de la logique du scénario « Visite à domicile » (Node, sans dépendance) */
const assert = require('assert');
const V = require(require('path').join(__dirname, '..', 'assets', 'js', 'sws-visit.js'));
let n = 0; const ok = (name, fn) => { try { fn(); n++; console.log('  ✓', name); } catch (e) { console.log('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const allObj = { o1: 'obj', o2: 'obj', o3: 'obj', o4: 'obj', o5: 'obj', o6: 'obj' }, allSub = { o1: 'sub', o2: 'sub', o3: 'sub', o4: 'sub', o5: 'sub', o6: 'sub' };
function best() { const r = V.newRun(); V.setPrep(r, ['p1', 'p2', 'p3', 'p4', 'p5']); ['a', 'a', 'a'].forEach((c, i) => V.decide(r, 'd' + (i + 1), c)); V.setObs(r, allObj); V.decide(r, 'q1', 'a'); V.decide(r, 'q2', 'd'); V.decide(r, 'q3', 'a'); V.setClose(r, ['c1', 'c2', 'c3']); return r; }
function worst() { const r = V.newRun(); V.setPrep(r, ['p6', 'p7', 'p8']); ['c', 'b', 'b'].forEach((c, i) => V.decide(r, 'd' + (i + 1), c)); V.setObs(r, allSub); V.decide(r, 'q1', 'b'); V.decide(r, 'q2', 'b'); V.decide(r, 'q3', 'c'); V.setClose(r, ['c5', 'c6', 'c7']); return r; }

ok('tous les textes ont 3 langues non vides', () => {
  const chk = (a, w) => { assert(Array.isArray(a) && a.length === 3 && a.every(s => typeof s === 'string' && s.length > 1), 'texte incomplet : ' + w); };
  V.PREP.forEach(p => { chk(p.t, p.id); if (p.why) chk(p.why, p.id + '.why'); });
  V.DOOR.concat(V.TALK).forEach(s => { chk(s.q, s.id); s.ch.forEach(c => { chk(c.t, s.id + c.id); if (c.r) (Array.isArray(c.r[0]) ? c.r : [c.r]).forEach(r => chk(r, s.id + c.id + '.r')); }); });
  V.OBS.forEach(o => { chk(o.t, o.id); chk(o.obj, o.id + '.obj'); chk(o.sub, o.id + '.sub'); });
  V.CLOSE.forEach(c => { chk(c.t, c.id); if (c.why) chk(c.why, c.id + '.why'); if (c.plan) Object.values(c.plan).forEach(x => chk(x, c.id + '.plan')); });
  Object.values(V.ENDING).forEach(e => e.forEach(x => chk(x, 'ending')));
});
ok('préparation : bons choix = 100, choix risqués pénalisés', () => {
  assert.strictEqual(V.prepScore(['p1', 'p2', 'p3', 'p4', 'p5']).score, 100);
  assert.strictEqual(V.prepScore(['p1', 'p6']).risky.length, 1);
  assert.strictEqual(V.prepScore(['p6', 'p7', 'p8']).score, 0);
  assert.deepStrictEqual(V.prepScore([]).missed.length, 5);
});
ok('observation : factuel > saut > jugement ; forces non notées signalées', () => {
  assert.strictEqual(V.obsScore(allObj).score, 100); assert.strictEqual(V.obsScore(allSub).score, 0); assert.strictEqual(V.obsScore({}).score, 0);
  assert.deepStrictEqual(V.obsScore({ o1: 'obj' }).missedResources.sort(), ['o4', 'o5']);
});
ok('la confiance reste dans [0,100] et chaque décision ne se joue qu’une fois', () => {
  const r = V.newRun(); const a = V.decide(r, 'd1', 'c'); assert.strictEqual(r.trust, 12); assert.strictEqual(V.decide(r, 'd1', 'a'), null);
  r.trust = 98; V.decide(r, 'd2', 'a'); assert.strictEqual(r.trust, 100); r.trust = 3; V.decide(r, 'd3', 'b'); assert.strictEqual(r.trust, 0);
  assert.strictEqual(V.decide(r, 'zz', 'a'), null); assert.strictEqual(V.decide(r, 'd1', 'zz'), null);
});
ok('ramification : ce qu’il révèle dépend de la confiance', () => {
  const lo = V.newRun(); lo.trust = 10; assert.deepStrictEqual(V.decide(lo, 'q1', 'a').revealed, []);
  const mid = V.newRun(); mid.trust = 40; assert.deepStrictEqual(V.decide(mid, 'q1', 'a').revealed, ['pharmacy']);
  const hi = V.newRun(); hi.trust = 60; const r = V.decide(hi, 'q1', 'a'); assert.deepStrictEqual(r.revealed, ['pharmacy', 'meds', 'lonely']); assert.strictEqual(r.tier, 2);
});
ok('la réponse de Si Ahmed est toujours un triplet de langues (porte comme entretien)', () => {
  V.DOOR.concat(V.TALK).forEach(st => st.ch.forEach(c => { const r = V.decide(V.newRun(), st.id, c.id); assert(Array.isArray(r.reply) && r.reply.length === 3 && typeof r.reply[0] === 'string', st.id + c.id); }));
});
ok('une question fermée ou un jugement ne révèle rien', () => { const r = V.newRun(); r.trust = 80; assert.deepStrictEqual(V.decide(r, 'q1', 'b').revealed, []); });
ok('options proposées : n’aboutissent que si la confiance est suffisante', () => {
  const lo = V.newRun(); lo.trust = 10; V.decide(lo, 'q2', 'd'); assert(!lo.flags.options);
  const hi = V.newRun(); hi.trust = 50; V.decide(hi, 'q2', 'd'); assert(hi.flags.options);
});
ok('q3 « je préviens vos fils » met fin à la visite', () => { const r = V.newRun(); assert.strictEqual(V.decide(r, 'q3', 'c').ended, true); assert.strictEqual(V.outcome(r), 'closed'); });
ok('meilleur parcours : ≥ 90 et accord', () => { const r = best(), f = V.finish(r); assert(f.total >= 90, 'total ' + f.total); assert.strictEqual(f.outcome, 'agreement'); assert(f.obs.every(o => o.w >= -3 && o.w <= 3)); assert(f.obs.some(o => o.b === 'confidentiality' && o.w > 0)); });
ok('pire parcours : 0–15 et visite fermée, comportements négatifs', () => { const r = worst(), f = V.finish(r); assert(f.total <= 15, 'total ' + f.total); assert.strictEqual(f.outcome, 'closed'); assert(f.obs.some(o => o.w < 0)); });
ok('parcours moyen : porte entrouverte', () => {
  const r = V.newRun(); V.setPrep(r, ['p1', 'p3']); ['a', 'c', 'c'].forEach((c, i) => V.decide(r, 'd' + (i + 1), c)); V.setObs(r, { o1: 'obj', o3: 'obj' }); V.decide(r, 'q1', 'd'); V.decide(r, 'q2', 'a'); V.decide(r, 'q3', 'a'); V.setClose(r, ['c4']);
  assert.strictEqual(V.finish(r).outcome, 'partial');
});
ok('brouillon de rapport : initiale seulement, aucune interprétation, 3 langues', () => {
  ['ar', 'fr', 'en'].forEach(lang => {
    const d = V.reportDraft(best(), lang), all = [d.reason, d.housing, d.health, d.family, d.strengths, d.reco].join(' ');
    assert(!/Ahmed|أحمد/.test(all), 'nom complet dans le brouillon ' + lang);
    assert(d.housing.length > 50 && d.health.length > 20 && d.reco.length > 20); assert.strictEqual(d.plan.length, 3);
  });
  const w = V.reportDraft(worst(), 'en'); assert.strictEqual(w.plan.length, 0); assert(!/careless|miserly|stubborn|lazy|laziness/i.test([w.housing, w.health, w.strengths].join(' ')), 'jugement repris dans le rapport');
  const sub = V.newRun(); V.setObs(sub, allSub); assert(!/negligent|careless|miserly|stubborn/i.test(V.reportDraft(sub, 'en').housing));
});
ok('santé : la mention « traitement interrompu » n’apparaît que s’il l’a dit', () => {
  const a = V.newRun(); assert(/not yet been explored/.test(V.reportDraft(a, 'en').health));
  const b = V.newRun(); b.trust = 80; V.decide(b, 'q1', 'a'); assert(/not taken his diabetes medication/.test(V.reportDraft(b, 'en').health));
});
console.log(n + ' tests réussis');
