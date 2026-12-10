/* Tests unitaires du Labo de compétences : moteur d'entretien (règles) et mathématiques du viewer VR (Node, sans dépendance) */
const assert = require('assert');
const J = require('path').join(__dirname, '..', 'assets', 'js') + '/';
global.window = global;
const IV = require(J + 'sws-interview.js');
const M = require(J + 'sws-vr.js')._math;
let n = 0; const ok = (name, fn) => { try { fn(); n++; console.log('  ✓', name); } catch (e) { console.log('  ✗', name, '\n   ', e.message); process.exitCode = 1; } };
const D = Math.PI / 180, near = (a, b, e) => Math.abs(a - b) < (e || 1e-6);
const apply = (m, v) => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2], m[1] * v[0] + m[5] * v[1] + m[9] * v[2], m[2] * v[0] + m[6] * v[1] + m[10] * v[2]];

/* ---------- entretien ---------- */
ok('personas : 4 personnes, dont khadija et youssef (VR)', () => {
  ['sara', 'ahmed', 'khadija', 'youssef'].forEach(id => assert(IV.personas[id], id));
  assert(IV.personas.khadija.vr && IV.personas.youssef.vr); assert(!IV.personas.sara.vr);
});
ok('analyse : reconnaît consentement / question ouverte en AR, FR, EN', () => {
  assert(IV.analyze('ما تقوله هنا سري ولن يخرج من هذه الغرفة').intents.conf);
  assert(IV.analyze('Ce que vous dites reste confidentiel').intents.conf);
  assert(IV.analyze('What you say here stays confidential').intents.conf); assert(!IV.analyze('What you say here stays confidential').open, 'une phrase affirmative n’est pas une question ouverte');
  assert(IV.analyze('كيف تشعرين الآن؟').open); assert(IV.analyze('Does he hit you?').closed);
});
const good = ['Bonjour, je suis assistante sociale. Tout ce que vous dites reste confidentiel.', 'Comment vous sentez-vous aujourd’hui ? Dites-moi ce que vous voulez.', 'Je comprends que ce soit difficile.', 'Si je comprends bien, vous avez peur pour vos enfants ?', 'Parlez-moi de ce qui s’est passé, à votre rythme.', 'Si vous le souhaitez, je peux vous orienter vers un hébergement.'];
ok('bonne séance : la confiance monte, des confidences se débloquent, évaluation valide', () => {
  const s = IV.start('sara'); let last; good.forEach(m => { last = IV.say(s, m); });
  assert(last.trust >= 55, 'confiance ' + last.trust); assert(IV.level(last.trust) >= 1);
  const f = IV.finish(s); assert(f.outcome >= 60, 'issue ' + f.outcome); assert(Array.isArray(f.obs) && f.obs.length >= 3);
});
ok('mauvaise séance : jugement + fausse promesse font chuter la confiance', () => {
  const s = IV.start('sara'); IV.say(s, 'Bonjour'); const a = s.trust;
  IV.say(s, 'Vous auriez dû le quitter depuis longtemps'); IV.say(s, 'Je vous promets que tout ira bien');
  assert(s.trust < a, a + ' → ' + s.trust);
});
ok('bourrage de mots-clés plafonné (+14 par tour)', () => {
  const s = IV.start('sara'); const t0 = s.trust;
  IV.say(s, 'je comprends confidentiel à votre rythme comment vous sentez-vous si je comprends bien je peux vous orienter ressources'); assert(s.trust - t0 <= 14, 'delta ' + (s.trust - t0));
});
ok('moins de 4 tours : séance non concluante (MIN_TURNS)', () => { const s = IV.start('sara'); IV.say(s, 'Bonjour'); const f = IV.finish(s); assert(f.turns < IV.MIN_TURNS); });
ok('rien ne dépasse 0–100 ; seuils croissants', () => {
  const s = IV.start('ahmed'); for (let i = 0; i < 12; i++) IV.say(s, 'tais-toi, tu mens'); assert(s.trust >= 0 && s.trust <= 100);
  assert.deepStrictEqual(IV.thresholds.slice().sort((a, b) => a - b), IV.thresholds);
});

/* ---------- maths VR ---------- */
ok('téléphone debout, cap nord → regarde vers −Z', () => { const v = apply(M.deviceMatrix(0, 90, 0, 0), [0, 0, -1]); assert(near(v[0], 0, 1e-3) && near(v[1], 0, 1e-3) && near(v[2], -1, 1e-3)); });
ok('rotation α=90° → cap −X (ouest)', () => { const v = apply(M.deviceMatrix(90, 90, 0, 0), [0, 0, -1]); assert(near(v[0], -1, 1e-3) && near(v[2], 0, 1e-3)); });
ok('inverse de la matrice vue-projection', () => {
  const VP = M.mul(M.perspective(1.2, 1.5, .05, 20), M.mul(M.rotY(-0.7), M.rotX(0.2))), I = M.invert(VP), id = M.mul(VP, I);
  for (let i = 0; i < 16; i++) assert(near(id[i], i % 5 === 0 ? 1 : 0, 1e-4), 'case ' + i);
});
ok('direction : lon 0/lat 0 → −Z, lon 90° → +X, lat 90° → +Y', () => {
  const a = M.dirOf(0, 0), b = M.dirOf(Math.PI / 2, 0), c = M.dirOf(0, Math.PI / 2);
  assert(near(a[2], -1, 1e-6)); assert(near(b[0], 1, 1e-6)); assert(near(c[1], 1, 1e-6));
});
console.log(`\n${n} tests passés`);
