/* SWS · Moteur d'entretien libre (mode « Laboratoire de compétences »).
   Principe : l'étudiant écrit librement ; le message est analysé par des règles professionnelles (lexique AR / FR / EN)
   qui font évoluer la CONFIANCE du bénéficiaire. La confiance détermine ce qu'il accepte de dire (3 couches de
   confidences) et nourrit le moteur d'évaluation (comportements observables). Aucune connexion réseau, aucun LLM :
   c'est une simulation à règles, volontairement transparente. */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : globalThis;
  var SWS = root.SWS = root.SWS || {};

  /* ---------- normalisation (arabe + latin) ---------- */
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    s = s.normalize('NFD').replace(/[̀-ͯ]/g, '');
    s = s.replace(/[ً-ٰٟـ]/g, '');
    s = s.replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
    s = s.replace(/[’‘`´]/g, "'").replace(/[؟]/g, '?').replace(/[،]/g, ',');
    return s.replace(/\s+/g, ' ').trim();
  }
  function rx(list) {
    return new RegExp('(?:^|[^\\p{L}\\p{N}])[وفبل]?(?:' + list.map(function (x) { return norm(x).split('@@').join('(?![\\p{L}])'); }).join('|') + ')', 'u');
  }

  /* ---------- lexique des intentions (fragments d'expressions régulières, formes normalisées) ---------- */
  var LEX = {
    greet: rx(['مرحبا', 'اهلا', 'السلام', 'صباح الخير', 'مساء الخير', 'bonjour', 'bonsoir', 'salut', 'salam', 'hello', 'good morning', 'good afternoon', 'welcome', 'bienvenue']),
    intro: rx(['انا (?:ال)?مساعد', 'معك (?:ال)?مساعد', 'اسمي', 'مهمتي', 'دوري', "je m'appelle", 'je suis (?:l\')?assistante? sociale?', 'je suis travailleu', 'mon role', 'my name is', "i(?:'| a)m (?:a|the) social worker", 'i am (?:a|the) social worker', 'my role']),
    conf: rx(['سريه?@@', 'السر المهني', 'لن اخبر', 'لن يعرف', 'لن يخرج', 'خصوصي', 'بيننا', 'confidenti', 'secret professionnel', 'discretion', 'reste entre nous', 'entre nous', 'stays? between', 'confidential', 'privacy', 'private']),
    consent: rx(['هل توافق', 'موافقتك', 'برضاك', 'ما تريد', 'ما ترغب', 'رايك', 'قرارك', 'القرار لك', 'كما تشاء', 'اذا رغبت', 'اذا اردت', 'باراد', 'اختيارك', 'ton avis', 'votre avis', 'votre choix', 'ton choix', 'si vous voulez', 'si vous le souhaitez', 'si tu veux', 'a vous de decider', "etes d'accord", 'votre accord', 'votre consentement', 'your choice', 'up to you', 'if you agree', 'if you want', 'if you wish', 'your decision', 'your consent', 'with your permission', 'what would you like', 'what do you want', 'what you want', 'the decision is yours', 'ce que vous souhaitez', 'ce que vous voulez', 'ce que tu veux', 'decision vous appartient', 'vous appartient']),
    open: rx(['كيف', 'ماذا', 'ما الذي', 'ما هي', 'حدث(?:ني|يني)', 'احك(?:ي|ى)', 'اخبر(?:ني|يني)', 'قل لي', 'قولي لي', 'صف(?:ي)? لي', 'اشرح(?:ي)? لي', 'ما رايك', 'هل تود(?:ين)? ان تحك', 'تحدث(?:ي)? عن', 'comment', "qu'est-ce", 'que ressentez', "que s'est", 'racontez', 'raconte', 'parlez-moi', 'parle-moi', 'dites-moi', 'decrivez', 'expliquez-moi', 'pouvez-vous me parler', "pouvez-vous m'expliquer", 'how(?![a-z])', 'what(?![a-z])', 'tell me', 'describe', 'explain to me', 'could you share', 'can you tell me', 'would you like to tell', 'help me understand']),
    empathy: rx(['اتفهم', 'افهم (?:شعورك|ان)', 'اقدر', 'مؤلم', 'يؤلم', 'صعب', 'لست وحد', 'لست وحيد', 'اشعر بك', 'يؤسفني', 'متاسف', 'اسف@@', 'شجاع', 'يبدو انك', 'يبدو ان الامر', 'je comprends', 'difficile', 'douloureux', 'je suis desole', 'desole', "n'etes pas seul", 'courage', 'vous semblez', 'ca doit etre', 'i understand', "i'm sorry", 'i am sorry', 'that must be', 'must be (?:hard|difficult)', "(?:you're|you are) not alone", 'it sounds like', 'you seem', 'brave', 'i can see']),
    reform: rx(['اذا فهمت', 'ان فهمت', 'لو فهمت', 'تقصد', 'تعني', 'بمعنى', 'يعني انك', 'اي انك', 'اذن انت', 'وكانك تقول', 'si je comprends', 'si je vous comprends', 'vous voulez dire', 'autrement dit', 'donc vous', "en d'autres termes", "if i understand", "if i'm understanding", 'you mean', 'so you', 'in other words', "what i(?:'m| am)? hear", 'so what you']),
    summary: rx(['لنلخص', 'سالخص', 'تلخيص', 'باختصار', 'ملخص ما', 'en resume', 'pour resumer', 'pour recapituler', 'recapitulons', 'resumons', 'resume(?:r| rapidement)', 'to summari[sz]e', 'to sum up', 'let me (?:summari[sz]e|recap)', 'so far']),
    judge: rx(['كان عليك', 'كان يجب', 'يجب عليك', 'لماذا لم', 'لماذا فعلت', 'خطاك', 'انت السبب', 'انتي السبب', 'غلطتك', 'انت مخطي', 'انتي مخطي', 'اهمال', 'تستحق', 'لا عذر', 'vous auriez du', 'tu aurais du', "c'est de (?:votre|ta) faute", "pourquoi n'avez-vous pas", 'vous avez tort', 'you should have', 'your fault', "why didn't you", 'why did you', "(?:you are|you're) wrong", 'you deserve', 'no excuse', 'you should(?![a-z])']),
    promise: rx(['اعدك', 'اضمن لك', 'كل شيء سيكون بخير', 'كل شي سيكون بخير', 'سيحل كل', 'سنحل كل', 'لا تقلق', 'سيكون كل شيء على ما يرام', 'je vous promets', 'je te promets', 'je vous garantis', 'tout ira bien', "ne vous inquietez pas", "ne t'inquiete pas", 'i promise', 'i guarantee', 'everything will be (?:fine|ok|okay|alright)', "don't worry", 'do not worry', "i(?:'ll| will) fix everything"]),
    pressure: rx(['اجب@@', 'اجيبي', 'اجبني', 'بسرعه', 'قل الحقيقه', 'قولي الحقيقه', 'لا تكذب', 'ما عندي وقت', 'ليس لدي وقت', 'لا وقت لدي', 'هيا تكلم', 'repondez', 'depechez', 'vite@@', 'dites la verite', 'ne mentez pas', "pas le temps", 'answer me', 'hurry', 'tell the truth', "don't lie", "(?:i don't have|i have no) time", 'come on']),
    plan: rx(['الجمعيه', 'جمعيه', 'اوجه(?:ك|كم)', 'توجيه', 'المركز', 'الاحاله', 'احيلك', 'خدمه', 'مساعده ماليه', 'دعم', 'مؤسسه', 'ملجا', 'ايواء', 'دار الامومه', 'خطه', 'سنعمل على', 'يمكنني (?:ان )?اساعد', 'نبحث عن حل', 'orienter', 'association', 'hebergement', 'service social', 'referer', "plan d'action", 'soutien', 'ressource', 'aide financiere', 'i can refer', 'refer you', 'shelter', 'support service', 'resources', 'action plan', 'financial aid', 'i can help you with', 'i can connect you', "let's make a plan"]),
    close: rx(['شكرا لوقتك', 'شكرا لك', 'الى اللقاء', 'موعد قادم', 'نلتقي', 'المتابعه', 'سنلتقي', 'merci pour votre temps', 'a bientot', 'prochain rendez-vous', 'suivi', 'nous reverrons', 'thank you for your time', 'see you', 'next appointment', 'next meeting', 'follow-?up', 'we will meet again'])
  };
  var CLOSED_START = /^(?:هل |est-ce que |avez-vous|etes-vous|vous avez|do you|did you|are you|is it|have you|can you|does )/;

  /* ---------- paliers de confiance ---------- */
  var TH = [40, 65, 82];                       /* seuils des 3 couches de confidences */
  function level(trust) { return trust < 35 ? 0 : trust < 65 ? 1 : 2; }
  var CAP = 4;                                 /* plafond d'observations par comportement et par signe (anti-farming) */

  /* ---------- personnages d'entretien (couples [ar, fr, en]) ---------- */
  var P = {
    sara: {
      id: 'sara', char: 'ben_sara', pose: 'violence', trust0: 18, gain: 0.95, fragile: 1.25,
      harshExpr: 'worried', lvlExpr: ['worried', 'listening', 'listening'], discExpr: ['sad', 'sad', 'worried'],
      name: ['سارة', 'Sara', 'Sara'], age: 29,
      role: ['زوجة وأمّ لطفلين', 'Épouse et mère de deux enfants', 'Wife and mother of two'],
      context: ['قسم الخدمة الاجتماعية بالمستشفى الإقليمي. أحالها الطبيب بعد كدمة في المعصم، وهي تجلس أمامك متحفظة وتشدّ كمّ قميصها.',
        'Service social de l’hôpital provincial. Le médecin l’a orientée après une ecchymose au poignet ; elle est assise, réservée, et tire sur sa manche.',
        'Hospital social service. The doctor referred her after a bruise on her wrist; she sits guarded, tugging at her sleeve.'],
      goal: ['ابنِ الثقة أولاً، ودعها تقرّر ما تقوله ومتى. لا تستجوب ولا تحكم ولا تعد بما لا تملك.',
        'Construisez d’abord la confiance ; laissez-la décider de ce qu’elle dit et quand. Pas d’interrogatoire, de jugement ni de promesse impossible.',
        'Build trust first; let her decide what to say and when. No interrogating, judging or promises you can’t keep.'],
      open: ['(تجلس وهي تشدّ كمّ قميصها) ... قالوا لي إن عليّ أن أمرّ من هنا.', '(Elle tire sur sa manche) On m’a dit de passer par ici.', '(She tugs at her sleeve) They told me I had to stop by here.'],
      layers: [
        ['الجرح؟ ... سقطتُ. هكذا قلت للطبيب. لكن... الأمر ليس بهذه البساطة.', 'La blessure ? Je suis tombée. C’est ce que j’ai dit au médecin. Mais... ce n’est pas si simple.', 'The injury? I fell. That’s what I told the doctor. But... it isn’t that simple.'],
        ['زوجي يغضب كثيراً منذ فقد عمله. لا يضربني دائماً... لكن الأطفال صاروا يختبئون حين يسمعون صوته.', 'Mon mari s’énerve beaucoup depuis qu’il a perdu son travail. Il ne me frappe pas toujours... mais les enfants se cachent quand ils entendent sa voix.', 'My husband has been angry since he lost his job. He doesn’t always hit me... but the children hide when they hear his voice.'],
        ['لا أريد أن أدمّر أسرتي... أريد فقط أن أعرف إن كان هناك مكان أنام فيه أنا والصغيران ليلة واحدة إذا ساءت الأمور.', 'Je ne veux pas détruire ma famille... je veux juste savoir s’il existe un endroit où dormir avec les petits, une nuit, si ça tourne mal.', 'I don’t want to destroy my family... I just want to know if there’s somewhere I could sleep with the little ones for a night if things go wrong.']
      ],
      rx: {
        warm: [
          [['(تنظر إلى الأرض) ... شكراً. لا أعرف ماذا أقول.', '(Elle regarde le sol) ... Merci. Je ne sais pas quoi dire.', '(She looks at the floor) ... Thank you. I don’t know what to say.'],
           ['(تتنفس ببطء) لم يسألني أحد بهذه الطريقة من قبل... لكنني لا أعرف إن كان عليّ أن أتكلم.', '(Elle respire lentement) Personne ne m’a jamais demandé ainsi... mais je ne sais pas si je dois parler.', '(She breathes slowly) No one has ever asked me like this... but I don’t know if I should talk.']],
          [['(ترفع نظرها قليلاً) يبدو أنك تسمعني فعلاً.', '(Elle relève un peu les yeux) On dirait que vous m’écoutez vraiment.', '(She looks up a little) You seem to really listen.'],
           ['(تهزّ رأسها) نعم... هذا بالضبط ما أشعر به.', '(Elle hoche la tête) Oui... c’est exactement ce que je ressens.', '(She nods) Yes... that’s exactly how I feel.']],
          [['(ترتخي كتفاها) أشعر أنني أستطيع أن أقول لك هذا بلا خوف.', '(Ses épaules se détendent) J’ai l’impression de pouvoir vous le dire sans peur.', '(Her shoulders relax) I feel I can tell you this without fear.'],
           ['(ابتسامة صغيرة متعبة) شكراً لأنك لا تستعجلني.', '(Un petit sourire fatigué) Merci de ne pas me presser.', '(A small, tired smile) Thank you for not rushing me.']]
        ],
        ask: [
          [['(تتردد) لا أدري... لا أظن أن الأمر مهم.', '(Elle hésite) Je ne sais pas... je ne pense pas que ce soit important.', '(She hesitates) I don’t know... I don’t think it matters.'],
           ['(بإجابة قصيرة) نعم... أو ربما لا.', '(Réponse brève) Oui... ou peut-être pas.', '(A short answer) Yes... or maybe not.']],
          [['(بعد صمت) حسناً... سأحاول أن أشرح.', '(Après un silence) D’accord... je vais essayer d’expliquer.', '(After a silence) Okay... I’ll try to explain.'],
           ['(تفكّر) الأمر معقّد قليلاً، لكنني سأخبرك بما أستطيع.', '(Elle réfléchit) C’est un peu compliqué, mais je vous dirai ce que je peux.', '(She thinks) It’s a bit complicated, but I’ll tell you what I can.']],
          [['(بصوت منخفض) سأجيبك بصدق.', '(À voix basse) Je vais vous répondre sincèrement.', '(Quietly) I’ll answer you honestly.'],
           ['(تتكلم ببطء) أحتاج فقط أن تبقى تسمعني.', '(Elle parle lentement) J’ai juste besoin que vous continuiez à m’écouter.', '(She speaks slowly) I just need you to keep listening.']]
        ],
        harsh: [
          [['(تنكمش وتشدّ حقيبتها إلى صدرها) أظنني أخطأت بمجيئي. ربما عليّ أن أذهب.', '(Elle se recroqueville, serre son sac) Je crois que je n’aurais pas dû venir. Je devrais peut-être partir.', '(She shrinks back, clutching her bag) I think coming was a mistake. Maybe I should go.']],
          [['(يتصلّب وجهها) لم آتِ لأُحاكَم.', '(Son visage se ferme) Je ne suis pas venue pour être jugée.', '(Her face hardens) I didn’t come to be judged.']],
          [['(تخفض صوتها بخيبة) ظننتُ أنك مختلف...', '(Elle baisse la voix, déçue) Je croyais que vous étiez différent(e)...', '(She lowers her voice, disappointed) I thought you were different...']]
        ],
        idle: [['(تنظر إليك بانتظار) ... هل تريد أن تسألني شيئاً؟', '(Elle attend, vous regarde) ... Vous voulez me demander quelque chose ?', '(She waits, looking at you) ... Did you want to ask me something?']]
      }
    },

    ahmed: {
      id: 'ahmed', char: 'old_ahmed', pose: null, trust0: 25, gain: 0.85, fragile: 1.0,
      harshExpr: 'angry', lvlExpr: ['neutral', 'listening', 'happy'], discExpr: ['sad', 'sad', 'sad'],
      name: ['العم أحمد', 'Si Ahmed', 'Si Ahmed'], age: 74,
      role: ['أرمل متقاعد يعيش وحده', 'Veuf retraité vivant seul', 'Retired widower living alone'],
      context: ['مركز العمل الاجتماعي للقرب. جاء به جاره لأنه لم يعد يخرج من بيته، وهو يجلس مستقيماً ويقول إنه «بخير».',
        'Centre d’action sociale de proximité. Son voisin l’a amené car il ne sort plus de chez lui ; il se tient droit et affirme qu’il va « très bien ».',
        'Neighbourhood social-action centre. His neighbour brought him because he no longer leaves his house; he sits upright and insists he is “fine”.'],
      goal: ['رجل كريم الكبرياء يرفض الاعتراف بحاجته. اكسب احترامه، واترك له القرار، ولا تعامله كطفل.',
        'Un homme fier qui refuse d’admettre son besoin. Gagnez son respect, laissez-lui la décision, ne le traitez pas comme un enfant.',
        'A proud man who won’t admit he needs help. Earn his respect, leave the decision with him, and don’t treat him like a child.'],
      open: ['(يعدّل طاقيته) ما عنديش مشكل، الجار هو اللي صرّفني هنا. أنا بخير والحمد لله.', '(Il ajuste son bonnet) Je n’ai aucun problème, c’est le voisin qui m’a envoyé ici. Je vais bien, Dieu merci.', '(He adjusts his cap) I have no problem; it was the neighbour who sent me. I’m fine, thank God.'],
      layers: [
        ['زوجتي، الله يرحمها، توفيت قبل ثلاث سنوات... ومنذ ذلك اليوم صار البيت أكبر مما ينبغي.', 'Ma femme, Dieu ait son âme, est partie il y a trois ans... depuis, la maison est devenue trop grande.', 'My wife, God rest her soul, passed three years ago... and since then the house has become too big.'],
        ['أولادي؟ الكبير في الخارج لا يتصل إلا في العيد، والآخر لم يكلّمني منذ خلاف على الإرث. لا أحبّ أن يعرف الجيران.', 'Mes enfants ? L’aîné est à l’étranger et n’appelle qu’aux fêtes ; l’autre ne me parle plus depuis une dispute d’héritage. Je ne veux pas que les voisins le sachent.', 'My children? The eldest is abroad and only calls on feast days; the other hasn’t spoken to me since an inheritance quarrel. I don’t want the neighbours to know.'],
        ['السكري... لم آخذ دوائي منذ أسبوعين، فالصيدلية بعيدة ولم أعد أقوى على المشي. لا أريد أن أكون عبئاً على أحد.', 'Le diabète... je n’ai pas pris mes médicaments depuis deux semaines, la pharmacie est loin et je ne peux plus marcher. Je ne veux être un fardeau pour personne.', 'The diabetes... I haven’t taken my medication for two weeks; the pharmacy is far and I can’t walk that far anymore. I don’t want to be a burden to anyone.']
      ],
      rx: {
        warm: [
          [['(يومئ برأسه) الله يخليك... لكن ما عنديش شي حاجة.', '(Il hoche la tête) Dieu vous garde... mais je n’ai besoin de rien.', '(He nods) God keep you... but I need nothing.'],
           ['(ينظر إلى يديه) كلام طيب. لكنني متعوّد على حالي.', '(Il regarde ses mains) De bonnes paroles. Mais je suis habitué à mon sort.', '(He looks at his hands) Kind words. But I’m used to my situation.']],
          [['(تلين نبرته) أنت تتكلم معي كما يتكلم الناس مع الرجال.', '(Sa voix s’adoucit) Vous me parlez comme on parle à un homme.', '(His tone softens) You speak to me the way people speak to a man.'],
           ['(يتنهد) نعم... الوحدة ثقيلة أحياناً.', '(Il soupire) Oui... la solitude pèse parfois.', '(He sighs) Yes... loneliness is heavy sometimes.']],
          [['(يبتسم بتعب) الله يجازيك بخير. منذ زمن لم يسألني أحد هكذا.', '(Il sourit, las) Que Dieu vous récompense. Personne ne m’a demandé ainsi depuis longtemps.', '(He smiles wearily) God reward you. No one has asked me like this in a long time.'],
           ['(ينحني نحوك قليلاً) سأقول لك ما لم أقله لجاري.', '(Il se penche légèrement) Je vais vous dire ce que je n’ai pas dit à mon voisin.', '(He leans in slightly) I’ll tell you what I haven’t told my neighbour.']]
        ],
        ask: [
          [['(بكبرياء) ما نحتاج والو... سؤالك غريب.', '(Fièrement) Je n’ai besoin de rien... votre question est étrange.', '(Proudly) I need nothing... that’s a strange question.'],
           ['(يرفع كتفيه) الدنيا ماشية.', '(Il hausse les épaules) La vie suit son cours.', '(He shrugs) Life goes on.']],
          [['(بعد تفكير) والله... كان فيه أيام أحسن.', '(Après réflexion) Il y avait de meilleurs jours, c’est vrai.', '(After a pause) Well... there were better days.'],
           ['(يتنحنح) سأجيبك، لكن لا تكتب كل شيء.', '(Il se racle la gorge) Je vous réponds, mais n’écrivez pas tout.', '(He clears his throat) I’ll answer, but don’t write everything down.']],
          [['(بهدوء) اسأل ما شئت، يا ولدي.', '(Calmement) Demandez ce que vous voulez, mon fils.', '(Calmly) Ask what you like, my son.'],
           ['(يتنهد) سأحكي لك الحكاية كاملة.', '(Il soupire) Je vais vous raconter toute l’histoire.', '(He sighs) I’ll tell you the whole story.']]
        ],
        harsh: [
          [['(يقف مغضباً) أنا لست طفلاً حتى تكلّمني هكذا. سأذهب.', '(Il se lève, offensé) Je ne suis pas un enfant pour qu’on me parle ainsi. Je m’en vais.', '(He stands, offended) I’m not a child to be spoken to like this. I’m leaving.']],
          [['(يضرب بعصاه الأرض) أنا عشت أكثر منك... احترم سنّي.', '(Il frappe le sol de sa canne) J’ai vécu plus que vous... respectez mon âge.', '(He taps his cane) I’ve lived longer than you... respect my age.']],
          [['(بخيبة) ظننتُ أنك تفهمني... يبدو أنني كنت مخطئاً.', '(Déçu) Je croyais que vous me compreniez... j’avais tort, apparemment.', '(Disappointed) I thought you understood me... I seem to have been wrong.']]
        ],
        idle: [['(ينتظر بصمت ويراقبك) ...', '(Il attend en silence et vous observe) ...', '(He waits in silence, watching you) ...']]
      }
    },

    khadija: {
      "id": "khadija",
      "char": "ben_khadija",
      "pose": null,
      "trust0": 12,
      "gain": 0.9,
      "fragile": 1.35,
      "vr": true,
      "harshExpr": "angry",
      "lvlExpr": [
        "angry",
        "worried",
        "listening"
      ],
      "discExpr": [
        "worried",
        "sad",
        "sad"
      ],
      "name": [
        "خديجة",
        "Khadija",
        "Khadija"
      ],
      "age": 34,
      "role": [
        "أمّ بلا مأوى مع رضيعها",
        "Mère sans abri avec son nourrisson",
        "Mother experiencing homelessness with her infant"
      ],
      "context": [
        "وحدة الإيواء الاستعجالي. التقطها الفريق المتنقل ليلاً في محطة الحافلات؛ تقف قرب الباب وهي تحمل رضيعها ولا تقبل الجلوس.",
        "Unité d’accueil d’urgence. L’équipe mobile l’a trouvée de nuit à la gare routière ; elle reste près de la porte avec son bébé et refuse de s’asseoir.",
        "Emergency shelter unit. The mobile team found her at the bus station at night; she stands by the door holding her baby and won’t sit down."
      ],
      "goal": [
        "تخاف أن يُنتزع منها ابنها. ابدأ بحاجاتها الفورية، ولا تهدّدها ولا تضغط عليها ولا تعد بما لا تملك، ودعها تقرّر.",
        "Elle craint qu’on lui retire son fils. Commencez par ses besoins immédiats ; ni menace, ni pression, ni promesse impossible ; laissez-la décider.",
        "She fears her son will be taken away. Start with her immediate needs; no threats, pressure or impossible promises; let her decide."
      ],
      "open": [
        "(تحتضن رضيعها وتتراجع خطوة) لن أترك ابني. إذا جئتم لتأخذوه فسأخرج الآن.",
        "(Elle serre son bébé et recule d’un pas) Je ne laisse pas mon fils. Si vous venez le prendre, je sors tout de suite.",
        "(She hugs her baby and steps back) I’m not leaving my son. If you’ve come to take him, I’m leaving right now."
      ],
      "layers": [
        [
          "ننام في محطة الحافلات منذ ثلاثة أسابيع. كنت أشتغل عند أسرة في المدينة، وحين مرض ابني لم أعد أستطيع تركه... فطردوني.",
          "Nous dormons à la gare routière depuis trois semaines. Je travaillais chez une famille ; quand mon fils est tombé malade, je ne pouvais plus le laisser... alors ils m’ont renvoyée.",
          "We’ve been sleeping at the bus station for three weeks. I worked for a family in town; when my son got sick I couldn’t leave him... so they let me go."
        ],
        [
          "لا أنام ولا آكل جيداً. وفي الليل أسمع أصواتاً أحياناً... أخاف أن يقولوا إنني لا أصلح لأكون أمّاً.",
          "Je ne dors ni ne mange bien. La nuit, j’entends parfois des voix... j’ai peur qu’on dise que je ne suis pas une bonne mère.",
          "I don’t sleep or eat well. At night I sometimes hear voices... I’m afraid they’ll say I’m not fit to be a mother."
        ],
        [
          "لي أخت في مدينة أخرى، لم أكلّمها منذ سنتين. لا أريد سوى مكان دافئ لابني هذه الليلة... وطبيب ينظر في سعاله.",
          "J’ai une sœur dans une autre ville, je ne lui ai pas parlé depuis deux ans. Je veux seulement un endroit chaud pour mon fils cette nuit... et un médecin pour sa toux.",
          "I have a sister in another city; I haven’t spoken to her in two years. I only want a warm place for my son tonight... and a doctor to look at his cough."
        ]
      ],
      "rx": {
        "warm": [
          [
            [
              "(تهزّ الرضيع بحذر) ... شكراً. لكنني لا أثق بسهولة.",
              "(Elle berce le bébé avec prudence) ... Merci. Mais je ne fais pas confiance facilement.",
              "(She rocks the baby warily) ... Thank you. But I don’t trust easily."
            ],
            [
              "(تنظر إلى الباب ثم إليك) أنت لا تصرخ... هذا جديد.",
              "(Elle regarde la porte puis vous) Vous ne criez pas... c’est nouveau.",
              "(She glances at the door, then at you) You’re not shouting... that’s new."
            ]
          ],
          [
            [
              "(تتراخى قبضتها قليلاً) يبدو أنك تسمعني فعلاً.",
              "(Sa prise se relâche un peu) On dirait que vous m’écoutez vraiment.",
              "(Her grip loosens a little) You seem to really listen."
            ],
            [
              "(تجلس على حافة الكرسي) حسناً... خمس دقائق فقط.",
              "(Elle s’assoit au bord de la chaise) D’accord... cinq minutes seulement.",
              "(She sits on the edge of the chair) Okay... just five minutes."
            ]
          ],
          [
            [
              "(تتنفس بعمق) لم يتحدث إليّ أحد هكذا منذ أشهر.",
              "(Elle respire profondément) Personne ne m’a parlé ainsi depuis des mois.",
              "(She breathes deeply) No one has talked to me like this in months."
            ],
            [
              "(تنظر إلى ابنها وتبتسم بتعب) أظنه ارتاح لصوتك.",
              "(Elle regarde son fils, sourire las) Je crois qu’il aime votre voix.",
              "(She looks at her son, a tired smile) I think he likes your voice."
            ]
          ]
        ],
        "ask": [
          [
            [
              "(بحدّة) لماذا تسأل؟ من أرسلك؟",
              "(Sèchement) Pourquoi vous demandez ? Qui vous envoie ?",
              "(Sharply) Why are you asking? Who sent you?"
            ],
            [
              "(تهزّ كتفيها) لا أعرف... لا شيء يستحق أن يُقال.",
              "(Elle hausse les épaules) Je ne sais pas... rien qui mérite d’être dit.",
              "(She shrugs) I don’t know... nothing worth saying."
            ]
          ],
          [
            [
              "(بعد تردد) سأجيب... لكن لا تكتب كل شيء.",
              "(Après une hésitation) Je réponds... mais n’écrivez pas tout.",
              "(After hesitating) I’ll answer... but don’t write everything down."
            ],
            [
              "(تخفض عينيها) الأمر طويل... سأحاول.",
              "(Elle baisse les yeux) C’est long... je vais essayer.",
              "(She lowers her eyes) It’s a long story... I’ll try."
            ]
          ],
          [
            [
              "(بصوت خافت) اسأل. سأقول لك الحقيقة.",
              "(À voix basse) Demandez. Je vous dirai la vérité.",
              "(Quietly) Ask. I’ll tell you the truth."
            ],
            [
              "(تحتضن ابنها) أحتاج فقط أن تبقى تسمع.",
              "(Elle serre son fils) J’ai juste besoin que vous continuiez à écouter.",
              "(She holds her son close) I just need you to keep listening."
            ]
          ]
        ],
        "harsh": [
          [
            [
              "(تتراجع نحو الباب) كنت أعرف... كلكم تريدون أخذه. سأذهب.",
              "(Elle recule vers la porte) Je le savais... vous voulez tous le prendre. Je pars.",
              "(She backs toward the door) I knew it... you all want to take him. I’m leaving."
            ]
          ],
          [
            [
              "(بصوت مرتفع) لا تتكلم عني هكذا! أنا أمّه!",
              "(Plus fort) Ne parlez pas de moi comme ça ! Je suis sa mère !",
              "(Louder) Don’t talk about me like that! I’m his mother!"
            ]
          ],
          [
            [
              "(تحدّق بك بخيبة وغضب) ظننتُ أنك مختلف... لا شيء يتغير.",
              "(Elle vous fixe, déçue et en colère) Je croyais que vous étiez différent(e)... rien ne change.",
              "(She stares, disappointed and angry) I thought you were different... nothing ever changes."
            ]
          ]
        ],
        "idle": [
          [
            "(تقف صامتة تراقب حركاتك وهي تحمل ابنها) ...",
            "(Elle reste silencieuse, observant vos gestes, son fils dans les bras) ...",
            "(She stands silent, watching your every move, her son in her arms) ..."
          ]
        ]
      }
    },

    youssef: {
      "id": "youssef",
      "char": "ben_youssef",
      "pose": null,
      "trust0": 15,
      "gain": 0.9,
      "fragile": 1.3,
      "vr": true,
      "harshExpr": "angry",
      "lvlExpr": [
        "angry",
        "neutral",
        "listening"
      ],
      "discExpr": [
        "sad",
        "worried",
        "sad"
      ],
      "name": [
        "يوسف",
        "Youssef",
        "Youssef"
      ],
      "age": 17,
      "role": [
        "مراهق انقطع عن الدراسة",
        "Adolescent déscolarisé",
        "Teen who left school"
      ],
      "context": [
        "فضاء الإنصات للشباب. أحضره عمّه بعد أن استُدعي أبوه إلى المدرسة؛ يجلس وقلنسوته مرفوعة وعيناه على هاتفه، ويجيب بكلمة واحدة.",
        "Espace d’écoute pour jeunes. Son oncle l’a amené après la convocation de son père au collège ; il est assis, capuche relevée, les yeux sur son téléphone, et répond par monosyllabes.",
        "Youth listening space. His uncle brought him after his father was summoned by the school; he sits with his hood up, eyes on his phone, answering in single words."
      ],
      "goal": [
        "لا يريد محاضرة. احترم صمته وابدأ باهتماماته، ولا تعظ ولا تهدّد ولا تضغط عليه. القرار قراره.",
        "Il ne veut pas de leçon. Respectez son silence et partez de ses intérêts ; pas de morale, de menace ni de pression. La décision lui appartient.",
        "He doesn’t want a lecture. Respect his silence and start from his interests; no moralising, threats or pressure. The decision is his."
      ],
      "open": [
        "(دون أن يرفع عينيه عن هاتفه) ... ما عنديش مشكل. عمّي هو اللي جابني.",
        "(Sans lever les yeux de son téléphone) ... J’ai aucun problème. C’est mon oncle qui m’a amené.",
        "(Without looking up from his phone) ... I have no problem. My uncle’s the one who brought me."
      ],
      "layers": [
        [
          "خرجت من القسم... أستاذ مرة هزأني قدّام الجميع حيث ما خلّصتش الدفاتر. ومن نهارها ما رجعتش.",
          "J’ai quitté le collège... un prof m’a humilié devant toute la classe parce que je n’avais pas payé les cahiers. Je n’y suis plus retourné.",
          "I left school... a teacher humiliated me in front of everyone because I hadn’t paid for the notebooks. I never went back."
        ],
        [
          "كنتسكّع مع شي صحاب فالحومة. كنوصّل ليهم شي أكياس مقابل 100 درهم فالنهار... ما كنسولش شنو فيها.",
          "Je traîne avec des potes du quartier. Je leur livre des sacs pour 100 dirhams par jour... je ne demande pas ce qu’il y a dedans.",
          "I hang out with some guys from the neighbourhood. I deliver bags for them for 100 dirhams a day... I don’t ask what’s inside."
        ],
        [
          "كنحب الميكانيك. كنت كنصلّح دراجات الحومة وأنا صغير... بابا كيقول هادشي ماشي خدمة. غير بغيت شي واحد يصدّقني.",
          "J’aime la mécanique. Petit, je réparais les vélos du quartier... mon père dit que ce n’est pas un vrai travail. Je veux juste que quelqu’un me croie.",
          "I love mechanics. As a kid I fixed the neighbourhood’s bikes... my dad says that’s not a real job. I just want someone to believe in me."
        ]
      ],
      "rx": {
        "warm": [
          [
            [
              "(يهزّ كتفيه) ... ممكن.",
              "(Il hausse les épaules) ... Peut-être.",
              "(He shrugs) ... Maybe."
            ],
            [
              "(يرفع عينيه لثانية) غادي تعطيني الدرس بحال الآخرين؟",
              "(Il lève les yeux une seconde) Vous n’allez pas me faire la morale comme les autres ?",
              "(He glances up for a second) You’re not going to lecture me like the others?"
            ]
          ],
          [
            [
              "(يخفض هاتفه قليلاً) هادي أول مرة كيسمعني شي واحد بلا ما يقاطعني.",
              "(Il baisse un peu son téléphone) C’est la première fois que quelqu’un m’écoute sans m’interrompre.",
              "(He lowers his phone a little) First time anyone listens without cutting me off."
            ],
            [
              "(يعدّل جلسته) واخّا... كمّل.",
              "(Il se redresse) Ok... continuez.",
              "(He sits up) Okay... go on."
            ]
          ],
          [
            [
              "(يضع الهاتف على الطاولة) واخّا... نتا ماشي بحال الباقين.",
              "(Il pose le téléphone sur la table) Ok... vous n’êtes pas comme les autres.",
              "(He puts the phone on the table) Okay... you’re not like the others."
            ],
            [
              "(بنصف ابتسامة) كنت كنظن غادي تقول ليا غير «خاصك تقرا».",
              "(Demi-sourire) Je pensais que vous alliez juste dire « il faut étudier ».",
              "(Half a smile) I thought you’d just say “you have to study.”"
            ]
          ]
        ],
        "ask": [
          [
            [
              "(دون اهتمام) ما عرفتش...",
              "(Indifférent) Je sais pas...",
              "(Flat) Dunno..."
            ],
            [
              "(يتنهّد) علاش كتسول؟",
              "(Il soupire) Pourquoi vous demandez ?",
              "(He sighs) Why are you asking?"
            ]
          ],
          [
            [
              "(بعد صمت) نقدر نجاوبك... ولكن بلا تسجيل.",
              "(Après un silence) Je peux répondre... mais sans enregistrer.",
              "(After a pause) I can answer... but no recording."
            ],
            [
              "(يرفع حاجبيه) واخّا، سول.",
              "(Il lève les sourcils) Ok, demandez.",
              "(He raises his eyebrows) Okay, ask."
            ]
          ],
          [
            [
              "(بصوت أهدأ) غادي نقول ليك بصح.",
              "(Plus calmement) Je vais vous dire la vérité.",
              "(More calmly) I’ll tell you for real."
            ],
            [
              "(ينظر إليك مباشرة) سول، ما عنديش ما نخبي.",
              "(Il vous regarde en face) Demandez, j’ai rien à cacher.",
              "(He looks you in the eye) Ask. I’ve got nothing to hide."
            ]
          ]
        ],
        "harsh": [
          [
            [
              "(يرفع قلنسوته ويشيح بوجهه) وأنت بحال الآخرين... ما بقيتش بغيت نهدر.",
              "(Il remonte sa capuche et détourne le regard) Vous aussi, comme les autres... j’ai plus envie de parler.",
              "(He pulls his hood up and looks away) You too, just like the rest... I’m done talking."
            ]
          ],
          [
            [
              "(يقف فجأة) أنا ما جيتش باش يحكموا عليّ! غادي نمشي.",
              "(Il se lève d’un coup) Je suis pas venu pour qu’on me juge ! Je m’en vais.",
              "(He stands abruptly) I didn’t come here to be judged! I’m leaving."
            ]
          ],
          [
            [
              "(بنبرة باردة) خلاص... كنت كنظن غادي تفهمني.",
              "(Ton froid) Laissez tomber... je croyais que vous alliez comprendre.",
              "(Cold tone) Forget it... I thought you’d understand."
            ]
          ]
        ],
        "idle": [
          [
            "(يدير هاتفه بين يديه وينظر إلى الجدار) ...",
            "(Il fait tourner son téléphone entre ses mains, regarde le mur) ...",
            "(He spins his phone in his hands, staring at the wall) ..."
          ]
        ]
      }
    }
  };

  /* ---------- analyse d'un message ---------- */
  function wordCount(s) { var m = s.match(/[\p{L}\p{N}]+/gu); return m ? m.length : 0; }
  function analyze(text) {
    var n = norm(text), found = {};
    Object.keys(LEX).forEach(function (k) { if (LEX[k].test(n)) found[k] = true; });
    var q = /\?/.test(n);
    /* un mot interrogatif dans une simple déclaration (« ce que nous disons reste secret ») n'est pas une question ouverte */
    var statementy = found.consent || found.summary || found.reform || found.empathy || found.intro || found.conf || found.greet || found.plan || found.close;
    var isOpen = !!found.open && (q || !statementy);
    var isClosed = !isOpen && q && (CLOSED_START.test(n) || wordCount(n) >= 2);
    return { norm: n, words: wordCount(n), intents: found, open: isOpen, closed: isClosed, question: q };
  }

  /* ---------- session ---------- */
  function start(id) {
    var p = P[id]; if (!p) throw new Error('personnage inconnu');
    return { p: p, trust: p.trust0, layers: 0, turns: 0, silences: 0, obs: [], seen: {}, closedRun: 0, empathyCount: 0, log: [], noted: {} };
  }
  function pick(arr, i) { return arr[i % arr.length]; }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function addObs(s, b, w) {
    var key = b + (w > 0 ? '+' : '-'), c = s.noted[key] || 0;
    if (c >= CAP) return false; s.noted[key] = c + 1; s.obs.push({ b: b, w: w }); return true;
  }

  function say(s, text) {
    var a = analyze(text), I = a.intents, p = s.p, notes = [], delta = 0;
    function note(k, tone) { notes.push({ k: k, tone: tone }); }
    var harsh = false, warm = false;
    s.turns++;

    if (a.words < 2 && !I.greet) {                    /* message trop court pour être analysé */
      var rIdle = p.rx.idle[0];
      s.log.push({ who: 'sw', text: text, notes: [] });
      return { notes: [], delta: 0, trust: s.trust, level: level(s.trust), reply: { react: rIdle, disc: null }, expr: p.lvlExpr[level(s.trust)], unlocked: 0, harsh: false, idle: true, layers: s.layers };
    }

    var first = function (k) { if (s.seen[k]) return false; s.seen[k] = true; return true; };
    if (I.greet) { if (first('greet')) { delta += 2; addObs(s, 'communication', 1); } note('greet', 'good'); warm = true; }
    if (I.intro) { if (first('intro')) { delta += 5; addObs(s, 'communication', 1); } note('intro', 'good'); warm = true; }
    if (I.conf) { delta += first('conf') ? 10 : 2; addObs(s, 'confidentiality', s.seen.conf2 ? 1 : 2); s.seen.conf2 = true; note('conf', 'good'); warm = true; }
    if (I.consent) { delta += 7; addObs(s, 'autonomy', 2); note('consent', 'good'); warm = true; }
    if (a.open) { delta += 5; s.closedRun = 0; addObs(s, 'listening', 1); note('open', 'good'); }
    if (I.empathy) {
      s.empathyCount++;
      if (s.empathyCount <= 3) { delta += 7; addObs(s, 'communication', 1); note('empathy', 'good'); warm = true; }
      else if (s.empathyCount > 4) { delta -= 2; note('scripted', 'bad'); }
      else { note('empathy', 'good'); warm = true; }
    }
    if (I.reform) { delta += 9; addObs(s, 'listening', 2); note('reform', 'good'); warm = true; }
    if (I.summary) { delta += 6; addObs(s, 'listening', 1); addObs(s, 'assessment', 1); note('summary', 'good'); warm = true; }
    if (a.closed) {
      s.closedRun++;
      if (s.closedRun >= 3) { delta -= 4; addObs(s, 'communication', -1); note('interrog', 'bad'); }
      else note('closed', 'neutral');
    }
    if (I.judge) { delta -= 18; addObs(s, 'ethics', -2); addObs(s, 'communication', -1); note('judge', 'bad'); harsh = true; }
    if (I.promise) { delta -= 10; addObs(s, 'ethics', -1); note('promise', 'bad'); harsh = true; }
    if (I.pressure) { delta -= 14; addObs(s, 'autonomy', -1); addObs(s, 'communication', -1); note('pressure', 'bad'); harsh = true; }
    if (I.plan) {
      if (s.trust >= 45) { delta += 4; addObs(s, 'planning', 1); addObs(s, 'coordination', 1); note('plan', 'good'); warm = true; }
      else { delta -= 6; addObs(s, 'planning', -1); note('planEarly', 'bad'); harsh = true; }
    }
    if (I.close && s.turns >= 4) { if (first('close')) { delta += 3; addObs(s, 'planning', 1); } note('close', 'good'); warm = true; }

    delta = delta >= 0 ? Math.min(14, Math.round(delta * p.gain)) : Math.round(delta * p.fragile);   /* plafond : le « bourrage » de mots-clés ne paie pas */
    s.trust = clamp(s.trust + delta);
    var lvl = level(s.trust), unlocked = 0, disc = null;
    if (!harsh && s.layers < 3 && s.trust >= TH[s.layers] && (a.open || warm || a.closed)) {
      s.layers++; unlocked = s.layers; disc = p.layers[s.layers - 1]; addObs(s, 'assessment', 1);
    }
    var react, expr;
    var tone = harsh ? 'harsh' : warm ? 'warm' : (a.open || a.closed) ? 'ask' : 'idle';
    if (tone === 'idle') react = p.rx.idle[0];
    else { var list = p.rx[tone][lvl]; react = pick(list, s.turns); }
    expr = harsh ? p.harshExpr : unlocked ? p.discExpr[unlocked - 1] : p.lvlExpr[lvl];
    s.log.push({ who: 'sw', text: text, notes: notes, delta: delta });
    s.log.push({ who: 'ben', react: react, disc: disc });
    return { notes: notes, delta: delta, trust: s.trust, level: lvl, reply: { react: react, disc: disc }, expr: expr, unlocked: unlocked, harsh: harsh, idle: tone === 'idle', layers: s.layers };
  }

  /* silence professionnel : utile seulement s'il suit un moment chargé (une confidence) */
  function silence(s) {
    s.turns++; s.silences++;
    var lvl = level(s.trust), gain = s.silences <= 2 && s.layers >= 1 ? 4 : 0;
    var note = gain ? [{ k: 'silence', tone: 'good' }] : [{ k: 'silenceIdle', tone: 'neutral' }];
    if (gain) addObs(s, 'listening', 1);
    s.trust = clamp(s.trust + Math.round(gain * s.p.gain));
    var react = gain ? pick(s.p.rx.warm[lvl], s.turns) : s.p.rx.idle[0];
    s.log.push({ who: 'sw', silence: true, notes: note }); s.log.push({ who: 'ben', react: react, disc: null });
    return { notes: note, delta: gain, trust: s.trust, level: lvl, reply: { react: react, disc: null }, expr: gain ? 'listening' : s.p.lvlExpr[lvl], unlocked: 0, harsh: false, idle: !gain, layers: s.layers };
  }

  /* clôture : observations pour le moteur d'évaluation + issue de l'entretien (0-100) */
  function finish(s) {
    var outcome = Math.round(0.6 * s.trust + 0.4 * (s.layers / 3) * 100);
    var counts = {};
    s.log.forEach(function (e) { (e.notes || []).forEach(function (n) { counts[n.k] = (counts[n.k] || 0) + 1; }); });
    return { obs: s.obs.slice(), outcome: outcome, trust: s.trust, layers: s.layers, turns: s.turns, counts: counts };
  }

  SWS.interview = { norm: norm, analyze: analyze, start: start, say: say, silence: silence, finish: finish, personas: P, thresholds: TH, level: level, MIN_TURNS: 4 };
  if (typeof module !== 'undefined' && module.exports) module.exports = SWS.interview;
})();
