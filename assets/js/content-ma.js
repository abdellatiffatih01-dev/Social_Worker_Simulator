/* ==========================================================================
   SOCIAL WORKER SIMULATOR — contenu pédagogique « Maroc »
   Cinq dossiers de mode Carrière (ma_1 … ma_5) et deux jeux de rôle de mode
   Multijoueur (mp_ma1, mp_ma2), en arabe, français et anglais.

   Les situations sont FICTIVES (les personnes, lieux et événements sont inventés)
   mais s’appuient sur le cadre institutionnel marocain présenté dans les documents
   de formation : espaces santé jeunes (ESJ), unités intégrées de prise en charge des
   femmes et enfants victimes de violence (UIPEC), gratuité du certificat médical,
   protection de l’enfance, programmes d’appui à la scolarisation.
   Vérifiez toujours les textes en vigueur : ces cas sont un support de formation,
   pas une consultation juridique.

   Structure d’un dossier Carrière :
     { id, diff, inst, char, title, loc, sum, nodes }
     nodes[clé] = { text, choices:[{ text, next, tags }] }       → étape de décision
     nodes[clé] = { text, out }                                   → fin (out : 0–100 = qualité du résultat)
   Les « tags » suivent la grammaire du moteur : comportement + (ou -) jusqu’à ×3.
   ========================================================================== */
