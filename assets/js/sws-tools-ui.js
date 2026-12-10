/* sws-tools-ui.js — interface de l'Atelier d'outils : éditeur SVG (génogramme, écocarte), arbre à problèmes, rapport social.
   La logique pure (contrôles, résumés, garde-fous) est dans sws-tools.js. Tout est enregistré localement (localStorage). */
(function () {
  'use strict';
  var $ = SWS.$, $$ = SWS.$$, t = SWS.t, make = SWS.el, esc = SWS.esc, T = SWS.tools;

  SWS.i18n.add([
    ['tk.title', 'محاكي المساعد الاجتماعي — ورشة الأدوات', 'Social Worker Simulator — Atelier d’outils', 'Social Worker Simulator — Tools Studio'],
    ['tk.eyebrow', 'وضع جديد · أدوات المهنة', 'Nouveau mode · outils du métier', 'New mode · tools of the trade'],
    ['tk.lead', 'ارسم خريطة الأسرة وخريطة مواردها، حلّل المشكلة بشجرة الأسباب والآثار، ثم اكتب تقريراً اجتماعياً يفحص سرّيته وأسلوبه قبل أن يخرج من يدك.', 'Dessinez le génogramme et l’écocarte d’une famille, analysez le problème avec l’arbre des causes et des effets, puis rédigez un rapport social dont la confidentialité et le style sont contrôlés avant de partir.', 'Draw a family’s genogram and ecomap, analyse the problem with a cause-and-effect tree, then write a social report whose confidentiality and style are checked before it leaves your hands.'],
    ['tk.honest', 'ملاحظة صادقة: هذه أدوات تدريب مبسّطة للرموز المتعارف عليها (ليست برنامج رسم سريرياً كاملاً). كل ما تكتبه يُحفظ في متصفحك فقط ولا يُرسل إلى أي خادم. استعمل أسماء رمزية أو أرقام ملفات، لا بيانات حقيقية.', 'Précision honnête : ce sont des outils d’entraînement qui simplifient les symboles usuels (pas un logiciel clinique complet). Tout ce que vous saisissez reste dans votre navigateur et n’est envoyé à aucun serveur. Utilisez des prénoms fictifs ou des codes de dossier, jamais de données réelles.', 'Honest note: these are simplified training tools for the usual symbols (not a full clinical drawing program). Everything you type stays in your browser and is never sent to a server. Use made-up names or case codes, never real data.'],
    ['tk.tab.geno', 'خريطة الأسرة (Genogram)', 'Génogramme', 'Genogram'], ['tk.tab.eco', 'خريطة الموارد (Ecomap)', 'Écocarte', 'Ecomap'],
    ['tk.tab.tree', 'شجرة المشكلات', 'Arbre à problèmes', 'Problem tree'], ['tk.tab.rep', 'التقرير الاجتماعي', 'Rapport social', 'Social report'],
    ['tk.geno.h', 'خريطة الأسرة', 'Génogramme', 'Genogram'],
    ['tk.geno.s', 'أضف الأشخاص ثم اربطهم. اربط الأب أو الأم أولاً ثم الابن بنوع «ابن/ابنة»؛ يخرج خط الأبناء من منتصف خط الزواج تلقائياً. اسحب الأشكال لترتيبها حسب الأجيال (جيل في كل صف).', 'Ajoutez les personnes puis reliez-les. Pour « enfant », cliquez d’abord le parent puis l’enfant : le trait part du milieu du lien du couple. Glissez les formes pour ranger les générations (une par rangée).', 'Add people, then link them. For “child”, click the parent first and then the child: the line starts at the middle of the couple’s link. Drag shapes to line up generations (one per row).'],
    ['tk.eco.h', 'خريطة الموارد', 'Écocarte', 'Ecomap'],
    ['tk.eco.s', 'الأسرة في الوسط والأنظمة المحيطة بها (مدرسة، صحة، عمل، جيران…). اربط كل نظام بنوع العلاقة: قوية، ضعيفة، مجهِدة، أو «يقدّم موارد» بسهم.', 'La famille au centre, les systèmes autour (école, santé, travail, voisinage…). Reliez chaque système selon la nature du lien : fort, faible, source de stress, ou « apporte des ressources » (flèche).', 'The family in the centre and the systems around it (school, health, work, neighbours…). Link each system by the nature of the tie: strong, weak, stressful, or “provides resources” (arrow).'],
    ['tk.tree.h', 'شجرة المشكلات وشجرة الأهداف', 'Arbre à problèmes et arbre à objectifs', 'Problem tree and objective tree'],
    ['tk.tree.s', 'ضع المشكلة المحورية في الجذع، أسبابها في الجذور وآثارها في الأغصان. ثم حوّل كل عنصر سلبي إلى صياغة إيجابية لتحصل على شجرة الأهداف.', 'Placez le problème central au tronc, ses causes aux racines, ses effets aux branches. Puis reformulez chaque élément négatif en positif : vous obtenez l’arbre à objectifs.', 'Put the core problem in the trunk, its causes in the roots and its effects in the branches. Then reword each negative item as a positive one to obtain the objective tree.'],
    ['tk.tree.vp', 'شجرة المشكلات', 'Arbre à problèmes', 'Problem tree'], ['tk.tree.vo', 'شجرة الأهداف', 'Arbre à objectifs', 'Objective tree'],
    ['tk.rep.h', 'مولّد التقرير الاجتماعي', 'Rédacteur de rapport social', 'Social report writer'],
    ['tk.rep.s', 'املأ الخانات، أدرج ملخصات الخرائط التي رسمتَها، وراقب لوحة «فحص السرّية والأسلوب» قبل الطباعة أو التصدير.', 'Remplissez les rubriques, insérez les résumés des cartes dessinées et surveillez le panneau « contrôle de confidentialité et de style » avant d’imprimer ou d’exporter.', 'Fill in the sections, insert the summaries of the maps you drew, and watch the “confidentiality and style check” panel before printing or exporting.'],
    ['tk.rep.copy', 'نسخ النص', 'Copier le texte', 'Copy text'], ['tk.rep.print', 'طباعة / PDF', 'Imprimer / PDF', 'Print / PDF'],

    ['tk.add.m', 'رجل', 'Homme', 'Man'], ['tk.add.f', 'امرأة', 'Femme', 'Woman'], ['tk.add.u', 'غير محدد', 'Autre', 'Other'], ['tk.add.sys', 'إضافة نظام', 'Ajouter un système', 'Add a system'],
    ['tk.link', 'ربط', 'Relier', 'Link'], ['tk.etype', 'نوع الرابط', 'Type de lien', 'Link type'],
    ['tk.linkon', 'وضع الربط: انقر عنصرين (للأبوة: الأب/الأم ثم الابن)', 'Mode lien : cliquez deux éléments (filiation : parent puis enfant)', 'Link mode: click two items (for child: parent then child)'],
    ['tk.undo', 'تراجع', 'Annuler', 'Undo'], ['tk.example', 'مثال', 'Exemple', 'Example'], ['tk.clear', 'مسح', 'Effacer', 'Clear'], ['tk.sure', 'أكّد؟', 'Confirmer ?', 'Confirm?'],
    ['tk.e.marriage', 'زواج', 'Mariage', 'Marriage'], ['tk.e.union', 'معاشرة', 'Union libre', 'Cohabitation'], ['tk.e.divorce', 'انفصال/طلاق', 'Séparation / divorce', 'Separation / divorce'], ['tk.e.child', 'ابن/ابنة', 'Enfant', 'Child'],
    ['tk.e.close', 'وثيقة', 'Proche', 'Close'], ['tk.e.conflict', 'صراع', 'Conflit', 'Conflict'], ['tk.e.distant', 'بعيدة', 'Distante', 'Distant'], ['tk.e.cutoff', 'قطيعة', 'Rupture', 'Cut-off'],
    ['tk.e.strong', 'قوية / داعمة', 'Forte / soutenante', 'Strong / supportive'], ['tk.e.weak', 'ضعيفة', 'Faible', 'Weak'], ['tk.e.stress', 'مجهِدة', 'Source de stress', 'Stressful'], ['tk.e.flow', 'يقدّم موارد (سهم)', 'Apporte des ressources (flèche)', 'Provides resources (arrow)'],
    ['tk.cat', 'المجال', 'Domaine', 'Domain'],
    ['tk.i.node', 'العنصر المحدد', 'Élément sélectionné', 'Selected item'], ['tk.i.edge', 'الرابط المحدد', 'Lien sélectionné', 'Selected link'],
    ['tk.i.label', 'الاسم أو الرمز', 'Prénom fictif ou code', 'Made-up name or code'], ['tk.i.age', 'العمر', 'Âge', 'Age'], ['tk.i.type', 'الجنس', 'Sexe', 'Sex'],
    ['tk.i.dead', 'متوفّى', 'Décédé(e)', 'Deceased'], ['tk.i.index', 'الشخص المحوري (محور الدراسة)', 'Personne centrale (indexée)', 'Index person'],
    ['tk.i.del', 'حذف', 'Supprimer', 'Delete'], ['tk.i.swap', 'عكس الاتجاه', 'Inverser le sens', 'Reverse direction'],
    ['tk.hint.geno', 'انقر شكلاً لتعديله، أو ابدأ بإضافة رجل أو امرأة. زر «مثال» يحمّل أسرة من ثلاثة أجيال لتقرأ طريقة الرسم.', 'Cliquez une forme pour la modifier, ou commencez par ajouter un homme ou une femme. Le bouton « Exemple » charge une famille sur trois générations.', 'Click a shape to edit it, or start by adding a man or a woman. The “Example” button loads a three-generation family.'],
    ['tk.hint.eco', 'انقر دائرة لتعديلها، أو أضف نظاماً جديداً ثم اربطه بالأسرة. زر «مثال» يحمّل خريطة جاهزة.', 'Cliquez un cercle pour le modifier, ou ajoutez un système puis reliez-le à la famille. Le bouton « Exemple » charge une carte prête.', 'Click a circle to edit it, or add a system and link it to the family. The “Example” button loads a ready map.'],
    ['tk.eco.family', 'الأسرة', 'Famille', 'Family'], ['tk.eco.new', 'نظام', 'Système', 'System'],
    ['tk.chk', 'معايير الجودة', 'Critères de qualité', 'Quality criteria'], ['tk.val', 'اعتمد العمل واكسب XP', 'Valider et gagner de l’XP', 'Validate and earn XP'],
    ['tk.val.need', 'يلزم تحقيق {n} معايير على الأقل', 'Il faut remplir au moins {n} critères', 'Meet at least {n} criteria'], ['tk.done', 'تم الاعتماد', 'Validé', 'Validated'],
    ['tk.mc.title', 'تمرين: {name}', 'Exercice : {name}', 'Exercise: {name}'], ['tk.mc.sub', 'المعايير المحققة {a}/{b}', 'Critères remplis {a}/{b}', 'Criteria met {a}/{b}'], ['tk.mc.ok', 'متابعة', 'Continuer', 'Continue'],
    ['tk.m.geno', 'خريطة الأسرة', 'Génogramme', 'Genogram'], ['tk.m.eco', 'خريطة الموارد', 'Écocarte', 'Ecomap'], ['tk.m.tree', 'شجرة المشكلات', 'Arbre à problèmes', 'Problem tree'], ['tk.m.rep', 'التقرير الاجتماعي', 'Rapport social', 'Social report'],
    ['tk.c.geno.people', 'خمسة أشخاص على الأقل', 'Au moins cinq personnes', 'At least five people'], ['tk.c.geno.gens', 'ثلاثة أجيال على الأقل', 'Au moins trois générations', 'At least three generations'],
    ['tk.c.geno.index', 'حدّدتَ الشخص المحوري', 'La personne centrale est indiquée', 'The index person is marked'], ['tk.c.geno.ages', '60٪ من الأشخاص لهم أعمار', '60 % des personnes ont un âge', '60% of people have an age'],
    ['tk.c.geno.rels', 'علاقتان على الأقل غير الأبوّة (زواج، صراع…)', 'Au moins deux liens autres que la filiation (couple, conflit…)', 'At least two links other than parenthood (couple, conflict…)'], ['tk.c.geno.labels', 'لكل شخص اسم أو رمز', 'Chaque personne a un prénom ou un code', 'Every person has a name or code'],
    ['tk.c.eco.fam', 'دائرة أسرة واحدة في الوسط', 'Un seul cercle « famille » au centre', 'One “family” circle in the centre'], ['tk.c.eco.sys', 'خمسة أنظمة على الأقل', 'Au moins cinq systèmes', 'At least five systems'],
    ['tk.c.eco.cats', 'أربعة مجالات مختلفة على الأقل', 'Au moins quatre domaines différents', 'At least four different domains'], ['tk.c.eco.linked', 'كل نظام مرتبط بالأسرة', 'Chaque système est relié à la famille', 'Every system is linked to the family'],
    ['tk.c.eco.mix', 'رابط قوي ورابط ضعيف أو مجهِد على الأقل', 'Un lien fort et un lien faible ou stressant au moins', 'At least one strong and one weak or stressful link'], ['tk.c.eco.labels', 'لكل نظام اسم', 'Chaque système est nommé', 'Every system is named'],
    ['tk.c.tree.problem', 'مشكلة محورية واضحة (8–140 حرفاً)', 'Problème central clair (8–140 caractères)', 'A clear core problem (8–140 characters)'], ['tk.c.tree.causes', 'ثلاثة أسباب على الأقل', 'Au moins trois causes', 'At least three causes'],
    ['tk.c.tree.effects', 'أثران على الأقل', 'Au moins deux effets', 'At least two effects'], ['tk.c.tree.objectives', 'صياغة إيجابية لكل سبب وأثر', 'Une reformulation positive pour chaque cause et effet', 'A positive wording for every cause and effect'],
    ['tk.c.tree.goal', 'هدف عام مصاغ', 'Un objectif général rédigé', 'An overall goal is written'],
    ['tk.c.rep.sections', 'ست خانات مكتملة على الأقل (40 حرفاً فأكثر)', 'Au moins six rubriques remplies (40 caractères ou plus)', 'At least six sections filled in (40+ characters)'], ['tk.c.rep.strengths', 'نقاط القوة مذكورة', 'Les points forts sont indiqués', 'Strengths are stated'],
    ['tk.c.rep.plan', 'هدفان على الأقل في الخطة، لكل منهما مسؤول وأجل', 'Au moins deux objectifs au plan, chacun avec responsable et délai', 'At least two plan objectives, each with an owner and deadline'], ['tk.c.rep.code', 'رمز الملف بدل الاسم', 'Code de dossier à la place du nom', 'Case code instead of a name'],
    ['tk.c.rep.lint', 'لا بيانات تعريفية ولا أحكام قيمية', 'Aucune donnée identifiante ni jugement de valeur', 'No identifying data or value judgements'],
    ['tk.t.problem', 'المشكلة المحورية', 'Problème central', 'Core problem'], ['tk.t.problem.ph', 'مثال: طفل في التاسعة ينقطع عن الدراسة', 'Ex. : un enfant de 9 ans quitte l’école', 'E.g. a 9-year-old stops attending school'],
    ['tk.t.goal', 'الهدف العام (الوضع المنشود)', 'Objectif général (situation souhaitée)', 'Overall goal (desired situation)'], ['tk.t.goal.ph', 'مثال: الطفل متمدرس بانتظام', 'Ex. : l’enfant est scolarisé régulièrement', 'E.g. the child attends school regularly'],
    ['tk.t.causes', 'الأسباب (الجذور)', 'Causes (racines)', 'Causes (roots)'], ['tk.t.effects', 'الآثار (الأغصان)', 'Effets (branches)', 'Effects (branches)'],
    ['tk.t.neg', 'صياغة سلبية (الواقع)', 'Formulation négative (réalité)', 'Negative wording (reality)'], ['tk.t.pos', 'صياغة إيجابية (الهدف)', 'Formulation positive (objectif)', 'Positive wording (objective)'],
    ['tk.t.add.cause', 'إضافة سبب', 'Ajouter une cause', 'Add a cause'], ['tk.t.add.effect', 'إضافة أثر', 'Ajouter un effet', 'Add an effect'], ['tk.t.ends', 'الغايات', 'Fins', 'Ends'], ['tk.t.means', 'الوسائل', 'Moyens', 'Means'],
    ['tk.r.title', 'تقرير اجتماعي', 'Rapport social', 'Social report'], ['tk.r.code', 'رمز الملف (لا اسم)', 'Code du dossier (pas de nom)', 'Case code (no name)'], ['tk.r.date', 'التاريخ', 'Date', 'Date'],
    ['tk.r.author', 'المساعد الاجتماعي', 'Assistant(e) social(e)', 'Social worker'], ['tk.r.inst', 'المؤسسة', 'Structure', 'Institution'],
    ['tk.r.reason', 'سبب الإحالة / طلب التدخل', 'Motif de la demande / de l’orientation', 'Reason for referral'], ['tk.r.family', 'الوضع الأسري', 'Situation familiale', 'Family situation'], ['tk.r.housing', 'السكن والدخل', 'Logement et ressources', 'Housing and income'],
    ['tk.r.health', 'الصحة والتمدرس', 'Santé et scolarité', 'Health and schooling'], ['tk.r.strengths', 'نقاط القوة والموارد', 'Points forts et ressources', 'Strengths and resources'], ['tk.r.needs', 'الحاجيات والصعوبات', 'Besoins et difficultés', 'Needs and difficulties'],
    ['tk.r.analysis', 'التحليل المهني', 'Analyse professionnelle', 'Professional analysis'], ['tk.r.plan', 'خطة التدخل', 'Plan d’intervention', 'Intervention plan'], ['tk.r.reco', 'التوصيات', 'Recommandations', 'Recommendations'],
    ['tk.r.po', 'الهدف', 'Objectif', 'Objective'], ['tk.r.pa', 'الإجراء', 'Action', 'Action'], ['tk.r.pw', 'المسؤول', 'Responsable', 'Owner'], ['tk.r.pd', 'الأجل', 'Délai', 'Deadline'], ['tk.r.add', 'إضافة سطر', 'Ajouter une ligne', 'Add a row'],
    ['tk.r.ins.visit', 'أدرج ملاحظات الزيارة المنزلية', 'Insérer les notes de la visite à domicile', 'Insert home-visit notes'], ['tk.r.visit.done', 'أُدرجت ملاحظات الزيارة المنزلية في التقرير', 'Notes de la visite à domicile insérées dans le rapport', 'Home-visit notes inserted into the report'], ['tk.r.visit.none', 'لا توجد زيارة منزلية محفوظة بعد: أنجز السيناريو في مختبر المهارات أولاً.', 'Aucune visite enregistrée : faites d’abord le scénario dans le Skills Lab.', 'No home visit saved yet: complete the scenario in the Skills Lab first.'],
    ['tk.r.ins.geno', 'أدرج ملخص خريطة الأسرة', 'Insérer le résumé du génogramme', 'Insert genogram summary'], ['tk.r.ins.eco', 'أدرج ملخص خريطة الموارد', 'Insérer le résumé de l’écocarte', 'Insert ecomap summary'], ['tk.r.ins.tree', 'أدرج ملخص شجرة المشكلات', 'Insérer le résumé de l’arbre', 'Insert tree summary'],
    ['tk.r.conf', 'وثيقة سرّية للاستعمال المهني فقط — لا تُنقل إلا بموافقة المعني أو بسند قانوني.', 'Document confidentiel à usage professionnel — ne se transmet qu’avec l’accord de la personne ou sur base légale.', 'Confidential document for professional use only — shared only with the person’s consent or on a legal basis.'],
    ['tk.r.lint.h', 'فحص السرّية والأسلوب', 'Contrôle de confidentialité et de style', 'Confidentiality and style check'], ['tk.r.lint.ok', 'لا شيء مقلق: لم يُرصد رقم هاتف أو بريد أو بطاقة أو حكم قيمي.', 'Rien d’inquiétant : aucun numéro, courriel, pièce d’identité ni jugement de valeur repéré.', 'Nothing alarming: no phone number, email, ID or value judgement found.'],
    ['tk.l.phone', 'رقم هاتف: احذفه أو اختصره', 'Numéro de téléphone : supprimez-le', 'Phone number: remove it'], ['tk.l.email', 'بريد إلكتروني: احذفه', 'Courriel : supprimez-le', 'Email address: remove it'], ['tk.l.cin', 'رقم بطاقة وطنية: لا يُكتب في التقرير', 'Numéro de CIN : à ne pas écrire', 'ID number: do not write it'],
    ['tk.l.url', 'رابط: تحقّق من الحاجة إليه', 'Lien : vérifiez qu’il est utile', 'Link: check it is needed'], ['tk.l.judge', 'حكم قيمي: صِف السلوك الملاحَظ بدل الحكم على الشخص', 'Jugement de valeur : décrivez le comportement observé plutôt que de juger la personne', 'Value judgement: describe the observed behaviour instead of judging the person'],
    ['tk.r.copied', 'نُسخ التقرير', 'Rapport copié', 'Report copied'], ['tk.r.empty', '—', '—', '—'], ['tk.r.ph', 'اكتب هنا…', 'Écrivez ici…', 'Write here…'],
    ['tk.r.meta', 'المعطيات', 'Informations', 'Details']
  ]);

  function lang() { return SWS.i18n.lang; }
  function L3(a) { return SWS.L({ ar: a[0], fr: a[1], en: a[2] }); }
  function store(k, v) {
    try { if (v === undefined) { var s = localStorage.getItem('sws.tools.' + k); return s ? JSON.parse(s) : null; } localStorage.setItem('sws.tools.' + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible : on travaille en mémoire */ }
    return null;
  }
  function debounce(fn, ms) { var h; return function () { var a = arguments, c = this; clearTimeout(h); h = setTimeout(function () { fn.apply(c, a); }, ms); }; }
  function download(name, blob) { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function award(id, nameKey, chk, obs) {
    var res = SWS.engine.completeMission({ id: id, kind: 'training', obs: obs, outcome: chk.score, runId: id + '_' + Date.now().toString(36) });
    SWS.ui.missionComplete(res, { title: t('tk.mc.title', { name: t(nameKey) }), subtitle: t('tk.mc.sub', { a: chk.ok, b: chk.total }), buttons: [{ label: t('tk.mc.ok'), primary: true, onClick: function () {} }] });
  }
  function checkPanel(mode, chk, min) {
    var h = '<h4>' + SWS.icon('check') + esc(t('tk.chk')) + '</h4><div class="tk-bar2"><i style="width:' + chk.score + '%;background:' + (chk.score >= 67 ? 'var(--ok)' : chk.score >= 34 ? 'var(--warn)' : 'var(--bad)') + '"></i></div><div class="tk-list">';
    chk.items.forEach(function (i) { h += '<div class="tk-li ' + (i.ok ? 'ok' : '') + '"><span class="mk">' + (i.ok ? '✓' : '') + '</span><span>' + esc(t('tk.c.' + mode + '.' + i.k)) + '</span></div>'; });
    h += '</div>';
    var can = chk.ok >= min;
    h += '<button type="button" class="btn btn--primary btn--sm" data-act="validate" data-sfx="soft" ' + (can ? '' : 'disabled') + '>' + SWS.icon('medal') + ' ' + esc(t('tk.val')) + '</button>';
    if (!can) h += '<p style="margin-top:8px;font-size:12px;color:var(--muted)">' + esc(t('tk.val.need', { n: min })) + '</p>';
    return h;
  }

  /* =================== ÉDITEUR DE DIAGRAMMES (génogramme / écocarte) =================== */
  var INK = '#1d1a17', PAPER = '#f8f3e9', RED = '#b3202a', GOLD = '#b8893f', GREEN = '#1f6f55';
  var FONT = "Tajawal, Cairo, 'Segoe UI', system-ui, -apple-system, sans-serif";
  var PARTNER = { marriage: 1, divorce: 1, union: 1 };
  var CATS = { edu: ['تعليم', 'Éducation', 'Education', '#cfe3f5'], health: ['صحة', 'Santé', 'Health', '#f5d0d0'], work: ['عمل ودخل', 'Travail et revenus', 'Work and income', '#f3e3b5'], family: ['أسرة ممتدة', 'Famille élargie', 'Extended family', '#e6d3ee'],
    community: ['جيران وحيّ', 'Voisinage', 'Neighbours', '#d3ebd3'], justice: ['عدالة وأمن', 'Justice et sécurité', 'Justice and safety', '#d9d9e8'], social: ['خدمات اجتماعية', 'Services sociaux', 'Social services', '#f6dcc3'], faith: ['دين وجمعيات', 'Religion et associations', 'Faith and associations', '#d6ede9'] };
  var ex = function (ar, fr, en) { return L3([ar, fr, en]); };

  function exampleGeno() {
    var N = function (id, x, y, type, label, age, extra) { return Object.assign({ id: id, x: x, y: y, type: type, label: label, age: age }, extra || {}); };
    return { nodes: [N('n1', 300, 90, 'm', ex('جدّ', 'Grand-père', 'Grandfather'), 68, { dead: true }), N('n2', 450, 90, 'f', ex('جدّة', 'Grand-mère', 'Grandmother'), 64),
      N('n3', 160, 270, 'm', ex('عمّ', 'Oncle', 'Uncle'), 36), N('n4', 300, 270, 'm', ex('أب', 'Père', 'Father'), 41), N('n5', 450, 270, 'f', ex('أم', 'Mère', 'Mother'), 38),
      N('n6', 300, 450, 'f', ex('ابنة', 'Fille', 'Daughter'), 15, { index: true }), N('n7', 450, 450, 'm', ex('ابن', 'Fils', 'Son'), 9)],
      edges: [{ id: 'e1', a: 'n1', b: 'n2', type: 'marriage' }, { id: 'e2', a: 'n1', b: 'n3', type: 'child' }, { id: 'e3', a: 'n1', b: 'n4', type: 'child' }, { id: 'e4', a: 'n4', b: 'n5', type: 'divorce' },
        { id: 'e5', a: 'n4', b: 'n6', type: 'child' }, { id: 'e6', a: 'n5', b: 'n6', type: 'child' }, { id: 'e7', a: 'n4', b: 'n7', type: 'child' }, { id: 'e8', a: 'n5', b: 'n7', type: 'child' },
        { id: 'e9', a: 'n6', b: 'n4', type: 'conflict' }, { id: 'e10', a: 'n6', b: 'n5', type: 'close' }] };
  }
  function exampleEco() {
    var S = function (id, x, y, cat, label) { return { id: id, x: x, y: y, type: 'sys', cat: cat, label: label }; };
    return { nodes: [{ id: 'n1', x: 500, y: 310, type: 'fam', label: t('tk.eco.family') },
      S('n2', 500, 90, 'edu', ex('المدرسة', 'École', 'School')), S('n3', 770, 170, 'health', ex('المركز الصحي', 'Centre de santé', 'Health centre')), S('n4', 840, 410, 'work', ex('عمل غير مستقر', 'Emploi précaire', 'Unstable work')),
      S('n5', 640, 540, 'community', ex('الجيران', 'Voisinage', 'Neighbours')), S('n6', 330, 540, 'family', ex('الأسرة الممتدة', 'Famille élargie', 'Extended family')), S('n7', 160, 400, 'faith', ex('جمعية الحي', 'Association', 'Local association')), S('n8', 230, 170, 'social', ex('خلية التكفل', 'Service social', 'Social service'))],
      edges: [{ id: 'e1', a: 'n1', b: 'n2', type: 'strong' }, { id: 'e2', a: 'n1', b: 'n3', type: 'weak' }, { id: 'e3', a: 'n4', b: 'n1', type: 'flow' }, { id: 'e4', a: 'n1', b: 'n5', type: 'strong' },
        { id: 'e5', a: 'n1', b: 'n6', type: 'stress' }, { id: 'e6', a: 'n7', b: 'n1', type: 'flow' }, { id: 'e7', a: 'n1', b: 'n8', type: 'weak' }] };
  }

  function Editor(host, cfg) {
    var st = store(cfg.key); if (!st || !st.nodes || !st.edges) st = cfg.blank();
    var hist = [], sel = null, tool = 'select', linkFrom = null, linkType = cfg.edges[0], drag = null, dirty = false, uid = 0, armed = null, svg = null, els = {};
    st.nodes.concat(st.edges).forEach(function (x) { var m = /(\d+)$/.exec(x.id); if (m) uid = Math.max(uid, +m[1]); });
    function nid(p) { return p + (++uid); }
    function snap() { return JSON.stringify(st); }
    function save() { store(cfg.key, st); }
    function node(id) { for (var i = 0; i < st.nodes.length; i++) if (st.nodes[i].id === id) return st.nodes[i]; return null; }
    function edge(id) { for (var i = 0; i < st.edges.length; i++) if (st.edges[i].id === id) return st.edges[i]; return null; }
    function push() { hist.push(snap()); if (hist.length > 60) hist.shift(); }
    function rad(n) { return n.type === 'fam' ? 66 : n.type === 'sys' ? 44 : 31; }
    function partnerMid(id) {
      for (var i = 0; i < st.edges.length; i++) { var e = st.edges[i]; if (PARTNER[e.type] && (e.a === id || e.b === id)) { var A = node(e.a), B = node(e.b); if (A && B) return [(A.x + B.x) / 2, (A.y + B.y) / 2]; } }
      return null;
    }
    function geom(e) {
      var A = node(e.a), B = node(e.b); if (!A || !B) return null;
      var ax = A.x, ay = A.y, sa = rad(A);
      if (e.type === 'child') { var pm = partnerMid(A.id); if (pm) { ax = pm[0]; ay = pm[1]; sa = 0; } }
      var dx = B.x - ax, dy = B.y - ay, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, sb = rad(B);
      var x1 = ax + ux * sa, y1 = ay + uy * sa, x2 = B.x - ux * sb, y2 = B.y - uy * sb;
      return { x1: x1, y1: y1, x2: x2, y2: y2, ux: ux, uy: uy, len: Math.hypot(x2 - x1, y2 - y1) };
    }
    function f(n) { return Math.round(n * 10) / 10; }
    function ln(x1, y1, x2, y2, w, col, extra) { return '<line x1="' + f(x1) + '" y1="' + f(y1) + '" x2="' + f(x2) + '" y2="' + f(y2) + '" stroke="' + (col || INK) + '" stroke-width="' + w + '" stroke-linecap="round" ' + (extra || '') + '/>'; }
    function zig(g, col, w) {
      var n = Math.max(2, Math.floor(g.len / 12)), px = -g.uy, py = g.ux, pts = [];
      for (var i = 0; i <= n; i++) { var k = i / n, off = (i === 0 || i === n) ? 0 : (i % 2 ? 6 : -6); pts.push(f(g.x1 + (g.x2 - g.x1) * k + px * off) + ',' + f(g.y1 + (g.y2 - g.y1) * k + py * off)); }
      return '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    function edgeSvg(type, g) {
      var mx = (g.x1 + g.x2) / 2, my = (g.y1 + g.y2) / 2, px = -g.uy, py = g.ux, h = '';
      switch (type) {
        case 'marriage': return ln(g.x1, g.y1, g.x2, g.y2, 3);
        case 'union': return ln(g.x1, g.y1, g.x2, g.y2, 3, INK, 'stroke-dasharray="9 7"');
        case 'divorce': h = ln(g.x1, g.y1, g.x2, g.y2, 3);
          [-5, 5].forEach(function (o) { var cx = mx + g.ux * o, cy = my + g.uy * o, sx = px * 11 + g.ux * 6, sy = py * 11 + g.uy * 6; h += ln(cx - sx, cy - sy, cx + sx, cy + sy, 2.6); }); return h;
        case 'child': return ln(g.x1, g.y1, g.x2, g.y2, 2.2);
        case 'close': return ln(g.x1 + px * 3.5, g.y1 + py * 3.5, g.x2 + px * 3.5, g.y2 + py * 3.5, 2.2) + ln(g.x1 - px * 3.5, g.y1 - py * 3.5, g.x2 - px * 3.5, g.y2 - py * 3.5, 2.2);
        case 'conflict': return zig(g, RED, 2.6);
        case 'distant': return ln(g.x1, g.y1, g.x2, g.y2, 2.6, INK, 'stroke-dasharray="1 7"');
        case 'cutoff': var a = 0.42, b = 0.58, ax = g.x1 + (g.x2 - g.x1) * a, ay = g.y1 + (g.y2 - g.y1) * a, bx = g.x1 + (g.x2 - g.x1) * b, by = g.y1 + (g.y2 - g.y1) * b;
          return ln(g.x1, g.y1, ax, ay, 2.6) + ln(bx, by, g.x2, g.y2, 2.6) + ln(ax - px * 9, ay - py * 9, ax + px * 9, ay + py * 9, 2.6) + ln(bx - px * 9, by - py * 9, bx + px * 9, by + py * 9, 2.6);
        case 'strong': return ln(g.x1, g.y1, g.x2, g.y2, 6);
        case 'weak': return ln(g.x1, g.y1, g.x2, g.y2, 2.2, INK, 'stroke-dasharray="9 7"');
        case 'stress': return zig(g, RED, 2.6);
        case 'flow': return ln(g.x1, g.y1, g.x2 - g.ux * 12, g.y2 - g.uy * 12, 3, GREEN) + '<polygon points="' + f(g.x2) + ',' + f(g.y2) + ' ' + f(g.x2 - g.ux * 17 + px * 8) + ',' + f(g.y2 - g.uy * 17 + py * 8) + ' ' + f(g.x2 - g.ux * 17 - px * 8) + ',' + f(g.y2 - g.uy * 17 - py * 8) + '" fill="' + GREEN + '"/>';
      }
      return ln(g.x1, g.y1, g.x2, g.y2, 2.4);
    }
    function lines(txt, n, max) { return T.wrap(txt, n, max); }
    function textBlock(x, y, arr, size, weight, anchor, fill, halo) {
      return '<text x="' + x + '" text-anchor="' + (anchor || 'middle') + '" font-size="' + size + '" font-weight="' + (weight || 700) + '" fill="' + (fill || INK) + '"' + (halo ? ' stroke="' + PAPER + '" stroke-width="4" paint-order="stroke" stroke-linejoin="round"' : '') + ' font-family="' + FONT + '">' + arr.map(function (s, i) { return '<tspan x="' + x + '" y="' + f(y + i * (size + 3)) + '">' + esc(s) + '</tspan>'; }).join('') + '</text>';
    }
    function shape(n, grow, fill, sw) {
      var a = 'fill="' + fill + '" stroke="' + INK + '" stroke-width="' + sw + '"';
      if (n.type === 'f') return '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + (28 + grow) + '" ' + a + '/>';
      if (n.type === 'u') { var d = 36 + grow; return '<polygon points="' + n.x + ',' + (n.y - d) + ' ' + (n.x + d) + ',' + n.y + ' ' + n.x + ',' + (n.y + d) + ' ' + (n.x - d) + ',' + n.y + '" ' + a + '/>'; }
      return '<rect x="' + (n.x - 28 - grow) + '" y="' + (n.y - 28 - grow) + '" width="' + (56 + 2 * grow) + '" height="' + (56 + 2 * grow) + '" ' + a + '/>';
    }
    function nodeSvg(n, exp) {
      var h = '<g data-nid="' + n.id + '" style="cursor:' + (tool === 'link' ? 'crosshair' : 'grab') + '">', on = !exp && sel && sel.k === 'n' && sel.id === n.id, from = !exp && linkFrom === n.id;
      if (n.type === 'fam') {
        h += '<circle cx="' + n.x + '" cy="' + n.y + '" r="64" fill="#efe3cc" stroke="' + INK + '" stroke-width="3.2"/>';
        var l = lines(n.label, 13, 3); h += textBlock(n.x, n.y - (l.length - 1) * 9 + 5, l, 17, 800);
      } else if (n.type === 'sys') {
        var c = CATS[n.cat] ? CATS[n.cat][3] : '#eeeeee';
        h += '<circle cx="' + n.x + '" cy="' + n.y + '" r="42" fill="' + c + '" stroke="' + INK + '" stroke-width="2.2"/>';
        var l2 = lines(n.label, 9, 3); h += textBlock(n.x, n.y - (l2.length - 1) * 8 + 4, l2, 12.5, 700);
      } else {
        if (n.index) h += shape(n, 7, 'none', 2);
        h += shape(n, 0, '#ffffff', 2.6);
        if (n.dead) h += ln(n.x - 30, n.y - 30, n.x + 30, n.y + 30, 2.4) + ln(n.x + 30, n.y - 30, n.x - 30, n.y + 30, 2.4);
        if (String(n.age == null ? '' : n.age).trim() !== '') h += '<text x="' + n.x + '" y="' + (n.y + 6) + '" text-anchor="middle" font-size="17" font-weight="800" fill="' + INK + '" font-family="' + FONT + '">' + esc(n.age) + '</text>';
        h += textBlock(n.x, n.y + 55, lines(n.label, 12, 2), 14, 700, 'middle', INK, true);
      }
      if (on || from) { var r = rad(n) + 11; h += '<circle cx="' + n.x + '" cy="' + n.y + '" r="' + r + '" fill="none" stroke="' + (from ? RED : GOLD) + '" stroke-width="3" stroke-dasharray="' + (from ? '' : '7 5') + '"/>'; }
      return h + '</g>';
    }
    function legend() {
      var used = {}; st.edges.forEach(function (e) { used[e.type] = 1; });
      var types = cfg.edges.filter(function (k) { return used[k]; }); if (!types.length) return '';
      var h = '', y0 = 612 - types.length * 22, rtl = lang() === 'ar', W = 270;
      h += '<rect x="12" y="' + (y0 - 14) + '" width="' + W + '" height="' + (types.length * 22 + 10) + '" fill="#ffffff" opacity=".86" stroke="#d9d2c3"/>';
      types.forEach(function (k, i) {
        var y = y0 + i * 22 + 2, x1 = rtl ? W - 56 : 24;
        h += edgeSvg(k, { x1: x1, y1: y, x2: x1 + 60, y2: y, ux: 1, uy: 0, len: 60 }) + '<text x="' + (rtl ? W - 66 : 96) + '" y="' + (y + 4) + '" text-anchor="' + (rtl ? 'end' : 'start') + '" font-size="12.5" font-weight="700" fill="' + INK + '" font-family="' + FONT + '">' + esc(t('tk.e.' + k)) + '</text>';
      });
      return h;
    }
    function markup(exp) {
      var h = '<rect width="1000" height="620" fill="' + PAPER + '"/>';
      st.edges.forEach(function (e) {
        var g = geom(e); if (!g) return; var on = !exp && sel && sel.k === 'e' && sel.id === e.id;
        h += '<g data-eid="' + e.id + '" style="cursor:pointer">' + (on ? ln(g.x1, g.y1, g.x2, g.y2, 14, GOLD, 'opacity=".45"') : '') + edgeSvg(e.type, g) + ln(g.x1, g.y1, g.x2, g.y2, 18, 'transparent', 'pointer-events="stroke"') + '</g>';
      });
      st.nodes.forEach(function (n) { h += nodeSvg(n, exp); });
      return h + legend();
    }
    function draw() { svg.innerHTML = markup(false); els.hint.hidden = tool !== 'link'; }
    function svgString() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" width="2000" height="1240" font-family="' + FONT.replace(/"/g, "'") + '">' + markup(true) + '</svg>'; }

    /* ----- panneau latéral : inspecteur + critères ----- */
    function inspector() {
      var box = els.insp, n = sel && sel.k === 'n' ? node(sel.id) : null, e = sel && sel.k === 'e' ? edge(sel.id) : null, h = '';
      if (n) {
        h = '<h4>' + SWS.icon('edit') + esc(t('tk.i.node')) + '</h4><div class="tk-f"><label>' + esc(t('tk.i.label')) + '</label><input class="tk-in" data-f="label" maxlength="40" value="' + esc(n.label || '') + '"></div>';
        if (cfg.mode === 'geno') {
          h += '<div class="tk-f"><label>' + esc(t('tk.i.type')) + '</label><select class="tk-in" data-f="type"><option value="m"' + (n.type === 'm' ? ' selected' : '') + '>' + esc(t('tk.add.m')) + '</option><option value="f"' + (n.type === 'f' ? ' selected' : '') + '>' + esc(t('tk.add.f')) + '</option><option value="u"' + (n.type === 'u' ? ' selected' : '') + '>' + esc(t('tk.add.u')) + '</option></select></div>' +
            '<div class="tk-f"><label>' + esc(t('tk.i.age')) + '</label><input class="tk-in" data-f="age" inputmode="numeric" maxlength="3" value="' + esc(n.age == null ? '' : n.age) + '"></div>' +
            '<label class="tk-chk"><input type="checkbox" data-f="dead"' + (n.dead ? ' checked' : '') + '> ' + esc(t('tk.i.dead')) + '</label><label class="tk-chk"><input type="checkbox" data-f="index"' + (n.index ? ' checked' : '') + '> ' + esc(t('tk.i.index')) + '</label>';
        } else if (n.type === 'sys') {
          h += '<div class="tk-f"><label>' + esc(t('tk.cat')) + '</label><select class="tk-in" data-f="cat">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '"' + (n.cat === k ? ' selected' : '') + '>' + esc(L3(CATS[k])) + '</option>'; }).join('') + '</select></div>';
        }
        h += '<button type="button" class="btn btn--ghost btn--sm" data-act="del">' + SWS.icon('trash') + ' ' + esc(t('tk.i.del')) + '</button>';
      } else if (e) {
        h = '<h4>' + SWS.icon('route') + esc(t('tk.i.edge')) + '</h4><div class="tk-f"><label>' + esc(t('tk.etype')) + '</label><select class="tk-in" data-f="etype">' + cfg.edges.map(function (k) { return '<option value="' + k + '"' + (e.type === k ? ' selected' : '') + '>' + esc(t('tk.e.' + k)) + '</option>'; }).join('') + '</select></div>' +
          '<div class="tk-btn-row"><button type="button" class="btn btn--ghost btn--sm" data-act="swap">' + SWS.icon('rotate') + ' ' + esc(t('tk.i.swap')) + '</button><button type="button" class="btn btn--ghost btn--sm" data-act="del">' + SWS.icon('trash') + ' ' + esc(t('tk.i.del')) + '</button></div>';
      } else h = '<h4>' + SWS.icon('info') + esc(t('tk.i.node')) + '</h4><p>' + esc(t('tk.hint.' + cfg.mode)) + '</p>';
      box.innerHTML = h;
    }
    function checks() { els.chk.innerHTML = checkPanel(cfg.mode, cfg.check(st), cfg.min); }
    function after(redrawInspector) { save(); draw(); if (redrawInspector) inspector(); checks(); }
    function select(k, id) { sel = k ? { k: k, id: id } : null; draw(); inspector(); }

    function addNode(type) {
      push(); var i = st.nodes.length, n;
      if (cfg.mode === 'geno') n = { id: nid('n'), type: type, label: '', age: '', x: 120 + (i % 8) * 110, y: 90 + Math.floor(i / 8) * 150 };
      else { var sys = st.nodes.filter(function (x) { return x.type === 'sys'; }).length, a = -Math.PI / 2 + sys * 0.9, c = st.nodes.filter(function (x) { return x.type === 'fam'; })[0] || { x: 500, y: 310 };
        n = { id: nid('n'), type: 'sys', cat: els.cat ? els.cat.value : 'edu', label: t('tk.eco.new') + ' ' + (sys + 1), x: Math.round((c.x + Math.cos(a) * 250) / 10) * 10, y: Math.round((c.y + Math.sin(a) * 215) / 10) * 10 }; }
      n.x = Math.max(40, Math.min(960, n.x)); n.y = Math.max(40, Math.min(580, n.y)); st.nodes.push(n); sel = { k: 'n', id: n.id }; after(true);
    }
    function addEdge(a, b, type) {
      var ex2 = null; st.edges.forEach(function (e) { if (((e.a === a && e.b === b) || (e.a === b && e.b === a)) && ((e.type === 'child') === (type === 'child'))) ex2 = e; });
      push(); if (ex2) { ex2.type = type; if (type === 'child' || type === 'flow') { ex2.a = a; ex2.b = b; } sel = { k: 'e', id: ex2.id }; } else { var e = { id: nid('e'), a: a, b: b, type: type }; st.edges.push(e); sel = { k: 'e', id: e.id }; }
      after(true);
    }
    function remove() {
      if (!sel) return; push();
      if (sel.k === 'n') { st.edges = st.edges.filter(function (e) { return e.a !== sel.id && e.b !== sel.id; }); st.nodes = st.nodes.filter(function (n) { return n.id !== sel.id; }); }
      else st.edges = st.edges.filter(function (e) { return e.id !== sel.id; });
      sel = null; linkFrom = null; after(true);
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 620]; }

    function build() {
      var pal = '';
      if (cfg.mode === 'geno') pal = ['m', 'f', 'u'].map(function (k) {
        var sh = k === 'm' ? '<rect x="3" y="3" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"/>' : k === 'f' ? '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/>' : '<polygon points="12,2 22,12 12,22 2,12" fill="none" stroke="currentColor" stroke-width="2"/>';
        return '<button type="button" class="tk-pal" data-add="' + k + '" data-sfx="soft"><svg viewBox="0 0 24 24" aria-hidden="true">' + sh + '</svg>' + esc(t('tk.add.' + k)) + '</button>';
      }).join('');
      else pal = '<select data-role="cat" aria-label="' + esc(t('tk.cat')) + '">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + esc(L3(CATS[k])) + '</option>'; }).join('') + '</select><button type="button" class="tk-pal" data-add="sys" data-sfx="soft">' + SWS.icon('plus') + esc(t('tk.add.sys')) + '</button>';
      host.innerHTML = '<div class="tk-bar" role="toolbar">' + pal + '<span class="sep"></span><button type="button" class="tk-pal" data-act="link" aria-pressed="' + (tool === 'link') + '" data-sfx="soft">' + SWS.icon('route') + esc(t('tk.link')) + '</button>' +
        '<select data-role="etype" aria-label="' + esc(t('tk.etype')) + '">' + cfg.edges.map(function (k) { return '<option value="' + k + '"' + (k === linkType ? ' selected' : '') + '>' + esc(t('tk.e.' + k)) + '</option>'; }).join('') + '</select><span class="sep"></span>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="undo" data-sfx="soft">' + SWS.icon('rotate') + ' ' + esc(t('tk.undo')) + '</button><button type="button" class="btn btn--ghost btn--sm" data-act="example" data-sfx="soft">' + SWS.icon('wand') + ' ' + esc(t('tk.example')) + '</button>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-act="clear" data-sfx="soft">' + SWS.icon('trash') + ' ' + esc(t('tk.clear')) + '</button><span class="sep"></span><button type="button" class="btn btn--ghost btn--sm" data-act="svg" data-sfx="soft">' + SWS.icon('download') + ' SVG</button><button type="button" class="btn btn--ghost btn--sm" data-act="png" data-sfx="soft">' + SWS.icon('download') + ' PNG</button></div>' +
        '<div class="tk-canvas"><svg class="tk-svg" tabindex="0" viewBox="0 0 1000 620" role="img" aria-label="' + esc(t('tk.tab.' + cfg.mode)) + '"></svg><span class="tk-modehint" hidden>' + esc(t('tk.linkon')) + '</span></div>' +
        '<aside class="tk-side"><div class="tk-box" data-role="insp"></div><div class="tk-box" data-role="chk"></div></aside>';
      svg = $('.tk-svg', host); els = { insp: $('[data-role=insp]', host), chk: $('[data-role=chk]', host), hint: $('.tk-modehint', host), cat: $('[data-role=cat]', host), etype: $('[data-role=etype]', host) };
      svg.addEventListener('pointerdown', function (ev) {
        var nEl = ev.target.closest('[data-nid]'), eEl = ev.target.closest('[data-eid]');
        if (nEl) {
          var id = nEl.getAttribute('data-nid');
          if (tool === 'link') { if (!linkFrom) { linkFrom = id; draw(); } else if (linkFrom !== id) { var a = linkFrom; linkFrom = null; addEdge(a, id, linkType); } else { linkFrom = null; draw(); } return; }
          select('n', id); var p = pt(ev), n = node(id); drag = { id: id, dx: n.x - p[0], dy: n.y - p[1], moved: false, snap: snap() };
          try { svg.setPointerCapture(ev.pointerId); } catch (x) { /* ok */ } ev.preventDefault();
        } else if (eEl) select('e', eEl.getAttribute('data-eid')); else { linkFrom = null; select(null); }
      });
      svg.addEventListener('pointermove', function (ev) {
        if (!drag) return; var p = pt(ev), n = node(drag.id); if (!n) return;
        var nx = Math.max(36, Math.min(964, Math.round((p[0] + drag.dx) / 10) * 10)), ny = Math.max(36, Math.min(584, Math.round((p[1] + drag.dy) / 10) * 10));
        if (nx === n.x && ny === n.y) return; if (!drag.moved) { drag.moved = true; hist.push(drag.snap); } n.x = nx; n.y = ny; draw();
      });
      function end() { if (drag && drag.moved) { save(); checks(); } drag = null; }
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (ev) { if ((ev.key === 'Delete' || ev.key === 'Backspace') && sel) { ev.preventDefault(); remove(); } });
      els.etype.addEventListener('change', function () { linkType = els.etype.value; });
      draw(); inspector(); checks();
    }
    function resetArm() { armed = null; $$('[data-act=clear],[data-act=example]', host).forEach(function (b) { var k = b.getAttribute('data-act'); b.innerHTML = SWS.icon(k === 'clear' ? 'trash' : 'wand') + ' ' + esc(t(k === 'clear' ? 'tk.clear' : 'tk.example')); }); }
    function blank() { return cfg.mode === 'eco' ? (st.nodes.length <= 1 && !st.edges.length) : !st.nodes.length; }
    function confirmed(act, btn) { if (blank()) return true; if (armed === act) { resetArm(); return true; } resetArm(); armed = act; btn.textContent = t('tk.sure'); setTimeout(function () { if (armed === act) resetArm(); }, 3000); return false; }
    function onClick(ev) {
      var b = ev.target.closest('button'); if (!b || !host.contains(b)) return;
      var add = b.getAttribute('data-add'), act = b.getAttribute('data-act');
      if (add) return addNode(add);
      if (act === 'link') { tool = tool === 'link' ? 'select' : 'link'; linkFrom = null; b.setAttribute('aria-pressed', tool === 'link'); draw(); }
      else if (act === 'undo') { if (!hist.length) return; st = JSON.parse(hist.pop()); if (sel && !(sel.k === 'n' ? node(sel.id) : edge(sel.id))) sel = null; linkFrom = null; after(true); }
      else if (act === 'example') { if (confirmed('example', b)) { push(); st = cfg.example(); sel = null; uid = 100; after(true); } }
      else if (act === 'clear') { if (confirmed('clear', b)) { push(); st = cfg.blank(); sel = null; uid = 0; after(true); } }
      else if (act === 'del') remove();
      else if (act === 'swap') { var e = sel && edge(sel.id); if (e) { push(); var a = e.a; e.a = e.b; e.b = a; after(true); } }
      else if (act === 'svg') download(cfg.mode + '.svg', new Blob([svgString()], { type: 'image/svg+xml' }));
      else if (act === 'png') { var img = new Image(); img.onload = function () { var c = document.createElement('canvas'); c.width = 2000; c.height = 1240; c.getContext('2d').drawImage(img, 0, 0, 2000, 1240); c.toBlob(function (bl) { if (bl) download(cfg.mode + '.png', bl); }, 'image/png'); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString()); }
      else if (act === 'validate') { var chk = cfg.check(st); if (chk.ok >= cfg.min) award('tool_' + cfg.mode, 'tk.m.' + cfg.mode, chk, cfg.obs(chk)); }
    }
    function onInput(ev) {
      var fld = ev.target.getAttribute && ev.target.getAttribute('data-f'); if (!fld || !sel || sel.k !== 'n') return; var n = node(sel.id); if (!n) return;
      if (fld !== 'label' && fld !== 'age') return; if (!dirty) { push(); dirty = true; }
      n[fld] = fld === 'age' ? ev.target.value.replace(/[^\d]/g, '').slice(0, 3) : ev.target.value; if (fld === 'age' && ev.target.value !== n.age) ev.target.value = n.age; save(); draw(); checks();
    }
    function onChange(ev) {
      var fld = ev.target.getAttribute && ev.target.getAttribute('data-f'); if (!fld || !sel) return;
      if (fld === 'etype') { var e = edge(sel.id); if (e) { push(); e.type = ev.target.value; after(false); } return; }
      var n = sel.k === 'n' ? node(sel.id) : null; if (!n) return;
      if (fld === 'type' || fld === 'cat') { push(); n[fld] = ev.target.value; after(false); }
      else if (fld === 'dead') { push(); n.dead = ev.target.checked; after(false); }
      else if (fld === 'index') { push(); st.nodes.forEach(function (x) { x.index = false; }); n.index = ev.target.checked; after(false); }
    }
    host.addEventListener('click', onClick); host.addEventListener('input', onInput); host.addEventListener('change', onChange); host.addEventListener('focusout', function () { dirty = false; });
    build();
    return { rebuild: build, state: function () { return st; } };
  }

  var geno = Editor($('#edGeno'), { mode: 'geno', key: 'geno', min: 4, edges: ['marriage', 'union', 'divorce', 'child', 'close', 'conflict', 'distant', 'cutoff'], blank: function () { return { nodes: [], edges: [] }; }, example: exampleGeno, check: T.genogramCheck,
    obs: function (c) { var w = c.score >= 100 ? 3 : 2; return [{ b: 'assessment', w: w }, { b: 'communication', w: 1 }, { b: 'ethics', w: 1 }]; } });
  var eco = Editor($('#edEco'), { mode: 'eco', key: 'eco', min: 4, edges: ['strong', 'weak', 'stress', 'flow'], blank: function () { return { nodes: [{ id: 'n1', x: 500, y: 310, type: 'fam', label: t('tk.eco.family') }], edges: [] }; }, example: exampleEco, check: T.ecomapCheck,
    obs: function (c) { var w = c.score >= 100 ? 3 : 2; return [{ b: 'assessment', w: w }, { b: 'coordination', w: w }, { b: 'communication', w: 1 }]; } });

  /* =================== ARBRE À PROBLÈMES =================== */
  var tree = store('tree') || { problem: '', goal: '', causes: [{ t: '', o: '' }, { t: '', o: '' }, { t: '', o: '' }], effects: [{ t: '', o: '' }, { t: '', o: '' }] }, trView = 'p';
  function exampleTree() { return { problem: ex('طفل في التاسعة ينقطع عن الدراسة', 'Un enfant de 9 ans quitte l’école', 'A 9-year-old stops attending school'), goal: ex('الطفل متمدرس بانتظام ويتابع تعلّمه', 'L’enfant est scolarisé régulièrement et progresse', 'The child attends school regularly and keeps learning'),
    causes: [{ t: ex('دخل الأسرة غير كافٍ لمصاريف الدراسة', 'Revenus insuffisants pour les frais de scolarité', 'Household income too low for schooling costs'), o: ex('دخل مستقر يغطي المصاريف', 'Revenus stables couvrant les frais', 'Stable income covering costs') }, { t: ex('الأم تجهل مسطرة الدعم المدرسي', 'La mère ignore les aides à la scolarité', 'The mother does not know the school-aid procedures'), o: ex('الأم على علم بالدعم وتستفيد منه', 'La mère connaît et obtient les aides', 'The mother knows and receives the aid') }, { t: ex('تعثّر دراسي لم يُعالَج مبكراً', 'Difficultés scolaires non repérées tôt', 'Learning difficulties not spotted early'), o: ex('دعم تربوي مبكر في المدرسة', 'Soutien éducatif précoce à l’école', 'Early educational support at school') }],
    effects: [{ t: ex('عزلة الطفل وتراجع ثقته بنفسه', 'Isolement et perte de confiance de l’enfant', 'Child’s isolation and loss of confidence'), o: ex('الطفل مندمج وواثق من نفسه', 'Enfant intégré et confiant', 'Child is included and confident') }, { t: ex('خطر عمالة الأطفال', 'Risque de travail des enfants', 'Risk of child labour'), o: ex('الطفل محميّ من العمل المبكر', 'Enfant protégé du travail précoce', 'Child protected from early work') }] }; }
  function saveTree() { store('tree', tree); }
  function trRows(key, ph) {
    return tree[key].map(function (r, i) { return '<div class="tk-row"><textarea class="tk-in" rows="2" data-k="' + key + '" data-i="' + i + '" data-c="t" maxlength="140" placeholder="' + esc(ph) + '">' + esc(r.t) + '</textarea><textarea class="tk-in" rows="2" data-k="' + key + '" data-i="' + i + '" data-c="o" maxlength="140">' + esc(r.o) + '</textarea><button type="button" class="tk-x" data-del="' + key + ':' + i + '" aria-label="' + esc(t('tk.i.del')) + '">' + SWS.icon('x') + '</button></div>'; }).join('');
  }
  function trBuild() {
    var box = $('#trForm');
    box.innerHTML = '<div class="tk-box"><div class="tk-f"><label>' + esc(t('tk.t.problem')) + '</label><textarea class="tk-in" rows="2" data-k="problem" maxlength="140" placeholder="' + esc(t('tk.t.problem.ph')) + '">' + esc(tree.problem) + '</textarea></div>' +
      '<div class="tk-f"><label>' + esc(t('tk.t.goal')) + '</label><textarea class="tk-in" rows="2" data-k="goal" maxlength="140" placeholder="' + esc(t('tk.t.goal.ph')) + '">' + esc(tree.goal) + '</textarea></div></div>' +
      ['causes', 'effects'].map(function (k) { return '<div class="tk-box"><h4>' + SWS.icon(k === 'causes' ? 'route' : 'chart') + esc(t('tk.t.' + k)) + '</h4><div class="tk-colh"><span>' + esc(t('tk.t.neg')) + '</span><span>' + esc(t('tk.t.pos')) + '</span><i></i></div><div class="tk-rows">' + trRows(k, '') + '</div><button type="button" class="btn btn--ghost btn--sm" data-add="' + k + '">' + SWS.icon('plus') + ' ' + esc(t('tk.t.add.' + (k === 'causes' ? 'cause' : 'effect'))) + '</button></div>'; }).join('') +
      '<div class="tk-box" id="trChk"></div><div class="tk-btn-row"><button type="button" class="btn btn--ghost btn--sm" data-act="example">' + SWS.icon('wand') + ' ' + esc(t('tk.example')) + '</button><button type="button" class="btn btn--ghost btn--sm" data-act="clear">' + SWS.icon('trash') + ' ' + esc(t('tk.clear')) + '</button></div>';
    trChecks(); trDraw();
  }
  function trChecks() { var c = T.treeCheck(tree); $('#trChk').innerHTML = checkPanel('tree', c, 4); }
  function trBox(x, y, w, h, arr, fill, col, size) {
    var l = T.wrap(arr, Math.max(10, Math.floor(w / (size * 0.52))), 4), y0 = y + h / 2 - (l.length - 1) * (size + 3) / 2 + size * 0.34;
    return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + h + '" rx="8" fill="' + fill + '" stroke="' + INK + '" stroke-width="2"/><text text-anchor="middle" font-size="' + size + '" font-weight="700" fill="' + col + '" font-family="' + FONT + '">' + l.map(function (s, i) { return '<tspan x="' + f1(x + w / 2) + '" y="' + f1(y0 + i * (size + 3)) + '">' + esc(s) + '</tspan>'; }).join('') + '</text>';
  }
  function f1(n) { return Math.round(n * 10) / 10; }
  function trMarkup(exp) {
    var obj = trView === 'o', eff = tree.effects.filter(function (r) { return String(r.t).trim(); }), cau = tree.causes.filter(function (r) { return String(r.t).trim(); });
    var cText = function (r) { return obj ? (r.o || '…') : r.t; };
    var h = '<rect width="1000" height="620" fill="' + PAPER + '"/>', ph = obj ? tree.goal : tree.problem, mid = { x: 300, y: 262, w: 400, h: 92 };
    h += '<text x="500" y="26" text-anchor="middle" font-size="13" font-weight="800" fill="#8a8170" font-family="' + FONT + '">' + esc(obj ? t('tk.t.ends') : t('tk.t.effects')) + '</text><text x="500" y="604" text-anchor="middle" font-size="13" font-weight="800" fill="#8a8170" font-family="' + FONT + '">' + esc(obj ? t('tk.t.means') : t('tk.t.causes')) + '</text>';
    var row = function (arr, y, up) {
      var n = arr.length || 1, gap = 14, w = Math.min(230, (940 - gap * (n - 1)) / n), x0 = 500 - (n * w + (n - 1) * gap) / 2, out = '';
      arr.forEach(function (r, i) {
        var x = x0 + i * (w + gap), cx = x + w / 2, y1 = up ? y + 84 : y, y2 = up ? mid.y : mid.y + mid.h;
        var tx = Math.max(mid.x + 40, Math.min(mid.x + mid.w - 40, cx));
        out += '<line x1="' + f1(cx) + '" y1="' + y1 + '" x2="' + f1(tx) + '" y2="' + y2 + '" stroke="' + INK + '" stroke-width="2" ' + (obj ? 'stroke-dasharray="7 5"' : '') + '/>' + trBox(x, y, w, 84, cText(r), obj ? '#d9eedd' : '#f3d9d6', INK, 13.5);
      });
      return out;
    };
    h += row(eff.length ? eff : [{ t: '…', o: '…' }], 46, true).replace(/<rect/g, '<rect').replace(/y2="262"/g, 'y2="262"');
    h += row(cau.length ? cau : [{ t: '…', o: '…' }], 460, false);
    h += trBox(mid.x, mid.y, mid.w, mid.h, ph || '…', obj ? '#2f7d4f' : '#8e0f15', '#ffffff', 17);
    return h;
  }
  function trDraw() { var s = $('#trSvgEl'); if (s) s.innerHTML = trMarkup(false); }
  function trSvgString() { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" width="2000" height="1240">' + trMarkup(true) + '</svg>'; }
  var trSave = debounce(function () { saveTree(); trChecks(); }, 250);
  var trHost = $('#trForm');
  trHost.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute('data-k'); if (!k) return;
    if (k === 'problem' || k === 'goal') tree[k] = ev.target.value; else { var r = tree[k][+ev.target.getAttribute('data-i')]; if (r) r[ev.target.getAttribute('data-c')] = ev.target.value; }
    trDraw(); trSave();
  });
  trHost.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var add = b.getAttribute('data-add'), del = b.getAttribute('data-del'), act = b.getAttribute('data-act');
    if (add) { if (tree[add].length < 6) { tree[add].push({ t: '', o: '' }); saveTree(); trBuild(); } }
    else if (del) { var p = del.split(':'); if (tree[p[0]].length > 1) { tree[p[0]].splice(+p[1], 1); saveTree(); trBuild(); } }
    else if (act === 'example') { tree = exampleTree(); saveTree(); trBuild(); }
    else if (act === 'clear') { tree = { problem: '', goal: '', causes: [{ t: '', o: '' }, { t: '', o: '' }, { t: '', o: '' }], effects: [{ t: '', o: '' }, { t: '', o: '' }] }; saveTree(); trBuild(); }
    else if (act === 'validate') { var c = T.treeCheck(tree); if (c.ok >= 4) award('tool_tree', 'tk.m.tree', c, [{ b: 'planning', w: c.score >= 100 ? 3 : 2 }, { b: 'problemsolving', w: c.score >= 100 ? 3 : 2 }, { b: 'assessment', w: 1 }]); }
  });
  $('#trView').addEventListener('click', function (ev) { var b = ev.target.closest('button[data-v]'); if (!b) return; trView = b.getAttribute('data-v'); $$('#trView button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); trDraw(); });
  $('#trSvg').addEventListener('click', function () { download('problem-tree.svg', new Blob([trSvgString()], { type: 'image/svg+xml' })); });
  $('#trPng').addEventListener('click', function () { var img = new Image(); img.onload = function () { var c = document.createElement('canvas'); c.width = 2000; c.height = 1240; c.getContext('2d').drawImage(img, 0, 0, 2000, 1240); c.toBlob(function (b) { if (b) download('problem-tree.png', b); }); }; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(trSvgString()); });

  /* =================== RAPPORT SOCIAL =================== */
  var SEC = [['reason', 3], ['family', 5], ['housing', 3], ['health', 3], ['strengths', 3], ['needs', 3], ['analysis', 4], ['reco', 3]];
  var rep = store('report') || { code: '', date: today(), author: '', inst: '', reason: '', family: '', housing: '', health: '', strengths: '', needs: '', analysis: '', reco: '', plan: [{ o: '', a: '', w: '', d: '' }, { o: '', a: '', w: '', d: '' }] };
  if (!rep.plan || !rep.plan.length) rep.plan = [{ o: '', a: '', w: '', d: '' }];
  var saveRep = debounce(function () { store('report', rep); }, 300);
  function planRows() {
    return rep.plan.map(function (p, i) { return '<div class="tk-prow">' + ['o', 'a', 'w', 'd'].map(function (c) { return '<textarea class="tk-in" rows="2" data-p="' + i + '" data-c="' + c + '" maxlength="160" placeholder="' + esc(t('tk.r.p' + c)) + '">' + esc(p[c]) + '</textarea>'; }).join('') + '<button type="button" class="tk-x" data-pdel="' + i + '" aria-label="' + esc(t('tk.i.del')) + '">' + SWS.icon('x') + '</button></div>'; }).join('');
  }
  function rpBuild() {
    var h = '<div class="tk-box"><h4>' + SWS.icon('id') + esc(t('tk.r.meta')) + '</h4><div class="tk-grid2">' +
      [['code', 'tk.r.code'], ['date', 'tk.r.date'], ['author', 'tk.r.author'], ['inst', 'tk.r.inst']].map(function (a) { return '<div class="tk-f"><label>' + esc(t(a[1])) + '</label><input class="tk-in" data-r="' + a[0] + '" ' + (a[0] === 'date' ? 'type="date" ' : '') + 'maxlength="60" value="' + esc(rep[a[0]] || '') + '"></div>'; }).join('') + '</div>' +
      '<div class="tk-btn-row"><button type="button" class="btn btn--ghost btn--sm" data-ins="visit">' + SWS.icon('home') + ' ' + esc(t('tk.r.ins.visit')) + '</button><button type="button" class="btn btn--ghost btn--sm" data-ins="geno">' + SWS.icon('users') + ' ' + esc(t('tk.r.ins.geno')) + '</button><button type="button" class="btn btn--ghost btn--sm" data-ins="eco">' + SWS.icon('network') + ' ' + esc(t('tk.r.ins.eco')) + '</button><button type="button" class="btn btn--ghost btn--sm" data-ins="tree">' + SWS.icon('route') + ' ' + esc(t('tk.r.ins.tree')) + '</button></div></div>';
    SEC.forEach(function (s) { h += '<div class="tk-box"><div class="tk-f" style="margin:0"><label>' + esc(t('tk.r.' + s[0])) + '</label><textarea class="tk-in" rows="' + s[1] + '" data-r="' + s[0] + '" placeholder="' + esc(t('tk.r.ph')) + '">' + esc(rep[s[0]] || '') + '</textarea></div></div>'; if (s[0] === 'analysis') h += '<div class="tk-box"><h4>' + SWS.icon('list') + esc(t('tk.r.plan')) + '</h4><div class="tk-plan" id="rpPlan">' + planRows() + '</div><button type="button" class="btn btn--ghost btn--sm" data-act="padd">' + SWS.icon('plus') + ' ' + esc(t('tk.r.add')) + '</button></div>'; });
    h += '<div class="tk-box" id="rpLint"></div><div class="tk-box" id="rpChk"></div><div class="tk-btn-row"><button type="button" class="btn btn--ghost btn--sm" data-act="rclear">' + SWS.icon('trash') + ' ' + esc(t('tk.clear')) + '</button></div>';
    $('#rpForm').innerHTML = h; rpRefresh();
  }
  function rpText() {
    var s = t('tk.r.title') + '\n' + t('tk.r.code') + ': ' + (rep.code || '—') + ' · ' + t('tk.r.date') + ': ' + (rep.date || '—') + '\n' + t('tk.r.author') + ': ' + (rep.author || '—') + ' · ' + t('tk.r.inst') + ': ' + (rep.inst || '—') + '\n';
    SEC.forEach(function (x) { s += '\n' + t('tk.r.' + x[0]).toUpperCase() + '\n' + (rep[x[0]] || '—') + '\n'; if (x[0] === 'analysis') { s += '\n' + t('tk.r.plan').toUpperCase() + '\n'; rep.plan.forEach(function (p, i) { if (p.o || p.a) s += (i + 1) + '. ' + [p.o, p.a, p.w, p.d].filter(Boolean).join(' | ') + '\n'; }); } });
    return s + '\n' + t('tk.r.conf');
  }
  function rpHtml(forDoc) {
    var e = function (v) { return v ? esc(v) : '<span class="empty">' + esc(t('tk.r.empty')) + '</span>'; }, h = '<h1>' + esc(t('tk.r.title')) + '</h1><div class="meta"><div><b>' + esc(t('tk.r.code')) + ':</b> ' + e(rep.code) + '</div><div><b>' + esc(t('tk.r.date')) + ':</b> ' + e(rep.date) + '</div><div><b>' + esc(t('tk.r.author')) + ':</b> ' + e(rep.author) + '</div><div><b>' + esc(t('tk.r.inst')) + ':</b> ' + e(rep.inst) + '</div></div>';
    SEC.forEach(function (x) {
      h += '<h2>' + esc(t('tk.r.' + x[0])) + '</h2><p>' + e(rep[x[0]]) + '</p>';
      if (x[0] === 'analysis') { var rows = rep.plan.filter(function (p) { return p.o || p.a; }); h += '<h2>' + esc(t('tk.r.plan')) + '</h2>' + (rows.length ? '<table><tr><th>' + esc(t('tk.r.po')) + '</th><th>' + esc(t('tk.r.pa')) + '</th><th>' + esc(t('tk.r.pw')) + '</th><th>' + esc(t('tk.r.pd')) + '</th></tr>' + rows.map(function (p) { return '<tr><td>' + esc(p.o) + '</td><td>' + esc(p.a) + '</td><td>' + esc(p.w) + '</td><td>' + esc(p.d) + '</td></tr>'; }).join('') + '</table>' : '<p>' + e('') + '</p>'); }
    });
    return h + '<div class="conf">' + esc(t('tk.r.conf')) + '</div>';
  }
  function rpRefresh() {
    var paper = $('#rpPaper'); paper.setAttribute('dir', lang() === 'ar' ? 'rtl' : 'ltr'); paper.innerHTML = rpHtml(false);
    var c = T.reportCheck(rep), w = '<h4>' + SWS.icon('lock') + esc(t('tk.r.lint.h')) + '</h4>';
    w += c.warns.length ? c.warns.map(function (x) { return '<div class="tk-warn">' + SWS.icon('alert') + '<span><b dir="auto">' + esc(x.m) + '</b> — ' + esc(t('tk.l.' + x.k)) + '</span></div>'; }).join('') : '<div class="tk-warn good">' + SWS.icon('check') + '<span>' + esc(t('tk.r.lint.ok')) + '</span></div>';
    $('#rpLint').innerHTML = w; $('#rpChk').innerHTML = checkPanel('rep', c, 4);
  }
  var rpHost = $('#rpForm');
  rpHost.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute('data-r'), p = ev.target.getAttribute('data-p');
    if (k) rep[k] = ev.target.value; else if (p != null) rep.plan[+p][ev.target.getAttribute('data-c')] = ev.target.value; else return;
    saveRep(); rpRefreshSoon();
  });
  var rpRefreshSoon = debounce(rpRefresh, 200);
  rpHost.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return; var ins = b.getAttribute('data-ins'), act = b.getAttribute('data-act'), pdel = b.getAttribute('data-pdel');
    if (ins === 'visit') { insertVisit(true); return; }
    if (ins) {
      var txt = ins === 'tree' ? T.treeText(tree, lang()) : T.diagramText((ins === 'geno' ? geno : eco).state(), lang()), key = ins === 'tree' ? 'analysis' : ins === 'geno' ? 'family' : 'housing';
      if (!txt.trim()) return; if ((rep[key] || '').indexOf(txt) < 0) rep[key] = ((rep[key] || '').trim() ? rep[key].trim() + '\n\n' : '') + txt; store('report', rep); rpBuild();
    } else if (act === 'padd') { if (rep.plan.length < 8) { rep.plan.push({ o: '', a: '', w: '', d: '' }); store('report', rep); rpBuild(); } }
    else if (pdel != null) { if (rep.plan.length > 1) { rep.plan.splice(+pdel, 1); store('report', rep); rpBuild(); } }
    else if (act === 'rclear') { rep = { code: '', date: today(), author: '', inst: '', reason: '', family: '', housing: '', health: '', strengths: '', needs: '', analysis: '', reco: '', plan: [{ o: '', a: '', w: '', d: '' }, { o: '', a: '', w: '', d: '' }] }; store('report', rep); rpBuild(); }
    else if (act === 'validate') { var c = T.reportCheck(rep); if (c.ok >= 4) { var w = c.score >= 100 ? 3 : 2; award('tool_rep', 'tk.m.rep', c, [{ b: 'communication', w: w }, { b: 'planning', w: 1 }, { b: c.items[4].ok ? 'confidentiality' : 'ethics', w: c.items[4].ok ? 2 : -1 }]); } }
  });
  $('#rpCopy').addEventListener('click', function () {
    var s = rpText(), done = function () { SWS.ui.toast({ icon: 'clipboard', title: t('tk.r.copied') }); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(done, function () { fallbackCopy(s); done(); }); else { fallbackCopy(s); done(); }
  });
  function fallbackCopy(s) { var ta = document.createElement('textarea'); ta.value = s; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { /* ignoré */ } ta.remove(); }
  $('#rpPrint').addEventListener('click', function () { window.print(); });
  $('#rpDoc').addEventListener('click', function () {
    var css = 'body{font-family:Arial,Tahoma,sans-serif;font-size:12pt;line-height:1.7}h1{text-align:center;font-size:18pt}h2{font-size:13pt;color:#8e0f15;border-bottom:2px solid #b3202a}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:4px 6px}.conf{margin-top:18pt;font-size:9pt;text-align:center;border-top:1px dashed #777}.meta div{display:inline-block;width:48%}p{white-space:pre-wrap}';
    var html = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + esc(t('tk.r.title')) + '</title><style>' + css + '</style></head><body dir="' + (lang() === 'ar' ? 'rtl' : 'ltr') + '">' + rpHtml(true) + '</body></html>';
    download('social-report.doc', new Blob(['﻿', html], { type: 'application/msword' }));
  });

  /* =================== ONGLETS + LANGUE =================== */
  function tab(id) {
    $$('.tk-tab').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === id ? 'true' : 'false'); });
    ['geno', 'eco', 'tree', 'rep'].forEach(function (k) { $('#tab-' + k).hidden = k !== id; });
    try { history.replaceState(null, '', '#' + id); } catch (e) { /* ok */ }
  }
  $('#tkTabs').addEventListener('click', function (ev) { var b = ev.target.closest('.tk-tab'); if (b) tab(b.getAttribute('data-tab')); });
  /* notes de la visite à domicile (produites par le Skills Lab, stockées localement) */
  function insertVisit(manual) {
    var raw = null; try { raw = JSON.parse(localStorage.getItem('sws.visit.draft') || 'null'); } catch (e) { raw = null; }
    if (!raw || !raw.draft) { if (manual) SWS.ui.toast({ icon: 'info', title: t('tk.r.visit.none') }); return false; }
    var d = raw.draft, add = function (key, txt) { txt = String(txt || '').trim(); if (txt && (rep[key] || '').indexOf(txt) < 0) rep[key] = ((rep[key] || '').trim() ? rep[key].trim() + '\n\n' : '') + txt; };
    ['reason', 'housing', 'health', 'family', 'strengths', 'reco'].forEach(function (k) { add(k, d[k]); });
    (d.plan || []).forEach(function (p) { if (rep.plan.some(function (r) { return r.o === p.o && r.a === p.a; })) return; var free = rep.plan.filter(function (r) { return !String(r.o || '').trim() && !String(r.a || '').trim(); })[0]; if (free) { free.o = p.o; free.a = p.a; free.w = p.w; free.d = p.d; } else if (rep.plan.length < 8) rep.plan.push({ o: p.o, a: p.a, w: p.w, d: p.d }); });
    raw.pending = false; try { localStorage.setItem('sws.visit.draft', JSON.stringify(raw)); } catch (e) { /* ignoré */ }
    store('report', rep); rpBuild(); SWS.ui.toast({ icon: 'check', title: t('tk.r.visit.done') }); return true;
  }
  var h0 = (location.hash || '').slice(1); if (['geno', 'eco', 'tree', 'rep'].indexOf(h0) > -1) tab(h0);
  trBuild(); rpBuild();
  try { var pend = JSON.parse(localStorage.getItem('sws.visit.draft') || 'null'); if (pend && pend.pending) insertVisit(false); } catch (e) { /* ignoré */ }
  SWS.i18n.onChange(function () { geno.rebuild(); eco.rebuild(); trBuild(); rpBuild(); });
})();
