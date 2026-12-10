# Social Worker Simulator · محاكي المساعد الاجتماعي

> إنشاء **عبد اللطيف فاتح** · Abdellatif Fatih — كل حقوق محفوظة 2026 - 2027

موقع ثابت (HTML/CSS/JS فقط، بلا خادم وبلا تبعيات خارجية) يعمل مباشرة على **GitHub Pages**.
واجهات بثلاث لغات (العربية · Français · English) ووضعان للمظهر (نهاري / ليلي) بزر في كل صفحة.

A static, dependency-free simulator for social-work students (Moroccan context). Everything runs in the browser; progress is stored locally (`localStorage`).

---

## 1. الصفحات

| الملف | الوظيفة |
|---|---|
| `index.html` | الصفحة الرئيسية: الأوضاع الثلاثة، لوحة «ملفي المهني» المصغّرة، معرض الشخصيات |
| `TRAINING MODE.html` | التدريب: 5 ملفات، حوار مع «المستفيد» ببورتريه حيّ |
| `CAREER MODE.html` | المسيرة المهنية: 15 حالة (6 حالات مغربية جديدة + 9 حالات أصلية) بمشهد حوار تفاعلي |
| `MULTIPLAYER MODE.html` | الوضع الجماعي: 4 جلسات (2 مغربيتان + 2 أصليتان) بثلاثة أدوار وقراءة سطراً سطراً |
| `SKILLS LAB.html` | **مختبر المهارات**: مقابلة حرة بكلماتك (كتابة أو صوت) مع نظام ثقة وطبقات كشف وملاحظات المشرف، **زيارة منزلية** للعم أحمد (سيناريو متفرّع: تحضير ← وصول ← ملاحظة موضوعية ← حوار ← خطة، ومسودة تقرير تُرسل إلى ورشة الأدوات)، مكتب 360° بالمنظور الأول (VR)، 8 تقنيات مقابلة، وخريطة الأنظمة الـ28 وحالة كل نظام |
| `TOOLS STUDIO.html` | **ورشة الأدوات**: رسم خريطة الأسرة (Genogram) وخريطة الموارد (Ecomap) بالسحب والربط، شجرة المشكلات وشجرة الأهداف، ومولّد تقرير اجتماعي يفحص السرّية (هاتف، بريد، بطاقة وطنية) والأحكام القيمية، مع تصدير SVG/PNG/Word/طباعة |
| `PROFILE.html` | «ملفي المهني»: الرتبة، الكفاءات، الشارات، الإنجازات، التحديات، المكافآت، لوحة الصدارة، معرض الشخصيات، السجل، البيانات |

العدّاد الكلي: **24 ملفاً** (5 تدريب + 15 مسيرة + 4 جماعي).

## 2. نظام التقدّم

- **XP قابل للشرح**: كل نقطة مرتبطة بسلوك مهني ملاحظ (إصغاء +20، سرّية +30، تقييم اجتماعي +25، تخطيط +40، تنسيق مؤسساتي +20، احترام الاستقلالية +30 …). السرعة **لا تُكافأ** أبداً، ولا مكافأة مكرّرة لنفس الإنجاز.
- **8 رتب** بعتبات `0 · 200 · 550 · 1100 · 1800 · 2700 · 3800 · 5000` XP، تفتح حالات ومؤسسات وزخارف للملف.
- **6 كفاءات** بأوزان: الأخلاقيات 20% · الإصغاء 20% · التقييم الاجتماعي 20% · التخطيط 15% · الاستقلالية 15% · الشبكة 10%.
- **20 شارة · 7 إنجازات بمراتب · 13 تحدياً** (يومي/أسبوعي/مهني/أخلاقي/متقدّم) · **3 شهادات** قابلة للطباعة.
- شاشة **MISSION COMPLETED** بعد كل مهمة: الدرجة، الكفاءات، سبب كل XP، ما الذي فُتح.
- **لوحة الصدارة** (عام / أسبوعي / شهري / حسب الكفاءة / حسب التحدي): محلية على الجهاز افتراضياً.
- ملفات متعددة اللاعبين على نفس الجهاز، مع تصدير/استيراد JSON.

المنطق كله في `assets/js/sws-engine.js` (بيانات في `sws-data.js`) ومغطّى بـ 25 اختباراً (انظر §7).

## 3. النشر على GitHub Pages

