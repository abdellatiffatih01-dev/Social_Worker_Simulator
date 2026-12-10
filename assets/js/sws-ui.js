/* SWS · interface partagée : puce de profil, réglages, notifications, bilan « MISSION COMPLETED », certificats. */
(function () {
  'use strict';
  var SWS = window.SWS, $ = SWS.$, $$ = SWS.$$, esc = SWS.esc, t = SWS.t;
  var UI = SWS.ui = { names: {} };

  /* noms de missions (localisés) fournis par chaque page : { id: {ar,fr,en} | 'texte' } */
  UI.registerMissionNames = function (map) { Object.keys(map).forEach(function (k) { UI.names[k] = map[k]; }); };
  UI.missionName = function (id) { if (UI.names[id]) return SWS.L(UI.names[id]); return (SWS.content && SWS.content.titleOf(id)) || id; };

  /* ---------- notifications ---------- */
  var toastBox = null;
  UI.toast = function (o) {
    if (!toastBox) { toastBox = SWS.el('div', 'toasts'); toastBox.setAttribute('aria-live', 'polite'); document.body.appendChild(toastBox); }
    var n = SWS.el('div', 'toast');
    n.innerHTML = SWS.icon(o.icon || 'star') + '<div><b>' + esc(o.title || '') + '</b>' + (o.text ? '<small>' + esc(o.text) + '</small>' : '') + '</div>';
    toastBox.appendChild(n);
    setTimeout(function () { n.classList.add('is-out'); setTimeout(function () { n.remove(); }, 450); }, o.ms || 4200);
  };

  /* ---------- puce de profil ---------- */
  function paintChip() {
    $$('[data-profile-chip]').forEach(function (el) {
      var p = SWS.engine.profile(), r = SWS.engine.rankFor(p.xp);
      el.innerHTML = '<span class="av">' + SWS.chars.portrait(p.avatar, 'neutral') + '</span><span class="pchip-t"><b>' + esc(p.name || t('prof.unnamed')) + '</b><small>' +
        esc(t(r.key)) + ' · <span class="num">' + SWS.fmtNum(p.xp) + '</span> XP</small><span class="pchip-bar"><i style="width:' + Math.round(r.progress * 100) + '%"></i></span></span>';
      el.setAttribute('aria-label', t('nav.profile'));
    });
  }

  /* ---------- réglages ---------- */
  function buildSettings() {
    if ($('#settings')) return;
    var d = document.createElement('dialog'); d.id = 'settings'; d.setAttribute('aria-labelledby', 'stTitle');
    d.innerHTML = '<div class="sheet" tabindex="-1" autofocus><div class="sheet-head"><div><span class="eyebrow" data-i18n="set.eyebrow"></span><h2 id="stTitle" data-i18n="set.title"></h2></div>' +
      '<button type="button" class="icon-btn" data-close data-sfx="none" data-i18n-attr="aria-label:common.close">' + SWS.icon('x') + '</button></div>' +
      '<div class="setting"><div class="setting-top"><span>' + SWS.icon('globe') + '<span data-i18n="lang.label"></span></span></div>' +
      '<div class="seg" role="group"><button class="ar" data-lang="ar" aria-pressed="false">العربية</button><button data-lang="fr" aria-pressed="false">Français</button><button data-lang="en" aria-pressed="false">English</button></div></div>' +
      '<div class="setting"><div class="setting-top"><span>' + SWS.icon('sun') + '<span data-i18n="set.theme"></span></span></div>' +
      '<div class="seg" role="group"><button data-theme-set="auto" data-i18n="theme.autoS"></button><button data-theme-set="light" data-i18n="theme.lightS"></button><button data-theme-set="dark" data-i18n="theme.darkS"></button></div></div>' +
      '<div class="setting"><div class="setting-top"><span>' + SWS.icon('music') + '<span data-i18n="set.music"></span></span><output id="musicOut" class="num">70%</output></div><input type="range" class="range" id="musicVol" min="0" max="100" value="70" data-i18n-attr="aria-label:set.music"></div>' +
      '<div class="setting"><div class="setting-top"><span>' + SWS.icon('volume') + '<span data-i18n="set.sfx"></span></span><output id="sfxOut" class="num">80%</output></div><input type="range" class="range" id="sfxVol" min="0" max="100" value="80" data-i18n-attr="aria-label:set.sfx"></div>' +
      '<button type="button" class="btn btn--ghost" data-mute aria-pressed="false" data-sfx="none" style="width:100%"><span class="ico-on">' + SWS.icon('volume') + '</span><span class="ico-off">' + SWS.icon('volume-off') + '</span><span data-mute-label data-i18n="set.mute"></span></button>' +
      '<p class="now-playing latin">' + SWS.icon('music') + ' Through the open window</p></div>';
    document.body.appendChild(d);
    var mv = $('#musicVol', d), sv = $('#sfxVol', d);
    function paint(r, o) { r.style.setProperty('--p', r.value + '%'); o.textContent = r.value + '%'; }
    function sync() { var s = SWS.audio.state(); mv.value = Math.round(s.music * 100); sv.value = Math.round(s.sfx * 100); paint(mv, $('#musicOut', d)); paint(sv, $('#sfxOut', d)); }
    document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-open-settings]'); if (b) { sync(); SWS.sfx.open(); SWS.i18n.apply(d); SWS.theme.repaint(); SWS.audio.repaint(); d.showModal(); } });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    mv.addEventListener('input', function () { SWS.audio.setMusic(mv.value / 100); paint(mv, $('#musicOut', d)); });
    sv.addEventListener('input', function () { SWS.audio.setSfx(sv.value / 100); paint(sv, $('#sfxOut', d)); SWS.sfx.soft(); });
    SWS.i18n.apply(d);
  }

  /* ---------- bilan de mission ---------- */
  function listHtml(keys, cls, empty) {
    if (!keys.length) return '<ul class="mc-list ' + cls + '"><li>' + esc(empty) + '</li></ul>';
    return '<ul class="mc-list ' + cls + '">' + keys.map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ul>';
  }
  /* res = résultat de SWS.engine.completeMission ; o = { title, subtitle, character, buttons:[{label,primary,href,onClick}] } */
  UI.missionComplete = function (res, o) {
    o = o || {};
    var ev = res.evaluation, D = SWS.data, scoreTone = function (s) { return s >= 70 ? 'var(--ok)' : s >= 45 ? 'var(--gold)' : 'var(--bad)'; };
    var dlg = document.createElement('dialog'); dlg.className = 'mc-dlg'; dlg.setAttribute('aria-labelledby', 'mcT');
    var h = '<div class="mc">';
    h += '<div class="mc-head"><span class="mc-stamp">' + esc(t('mc.stamp')) + '</span><h2 id="mcT">' + esc(o.title || '') + '</h2>' + (o.subtitle ? '<p>' + esc(o.subtitle) + '</p>' : '') + '</div>';
    if (!res.valid) {
      h += '<div class="mc-note" style="padding-top:22px">' + esc(t('mc.invalid', { n: SWS.engine.MIN_OBS })) + '</div>';
    } else {
      var cred = res.credited + res.challenges.reduce(function (a, c) { return a + c.xp; }, 0) + res.achievements.reduce(function (a, c) { return a + c.xp; }, 0);
      h += '<div class="mc-top"><div class="mc-ring" id="mcRing" style="--rc:' + scoreTone(ev.professional) + '"><div><b>' + ev.professional + '</b><small>' + esc(t('mc.professional')) + '</small></div></div>';
      h += '<div class="mc-kpi"><small>' + esc(t('mc.xpEarned')) + '</small><b>+' + cred + '</b><em>' + (ev.outcome != null ? esc(t('mc.outcome')) + ' : ' + ev.outcome + '/100 · ' + esc(t('mc.formula')) : '&nbsp;') + '</em></div>';
      h += '<div class="mc-kpi"><small>' + esc(t('common.level')) + ' / ' + esc(t('common.rank')) + '</small><b>' + res.levelAfter + '</b><em>' + esc(t(res.rankAfter.key)) + '</em></div>';
      h += '<div class="mc-rank"><div class="row"><span>' + esc(t(res.rankAfter.key)) + ' · <span class="num">' + SWS.fmtNum(res.xpAfter) + '</span> XP</span><span>' +
        (res.rankAfter.next == null ? esc(t('mc.maxRank')) : esc(t('mc.toNextRank', { n: res.rankAfter.toNext }))) + '</span></div><div class="xpbar"><i id="mcXp" style="width:' + Math.round(res.rankBefore.progress * 100) + '%"></i></div></div></div>';
      /* compétences */
      h += '<div class="mc-body"><div class="mc-col"><h3>' + esc(t('mc.competencies')) + '</h3>';
      D.COMP.forEach(function (c) {
        var pc = ev.perComp[c.id], s = pc.score;
        h += '<div class="comp' + (s == null ? ' na' : '') + '"><span class="n">' + esc(t('comp.' + c.id)) + '<small class="num">' + c.w + '%</small></span><b>' + (s == null ? esc(t('mc.notEval')) : s) + '</b><div class="bar"><i style="width:' + (s == null ? 0 : s) + '%;--c:' + scoreTone(s || 0) + '"></i></div></div>';
      });
      h += '</div><div class="mc-col"><h3>' + esc(t('mc.strengths')) + '</h3>' + listHtml(ev.strengths.map(function (b) { return 'beh.' + b + '.good'; }), 'ok', t('mc.noWeak')) +
        '<div class="mc-sub"><h3>' + esc(t('mc.weaknesses')) + '</h3>' + listHtml(ev.weaknesses.map(function (b) { return 'beh.' + b + '.bad'; }), 'weak', t('mc.noWeak')) + '</div>' +
        '<div class="mc-sub"><h3>' + esc(t('mc.recs')) + '</h3>' + listHtml(ev.recs, 'rec', '') + '</div></div></div>';
      /* détail XP */
      h += '<div class="mc-xp"><h3>' + esc(t('mc.xpDetail')) + '</h3>';
      ev.xp.explain.forEach(function (r) {
        var label = r.kind === 'bonus' ? t(r.key) : t('beh.' + r.b) + (r.count > 1 ? ' ×' + r.count : '') + (r.kind === 'penalty' ? ' — ' + t('mc.weaknesses') : '');
        h += '<div class="xprow"><span>' + esc(label) + '</span><b class="' + (r.xp < 0 ? 'neg' : 'pos') + '">' + (r.xp > 0 ? '+' : '') + r.xp + '</b></div>';
      });
      h += '<div class="xprow xprow--sum"><span><b>' + esc(t('mc.credited')) + '</b></span><b class="pos">+' + res.credited + '</b></div>';
      res.achievements.forEach(function (a) { h += '<div class="xprow"><span>' + esc(t('ach.' + a.id)) + ' · ' + esc(t('ach.tier', { n: a.tier })) + '</span><b class="pos">+' + a.xp + '</b></div>'; });
      res.challenges.forEach(function (c) { h += '<div class="xprow"><span>' + esc(t('ch.' + c.id)) + '</span><b class="pos">+' + c.xp + '</b></div>'; });
      if (cred !== res.credited) h += '<div class="xprow xprow--sum"><span><b>' + esc(t('mc.totalXp')) + '</b></span><b class="pos">+' + cred + '</b></div>';
      h += '</div>';
      if (res.blocked || ev.blocked) h += '<div class="mc-note">' + esc(t('mc.blocked', { n: SWS.engine.MIN_SCORE_FOR_XP })) + '</div>';
      else if (!res.firstTime && res.credited === 0) h += '<div class="mc-note">' + esc(t('mc.dupNote', { n: res.previousBestXp })) + '</div>';
      /* récompenses */
      var tags = [];
      if (res.rankUp) tags.push(SWS.icon('trophy') + esc(t('mc.rankUp')) + ' ' + esc(t(res.rankAfter.key)));
      res.badges.forEach(function (b) { tags.push(SWS.icon('medal') + esc(t('badge.' + b))); });
      res.achievements.forEach(function (a) { tags.push(SWS.icon('star') + esc(t('ach.' + a.id)) + ' · ' + esc(t('ach.tier', { n: a.tier })) + ' (+' + a.xp + ')'); });
      res.challenges.forEach(function (c) { tags.push(SWS.icon('target') + esc(t('ch.' + c.id)) + ' (+' + c.xp + ')'); });
      res.unlocked.forEach(function (u) { tags.push(SWS.icon('key') + esc(t('mc.newUnlock')) + ' : ' + esc(u.type === 'mission' ? UI.missionName(u.id) : t((u.type === 'inst' ? 'inst.' : 'deco.') + u.id))); });
      res.certs.forEach(function (c) { tags.push(SWS.icon('file') + esc(t('mc.newCert')) + ' : ' + esc(t('cert.' + c))); });
      if (tags.length) h += '<div class="mc-unlocks">' + tags.map(function (x) { return '<span class="tag">' + x + '</span>'; }).join('') + '</div>';
    }
    h += '<div class="mc-foot" id="mcFoot"></div></div>';
    dlg.innerHTML = h; document.body.appendChild(dlg);
    var foot = $('#mcFoot', dlg);
    (o.buttons || [{ label: t('common.continue'), primary: true }]).forEach(function (b) {
      var el = b.href ? SWS.el('a', 'btn ' + (b.primary ? 'btn--primary' : 'btn--ghost')) : SWS.el('button', 'btn ' + (b.primary ? 'btn--primary' : 'btn--ghost'));
      el.innerHTML = esc(b.label); if (b.href) { el.href = b.href; el.setAttribute('data-nav', ''); } else el.type = 'button';
      el.addEventListener('click', function () { if (b.onClick) b.onClick(); if (!b.keep) dlg.close(); });
      foot.appendChild(el);
    });
    var pr = SWS.el('a', 'btn btn--ghost'); pr.href = 'PROFILE.html'; pr.setAttribute('data-nav', ''); pr.innerHTML = SWS.icon('user') + ' ' + esc(t('mc.viewProfile')); foot.appendChild(pr);
    dlg.addEventListener('close', function () { setTimeout(function () { dlg.remove(); }, 50); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); });
    dlg.showModal();
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      var ring = $('#mcRing', dlg); if (ring) ring.style.setProperty('--v', ev.professional);
      var xb = $('#mcXp', dlg); if (xb) xb.style.width = Math.round(res.rankAfter.progress * 100) + '%';
    }); });
    if (res.valid) (res.rankUp ? SWS.sfx.level : ev.professional >= 50 ? SWS.sfx.good : SWS.sfx.bad)();
    return dlg;
  };

  /* ---------- certificat ---------- */
  UI.certificate = function (id, holder) {
    var p = SWS.engine.profile(), at = p.certs[id] || Date.now();
    var dlg = document.createElement('dialog'); dlg.className = 'cert-dlg';
    var ref = (id.slice(0, 3) + '-' + (p.id + at).replace(/[^a-z0-9]/gi, '').slice(-8)).toUpperCase();
    dlg.innerHTML = '<div class="cert-box"><div class="cert"><div class="c-brand">SOCIAL WORKER SIMULATOR</div><h2>' + esc(t('cert.' + id)) + '</h2><p class="c-of">' + esc(t('reward.certOf')) + '</p>' +
      '<div class="c-name">' + esc(holder || p.name || t('prof.unnamed')) + '</div><p class="c-of">' + esc(t('reward.certTxt')) + '</p><p><b>' + esc(t('cert.' + id + '.d')) + '</b></p>' +
      '<div class="c-meta"><span>' + esc(SWS.fmtDate(at)) + '</span><span class="num">' + esc(ref) + '</span><span>' + esc(t(SWS.engine.rankFor(p.xp).key)) + '</span></div>' +
      '<p class="c-note">' + esc(t('reward.certNote')) + '</p></div><div class="cert-actions"><button class="btn btn--primary btn--sm" type="button" id="certPrint">' + SWS.icon('print') + ' ' + esc(t('reward.print')) + '</button>' +
      '<button class="btn btn--ghost btn--sm" type="button" data-close>' + esc(t('common.close')) + '</button></div></div>';
    document.body.appendChild(dlg);
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
    $('#certPrint', dlg).addEventListener('click', function () { document.body.classList.add('printing-cert'); window.print(); });
    addEventListener('afterprint', function () { document.body.classList.remove('printing-cert'); });
    dlg.addEventListener('close', function () { document.body.classList.remove('printing-cert'); dlg.remove(); });
    dlg.showModal();
  };

  /* ---------- crédit : rendu statique alternatif si besoin ---------- */
  UI.creditHtml = function (slim) {
    return '<footer class="credit' + (slim ? ' credit--slim' : '') + '"><span class="by">' + SWS.icon('heart') + '<b data-i18n="credit.by">' + esc(t('credit.by')) + '</b></span><span data-i18n="credit.rights">' + esc(t('credit.rights')) + '</span></footer>';
  };

  /* ---------- démarrage ---------- */
  function boot() {
    buildSettings(); SWS.i18n.apply(document); paintChip(); SWS.theme.repaint();
    SWS.i18n.onChange(function () { SWS.i18n.apply(document); paintChip(); SWS.theme.repaint(); });
    SWS.on('progress', paintChip); SWS.on('profile', paintChip);
    if (SWS.engine.recovered) UI.toast({ icon: 'alert', title: t('prof.recovered'), ms: 7000 });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
