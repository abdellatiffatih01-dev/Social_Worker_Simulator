/* sws-visit-ui.js — interface du scénario « Visite à domicile » (onglet du Skills Lab, conteneur #vsRoot).
   La logique et les textes du scénario sont dans sws-visit.js. Scénario écrit à la main (arbre de décision) : aucun modèle génératif.
   La scène est un dessin vectoriel 2D (pas encore de photo 360° d'un logement). */
(function () {
  'use strict';
  var V = SWS.visit, $ = SWS.$, $$ = SWS.$$, t = SWS.t, esc = SWS.esc, root = document.getElementById('vsRoot');
  if (!V || !root) return;

  SWS.i18n.add([
    ['lab.tab.visit', 'الزيارة المنزلية', 'Visite à domicile', 'Home visit'],
    ['vs.title', 'زيارة منزلية: العم أحمد', 'Visite à domicile : Si Ahmed', 'Home visit: Si Ahmed'],
    ['vs.note', 'سيناريو متفرّع مكتوب يدوياً (وليس نموذج ذكاء اصطناعي): قراراتك تغيّر ثقة العم أحمد وما يقوله. المشهد رسم ثنائي الأبعاد، ولا توجد بعدُ صورة 360° لمسكن؛ أرسل صور بيت لأضيفها.', 'Scénario à embranchements écrit à la main (pas un modèle d’IA) : vos décisions changent la confiance de Si Ahmed et ce qu’il dit. La scène est un dessin 2D ; il n’y a pas encore de photo 360° d’un logement : envoyez-en pour l’ajouter.', 'A hand-written branching scenario (not an AI model): your decisions change Si Ahmed’s trust and what he says. The scene is a 2D drawing; there is no 360° photo of a home yet: send some and I will add it.'],
    ['vs.case.h', 'ملف الزيارة', 'Dossier de la visite', 'Visit briefing'],
    ['vs.case.b', 'العم أحمد، 74 سنة، أرمل متقاعد يعيش وحده في الطابق الثالث. في المركز قال إنه «بخير» لكنه قبل زيارة منزلية. جاره قلق لأنه لم يعد يخرج. لا تعرف بعدُ شيئاً عن صحته. هدفك: كسب ثقته، وملاحظة ما ترى بعبارات وصفية، واحترام قراره وسرّيته، وبلا وعود لا تضمنها.', 'Si Ahmed, 74 ans, veuf retraité, vit seul au 3e étage. Au centre il a dit aller « bien » mais il a accepté une visite. Son voisin s’inquiète car il ne sort plus. Vous ne savez rien de sa santé. Votre but : gagner sa confiance, observer en termes factuels, respecter sa décision et sa confidentialité, sans promesse impossible.', 'Si Ahmed, 74, a retired widower living alone on the 3rd floor. At the centre he said he was “fine” but accepted a visit. His neighbour is worried because he no longer goes out. You know nothing yet about his health. Your aim: earn his trust, observe in factual terms, respect his decision and confidentiality, make no promise you cannot keep.'],
    ['vs.start', 'ابدأ التحضير', 'Commencer la préparation', 'Start preparing'],
    ['vs.s.prep', 'التحضير', 'Préparation', 'Preparation'], ['vs.s.door', 'الوصول', 'Arrivée', 'Arrival'], ['vs.s.obs', 'الملاحظة', 'Observation', 'Observation'], ['vs.s.talk', 'الحوار', 'Entretien', 'Conversation'], ['vs.s.plan', 'الخطة', 'Plan', 'Plan'],
    ['vs.narr', 'السرد', 'Narration', 'Narration'],
    ['vs.prep.q', 'غداً العاشرة صباحاً: زيارة منزلية للعم أحمد. ماذا تُحضّر قبل الخروج؟ (اختر ما تراه مناسباً)', 'Demain 10 h : visite à domicile chez Si Ahmed. Que préparez-vous avant de partir ? (cochez ce qui vous semble pertinent)', 'Tomorrow at 10:00: home visit to Si Ahmed. What do you prepare before leaving? (tick what seems right)'],
    ['vs.prep.min', 'اختر خياراً واحداً على الأقل.', 'Cochez au moins une option.', 'Tick at least one option.'],
    ['vs.go', 'انطلق إلى الزيارة', 'Partir en visite', 'Set off'], ['vs.next', 'تابع', 'Continuer', 'Continue'],
    ['vs.prep.res', 'حصيلة التحضير', 'Bilan de la préparation', 'Preparation review'], ['vs.prep.ok', 'تحضير سليم', 'Bonne préparation', 'Sound preparation'], ['vs.prep.risk', 'خيار فيه مخاطرة مهنية', 'Choix professionnellement risqué', 'Professionally risky choice'], ['vs.prep.miss', 'نسيتَ:', 'Vous avez oublié :', 'You left out:'],
    ['vs.dec', 'القرار {a}/{b}', 'Décision {a}/{b}', 'Decision {a}/{b}'],
    ['vs.trust', 'ثقة العم أحمد بك', 'Confiance de Si Ahmed', 'Si Ahmed’s trust in you'],
    ['vs.tag.good', 'مناسب مهنياً', 'Adapté', 'Professionally sound'], ['vs.tag.bad', 'يُضعف العلاقة', 'Fragilise la relation', 'Weakens the relationship'], ['vs.tag.neutral', 'مقبول بتحفّظ', 'Acceptable, avec réserve', 'Acceptable with reservations'],
    ['vs.rev', 'ما كشفه:', 'Ce qu’il a confié :', 'What he shared:'],
    ['vs.rev.pharmacy', 'بُعد الصيدلية', 'Pharmacie éloignée', 'Pharmacy too far'], ['vs.rev.meds', 'انقطاع الدواء', 'Traitement interrompu', 'Treatment interrupted'], ['vs.rev.lonely', 'الوحدة', 'Solitude', 'Loneliness'], ['vs.rev.family', 'أسرته', 'Sa famille', 'His family'],
    ['vs.obs.q', 'تأمّل البيت. لكل عنصر اختر الصياغة التي ستدوّنها في دفترك المهني. (اضغط على الأرقام في الصورة للانتقال إلى العنصر)', 'Regardez le logement. Pour chaque élément, choisissez la formulation que vous noteriez dans votre carnet professionnel. (cliquez sur les numéros de l’image)', 'Look around the home. For each item choose the wording you would write in your professional notebook. (click the numbers in the picture)'],
    ['vs.obs.skip', 'لا أدوّنه', 'Je ne le note pas', 'I do not note it'], ['vs.obs.done', 'أنهيتُ الملاحظة', 'J’ai fini d’observer', 'Done observing'],
    ['vs.obs.res', 'حصيلة الملاحظة', 'Bilan de l’observation', 'Observation review'],
    ['vs.obs.obj', 'وصف واقعي', 'Description factuelle', 'Factual description'], ['vs.obs.sub', 'تفسير أو حكم', 'Interprétation ou jugement', 'Interpretation or judgement'], ['vs.obs.skipd', 'لم يُدوَّن', 'Non noté', 'Not noted'],
    ['vs.obs.lost', 'نقطة قوة لم تدوّنها', 'Une force non notée', 'A strength you did not note'],
    ['vs.obs.hint', 'القاعدة: دوّن ما رأيتَه (الوقائع والأرقام) لا ما تظنّه عن الشخص. التفسيرات والأحكام لا تدخل التقرير.', 'Règle : notez ce que vous avez vu (faits, chiffres), pas ce que vous pensez de la personne. Interprétations et jugements n’entrent pas dans le rapport.', 'Rule: write what you saw (facts, figures), not what you think of the person. Interpretations and judgements do not belong in the report.'],
    ['vs.talk.go', 'اجلس معه للحديث', 'Vous vous asseyez pour discuter', 'You sit down to talk'],
    ['vs.plan.q', 'قبل أن تغادر: ما الاتفاقات التي تنهي بها الزيارة؟ (اختر من 1 إلى 3)', 'Avant de partir : quels accords concluez-vous ? (choisissez de 1 à 3)', 'Before you leave: which agreements do you close the visit with? (choose 1 to 3)'],
    ['vs.plan.end', 'أنهِ الزيارة', 'Terminer la visite', 'End the visit'], ['vs.plan.max', 'يمكنك اختيار 3 كحد أقصى.', '3 choix maximum.', 'Maximum 3 choices.'],
    ['vs.end.h', 'خلاصة الزيارة', 'Bilan de la visite', 'Visit debrief'],
    ['vs.out.agreement', 'اتفاق قائم على الثقة', 'Un accord fondé sur la confiance', 'An agreement built on trust'], ['vs.out.partial', 'باب مفتوح بتحفّظ', 'Une porte entrouverte', 'A door left ajar'], ['vs.out.closed', 'زيارة انتهت ببرود', 'Une visite qui se referme', 'A visit that closes'],
    ['vs.total', 'الدرجة', 'Score', 'Score'],
    ['vs.part.prep', 'التحضير', 'Préparation', 'Preparation'], ['vs.part.obs', 'الملاحظة الواقعية', 'Observation factuelle', 'Factual observation'], ['vs.part.trust', 'الثقة في النهاية', 'Confiance finale', 'Final trust'], ['vs.part.close', 'اتفاقات الختام', 'Accords conclus', 'Closing agreements'],
    ['vs.rv.h', 'ما يجب مراجعته', 'À revoir', 'To review'], ['vs.rv.none', 'لا شيء يستدعي المراجعة. عمل مهني متّسق.', 'Rien à revoir : un travail professionnel cohérent.', 'Nothing to review: consistent professional work.'],
    ['vs.rv.bad', 'قرار أضعف الثقة أو خالف مبدأً مهنياً: يمكنك إعادة الزيارة واختيار غيره.', 'Décision qui a affaibli la confiance ou enfreint un principe : refaites la visite pour essayer autrement.', 'A decision that weakened trust or broke a principle: replay the visit to try differently.'],
    ['vs.rv.sub', 'دوّنتَ {n} تفسيراً/حكماً بدل وصف الوقائع.', 'Vous avez noté {n} interprétation(s) ou jugement(s) au lieu de faits.', 'You wrote {n} interpretation(s) or judgement(s) instead of facts.'],
    ['vs.dr.h', 'مسودة التقرير (وقائع فقط)', 'Brouillon du rapport (faits seulement)', 'Report draft (facts only)'],
    ['vs.dr.note', 'تُكتب بالحرف الأول من الاسم فقط، وبلا أي تفسير أو حكم. ثم تُرسل إلى ورشة الأدوات حيث تُراجع وتُستكمل.', 'Rédigé avec la seule initiale du nom, sans interprétation ni jugement. Envoyez-le à l’Atelier d’outils pour le relire et le compléter.', 'Written with the initial only, without interpretation or judgement. Send it to the Tools Studio to review and complete it.'],
    ['vs.dr.send', 'أرسل المسودة إلى التقرير الاجتماعي', 'Envoyer le brouillon au rapport social', 'Send the draft to the social report'],
    ['vs.dr.none', '(لا شيء)', '(rien)', '(nothing)'],
    ['vs.again', 'أعد الزيارة', 'Refaire la visite', 'Replay the visit'],
    ['vs.mc.title', 'زيارة منزلية: العم أحمد', 'Visite à domicile : Si Ahmed', 'Home visit: Si Ahmed'], ['vs.mc.sub', 'الدرجة {a}/100 · الثقة {b}/100', 'Score {a}/100 · confiance {b}/100', 'Score {a}/100 · trust {b}/100'], ['vs.mc.ok', 'عرض الخلاصة', 'Voir le bilan', 'See the debrief'],
    ['vs.sec.reason', 'سبب الزيارة', 'Motif', 'Reason'], ['vs.sec.housing', 'السكن والملاحظات', 'Logement et observations', 'Housing and observations'], ['vs.sec.health', 'الصحة', 'Santé', 'Health'], ['vs.sec.family', 'الأسرة', 'Famille', 'Family'], ['vs.sec.strengths', 'نقاط القوة', 'Forces', 'Strengths'], ['vs.sec.reco', 'الاتفاقات والتوصيات', 'Accords et recommandations', 'Agreements and recommendations']
  ]);

  var ROOM = '<svg viewBox="0 0 800 500" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="vsW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4d3e36"/><stop offset="1" stop-color="#2f2521"/></linearGradient></defs>' +
    '<rect width="800" height="500" fill="url(#vsW)"/><rect y="388" width="800" height="112" fill="#241b17"/><rect y="384" width="800" height="5" fill="#15100e"/>' +
    '<ellipse cx="420" cy="448" rx="260" ry="30" fill="#5b2e2a" opacity=".55"/>' +
    '<rect x="30" y="110" width="104" height="282" rx="3" fill="#6b4a33"/><rect x="44" y="128" width="76" height="110" fill="#5a3d2a"/><rect x="44" y="252" width="76" height="120" fill="#5a3d2a"/><circle cx="118" cy="262" r="5" fill="#c9a24b"/>' +
    '<path d="M148 392 L154 316 q0-14 14-14 q12 0 12 12" fill="none" stroke="#c7a46a" stroke-width="6" stroke-linecap="round"/>' +
    '<rect x="170" y="120" width="98" height="270" fill="#1c1512"/><rect x="184" y="150" width="64" height="240" rx="4" fill="#d9d3c8"/><rect x="184" y="150" width="64" height="86" rx="4" fill="#cdc6b9"/><rect x="238" y="170" width="4" height="32" rx="2" fill="#8d8579"/><rect x="238" y="256" width="4" height="42" rx="2" fill="#8d8579"/>' +
    '<rect x="300" y="96" width="176" height="170" fill="#1d2630"/><rect x="306" y="102" width="164" height="158" fill="#41607f"/><path d="M388 102v158M306 181h164" stroke="#2b2118" stroke-width="5"/><path d="M296 92q22 92 6 186h22q-12-94 4-186z" fill="#7b4c3a" opacity=".85"/>' +
    '<rect x="516" y="112" width="52" height="66" fill="#8a6a3a"/><rect x="522" y="118" width="40" height="54" fill="#bdb09a"/><rect x="580" y="120" width="44" height="56" fill="#8a6a3a"/><rect x="586" y="126" width="32" height="44" fill="#a99a86"/><rect x="636" y="116" width="40" height="52" fill="#8a6a3a"/><rect x="642" y="122" width="28" height="40" fill="#b5a68f"/><circle cx="596" cy="190" r="4" fill="#d44a6a"/><path d="M596 194v10" stroke="#3f7a47" stroke-width="2"/>' +
    '<rect x="668" y="238" width="118" height="7" fill="#6b4a33"/><rect x="680" y="206" width="46" height="32" rx="5" fill="#2c2c2c"/><circle cx="696" cy="222" r="8" fill="#6d6d6d"/><rect x="734" y="226" width="40" height="12" fill="#d8d0bf"/>' +
    '<rect x="300" y="340" width="172" height="12" fill="#7a5636"/><rect x="310" y="352" width="10" height="38" fill="#5e4129"/><rect x="452" y="352" width="10" height="38" fill="#5e4129"/><rect x="330" y="320" width="36" height="20" fill="#e9e3d6"/><rect x="372" y="324" width="30" height="16" fill="#ddd5c4"/><rect x="410" y="330" width="28" height="10" rx="3" fill="#2b2b2b"/>' +
    '<rect x="522" y="292" width="140" height="50" rx="14" fill="#5b2e2a"/><rect x="516" y="326" width="152" height="66" rx="10" fill="#6a3732"/><path d="M526 336 q60 -22 132 4 l-8 44 h-112z" fill="#c9b57d" opacity=".9"/></svg>';
  var MK = { o1: [366, 312], o2: [216, 262], o3: [592, 318], o4: [596, 150], o5: [726, 204], o6: [150, 296] };
  var EXPR = { good: 'listening', bad: 'angry', neutral: 'neutral' };
  var STEPS = ['prep', 'door', 'obs', 'talk', 'plan'];

  var run = null, phase = 'intro', si = 0, last = null, line = null, awarded = false, shuf = {};
  function lang() { return SWS.i18n.lang; }
  function L(a) { return V.tx(a, lang()); }
  function tone(v) { return v >= 65 ? 'var(--ok)' : v >= 40 ? 'var(--warn)' : 'var(--bad)'; }
  function stepOf() { return phase === 'prepres' ? 'prep' : phase === 'obsres' ? 'obs' : phase; }

  function start() {
    run = V.newRun(); phase = 'prep'; si = 0; last = null; line = null; awarded = false; shuf = {}; curExpr = 'neutral'; root.innerHTML = ''; paint();
    setLine(['غداً العاشرة صباحاً: زيارة منزلية للعم أحمد، في الطابق الثالث.', 'Demain 10 h : visite chez Si Ahmed, au 3e étage.', 'Tomorrow at 10:00: a visit to Si Ahmed, third floor.'], 'vs.narr');
  }

  /* ---------- scène ---------- */
  function layout() {
    if ($('#vsStage', root)) return;
    var mk = V.OBS.map(function (o, i) { return '<button type="button" class="vs-mk" data-mk="' + o.id + '" style="left:' + (MK[o.id][0] / 8) + '%;top:' + (MK[o.id][1] / 5) + '%" aria-label="' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('');
    root.innerHTML = '<ol class="vs-prog" id="vsProg"></ol><div class="vs-run"><div class="lb-stagecol"><div class="lb-stage on-dark vs-stage" id="vsStage"><div class="vs-room is-dim" id="vsRoom">' + ROOM + mk + '</div><div class="lb-shade"></div><div class="lb-fig" id="vsFig"></div>' +
      '<blockquote class="lb-bubble" id="vsBub"><p id="vsBubP"></p><small id="vsBubWho"></small></blockquote></div>' +
      '<div class="lb-meter" id="vsMeter" aria-live="polite"><div class="lb-mt"><span>' + esc(t('vs.trust')) + '</span><span><b id="vsTrustV">0</b></span></div><div class="lb-track"><i class="lb-fill" id="vsFill"></i></div></div></div>' +
      '<div class="lb-sidecol"><div class="vs-card" id="vsCard" aria-live="polite"></div></div></div>';
    $('#vsRoom', root).addEventListener('click', function (e) { var b = e.target.closest('.vs-mk'); if (b) focusObs(b.getAttribute('data-mk')); });
  }
  function setLine(arr, who) { line = { a: arr, who: who }; paintLine(true); }
  function paintLine(anim) {
    var p = $('#vsBubP', root); if (!p || !line) return; p.innerHTML = '';
    var text = L(line.a); text.split(/\s+/).forEach(function (w, i) { var s = SWS.el('span', '', w); if (anim) s.style.setProperty('--i', i); else s.style.cssText = 'opacity:1;transform:none;animation:none'; p.appendChild(s); p.appendChild(document.createTextNode(' ')); });
    $('#vsBubWho', root).textContent = line.who === 'ahmed' ? SWS.L({ ar: 'العم أحمد', fr: 'Si Ahmed', en: 'Si Ahmed' }) : t(line.who);
    var host = $('#vsFig', root), a = host && host.querySelector('.cimg') ? SWS.anim.of(host) : null;
    if (anim && line.who === 'ahmed' && a) a.talk(Math.max(1200, text.split(/\s+/).length * 55 + 500), { after: SWS.anim.fromExpr(curExpr).state });
  }
  var curExpr = 'neutral';
  function showAhmed(expr) { curExpr = expr || 'neutral'; SWS.anim.mount($('#vsFig', root), 'old_ahmed', { expr: curExpr, frame: 'bust', badge: false }); }
  function ahmedSays(arr, expr) { showAhmed(expr); line = { a: arr, who: 'ahmed' }; paintLine(true); }
  function stageMode() {
    var obs = phase === 'obs' || phase === 'obsres', fig = ['talk', 'plan', 'door'].indexOf(phase) > -1 && (phase !== 'door' || si > 0 || last);
    $('#vsRoom', root).classList.toggle('is-dim', !obs); $('#vsStage', root).classList.toggle('is-obs', obs);
    $('#vsFig', root).style.display = fig && !obs ? '' : 'none'; $('#vsBub', root).style.display = obs ? 'none' : '';
  }
  function paintMeter() {
    var m = $('#vsMeter', root); if (!m) return; m.style.display = ['prep', 'prepres'].indexOf(phase) > -1 ? 'none' : '';
    $('#vsTrustV', root).textContent = run.trust; var f = $('#vsFill', root); f.style.width = run.trust + '%'; f.style.background = tone(run.trust);
  }
  function paintProg() {
    var cur = STEPS.indexOf(stepOf());
    $('#vsProg', root).innerHTML = STEPS.map(function (s, i) { return '<li class="' + (i === cur ? 'on' : i < cur ? 'done' : '') + '"><b>' + (i < cur ? '✓' : i + 1) + '</b>' + esc(t('vs.s.' + s)) + '</li>'; }).join('');
  }

  /* ---------- carte de droite ---------- */
  function chips(res) {
    var h = '<div class="lb-chips">';
    h += '<span class="lb-chip ' + res.choice.tag + '">' + (res.choice.tag === 'good' ? '✓ ' : res.choice.tag === 'bad' ? '✗ ' : '• ') + esc(t('vs.tag.' + res.choice.tag)) + '</span>';
    h += '<span class="lb-chip delta">' + esc(t('vs.trust')) + ' ' + (res.delta >= 0 ? '+' : '') + res.delta + '</span>';
    (res.choice.beh || []).forEach(function (b) { h += '<span class="lb-chip ' + (b[1] > 0 ? 'good' : 'bad') + '">' + esc(t('beh.' + b[0])) + ' ' + (b[1] > 0 ? '+' : '') + b[1] + '</span>'; });
    h += '</div>';
    if (res.revealed && res.revealed.length) h += '<p class="vs-rev"><b>' + esc(t('vs.rev')) + '</b> ' + res.revealed.map(function (k) { return '<span class="lb-chip neutral">' + esc(t('vs.rev.' + k)) + '</span>'; }).join(' ') + '</p>';
    return h;
  }
  function order(key, list) { if (!shuf[key]) { var ids = list.map(function (x) { return x.id; }); shuf[key] = ids.map(function (id, i) { return [id, (i * 7 + 3) % ids.length]; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (x) { return x[0]; }); } return shuf[key].map(function (id) { return list.filter(function (x) { return x.id === id; })[0]; }); }

  function paintCard() {
    var c = $('#vsCard', root), h = '';
    if (phase === 'prep') {
      h = '<h3>' + esc(t('vs.prep.q')) + '</h3><div class="vs-opts">' + order('prep', V.PREP).map(function (p) { return '<label class="vs-opt"><input type="checkbox" value="' + p.id + '"><span>' + esc(L(p.t)) + '</span></label>'; }).join('') + '</div><p class="vs-hint" id="vsMsg">' + esc(t('vs.prep.min')) + '</p><button type="button" class="btn btn--primary" id="vsGo" data-sfx="soft" disabled>' + SWS.icon('route') + ' ' + esc(t('vs.go')) + '</button>';
    } else if (phase === 'prepres') {
      var ps = V.prepScore(run.prep); h = '<h3>' + esc(t('vs.prep.res')) + '</h3><div class="vs-list">';
      V.PREP.forEach(function (p) { if (run.prep.indexOf(p.id) < 0) return; h += '<div class="vs-li ' + p.kind + '"><span class="mk">' + (p.kind === 'good' ? '✓' : '✗') + '</span><span>' + esc(L(p.t)) + (p.why ? '<small>' + esc(L(p.why)) + '</small>' : '') + '</span></div>'; });
      h += '</div>'; if (ps.missed.length) h += '<p class="vs-hint"><b>' + esc(t('vs.prep.miss')) + '</b> ' + ps.missed.map(function (id) { return esc(L(V.PREP.filter(function (p) { return p.id === id; })[0].t)); }).join(' · ') + '</p>';
      h += '<button type="button" class="btn btn--primary" id="vsNext" data-sfx="soft">' + SWS.icon('arrow-right', 'i--flip') + ' ' + esc(t('vs.next')) + '</button>';
    } else if (phase === 'door' || phase === 'talk') {
      var list = phase === 'door' ? V.DOOR : V.TALK, st = list[si], picked = (phase === 'door' ? run.door : run.talk)[st.id];
      h = '<p class="vs-cnt">' + esc(t('vs.dec', { a: si + 1, b: list.length })) + '</p><h3>' + esc(L(st.q)) + '</h3><div class="vs-opts">' + st.ch.map(function (ch) { return '<button type="button" class="vs-ch' + (picked === ch.id ? ' picked' : '') + '" data-ch="' + ch.id + '" ' + (picked ? 'disabled' : '') + ' data-sfx="soft">' + esc(L(ch.t)) + '</button>'; }).join('') + '</div>';
      if (picked && last) h += chips(last) + '<button type="button" class="btn btn--primary" id="vsNext" data-sfx="soft">' + SWS.icon('arrow-right', 'i--flip') + ' ' + esc(t('vs.next')) + '</button>';
    } else if (phase === 'obs') {
      h = '<h3>' + esc(t('vs.obs.q')) + '</h3><div class="vs-opts">' + V.OBS.map(function (o, i) {
        var a = '<label class="vs-opt"><input type="radio" name="ob_' + o.id + '" value="obj"><span>' + esc(L(o.obj)) + '</span></label>', b = '<label class="vs-opt"><input type="radio" name="ob_' + o.id + '" value="sub"><span>' + esc(L(o.sub)) + '</span></label>';
        var cur = run.obs[o.id] || 'skip';
        return '<fieldset class="vs-ob" id="ob-' + o.id + '"><legend><span class="vs-n">' + (i + 1) + '</span>' + esc(L(o.t)) + '</legend>' + (i % 2 ? b + a : a + b) + '<label class="vs-opt vs-opt--skip"><input type="radio" name="ob_' + o.id + '" value="skip" checked><span>' + esc(t('vs.obs.skip')) + '</span></label></fieldset>';
      }).join('') + '</div><button type="button" class="btn btn--primary" id="vsObsDone" data-sfx="soft">' + SWS.icon('check') + ' ' + esc(t('vs.obs.done')) + '</button>';
    } else if (phase === 'obsres') {
      var os = V.obsScore(run.obs); h = '<h3>' + esc(t('vs.obs.res')) + '</h3><p class="vs-hint">' + esc(t('vs.obs.hint')) + '</p><div class="vs-list">';
      V.OBS.forEach(function (o, i) {
        var c = run.obs[o.id] || 'skip', cls = c === 'obj' ? 'good' : c === 'sub' ? 'bad' : (o.cat === 'resource' ? 'warnl' : 'neutral');
        h += '<div class="vs-li ' + cls + '"><span class="mk">' + (c === 'obj' ? '✓' : c === 'sub' ? '✗' : '–') + '</span><span><b>' + (i + 1) + '. ' + esc(L(o.t)) + '</b><small>' + esc(t(c === 'obj' ? 'vs.obs.obj' : c === 'sub' ? 'vs.obs.sub' : (o.cat === 'resource' ? 'vs.obs.lost' : 'vs.obs.skipd'))) + (c === 'sub' ? ' — ' + esc(L(o.obj)) : '') + '</small></span></div>';
      });
      h += '</div><button type="button" class="btn btn--primary" id="vsNext" data-sfx="soft">' + SWS.icon('arrow-right', 'i--flip') + ' ' + esc(t('vs.talk.go')) + '</button>';
    } else if (phase === 'plan') {
      h = '<h3>' + esc(t('vs.plan.q')) + '</h3><div class="vs-opts">' + order('close', V.CLOSE).map(function (p) { return '<label class="vs-opt"><input type="checkbox" value="' + p.id + '"><span>' + esc(L(p.t)) + '</span></label>'; }).join('') + '</div><p class="vs-hint" id="vsMsg">' + esc(t('vs.prep.min')) + '</p><button type="button" class="btn btn--primary" id="vsEnd" data-sfx="open" disabled>' + SWS.icon('flag') + ' ' + esc(t('vs.plan.end')) + '</button>';
    }
    c.innerHTML = h;
  }

  function focusObs(id) { var el = $('#ob-' + id, root); if (!el) return; $$('.vs-ob', root).forEach(function (x) { x.classList.remove('hl'); }); el.classList.add('hl'); el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
  function paintMarks() { V.OBS.forEach(function (o) { var m = $('[data-mk="' + o.id + '"]', root); if (m) { m.classList.remove('obj', 'sub'); var c = run.obs[o.id]; if (c === 'obj' || c === 'sub') m.classList.add(c); } }); }

  /* ---------- événements ---------- */
  root.addEventListener('change', function (e) {
    var inp = e.target; if (inp.tagName !== 'INPUT') return;
    if (phase === 'prep' || phase === 'plan') {
      var boxes = $$('.vs-opts input:checked', root), max = phase === 'plan' ? 3 : 99;
      if (boxes.length > max) { inp.checked = false; $('#vsMsg', root).textContent = t('vs.plan.max'); return; }
      $('#vsMsg', root).textContent = boxes.length ? '' : t('vs.prep.min'); $(phase === 'prep' ? '#vsGo' : '#vsEnd', root).disabled = !boxes.length;
    } else if (phase === 'obs' && inp.type === 'radio') {
      var id = inp.name.slice(3); run.obs[id] = inp.value; paintMarks();
    }
  });
  root.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'vsStart') { start(); return; }
    if (b.id === 'vsGo') { V.setPrep(run, $$('.vs-opts input:checked', root).map(function (x) { return x.value; })); phase = 'prepres'; paint(); return; }
    if (b.id === 'vsEnd') { V.setClose(run, $$('.vs-opts input:checked', root).map(function (x) { return x.value; })); finishRun(); return; }
    if (b.id === 'vsObsDone') { run.obs = Object.assign({}, run.obs); V.setObs(run, run.obs); phase = 'obsres'; paint(); return; }
    if (b.id === 'vsAgain') { start(); return; }
    if (b.id === 'vsSend') { sendDraft(); return; }
    if (b.id === 'vsNext') { advance(); return; }
    if (b.hasAttribute('data-ch')) choose(b.getAttribute('data-ch'));
  });
  function choose(cid) {
    var list = phase === 'door' ? V.DOOR : V.TALK, st = list[si], res = V.decide(run, st.id, cid); if (!res) return; last = res;
    var ex = res.choice.tag === 'bad' ? 'angry' : res.tier === 2 ? 'happy' : res.tier === 1 ? 'listening' : 'neutral';
    if (res.reply) ahmedSays(res.reply, ex); stageMode(); paintMeter(); paintCard();
  }
  function advance() {
    if (phase === 'prepres') { phase = 'door'; si = 0; last = null; paint(); setLine(V.DOOR[0].q, 'vs.narr'); return; }
    if (phase === 'door') { if (si < V.DOOR.length - 1) { si++; last = null; paint(); return; } phase = 'obs'; last = null; paint(); return; }
    if (phase === 'obsres') { phase = 'talk'; si = 0; last = null; paint(); setLine(V.TALK[0].q, 'vs.narr'); return; }
    if (phase === 'talk') {
      if (last && last.ended) { V.setClose(run, []); finishRun(); return; }
      if (si < V.TALK.length - 1) { si++; last = null; paint(); return; } phase = 'plan'; last = null; paint(); return;
    }
  }
  function paint() {
    if (phase === 'intro') { paintIntro(); return; }
    if (phase === 'end') return;
    layout(); paintProg(); paintMeter(); paintCard(); stageMode(); paintMarks();
  }

  /* ---------- fin ---------- */
  var result = null, draft = null;
  function finishRun() {
    phase = 'end'; result = V.finish(run); draft = V.reportDraft(run, lang());
    try { localStorage.setItem('sws.visit.draft', JSON.stringify({ ts: Date.now(), lang: lang(), total: result.total, pending: false, draft: draft })); } catch (e) { /* stockage indisponible */ }
    paintEnd();
    if (!awarded) {
      awarded = true;
      var res = SWS.engine.completeMission({ id: 'visit_ahmed', kind: 'training', obs: result.obs, outcome: result.total, runId: 'visit_' + Date.now().toString(36) });
      SWS.ui.missionComplete(res, { title: t('vs.mc.title'), subtitle: t('vs.mc.sub', { a: result.total, b: run.trust }), buttons: [{ label: t('vs.mc.ok'), primary: true, onClick: function () {} }] });
    }
  }
  function badDecisions() {
    var out = []; V.DOOR.concat(V.TALK).forEach(function (st) { var cid = run.door[st.id] || run.talk[st.id]; if (!cid) return; st.ch.forEach(function (ch) { if (ch.id === cid && ch.tag === 'bad') out.push(L(ch.t)); }); });
    return out;
  }
  function paintEnd() {
    draft = V.reportDraft(run, lang()); var f = result, ending;
    var key = run.talk.q3 === 'c' ? null : f.outcome;
    ending = key ? V.ENDING[key][0] : V.TALK[2].ch[2].r[0];
    var bars = ['prep', 'obs', 'trust', 'close'].map(function (k) { var v = f.parts[k]; return '<div class="vs-bar"><span>' + esc(t('vs.part.' + k)) + '</span><div class="lb-track"><i class="lb-fill" style="width:' + v + '%;background:' + tone(v) + '"></i></div><b>' + v + '</b></div>'; }).join('');
    var rv = '', badC = badDecisions(), bad = f.prep.risky.map(function (id) { var p = V.PREP.filter(function (x) { return x.id === id; })[0]; return esc(L(p.t)) + '<small>' + esc(L(p.why)) + '</small>'; });
    badC.forEach(function (s) { bad.push(esc(s) + '<small>' + esc(t('vs.rv.bad')) + '</small>'); });
    run.close.forEach(function (id) { var c = V.CLOSE.filter(function (x) { return x.id === id; })[0]; if (c.kind === 'bad') bad.push(esc(L(c.t)) + '<small>' + esc(L(c.why)) + '</small>'); });
    if (f.observe.sub) bad.push(esc(t('vs.rv.sub', { n: f.observe.sub })) + '<small>' + esc(t('vs.obs.hint')) + '</small>');
    rv = bad.length ? bad.map(function (x) { return '<div class="vs-li bad"><span class="mk">✗</span><span>' + x + '</span></div>'; }).join('') : '<p class="vs-hint">' + esc(t('vs.rv.none')) + '</p>';
    var secs = ['reason', 'housing', 'health', 'family', 'strengths', 'reco'].map(function (k) { return '<h5>' + esc(t('vs.sec.' + k)) + '</h5><p dir="auto">' + (draft[k] ? esc(draft[k]).replace(/\n/g, '<br>') : '<span class="vs-hint">' + esc(t('vs.dr.none')) + '</span>') + '</p>'; }).join('');
    root.innerHTML = '<div class="lb-h"><h2>' + esc(t('vs.end.h')) + '</h2><small>' + esc(t('vs.out.' + f.outcome)) + '</small></div><div class="vs-end"><div class="vs-endl">' +
      '<blockquote class="vs-quote"><b>' + esc(SWS.L({ ar: 'العم أحمد', fr: 'Si Ahmed', en: 'Si Ahmed' })) + '</b><p dir="auto">' + esc(L(ending)) + '</p></blockquote>' +
      '<div class="vs-score"><span>' + esc(t('vs.total')) + '</span><b>' + f.total + '</b><small dir="ltr">/100</small></div>' + bars +
      '<h4 class="vs-h4">' + esc(t('vs.rv.h')) + '</h4>' + rv + '<div class="vs-btns"><button type="button" class="btn btn--ghost" id="vsAgain" data-sfx="soft">' + SWS.icon('rotate') + ' ' + esc(t('vs.again')) + '</button></div></div>' +
      '<div class="vs-endr"><div class="vs-draft"><h4 class="vs-h4">' + SWS.icon('file') + ' ' + esc(t('vs.dr.h')) + '</h4><p class="vs-hint">' + esc(t('vs.dr.note')) + '</p>' + secs + '</div><button type="button" class="btn btn--primary" id="vsSend" data-sfx="open">' + SWS.icon('arrow-right', 'i--flip') + ' ' + esc(t('vs.dr.send')) + '</button></div></div>';
  }
  function sendDraft() {
    try { localStorage.setItem('sws.visit.draft', JSON.stringify({ ts: Date.now(), lang: lang(), total: result.total, pending: true, draft: draft })); } catch (e) { /* ignoré */ }
    var q = window.__SWS_QS || {}, parts = []; if (q.lang) parts.push('lang=' + q.lang); if (q.theme) parts.push('theme=' + q.theme);
    location.href = 'TOOLS%20STUDIO.html' + (parts.length ? '?' + parts.join('&') : '') + '#rep';
  }

  /* ---------- accueil ---------- */
  function paintIntro() {
    root.innerHTML = '<div class="lb-note">' + SWS.icon('info') + '<span>' + esc(t('vs.note')) + '</span></div><div class="vs-intro"><div class="vs-introfig" id="vsIntroFig"></div><div class="vs-card"><h3>' + esc(t('vs.title')) + '</h3><h5 class="vs-h5">' + esc(t('vs.case.h')) + '</h5><p class="vs-p">' + esc(t('vs.case.b')) + '</p><button type="button" class="btn btn--primary" id="vsStart" data-sfx="open">' + SWS.icon('route') + ' ' + esc(t('vs.start')) + '</button></div></div>';
    SWS.anim.mount($('#vsIntroFig', root), 'old_ahmed', { expr: 'neutral', frame: 'bust', badge: false });
  }

  SWS.i18n.onChange(function () {
    if (phase === 'intro') paintIntro(); else if (phase === 'end') paintEnd(); else { paint(); paintLine(false); }
  });
  paintIntro();
  SWS.visitUI = { start: start, state: function () { return { phase: phase, si: si, run: run }; } };
})();