(function () {
  'use strict';
  var T = function (ar, fr, en) { return { ar: ar, fr: fr, en: en }; };

  /* ======================================================================
     MODE CARRIÈRE — 5 dossiers
     ====================================================================== */
  var career = [
    /* ---------------------------------------------------------------- 1 */
    {
      id: 'ma_1', diff: 'easy', inst: 'ecole', char: 'kid_girl',
      who: { n: T('هند', 'Hind', 'Hind'), age: 13, r: T('تلميذة في الأولى إعدادي', 'Collégienne de 1re année', 'First-year lower-secondary pupil'), d: T('تحب الرياضيات وتحلم بأن تصير معلمة، لكن الطريق إلى المدرسة طويل.', 'Elle aime les mathématiques et rêve de devenir institutrice, mais le chemin de l’école est long.', 'She loves maths and dreams of becoming a teacher, but the road to school is long.') },
      title: T('المقعد الفارغ', 'Le pupitre vide', 'The Empty Desk'),
      loc: T('دوار بإقليم أزيلال · الأطلس الكبير', 'Douar, province d’Azilal · Haut Atlas', 'Hamlet, Azilal province · High Atlas'),
      sum: T('تلميذة في الأولى إعدادي غائبة منذ ثلاثة أسابيع؛ المؤسسة على بعد 11 كلم وأسرتها تفكر في تزويجها.',
             'Une collégienne absente depuis trois semaines : l’école est à 11 km et sa famille songe à la marier.',
             'A first-year pupil absent for three weeks: school is 11 km away and her family is considering marriage.'),
      nodes: {
        start: {
          text: T('تتوصل بإشعار من مدير الإعدادية: التلميذة هند (13 سنة، الأولى إعدادي) غائبة منذ ثلاثة أسابيع. تبعد المؤسسة 11 كلم عن دوارها بالأطلس الكبير، ويقول زملاؤها إن أسرتها «تفكر في تزويجها». تصل إلى الدوار قبيل الظهر.',
                  'Le directeur du collège vous signale l’absence de Hind (13 ans, 1re année) depuis trois semaines. L’établissement se trouve à 11 km de son douar, dans le Haut Atlas, et ses camarades disent que sa famille « pense à la marier ». Vous arrivez au douar en fin de matinée.',
                  'The school principal flags that Hind (13, first year of lower secondary) has been absent for three weeks. The school is 11 km from her hamlet in the High Atlas, and classmates say her family is “thinking of marrying her off”. You reach the hamlet late morning.'),
          choices: [
            { text: T('إحالة ملف الأب على النيابة العامة بسبب الهدر المدرسي دون زيارته أصلاً', 'Saisir le parquet contre le père pour déscolarisation, sans même le rencontrer', 'Refer the father to the prosecutor for keeping her out of school, without even meeting him'), next: 'ma1_report', tags: 'assessment-- coordination- ethics-' },
            { text: T('زيارة الأسرة وتذكير الأب فوراً بأن التمدرس إلزامي وأنه في وضع مخالف للقانون', 'Rendre visite à la famille et rappeler d’emblée au père que la scolarisation est obligatoire et qu’il est en infraction', 'Visit the family and immediately remind the father that schooling is compulsory and that he is breaking the law'), next: 'ma1_lecture', tags: 'communication- listening- planning-' },
            { text: T('الجلوس مع الأب والأم وهند معاً وسماع كل واحد: ما العائق الحقيقي؟', 'S’asseoir avec le père, la mère et Hind, et écouter chacun : quel est l’obstacle réel ?', 'Sit down with the father, the mother and Hind and listen to each: what is the real obstacle?'), next: 'ma1_listen', tags: 'listening++ assessment++ communication+ autonomy+' }
          ]
        },
        ma1_report: { out: 10, text: T('بلغ الخبر الأسرة قبل وصولك. أغلق الأب الباب في وجهك: «لا أحد يتدخل في بناتي». أُرسلت هند عند عمة لها بعيداً، وفقدت المؤسسة أثرها.', 'La nouvelle a précédé votre visite. Le père vous ferme la porte : « Personne ne se mêle de mes filles. » Hind est envoyée chez une tante lointaine ; l’école perd sa trace.', 'The news reached the family before you did. The father shuts the door: “Nobody interferes with my daughters.” Hind is sent to a distant aunt and the school loses track of her.') },
        ma1_lecture: { out: 35, text: T('أصغى الأب صامتاً ثم وعدك بإعادتها «الأسبوع المقبل». عادت هند ثلاثة أيام ثم توقفت من جديد: الطريق لم يتغير والمصاريف لم تتغير.', 'Le père écoute en silence, puis promet de la renvoyer « la semaine prochaine ». Hind y retourne trois jours puis s’arrête de nouveau : la route et les dépenses n’ont pas changé.', 'The father listens in silence, then promises to send her back “next week”. Hind goes for three days and stops again: the road and the costs haven’t changed.') },
        ma1_listen: {
          text: T('يتضح أن العائق ثلاثي: 11 كلم بلا نقل مدرسي، ودخل موسمي لا يغطي الإيواء والتغذية خارج الدوار، وعمٌّ يلحّ على «سترة البنت» بتزويجها. تقول هند بصوت خافت: «أريد أن أصير معلمة». تنظر الأم إلى الأب، ويتجنب الأب النظر إليها.',
                  'L’obstacle est triple : 11 km sans transport scolaire, un revenu saisonnier qui ne couvre ni l’hébergement ni les repas hors du douar, et un oncle qui insiste pour « protéger la fille » en la mariant. Hind murmure : « Je veux devenir institutrice. » La mère regarde le père, qui évite son regard.',
                  'The obstacle is threefold: 11 km without school transport, a seasonal income that covers neither lodging nor meals away from home, and an uncle pressing to “protect the girl” by marrying her. Hind murmurs: “I want to be a teacher.” The mother looks at the father, who avoids her eyes.'),
          choices: [
            { text: T('الاكتفاء بوعد الأب بإرجاعها ومغادرة الدوار قبل الظهيرة', 'Se contenter de la promesse du père et repartir avant la mi-journée', 'Accept the father’s promise and leave before midday'), next: 'ma1_promise', tags: 'planning-- coordination-' },
            { text: T('تحريك الشبكة: مقعد بدار الطالبة أو الداخلية، تسجيلها في برنامج «تيسير» للدعم المادي، إشراك الجمعية المحلية وإدارة المؤسسة، ثم لقاء ثانٍ هادئ مع العم', 'Activer le réseau : une place en internat ou à la Dar Taliba, inscription au programme d’aide financière « Tayssir », l’association locale et la direction, puis une seconde rencontre calme avec l’oncle', 'Mobilise the network: a boarding place (Dar Taliba or dormitory), enrolment in the Tayssir cash-support programme, the local association and the school, then a second calm meeting with the uncle'), next: 'ma1_network', tags: 'planning++ coordination++ problemsolving+ autonomy+' },
            { text: T('التحدث مع هند وحدها لإقناعها بالرضى بالواقع حفاظاً على هدوء الأسرة', 'Parler à Hind seule pour la convaincre d’accepter la situation afin de préserver la paix familiale', 'Talk to Hind alone and persuade her to accept the situation to keep the family peace'), next: 'ma1_accept', tags: 'autonomy-- ethics-- listening-' }
          ]
        },
        ma1_promise: { out: 30, text: T('بقي كل شيء كما كان. بعد شهرين يحدد العم موعد «الخطوبة». يُغلق ملف هند دون أن يعرف أحد أنها لم تعد.', 'Rien n’a changé. Deux mois plus tard, l’oncle fixe la date des « fiançailles ». Le dossier de Hind est clos sans que personne ne sache qu’elle n’est jamais revenue.', 'Nothing changes. Two months later the uncle sets a date for the “engagement”. Hind’s file is closed and nobody notices she never came back.') },
        ma1_network: { out: 100, text: T('تحصل هند على مقعد بدار الطالبة قرب الإعدادية ويُدرج اسمها في لائحة «تيسير». يقتنع الأب حين يرى أن الكلفة لم تعد تُثقل كاهله، ويقبل العم بتأجيل الحديث عن الزواج إلى ما بعد الدراسة. تعود هند إلى مقعدها بعد شهر.', 'Hind obtient une place à la Dar Taliba près du collège et rejoint la liste Tayssir. Le père se laisse convaincre quand il voit que le coût ne l’écrase plus ; l’oncle accepte de reporter la question du mariage. Hind retrouve son pupitre un mois plus tard.', 'Hind gets a place in the Dar Taliba near the school and joins the Tayssir list. The father is persuaded once the cost no longer crushes him, and the uncle agrees to postpone any talk of marriage. A month later Hind is back at her desk.') },
        ma1_accept: { out: 10, text: T('خسرتَ ثقتها: أدركت أن من جاء «لمساعدتها» يطلب منها الاستسلام. لم تعد ترد على أحد، وفي الربيع غابت عن المدرسة نهائياً.', 'Vous perdez sa confiance : celui qui venait « l’aider » lui demande de renoncer. Elle ne répond plus à personne et, au printemps, quitte définitivement l’école.', 'You lose her trust: the person who came “to help” is asking her to give up. She stops answering anyone and by spring has left school for good.') }
      }
    },

    /* ---------------------------------------------------------------- 2 */
    {
      id: 'ma_2', diff: 'easy', inst: 'quartier', char: 'old_lalla',
      who: { n: T('للا زهرة', 'Lalla Zhor', 'Lalla Zhor'), age: 78, r: T('مسنة تعيش وحدها', 'Aînée vivant seule', 'Older woman living alone'), d: T('فخورة وكتومة، تحب بيتها بالمدينة العتيقة ولا تريد أن تكون عبئاً على أحد.', 'Fière et discrète, elle aime sa maison de la médina et ne veut être un poids pour personne.', 'Proud and private, she loves her old-medina home and does not want to be a burden to anyone.') },
      title: T('الجارة الوحيدة', 'La voisine seule', 'The Neighbour Who Lives Alone'),
      loc: T('المدينة العتيقة · فاس', 'Médina de Fès', 'Old medina · Fez'),
      sum: T('مسنة تعيش وحدها وأبناؤها بالخارج؛ توقفت عن علاج السكري بعد سقوطها.', 'Une aînée seule, fils à l’étranger : elle a cessé son traitement du diabète après une chute.', 'An older woman living alone, sons abroad: she stopped her diabetes treatment after a fall.'),
      nodes: {
        start: {
          text: T('اتصلت بك جارة قلقة: للا زهرة (78 سنة) تعيش وحدها في زقاق ضيق بالمدينة العتيقة بفاس، وأبناؤها بإسبانيا وفرنسا. سقطت الأسبوع الماضي ولم تعد تفتح الباب بسهولة. تفتح لك بعد طرقات متكررة وتقول: «ما عندي ما نقول، أنا مزيانة».',
                  'Une voisine inquiète vous appelle : Lalla Zhor (78 ans) vit seule dans une ruelle de la médina de Fès ; ses fils sont en Espagne et en France. Elle est tombée la semaine dernière et n’ouvre plus facilement sa porte. Elle finit par ouvrir : « Je n’ai rien à dire, je vais très bien. »',
                  'A worried neighbour calls you: Lalla Zhor (78) lives alone in a narrow alley of Fez’s old medina; her sons live in Spain and France. She fell last week and no longer opens her door easily. She finally opens: “I have nothing to say, I’m fine.”'),
          choices: [
            { text: T('التعريف بنفسك، الجلوس معها والاستماع لحكايتها وطلب إذنها قبل أي اتصال بأحد', 'Vous présenter, vous asseoir, écouter son histoire et demander son accord avant tout contact', 'Introduce yourself, sit with her, listen to her story and ask permission before contacting anyone'), next: 'ma2_trust', tags: 'listening++ communication+ autonomy+ confidentiality+' },
            { text: T('إقناعها بالانتقال فوراً إلى دار للمسنين «لأنه الحل الوحيد»', 'La convaincre d’entrer tout de suite en maison de retraite, « seule solution »', 'Convince her to move straight into a care home as “the only solution”'), next: 'ma2_home', tags: 'autonomy-- listening- planning-' },
            { text: T('الاتصال بابنها في إسبانيا وإبلاغه بتفاصيل حالتها الصحية والمادية دون علمها', 'Appeler son fils en Espagne et lui donner tous les détails de sa santé et de ses revenus à son insu', 'Phone her son in Spain and give him every detail of her health and finances without her knowing'), next: 'ma2_son', tags: 'confidentiality-- autonomy- ethics-' }
          ]
        },
        ma2_home: { out: 20, text: T('رفضت بشدة: «غادي نموت فدارى». أغلقت الباب وصارت تتجنب الجميع، حتى الجارة التي كانت تطرق عليها كل صباح.', 'Elle refuse net : « Je mourrai chez moi. » Elle ferme sa porte et évite tout le monde, même la voisine qui frappait chaque matin.', 'She flatly refuses: “I will die in my own house.” She shuts her door and avoids everyone, even the neighbour who used to knock every morning.') },
        ma2_son: { out: 30, text: T('تدخل الابن بغضب وطالبها بالسفر إليه. وحين علمت أنك أفشيت أسرارها قطعت صلتها بالجميع، وبقيت الأدوية على حالها.', 'Le fils intervient avec colère et exige qu’elle le rejoigne. Apprenant que vous avez livré ses secrets, elle rompt avec tout le monde ; les médicaments restent intacts.', 'The son steps in angrily and demands she join him. When she learns you disclosed her private matters, she cuts everyone off; the medication stays untouched.') },
        ma2_trust: {
          text: T('بعد كأس شاي تحكي أنها تفتقد أبناءها وتخشى أن تكون «عبئاً». ثم تعترف: توقفت عن أدوية السكري لأنها لم تعد تقرأ كتابة العلب ولا تريد أن تطلب مساعدة أحد. وتكشف أن بصرها ضعف منذ شهور.',
                  'Après un verre de thé, elle dit combien ses fils lui manquent et qu’elle craint d’être « un poids ». Puis elle avoue : elle a arrêté ses médicaments contre le diabète parce qu’elle ne lit plus les étiquettes et ne veut rien demander à personne. Sa vue a baissé depuis des mois.',
                  'Over a glass of tea she says how much she misses her sons and fears being “a burden”. Then she admits it: she stopped her diabetes pills because she can no longer read the labels and won’t ask anyone for help. Her eyesight has faded over the months.'),
          choices: [
            { text: T('تسجيل اسمها في لائحة انتظار دار المسنين «احتياطاً» دون إخبارها', 'L’inscrire sur la liste d’attente d’une maison de retraite « par précaution » sans le lui dire', 'Put her name on a care-home waiting list “just in case”, without telling her'), next: 'ma2_list', tags: 'confidentiality-- autonomy-- ethics-' },
            { text: T('الاكتفاء بشرح الأدوية شفهياً ثم تركها مرتاحة', 'Lui expliquer oralement les médicaments puis la laisser tranquille', 'Explain the medication aloud and leave her in peace'), next: 'ma2_oral', tags: 'assessment- planning-' },
            { text: T('تنظيم الدواء بعلب مرمزة بالألوان، زيارة أسبوعية من جارتها وممرضة المركز الصحي، فحص للنظر، ومكالمة أسبوعية مع ابنها بموافقتها', 'Organiser les médicaments dans des boîtes codées par couleur, visite hebdomadaire de la voisine et de l’infirmière du centre de santé, bilan de la vue, appel hebdomadaire avec son fils avec son accord', 'Set the medication in colour-coded boxes, weekly visits from her neighbour and the health-centre nurse, an eye check-up, and a weekly call with her son with her consent'), next: 'ma2_plan', tags: 'assessment++ planning++ coordination++ autonomy++' }
          ]
        },
        ma2_list: { out: 30, text: T('حين علمت بالأمر عن طريق الجارة شعرت بأنها «مُدرَجة للترحيل». لم تعد تفتح لك الباب.', 'Quand elle l’apprend par la voisine, elle se sent « inscrite pour l’expulsion ». Elle ne vous ouvre plus la porte.', 'When she hears about it from the neighbour she feels “registered for removal”. She no longer opens the door to you.') },
        ma2_oral: { out: 45, text: T('تحسنت أياماً قليلة لكنها نسيت التعليمات وعاد الإهمال. بقيت مشكلة النظر بلا فحص ولا متابعة.', 'Elle va mieux quelques jours puis oublie les consignes et la négligence reprend. Le problème de vue reste sans bilan ni suivi.', 'She improves for a few days, then forgets the instructions and neglect returns. The eyesight problem remains unexamined and unfollowed.') },
        ma2_plan: { out: 100, text: T('تعود زهرة إلى انتظام العلاج وتبقى في بيتها الذي تحبه. يتصل بها ابنها كل أحد وتتابع الممرضة وضعها. تكتب لك على ورقة بخط مرتجف: «الله يرضي عليك».', 'Zhor reprend son traitement avec régularité et reste dans la maison qu’elle aime. Son fils l’appelle chaque dimanche et l’infirmière suit son état. Elle vous écrit d’une main tremblante : « Que Dieu soit content de toi. »', 'Zhor resumes her treatment steadily and stays in the home she loves. Her son calls every Sunday and the nurse follows her progress. She writes you a note in a shaky hand: “May God be pleased with you.”') }
      }
    },

    /* ---------------------------------------------------------------- 3 */
    {
      id: 'ma_3', diff: 'medium', inst: 'hopital', char: 'ben_sara',
      who: { n: T('هاجر', 'Hajar', 'Hajar'), age: 30, r: T('امرأة تعرضت للعنف', 'Femme victime de violence', 'Woman experiencing violence'), d: T('أم لثلاثة أطفال، خائفة من أن تفقد كل شيء إن تكلمت.', 'Mère de trois enfants, effrayée à l’idée de tout perdre si elle parle.', 'Mother of three, afraid of losing everything if she speaks.') },
      title: T('«سقطت على الدرج»', '« Elle est tombée dans l’escalier »', '“She Fell Down the Stairs”'),
      loc: T('مستعجلات المستشفى الإقليمي', 'Urgences de l’hôpital provincial', 'Provincial hospital emergency room'),
      sum: T('امرأة بكدمات في الوجه ومرافق يجيب بدلاً عنها: كيف تحمي دون أن تُكرِه؟', 'Une femme au visage tuméfié et un accompagnant qui répond à sa place : protéger sans contraindre.', 'A woman with facial bruising and a companion who answers for her: how to protect without coercing.'),
      nodes: {
        start: {
          text: T('في المناوبة الليلية بالمستعجلات، تصل هاجر (30 سنة) بكدمات في الوجه وجرح في الشفة، يرافقها زوجها الذي يجيب بدلاً عنها: «سقطت على الدرج». ترتجف هاجر وتتحاشى النظر إليك. تستدعيك الطبيبة المداومة إلى القسم.',
                  'De garde aux urgences, vous voyez arriver Hajar (30 ans), le visage tuméfié et la lèvre fendue. Son mari répond à sa place : « Elle est tombée dans l’escalier. » Hajar tremble et évite votre regard. Le médecin de garde vous appelle.',
                  'On the night shift in the emergency room, Hajar (30) arrives with facial bruising and a split lip. Her husband answers for her: “She fell down the stairs.” She trembles and avoids your eyes. The duty doctor calls you in.'),
          choices: [
            { text: T('مواجهة الزوج أمامها: «نعلم أنك ضربتها» والتهديد باستدعاء الشرطة', 'Confronter le mari devant elle : « Nous savons que vous l’avez frappée », en menaçant d’appeler la police', 'Confront the husband in front of her: “We know you hit her”, threatening to call the police'), next: 'ma3_confront', tags: 'assessment-- ethics- listening-' },
            { text: T('إبعاد الزوج بلباقة (إجراءات الدخول والملف الإداري) ثم مقابلة هاجر وحدها في غرفة هادئة', 'Éloigner poliment le mari (formalités d’admission) puis recevoir Hajar seule dans une pièce calme', 'Politely move the husband away (admission paperwork) then see Hajar alone in a quiet room'), next: 'ma3_alone', tags: 'confidentiality++ listening+ assessment+ autonomy+' },
            { text: T('تدوين «سقوط عرضي» في الملف كما قال الزوج وإنهاء الإجراءات', 'Noter « chute accidentelle » au dossier comme le dit le mari et clore les formalités', 'Record an “accidental fall” in the file as the husband says and close the paperwork'), next: 'ma3_log', tags: 'assessment-- ethics--- coordination-' }
          ]
        },
        ma3_confront: { out: 15, text: T('ينفجر الزوج غضباً ويسحب هاجر من القسم «ضد الرأي الطبي». تفقد أثرها ولا يُوثَّق شيء. تعود بعد أسبوعين بإصابات أخطر.', 'Le mari explose et emmène Hajar « contre avis médical ». Vous perdez sa trace et rien n’est documenté. Elle revient deux semaines plus tard avec des blessures plus graves.', 'The husband explodes and takes Hajar away “against medical advice”. You lose track of her and nothing is documented. She comes back two weeks later with worse injuries.') },
        ma3_log: { out: 5, text: T('أُغلق الملف بلا فحص شرعي ولا توجيه. غادرت هاجر مع زوجها في الليلة نفسها، وتكرر المشهد بعد شهر، وهذه المرة لا أثر في الملف الطبي يسندها.', 'Le dossier est clos sans constat médico-légal ni orientation. Hajar repart avec son mari le soir même ; la scène se répète un mois plus tard, sans aucune trace au dossier médical pour l’appuyer.', 'The file is closed with no forensic certificate or guidance. Hajar leaves with her husband that very night; the scene repeats a month later, and this time nothing in the medical file supports her.') },
        ma3_alone: {
          text: T('بعد صمت طويل تهمس: «ما بغيتش شكاية... عندي ثلاثة أولاد، وفين غادي نمشي؟ هو كيقول غادي يتبدل». تنظر نحو الباب وتسأل: «واش غادي يعرفو أهلي؟»',
                  'Après un long silence, elle murmure : « Je ne veux pas de plainte… j’ai trois enfants, où irais-je ? Il dit qu’il va changer. » Elle regarde la porte : « Est-ce que ma famille va l’apprendre ? »',
                  'After a long silence she whispers: “I don’t want a complaint… I have three children, where would I go? He says he will change.” She glances at the door: “Will my family find out?”'),
          choices: [
            { text: T('إخبارها بأن تقديم الشكاية واجب الآن، وإلا فهي تعرّض نفسها للمساءلة', 'Lui dire que porter plainte est obligatoire maintenant, sinon elle s’expose à des poursuites', 'Tell her that filing a complaint is mandatory right now, or she exposes herself to liability'), next: 'ma3_force', tags: 'autonomy-- ethics- listening-' },
            { text: T('الاتصال بأسرتيهما لعقد صلح «بعيداً عن المحاكم والمستشفيات»', 'Appeler les deux familles pour organiser une réconciliation « hors tribunaux et hôpitaux »', 'Call both families to arrange a reconciliation “away from courts and hospitals”'), next: 'ma3_mediate', tags: 'ethics-- autonomy-- confidentiality-' },
            { text: T('تقييم الخطر معها (تكرار العنف، الأسلحة، الأطفال)، إعلامها بحقها في شهادة طبية شرعية مجانية وبوحدة التكفل بالنساء ضحايا العنف والإيواء والدعم القانوني، وبناء خطة سلامة معها وترك القرار لها', 'Évaluer le danger avec elle (fréquence, armes, enfants), l’informer de son droit à un certificat médico-légal gratuit, de l’unité de prise en charge des femmes victimes de violence, de l’hébergement et de l’aide juridique, bâtir un plan de sécurité et lui laisser la décision', 'Assess the danger with her (frequency, weapons, children), inform her of her right to a free forensic medical certificate, the unit for women victims of violence, shelter and legal aid, build a safety plan together and leave the decision to her'), next: 'ma3_plan', tags: 'assessment++ autonomy++ planning++ coordination++ confidentiality+' },
            { text: T('تسليمها بطاقة جمعية والسماح لها بالمغادرة مع زوجها', 'Lui remettre la carte d’une association et la laisser repartir avec son mari', 'Hand her an association’s card and let her leave with her husband'), next: 'ma3_card', tags: 'coordination+ planning- assessment-' }
          ]
        },
        ma3_force: { out: 35, text: T('رضخت وقدمت تصريحاً وهي خائفة، ثم تراجعت في اليوم الموالي تحت ضغط الأسرة. شعرت بأن القرار انتُزع منها ولم تعد إلى المستشفى.', 'Elle cède et fait une déclaration, effrayée, puis se rétracte le lendemain sous la pression de sa famille. Elle sent que la décision lui a été arrachée et ne revient plus à l’hôpital.', 'She gives in and makes a statement, frightened, then retracts the next day under family pressure. She feels the decision was taken from her and never returns to the hospital.') },
        ma3_mediate: { out: 15, text: T('جلس الجميع حولها في الصالون وطُلب منها «الصبر من أجل الأولاد». لم يتغير شيء سوى أن العنف صار أكثر صمتاً.', 'Tout le monde s’assoit autour d’elle au salon et on lui demande de « patienter pour les enfants ». Rien ne change, sinon que la violence devient plus silencieuse.', 'Everyone sits around her in the living room and she is told to “be patient for the children”. Nothing changes except that the violence becomes quieter.') },
        ma3_card: { out: 50, text: T('احتفظت بالبطاقة في جيبها. لم يُسجَّل تقييم للخطر ولا شهادة طبية، لكنها عادت بعد أسبوع تطلب المساعدة. فرصة ضاعت جزئياً لكنها لم تُغلق.', 'Elle garde la carte dans sa poche. Ni évaluation du danger ni certificat n’ont été établis, mais elle revient une semaine plus tard demander de l’aide. Une occasion partiellement perdue, mais pas fermée.', 'She keeps the card in her pocket. No risk assessment and no certificate were made, yet she returns a week later asking for help. A chance partly lost but not closed.') },
        ma3_plan: { out: 100, text: T('تقبل هاجر الشهادة الطبية الشرعية المجانية وتحتفظ بها. تحدد معك خطة سلامة وموعد متابعة بوحدة التكفل، وتتصل بجمعية لدعم الضحايا. وبعد أسبوع تقرر بنفسها طلب الإيواء المؤقت: مسار حماية يحميها ويحمي أولادها.', 'Hajar accepte le certificat médico-légal gratuit et le conserve. Avec vous, elle fixe un plan de sécurité et un rendez-vous de suivi à l’unité de prise en charge, et contacte une association d’aide aux victimes. Une semaine plus tard, elle décide elle-même de demander un hébergement temporaire : un parcours de protection qui la protège, elle et ses enfants.', 'Hajar accepts the free forensic medical certificate and keeps it. With you she sets a safety plan and a follow-up appointment at the care unit, and contacts a victim-support association. A week later she decides herself to request temporary shelter: a protection pathway for her and her children.') }
      }
    },

    /* ---------------------------------------------------------------- 4 */
    {
      id: 'ma_4', diff: 'medium', inst: 'esj', char: 'ben_youssef',
      who: { r: T('مراهق (17 سنة)', 'Adolescent', 'Teenager'), d: T('رياضي يحلم بأكاديمية كرة القدم ويخفي إرهاقاً ثقيلاً.', 'Sportif qui rêve d’une académie de football et cache une lourde fatigue.', 'An athlete who dreams of a football academy and hides heavy exhaustion.') },
      title: T('ما لا يُقال في فضاء الشباب', 'Ce qu’on ne dit pas à l’ESJ', 'What Goes Unsaid at the Youth Space'),
      loc: T('فضاء صحة الشباب (ESJ) · مركز صحي حضري', 'Espace Santé Jeunes (ESJ) · centre de santé urbain', 'Youth Health Space (ESJ) · urban health centre'),
      sum: T('مراهق يطلب «شهادة سلامة» لوالده ويخفي استعمال أقراص مهلوسة: كيف تبني الثقة؟', 'Un adolescent demande un « papier de bonne santé » pour son père et cache sa consommation de comprimés : bâtir la confiance.', 'A teenager asks for a “health paper” for his father while hiding pill use: how do you build trust?'),
      nodes: {
        start: {
          text: T('يدخل يوسف (17 سنة) فضاء صحة الشباب قبيل الإغلاق، ويطلب «ورقة تثبت أنه بصحة جيدة» لوالده. يفرك يديه، تفوح منه رائحة التبغ، عيناه محمرتان ويبدو منهكاً.',
                  'Youssef (17 ans) entre à l’Espace Santé Jeunes juste avant la fermeture et réclame « un papier prouvant qu’il est en bonne santé » pour son père. Il se frotte les mains, sent le tabac, les yeux rougis, l’air épuisé.',
                  'Youssef (17) walks into the Youth Health Space just before closing and asks for “a paper proving he’s healthy” for his father. He rubs his hands, smells of tobacco, his eyes are red and he looks exhausted.'),
          choices: [
            { text: T('الترحيب به وتذكيره بأن اللقاء مجاني وسري وبلا أحكام، وترك المجال له ليقول ما يريد بوتيرته', 'L’accueillir en rappelant que l’entretien est gratuit, confidentiel et sans jugement, et lui laisser dire ce qu’il veut à son rythme', 'Welcome him, remind him the meeting is free, confidential and judgement-free, and let him say what he wants at his own pace'), next: 'ma4_open', tags: 'listening++ confidentiality++ communication+ autonomy+' },
            { text: T('إخباره بأن الشهادة تستلزم حضور والده وأنك ستطلع الأب على ما تلاحظه', 'Lui dire que le certificat exige la présence de son père et que vous l’informerez de ce que vous observez', 'Tell him the certificate requires his father and that you will report what you observe'), next: 'ma4_father', tags: 'confidentiality-- autonomy-- ethics-' },
            { text: T('محاضرته عن أضرار التبغ والمخدرات وعن «الطريق الذي يسلكه»', 'Lui faire la morale sur le tabac, les drogues et « la voie qu’il prend »', 'Lecture him on tobacco, drugs and “the path he is taking”'), next: 'ma4_moral', tags: 'listening-- communication-- autonomy-' }
          ]
        },
        ma4_father: { out: 10, text: T('قال «شكراً» وغادر مسرعاً. لم يعد إلى الفضاء ولم يعد يرد على صديقه الذي أحاله إليك.', 'Il dit « merci » et part en hâte. Il ne reviendra plus à l’espace et ne répond plus à l’ami qui l’avait orienté vers vous.', 'He says “thanks” and leaves in a hurry. He never returns to the space and stops answering the friend who sent him to you.') },
        ma4_moral: { out: 25, text: T('أنصت بوجه جامد. «أنا عارف هاد الكلام» قال وخرج. لم يحصل شيء سوى أنه تأكد أن هذا المكان ليس للبوح.', 'Il écoute, le visage fermé. « Je connais déjà tout ça », dit-il, et il sort. Il en conclut seulement que ce lieu n’est pas fait pour se confier.', 'He listens with a closed face. “I already know all that,” he says, and walks out. All he learns is that this isn’t a place to open up.') },
        ma4_open: {
          text: T('بعد دقائق من الصمت يعترف: يتناول أقراص «القرقوبي» مع أصدقائه منذ شهور ليتحمل الأرق وضغط الدراسة. «بغيت نوقف ولكن ما قدرتش». يخاف من والده ومن ضياع حلمه بأكاديمية كرة القدم.',
                  'Après quelques minutes de silence, il avoue : il prend des comprimés de « karkoubi » avec ses amis depuis des mois pour supporter l’insomnie et la pression scolaire. « Je voulais arrêter mais je n’ai pas réussi. » Il craint son père et de perdre son rêve d’académie de football.',
                  'After a few minutes of silence he admits it: he has been taking “karkoubi” pills with friends for months to cope with insomnia and school pressure. “I wanted to stop but I couldn’t.” He fears his father and losing his football-academy dream.'),
          choices: [
            { text: T('الاتصال بوالده هذا المساء لإخباره بكل شيء لأن ابنه قاصر', 'Appeler son père ce soir pour tout lui dire, car le fils est mineur', 'Phone his father tonight to tell him everything because the son is a minor'), next: 'ma4_call', tags: 'confidentiality-- autonomy-- communication-' },
            { text: T('تقييم الوضع بهدوء (المواد وتواترها، الأعراض، النوم، المزاج، السلامة)، توضيح السرية وحدودها، وتنسيق إحالة إلى الطبيب ثم إلى مركز علاج الإدمان، وتحضير حوار مع راشد يثق به إن رغب', 'Évaluer calmement (produits, fréquence, symptômes, sommeil, humeur, sécurité), préciser la confidentialité et ses limites, organiser une orientation vers le médecin puis un centre d’addictologie, et préparer un échange avec un adulte de confiance s’il le souhaite', 'Assess calmly (substances, frequency, symptoms, sleep, mood, safety), explain confidentiality and its limits, arrange referral to the doctor then an addiction-treatment centre, and prepare a conversation with a trusted adult if he wishes'), next: 'ma4_plan', tags: 'assessment++ confidentiality++ coordination++ planning+ autonomy+' },
            { text: T('الاتفاق معه على التوقف وحده خلال أسبوع «بقوة الإرادة» دون متابعة', 'Convenir qu’il arrête seul en une semaine « par la volonté », sans suivi', 'Agree that he’ll stop on his own within a week “through willpower”, with no follow-up'), next: 'ma4_will', tags: 'assessment-- planning-- coordination-' },
            { text: T('طمأنته ثم تأجيل الموضوع إلى لقاء بعد أسبوعين', 'Le rassurer puis reporter le sujet à un rendez-vous dans deux semaines', 'Reassure him and postpone the topic to a meeting in two weeks'), next: 'ma4_delay', tags: 'assessment-- planning- listening-' }
          ]
        },
        ma4_call: { out: 20, text: T('ثار الأب وعاقبه بحبسه في المنزل وسحب هاتفه. أصبح يوسف يتعاطى بعيداً عن أعين الجميع، ولم يعد يثق بأي مؤسسة.', 'Le père s’emporte et le punit en l’enfermant à la maison et en confisquant son téléphone. Youssef consomme désormais en cachette et ne fait plus confiance à aucune institution.', 'The father erupts and punishes him by keeping him home and taking his phone. Youssef now uses in secret and no longer trusts any institution.') },
        ma4_will: { out: 30, text: T('صمد ثلاثة أيام ثم عاد بقوة أكبر، وشعر بأنه فاشل مرتين: لأنه لم يتوقف ولأنه لم يجد من يساعده.', 'Il tient trois jours puis rechute plus fort ; il se sent deux fois en échec : de ne pas avoir arrêté et de n’avoir trouvé personne pour l’aider.', 'He holds out three days and relapses harder; he feels he has failed twice: for not stopping, and for finding no one to help.') },
        ma4_delay: { out: 40, text: T('أصغى لكلامك وارتاح قليلاً، لكنه لم يأتِ إلى الموعد التالي. كان الوقت المناسب هو الليلة، وفاتت الفرصة.', 'Il apprécie votre écoute, mais ne vient pas au rendez-vous suivant. Le bon moment, c’était ce soir ; l’occasion est passée.', 'He appreciates being heard but doesn’t come to the next appointment. The right moment was tonight, and it slipped away.') },
        ma4_plan: { out: 100, text: T('يقبل يوسف الفحص ويختار خاله ليكون سنده. يبدأ متابعة طبية ونفسية ويعود إلى الفضاء كل أسبوع. وبعد شهرين، وتحت إشراف الطبيب، خفّض الكمية تدريجياً وعاد إلى التدريب.', 'Youssef accepte l’examen et choisit son oncle maternel comme soutien. Il démarre un suivi médical et psychologique et revient chaque semaine à l’espace. Deux mois plus tard, sous contrôle médical, il a réduit progressivement sa consommation et reprend l’entraînement.', 'Youssef accepts the examination and chooses his maternal uncle as support. He starts medical and psychological follow-up and returns to the space each week. Two months later, under medical supervision, he has gradually reduced his use and is back at training.') }
      }
    },

    /* ---------------------------------------------------------------- 5 */
    {
      id: 'ma_5', diff: 'hard', inst: 'tribunal', char: 'kid_girl',
      title: T('الطفلة التي لا تذهب إلى المدرسة', 'L’enfant qui n’allait plus à l’école', 'The Child Who Stopped Going to School'),
      loc: T('مركز صحي · الدار البيضاء', 'Centre de santé · Casablanca', 'Health centre · Casablanca'),
      sum: T('طفلة في التاسعة تحضرها «قريبتها» لعلاج حرق وعلى جسدها ندوب قديمة: قرار حماية عاجل.', 'Une fillette de 9 ans amenée par une « parente » pour une brûlure, des cicatrices anciennes sur le corps : une décision de protection urgente.', 'A nine-year-old brought by a “relative” for a burn, with old scars on her body: an urgent protection decision.'),
      nodes: {
        start: {
          text: T('في مداومة المركز الصحي بالدار البيضاء، تحضر سيدة أنيقة طفلة في التاسعة (ملاك) لعلاج حرق في ساعدها، وتقول: «هي بنت أخي، تعيش عندنا ونربيها كابنتنا». الطفلة صامتة، وعلى ذراعيها ندوب قديمة، وتنظر إلى السيدة قبل أن تجيب عن أي سؤال. أنت المساعدة الاجتماعية المناوبة.',
                  'À la permanence d’un centre de santé de Casablanca, une dame élégante amène Malak (9 ans) pour soigner une brûlure à l’avant-bras : « C’est la fille de mon frère, elle vit chez nous, on l’élève comme notre fille. » L’enfant se tait ; ses bras portent d’anciennes cicatrices et elle regarde la dame avant de répondre à la moindre question. Vous êtes l’assistante sociale de garde.',
                  'At the duty clinic of a Casablanca health centre, an elegant woman brings in Malak (9) for a burn on her forearm: “She’s my brother’s daughter, she lives with us, we raise her like our own.” The child is silent, her arms show old scars, and she looks at the woman before answering anything. You are the duty social worker.'),
          choices: [
            { text: T('مواجهة السيدة فوراً وأمام الجميع واتهامها بتشغيل الطفلة وتعنيفها', 'Confronter la dame sur-le-champ, devant tous, en l’accusant de faire travailler et de maltraiter l’enfant', 'Confront the woman on the spot, in front of everyone, accusing her of exploiting and abusing the child'), next: 'ma5_confront', tags: 'communication-- assessment- planning--' },
            { text: T('فصل الطفلة عن السيدة بإجراء إداري («التسجيل») ومحادثتها بلطف وبلغة بسيطة بحضور الممرضة', 'Séparer l’enfant de la dame sous un prétexte administratif (« l’enregistrement ») et lui parler avec douceur, en mots simples, en présence de l’infirmière', 'Separate the child from the woman through an administrative step (“registration”) and talk to her gently, in simple words, with the nurse present'), next: 'ma5_child', tags: 'listening++ assessment++ communication+ ethics+' },
            { text: T('تسجيل «حرق منزلي عرضي» حسب رواية السيدة وتسليمها الطفلة', 'Noter « brûlure domestique accidentelle » selon la dame et lui rendre l’enfant', 'Record an “accidental household burn” as the woman says and hand the child back'), next: 'ma5_log', tags: 'assessment-- ethics--- coordination-' }
          ]
        },
        ma5_confront: { out: 10, text: T('تحمل السيدة الطفلة وتغادر المركز غاضبة وتهددك بالشكاية. لا أحد يعرف أين انتقلت ملاك، ولا عنوان لتتبعها.', 'La dame emporte l’enfant, quitte le centre furieuse et vous menace de porter plainte. Personne ne sait où Malak a été emmenée ; aucune adresse pour la retrouver.', 'The woman takes the child and storms out, threatening to file a complaint against you. Nobody knows where Malak was taken; there is no address to trace her.') },
        ma5_log: { out: 0, text: T('عادت ملاك إلى البيت بلا فحص ولا تقييم. بعد ثلاثة أشهر وصلت إلى المستعجلات بإصابة أخطر، وكان في ملفك الأول سطر واحد: «حادث منزلي».', 'Malak rentre sans examen ni évaluation. Trois mois plus tard elle arrive aux urgences avec une blessure bien plus grave ; votre première fiche ne contient qu’une ligne : « accident domestique ».', 'Malak goes home with no examination or assessment. Three months later she arrives in the emergency room with a far more serious injury; your first note holds a single line: “household accident”.') },
        ma5_child: {
          text: T('بعد أن رسمت معك شمساً على ورقة، تهمس ملاك بأنها لا تذهب إلى المدرسة منذ سنة، وتستيقظ قبل الفجر لتنظيف البيت، وتُضرب بخرطوم الماء إذا كسرت شيئاً. لم ترَ أمها منذ عام ولا تعرف رقمها. تسألك بصوت ضعيف: «واش نرجع لداك الدار؟»',
                  'Après avoir dessiné un soleil avec vous, Malak murmure qu’elle ne va plus à l’école depuis un an, se lève avant l’aube pour nettoyer la maison et reçoit des coups de tuyau d’arrosage quand elle casse quelque chose. Elle n’a pas vu sa mère depuis un an et ne connaît pas son numéro. D’une voix faible : « Est-ce que je dois retourner dans cette maison ? »',
                  'After drawing a sun with you, Malak whispers that she hasn’t been to school for a year, wakes before dawn to clean the house, and is hit with a hose when she breaks something. She hasn’t seen her mother in a year and doesn’t know her number. In a small voice: “Do I have to go back to that house?”'),
          choices: [
            { text: T('إعادتها بنفسك إلى السيدة «لتفادي تعقيد الأمور» وتحذيرها بلطف', 'La ramener vous-même à la dame « pour éviter de compliquer les choses » en l’avertissant gentiment', 'Take her back to the woman yourself “to avoid complications” with a gentle warning'), next: 'ma5_return', tags: 'ethics--- autonomy- planning-' },
            { text: T('الاتفاق مع السيدة سراً: تتوقف عن الضرب ويُغضّ الطرف', 'Passer un accord discret avec la dame : elle cesse de la frapper et l’on ferme les yeux', 'Strike a quiet deal with the woman: she stops hitting the child and everyone looks away'), next: 'ma5_bargain', tags: 'ethics--- coordination-- planning--' },
            { text: T('الاتصال بالشرطة فقط وتسليم الطفلة لها دون تقييم طبي أو نفسي ولا مكان آمن', 'Appeler uniquement la police et lui confier l’enfant, sans évaluation médicale ni psychologique ni lieu sûr', 'Call only the police and hand the child over, with no medical or psychological assessment and no safe place'), next: 'ma5_police', tags: 'coordination+ assessment- planning-' },
            { text: T('توثيق ملاحظاتك، طلب شهادة طبية شرعية مجانية، إشعار وكيل الملك فوراً لاتخاذ تدابير الحماية، تنسيق إيواء مؤقت آمن مع متابعة نفسية، وإطلاق البحث عن الأم تحت إشراف النيابة', 'Documenter vos observations, demander un certificat médico-légal gratuit, aviser sans délai le procureur du Roi pour des mesures de protection, coordonner un hébergement temporaire sûr avec suivi psychologique et lancer la recherche de la mère sous contrôle du parquet', 'Document your observations, request a free forensic medical certificate, notify the public prosecutor at once for protection measures, coordinate safe temporary shelter with psychological follow-up and start tracing the mother under the prosecutor’s supervision'), next: 'ma5_protect', tags: 'assessment++ coordination++ planning++ ethics++ confidentiality+' }
          ]
        },
        ma5_return: { out: 5, text: T('أُعيدت ملاك إلى البيت نفسه، وفهمت أن الكبار «يحمون بعضهم». لم تتكلم بعدها مع أي مختص.', 'Malak retourne dans la même maison et comprend que « les grands se protègent entre eux ». Elle ne parlera plus à aucun professionnel.', 'Malak goes back to the same house and learns that “grown-ups protect each other”. She will not speak to another professional again.') },
        ma5_bargain: { out: 0, text: T('صار العنف أخفى. علمت السيدة أنك تعلم وأنك لن تفعل شيئاً. وبقيت ملاك بلا مدرسة ولا حماية.', 'La violence devient plus discrète. La dame sait que vous savez, et que vous ne ferez rien. Malak reste sans école et sans protection.', 'The violence becomes hidden. The woman knows you know and that you will do nothing. Malak remains without school or protection.') },
        ma5_police: { out: 55, text: T('تتكفل الشرطة بالطفلة وتفتح محضراً، لكن غياب الفحص الطبي والمكان الآمن يؤخران حمايتها ويضعفان الملف. بعد يومين تتدخل النيابة وتضمن إيواءها، لكن بعد أن ضاعت أدلة ثمينة.', 'La police prend l’enfant en charge et ouvre un procès-verbal, mais l’absence d’examen médical et de lieu sûr retarde sa protection et fragilise le dossier. Deux jours plus tard le parquet intervient et l’héberge, mais des preuves précieuses sont perdues.', 'The police take charge of the child and open a report, but the missing medical examination and safe place delay her protection and weaken the case. Two days later the prosecutor steps in and secures shelter, but valuable evidence was lost.') },
        ma5_protect: { out: 100, text: T('تُنقل ملاك إلى مركز حماية الطفولة وتتابعها أخصائية نفسية. تأمر النيابة بتدابير الحماية ويُعثر على أمها في قريتها. بعد أشهر، تعود ملاك إلى المدرسة وتهديك رسماً: شمس كبيرة وبيت بنوافذ مفتوحة.', 'Malak est accueillie dans un centre de protection de l’enfance et suivie par une psychologue. Le parquet ordonne des mesures de protection et sa mère est retrouvée dans son village. Quelques mois plus tard, Malak retourne à l’école et vous offre un dessin : un grand soleil et une maison aux fenêtres ouvertes.', 'Malak is taken into a child-protection centre and followed by a psychologist. The prosecutor orders protection measures and her mother is found in her village. Months later Malak is back at school and gives you a drawing: a big sun and a house with open windows.') }
      }
    },

    /* ---------------------------------------------------------------- 6 · perte d’emploi */
    {
      id: 'ma_6', diff: 'medium', inst: 'quartier', char: 'fam_father',
      who: { n: T('عبد الإله', 'Abdelilah', 'Abdelilah'), age: 46, r: T('عامل فقد عمله', 'Ouvrier sans emploi', 'Worker who lost his job'), d: T('اشتغل اثنتين وعشرين سنة في المصنع نفسه؛ فخور وصامت، ويخجل من أن يراه أحد عاجزاً.', 'Vingt-deux ans dans la même usine ; fier et silencieux, il a honte d’être vu en difficulté.', 'Twenty-two years at the same factory; proud and silent, he is ashamed to be seen struggling.') },
      title: T('الخوذة على المشجب', 'Le casque sur le portemanteau', 'The Hard Hat on the Hook'),
      loc: T('المنطقة الصناعية · القنيطرة', 'Zone industrielle · Kénitra', 'Industrial zone · Kenitra'),
      sum: T('عامل أغلق مصنعه يخفي فقدان عمله عن أسرته؛ الابن يتغيب عن الإعدادية والكراء متأخر.',
             'Un ouvrier dont l’usine a fermé cache sa perte d’emploi à sa famille ; son fils décroche et le loyer est en retard.',
             'A worker whose factory closed hides his job loss from his family; his son is skipping school and the rent is overdue.'),
      nodes: {
        start: {
          text: T('تزورك سميرة بمركز المساعدة الاجتماعية بالحي: زوجها عبد الإله (46 سنة) كان عاملاً بمصنع بالمنطقة الصناعية بالقنيطرة، وقد أُغلقت الوحدة قبل ستة أسابيع، لكنه لم يخبر أحداً: يخرج كل صباح بسترته الفسفورية كأنه ذاهب إلى العمل ويعود مساءً صامتاً. اكتشفت سميرة الأمر مصادفة. ابنهما البكر (14 سنة) بدأ يتغيب عن الإعدادية، وإيجار الشهرين لم يُدفع. تقبل زيارة منزلية؛ يستقبلك عبد الإله واقفاً عاقداً ذراعيه: «أنا ما كنحتاج صدقة».',
                  'Samira vient au centre d’action sociale du quartier : son mari Abdelilah (46 ans), ouvrier dans une usine de la zone industrielle de Kénitra, a perdu son emploi il y a six semaines à la fermeture du site, mais n’a rien dit : chaque matin il part en gilet fluo comme s’il allait travailler et rentre le soir sans un mot. Samira l’a découvert par hasard. Leur aîné (14 ans) manque de plus en plus le collège et deux mois de loyer sont impayés. Vous faites une visite à domicile ; Abdelilah vous accueille debout, les bras croisés : « Je n’ai pas besoin de charité. »',
                  'Samira comes to the neighbourhood social-action centre: her husband Abdelilah (46), a worker at a factory in Kenitra’s industrial zone, lost his job six weeks ago when the plant closed, yet told no one: every morning he leaves in his hi-vis vest as if going to work and comes home silent at night. Samira found out by chance. Their eldest (14) is skipping school more and more, and two months’ rent is unpaid. You make a home visit; Abdelilah greets you standing, arms crossed: “I don’t need charity.”'),
          choices: [
            { text: T('تسليمه فوراً قفة مساعدات غذائية وإقناعه بأن «الكبرياء لا يطعم الأبناء»', 'Lui remettre aussitôt un panier alimentaire et lui expliquer que « la fierté ne nourrit pas les enfants »', 'Hand him a food basket at once and tell him that “pride doesn’t feed children”'), next: 'ma6_charity', tags: 'listening- autonomy-- communication-' },
            { text: T('الجلوس معه دون أوراق، الاعتراف بما فقده، وسؤاله عما يريده هو أولاً وبأي ترتيب يريد أن نتحدث مع زوجته وابنه', 'S’asseoir avec lui sans dossier, reconnaître ce qu’il a perdu et lui demander ce qu’il veut d’abord, et dans quel ordre parler à sa femme et à son fils', 'Sit down with him without paperwork, acknowledge what he lost, and ask what he wants first and in what order to speak to his wife and son'), next: 'ma6_listen', tags: 'listening++ communication+ autonomy++ assessment+' },
            { text: T('لومه أمام زوجته على إخفاء الأمر وتعريض أسرته للخطر', 'Lui reprocher devant sa femme d’avoir caché la situation et mis sa famille en danger', 'Blame him in front of his wife for hiding it and putting his family at risk'), next: 'ma6_blame', tags: 'communication-- listening-- ethics-' }
          ]
        },
        ma6_charity: { out: 20, text: T('أخذ عبد الإله القفة بصمت ثم وضعها عند الباب وقال: «شكراً، انتهت الزيارة». لم يتغير شيء في وضعه، وفهم أنك رأيت فيه «حالة» لا رجلاً فقد عمله. لم يفتح لك الباب في الزيارة التالية.', 'Abdelilah prend le panier sans un mot, le pose près de la porte : « Merci, la visite est terminée. » Rien ne change dans sa situation, et il comprend que vous avez vu en lui un « cas » et non un homme qui a perdu son travail. Il ne vous ouvre pas à la visite suivante.', 'Abdelilah takes the basket without a word, sets it by the door: “Thank you, the visit is over.” Nothing changes in his situation, and he understands you saw a “case”, not a man who lost his job. He does not open the door at your next visit.') },
        ma6_blame: { out: 10, text: T('انكمش عبد الإله وغادر الغرفة. بكت سميرة وساد الصمت في البيت. بعد أيام لم يعد يخرج صباحاً، ولا يأكل مع أسرته، ولم يعد يرد على أحد.', 'Abdelilah se referme et quitte la pièce. Samira pleure et le silence s’installe dans la maison. Quelques jours plus tard il ne sort même plus le matin, ne mange plus avec les siens et ne répond plus à personne.', 'Abdelilah withdraws and leaves the room. Samira cries and silence settles over the house. A few days later he no longer even goes out in the morning, no longer eats with the family and answers no one.') },
        ma6_listen: {
          text: T('بعد صمت طويل يجلس عبد الإله: اشتغل اثنتين وعشرين سنة في المصنع نفسه، وأُبلغ بالإغلاق بورقة معلقة على الباب. يقول إنه «لم يعد رجلاً» حين لا يستطيع أداء الكراء، ويعترف أنه لا ينام جيداً منذ أسابيع. لا يعرف هل له حق في تعويض عن فقدان الشغل، ولا يعلم أن للأمر أجلاً قصيراً لوضع الطلب لدى الصندوق الوطني للضمان الاجتماعي. تنظر إليه سميرة لأول مرة دون غضب.',
                  'Après un long silence, Abdelilah s’assoit : vingt-deux ans dans la même usine, informé de la fermeture par une feuille collée à la porte. Il dit qu’il n’est « plus un homme » s’il ne peut pas payer le loyer, et avoue qu’il dort mal depuis des semaines. Il ignore s’il a droit à une indemnité pour perte d’emploi et ne sait pas que la demande à la Caisse nationale de sécurité sociale (CNSS) doit être déposée dans un délai court. Samira le regarde, pour la première fois, sans colère.',
                  'After a long silence Abdelilah sits down: twenty-two years at the same factory, told of the closure by a notice taped to the gate. He says he is “no longer a man” if he cannot pay the rent, and admits he has slept badly for weeks. He doesn’t know whether he is entitled to unemployment compensation, nor that the claim to the National Social Security Fund (CNSS) must be filed within a short deadline. Samira looks at him, for the first time, without anger.'),
          choices: [
            { text: T('أخذ أوراقه وتقديم كل الطلبات بنفسك نيابة عنه، وإبلاغ الابن بأنه «سيعود إلى المدرسة وإلا…»', 'Prendre ses papiers, déposer toutes les demandes à sa place et prévenir le fils qu’il « retourne au collège, sinon… »', 'Take his papers, file every claim in his place and tell the son he “goes back to school, or else…”'), next: 'ma6_decide', tags: 'autonomy-- communication- coordination+' },
            { text: T('طمأنته بأن الأمر «سيتحسن وحده» ونصحه بالاستراحة بضعة أسابيع قبل أي إجراء', 'Le rassurer en disant que « ça va s’arranger tout seul » et lui conseiller de se reposer quelques semaines avant toute démarche', 'Reassure him that “it will sort itself out” and advise a few weeks’ rest before any step'), next: 'ma6_wait', tags: 'assessment-- planning--' },
            { text: T('إحالته إلى الطبيب النفسي فقط، واعتبار المشكل «نفسياً» قبل كل شيء', 'L’orienter uniquement vers un psychologue en considérant le problème comme « psychologique » avant tout', 'Refer him only to a psychologist, treating the problem as “psychological” above all'), next: 'ma6_psy', tags: 'assessment- planning-- coordination-' },
            { text: T('تحديد الأولويات معه: وضع طلب تعويض فقدان الشغل لدى الصندوق في أجله، التسجيل بالوكالة الوطنية لإنعاش التشغيل والكفاءات وبحث دورة تكوين، التفاوض مع صاحب الكراء على جدولة، التحقق من التغطية الصحية، عرض لقاء مع الطبيب بالمركز الصحي بشأن نومه بموافقته، ثم حديث هادئ مع الابن والإعدادية، ومتابعة أسبوعية', 'Fixer les priorités avec lui : déposer la demande d’indemnité pour perte d’emploi à la CNSS dans le délai, s’inscrire à l’ANAPEC et chercher une formation, négocier un échelonnement avec le propriétaire, vérifier la couverture santé, proposer avec son accord un rendez-vous au centre de santé pour son sommeil, puis parler calmement au fils et au collège, avec un suivi hebdomadaire', 'Set priorities with him: file the job-loss compensation claim with the CNSS within the deadline, register with ANAPEC and look into a training course, negotiate a payment schedule with the landlord, check his health coverage, offer (with his consent) a health-centre appointment about his sleep, then speak calmly with his son and the school, with weekly follow-up'), next: 'ma6_plan', tags: 'assessment++ planning++ coordination++ autonomy++ listening+' }
          ]
        },
        ma6_decide: { out: 30, text: T('وُضعت الطلبات في أجلها، لكن عبد الإله شعر بأنه «سُحب منه ما تبقى من القرار». أخذ الابن يتجنبه ثم غادر البيت أياماً. لم يحضر عبد الإله إلى أي موعد، وتعطلت الإجراءات التي تتطلب حضوره.', 'Les demandes sont déposées à temps, mais Abdelilah sent qu’on lui « retire le peu de décision qui lui reste ». Le fils l’évite puis quitte la maison quelques jours. Abdelilah ne se rend à aucun rendez-vous et les démarches qui exigent sa présence sont bloquées.', 'The claims are filed in time, but Abdelilah feels “what little decision-making he had left was taken from him”. The son avoids him, then leaves home for a few days. Abdelilah attends no appointment and the steps that require his presence stall.') },
        ma6_wait: { out: 20, text: T('مرّ الأجل دون وضع الطلب، وضاع حقه في التعويض. تراكم الكراء وأخذ الابن يعمل بالنهار عند بائع للخضر بدل الذهاب إلى الإعدادية. تعود سميرة إلى المركز بعد ثلاثة أشهر وقد أُنذروا بالإفراغ.', 'Le délai passe sans demande et son droit à l’indemnité est perdu. Le loyer s’accumule ; le fils travaille de jour chez un marchand de légumes au lieu d’aller au collège. Samira revient au centre trois mois plus tard : ils ont reçu un avis d’expulsion.', 'The deadline passes without a claim and his right to compensation is lost. The rent piles up; the son works days for a vegetable seller instead of going to school. Samira returns to the centre three months later: they have received an eviction notice.') },
        ma6_psy: { out: 50, text: T('قبل عبد الإله موعداً واحداً، لكنه لم يعد: «أنا لست مجنوناً». ظلت أسئلة الكراء والتعويض والمدرسة معلقة، وانقضى جزء من الأجل القانوني قبل أن تتداركها في زيارة لاحقة.', 'Abdelilah accepte un seul rendez-vous puis n’y retourne pas : « Je ne suis pas fou. » Les questions du loyer, de l’indemnité et de l’école restent en suspens ; une partie du délai légal s’écoule avant que vous ne les repreniez lors d’une visite ultérieure.', 'Abdelilah attends one appointment and does not go back: “I’m not crazy.” The rent, compensation and school questions hang unresolved, and part of the legal deadline runs out before you pick them up again at a later visit.') },
        ma6_plan: { out: 100, text: T('يوضع طلب التعويض في أجله، ويُسجَّل عبد الإله بالوكالة ويلتحق بدورة تكوين في اللحام. يقبل المالك جدولة متأخرات الكراء، وتشرح الطبيبة أن الأرق مرتبط بالضغط وتتابعه. يعود الابن إلى الإعدادية بعد حديث صادق بين الأب وابنه. في الأسبوع السادس يعلّق عبد الإله خوذته على المشجب في المطبخ ويقول: «غادي نبدا من جديد».', 'La demande d’indemnité est déposée dans le délai, Abdelilah s’inscrit à l’ANAPEC et rejoint une formation en soudure. Le propriétaire accepte d’échelonner les arriérés et la médecin relie l’insomnie au stress et le suit. Le fils retourne au collège après une vraie conversation entre père et fils. À la sixième semaine, Abdelilah accroche son casque au portemanteau de la cuisine : « Je vais repartir de zéro. »', 'The compensation claim is filed in time, Abdelilah registers with ANAPEC and joins a welding course. The landlord agrees to a schedule for the arrears, and the doctor links the insomnia to stress and follows him up. The son goes back to school after an honest talk between father and son. In the sixth week Abdelilah hangs his hard hat on the kitchen hook: “I’m going to start again.”') }
      }
    }
  ];

  /* ======================================================================
     MODE MULTIJOUEUR — 2 jeux de rôle (3 rôles chacun)
     script : [indice de rôle, réplique] ; rôle 0 = le travailleur social (celui qui décide)
     ====================================================================== */
  var multiplayer = [
    {
      id: 'mp_ma1', inst: 'quartier',
      title: T('من يرعى الأم؟', 'Qui prend soin de maman ?', 'Who Looks After Mum?'),
      desc: T('الأم المسنة (74 سنة) مصابة بالتهاب المفاصل. ابنتها سعاد ترعاها يومياً بمكناس، وابنها محمد يرسل المال من الدار البيضاء ولا يزورها. طلبت سعاد لقاء بالمركز الاجتماعي وقد بلغ التوتر ذروته.',
              'La mère (74 ans) souffre d’arthrite. Sa fille Souad s’occupe d’elle chaque jour à Meknès ; son fils Mohamed envoie de l’argent depuis Casablanca mais ne vient pas. Souad a demandé un rendez-vous au centre social et la tension est à son comble.',
              'The mother (74) has arthritis. Her daughter Souad cares for her daily in Meknes; her son Mohamed sends money from Casablanca but rarely visits. Souad requested a meeting at the social centre and tension is at its peak.'),
      roles: [
        { name: T('المساعد الاجتماعي', 'L’assistant social', 'The social worker'), char: 'sw_m1', desc: T('يدير الجلسة ويبحث عن حل يحفظ كرامة الجميع.', 'Conduit la séance et cherche une solution qui préserve la dignité de chacun.', 'Runs the session and looks for a solution that preserves everyone’s dignity.') },
        { name: T('الابن (محمد)', 'Le fils (Mohamed)', 'The son (Mohamed)'), char: 'fam_father', desc: T('يشعر بالذنب لكنه يدافع عن نفسه: «أنا أدفع، ماذا تريدون أكثر؟»', 'Se sent coupable mais se défend : « Je paie, que voulez-vous de plus ? »', 'Feels guilty but defensive: “I pay, what more do you want?”') },
        { name: T('الابنة (سعاد)', 'La fille (Souad)', 'The daughter (Souad)'), char: 'comm_f', desc: T('منهكة وتشعر بالظلم؛ تحتاج الاعتراف أكثر من المال.', 'Épuisée et se sentant lésée ; elle a besoin de reconnaissance plus que d’argent.', 'Exhausted and feeling wronged; she needs recognition more than money.') }
      ],
      nodes: {
        start: {
          text: T('في المركز الاجتماعي بمكناس تلتقي سعاد ومحمد. تبادلا الاتهامات قبل أن يجلسا، والأم تنتظر في البيت.', 'Au centre social de Meknès, vous recevez Souad et Mohamed. Ils se sont accusés avant même de s’asseoir ; la mère attend à la maison.', 'At the social centre in Meknes you receive Souad and Mohamed. They traded accusations before even sitting down; their mother waits at home.'),
          script: [
            [1, T('(بصوت مرتفع) أرسل كل شهر مبلغاً محترماً! ماذا تريدون مني أكثر؟ لدي عمل وأسرة في الدار البيضاء.', '(fort) J’envoie chaque mois une somme correcte ! Que voulez-vous de plus ? J’ai un travail et une famille à Casablanca.', '(loudly) I send a decent sum every month! What more do you want? I have a job and a family in Casablanca.')],
            [2, T('المال لا يغسلها ولا يرافقها إلى المستشفى ولا يسهر عليها. أنا وحدي منذ ثلاث سنوات وأولادي يشتكون.', 'L’argent ne la lave pas, ne l’accompagne pas à l’hôpital, ne veille pas sur elle. Je suis seule depuis trois ans et mes enfants se plaignent.', 'Money doesn’t wash her, take her to hospital or sit up with her. I’ve been alone for three years and my own children complain.')],
            [0, T('(تتدخل الآن بحسب الخيار المختار…)', '(vous intervenez selon le choix retenu…)', '(you step in according to the chosen option…)')]
          ],
          choices: [
            { text: T('الانحياز لسعاد علناً وطلب أن يتحمل محمد مبلغاً أكبر', 'Prendre parti ouvertement pour Souad et exiger que Mohamed paie davantage', 'Openly side with Souad and demand Mohamed pay more'), next: 'side', tags: 'ethics-- listening- communication-' },
            { text: T('إعطاء كل واحد دقيقتين ليتكلم دون مقاطعة ثم تلخيص ما سمعته من الطرفين', 'Donner deux minutes à chacun, sans interruption, puis résumer ce que vous avez entendu des deux côtés', 'Give each two minutes to speak uninterrupted, then summarise what you heard from both'), next: 'listen', tags: 'listening++ communication++ ethics+' },
            { text: T('تذكيرهما بأن القانون يُلزم الأبناء بالإنفاق على الوالدين وأن النزاع قد يصل إلى المحكمة', 'Leur rappeler que la loi oblige les enfants à subvenir aux besoins de leurs parents et que le conflit peut aller au tribunal', 'Remind them the law obliges children to support their parents and the dispute may reach court'), next: 'law', tags: 'communication-- problemsolving- planning-' }
          ]
        },
        side: {
          text: T('شعر محمد بأنه متهم أمام الجميع، وقال إن الأمر «شأن عائلي لا دخل لمركزكم فيه». بقيت سعاد وحدها.', 'Mohamed se sent jugé devant tous et déclare que c’est « une affaire de famille qui ne regarde pas votre centre ». Souad reste seule.', 'Mohamed feels judged in front of everyone and says it is “a family matter your centre has no part in”. Souad is left alone.'),
          script: [
            [0, T('سيد محمد، لا يمكن أن يستمر الوضع هكذا. عليك أن تتحمل مبلغاً أكبر.', 'Monsieur Mohamed, la situation ne peut continuer ainsi. Vous devez payer davantage.', 'Mr Mohamed, this cannot go on. You must pay more.')],
            [1, T('(ينهض) هذا شأن عائلي، ولن أقبل أن يحاكمني أحد!', '(se lève) C’est une affaire de famille, je n’accepterai pas qu’on me juge !', '(standing) This is a family matter, I won’t be judged by anyone!')],
            [2, T('(بصوت خافت) كنت أعلم أنه لن يتغير شيء...', '(à voix basse) Je savais que rien ne changerait…', '(softly) I knew nothing would change…')]
          ],
          choices: [
            { text: T('الاعتذار لمحمد وإعادة فتح الحوار', 'Présenter vos excuses à Mohamed et rouvrir le dialogue', 'Apologise to Mohamed and reopen the dialogue'), next: 'listen', tags: 'communication+ ethics+ listening+' },
            { text: T('إنهاء الجلسة وتحرير تقرير يلوم محمد', 'Mettre fin à la séance et rédiger un rapport qui blâme Mohamed', 'End the session and write a report blaming Mohamed'), next: 'fail', tags: 'ethics-- assessment-- planning-' }
          ]
        },
        law: {
          text: T('أسكت التهديد القانوني الجميع لكنه حوّل الجلسة إلى معركة حقوق: يعدّد محمد ما أنفقه وتقول سعاد إنها لن تتكلم بعد اليوم.', 'La menace juridique réduit tout le monde au silence mais transforme la séance en bataille de droits : Mohamed énumère ce qu’il a dépensé et Souad dit qu’elle ne dira plus rien.', 'The legal threat silences everyone but turns the session into a battle over rights: Mohamed lists what he has spent and Souad says she will say nothing more.'),
          script: [
            [1, T('لدي إيصالات بكل ما أرسلته. لن أقبل أن أُتّهم بالإهمال!', 'J’ai des reçus de tout ce que j’ai envoyé. Je n’accepte pas d’être accusé de négligence !', 'I have receipts for everything I sent. I won’t be accused of neglect!')],
            [2, T('إذا كنا سنذهب إلى المحكمة فلا داعي لأن أتحدث هنا.', 'Si nous allons au tribunal, inutile que je parle ici.', 'If we are going to court there is no point in my speaking here.')]
          ],
          choices: [
            { text: T('إعادة التوجيه: «لنترك الأوراق جانباً: ما الذي تحتاجه الأم فعلاً؟»', 'Recentrer : « Laissons les papiers de côté : de quoi votre mère a-t-elle vraiment besoin ? »', 'Refocus: “Let’s set the papers aside: what does your mother actually need?”'), next: 'needs', tags: 'listening+ problemsolving+ communication+' },
            { text: T('تحرير محضر نزاع وإحالتهما إلى المحكمة', 'Dresser un constat de litige et les renvoyer devant le tribunal', 'Draw up a dispute report and refer them to court'), next: 'fail', tags: 'problemsolving-- planning--' }
          ]
        },
        listen: {
          text: T('حين تحدث كل واحد دون مقاطعة ظهر ما وراء الغضب: محمد يشعر بالذنب لأنه بعيد ولا يعرف كيف يشارك، وسعاد منهكة وتحتاج اعترافاً أكثر مما تحتاج المال.', 'Quand chacun parle sans être interrompu, l’essentiel apparaît derrière la colère : Mohamed culpabilise d’être loin et ne sait pas comment participer ; Souad est épuisée et a besoin de reconnaissance plus que d’argent.', 'When each speaks uninterrupted, what lies behind the anger shows: Mohamed feels guilty for being far away and doesn’t know how to help; Souad is exhausted and needs recognition more than money.'),
          script: [
            [1, T('(بصوت منخفض) كنت أظن أن المال هو المساعدة الوحيدة الممكنة... لا أعرف ماذا أفعل حين أحضر.', '(plus bas) Je croyais que l’argent était la seule aide possible… Je ne sais pas quoi faire quand je suis là.', '(quietly) I thought money was the only help I could give… I don’t know what to do when I’m there.')],
            [2, T('أريد فقط أن يقول لي أحد: «شكراً». وأن آخذ أسبوعاً من الراحة.', 'Je voudrais juste que quelqu’un me dise « merci ». Et prendre une semaine de repos.', 'I just want someone to say “thank you”. And to take a week of rest.')]
          ],
          choices: [
            { text: T('اقتراح اقتسام المهام: زيارة شهرية لمحمد لتعويض سعاد، ومرافقة طبية ممولة، وتسجيل الأم في مركز نهاري أو جمعية للمسنين', 'Proposer un partage des tâches : une visite mensuelle de Mohamed pour relayer Souad, un accompagnement médical financé, l’inscription de la mère à un accueil de jour ou une association d’aînés', 'Propose sharing the tasks: a monthly visit from Mohamed so Souad can rest, funded medical escorts, and enrolling the mother in a day centre or elders’ association'), next: 'success', tags: 'planning++ coordination++ problemsolving+ autonomy+' },
            { text: T('اقتراح نقل الأم إلى دار للمسنين لإنهاء الخلاف', 'Proposer de placer la mère en maison de retraite pour mettre fin au conflit', 'Suggest moving the mother to a care home to end the dispute'), next: 'carehome', tags: 'autonomy-- planning-' }
          ]
        },
        needs: {
          text: T('قالت سعاد بعد تردد إن أمها تسأل عن محمد كل ليلة، واعترف محمد بأنه يخشى أن يرى أمه ضعيفة. تغيّر جو القاعة.', 'Après hésitation, Souad dit que leur mère demande Mohamed chaque soir ; Mohamed avoue qu’il redoute de voir sa mère affaiblie. L’atmosphère de la salle change.', 'After some hesitation Souad says their mother asks for Mohamed every night; Mohamed admits he dreads seeing his mother frail. The mood in the room shifts.'),
          script: [
            [2, T('هي تسأل عنك كل ليلة، تقول «واش محمد غادي يجي؟»', 'Elle demande de tes nouvelles chaque soir : « Est-ce que Mohamed va venir ? »', 'She asks for you every night: “Is Mohamed coming?”')],
            [1, T('أخاف أن أراها ضعيفة... لكني أعرف أني تأخرت كثيراً.', 'J’ai peur de la voir affaiblie… mais je sais que j’ai trop tardé.', 'I’m afraid to see her frail… but I know I’ve waited too long.')]
          ],
          choices: [
            { text: T('اقتراح خطة رعاية مشتركة ومكالمة فيديو مع الأم أثناء الجلسة بموافقتها', 'Proposer un plan de soins partagé et un appel vidéo avec la mère pendant la séance, avec son accord', 'Propose a shared care plan and a video call with the mother during the session, with her consent'), next: 'success', tags: 'planning++ coordination+ communication+' },
            { text: T('ترك القرار لهما وإنهاء الجلسة', 'Leur laisser la décision et clore la séance', 'Leave the decision to them and end the session'), next: 'leave', tags: 'planning- problemsolving-' }
          ]
        },
        success: {
          out: 100,
          text: T('اتفق الأخوان على جدول يتقاسمان فيه الرعاية، مع زيارة شهرية لمحمد ودعم طبي. تبكي سعاد وهي تقول «شكراً»، ويمسك محمد بيدها. وتنتهي الجلسة بمكالمة فيديو مع الأم.', 'Les deux frères et sœurs conviennent d’un calendrier de partage des soins, avec une visite mensuelle de Mohamed et un appui médical. Souad pleure en disant « merci », Mohamed lui prend la main. La séance se termine par un appel vidéo avec la mère.', 'The siblings agree on a rota sharing care, with a monthly visit from Mohamed and medical support. Souad cries as she says “thank you” and Mohamed takes her hand. The session ends with a video call to their mother.'),
          script: [
            [0, T('إذن اتفقنا: زيارة شهرية، مرافقة طبية، ومركز نهاري. سنراجع الخطة بعد شهر.', 'Donc d’accord : visite mensuelle, accompagnement médical et accueil de jour. Nous reverrons le plan dans un mois.', 'So we agree: monthly visit, medical escort and day centre. We’ll review the plan in a month.')],
            [1, T('موافق. وسأتصل بها كل مساء.', 'D’accord. Et je l’appellerai chaque soir.', 'Agreed. And I’ll call her every evening.')],
            [2, T('شكراً... كنت أحتاج فقط لمن يسمعني.', 'Merci… j’avais juste besoin qu’on m’écoute.', 'Thank you… I only needed someone to listen.')]
          ]
        },
        carehome: {
          out: 30,
          text: T('ارتاح الأخوان لحلٍّ سريع، لكن الأم حين علمت بكت ورفضت المغادرة. شعر الجميع بأنهم ضحّوا بها لإنهاء خلافهم.', 'Les deux se sentent soulagés par une solution rapide, mais la mère pleure en l’apprenant et refuse de partir. Chacun a l’impression de l’avoir sacrifiée pour clore son différend.', 'The siblings feel relieved by a quick fix, but the mother weeps when she hears and refuses to go. Everyone feels they sacrificed her to end their quarrel.'),
          script: [[1, T('ربما هذا أفضل للجميع...', 'C’est peut-être mieux pour tout le monde…', 'Maybe this is best for everyone…')], [2, T('وهي؟ هل سألها أحد؟', 'Et elle ? Quelqu’un lui a-t-il demandé ?', 'And her? Did anyone ask her?')]]
        },
        leave: {
          out: 40,
          text: T('غادر الأخوان بلا اتفاق واضح، وقررا «التفكير». سيعودان بعد شهر، أو لن يعودا.', 'Les deux repartent sans accord clair et décident de « réfléchir ». Ils reviendront dans un mois, ou pas.', 'The siblings leave with no clear agreement and decide to “think about it”. They’ll come back in a month, or they won’t.'),
          script: [[1, T('سنفكر في الأمر.', 'Nous allons y réfléchir.', 'We’ll think about it.')]]
        },
        fail: {
          out: 10,
          text: T('انهارت الجلسة. غادر الأخوان غاضبين، ولم تُحسم رعاية الأم. ازداد الإنهاك على سعاد وبعدت المسافة بين الأخوين.', 'La séance s’effondre. Les deux repartent en colère, la prise en charge de la mère n’est pas réglée. Souad s’épuise davantage et la distance entre eux grandit.', 'The session collapses. The siblings leave angry and the mother’s care is unresolved. Souad grows more exhausted and the gap between them widens.'),
          script: [[1, T('هذا آخر ما سأسمعه من هذا المركز!', 'C’est la dernière fois que je mets les pieds ici !', 'That’s the last time I come to this centre!')]]
        }
      }
    },

    {
      id: 'mp_ma2', inst: 'hopital',
      title: T('الأم الخائفة', 'La mère qui avait peur', 'The Frightened Mother'),
      desc: T('في وحدة التكفل المدمجة بالنساء والأطفال ضحايا العنف بمستشفى إقليمي، تعرض الطبيبة على الأم نتائج فحص ابنها أنس (8 سنوات): كدمات متعددة بآثار حزام. تريد الأم المغادرة فوراً دون شهادة ولا شكاية.',
              'À l’unité intégrée de prise en charge des femmes et enfants victimes de violence d’un hôpital provincial, la médecin présente à la mère l’examen de son fils Anas (8 ans) : plusieurs ecchymoses aux marques de ceinture. La mère veut partir sur-le-champ, sans certificat ni plainte.',
              'At the integrated unit for women and children victims of violence in a provincial hospital, the doctor shares the examination of the mother’s son Anas (8): multiple bruises with belt marks. The mother wants to leave at once, with no certificate and no complaint.'),
      roles: [
        { name: T('المساعدة الاجتماعية', 'L’assistante sociale', 'The social worker'), char: 'sw_f1', desc: T('تنسق التدخل وتحاور الأم؛ هي من يتخذ القرارات.', 'Coordonne l’intervention et dialogue avec la mère ; c’est elle qui décide.', 'Coordinates the response and talks with the mother; she makes the decisions.') },
        { name: T('الطبيبة (د. ليلى)', 'La médecin (Dr Leïla)', 'The doctor (Dr Leïla)'), char: 'doc_f', desc: T('حازمة ومتعاطفة؛ تريد توثيق الإصابات وحماية الطفل.', 'Ferme et bienveillante ; veut documenter les lésions et protéger l’enfant.', 'Firm and caring; wants to document the injuries and protect the child.') },
        { name: T('الأم (نجاة)', 'La mère (Najat)', 'The mother (Najat)'), char: 'fam_mother', desc: T('خائفة من الزوج؛ تحمي ابنها بطريقتها وتخشى العواقب.', 'Terrorisée par son mari ; protège son fils à sa manière et craint les conséquences.', 'Terrified of her husband; protects her son in her own way and fears the consequences.') }
      ],
      nodes: {
        start: {
          text: T('تجلس الأم على حافة الكرسي وعيناها نحو الباب. ابنها مع الأخصائية النفسية في غرفة مجاورة.', 'La mère est assise au bord de sa chaise, les yeux sur la porte. Son fils est avec la psychologue dans la pièce voisine.', 'The mother sits on the edge of her chair, eyes on the door. Her son is with the psychologist in the next room.'),
          script: [
            [1, T('السيدة نجاة، الكدمات تتطابق مع ضرب متكرر. أحتاج إلى تحرير شهادة طبية شرعية، وهي مجانية للأطفال والنساء ضحايا العنف.', 'Madame Najat, ces ecchymoses correspondent à des coups répétés. Je dois établir un certificat médico-légal, gratuit pour les enfants et les femmes victimes de violence.', 'Mrs Najat, these bruises match repeated beating. I need to issue a forensic medical certificate, free for children and women victims of violence.')],
            [2, T('لا! لا أريد شهادة ولا مشاكل. سآخذ ابني الآن. زوجي سيقتلني إن علم أنني جئت هنا.', 'Non ! Pas de certificat, pas d’ennuis. Je prends mon fils maintenant. Mon mari me tuera s’il sait que je suis venue ici.', 'No! No certificate, no trouble. I’m taking my son now. My husband will kill me if he finds out I came here.')],
            [0, T('(تتدخل الآن بحسب الخيار المختار…)', '(vous intervenez selon le choix retenu…)', '(you step in according to the chosen option…)')]
          ],
          choices: [
            { text: T('منعها من المغادرة بحجة أن الطفل في خطر والتلويح بإبلاغ النيابة فوراً', 'L’empêcher de partir au motif que l’enfant est en danger et brandir un signalement immédiat au parquet', 'Stop her leaving on the grounds that the child is in danger, threatening an immediate report to the prosecutor'), next: 'block', tags: 'communication-- autonomy-- assessment-' },
            { text: T('طلب الانتظار من الطبيبة ومحادثة نجاة وحدها: سؤالها عن مخاوفها وعن سلامتها هي أيضاً', 'Demander à la médecin d’attendre et parler à Najat seule : l’interroger sur ses peurs et sur sa propre sécurité', 'Ask the doctor to wait and speak to Najat alone: ask about her fears and her own safety too'), next: 'fear', tags: 'listening++ assessment++ confidentiality+ autonomy+' },
            { text: T('تركها تغادر مع تسجيل رقم هاتفها «للمتابعة»', 'La laisser partir en notant son numéro « pour le suivi »', 'Let her leave after noting her phone number “for follow-up”'), next: 'leave', tags: 'assessment-- ethics--- planning-' }
          ]
        },
        block: {
          text: T('ارتعبت نجاة وبدأت تصرخ ثم انهارت باكية، وتجمع الناس في الممر. أصبح التعاون صعباً وفقدت ثقتها بالوحدة.', 'Najat s’affole, crie puis s’effondre en larmes ; des gens se rassemblent dans le couloir. La coopération devient difficile et elle perd confiance dans l’unité.', 'Najat panics, screams and then collapses in tears; people gather in the corridor. Cooperation becomes hard and she loses trust in the unit.'),
          script: [
            [0, T('لا يمكنك أن تأخذيه! سأتصل بالنيابة الآن!', 'Vous ne pouvez pas l’emmener ! J’appelle le parquet tout de suite !', 'You can’t take him! I’m calling the prosecutor right now!')],
            [2, T('(تبكي) إذن أنتم ضدي أنا أيضاً! أريد ابني!', '(en pleurs) Alors vous êtes contre moi aussi ! Je veux mon fils !', '(crying) So you’re against me too! I want my son!')]
          ],
          choices: [
            { text: T('خفض الصوت والاعتذار عن أسلوبك وإعادة محاورتها', 'Baisser le ton, vous excuser de votre manière et reprendre le dialogue', 'Lower your voice, apologise for your manner and resume the dialogue'), next: 'fear', tags: 'communication+ ethics+ listening+' },
            { text: T('استدعاء الأمن ومنعها بالقوة', 'Appeler la sécurité et l’empêcher de force', 'Call security and stop her by force'), next: 'fail', tags: 'communication-- autonomy-- ethics--' }
          ]
        },
        fear: {
          text: T('حين شعرت نجاة بأن أحداً يصغي إليها وحدها، قالت إن زوجها يهددها هي أيضاً وإنها لا تملك مكاناً تذهب إليه ولا مالاً.', 'Quand Najat sent que quelqu’un l’écoute, elle seule, elle confie que son mari la menace aussi et qu’elle n’a ni endroit où aller ni argent.', 'When Najat feels someone is listening to her alone, she says her husband threatens her too and that she has nowhere to go and no money.'),
          script: [
            [2, T('هو يضربه بالحزام عندما يبكي... وأنا أيضاً. لو علم أنني جئت إلى هنا فلن يغفر لي. وليس لي أي مكان.', 'Il le frappe avec la ceinture quand il pleure… moi aussi. S’il sait que je suis venue ici il ne me pardonnera pas. Je n’ai nulle part où aller.', 'He hits him with the belt when he cries… me too. If he knows I came here he won’t forgive me. I have nowhere to go.')],
            [0, T('(بهدوء) أنت لست وحدك. دعيني أشرح لك ما يمكننا فعله معاً.', '(calmement) Vous n’êtes pas seule. Laissez-moi vous expliquer ce que nous pouvons faire ensemble.', '(calmly) You’re not alone. Let me explain what we can do together.')]
          ],
          choices: [
            { text: T('شرح خطة: شهادة طبية مجانية، إيواء مؤقت لها ولابنها، دعم قانوني، وإبلاغ النيابة في إطار حماية الطفل مع حماية هويتها', 'Exposer un plan : certificat médical gratuit, hébergement temporaire pour elle et son fils, aide juridique et signalement au parquet au titre de la protection de l’enfant, en protégeant son identité', 'Explain a plan: free medical certificate, temporary shelter for her and her son, legal support, and a report to the prosecutor under child protection while protecting her identity'), next: 'success', tags: 'assessment++ planning++ coordination++ confidentiality++' },
            { text: T('إقناعها بالعودة إلى زوجها وأن تطلب منه الكف عن ضرب الابن', 'La convaincre de retourner chez son mari et de lui demander de cesser de frapper son fils', 'Persuade her to go back to her husband and ask him to stop hitting their son'), next: 'fail2', tags: 'ethics-- assessment-- planning--' }
          ]
        },
        success: {
          out: 100,
          text: T('قبلت نجاة الشهادة الطبية والإيواء المؤقت. أُبلغت النيابة وصدرت تدابير الحماية، وبقي أنس مع أمه في مكان آمن. وبعد أسبوع، اختارت نجاة أن تقدم شكايتها بنفسها.', 'Najat accepte le certificat médical et l’hébergement temporaire. Le parquet est avisé et des mesures de protection sont prises ; Anas reste avec sa mère dans un lieu sûr. Une semaine plus tard, Najat choisit de porter plainte elle-même.', 'Najat accepts the medical certificate and temporary shelter. The prosecutor is notified and protection measures follow; Anas stays with his mother in a safe place. A week later Najat chooses to file her own complaint.'),
          script: [
            [2, T('(بعد صمت) ... حسناً. لكن لا تتركوني وحدي.', '(après un silence) … D’accord. Mais ne me laissez pas seule.', '(after a silence) … All right. But don’t leave me alone.')],
            [1, T('لن نتركك. سأحرر الشهادة الآن، وكل شيء سيكون سرياً.', 'Nous ne vous laisserons pas. J’établis le certificat maintenant et tout restera confidentiel.', 'We won’t. I’ll issue the certificate now and everything will stay confidential.')]
          ]
        },
        leave: {
          out: 20,
          text: T('غادرت نجاة مع أنس دون شهادة ولا حماية. حاولتم الاتصال بالرقم فلم يُجب. وبعد شهر وصل أنس إلى المستعجلات بإصابات أخطر.', 'Najat part avec Anas sans certificat ni protection. Vous appelez le numéro : pas de réponse. Un mois plus tard, Anas arrive aux urgences avec des blessures plus graves.', 'Najat leaves with Anas, no certificate and no protection. You call the number: no answer. A month later Anas arrives at the emergency room with worse injuries.'),
          script: [[2, T('سأعود إن احتجت... شكراً.', 'Je reviendrai si besoin… merci.', 'I’ll come back if I need to… thank you.')]]
        },
        fail2: {
          out: 20,
          text: T('عادت نجاة إلى الصمت. ابتسمت للطبيبة وقالت إن «كل شيء بخير» ثم غادرت. لم تُبلَّغ النيابة، وبقي أنس في خطر.', 'Najat retombe dans le silence. Elle sourit à la médecin, dit que « tout va bien » et part. Le parquet n’est pas avisé et Anas reste en danger.', 'Najat falls silent again. She smiles at the doctor, says “everything is fine” and leaves. The prosecutor is not notified and Anas remains at risk.'),
          script: [[2, T('ربما أنتم على حق... سأحاول التحدث معه.', 'Peut-être avez-vous raison… je vais essayer de lui parler.', 'Maybe you’re right… I’ll try to talk to him.')]]
        },
        fail: {
          out: 10,
          text: T('انتهى اللقاء بفضيحة في الممر. هربت نجاة بابنها، وتقدمت الأسرة بشكاية ضد الوحدة. فُقدت الثقة، وفقد الطفل فرصة الحماية.', 'La rencontre s’achève en esclandre dans le couloir. Najat s’enfuit avec son fils et la famille porte plainte contre l’unité. La confiance est perdue, et l’enfant perd sa chance d’être protégé.', 'The meeting ends in a scene in the corridor. Najat flees with her son and the family files a complaint against the unit. Trust is lost, and the child loses his chance of protection.'),
          script: [[2, T('لن أعود إلى هنا أبداً!', 'Je ne reviendrai plus jamais !', 'I will never come back here!')]]
        }
      }
    }
  ];


  /* ======================================================================
     Dossiers d’origine (contenu inchangé : les textes de décision restent dans la page Carrière).
     Ici uniquement les fiches (titre, lieu, résumé) traduites + le personnage associé.
     ====================================================================== */
  var legacy = [
    { id: 'edu_1', track: 'edu', diff: 'easy', char: 'ben_youssef', title: T('تراجع مفاجئ في التحصيل', 'Chute soudaine des résultats', 'Sudden Drop in Grades'), loc: T('مواطن محلي (اليابان)', 'Résident local (Japon)', 'Local resident (Japan)'), sum: T('طالب في المرحلة الإعدادية يعاني من تراجع حاد في درجاته وانعزال بسبب تنمر إلكتروني مستتر.', 'Un collégien aux notes en chute libre et de plus en plus isolé, victime de cyberharcèlement discret.', 'A lower-secondary student whose grades plunge and who withdraws because of covert cyberbullying.') },
    { id: 'edu_2', track: 'edu', diff: 'medium', char: 'kid_girl', title: T('صدمة الاندماج الثقافي', 'Choc d’intégration culturelle', 'Cultural Integration Shock'), loc: T('مهاجر (ألمانيا)', 'Migrante (Allemagne)', 'Migrant (Germany)'), sum: T('تلميذة مهاجرة تواجه صعوبة في اللغة وتتعرض للتهميش، مما أدى إلى سلوكيات عدوانية دفاعية.', 'Une élève migrante en difficulté de langue, marginalisée, qui développe des comportements agressifs de défense.', 'A migrant pupil struggling with the language and sidelined, developing defensive aggressive behaviour.') },
    { id: 'edu_3', track: 'edu', diff: 'hard', char: 'kid_refugee', title: T('صدمات ما بعد النزاع', 'Traumatismes post-conflit', 'Post-Conflict Trauma'), loc: T('لاجئ (السويد)', 'Réfugié (Suède)', 'Refugee (Sweden)'), sum: T('طفل يعاني من اضطراب ما بعد الصدمة (PTSD) يتطلب تنسيقاً بين المدرسة والأسرة والطب النفسي.', 'Un enfant souffrant de stress post-traumatique : coordination entre école, famille et psychiatrie.', 'A child with PTSD requiring coordination between school, family and psychiatry.') },
    { id: 'med_1', track: 'med', diff: 'easy', char: 'old_ahmed', title: T('تنسيق الرعاية البعدية', 'Coordination des soins après l’hôpital', 'Aftercare Coordination'), loc: T('مواطن محلي (كندا)', 'Résident local (Canada)', 'Local resident (Canada)'), sum: T('مسن يعيش بمفرده يحتاج ترتيبات رعاية منزلية بعد عملية جراحية.', 'Un aîné vivant seul a besoin de soins à domicile après une opération.', 'An older man living alone needs home-care arrangements after surgery.') },
    { id: 'med_2', track: 'med', diff: 'medium', char: 'ben_man', title: T('طوارئ بلا تغطية', 'Urgence sans couverture', 'Emergency Without Coverage'), loc: T('سائح أجنبي (إسبانيا)', 'Touriste étranger (Espagne)', 'Foreign tourist (Spain)'), sum: T('سائح تعرض لحادث سير خطير ولا يملك تأميناً صحياً شاملاً.', 'Un touriste grièvement blessé dans un accident de la route, sans assurance santé complète.', 'A tourist seriously injured in a road accident without full health insurance.') },
    { id: 'med_3', track: 'med', diff: 'hard', char: 'fam_migrant', title: T('خوف من الترحيل', 'Peur de l’expulsion', 'Fear of Deportation'), loc: T('مهاجر غير نظامي (الولايات المتحدة)', 'Migrante sans papiers (États-Unis)', 'Undocumented migrant (United States)'), sum: T('أم ترفض علاج طفلها المصاب بالسرطان خوفاً من تدخل السلطات وترحيلها.', 'Une mère refuse les soins de son enfant atteint d’un cancer par peur des autorités et de l’expulsion.', 'A mother refuses treatment for her child with cancer, fearing the authorities and deportation.') },
    { id: 'law_1', track: 'law', diff: 'easy', char: 'kid_boy', title: T('نزاع حق الزيارة', 'Conflit sur le droit de visite', 'Visitation Dispute'), loc: T('مواطنون (فرنسا)', 'Résidents (France)', 'Residents (France)'), sum: T('المطلوب تقرير حول المصلحة الفضلى للطفل لتنظيم الزيارات بين أبوين منفصلين.', 'Un rapport sur l’intérêt supérieur de l’enfant est demandé pour organiser les visites entre parents séparés.', 'A report on the child’s best interests is needed to organise visits between separated parents.') },
    { id: 'law_2', track: 'law', diff: 'medium', char: 'fam_mother', title: T('حضانة عابرة للحدود', 'Garde transfrontalière', 'Cross-Border Custody'), loc: T('زواج مختلط (بريطانيا / البرازيل)', 'Couple mixte (Royaume-Uni / Brésil)', 'Mixed marriage (UK / Brazil)'), sum: T('نزاع معقد حول حضانة أطفال وتهديد بالاختطاف الدولي للطفل.', 'Litige complexe sur la garde d’enfants avec menace d’enlèvement international.', 'A complex custody dispute with a threat of international child abduction.') },
    { id: 'law_3', track: 'law', diff: 'hard', char: 'ben_sara', title: T('تعنيف وابتزاز بالإقامة', 'Violence et chantage au titre de séjour', 'Violence and Residency Blackmail'), loc: T('وافدة (أستراليا)', 'Épouse immigrée (Australie)', 'Immigrant spouse (Australia)'), sum: T('زوجة تتعرض للعنف يبتزها زوجها بإلغاء كفالتها إذا لجأت للقضاء.', 'Une épouse victime de violences que son mari menace de priver de son parrainage si elle saisit la justice.', 'A battered wife whose husband threatens to cancel her sponsorship if she goes to court.') }
  ];
  var legacyIndex = {};
  legacy.forEach(function (c) { legacyIndex[c.id] = c; });

  /* noms des autres missions (mode Entraînement et jeux de rôle d’origine) */
  var names = {
    tr_001: T('تدريب 001 · فاطمة', 'Entraînement 001 · Fatima', 'Training 001 · Fatima'),
    tr_002: T('تدريب 002 · أحمد', 'Entraînement 002 · Ahmed', 'Training 002 · Ahmed'),
    tr_003: T('تدريب 003 · سارة', 'Entraînement 003 · Sara', 'Training 003 · Sara'),
    tr_004: T('تدريب 004 · يوسف', 'Entraînement 004 · Youssef', 'Training 004 · Youssef'),
    tr_005: T('تدريب 005 · خديجة', 'Entraînement 005 · Khadija', 'Training 005 · Khadija'),
    mp_case1: T('نزاع أسري حول الحضانة', 'Conflit familial sur la garde', 'Family Custody Dispute'),
    mp_case2: T('التنمر المدرسي والعزلة', 'Harcèlement scolaire et isolement', 'School Bullying and Isolation')
  };

  /* ====================================================================== */
  var index = {};
  career.forEach(function (c) { index[c.id] = c; });
  multiplayer.forEach(function (c) { index[c.id] = c; });

  /* situation « mise en scène » de chaque dossier : violence · poverty · jobloss (voir sws-charart.js › SITU) — null = aucune */
  var THEME = {
    ma_1: 'poverty', ma_2: 'poverty', ma_3: 'violence', ma_4: null, ma_5: 'violence', ma_6: 'jobloss',
    mp_ma1: 'poverty', mp_ma2: 'violence', mp_case1: 'poverty', mp_case2: 'violence',
    edu_1: null, edu_2: null, edu_3: 'violence', med_1: null, med_2: 'poverty', med_3: 'poverty', law_1: null, law_2: null, law_3: 'violence',
    tr_001: 'poverty', tr_002: null, tr_003: 'violence', tr_004: null, tr_005: 'poverty'
  };

  SWS.content = {
    theme: function (id) { return THEME[id] || null; },
    career: career,
    multiplayer: multiplayer,
    get: function (id) { return index[id] || null; },
    /* titre local d’une mission (utilisé par la fenêtre « MISSION COMPLETED » et le profil) */
    titleOf: function (id) { var c = index[id] || legacyIndex[id]; if (c) return SWS.L(c.title); return names[id] ? SWS.L(names[id]) : null; },
    legacy: legacy,
    /* niveau de résultat affiché à la fin d’un dossier */
    tier: function (out) { return out >= 85 ? 'excellent' : out >= 60 ? 'good' : out >= 35 ? 'partial' : 'fail'; }
  };
})();