1. ارفع محتوى المجلد كما هو إلى مستودع GitHub (الفرع `main`).
2. **Settings → Pages → Build and deployment → Source: Deploy from a branch → `main` / `(root)`**.
3. افتح الرابط `https://<user>.github.io/<repo>/` — لا حاجة لأي بناء.

> الملفات الثقيلة الأصلية في الجذر (`*.png`، `through_the_open_window.mp3`) بقيت كما رفعتَها.

للمعاينة محلياً: افتح `index.html` مباشرة، أو `python3 -m http.server`.

## 4. تفعيل لوحة الصدارة العالمية (Supabase) — اختياري

الوضع الافتراضي **معطّل**: لا يُرسَل أي شيء خارج الجهاز. للتفعيل:

1. أنشئ مشروعاً على [supabase.com](https://supabase.com) ونفّذ في **SQL Editor**:

```sql
create table if not exists public.sws_scores (
  player_id  text primary key,
  name       text        not null check (char_length(name) between 1 and 40),
  xp         integer     not null default 0 check (xp between 0 and 100000),
  score      numeric     not null default 0 check (score between 0 and 100),
  missions   integer     not null default 0 check (missions between 0 and 1000),
  updated_at timestamptz not null default now()
);

alter table public.sws_scores enable row level security;

create policy "lecture publique"   on public.sws_scores for select using (true);
create policy "insertion anonyme"  on public.sws_scores for insert with check (true);
create policy "mise a jour anonyme" on public.sws_scores for update using (true) with check (true);
```

2. في `assets/js/sws-config.js` ضع:

```js
window.SWS_CONFIG = { supabase: { enabled: true, url: 'https://XXXX.supabase.co', anonKey: 'eyJ…', table: 'sws_scores' } };
```

3. المشاركة اختيارية لكل لاعب (إعداد `share` في ملفه).

**تنبيه أمني:** مفتاح `anon` عام بطبيعته، وهذه السياسات تسمح لأي زائر بالكتابة. هذا مناسب لمشروع تعليمي؛ للإنتاج الحقيقي أضِف مصادقة (Supabase Auth) وقيّد التحديث بـ `auth.uid()`. محوّل Supabase مكتوب لكنه **لم يُختبر على خادم حقيقي** في هذه النسخة.

## 5. الشخصيات والوضعيات

الشخصيات العشر في `assets/characters/*.webp` هي الصور ثلاثية الأبعاد التي زوّدتَ بها المشروع. المحرّك (`assets/js/sws-anim.js`) يحرّكها بحالات `IDLE · TALKING · LISTENING · THINKING · HAPPY · SAD · WORRIED · SURPRISED · EXPLAINING · GREETING` عبر CSS keyframes (تنفّس، ميلان، إيماءة رأس، فقاعات تعبير)، مع:

- متحدّث نشط واحد فقط، والبقية في وضع الإنصات؛
- مواقع ثابتة (لا مشي عشوائي)؛
- احترام `prefers-reduced-motion`، وسعة حركة أقل على الشاشات الصغيرة، وإيقاف الحركة خارج مجال الرؤية.

### حدود صادقة
الصور الحالية **ثابتة ومسطّحة**: لا توجد حركة حقيقية لليدين أو الجلوس أو الرمش أو مزامنة الشفاه. لذلك تُعرض «الوضعية» (عنف / فقر / فقدان شغل) حالياً بمشهد ملوّن وأيقونة وشارة نصية فوق الشخصية الأصلية، **دون تشويه الصورة**. للحصول على وضعيات حقيقية أضِف صوراً جاهزة بالأسماء التالية.

### إضافة صورة وضعية
1. صورة `.webp` بخلفية شفافة وبنفس الأبعاد/التأطير تقريباً.
2. سمِّها `assets/characters/<المفتاح>__<الوضعية>.webp`، مثل `ben_sara__violence.webp`.
3. صرّح بها في `assets/js/sws-charart.js`:

```js
var POSES = { ben_sara: ['violence'], old_lalla: ['poverty'], fam_father: ['jobloss'] };
```

الوضعيات: `violence` · `poverty` · `jobloss`.

### إضافة صور تعابير الوجه (اختياري)
`assets/characters/<المفتاح>__expr_<المزاج>.webp` بنفس تأطير الصورة الأساسية، المزاج من:
`happy sad angry worried surprised confused thinking crying reassuring` + الخاصّتان `blink` (رمش) و`talk` (فم مفتوح). ثم:

```js
var EXPR = { sw_f1: ['happy', 'worried', 'blink', 'talk'] };
```

تُركَّب على الرأس بتلاشٍ ناعم، وبدونها يُعبَّر عن المزاج بالوضعية والفقاعة.

### مفاتيح الشخصيات
| المفتاح | الشخصية |
|---|---|
| `sw_m1` | مساعد اجتماعي (بذلة وبطاقة) |
| `sw_f1` | مساعدة اجتماعية بحجاب |
| `old_ahmed` | مسنّ بقبعة مسطّحة وعصا |
| `old_lalla` | مسنّة بحجاب وقفطان بنفسجي |
| `kid_boy` / `kid_girl` | طفل / طفلة بحقيبة ظهر |
| `ben_sara` | امرأة بكنزة خضراء |
| `fam_father` | عامل بسترة فسفورية وشاربين |
| `dis_man` | رجل على كرسي متحرك |
| `doc_f` | طبيبة |

### موجّه جاهز لتوليد صور الوضعيات (للصق في أداة توليد صور)
```
Same character as the attached reference image, identical face, outfit, proportions and Pixar-style 3D render.
Pose: {POSE}. Expression: {EXPRESSION}. Full upper body, centered, neutral soft studio lighting,
transparent or plain removable background, no text, no props that are not in the reference,
same camera angle and framing as the reference. Respectful, non-graphic depiction.
```
| الوضعية | `{POSE}` | `{EXPRESSION}` |
|---|---|---|
| عنف (`violence`) | shoulders hunched, arms wrapped around the body, looking down | frightened, tired eyes |
| فقر (`poverty`) | slightly slumped, hands clasped in front, worn but clean clothes | worried, hopeful glance |
| فقدان شغل (`jobloss`) | holding a folded termination letter, head slightly lowered | sad, anxious |

> لا تُنشئ صور أطفال في مشاهد عنف مصوَّر؛ أبقِ التعبير والوضعية رمزيَّين.

## 6. التعريب المغربي والمحتوى

- 6 حالات مسيرة مغربية: `ma_1 … ma_6` (آخرها «فقدان الشغل»)، وجلستان جماعيتان: `mp_ma1`, `mp_ma2`. كل حالة بشجرة قرارات متفرّعة بنهايات متعددة.
- الحالات الأصلية (`edu_*`, `med_*`, `law_*`, `mp_case1/2`) محفوظة، **حواراتها بالعربية فقط**؛ تظهر عند اختيار FR/EN ملاحظة بذلك.
- ملفات PDF الثمانية استُعملت مرجعاً عاماً للمصطلحات والمؤسسات (لم تُنسخ نصوصها).
- النصوص كلها عبر `SWS.i18n.add([[key, ar, fr, en], …])` في `assets/js/sws-lang.js` و`content-ma.js` وداخل كل صفحة.

## 7. هيكل المشروع والتطوير

```
assets/css/sws.css            النمط المشترك (متغيرات الألوان للوضعين)
assets/js/sws-core.js         نواة + أحداث + تخزين + انتقالات
assets/js/sws-i18n.js         الترجمة      · sws-lang.js (مفاتيح مشتركة)
assets/js/sws-theme.js        نهاري/ليلي
assets/js/sws-data.js         تعريفات الرتب/الكفاءات/الشارات/التحديات
assets/js/sws-engine.js       محرّك التقييم والتقدّم
assets/js/sws-charart.js      بيان الشخصيات والوضعيات والتعابير
assets/js/sws-characters.js   مكتبة الشخصيات      · sws-anim.js (محرّك الحركة)
assets/js/content-ma.js       المحتوى المغربي     · sws-ui.js (إشعارات، شاشة المهمة، الشهادة)
assets/js/sws-remote.js       محوّل Supabase      · sws-config.js
assets/characters/*.webp      صور الشخصيات  (<id>__full.webp جسم كامل واقف · <id>__sit.webp جالس)
assets/js/sws-interview.js    محرّك المقابلة الحرة (قواعد، 4 شخصيات)
assets/js/sws-tools.js          منطق ورشة الأدوات (تحليل الأجيال، معايير الجودة، فحص السرّية) — قابل للاختبار في Node
assets/js/sws-tools-ui.js       واجهة ورشة الأدوات (محرّر SVG، شجرة، تقرير)
assets/js/sws-visit.js          منطق سيناريو الزيارة المنزلية (نصوص ثلاثية اللغة، تقييم، مسودة تقرير) — قابل للاختبار في Node
assets/js/sws-visit-ui.js       واجهة الزيارة المنزلية (تبويب في مختبر المهارات)
assets/js/sws-vr.js           عارض VR/360° (WebGL، جيروسكوب، Cardboard، WebXR تجريبي)
assets/vr/office.jpg          صورة بانورامية 360° للمكتب
```

اختبار المحرّك (Node): `node tests/engine.test.js` (25 اختباراً) و`node tests/lab.test.js` (11 اختباراً: محرّك المقابلة + رياضيات عارض VR) و`node tests/tools.test.js` (12 اختباراً: ورشة الأدوات) و`node tests/visit.test.js` (14 اختباراً: الزيارة المنزلية).

### مختبر المهارات: كيف يعمل (بصدق)
- **المنظور الأول**: المتعلّم هو المساعد الاجتماعي؛ لا يظهر في المشهد أي مساعد اجتماعي آخر (السرّية المهنية). ملاحظات المشرف تظهر في بطاقة أمام عينيك لا كشخصية.
- **VR**: تُعرض فقط الشخصيات ذات الجسم الكامل (بالأرجل). إمّا **جالسة** في الكرسي بصورة جالسة حقيقية (يوسف: `teen_boy__sit.webp`) أو **واقفة** على أرضية المكتب (خديجة، هند، ريم). لا قصّ لنصف الجسد.
- **المقابلة** مبنية على **قواعد** (قاموس نوايا بالعربية/الفرنسية/الإنجليزية وعتبات ثقة) وليست نموذج لغة؛ تفهم الصياغات المألوفة لا كل جملة.
- لم تُختبر: النظارات الحقيقية (WebXR)، وتشويه عدسات Cardboard؛ التعرّف على الكلام وقراءة النص يعتمدان على المتصفح.
- **الزيارة المنزلية**: شجرة قرارات مكتوبة يدوياً (لا نموذج ذكاء اصطناعي). ثقة العم أحمد تتغيّر بقراراتك وتحدّد ما يكشفه (الصيدلية البعيدة ثم انقطاع الدواء ثم الوحدة). المشهد رسم ثنائي الأبعاد لأنه لا توجد بعدُ صورة 360° لمسكن. مسودة التقرير تحتفظ بالحرف الأول من الاسم وبالوقائع فقط (التفسيرات والأحكام تُستبعد)، وتُخزَّن محلياً فقط (`sws.visit.draft`) ثم تُدرَج في «التقرير الاجتماعي» بورشة الأدوات.
- لإضافة شخصية جالسة: أضف `sit: '<id>__sit.webp'` في بيان `sws-charart.js` (صورة شفافة بالجسم كاملاً جالساً، قدماها في أسفل الصورة).

ملاحظة: الصفحات الخمس مُجمَّعة من قوالب مصدرية (`src/*.tpl.html` + `build.py`) غير مضمّنة في هذا المستودع؛ عدّل الصفحات المبنية مباشرة، أو اطلب القوالب.

## 8. القيود المعروفة

- لوحة الصدارة محلية؛ محوّل Supabase غير مُختبَر على خادم حقيقي.
- لا تحريك حقيقي للأطراف ولا مزامنة شفاه (صور مسطّحة) — انظر §5.
- **التجاوب مع كل الشاشات**: لا توجد شاشة «للحواسيب فقط» ولا تنبيه «استعمل شاشة عريضة». كل الصفحات السبع (الرئيسية، التدريب، المسيرة، الجماعي، مختبر المهارات، ورشة الأدوات، ملفي) فُحصت بـ22 مقاساً (هاتف عمودي/أفقي، لوحي، مربّع، 1280×600، 2560×1080…) بلا أي تمرير أفقي ولا عنصر مقطوع، وبالعربية والفرنسية والإنجليزية. الفحص تم بمحاكاة المتصفح (Chrome/Playwright) وليس على أجهزة حقيقية.
- في الشاشات الضيقة تتحوّل اللوحات إلى قوائم عمودية، وفي الشاشات القصيرة (ارتفاع ≤ 520px) يتحرّك الشريط العلوي مع الصفحة بدل أن يغطي المحتوى.
- لا مكتبات خارجية؛ لا يوجد Three.js/GLB (أُزيلت بعد اختيار الصور الحقيقية).
