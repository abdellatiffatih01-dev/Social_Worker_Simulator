/* SWS · bibliothèque de personnages 2D (SVG vectoriel dessiné pour le projet — aucune ressource externe)
   - 26 personnages, ids uniques, 10 catégories, style graphique unique (aplats + ombrage doux)
   - états d'expression pour les dialogues : neutral · worried · sad · angry · happy · listening
   - les ILLUSTRATIONS sont isolées de la logique du jeu : le jeu ne connaît que l'id et l'expression.
   API : SWS.chars.list() / get(id) / portrait(id, expr) / mount(el, id, expr) / introCard(id, expr) / avatar(id, deco) */
(function () {
  'use strict';
  var SWS = window.SWS;

  /* ----- couleurs ----- */
  function hex(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function shade(h, a) { var c = hex(h).map(function (v) { return Math.max(0, Math.min(255, Math.round(v + a))); }); return '#' + c.map(function (v) { return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }

  var SKIN = { a: '#f1c9a5', b: '#e2ad82', c: '#c98d62', d: '#a8714a', e: '#7e4f33' };
  var HAIR = { black: '#1e1715', dark: '#33231c', brown: '#5a3a28', gray: '#9a9590', white: '#ddd9d3', auburn: '#6a2f1f' };

  /* ----- bibliothèque -----
     n : [nom arabe, nom latin]  r/d : [ar, fr, en]  look : paramètres de dessin */
  var LIB = [
    /* assistants sociaux */
    { id: 'sw_f1', cat: 'social', age: 29, n: ['سلمى', 'Salma'], r: ['مساعدة اجتماعية', 'Assistante sociale', 'Social worker'], d: ['شابة مهنية، هادئة وتنصت أكثر مما تتكلم.', 'Jeune professionnelle posée, elle écoute plus qu’elle ne parle.', 'A calm young professional who listens more than she speaks.'], tenue: ['سترة زرقاء داكنة وبطاقة مهنية', 'Veste bleu nuit et badge professionnel', 'Navy blazer and ID badge'], look: { skin: 'b', hair: 'bun', hc: 'dark', out: 'blazer', oc: '#2d4466', badge: 1 } },
    { id: 'sw_m1', cat: 'social', age: 34, n: ['ياسين', 'Yassine'], r: ['مساعد اجتماعي', 'Assistant social', 'Social worker'], d: ['ميداني متحمس، قريب من المستفيدين.', 'Homme de terrain engagé, proche des bénéficiaires.', 'An engaged field worker, close to the people he serves.'], tenue: ['قميص أزرق فاتح وبطاقة', 'Chemise bleu clair et badge', 'Light blue shirt and badge'], look: { skin: 'c', hair: 'short', hc: 'black', out: 'shirt', oc: '#6f9ccf', badge: 1 } },
    { id: 'sw_f2', cat: 'social', age: 41, n: ['فاطمة الزهراء', 'Fatima-Zahra'], r: ['مساعدة اجتماعية أولى', 'Assistante sociale principale', 'Senior social worker'], d: ['خبرة طويلة في الأسر والطفولة.', 'Longue expérience auprès des familles et de l’enfance.', 'Long experience with families and children.'], tenue: ['حجاب بلون التراب وسترة رمادية', 'Hijab terre et veste grise', 'Earth-toned hijab and grey jacket'], look: { skin: 'a', hair: 'hijab', hc: '#8a6a52', out: 'blazer', oc: '#5d6470', badge: 1 } },
    { id: 'sw_m2', cat: 'social', age: 52, n: ['عبد الرحيم', 'Abderrahim'], r: ['رئيس مصلحة اجتماعية', 'Chef de service social', 'Head of social service'], d: ['مشرف متمرّس يوجّه الفريق بحكمة.', 'Superviseur chevronné qui guide l’équipe avec sagesse.', 'A seasoned supervisor who guides the team wisely.'], tenue: ['بذلة رمادية ونظارات', 'Costume gris et lunettes', 'Grey suit and glasses'], look: { skin: 'b', hair: 'short', hc: 'gray', out: 'suit', oc: '#3b4350', glasses: 1, mustache: 1 } },

    /* bénéficiaires adultes */
    { id: 'ben_fatima', cat: 'beneficiary', age: 36, n: ['فاطمة', 'Fatima'], r: ['أم عزباء', 'Mère célibataire', 'Single mother'], d: ['تربّي ابنها المريض وحدها وتخجل من طلب المساعدة.', 'Élève seule son fils malade et n’ose pas demander d’aide.', 'Raising her sick son alone, ashamed to ask for help.'], tenue: ['حجاب بسيط وقفطان قديم', 'Foulard simple et vieille jellaba', 'Plain headscarf and an old djellaba'], look: { skin: 'b', hair: 'hijab', hc: '#6b5b73', out: 'djellaba', oc: '#7d6a5d' } },
    { id: 'ben_sara', cat: 'beneficiary', age: 29, n: ['سارة', 'Sara'], r: ['ضحية عنف أسري', 'Victime de violences conjugales', 'Domestic-violence survivor'], d: ['خائفة ومرهقة، تبحث عن مكان آمن لها ولأطفالها.', 'Effrayée et épuisée, elle cherche un lieu sûr pour elle et ses enfants.', 'Frightened and exhausted, looking for safety for her and her children.'], tenue: ['قميص بسيط وشعر مسدول', 'Chemisier simple, cheveux détachés', 'Plain blouse, hair down'], look: { skin: 'a', hair: 'long', hc: 'brown', out: 'blouse', oc: '#9aa7b8', bruise: 1 } },
    { id: 'ben_khadija', cat: 'beneficiary', age: 45, n: ['خديجة', 'Khadija'], r: ['امرأة بلا مأوى', 'Femme sans abri', 'Woman experiencing homelessness'], d: ['بلا مأوى مع رضيعها، تعاني اضطراباً نفسياً.', 'Sans abri avec son nourrisson, elle souffre de troubles psychiques.', 'Homeless with her infant, living with mental distress.'], tenue: ['وشاح مهترئ ومعطف قديم', 'Foulard usé et vieux manteau', 'Worn scarf and old coat'], look: { skin: 'c', hair: 'hijab', hc: '#8a5a44', out: 'coat', oc: '#6a5f55' } },
    { id: 'ben_youssef', cat: 'beneficiary', age: 17, n: ['يوسف', 'Youssef'], r: ['مراهق منقطع عن الدراسة', 'Adolescent déscolarisé', 'Teen who left school'], d: ['غاضب ومتحفظ، يجد في الشارع من يفهمه.', 'En colère et méfiant, il trouve dans la rue ceux qui le comprennent.', 'Angry and guarded; the street is where he feels understood.'], tenue: ['سترة برأس وجينز', 'Sweat à capuche et jean', 'Hoodie and jeans'], look: { skin: 'c', hair: 'buzz', hc: 'black', out: 'hoodie', oc: '#3f4a3c', teen: 1 } },
    { id: 'ben_man', cat: 'beneficiary', age: 38, n: ['كريم', 'Karim'], r: ['عاطل عن العمل', 'Demandeur d’emploi', 'Jobseeker'], d: ['فقد عمله ويحاول إعالة أسرته.', 'A perdu son emploi et tente de faire vivre sa famille.', 'Lost his job and is trying to support his family.'], tenue: ['قميص مهترئ', 'Chemise fatiguée', 'Worn shirt'], look: { skin: 'd', hair: 'short', hc: 'black', out: 'shirt', oc: '#8f8a7a', stubble: 1 } },

    /* personnes âgées */
    { id: 'old_ahmed', cat: 'elderly', age: 74, n: ['العم أحمد', 'Si Ahmed'], r: ['مسنّ في عزلة', 'Aîné isolé', 'Isolated elderly man'], d: ['أرمل، ابتعد عنه أبناؤه فاشتدّت وحدته.', 'Veuf, ses enfants se sont éloignés ; sa solitude pèse.', 'A widower whose children have drifted away.'], tenue: ['جلباب رمادي وطاقية', 'Jellaba grise et bonnet', 'Grey djellaba and cap'], look: { skin: 'c', hair: 'cap', hc: 'white', out: 'djellaba', oc: '#7a7f86', beard: 'white', wrinkles: 1 } },
    { id: 'old_lalla', cat: 'elderly', age: 70, n: ['للا زهرة', 'Lalla Zohra'], r: ['مسنّة', 'Aînée', 'Elderly woman'], d: ['جدّة حكيمة تعيش مع أسرتها الصغيرة.', 'Grand-mère sage qui vit avec sa petite famille.', 'A wise grandmother living with her extended family.'], tenue: ['حجاب أبيض وقفطان', 'Foulard blanc et caftan', 'White headscarf and kaftan'], look: { skin: 'b', hair: 'hijab', hc: '#e6e1da', out: 'djellaba', oc: '#8f6f78', wrinkles: 1 } },

    /* enfants */
    { id: 'kid_boy', cat: 'child', age: 8, n: ['أنس', 'Anas'], r: ['طفل', 'Enfant', 'Child'], d: ['طفل صغير يلتقط كل ما يدور حوله.', 'Un petit garçon qui perçoit tout ce qui se joue autour de lui.', 'A small boy who notices everything around him.'], tenue: ['قميص مدرسي بسيط', 'Blouse d’écolier', 'School smock'], look: { skin: 'b', hair: 'short', hc: 'dark', out: 'tshirt', oc: '#5f8fb4', kid: 1 } },
    { id: 'kid_girl', cat: 'child', age: 9, n: ['ملاك', 'Malak'], r: ['طفلة', 'Enfant', 'Child'], d: ['طفلة خجولة تحب الرسم.', 'Une petite fille timide qui aime dessiner.', 'A shy girl who loves drawing.'], tenue: ['مئزر مدرسي وضفيرتان', 'Blouse d’école et deux tresses', 'School smock and braids'], look: { skin: 'a', hair: 'braids', hc: 'brown', out: 'tshirt', oc: '#c97a8f', kid: 1 } },
    { id: 'kid_refugee', cat: 'child', age: 7, n: ['إبراهيم', 'Ibrahim'], r: ['طفل لاجئ', 'Enfant réfugié', 'Refugee child'], d: ['طفل مهاجر يرتعد من الأصوات المفاجئة.', 'Enfant migrant qui sursaute au moindre bruit soudain.', 'A migrant child who flinches at sudden sounds.'], tenue: ['سترة كبيرة الحجم', 'Veste trop grande', 'Oversized jacket'], look: { skin: 'e', hair: 'curly', hc: 'black', out: 'hoodie', oc: '#b08a3e', kid: 1 } },

    /* familles */
    { id: 'fam_father', cat: 'family', age: 42, n: ['محمد', 'Mohamed'], r: ['أب', 'Père', 'Father'], d: ['أب متوتر يخشى فقدان أبنائه.', 'Père tendu qui craint de perdre ses enfants.', 'A tense father afraid of losing his children.'], tenue: ['قميص أزرق', 'Chemise bleue', 'Blue shirt'], look: { skin: 'c', hair: 'short', hc: 'black', out: 'shirt', oc: '#566f95', stubble: 1 } },
    { id: 'fam_mother', cat: 'family', age: 38, n: ['نجاة', 'Najat'], r: ['أم', 'Mère', 'Mother'], d: ['أم تدافع عن أبنائها بكل ما تملك.', 'Mère qui défend ses enfants de toutes ses forces.', 'A mother defending her children with all she has.'], tenue: ['حجاب وردي وقميص', 'Hijab rose et chemisier', 'Pink hijab and blouse'], look: { skin: 'b', hair: 'hijab', hc: '#b5707f', out: 'blouse', oc: '#c9a9a0' } },
    { id: 'fam_migrant', cat: 'family', age: 33, n: ['أميناتا', 'Aminata'], r: ['أم مهاجرة', 'Mère migrante', 'Migrant mother'], d: ['مهاجرة غير نظامية تخشى الإبلاغ.', 'Migrante en situation irrégulière qui craint le signalement.', 'An undocumented migrant who fears being reported.'], tenue: ['لفّة رأس ملوّنة', 'Foulard coloré noué', 'Colourful head wrap'], look: { skin: 'e', hair: 'wrap', hc: '#c4782f', out: 'blouse', oc: '#5d8f77' } },

    /* handicap */
    { id: 'dis_man', cat: 'disability', age: 31, n: ['هشام', 'Hicham'], r: ['شخص كفيف', 'Personne malvoyante', 'Blind person'], d: ['مستقل ومصمّم على الحصول على حقوقه.', 'Autonome et déterminé à faire valoir ses droits.', 'Independent and determined to claim his rights.'], tenue: ['نظارات داكنة وعصا بيضاء', 'Lunettes noires et canne blanche', 'Dark glasses and white cane'], look: { skin: 'b', hair: 'short', hc: 'dark', out: 'shirt', oc: '#6b7d62', darkglasses: 1, cane: 1 } },
    { id: 'dis_woman', cat: 'disability', age: 26, n: ['إيمان', 'Imane'], r: ['شابة ذات إعاقة سمعية', 'Jeune femme malentendante', 'Young woman, hard of hearing'], d: ['تتواصل بالقراءة الشفاهية وتحتاج إلى صبر.', 'Elle lit sur les lèvres et demande de la patience.', 'She lip-reads and appreciates patience.'], tenue: ['سمّاعة صغيرة وسترة صفراء', 'Appareil auditif et gilet jaune', 'Hearing aid and yellow cardigan'], look: { skin: 'a', hair: 'bob', hc: 'auburn', out: 'blouse', oc: '#d6a93e', hearing: 1 } },

    /* santé */
    { id: 'doc_f', cat: 'health', age: 44, n: ['د. ليلى', 'Dr Leïla'], r: ['طبيبة', 'Médecin', 'Physician'], d: ['طبيبة الاستعجالات، حاسمة ومتعاطفة.', 'Médecin des urgences, ferme et attentionnée.', 'An emergency physician, decisive and caring.'], tenue: ['وزرة بيضاء وسمّاعة طبية', 'Blouse blanche et stéthoscope', 'White coat and stethoscope'], look: { skin: 'a', hair: 'long', hc: 'dark', out: 'doctor', oc: '#f3f5f7', steth: 1 } },
    { id: 'nurse_f', cat: 'health', age: 32, n: ['هند', 'Hind'], r: ['ممرضة', 'Infirmière', 'Nurse'], d: ['ممرضة المركز الصحي، تبتسم للجميع وتلاحظ كل شيء.', 'Infirmière du centre de santé, elle sourit à tous et remarque tout.', 'A health-centre nurse who smiles at everyone and notices everything.'], tenue: ['لباس طبي أزرق وحجاب وسمّاعة', 'Tenue bleue, foulard et stéthoscope', 'Blue scrubs, hijab and stethoscope'], look: { skin: 'a', hair: 'hijab', hc: '#2d5da8', out: 'scrubs', oc: '#2d63b8', steth: 1 } },
    { id: 'toddler_girl', cat: 'child', age: 5, n: ['ريم', 'Rim'], r: ['طفلة صغيرة', 'Petite fille', 'Little girl'], d: ['طفلة مبتسمة بشعر مجعّد، تتعلق بيد أمها.', 'Petite fille souriante aux boucles brunes, accrochée à la main de sa mère.', 'A smiling little girl with curly hair who clings to her mother’s hand.'], tenue: ['معطف وردي بقلنسوة وحذاء رياضي', 'Manteau rose à capuche et baskets', 'Pink hooded coat and sneakers'], look: { skin: 'a', hair: 'curly', hc: 'brown', out: 'tshirt', oc: '#b23a6b', kid: 1 } },
    { id: 'nurse_m', cat: 'health', age: 30, n: ['رشيد', 'Rachid'], r: ['ممرض', 'Infirmier', 'Nurse'], d: ['ممرض هادئ يعمل بقسم المستعجلات.', 'Infirmier serein des urgences.', 'A calm nurse in the emergency ward.'], tenue: ['لباس طبي أخضر', 'Tenue de bloc verte', 'Green scrubs'], look: { skin: 'c', hair: 'short', hc: 'black', out: 'scrubs', oc: '#4f9d93' } },

    /* psychologue */
    { id: 'psy_f', cat: 'psy', age: 39, n: ['د. سناء', 'Dr Sanaa'], r: ['أخصائية نفسية', 'Psychologue', 'Psychologist'], d: ['تساعد الناجين على استعادة الأمان.', 'Elle aide les survivants à retrouver un sentiment de sécurité.', 'Helps survivors rebuild a sense of safety.'], tenue: ['سترة صوفية ونظارات', 'Gilet et lunettes', 'Cardigan and glasses'], look: { skin: 'b', hair: 'wavy', hc: 'brown', out: 'cardigan', oc: '#8a6f94', glasses: 1 } },

    /* responsables */
    { id: 'mgr_m', cat: 'manager', age: 55, n: ['السيد بنعلي', 'M. Benali'], r: ['مدير مؤسسة', 'Directeur d’établissement', 'Facility director'], d: ['مدير منشغل بالقوانين والميزانيات.', 'Directeur absorbé par règlements et budgets.', 'A director preoccupied with rules and budgets.'], tenue: ['بذلة وربطة عنق', 'Costume et cravate', 'Suit and tie'], look: { skin: 'b', hair: 'short', hc: 'gray', out: 'suit', oc: '#2c313a', tie: '#8e1a22', glasses: 1 } },
    { id: 'judge_f', cat: 'manager', age: 47, n: ['القاضية الإدريسي', 'Mme la juge Idrissi'], r: ['قاضية الأسرة', 'Juge de la famille', 'Family court judge'], d: ['تفصل في نزاعات الحضانة بميزان العدل.', 'Elle tranche les litiges de garde avec équité.', 'She rules on custody disputes with fairness.'], tenue: ['رداء أسود وياقة بيضاء', 'Robe noire et rabat blanc', 'Black robe and white bands'], look: { skin: 'a', hair: 'bun', hc: 'dark', out: 'robe', oc: '#1c1b1f' } },

    /* intervenants communautaires */
    { id: 'comm_f', cat: 'community', age: 35, n: ['حنان', 'Hanane'], r: ['فاعلة جمعوية', 'Animatrice associative', 'Community organiser'], d: ['تنسّق مبادرات الحي مع الجمعيات.', 'Coordonne les initiatives du quartier avec les associations.', 'Coordinates neighbourhood initiatives with NGOs.'], tenue: ['صدرية جمعية برتقالية', 'Gilet orange d’association', 'Orange association vest'], look: { skin: 'b', hair: 'ponytail', hc: 'black', out: 'vest', oc: '#e07a32' } },
    { id: 'comm_m', cat: 'community', age: 48, n: ['السي عمر', 'Si Omar'], r: ['وسيط اجتماعي', 'Médiateur social', 'Social mediator'], d: ['وجه معروف في الحي يصلح ذات البين.', 'Visage connu du quartier, il réconcilie les voisins.', 'A familiar neighbourhood face who reconciles people.'], tenue: ['صدرية جمعية وقبعة', 'Gilet d’association', 'Association vest'], look: { skin: 'c', hair: 'short', hc: 'gray', out: 'vest', oc: '#3f8a73', mustache: 1 } }
  ];
  var BYID = {}; LIB.forEach(function (c) { BYID[c.id] = c; });

  /* ----- moteur de rendu ----- */
  function hairColor(c) { return c.look.hc.charAt(0) === '#' ? c.look.hc : HAIR[c.look.hc]; }

  function render(c, expr, opts) {
    expr = expr || 'neutral'; opts = opts || {};
    var L = c.look, sk = SKIN[L.skin], skd = shade(sk, -26), skl = shade(sk, 14), hc = hairColor(c), hcd = shade(hc, -22);
    var kid = !!L.kid, cx = 100, cy = kid ? 118 : 100, rx = kid ? 38 : 34, ry = kid ? 39 : 40;
    var out = L.oc, outd = shade(out, -28), outl = shade(out, 22);
    var o = [];
    var uid = 'g' + Math.random().toString(36).slice(2, 7);

    /* fond */
    var tint = c.cat === 'social' ? '#dfe6ee' : c.cat === 'health' ? '#dcebe8' : c.cat === 'child' ? '#f3e7d2' : c.cat === 'elderly' ? '#ece3d8' : c.cat === 'manager' ? '#e3e1ea' : c.cat === 'community' ? '#f0e2d3' : c.cat === 'psy' ? '#e8e0ee' : '#e9e2dc';
    /* personnage illustré (rendu 3D) : voir sws-charart.js ; sinon dessin SVG ci-dessous */
    var art = SWS.art && SWS.art.markup(c.id, expr, opts, tint); if (art) return art;
    o.push('<rect width="200" height="240" fill="' + tint + '"/>');
    o.push('<circle cx="100" cy="' + (cy - 4) + '" r="' + (rx + 52) + '" fill="#fff" opacity=".32"/>');

    /* derrière : capuche, voile, cheveux arrière */
    var shoulderTop = kid ? 190 : 170, shw = kid ? 66 : 92;
    if (L.out === 'hoodie') o.push('<path d="M' + (cx - shw + 12) + ' ' + (shoulderTop + 6) + 'C' + (cx - 52) + ' ' + (cy + 40) + ' ' + (cx - 38) + ' ' + (cy + 8) + ' ' + cx + ' ' + (cy + 10) + 'C' + (cx + 38) + ' ' + (cy + 8) + ' ' + (cx + 52) + ' ' + (cy + 40) + ' ' + (cx + shw - 12) + ' ' + (shoulderTop + 6) + 'Z" fill="' + outd + '"/>');
    if (L.out === 'djellaba') o.push('<path d="M' + (cx - 60) + ' ' + (shoulderTop + 12) + 'C' + (cx - 66) + ' ' + (cy + 10) + ' ' + (cx - 44) + ' ' + (cy - 26) + ' ' + cx + ' ' + (cy - 26) + 'C' + (cx + 44) + ' ' + (cy - 26) + ' ' + (cx + 66) + ' ' + (cy + 10) + ' ' + (cx + 60) + ' ' + (shoulderTop + 12) + 'Z" fill="' + outd + '"/>');
    var h = L.hair;
    if (h === 'long') o.push('<path d="M' + (cx - rx - 6) + ' ' + (cy - 6) + 'C' + (cx - rx - 14) + ' ' + (cy + 50) + ' ' + (cx - rx - 8) + ' ' + (cy + 70) + ' ' + (cx - rx + 6) + ' ' + (cy + 76) + 'L' + (cx + rx - 6) + ' ' + (cy + 76) + 'C' + (cx + rx + 8) + ' ' + (cy + 70) + ' ' + (cx + rx + 14) + ' ' + (cy + 50) + ' ' + (cx + rx + 6) + ' ' + (cy - 6) + 'Z" fill="' + hc + '"/>');
    if (h === 'wavy') o.push('<path d="M' + (cx - rx - 6) + ' ' + (cy - 4) + 'C' + (cx - rx - 16) + ' ' + (cy + 30) + ' ' + (cx - rx - 2) + ' ' + (cy + 52) + ' ' + (cx - rx + 10) + ' ' + (cy + 56) + 'L' + (cx + rx - 10) + ' ' + (cy + 56) + 'C' + (cx + rx + 2) + ' ' + (cy + 52) + ' ' + (cx + rx + 16) + ' ' + (cy + 30) + ' ' + (cx + rx + 6) + ' ' + (cy - 4) + 'Z" fill="' + hc + '"/>');
    if (h === 'bob') o.push('<path d="M' + (cx - rx - 6) + ' ' + (cy - 6) + 'C' + (cx - rx - 12) + ' ' + (cy + 20) + ' ' + (cx - rx - 6) + ' ' + (cy + 40) + ' ' + (cx - rx + 2) + ' ' + (cy + 42) + 'L' + (cx + rx - 2) + ' ' + (cy + 42) + 'C' + (cx + rx + 6) + ' ' + (cy + 40) + ' ' + (cx + rx + 12) + ' ' + (cy + 20) + ' ' + (cx + rx + 6) + ' ' + (cy - 6) + 'Z" fill="' + hc + '"/>');
    if (h === 'ponytail') o.push('<path d="M' + (cx + rx - 4) + ' ' + (cy - 28) + 'C' + (cx + rx + 30) + ' ' + (cy - 30) + ' ' + (cx + rx + 34) + ' ' + (cy + 20) + ' ' + (cx + rx + 12) + ' ' + (cy + 44) + 'C' + (cx + rx + 14) + ' ' + (cy + 14) + ' ' + (cx + rx + 6) + ' ' + (cy - 6) + ' ' + (cx + rx - 8) + ' ' + (cy - 14) + 'Z" fill="' + hc + '"/>');
    if (h === 'braids') o.push('<path d="M' + (cx - rx - 2) + ' ' + (cy - 2) + 'C' + (cx - rx - 14) + ' ' + (cy + 30) + ' ' + (cx - rx - 10) + ' ' + (cy + 62) + ' ' + (cx - rx) + ' ' + (cy + 72) + 'L' + (cx - rx + 10) + ' ' + (cy + 70) + 'C' + (cx - rx + 4) + ' ' + (cy + 40) + ' ' + (cx - rx + 4) + ' ' + (cy + 20) + ' ' + (cx - rx + 8) + ' ' + (cy - 4) + 'ZM' + (cx + rx + 2) + ' ' + (cy - 2) + 'C' + (cx + rx + 14) + ' ' + (cy + 30) + ' ' + (cx + rx + 10) + ' ' + (cy + 62) + ' ' + (cx + rx) + ' ' + (cy + 72) + 'L' + (cx + rx - 10) + ' ' + (cy + 70) + 'C' + (cx + rx - 4) + ' ' + (cy + 40) + ' ' + (cx + rx - 4) + ' ' + (cy + 20) + ' ' + (cx + rx - 8) + ' ' + (cy - 4) + 'Z" fill="' + hc + '"/>');
    if (h === 'hijab') o.push('<path d="M' + (cx - rx - 16) + ' ' + (cy + 12) + 'C' + (cx - rx - 22) + ' ' + (cy - 54) + ' ' + (cx - 30) + ' ' + (cy - ry - 22) + ' ' + cx + ' ' + (cy - ry - 22) + 'C' + (cx + 30) + ' ' + (cy - ry - 22) + ' ' + (cx + rx + 22) + ' ' + (cy - 54) + ' ' + (cx + rx + 16) + ' ' + (cy + 12) + 'C' + (cx + rx + 22) + ' ' + (cy + 52) + ' ' + (cx + rx + 40) + ' ' + (shoulderTop + 6) + ' ' + (cx + rx + 50) + ' ' + (shoulderTop + 30) + 'L' + (cx - rx - 50) + ' ' + (shoulderTop + 30) + 'C' + (cx - rx - 40) + ' ' + (shoulderTop + 6) + ' ' + (cx - rx - 22) + ' ' + (cy + 52) + ' ' + (cx - rx - 16) + ' ' + (cy + 12) + 'Z" fill="' + hc + '"/>');
    if (h === 'wrap') o.push('<path d="M' + (cx - rx - 8) + ' ' + (cy - 6) + 'C' + (cx - rx - 14) + ' ' + (cy - 50) + ' ' + (cx - 20) + ' ' + (cy - ry - 36) + ' ' + cx + ' ' + (cy - ry - 36) + 'C' + (cx + 20) + ' ' + (cy - ry - 36) + ' ' + (cx + rx + 14) + ' ' + (cy - 50) + ' ' + (cx + rx + 8) + ' ' + (cy - 6) + 'Z" fill="' + hc + '"/><path d="M' + (cx - rx - 6) + ' ' + (cy - 24) + 'C' + (cx - 20) + ' ' + (cy - ry - 14) + ' ' + (cx + 20) + ' ' + (cy - ry - 14) + ' ' + (cx + rx + 6) + ' ' + (cy - 24) + '" fill="none" stroke="' + shade(hc, 40) + '" stroke-width="5" stroke-linecap="round" opacity=".7"/>');

    /* corps */
    var body;
    if (kid) body = 'M' + (cx - shw) + ' 240C' + (cx - shw + 2) + ' 206 ' + (cx - 40) + ' ' + shoulderTop + ' ' + cx + ' ' + shoulderTop + 'C' + (cx + 40) + ' ' + shoulderTop + ' ' + (cx + shw - 2) + ' 206 ' + (cx + shw) + ' 240Z';
    else body = 'M' + (cx - shw - 6) + ' 240C' + (cx - shw) + ' 196 ' + (cx - 50) + ' ' + shoulderTop + ' ' + cx + ' ' + (shoulderTop - 2) + 'C' + (cx + 50) + ' ' + shoulderTop + ' ' + (cx + shw) + ' 196 ' + (cx + shw + 6) + ' 240Z';
    /* cou */
    o.push('<path d="M' + (cx - 14) + ' ' + (cy + 24) + 'L' + (cx - 15) + ' ' + (shoulderTop + 8) + 'L' + (cx + 15) + ' ' + (shoulderTop + 8) + 'L' + (cx + 14) + ' ' + (cy + 24) + 'Z" fill="' + skd + '"/>');
    o.push('<path d="' + body + '" fill="' + out + '"/>');
    o.push('<path d="M' + (cx - shw + 4) + ' 238C' + (cx - shw + 6) + ' 206 ' + (cx - 44) + ' ' + (shoulderTop + 8) + ' ' + cx + ' ' + (shoulderTop + 6) + '" fill="none" stroke="' + outl + '" stroke-width="2" opacity=".35"/>');

    /* tenue : détails */
    var sy = shoulderTop;
    var neckV = function (col, depth) { return '<path d="M' + (cx - 16) + ' ' + (sy + 2) + 'L' + cx + ' ' + (sy + depth) + 'L' + (cx + 16) + ' ' + (sy + 2) + 'Z" fill="' + col + '"/>'; };
    switch (L.out) {
      case 'blazer': o.push('<path d="M' + (cx - 16) + ' ' + (sy + 2) + 'L' + cx + ' ' + (sy + 52) + 'L' + (cx + 16) + ' ' + (sy + 2) + 'Z" fill="#f4f1ec"/>' + '<path d="M' + (cx - 17) + ' ' + (sy + 2) + 'L' + (cx - 4) + ' ' + (sy + 56) + 'L' + (cx - 30) + ' ' + (sy + 70) + 'Z" fill="' + outd + '"/><path d="M' + (cx + 17) + ' ' + (sy + 2) + 'L' + (cx + 4) + ' ' + (sy + 56) + 'L' + (cx + 30) + ' ' + (sy + 70) + 'Z" fill="' + outd + '"/>'); break;
      case 'suit': o.push(neckV('#f4f1ec', 46) + '<path d="M' + (cx - 17) + ' ' + (sy + 2) + 'L' + (cx - 3) + ' ' + (sy + 56) + 'L' + (cx - 34) + ' ' + (sy + 70) + 'Z" fill="' + outd + '"/><path d="M' + (cx + 17) + ' ' + (sy + 2) + 'L' + (cx + 3) + ' ' + (sy + 56) + 'L' + (cx + 34) + ' ' + (sy + 70) + 'Z" fill="' + outd + '"/>' + '<path d="M' + (cx - 5) + ' ' + (sy + 8) + 'h10l3 40-8 8-8-8z" fill="' + (L.tie || '#7a2630') + '"/>'); break;
      case 'shirt': o.push('<path d="M' + (cx - 17) + ' ' + (sy + 1) + 'L' + cx + ' ' + (sy + 22) + 'L' + (cx + 17) + ' ' + (sy + 1) + 'L' + (cx + 24) + ' ' + (sy + 12) + 'L' + cx + ' ' + (sy + 36) + 'L' + (cx - 24) + ' ' + (sy + 12) + 'Z" fill="' + outl + '"/><path d="M' + cx + ' ' + (sy + 22) + 'V' + (sy + 70) + '" stroke="' + outd + '" stroke-width="2" opacity=".5"/>'); break;
      case 'blouse': o.push('<path d="M' + (cx - 17) + ' ' + (sy + 1) + 'Q' + cx + ' ' + (sy + 26) + ' ' + (cx + 17) + ' ' + (sy + 1) + 'Z" fill="' + skd + '"/><path d="M' + (cx - 22) + ' ' + (sy + 4) + 'Q' + cx + ' ' + (sy + 34) + ' ' + (cx + 22) + ' ' + (sy + 4) + '" fill="none" stroke="' + outd + '" stroke-width="3"/>'); break;
      case 'tshirt': o.push('<path d="M' + (cx - 17) + ' ' + (sy + 1) + 'Q' + cx + ' ' + (sy + 16) + ' ' + (cx + 17) + ' ' + (sy + 1) + 'Z" fill="' + skd + '"/><path d="M' + (cx - 18) + ' ' + (sy + 2) + 'Q' + cx + ' ' + (sy + 20) + ' ' + (cx + 18) + ' ' + (sy + 2) + '" fill="none" stroke="' + outd + '" stroke-width="3"/>'); break;
      case 'hoodie': o.push('<path d="M' + (cx - 18) + ' ' + (sy + 2) + 'Q' + cx + ' ' + (sy + 24) + ' ' + (cx + 18) + ' ' + (sy + 2) + '" fill="' + skd + '" stroke="' + outd + '" stroke-width="3"/><path d="M' + (cx - 8) + ' ' + (sy + 20) + 'v22M' + (cx + 8) + ' ' + (sy + 20) + 'v22" stroke="#e8e3da" stroke-width="2" stroke-linecap="round"/>'); break;
      case 'djellaba': o.push('<path d="M' + (cx - 18) + ' ' + (sy + 2) + 'L' + cx + ' ' + (sy + 36) + 'L' + (cx + 18) + ' ' + (sy + 2) + '" fill="' + skd + '" stroke="' + outd + '" stroke-width="3"/><path d="M' + cx + ' ' + (sy + 36) + 'V240" stroke="' + outd + '" stroke-width="2" opacity=".5"/><circle cx="' + cx + '" cy="' + (sy + 44) + '" r="2.4" fill="' + outl + '"/><circle cx="' + cx + '" cy="' + (sy + 58) + '" r="2.4" fill="' + outl + '"/>'); break;
      case 'coat': o.push('<path d="M' + (cx - 20) + ' ' + (sy + 1) + 'L' + (cx - 2) + ' ' + (sy + 46) + 'L' + (cx - 32) + ' ' + (sy + 70) + 'Z" fill="' + outd + '"/><path d="M' + (cx + 20) + ' ' + (sy + 1) + 'L' + (cx + 2) + ' ' + (sy + 46) + 'L' + (cx + 32) + ' ' + (sy + 70) + 'Z" fill="' + outd + '"/>'); break;
      case 'doctor': o.push('<path d="M' + (cx - 16) + ' ' + (sy + 1) + 'L' + cx + ' ' + (sy + 40) + 'L' + (cx + 16) + ' ' + (sy + 1) + 'Z" fill="#6f9fb4"/><path d="M' + (cx - 22) + ' ' + (sy + 1) + 'L' + (cx - 3) + ' ' + (sy + 52) + 'L' + (cx - 36) + ' ' + (sy + 70) + 'Z" fill="#dfe5ea"/><path d="M' + (cx + 22) + ' ' + (sy + 1) + 'L' + (cx + 3) + ' ' + (sy + 52) + 'L' + (cx + 36) + ' ' + (sy + 70) + 'Z" fill="#dfe5ea"/>'); if (L.steth) o.push('<path d="M' + (cx - 20) + ' ' + (sy + 2) + 'C' + (cx - 30) + ' ' + (sy + 40) + ' ' + (cx - 6) + ' ' + (sy + 50) + ' ' + (cx + 2) + ' ' + (sy + 36) + '" fill="none" stroke="#3b4350" stroke-width="3" stroke-linecap="round"/><circle cx="' + (cx + 2) + '" cy="' + (sy + 38) + '" r="5" fill="#9aa4ae" stroke="#3b4350" stroke-width="2"/>'); break;
      case 'scrubs': o.push('<path d="M' + (cx - 17) + ' ' + (sy + 1) + 'L' + cx + ' ' + (sy + 30) + 'L' + (cx + 17) + ' ' + (sy + 1) + 'Z" fill="' + skd + '"/><path d="M' + (cx - 20) + ' ' + (sy + 2) + 'L' + cx + ' ' + (sy + 34) + 'L' + (cx + 20) + ' ' + (sy + 2) + '" fill="none" stroke="' + outd + '" stroke-width="3"/>'); break;
      case 'vest': o.push('<path d="M' + (cx - 18) + ' ' + (sy + 2) + 'L' + (cx - 14) + ' ' + (sy + 70) + 'L' + (cx - 56) + ' ' + (sy + 70) + 'L' + (cx - 60) + ' ' + (sy + 20) + 'Z" fill="' + outl + '" opacity=".0"/><path d="M' + (cx - 16) + ' ' + (sy + 1) + 'L' + cx + ' ' + (sy + 26) + 'L' + (cx + 16) + ' ' + (sy + 1) + 'Z" fill="#e8e3da"/><path d="M' + (cx - 22) + ' ' + (sy + 2) + 'L' + (cx - 6) + ' ' + (sy + 70) + 'M' + (cx + 22) + ' ' + (sy + 2) + 'L' + (cx + 6) + ' ' + (sy + 70) + '" stroke="#f4f1ec" stroke-width="4" opacity=".85"/>'); break;
      case 'robe': o.push('<path d="M' + (cx - 20) + ' ' + (sy + 1) + 'L' + cx + ' ' + (sy + 44) + 'L' + (cx + 20) + ' ' + (sy + 1) + 'Z" fill="#f4f1ec"/><path d="M' + (cx - 5) + ' ' + (sy + 8) + 'h10v34h-10z" fill="#d9d4cc"/><path d="M' + (cx - 6) + ' ' + (sy + 8) + 'v34M' + (cx + 6) + ' ' + (sy + 8) + 'v34" stroke="#bfb9af" stroke-width="1"/>'); break;
      case 'cardigan': o.push('<path d="M' + (cx - 16) + ' ' + (sy + 1) + 'Q' + cx + ' ' + (sy + 26) + ' ' + (cx + 16) + ' ' + (sy + 1) + 'Z" fill="#efe8f2"/><path d="M' + cx + ' ' + (sy + 22) + 'V240" stroke="' + outd + '" stroke-width="2.5"/>'); break;
    }
    if (L.badge) o.push('<path d="M' + (cx + 30) + ' ' + (sy + 6) + 'L' + (cx + 34) + ' ' + (sy + 34) + '" stroke="#e8e3da" stroke-width="2" /><rect x="' + (cx + 25) + '" y="' + (sy + 34) + '" width="18" height="24" rx="3" fill="#f4f1ec" stroke="#c9c2b6"/><circle cx="' + (cx + 34) + '" cy="' + (sy + 42) + '" r="4" fill="#9aa4ae"/><path d="M' + (cx + 29) + ' ' + (sy + 51) + 'h10" stroke="#9aa4ae" stroke-width="2"/>');
    if (L.cane) o.push('<path d="M' + (cx + 78) + ' 120L' + (cx + 62) + ' 238" stroke="#f4f1ec" stroke-width="5" stroke-linecap="round"/><path d="M' + (cx + 76) + ' 150l-2 12M' + (cx + 70) + ' 190l-1 10" stroke="#d6483b" stroke-width="5"/>');

    /* hijab / foulard : devant du buste */
    if (h === 'hijab') o.push('<path d="M' + (cx - rx - 14) + ' ' + (cy + 26) + 'C' + (cx - 40) + ' ' + (sy - 6) + ' ' + (cx - 20) + ' ' + (sy + 12) + ' ' + cx + ' ' + (sy + 20) + 'C' + (cx + 20) + ' ' + (sy + 12) + ' ' + (cx + 40) + ' ' + (sy - 6) + ' ' + (cx + rx + 14) + ' ' + (cy + 26) + 'L' + (cx + rx + 2) + ' ' + (sy + 6) + 'C' + (cx + 20) + ' ' + (sy + 4) + ' ' + (cx - 20) + ' ' + (sy + 4) + ' ' + (cx - rx - 2) + ' ' + (sy + 6) + 'Z" fill="' + hc + '"/><path d="M' + (cx - 30) + ' ' + (sy + 6) + 'C' + (cx - 14) + ' ' + (sy + 18) + ' ' + (cx + 14) + ' ' + (sy + 18) + ' ' + (cx + 30) + ' ' + (sy + 6) + '" fill="none" stroke="' + shade(hc, -30) + '" stroke-width="3" opacity=".6"/>');

    /* tête */
    var earY = cy + 4;
    o.push('<ellipse cx="' + (cx - rx + 1) + '" cy="' + earY + '" rx="6" ry="9" fill="' + skd + '"/><ellipse cx="' + (cx + rx - 1) + '" cy="' + earY + '" rx="6" ry="9" fill="' + skd + '"/>');
    if (L.hearing) o.push('<path d="M' + (cx + rx + 3) + ' ' + (earY - 8) + 'q8 6 2 18" fill="none" stroke="#c9c2b6" stroke-width="3" stroke-linecap="round"/><circle cx="' + (cx + rx + 4) + '" cy="' + (earY + 11) + '" r="3" fill="#c9c2b6"/>');
    o.push('<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + sk + '"/>');
    o.push('<path d="M' + (cx - rx + 6) + ' ' + (cy + 20) + 'C' + (cx - 12) + ' ' + (cy + ry + 2) + ' ' + (cx + 12) + ' ' + (cy + ry + 2) + ' ' + (cx + rx - 6) + ' ' + (cy + 20) + '" fill="none" stroke="' + skd + '" stroke-width="2" opacity=".28"/>');
    o.push('<ellipse cx="' + (cx - 21) + '" cy="' + (cy + 15) + '" rx="8" ry="5" fill="#d9625f" opacity="' + (expr === 'happy' ? .34 : .18) + '"/><ellipse cx="' + (cx + 21) + '" cy="' + (cy + 15) + '" rx="8" ry="5" fill="#d9625f" opacity="' + (expr === 'happy' ? .34 : .18) + '"/>');
    if (L.bruise) o.push('<ellipse cx="' + (cx + 22) + '" cy="' + (cy + 8) + '" rx="8" ry="6" fill="#8b5a8c" opacity=".38"/>');

    /* cheveux avant */
    var fr = '';
    switch (h) {
      case 'short': fr = '<path d="M' + (cx - rx - 2) + ' ' + (cy - 6) + 'C' + (cx - rx - 4) + ' ' + (cy - ry - 8) + ' ' + (cx - 14) + ' ' + (cy - ry - 14) + ' ' + cx + ' ' + (cy - ry - 14) + 'C' + (cx + 22) + ' ' + (cy - ry - 14) + ' ' + (cx + rx + 4) + ' ' + (cy - ry - 8) + ' ' + (cx + rx + 2) + ' ' + (cy - 6) + 'C' + (cx + rx - 4) + ' ' + (cy - 22) + ' ' + (cx + 14) + ' ' + (cy - 30) + ' ' + (cx - 6) + ' ' + (cy - 28) + 'C' + (cx - 20) + ' ' + (cy - 28) + ' ' + (cx - rx + 6) + ' ' + (cy - 20) + ' ' + (cx - rx - 2) + ' ' + (cy - 6) + 'Z" fill="' + hc + '"/>'; break;
      case 'buzz': fr = '<path d="M' + (cx - rx + 1) + ' ' + (cy - 14) + 'C' + (cx - rx + 2) + ' ' + (cy - ry - 4) + ' ' + (cx - 14) + ' ' + (cy - ry - 8) + ' ' + cx + ' ' + (cy - ry - 8) + 'C' + (cx + 14) + ' ' + (cy - ry - 8) + ' ' + (cx + rx - 2) + ' ' + (cy - ry - 4) + ' ' + (cx + rx - 1) + ' ' + (cy - 14) + 'C' + (cx + rx - 8) + ' ' + (cy - 26) + ' ' + (cx - rx + 8) + ' ' + (cy - 26) + ' ' + (cx - rx + 1) + ' ' + (cy - 14) + 'Z" fill="' + hc + '" opacity=".92"/>'; break;
      case 'curly': fr = '<g fill="' + hc + '">' + [[-30, -34], [-16, -44], [0, -48], [16, -44], [30, -34], [-36, -18], [36, -18], [-8, -34], [10, -36]].map(function (p) { return '<circle cx="' + (cx + p[0]) + '" cy="' + (cy + p[1]) + '" r="' + (kid ? 13 : 12) + '"/>'; }).join('') + '</g>'; break;
      case 'long': case 'wavy': case 'bob': fr = '<path d="M' + (cx - rx - 4) + ' ' + (cy + 4) + 'C' + (cx - rx - 8) + ' ' + (cy - ry - 12) + ' ' + (cx + 4) + ' ' + (cy - ry - 16) + ' ' + (cx + rx + 4) + ' ' + (cy - 4) + 'C' + (cx + rx - 2) + ' ' + (cy - 20) + ' ' + (cx + 6) + ' ' + (cy - 34) + ' ' + (cx - 16) + ' ' + (cy - 30) + 'C' + (cx - 24) + ' ' + (cy - 26) + ' ' + (cx - rx + 4) + ' ' + (cy - 14) + ' ' + (cx - rx - 4) + ' ' + (cy + 4) + 'Z" fill="' + hc + '"/>'; break;
      case 'bun': fr = '<circle cx="' + cx + '" cy="' + (cy - ry - 14) + '" r="13" fill="' + hc + '"/><path d="M' + (cx - rx - 2) + ' ' + (cy - 6) + 'C' + (cx - rx - 4) + ' ' + (cy - ry - 8) + ' ' + (cx - 14) + ' ' + (cy - ry - 12) + ' ' + cx + ' ' + (cy - ry - 12) + 'C' + (cx + 14) + ' ' + (cy - ry - 12) + ' ' + (cx + rx + 4) + ' ' + (cy - ry - 8) + ' ' + (cx + rx + 2) + ' ' + (cy - 6) + 'C' + (cx + rx - 8) + ' ' + (cy - 24) + ' ' + (cx - rx + 8) + ' ' + (cy - 24) + ' ' + (cx - rx - 2) + ' ' + (cy - 6) + 'Z" fill="' + hc + '"/>'; break;
      case 'ponytail': fr = '<path d="M' + (cx - rx - 2) + ' ' + (cy - 4) + 'C' + (cx - rx - 4) + ' ' + (cy - ry - 8) + ' ' + (cx - 14) + ' ' + (cy - ry - 12) + ' ' + cx + ' ' + (cy - ry - 12) + 'C' + (cx + 14) + ' ' + (cy - ry - 12) + ' ' + (cx + rx + 4) + ' ' + (cy - ry - 8) + ' ' + (cx + rx + 2) + ' ' + (cy - 4) + 'C' + (cx + rx - 8) + ' ' + (cy - 24) + ' ' + (cx - rx + 8) + ' ' + (cy - 24) + ' ' + (cx - rx - 2) + ' ' + (cy - 4) + 'Z" fill="' + hc + '"/>'; break;
      case 'braids': fr = '<path d="M' + (cx - rx - 2) + ' ' + (cy + 2) + 'C' + (cx - rx - 6) + ' ' + (cy - ry - 10) + ' ' + (cx + 4) + ' ' + (cy - ry - 14) + ' ' + (cx + rx + 2) + ' ' + (cy + 2) + 'C' + (cx + rx - 6) + ' ' + (cy - 22) + ' ' + (cx + 2) + ' ' + (cy - 30) + ' ' + cx + ' ' + (cy - 30) + 'C' + (cx - 10) + ' ' + (cy - 30) + ' ' + (cx - rx + 6) + ' ' + (cy - 22) + ' ' + (cx - rx - 2) + ' ' + (cy + 2) + 'Z" fill="' + hc + '"/>'; break;
      case 'cap': fr = '<path d="M' + (cx - rx - 1) + ' ' + (cy - 14) + 'C' + (cx - rx + 2) + ' ' + (cy - ry - 18) + ' ' + (cx - 16) + ' ' + (cy - ry - 24) + ' ' + cx + ' ' + (cy - ry - 24) + 'C' + (cx + 16) + ' ' + (cy - ry - 24) + ' ' + (cx + rx - 2) + ' ' + (cy - ry - 18) + ' ' + (cx + rx + 1) + ' ' + (cy - 14) + 'Z" fill="#efe9df"/><path d="M' + (cx - rx - 1) + ' ' + (cy - 14) + 'H' + (cx + rx + 1) + '" stroke="#cfc6b8" stroke-width="3"/><path d="M' + (cx - rx - 2) + ' ' + (cy - 10) + 'C' + (cx - rx - 6) + ' ' + (cy) + ' ' + (cx - rx - 4) + ' ' + (cy + 6) + ' ' + (cx - rx - 2) + ' ' + (cy + 8) + 'M' + (cx + rx + 2) + ' ' + (cy - 10) + 'C' + (cx + rx + 6) + ' ' + (cy) + ' ' + (cx + rx + 4) + ' ' + (cy + 6) + ' ' + (cx + rx + 2) + ' ' + (cy + 8) + '" fill="none" stroke="' + hc + '" stroke-width="5" stroke-linecap="round"/>'; break;
    }
    o.push(fr);
    if (h === 'hijab' || h === 'wrap') o.push('<path d="M' + (cx - rx - 2) + ' ' + (cy + 8) + 'C' + (cx - rx - 2) + ' ' + (cy - ry - 4) + ' ' + (cx + rx + 2) + ' ' + (cy - ry - 4) + ' ' + (cx + rx + 2) + ' ' + (cy + 8) + '" fill="none" stroke="' + hc + '" stroke-width="' + (h === 'wrap' ? 9 : 11) + '" stroke-linecap="round"/><path d="M' + (cx - rx + 4) + ' ' + (cy - 14) + 'C' + (cx - 16) + ' ' + (cy - ry + 6) + ' ' + (cx + 16) + ' ' + (cy - ry + 6) + ' ' + (cx + rx - 4) + ' ' + (cy - 14) + '" fill="none" stroke="' + shade(hc, -26) + '" stroke-width="2.4" opacity=".55"/>');

    /* traits du visage : sourcils, yeux, nez, bouche (expression) */
    var ey = cy - 2, brow = cy - 14, ex = kid ? 15 : 14, bc = shade(hc.charAt(0) === '#' ? hc : hc, -10);
    if (L.hc === 'white' || L.hc === 'gray') bc = '#8f8a84';
    var eyeR = kid ? 4.2 : 3.4, eyeRy = kid ? 5 : 4.2, mouthY = cy + (kid ? 22 : 24);
    var browL, browR, mouth, eyeShift = 0;
    switch (expr) {
      case 'worried': browL = 'M' + (cx - ex - 8) + ' ' + (brow + 3) + 'Q' + (cx - ex) + ' ' + (brow - 1) + ' ' + (cx - ex + 8) + ' ' + (brow - 4); browR = 'M' + (cx + ex - 8) + ' ' + (brow - 4) + 'Q' + (cx + ex) + ' ' + (brow - 1) + ' ' + (cx + ex + 8) + ' ' + (brow + 3); mouth = 'M' + (cx - 8) + ' ' + (mouthY + 2) + 'q4 -3 8 -1t8 1'; break;
      case 'sad': browL = 'M' + (cx - ex - 8) + ' ' + (brow + 3) + 'Q' + (cx - ex) + ' ' + brow + ' ' + (cx - ex + 8) + ' ' + (brow - 5); browR = 'M' + (cx + ex - 8) + ' ' + (brow - 5) + 'Q' + (cx + ex) + ' ' + brow + ' ' + (cx + ex + 8) + ' ' + (brow + 3); mouth = 'M' + (cx - 9) + ' ' + (mouthY + 5) + 'q9 -9 18 0'; eyeShift = 1.5; break;
      case 'angry': browL = 'M' + (cx - ex - 8) + ' ' + (brow - 4) + 'L' + (cx - ex + 8) + ' ' + (brow + 3); browR = 'M' + (cx + ex - 8) + ' ' + (brow + 3) + 'L' + (cx + ex + 8) + ' ' + (brow - 4); mouth = 'M' + (cx - 9) + ' ' + (mouthY + 3) + 'q9 -5 18 0'; break;
      case 'happy': browL = 'M' + (cx - ex - 8) + ' ' + (brow) + 'Q' + (cx - ex) + ' ' + (brow - 5) + ' ' + (cx - ex + 8) + ' ' + (brow); browR = 'M' + (cx + ex - 8) + ' ' + brow + 'Q' + (cx + ex) + ' ' + (brow - 5) + ' ' + (cx + ex + 8) + ' ' + brow; mouth = 'M' + (cx - 11) + ' ' + mouthY + 'q11 11 22 0'; break;
      case 'listening': browL = 'M' + (cx - ex - 8) + ' ' + (brow + 1) + 'Q' + (cx - ex) + ' ' + (brow - 5) + ' ' + (cx - ex + 8) + ' ' + (brow - 1); browR = 'M' + (cx + ex - 8) + ' ' + (brow - 1) + 'Q' + (cx + ex) + ' ' + (brow - 5) + ' ' + (cx + ex + 8) + ' ' + (brow + 1); mouth = 'M' + (cx - 8) + ' ' + mouthY + 'q8 5 16 0'; break;
      default: browL = 'M' + (cx - ex - 8) + ' ' + (brow + 1) + 'Q' + (cx - ex) + ' ' + (brow - 3) + ' ' + (cx - ex + 8) + ' ' + (brow + 1); browR = 'M' + (cx + ex - 8) + ' ' + (brow + 1) + 'Q' + (cx + ex) + ' ' + (brow - 3) + ' ' + (cx + ex + 8) + ' ' + (brow + 1); mouth = 'M' + (cx - 8) + ' ' + mouthY + 'q8 3 16 0';
    }
    if (L.hair === 'hijab' && L.kid) { /* aucun */ }
    o.push('<path d="' + browL + '" fill="none" stroke="' + bc + '" stroke-width="' + (kid ? 2.8 : 3.4) + '" stroke-linecap="round"/><path d="' + browR + '" fill="none" stroke="' + bc + '" stroke-width="' + (kid ? 2.8 : 3.4) + '" stroke-linecap="round"/>');
    if (L.darkglasses) {
      o.push('<rect x="' + (cx - ex - 11) + '" y="' + (ey - 7 + eyeShift) + '" width="22" height="14" rx="5" fill="#1b1b1e"/><rect x="' + (cx + ex - 11) + '" y="' + (ey - 7 + eyeShift) + '" width="22" height="14" rx="5" fill="#1b1b1e"/><path d="M' + (cx - 3) + ' ' + (ey - 2) + 'h6" stroke="#1b1b1e" stroke-width="3"/>');
    } else {
      [-1, 1].forEach(function (s) {
        o.push('<ellipse cx="' + (cx + s * ex) + '" cy="' + (ey + eyeShift) + '" rx="' + eyeR + '" ry="' + eyeRy + '" fill="#241815"/><circle cx="' + (cx + s * ex + 1.2) + '" cy="' + (ey + eyeShift - 1.6) + '" r="1.2" fill="#fff"/>');
        if (L.wrinkles) o.push('<path d="M' + (cx + s * (ex + 5)) + ' ' + (ey + 3) + 'l' + (s * 5) + ' 3" stroke="' + skd + '" stroke-width="1.4" opacity=".55"/>');
      });
    }
    o.push('<path d="M' + cx + ' ' + (cy + 6) + 'q-4 9 1 11" fill="none" stroke="' + skd + '" stroke-width="2" stroke-linecap="round" opacity=".7"/>');
    if (L.beard) o.push('<path d="M' + (cx - rx + 4) + ' ' + (cy + 8) + 'C' + (cx - rx + 4) + ' ' + (cy + ry + 14) + ' ' + (cx + rx - 4) + ' ' + (cy + ry + 14) + ' ' + (cx + rx - 4) + ' ' + (cy + 8) + 'C' + (cx + rx - 12) + ' ' + (cy + 20) + ' ' + (cx + 12) + ' ' + (cy + 16) + ' ' + cx + ' ' + (cy + 17) + 'C' + (cx - 12) + ' ' + (cy + 16) + ' ' + (cx - rx + 12) + ' ' + (cy + 20) + ' ' + (cx - rx + 4) + ' ' + (cy + 8) + 'Z" fill="' + (L.beard === 'white' ? '#e4e0da' : hc) + '"/>');
    if (L.stubble) o.push('<path d="M' + (cx - rx + 6) + ' ' + (cy + 12) + 'C' + (cx - rx + 8) + ' ' + (cy + ry + 6) + ' ' + (cx + rx - 8) + ' ' + (cy + ry + 6) + ' ' + (cx + rx - 6) + ' ' + (cy + 12) + 'C' + (cx + 10) + ' ' + (cy + 20) + ' ' + (cx - 10) + ' ' + (cy + 20) + ' ' + (cx - rx + 6) + ' ' + (cy + 12) + 'Z" fill="#241815" opacity=".18"/>');
    if (L.mustache) o.push('<path d="M' + (cx - 14) + ' ' + (cy + 18) + 'q7 -5 14 0q7 -5 14 0q-7 7 -14 4q-7 3 -14 -4z" fill="' + (L.hc === 'gray' ? '#8f8a84' : hc) + '"/>');
    o.push('<path d="' + mouth + '" fill="none" stroke="' + (L.beard || L.mustache ? '#3a2824' : '#9b4a45') + '" stroke-width="' + (kid ? 3 : 3.2) + '" stroke-linecap="round"/>');
    if (L.glasses) o.push('<g fill="none" stroke="#2a2a33" stroke-width="2.6"><circle cx="' + (cx - ex) + '" cy="' + (ey + eyeShift) + '" r="11.5"/><circle cx="' + (cx + ex) + '" cy="' + (ey + eyeShift) + '" r="11.5"/><path d="M' + (cx - 2.5) + ' ' + (ey - 1) + 'h5M' + (cx - ex - 11.5) + ' ' + (ey - 1) + 'L' + (cx - rx - 2) + ' ' + (ey - 3) + 'M' + (cx + ex + 11.5) + ' ' + (ey - 1) + 'L' + (cx + rx + 2) + ' ' + (ey - 3) + '"/></g>');
    if (expr === 'sad' || expr === 'worried') o.push('<path d="M' + (cx - ex - 1) + ' ' + (ey + 9) + 'q-2 5 0 7" fill="none" stroke="#7cb3d6" stroke-width="2" stroke-linecap="round" opacity="' + (expr === 'sad' ? .75 : 0) + '"/>');

    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" role="img" focusable="false" preserveAspectRatio="xMidYMid slice" data-char="' + c.id + '">' + o.join('') + '</svg>';
  }

  /* ----- API ----- */
  function nm(c) { return SWS.i18n.lang === 'ar' ? c.n[0] : c.n[1]; }
  SWS.chars = {
    EXPRESSIONS: ['neutral', 'worried', 'sad', 'angry', 'happy', 'listening'],
    CATEGORIES: ['social', 'beneficiary', 'child', 'elderly', 'family', 'disability', 'health', 'psy', 'manager', 'community'],
    list: function (cat) { return LIB.filter(function (c) { return !cat || c.cat === cat; }); },
    get: function (id) { return BYID[id] || null; },
    name: nm,
    role: function (c) { return SWS.L({ ar: c.r[0], fr: c.r[1], en: c.r[2] }); },
    desc: function (c) { return SWS.L({ ar: c.d[0], fr: c.d[1], en: c.d[2] }); },
    outfit: function (c) { return SWS.L({ ar: c.tenue[0], fr: c.tenue[1], en: c.tenue[2] }); },
    /* opts : { frame:'face'|'bust', pose:'violence'|'poverty'|'jobloss' (mise en scène de la situation), badge:false } */
    portrait: function (id, expr, opts) { var c = BYID[id] || BYID.sw_f1; return render(c, expr, opts); },
    mount: function (el, id, expr, opts) { if (el) el.innerHTML = this.portrait(id, expr, opts); },
    /* carte d'introduction d'un personnage */
    /* over (facultatif) : { n, r, d : {ar,fr,en}, age } pour adapter le personnage au dossier sans toucher à la bibliothèque */
    introCard: function (id, expr, over) {
      var c = BYID[id]; if (!c) return ''; over = over || {};
      var name = over.n ? SWS.L(over.n) : nm(c), role = over.r ? SWS.L(over.r) : this.role(c), desc = over.d ? SWS.L(over.d) : this.desc(c), age = over.age || c.age;
      return '<div class="char-intro" data-char="' + c.id + '"><div class="portrait" data-portrait>' + render(c, expr || 'neutral', { frame: 'bust', pose: over.pose }) + '</div><div>' +
        '<span class="role">' + SWS.esc(role) + '</span><h4>' + SWS.esc(name) + '</h4><p>' + SWS.esc(desc) + '</p>' +
        '<div class="meta"><span>' + SWS.t('char.age') + ' : <b class="num">' + age + '</b> ' + SWS.t('char.years') + '</span><span>' + SWS.esc((SWS.art && SWS.art.outfit(c.id)) || this.outfit(c)) + '</span></div></div></div>';
    },
    /* avatar rond + décoration (cadre de rang) */
    avatar: function (id, deco, size) {
      var d = SWS.data.DECOS.filter(function (x) { return x.id === deco; })[0], ring = d && d.id !== 'none' ? 'box-shadow:0 0 0 2px ' + d.c1 + ',0 0 0 4px ' + d.c2 + ';' : '';
      return '<span class="avatar" style="' + (size ? 'width:' + size + 'px;' : '') + ring + '">' + render(BYID[id] || BYID.sw_f1, 'neutral', { frame: 'face' }) + '</span>';
    },
    avatarChoices: function () { if (SWS.art) { var k = ['sw_m1', 'sw_f1', 'doc_f', 'dis_man', 'fam_father', 'ben_sara'].filter(SWS.art.has); if (k.length) return k; } return LIB.filter(function (c) { return ['social', 'community', 'health', 'psy'].indexOf(c.cat) > -1; }).map(function (c) { return c.id; }); }
  };
})();
