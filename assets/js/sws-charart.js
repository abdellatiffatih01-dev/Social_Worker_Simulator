/* SWS · illustrations des personnages (rendus 3D fournis par l'auteur du projet).
   Ce fichier est le SEUL endroit à modifier pour ajouter un personnage ou une pose :
     1. déposer l'image (fond transparent, .webp) dans assets/characters/
     2. la déclarer ci-dessous (ART pour un nouveau personnage, POSES pour une pose de situation).
   Convention de nom d'une pose :  assets/characters/<personnage>__<situation>.webp   (ex. ben_sara__violence.webp)
   Situations prévues : violence · poverty · jobloss.   Sans image de pose, le personnage de base est affiché avec la mise en scène de la situation
   (fond teinté + pictogramme), jamais une image « truquée ».                                                                                  */
(function () {
  'use strict';
  var SWS = window.SWS, BASE = 'assets/characters/';

  /* personnage → fichier de base ; face = [x, largeur, y] en fraction de l'image (cadrage visage) */
  var ART = {
    sw_m1:      { file: 'sw_m1.webp',      w: 324, h: 498, hh: 0.31, face: [0.288, 0.619, 0] },
    sw_f1:      { file: 'sw_f1.webp',      w: 291, h: 473, hh: 0.36, face: [0.188, 0.761, 0] },
    old_ahmed:  { file: 'old_ahmed.webp',  w: 312, h: 473, hh: 0.32, face: [0.232, 0.631, 0] },
    old_lalla:  { file: 'old_lalla.webp',  w: 311, h: 462, hh: 0.36, face: [0.177, 0.695, 0] },
    kid_boy:    { file: 'kid_boy.webp',    w: 258, h: 445, hh: 0.34, face: [0.151, 0.762, 0] },
    kid_girl:   { file: 'kid_girl.webp',   w: 292, h: 488, hh: 0.36, face: [0.12, 0.782, 0] },
    ben_sara:   { file: 'ben_sara.webp',   w: 282, h: 502, hh: 0.33, face: [0.15, 0.764, 0] },
    fam_father: { file: 'fam_father.webp', w: 276, h: 502, hh: 0.3, face: [0.206, 0.709, 0] },
    dis_man:    { file: 'dis_man.webp',    w: 381, h: 486, hh: 0.28, face: [0.356, 0.464, 0] },
    doc_f:      { file: 'doc_f.webp',      w: 246, h: 501, hh: 0.31, face: [0.091, 0.821, 0] },
    toddler_girl: { file: 'toddler_girl.webp', w: 235, h: 640, hh: 0.31, face: [0, 1.0, 0], full: 'toddler_girl__full.webp' },
    mother_baby: { file: 'mother_baby.webp', w: 408, h: 640, hh: 0.31, face: [0.285, 0.633, 0], full: 'mother_baby__full.webp' },
    teen_boy   : { file: 'teen_boy.webp', w: 332, h: 640, hh: 0.31, face: [0.084, 0.777, 0], full: 'teen_boy__full.webp', sit: 'teen_boy__sit.webp' },
    nurse_f    : { file: 'nurse_f.webp', w: 287, h: 640, hh: 0.31, face: [0.052, 0.899, 0], full: 'nurse_f__full.webp' },
    sw_f2      : { file: 'sw_f2.webp', w: 312, h: 640, hh: 0.31, face: [0.078, 0.827, 0], full: 'sw_f2__full.webp' },
    sw_m2      : { file: 'sw_m2.webp', w: 442, h: 640, hh: 0.31, face: [0.187, 0.584, 0], full: 'sw_m2__full.webp' }
  };
  /* rôles de la bibliothèque qui n'ont pas (encore) leur propre illustration → portrait le plus proche */
  var ALIAS = {
    nurse_m: 'sw_m1', mgr_m: 'sw_m1', judge_f: 'sw_f1', psy_f: 'doc_f',
    ben_fatima: 'old_lalla', ben_khadija: 'mother_baby', ben_youssef: 'teen_boy', kid_refugee: 'kid_boy',
    fam_mother: 'ben_sara', fam_migrant: 'ben_sara', dis_woman: 'ben_sara', comm_f: 'ben_sara', ben_man: 'fam_father', comm_m: 'fam_father'
  };
  /* poses de situation réellement présentes dans assets/characters/ : { personnage: ['violence', 'poverty', 'jobloss'] } */
  var POSES = {};
  /* images d'EXPRESSION facultatives (même cadrage que l'image de base) : assets/characters/<personnage>__expr_<humeur>.webp
     humeurs : happy sad angry worried surprised confused thinking crying reassuring · spéciales : blink (clignement) et talk (bouche ouverte).
     Déclarer ici celles qui existent : { sw_f1: ['happy', 'blink'] }. Elles se superposent à la tête avec un fondu ; sans elles, l'humeur passe par la posture, la teinte et un pictogramme. */
  var EXPR = {};

  var SITU = {
    violence: { icon: 'shield', tint: '#3a2528', fx: 'saturate(.8) brightness(.93) contrast(1.04)', ar: 'عنف', fr: 'Violence', en: 'Violence' },
    poverty:  { icon: 'home',   tint: '#46403a', fx: 'saturate(.72) brightness(.94)',                 ar: 'فقر وهشاشة', fr: 'Pauvreté et précarité', en: 'Poverty & hardship' },
    jobloss:  { icon: 'briefcase', tint: '#2d3948', fx: 'saturate(.78) brightness(.93)',              ar: 'فقدان الشغل', fr: 'Perte d’emploi', en: 'Job loss' }
  };

  /* description de la tenue telle qu'elle apparaît sur l'image (remplace l'ancien libellé du personnage dessiné) */
  var OUTFIT = {
    sw_m1:      ['بذلة كحلية وربطة عنق وبطاقة مهنية', 'Costume bleu marine, cravate et badge', 'Navy suit, tie and ID badge'],
    sw_f1:      ['حجاب بيج وسترة رمادية وبطاقة مهنية', 'Foulard beige, veste grise et badge', 'Beige hijab, grey blazer and ID badge'],
    old_ahmed:  ['قبعة مسطحة وسترة بنية وعصا', 'Casquette plate, veste marron et canne', 'Flat cap, brown jacket and cane'],
    old_lalla:  ['حجاب فاتح وقفطان بنفسجي', 'Foulard clair et caftan violet', 'Light hijab and purple kaftan'],
    kid_boy:    ['سترة خضراء بقلنسوة وحقيبة ظهر', 'Sweat vert à capuche et sac à dos', 'Green hoodie and backpack'],
    kid_girl:   ['قميص وردي وحقيبة مدرسية', 'Pull rose et cartable', 'Pink top and school backpack'],
    ben_sara:   ['كنزة خضراء', 'Pull vert', 'Green sweater'],
    fam_father: ['سترة فسفورية وقميص مربعات', 'Gilet fluo et chemise à carreaux', 'Hi-vis vest and checked shirt'],
    dis_man:    ['سترة رمادية بقلنسوة وكرسي متحرك', 'Sweat gris à capuche et fauteuil roulant', 'Grey hoodie and wheelchair'],
    doc_f:      ['وزرة بيضاء وسماعة طبية', 'Blouse blanche et stéthoscope', 'White coat and stethoscope'],
    sw_f2:      ['حجاب بلون التراب وبذلة رمادية', 'Hijab terre et tailleur gris', 'Earth-toned hijab and grey suit'],
    sw_m2:      ['بذلة رمادية وربطة عنق ونظارات', 'Costume gris, cravate et lunettes', 'Grey suit, tie and glasses'],
    nurse_f:    ['لباس طبي أزرق وحجاب وسماعة', 'Tenue bleue, foulard et stéthoscope', 'Blue scrubs, hijab and stethoscope'],
    teen_boy:   ['سترة سوداء بقلنسوة وحقيبة ظهر', 'Sweat noir à capuche et sac à dos', 'Black hoodie and backpack'],
    mother_baby:['عباءة بنفسجية مرقّعة وطفلها بين ذراعيها', 'Robe violette rapiécée, son bébé dans les bras', 'Patched purple robe, her baby in her arms'],
    toddler_girl:['معطف وردي بقلنسوة وحذاء رياضي', 'Manteau rose à capuche et baskets', 'Pink hooded coat and sneakers']
  };

  function key(id) { return ART[id] ? id : ALIAS[id] || null; }
  function poseFile(k, pose) { return POSES[k] && POSES[k].indexOf(pose) > -1 ? k + '__' + pose + '.webp' : null; }

  /* markup d'un portrait : <span class="cimg"><img></span> — cadrage par transform, indépendant de la forme du conteneur */
  function markup(id, expr, opts, tint) {
    var k = key(id); if (!k) return null;
    var a = ART[k], f = opts.frame === 'face' ? 'face' : opts.frame === 'banner' ? 'banner' : 'bust', pose = opts.pose && SITU[opts.pose] ? opts.pose : null, pf = pose && poseFile(k, pose);
    var box = f === 'face' && !pf ? a.face : [0, 1, 0];
    var bg = pose && !pf ? SITU[pose].tint : tint, fx = pose ? SITU[pose].fx : (expr === 'sad' || expr === 'worried' ? 'saturate(.86)' : '');
    var fxs = fx ? ';filter:' + fx : '';
    var badge = pose && !pf && f === 'bust' && opts.badge !== false ? '<span class="cimg-b" title="' + SWS.esc(SWS.L(SITU[pose])) + '">' + SWS.icon(SITU[pose].icon) + '</span>' : '';
    var cls = 'cimg' + (pose ? ' cimg--' + pose : '');
    if (opts.live) return live(id, k, a, f, pf || a.file, bg, cls, expr);
    if (f === 'banner') { box = [0, 1, 0]; }
    var img = f === 'banner'
      ? '<img src="' + BASE + (pf || a.file) + '" alt="" decoding="async" draggable="false" style="height:205%;width:auto;left:50%;transform:translateX(-50%)' + fxs + '">'
      : '<img src="' + BASE + (pf || a.file) + '" alt="" decoding="async" draggable="false" style="width:' + (100 / box[1]).toFixed(2) + '%;transform:translate(-' + (box[0] * 100).toFixed(2) + '%,-' + (box[2] * 100).toFixed(2) + '%)' + fxs + '">';
    return '<span class="' + cls + '" data-char="' + id + '" data-expr="' + expr + '" style="background:' + bg + '">' + img + badge + '</span>';
  }

  /* portrait ANIMABLE : couches séparées (corps / tête) pour que chaque mouvement ait son propre calque et ne gêne pas les autres.
     La tête est une copie masquée (fondu au niveau du cou) qui pivote autour du cou : aucune déformation du visage. */
  function live(id, k, a, f, file, bg, cls, expr) {
    var bw = Math.min(1, (a.hh * a.h * 1.3) / a.w), px = a.face[0] + a.face[1] / 2, py = a.hh * 0.97, c1 = a.hh + 0.035, c2 = a.hh + 0.1;
    var frame = f === 'banner'
      ? 'height:205%;left:50%;top:0;transform:translateX(-50%)'
      : 'width:' + (100 / (f === 'face' ? a.face[1] : 1)).toFixed(2) + '%;transform:translate(-' + ((f === 'face' ? a.face[0] : 0) * 100).toFixed(2) + '%,0)';
    var src = BASE + file, vars = '--px:' + (px * 100).toFixed(1) + '%;--py:' + (py * 100).toFixed(1) + '%;--c1:' + (c1 * 100).toFixed(1) + '%;--c2:' + (c2 * 100).toFixed(1) + '%;--ex:' + ((px + bw * 0.34) * 100).toFixed(1) + '%;--ey:' + (a.hh * 0.14 * 100).toFixed(1) + '%';
    return '<span class="' + cls + ' is-live" data-char="' + id + '" data-key="' + k + '" data-st="idle" data-md="neutral" style="background:' + bg + ';' + vars + '">' +
      '<span class="a-frame" style="aspect-ratio:' + a.w + '/' + a.h + ';' + frame + '"><span class="a-fig"><span class="a-breath"><span class="a-lean"><span class="a-gest">' +
      '<img class="a-body" src="' + src + '" alt="" decoding="async" draggable="false">' +
      '<span class="a-hpose"><span class="a-hanim"><img class="a-head" src="' + src + '" alt="" decoding="async" draggable="false"></span></span>' +
      '<span class="a-fx" aria-hidden="true"></span></span></span></span></span></span></span>';
  }

  SWS.art = {
    has: function (id) { return !!key(id); },
    key: key, markup: markup, situations: SITU,
    keys: function () { return Object.keys(ART); },
    situation: function (s) { return SITU[s] ? { id: s, icon: SITU[s].icon, label: SWS.L(SITU[s]) } : null; },
    poseFile: poseFile,
    sit: function (id) { var k = key(id), r = k && ART[k]; return r && r.sit ? BASE + r.sit : null; },     /* pose assise, corps entier (VR) quand elle existe */
    full: function (id) { var k = key(id), r = k && ART[k]; return r && r.full ? BASE + r.full : null; },   /* corps entier (VR) quand il existe */
    outfit: function (id) { var k = key(id), o = k && OUTFIT[k]; return o ? SWS.L({ ar: o[0], fr: o[1], en: o[2] }) : null; },
    exprFile: function (id, m) { var k = key(id); return k && EXPR[k] && EXPR[k].indexOf(m) > -1 ? BASE + k + '__expr_' + m + '.webp' : null; },
    frames: ['face', 'bust', 'banner']
  };
})();
