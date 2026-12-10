/* sws-visit.js — logique pure du scénario « Visite à domicile » (aucune dépendance au DOM : testable sous Node).
   Déroulé : 1 préparation · 2 arrivée (3 décisions) · 3 observation · 4 entretien (3 décisions, réponses selon la confiance) · 5 plan d'action.
   Les textes sont des triplets [ar, fr, en]. Le scénario est écrit à la main (arbre de décision), il n'utilise aucun modèle génératif.
   Le brouillon de rapport ne reprend QUE les observations rédigées de façon factuelle et n'utilise que l'initiale du nom (confidentialité). */
(function (root) {
  'use strict';
  var SWS = root.SWS = root.SWS || {};
  var LI = { ar: 0, fr: 1, en: 2 };
  function tx(a, lang) { return a ? a[LI[lang] != null ? LI[lang] : 0] : ''; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------------- 1 · préparation ---------------- */
  var PREP = [
    { id: 'p1', kind: 'good', beh: [['planning', 1]], t: ['أعيد قراءة الملف وموافقته على الزيارة التي أعطاها في المركز', 'Je relis le dossier et son accord pour la visite donné au centre', 'I re-read the file and the consent he gave at the centre for a visit'] },
    { id: 'p2', kind: 'good', beh: [['autonomy', 1]], t: ['أتصل به لتأكيد اليوم والساعة معه', 'Je l’appelle pour confirmer avec lui le jour et l’heure', 'I phone him to confirm the day and time with him'] },
    { id: 'p3', kind: 'good', beh: [['coordination', 1]], t: ['أخبر مسؤول الفريق بوجهتي وساعة عودتي', 'Je préviens mon responsable de ma destination et de mon heure de retour', 'I tell my team lead where I am going and when I will be back'] },
    { id: 'p4', kind: 'good', beh: [['ethics', 1]], t: ['آخذ بطاقة المؤسسة وأمر المهمة', 'J’emporte ma carte professionnelle et l’ordre de mission', 'I take my institution ID and the mission order'] },
    { id: 'p5', kind: 'good', beh: [['planning', 1]], t: ['أُعدّ لائحة الصيدليات القريبة وخيارات التوصيل مع نشرة مختصرة', 'Je prépare la liste des pharmacies proches, les options de livraison et un dépliant', 'I prepare a list of nearby pharmacies, delivery options and a short leaflet'] },
    { id: 'p6', kind: 'bad', beh: [['confidentiality', -2]], t: ['أصطحب الجار الذي بلّغ عنه ليساعدني على إقناعه', 'J’emmène le voisin qui l’a signalé pour m’aider à le convaincre', 'I bring the neighbour who reported him to help persuade him'], why: ['الجار ليس طرفاً في المهمة؛ حضوره يكشف وضعه أمام الآخرين.', 'Le voisin n’a aucun rôle dans la mission ; sa présence expose la personne.', 'The neighbour has no role in the mission; his presence exposes the person.'] },
    { id: 'p7', kind: 'bad', beh: [['autonomy', -2]], t: ['أذهب دون إعلام لأرى «حاله الحقيقي»', 'J’y vais sans prévenir pour voir sa « vraie situation »', 'I turn up unannounced to see his “real situation”'], why: ['الزيارة المفاجئة تنتزع منه حقه في الموافقة والاستعداد.', 'Une visite surprise lui retire le droit de consentir et de se préparer.', 'A surprise visit takes away his right to consent and prepare.'] },
    { id: 'p8', kind: 'bad', beh: [['confidentiality', -2], ['ethics', -1]], t: ['أنوي تصوير الغرف لتوثيق الملف', 'Je prévois de photographier les pièces pour le dossier', 'I plan to photograph the rooms for the file'], why: ['التصوير بلا موافقة صريحة انتهاك للخصوصية؛ الوصف المكتوب يكفي.', 'Photographier sans accord explicite viole l’intimité ; une description écrite suffit.', 'Photographing without explicit consent violates privacy; a written description is enough.'] }
  ];
  function prepScore(ids) {
    ids = ids || []; var good = 0, bad = 0, goodAll = PREP.filter(function (p) { return p.kind === 'good'; }).length;
    PREP.forEach(function (p) { if (ids.indexOf(p.id) < 0) return; if (p.kind === 'good') good++; else bad++; });
    var score = clamp(Math.round(good / goodAll * 100) - bad * 25, 0, 100);
    return { score: score, good: good, bad: bad, missed: PREP.filter(function (p) { return p.kind === 'good' && ids.indexOf(p.id) < 0; }).map(function (p) { return p.id; }), risky: PREP.filter(function (p) { return p.kind === 'bad' && ids.indexOf(p.id) > -1; }).map(function (p) { return p.id; }) };
  }

  /* ---------------- 2 · arrivée ---------------- */
  var DOOR = [
    { id: 'd1', q: ['أنت أمام باب شقته في الطابق الثالث. الباب نصف مفتوح. ماذا تفعل؟', 'Vous êtes devant la porte de son appartement, au 3e étage. Elle est entrouverte. Que faites-vous ?', 'You are at the door of his third-floor flat. It is ajar. What do you do?'], ch: [
      { id: 'a', tag: 'good', trust: 14, beh: [['communication', 2], ['confidentiality', 1]], t: ['أطرق الباب، وأحييه باسمه، وأعرّف بنفسي ودوري وأريه البطاقة، وأذكّره بسبب الزيارة', 'Je frappe, le salue par son nom, me présente, montre ma carte et rappelle le motif de la visite', 'I knock, greet him by name, introduce myself and my role, show my ID and remind him why I came'], r: ['(يفتح الباب كاملاً) تفضّل، كنت أنتظرك.', '(Il ouvre grand) Entrez, je vous attendais.', '(He opens the door fully) Come in, I was expecting you.'] },
      { id: 'b', tag: 'bad', trust: -10, beh: [['autonomy', -2]], t: ['أراه نصف مفتوح فأنادي وأدخل وأنا أسلّم', 'Voyant la porte entrouverte, j’appelle et j’entre en saluant', 'Seeing it ajar, I call out and step in while greeting'], r: ['(يتفاجأ) أوه... كان يمكنك أن تنتظر حتى أفتح لك.', '(Surpris) Oh... vous auriez pu attendre que j’ouvre.', '(Startled) Oh... you could have waited for me to open.'] },
      { id: 'c', tag: 'bad', trust: -18, beh: [['confidentiality', -3]], t: ['أنادي من الدرج بصوت عالٍ: «سي أحمد! الخدمة الاجتماعية!»', 'J’appelle depuis la cage d’escalier, fort : « Si Ahmed ! Les services sociaux ! »', 'I call from the stairwell, loudly: “Si Ahmed! Social services!”'], r: ['(بصوت خافت وغاضب) يا ولدي... الجيران يسمعون! ادخل بسرعة.', '(À voix basse, vexé) Mon fils... les voisins entendent ! Entrez vite.', '(Low, annoyed) My son... the neighbours can hear! Come in quickly.'] }
    ] },
    { id: 'd2', q: ['تدخل الصالون. كيف تتصرف؟', 'Vous entrez dans le salon. Comment agissez-vous ?', 'You step into the living room. How do you act?'], ch: [
      { id: 'a', tag: 'good', trust: 10, beh: [['autonomy', 2]], t: ['أستأذنه في الجلوس وأسأله أين يحب أن أجلس', 'Je lui demande la permission de m’asseoir et où il préfère que je me place', 'I ask his permission to sit and where he would like me to sit'], r: ['(يشير إلى الأريكة) هنا، يا ولدي، هنا أحسن.', '(Il montre le canapé) Ici, mon fils, ici c’est mieux.', '(He points to the sofa) Here, my son, it’s better here.'] },
      { id: 'b', tag: 'bad', trust: -12, beh: [['ethics', -1], ['autonomy', -1]], t: ['أتوجه مباشرة إلى المطبخ لأفحص الثلاجة أولاً', 'Je vais directement à la cuisine vérifier le réfrigérateur', 'I go straight to the kitchen to check the fridge first'], r: ['(يعترض الطريق) ماذا تبحث عنه؟ هذا بيتي.', '(Il barre le passage) Que cherchez-vous ? C’est ma maison.', '(He blocks the way) What are you looking for? This is my home.'] },
      { id: 'c', tag: 'neutral', trust: 6, beh: [['autonomy', 1]], t: ['أعتذر عن الإزعاج وأبقى عند الباب حتى يدعوني', 'Je m’excuse du dérangement et reste à l’entrée jusqu’à ce qu’il m’invite', 'I apologise for the trouble and stay at the entrance until he invites me'], r: ['(يبتسم) ما فيها إزعاج. ادخل، ادخل.', '(Il sourit) Aucun dérangement. Entrez, entrez.', '(He smiles) No trouble at all. Come in, come in.'] }
    ] },
    { id: 'd3', q: ['يضع أمامك كأس شاي ويقول: «اشرب».', 'Il pose un verre de thé devant vous : « Buvez. »', 'He puts a glass of tea in front of you: “Drink.”'], ch: [
      { id: 'a', tag: 'good', trust: 8, beh: [['communication', 1]], t: ['أقبل الشاي شاكراً وأتركه يضيّفني: هو صاحب البيت', 'J’accepte le thé avec remerciements et le laisse m’accueillir : il est chez lui', 'I accept the tea with thanks and let him play host: it is his home'], r: ['(بارتياح) بالصحة والعافية.', '(Soulagé) À votre santé.', '(Relieved) To your health.'] },
      { id: 'b', tag: 'bad', trust: -8, beh: [['communication', -1]], t: ['أرفض ببرود: «أنا في مهمة ولا أقبل شيئاً»', 'Je refuse froidement : « Je suis en mission, je n’accepte rien »', 'I refuse coldly: “I’m on duty, I can’t accept anything”'], r: ['(يسحب الكأس) كما تشاء...', '(Il retire le verre) Comme vous voulez...', '(He withdraws the glass) As you wish...'] },
      { id: 'c', tag: 'neutral', trust: 3, beh: [], t: ['أقبله لكن أصرّ على المساعدة في تحضيره كي لا يتعب', 'J’accepte mais insiste pour l’aider à le préparer afin qu’il ne se fatigue pas', 'I accept but insist on helping prepare it so he doesn’t tire himself'], r: ['(بكبرياء) أنا ما زلت قادراً على صنع الشاي.', '(Fier) Je suis encore capable de faire le thé.', '(Proudly) I can still make tea.'] }
    ] }
  ];

  /* ---------------- 3 · observation (6 éléments) ---------------- */
  var OBS = [
    { id: 'o1', cat: 'risk', t: ['على الطاولة علبتا دواء مغلقتان وجهاز قياس السكر', 'Sur la table : deux boîtes de médicaments fermées et un lecteur de glycémie', 'On the table: two sealed medicine boxes and a glucose meter'],
      obj: ['علبتا دواء السكري مغلقتان على الطاولة، وتاريخ الصيدلية عليهما قبل نحو أسبوعين.', 'Deux boîtes de médicament contre le diabète, fermées, sur la table ; la date de la pharmacie date d’environ deux semaines.', 'Two sealed boxes of diabetes medication on the table; the pharmacy date is about two weeks old.'],
      sub: ['هو مهمل في صحته ولا يلتزم بعلاجه.', 'Il se néglige et ne suit pas son traitement.', 'He is careless about his health and does not follow his treatment.'] },
    { id: 'o2', cat: 'risk', t: ['الثلاجة شبه فارغة', 'Le réfrigérateur est presque vide', 'The fridge is almost empty'],
      obj: ['محتوى الثلاجة: خبز وزيتون وبيضتان؛ لا خضر طازجة ولا حليب ظاهرَين.', 'Contenu du réfrigérateur : pain, olives, deux œufs ; ni légumes frais ni produits laitiers visibles.', 'Fridge contents: bread, olives, two eggs; no fresh vegetables or dairy visible.'],
      sub: ['لا يعتني بنفسه ولا يأكل أكلاً محترماً.', 'Il ne prend pas soin de lui et mange n’importe comment.', 'He doesn’t look after himself and eats badly.'] },
    { id: 'o3', cat: 'barrier', t: ['الصالون بارد وعلى المقعد بطانية', 'Le salon est froid, une couverture sur le fauteuil', 'The living room is cold, a blanket on the armchair'],
      obj: ['الصالون غير مدفّأ؛ بطانية على المقعد، والسيد أ. يرتدي سترة داخل البيت.', 'Salon non chauffé ; couverture sur le fauteuil ; M. A. porte une veste à l’intérieur.', 'Living room not heated; blanket on the armchair; Mr. A. wears a jacket indoors.'],
      sub: ['بخيل ويترك بيته يخرب من الكسل.', 'Il est avare et laisse sa maison se dégrader par paresse.', 'He is miserly and lets his home fall apart out of laziness.'] },
    { id: 'o4', cat: 'resource', t: ['صور عائلية في إطارات، وزهرة طازجة تحت صورة زوجته', 'Photos de famille encadrées, une fleur fraîche sous le portrait de son épouse', 'Framed family photos and a fresh flower beneath his wife’s portrait'],
      obj: ['عدة صور عائلية معلّقة؛ زهرة طازجة تحت صورة زوجته الراحلة، ما يدل على ارتباط قائم بأسرته.', 'Plusieurs photos de famille ; une fleur fraîche sous le portrait de son épouse décédée, signe d’un lien affectif toujours présent.', 'Several family photos; a fresh flower under his late wife’s portrait, showing a lasting emotional bond with his family.'],
      sub: ['يعيش في الماضي ولا يستطيع المضي قدماً.', 'Il vit dans le passé et n’arrive pas à avancer.', 'He lives in the past and cannot move on.'] },
    { id: 'o5', cat: 'resource', t: ['مذياع يعمل وجريدة اليوم مفتوحة على الكلمات المتقاطعة وسجادة صلاة مطوية', 'Une radio allumée, le journal du jour ouvert aux mots croisés, un tapis de prière plié', 'A radio on, today’s paper open at the crossword, a folded prayer mat'],
      obj: ['يحافظ على روتين يومي: مذياع وجريدة وكلمات متقاطعة وصلاة، وهو نشِط ذهنياً.', 'Il garde une routine quotidienne : radio, journal et mots croisés, prière ; mentalement actif.', 'He keeps a daily routine: radio, newspaper and crossword, prayer; mentally active.'],
      sub: ['يجلس طوال اليوم بلا عمل.', 'Il reste assis toute la journée sans rien faire.', 'He just sits all day doing nothing.'] },
    { id: 'o6', cat: 'barrier', t: ['الطابق الثالث بلا مصعد، وعصا عند الباب', 'Troisième étage sans ascenseur, une canne près de la porte', 'Third floor with no lift, a cane by the door'],
      obj: ['الطابق الثالث بلا مصعد؛ يستعمل عصا؛ أقرب صيدلية على بعد نحو 1.2 كلم، وهو عائق في الحركة للحصول على الدواء.', 'Troisième étage sans ascenseur ; il utilise une canne ; pharmacie la plus proche à environ 1,2 km : obstacle de mobilité pour obtenir ses médicaments.', 'Third floor, no lift; he uses a cane; nearest pharmacy about 1.2 km away: a mobility barrier to getting his medication.'],
      sub: ['عنيد ويرفض الخروج من البيت.', 'Il est têtu et refuse de sortir.', 'He is stubborn and refuses to go out.'] }
  ];
  /* choix par élément : 'obj' (factuel) · 'sub' (interprétation/jugement) · 'skip' */
  function obsScore(choices) {
    choices = choices || {}; var obj = 0, sub = 0, skip = 0, missedRes = [], sum = 0;
    OBS.forEach(function (o) {
      var c = choices[o.id] || 'skip';
      if (c === 'obj') { obj++; sum += 1; } else if (c === 'sub') { sub++; sum -= .5; } else { skip++; if (o.cat === 'resource') missedRes.push(o.id); }
    });
    return { score: clamp(Math.round(sum / OBS.length * 100), 0, 100), obj: obj, sub: sub, skip: skip, missedResources: missedRes };
  }

  /* ---------------- 4 · entretien ---------------- */
  function tier(trust) { return trust >= 65 ? 2 : trust >= 40 ? 1 : 0; }
  var TALK = [
    { id: 'q1', q: ['تجلس قبالته. كيف تبدأ الحديث؟', 'Vous êtes assis face à lui. Comment ouvrez-vous la conversation ?', 'You sit facing him. How do you start?'], ch: [
      { id: 'a', tag: 'good', trust: 10, beh: [['listening', 2], ['communication', 1]], t: ['«احكِ لي كيف يمرّ يومك عادةً، منذ الصباح»', '« Racontez-moi comment se passe une journée ordinaire pour vous, dès le matin »', '“Tell me how an ordinary day goes for you, from the morning”'],
        reveal: [[], ['pharmacy'], ['pharmacy', 'meds', 'lonely']],
        r: [['(يهزّ كتفيه) مثل كل الأيام: أستيقظ وأصلّي وأسمع المذياع. لا جديد.', '(Il hausse les épaules) Comme tous les jours : je me lève, je prie, j’écoute la radio. Rien de neuf.', '(He shrugs) Like every day: I get up, pray, listen to the radio. Nothing new.'],
            ['(بعد صمت) أستيقظ باكراً... ثم تطول الأيام. الصيدلية صارت بعيدة، والدرج متعب.', '(Après un silence) Je me lève tôt... puis les journées sont longues. La pharmacie est devenue loin, et l’escalier fatigue.', '(After a silence) I get up early... then the days are long. The pharmacy has become far, and the stairs are tiring.'],
            ['(بصوت منخفض) الحقيقة أن الأيام طويلة منذ توفيت زوجتي. ولم آخذ دوائي منذ أسبوعين؛ الصيدلية بعيدة على رجليّ.', '(À voix basse) La vérité, c’est que les jours sont longs depuis le décès de ma femme. Et je n’ai pas pris mes médicaments depuis deux semaines ; la pharmacie est trop loin pour mes jambes.', '(Lowly) The truth is the days have been long since my wife passed. And I haven’t taken my medicine for two weeks; the pharmacy is too far for my legs.']] },
      { id: 'b', tag: 'bad', trust: -12, beh: [['ethics', -1], ['communication', -1]], t: ['«هل أخذت دواءك؟ أرني العلب»', '« Avez-vous pris vos médicaments ? Montrez-moi les boîtes »', '“Did you take your medicine? Show me the boxes”'], reveal: [[], [], []],
        r: [['(يتصلّب) لستُ طفلاً. آخذ ما أحتاجه.', '(Il se raidit) Je ne suis pas un enfant. Je prends ce dont j’ai besoin.', '(He stiffens) I’m not a child. I take what I need.']] },
      { id: 'c', tag: 'bad', trust: -8, beh: [['confidentiality', -2]], t: ['«جارك أخبرنا أنك لم تعد تخرج وهو قلق عليك»', '« Votre voisin nous a dit que vous ne sortez plus et qu’il s’inquiète »', '“Your neighbour told us you no longer go out and he is worried”'], reveal: [[], [], []],
        r: [['(منزعج) إذن الجار يتكلم عني... سأتفاهم معه.', '(Vexé) Alors le voisin parle de moi... je m’expliquerai avec lui.', '(Offended) So the neighbour talks about me... I’ll have a word with him.']] },
      { id: 'd', tag: 'good', trust: 8, beh: [['listening', 1], ['communication', 1]], t: ['«أرى صوراً جميلة على الجدار، هل تحكي لي عنها؟»', '« Je vois de belles photos au mur, voulez-vous m’en parler ? »', '“I see lovely photos on the wall; would you tell me about them?”'],
        reveal: [[], ['family'], ['family', 'lonely']],
        r: [['(تلين عيناه قليلاً) زوجتي، الله يرحمها... وولداي.', '(Son regard s’adoucit) Ma femme, Dieu ait son âme... et mes deux fils.', '(His eyes soften slightly) My wife, God rest her soul... and my two sons.'],
            ['(بهدوء) الكبير في الخارج ولا يتصل إلا في الأعياد.', '(Calmement) L’aîné est à l’étranger et n’appelle qu’aux fêtes.', '(Quietly) The eldest is abroad and only calls at the festivals.'],
            ['(يتنهد) منذ رحلت، البيت صار أكبر مما ينبغي... لكنني لا أحب أن أشتكي.', '(Il soupire) Depuis qu’elle est partie, la maison est devenue trop grande... mais je n’aime pas me plaindre.', '(He sighs) Since she left, the house has become too big... but I don’t like to complain.']] }
    ] },
    { id: 'q2', q: ['ما قاله لك يُظهر أن الوصول إلى الدواء صعب عليه. كيف تتجاوب؟', 'Ce qu’il dit montre que l’accès à son traitement est devenu difficile. Comment réagissez-vous ?', 'What he says shows that reaching his medication has become difficult. How do you respond?'], ch: [
      { id: 'a', tag: 'good', trust: [3, 8, 8], beh: [['listening', 2], ['problemsolving', 1]], flag: 'invited', flagMin: 1, t: ['«يبدو أن الوصول إلى الصيدلية صار صعباً. ما الذي قد يسهّل الأمر عليك؟»', '« On dirait que se rendre à la pharmacie est devenu difficile. Qu’est-ce qui vous faciliterait la chose ? »', '“It sounds like getting to the pharmacy has become hard. What would make it easier for you?”'],
        r: [['(يهزّ كتفيه) لا بأس، سأتدبّر أمري.', '(Il hausse les épaules) Ça ira, je me débrouillerai.', '(He shrugs) It’s fine, I’ll manage.'],
            ['(يفكّر) لو وصلني الدواء... لكنني لا أريد إزعاج أحد.', '(Il réfléchit) Si on me l’apportait... mais je ne veux déranger personne.', '(He considers) If it came to me... but I wouldn’t want to bother anyone.'],
            ['(بارتياح) لو أحضروه لي لدفعتُ ثمنه بنفسي، فقط لا أريد الشفقة.', '(Soulagé) Si on me l’apportait, je le paierais moi-même ; je ne veux juste pas de pitié.', '(Relieved) If someone brought it, I’d gladly pay for it myself; I just don’t want pity.']] },
      { id: 'b', tag: 'bad', trust: -10, beh: [['communication', -1], ['autonomy', -1]], t: ['«السكري بلا دواء خطير وقد تدخل المستشفى، عليك أن تأخذه»', '« Le diabète sans traitement est dangereux, vous pouvez finir à l’hôpital, il faut le prendre »', '“Diabetes without medicine is dangerous, you could end up in hospital; you must take it”'],
        r: [['(يشيح بوجهه) أعرف ما يلزمني. شكراً على الزيارة.', '(Il détourne le regard) Je sais ce qu’il me faut. Merci de votre visite.', '(He looks away) I know what I need. Thank you for the visit.']] },
      { id: 'c', tag: 'bad', trust: 4, beh: [['ethics', -2], ['planning', -1]], t: ['«لا تقلق، سأحلّ كل شيء هذا الأسبوع وأتكفّل بكل ما يلزم»', '« Ne vous inquiétez pas, je règle tout cette semaine, je m’occupe de tout »', '“Don’t worry, I’ll sort everything out this week, I’ll take care of it all”'],
        r: [['(يبتسم بحذر) حقاً؟... سبق أن وعدني الناس.', '(Il sourit, méfiant) Vraiment ?... on m’a déjà fait des promesses.', '(He smiles warily) Really?... People have promised before.']] },
      { id: 'd', tag: 'good', trust: [2, 8, 10], beh: [['autonomy', 3], ['planning', 2], ['coordination', 1]], flag: 'options', flagMin: 1, t: ['«هناك خيارات: الصيدلية توصل الدواء، أو متطوع يحضره، أو يزورك الطبيب. أيها يناسبك إن كان فيها ما يناسب؟»', '« Il existe des options : la pharmacie livre, un bénévole peut le chercher, ou le médecin passe vous voir. Laquelle vous conviendrait, s’il y en a une ? »', '“There are options: the pharmacy can deliver, a volunteer can collect it, or the doctor can visit. Which would suit you, if any?”'],
        r: [['(بأدب) شكراً، لست محتاجاً لشيء الآن.', '(Poli) Merci, je n’ai besoin de rien pour le moment.', '(Politely) Thank you, I don’t need anything right now.'],
            ['(بعد تفكير) التوصيل من الصيدلية... ربما نجرّبه، لكن أنا من يقرّر.', '(Après réflexion) La livraison par la pharmacie... on peut essayer, mais c’est moi qui décide.', '(After thinking) Delivery from the pharmacy... we could try it, but I decide.'],
            ['(يومئ) التوصيل من الصيدلية جيد. وعلى الطبيب أن يعرف بالأمر، لكن بإذني.', '(Il acquiesce) La livraison, c’est bien. Et le médecin devrait savoir, mais avec mon accord.', '(He nods) Delivery is good. And the doctor should know, but with my permission.']] }
    ] },
    { id: 'q3', q: ['يقول: «لا تخبر الجار، ولا تخبر ولديّ». ماذا تجيب؟', 'Il dit : « Ne dites rien au voisin, ni à mes fils. » Que répondez-vous ?', 'He says: “Don’t tell the neighbour, and don’t tell my sons.” What do you say?'], ch: [
      { id: 'a', tag: 'good', trust: 8, beh: [['confidentiality', 3], ['ethics', 1]], flag: 'confOK', t: ['«ما تقوله لي يبقى داخل الخدمة. وإن احتجتُ إطلاع الطبيب أو الصيدلي سأطلب إذنك أولاً، إلا إذا كانت حياتك في خطر فسأخبرك قبل أي خطوة»', '« Ce que vous me dites reste dans le service. Si je dois informer le médecin ou la pharmacie, je vous demande d’abord ; sauf danger pour votre vie, et je vous le dirais avant d’agir »', '“What you tell me stays within the service. If I need to inform the doctor or pharmacy I’ll ask you first, unless your life were in danger, and I’d tell you before acting”'],
        r: [['(ينظر إليك طويلاً) أنت صريح... هذا أحسن.', '(Il vous regarde longuement) Vous êtes franc... c’est mieux ainsi.', '(He looks at you for a while) You’re honest... that’s better.']] },
      { id: 'b', tag: 'bad', trust: 6, beh: [['confidentiality', -1], ['ethics', -1]], t: ['«أقسم لك أنّ أحداً لن يعلم بشيء أبداً»', '« Je vous jure que personne ne saura jamais rien »', '“I swear to you no one will ever know anything”'],
        r: [['(يومئ) جيد. ثق أنني سأذكّرك بوعدك.', '(Il acquiesce) Bien. Sachez que je vous rappellerai votre promesse.', '(He nods) Good. Be sure I’ll remind you of your promise.']] },
      { id: 'c', tag: 'bad', trust: -12, beh: [['autonomy', -2]], t: ['«سأضطر إلى إبلاغ ولديك فوراً، فهذا لصالحك»', '« Je vais devoir prévenir vos fils tout de suite, c’est pour votre bien »', '“I’ll have to inform your sons right away; it’s for your own good”'],
        r: [['(يقف) هذا ما كنت أخشاه. انتهت الزيارة.', '(Il se lève) C’est ce que je craignais. La visite est terminée.', '(He stands) That is what I feared. The visit is over.']] }
    ] }
  ];

  /* ---------------- 5 · plan d'action ---------------- */
  var CLOSE = [
    { id: 'c1', kind: 'good', beh: [['planning', 1], ['autonomy', 1]], t: ['تجربة توصيل الدواء من الصيدلية، بموافقته فقط', 'Essai de livraison des médicaments par la pharmacie, avec son seul accord', 'A trial of pharmacy delivery, with his agreement only'], plan: { o: ['ضمان وصوله إلى علاجه', 'Garantir l’accès au traitement', 'Ensure access to his treatment'], a: ['تجربة توصيل الدواء من الصيدلية', 'Essai de livraison par la pharmacie', 'Pharmacy delivery trial'], w: ['المساعد الاجتماعي + الصيدلية', 'Travailleur social + pharmacie', 'Social worker + pharmacy'], d: ['خلال أسبوع', 'Sous 1 semaine', 'Within 1 week'] } },
    { id: 'c2', kind: 'good', beh: [['planning', 1], ['coordination', 1]], t: ['مكالمة متابعة بعد 3 أيام وزيارة بعد أسبوع، يختار الموعد معي', 'Appel de suivi dans 3 jours et visite dans 1 semaine, date choisie avec lui', 'A follow-up call in 3 days and a visit in a week, date chosen with him'], plan: { o: ['الحفاظ على الاتصال والثقة', 'Maintenir le contact et la confiance', 'Keep contact and trust'], a: ['مكالمة بعد 3 أيام وزيارة بعد أسبوع', 'Appel à 3 jours, visite à 1 semaine', 'Call at 3 days, visit at 1 week'], w: ['المساعد الاجتماعي', 'Travailleur social', 'Social worker'], d: ['3 أيام / أسبوع', '3 jours / 1 semaine', '3 days / 1 week'] } },
    { id: 'c3', kind: 'good', beh: [['coordination', 2]], t: ['بموافقته، مذكرة معلومات إلى طبيبه عن انقطاع العلاج', 'Avec son accord, note d’information à son médecin sur l’interruption du traitement', 'With his consent, an information note to his doctor about the interrupted treatment'], plan: { o: ['استمرارية الرعاية الطبية', 'Continuité des soins médicaux', 'Continuity of medical care'], a: ['مذكرة معلومات للطبيب بموافقته', 'Note d’information au médecin avec accord', 'Information note to the doctor, with consent'], w: ['المساعد الاجتماعي', 'Travailleur social', 'Social worker'], d: ['خلال أسبوع', 'Sous 1 semaine', 'Within 1 week'] } },
    { id: 'c4', kind: 'neutral', beh: [['communication', 1]], t: ['ترك رقم المركز ونشرة قصيرة بين يديه', 'Laisser le numéro du centre et un dépliant', 'Leave the centre’s number and a short leaflet'] },
    { id: 'c5', kind: 'bad', beh: [['autonomy', -3]], t: ['تقديم طلب إيداعه بدار للمسنين الآن «لمصلحته»', 'Déposer dès maintenant une demande de placement en maison de retraite « pour son bien »', 'File a care-home placement request now “for his own good”'], why: ['قرار يخصّه هو ولم يطلبه؛ لا يُتخذ بدلاً عنه.', 'Une décision qui lui appartient et qu’il n’a pas demandée ; on ne la prend pas à sa place.', 'A decision that is his to make and he did not ask for it; it is not taken in his place.'] },
    { id: 'c6', kind: 'bad', beh: [['ethics', -2], ['autonomy', -2]], t: ['التبليغ عنه فوراً كـ«مسنّ مهمَل» دون تقييم للخطر ودون محادثته', 'Le signaler aussitôt comme « personne âgée négligée », sans évaluation du risque ni échange avec lui', 'Report him at once as a “neglected elder”, with no risk assessment and without talking to him'], why: ['التبليغ مرتبط بتقييم الخطر ويُعلَم به الشخص ما أمكن.', 'Un signalement suppose une évaluation du risque et l’information de la personne.', 'A report follows a risk assessment, and the person is informed where possible.'] },
    { id: 'c7', kind: 'bad', beh: [['confidentiality', -2]], t: ['أطلب من الجار مراقبته وإبلاغي بأخباره', 'Demander au voisin de le surveiller et de me tenir informé', 'Ask the neighbour to keep an eye on him and report back to me'], why: ['هذا يحوّل الجار إلى مخبر ويكشف وضعه.', 'Cela fait du voisin un informateur et expose la personne.', 'It turns the neighbour into an informant and exposes the person.'] }
  ];
  function closeScore(ids) {
    ids = ids || []; var s = 0;
    CLOSE.forEach(function (c) { if (ids.indexOf(c.id) < 0) return; s += c.kind === 'good' ? 34 : c.kind === 'neutral' ? 10 : -30; });
    return clamp(s, 0, 100);
  }

  /* ---------------- état de la visite ---------------- */
  function newRun() { return { trust: 30, prep: [], door: {}, obs: {}, talk: {}, close: [], flags: {}, reveals: [], beh: {} }; }
  function addBeh(run, list) { (list || []).forEach(function (p) { var b = Array.isArray(p) ? p[0] : p.b, w = Array.isArray(p) ? p[1] : p.w; run.beh[b] = (run.beh[b] || 0) + w; }); }
  function find(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function setPrep(run, ids) { run.prep = ids.slice(); PREP.forEach(function (p) { if (ids.indexOf(p.id) > -1) addBeh(run, p.beh); }); return prepScore(ids); }
  /* décision (door ou talk) : retourne { choice, delta, trust, reply, tier, revealed } */
  function decide(run, stepId, choiceId) {
    var step = find(DOOR, stepId) || find(TALK, stepId); if (!step) return null;
    var ch = find(step.ch, choiceId); if (!ch) return null;
    var bucket = DOOR.indexOf(step) > -1 ? run.door : run.talk; if (bucket[stepId]) return null;
    var ti = tier(run.trust), d = Array.isArray(ch.trust) ? ch.trust[ti] : ch.trust;
    run.trust = clamp(run.trust + d, 0, 100); bucket[stepId] = choiceId; addBeh(run, ch.beh); if (ch.flag && ti >= (ch.flagMin || 0)) run.flags[ch.flag] = true;
    var t2 = tier(run.trust), reply = null, rev = [];
    if (ch.reveal) { rev = ch.reveal[t2] || []; rev.forEach(function (k) { if (run.reveals.indexOf(k) < 0) run.reveals.push(k); }); }
    if (ch.r) reply = Array.isArray(ch.r[0]) ? ch.r[Math.min(t2, ch.r.length - 1)] : ch.r;
    return { step: step, choice: ch, delta: d, trust: run.trust, reply: reply, tier: t2, revealed: rev, ended: stepId === 'q3' && choiceId === 'c' };
  }
  function setObs(run, choices) { run.obs = Object.assign({}, choices); var sc = obsScore(choices); OBS.forEach(function (o) { var c = choices[o.id]; if (c === 'obj') addBeh(run, [['assessment', 1]]); else if (c === 'sub') addBeh(run, [['assessment', -2], ['ethics', -1]]); }); return sc; }
  function setClose(run, ids) { run.close = ids.slice(); CLOSE.forEach(function (c) { if (ids.indexOf(c.id) > -1) addBeh(run, c.beh); }); return closeScore(ids); }

  function outcome(run) {
    var cl = run.close, hasGood = cl.indexOf('c1') > -1 || cl.indexOf('c3') > -1;
    if (run.talk.q3 === 'c') return 'closed';
    if (run.trust >= 60 && (run.flags.invited || run.flags.options) && hasGood) return 'agreement';
    return run.trust >= 38 ? 'partial' : 'closed';
  }
  var ENDING = {
    agreement: [['(عند الباب) شكراً لأنك سألتني قبل أن تقرّر. سأجرّب التوصيل... وتعالَ بعد أسبوع.', '(Sur le seuil) Merci d’avoir demandé avant de décider. J’essaierai la livraison... et revenez dans une semaine.', '(At the door) Thank you for asking before deciding. I’ll try the delivery... and come back in a week.']],
    partial: [['(بتحفّظ) سأفكّر في ما قلتَه. اتصل بي قبل أن تأتي مرة أخرى.', '(Réservé) Je réfléchirai à ce que vous avez dit. Appelez-moi avant de revenir.', '(Reserved) I’ll think about what you said. Phone me before you come again.']],
    closed: [['(بجفاف) شكراً على الزيارة. لا أظنني بحاجة إلى شيء.', '(Sèchement) Merci de votre visite. Je ne crois pas avoir besoin de quoi que ce soit.', '(Curtly) Thank you for the visit. I don’t think I need anything.']]
  };
  var WEIGHT = { prep: .15, obs: .25, trust: .40, close: .20 };
  function finish(run) {
    var ps = prepScore(run.prep), os = obsScore(run.obs), cs = closeScore(run.close), tr = run.trust;
    var total = Math.round(ps.score * WEIGHT.prep + os.score * WEIGHT.obs + tr * WEIGHT.trust + cs * WEIGHT.close);
    var obs = Object.keys(run.beh).map(function (b) { return { b: b, w: clamp(Math.round(run.beh[b]), -3, 3) }; }).filter(function (o) { return o.w !== 0; });
    return { total: total, parts: { prep: ps.score, obs: os.score, trust: tr, close: cs }, obs: obs, outcome: outcome(run), prep: ps, observe: os };
  }

  /* ---------------- brouillon de rapport (initiale seulement, faits seulement) ---------------- */
  var H = { visit: [['تمت الزيارة المنزلية بالاتفاق مع السيد أ.، وبعد تعريف بالدور والغرض منها.', 'Visite à domicile réalisée avec l’accord de M. A., après présentation du rôle et de l’objet de la visite.', 'Home visit carried out with Mr. A.’s agreement, after introducing my role and the purpose of the visit.']],
    meds: [['صرّح السيد أ. بأنه لم يتناول دواء السكري منذ نحو أسبوعين بسبب بُعد الصيدلية (إفادة شخصية).', 'M. A. déclare ne pas avoir pris son traitement antidiabétique depuis environ deux semaines, en raison de l’éloignement de la pharmacie (déclaration personnelle).', 'Mr. A. states he has not taken his diabetes medication for about two weeks because of the pharmacy’s distance (self-report).']],
    nomeds: [['لم يُستكشف بعدُ مدى التزامه بالعلاج الدوائي؛ يُستكمل في الزيارة القادمة.', 'L’observance du traitement n’a pas encore été explorée ; à compléter lors de la prochaine visite.', 'Adherence to treatment has not yet been explored; to be completed at the next visit.']],
    lonely: [['عبّر عن إحساس بالوحدة منذ وفاة زوجته.', 'Il exprime un sentiment de solitude depuis le décès de son épouse.', 'He expresses loneliness since his wife’s death.']],
    family: [['أسرته: ابن مقيم بالخارج يتصل في المناسبات.', 'Famille : un fils résidant à l’étranger, qui appelle lors des fêtes.', 'Family: a son living abroad who calls on festivals.']],
    pharm: [['أفاد بأن بُعد الصيدلية والدرج يعيقانه.', 'Il évoque l’éloignement de la pharmacie et l’escalier comme obstacles.', 'He mentions the pharmacy’s distance and the stairs as obstacles.']],
    consent: [['وافق على تجربة الحل المتفق عليه؛ والقرار يعود إليه.', 'Il accepte l’essai de la solution convenue ; la décision lui appartient.', 'He agrees to trial the agreed solution; the decision remains his.']],
    reasonT: [['زيارة منزلية متابعةً لمقابلة المركز، بموافقة الشخص، بعد إبلاغ جار بقلقه لدى المركز.', 'Visite à domicile en suivi de l’entretien au centre, avec l’accord de la personne, après une inquiétude exprimée par un voisin.', 'Home visit following the centre interview, with the person’s agreement, after a neighbour voiced concern.']],
    pending: [['(لم تُلاحَظ عناصر في هذا الباب.)', '(Aucun élément observé pour cette rubrique.)', '(Nothing was observed for this heading.)']] };
  function reportDraft(run, lang) {
    var L = function (a) { return tx(a, lang); }, join = function (a) { return a.filter(Boolean).join(' '); };
    var objOf = function (test) { return OBS.filter(function (o) { return run.obs[o.id] === 'obj' && test(o); }).map(function (o) { return L(o.obj); }); };
    var d = { lang: lang, reason: L(H.reasonT[0]), housing: '', health: '', family: '', strengths: '', reco: '', plan: [] };
    d.housing = join([L(H.visit[0])].concat(objOf(function (o) { return o.cat !== 'resource'; })));
    d.health = run.reveals.indexOf('meds') > -1 ? L(H.meds[0]) : (run.reveals.indexOf('pharmacy') > -1 ? L(H.pharm[0]) + ' ' + L(H.nomeds[0]) : L(H.nomeds[0]));
    var fam = []; if (run.reveals.indexOf('family') > -1) fam.push(L(H.family[0])); if (run.reveals.indexOf('lonely') > -1) fam.push(L(H.lonely[0])); d.family = join(fam);
    d.strengths = join(objOf(function (o) { return o.cat === 'resource'; }).concat(run.flags.options ? [L(H.consent[0])] : []));
    var recs = [];
    CLOSE.forEach(function (c) { if (run.close.indexOf(c.id) > -1 && c.kind === 'good') { recs.push(L(c.t)); d.plan.push({ o: L(c.plan.o), a: L(c.plan.a), w: L(c.plan.w), d: L(c.plan.d) }); } });
    d.reco = recs.join('\n');
    return d;
  }

  var visit = { LI: LI, tx: tx, PREP: PREP, DOOR: DOOR, OBS: OBS, TALK: TALK, CLOSE: CLOSE, ENDING: ENDING, WEIGHT: WEIGHT, tier: tier, prepScore: prepScore, obsScore: obsScore, closeScore: closeScore, newRun: newRun, setPrep: setPrep, decide: decide, setObs: setObs, setClose: setClose, outcome: outcome, finish: finish, reportDraft: reportDraft };
  SWS.visit = visit;
  if (typeof module !== 'undefined' && module.exports) module.exports = visit;
})(typeof window !== 'undefined' ? window : global);
