/* Tests de la logique de l'Atelier d'outils (Node, sans dépendance) */
const assert = require('assert');
const T = require(require('path').join(__dirname, '..', 'assets', 'js', 'sws-tools.js'));
let n = 0; const ok = (name, fn) => { try { fn(); n++; console.log('  ✓', name); } catch (e) { console.log('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const P = (id, type, extra) => Object.assign({ id, x: 0, y: 0, type, label: id }, extra || {});
const fam = { nodes: [P('gp', 'm', { age: 68, dead: true }), P('gm', 'f', { age: 64 }), P('fa', 'm', { age: 41 }), P('mo', 'f', { age: 38 }), P('ch', 'f', { age: 15, index: true }), P('ch2', 'm', { age: 9 })],
  edges: [{ id: 'e1', a: 'gp', b: 'gm', type: 'marriage' }, { id: 'e2', a: 'gp', b: 'fa', type: 'child' }, { id: 'e3', a: 'fa', b: 'mo', type: 'divorce' }, { id: 'e4', a: 'mo', b: 'ch', type: 'child' }, { id: 'e5', a: 'mo', b: 'ch2', type: 'child' }, { id: 'e6', a: 'ch', b: 'fa', type: 'conflict' }] };

ok('générations : lignée de 3 niveaux, conjoints alignés', () => { const g = T.generations(fam); assert.strictEqual(g.gp, 0); assert.strictEqual(g.fa, 1); assert.strictEqual(g.mo, 1); assert.strictEqual(g.ch, 2); assert.strictEqual(g.gm, 0); });
ok('génogramme complet : 6/6 critères', () => { const c = T.genogramCheck(fam); assert.strictEqual(c.ok, 6, JSON.stringify(c.items.filter(i => !i.ok))); assert.strictEqual(c.score, 100); });
ok('génogramme vide : 0 critère, pas d’exception', () => { assert.strictEqual(T.genogramCheck({ nodes: [], edges: [] }).ok, 0); assert.strictEqual(T.genogramCheck(null).ok, 0); });
ok('cycle parent↔enfant ne boucle pas', () => { const g = { nodes: [P('a', 'm'), P('b', 'f')], edges: [{ id: 'x', a: 'a', b: 'b', type: 'child' }, { id: 'y', a: 'b', b: 'a', type: 'child' }] }; assert(Object.keys(T.generations(g)).length === 2); });
const eco = { nodes: [P('f', 'fam'), P('s1', 'sys', { cat: 'edu' }), P('s2', 'sys', { cat: 'health' }), P('s3', 'sys', { cat: 'work' }), P('s4', 'sys', { cat: 'family' }), P('s5', 'sys', { cat: 'community' })],
  edges: ['s1', 's2', 's3', 's4', 's5'].map((s, i) => ({ id: 'q' + i, a: 'f', b: s, type: i === 3 ? 'stress' : 'strong' })) };
ok('écocarte complète : 6/6', () => { const c = T.ecomapCheck(eco); assert.strictEqual(c.ok, 6, JSON.stringify(c.items.filter(i => !i.ok))); });
ok('écocarte : un système non relié à la famille est signalé', () => { const g = JSON.parse(JSON.stringify(eco)); g.edges.pop(); const c = T.ecomapCheck(g); assert(!c.items.find(i => i.k === 'linked').ok); });
ok('arbre à problèmes : critères', () => {
  const tr = { problem: 'Un enfant de 9 ans quitte l’école', goal: 'L’enfant est scolarisé de façon régulière', causes: [{ t: 'a', o: 'x' }, { t: 'b', o: 'y' }, { t: 'c', o: 'z' }], effects: [{ t: 'd', o: 'w' }, { t: 'e', o: 'v' }] };
  assert.strictEqual(T.treeCheck(tr).ok, 5); tr.causes[0].o = ''; assert(!T.treeCheck(tr).items.find(i => i.k === 'objectives').ok);
});
ok('lint : téléphone marocain, email, CIN, lien', () => {
  const k = t => T.lint(t).map(x => x.k);
  assert(k('Appeler le 06 61 23 45 67').includes('phone')); assert(k('الهاتف +212 661234567').includes('phone'));
  assert(k('mail: a.b@mail.com').includes('email')); assert(k('CIN BK123456').includes('cin')); assert(k('voir https://x.org/a').includes('url'));
  assert.deepStrictEqual(T.lint('La famille compte 4 membres et 2 enfants de 9 et 14 ans.'), []);
});
ok('lint : termes de jugement (AR/FR/EN), sans faux positif sur un mot voisin', () => {
  assert(T.lint('الأب مهمل لأبنائه').some(x => x.k === 'judge')); assert(T.lint('La mère est paresseuse.').some(x => x.k === 'judge'));
  assert(T.lint('He is lazy').some(x => x.k === 'judge')); assert.deepStrictEqual(T.lint('The plaza lazyboy'), []);
});
ok('rapport : contrôle de complétude et de confidentialité', () => {
  const long = 'x'.repeat(50), r = { code: 'F-07', reason: long, family: long, housing: long, health: long, strengths: long, needs: long, analysis: long, reco: long, plan: [{ o: 'Scolariser', a: 'Inscription', w: 'AS', d: '30 j' }, { o: 'Soutien', a: 'Aide', w: 'ONG', d: '60 j' }] };
  assert.strictEqual(T.reportCheck(r).ok, 5); r.family += ' appelez 0661234567'; const c = T.reportCheck(r); assert(!c.items.find(i => i.k === 'lint').ok); assert.strictEqual(c.warns[0].k, 'phone');
});
ok('texte du génogramme dans les 3 langues', () => { ['ar', 'fr', 'en'].forEach(l => { const s = T.diagramText(fam, l); assert(s.includes('gp') && s.includes('↔')); }); assert(T.diagramText(fam, 'fr').includes('décédé')); });
ok('wrap : coupe aux mots et tronque', () => { assert.deepStrictEqual(T.wrap('un deux trois quatre', 9), ['un deux', 'trois', 'quatre']); const w = T.wrap('a b c d e f g h i j k l', 5, 2); assert.strictEqual(w.length, 2); assert(w[1].endsWith('…')); });
console.log(`\n${n} tests passés`);
