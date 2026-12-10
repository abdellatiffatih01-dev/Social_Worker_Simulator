/* SWS · moteur d'animation des personnages  (SWS.anim · SWS.stage)
   ─ Actor  : un personnage animable. DEUX canaux indépendants, jamais en conflit :
       état (langage du corps) : idle · talking · listening · thinking · happy · sad · worried · surprised · explaining · greeting
       humeur (expression)     : neutral · happy · sad · angry · worried · surprised · confused · thinking · crying · reassuring
     Chaque canal agit sur ses propres calques CSS (sws.css : .a-breath > .a-lean > .a-gest > … et .a-hpose > .a-hanim) ;
     le JS ne fait que poser data-st / data-md / --dir : tout le mouvement est en CSS (transform/opacity uniquement, GPU).
   ─ Stage  : une scène de dialogue (2–3 personnages) : entrée/sortie en fondu, focus sur l'interlocuteur, regard des autres vers lui,
              retour au repos à la fin, changement de scène, sélection. Un seul personnage « parle » à la fois.
   Les images ne sont jamais déformées : seuls translate / rotate (< 2°) / scale (< 3 %) sont utilisés. */
(function () {
  'use strict';
  var SWS = window.SWS, $ = SWS.$, $$ = SWS.$$;
  var STATES = ['idle', 'talking', 'listening', 'thinking', 'happy', 'sad', 'worried', 'surprised', 'explaining', 'greeting'];
  var MOODS = ['neutral', 'happy', 'sad', 'angry', 'worried', 'surprised', 'confused', 'thinking', 'crying', 'reassuring'];
  /* humeur par défaut associée à un état (null = on garde l'humeur courante) */
  var STATE_MOOD = { idle: 'neutral', talking: null, listening: null, thinking: 'thinking', happy: 'happy', sad: 'sad', worried: 'worried', surprised: 'surprised', explaining: null, greeting: 'happy' };
  var ONESHOT = { greeting: 1800, surprised: 950 };
  /* ancien vocabulaire d'expressions des pages (training/career) → (état, humeur) */
  var FROM_EXPR = { neutral: ['idle', 'neutral'], worried: ['worried', 'worried'], sad: ['sad', 'sad'], angry: ['idle', 'angry'], happy: ['happy', 'happy'], listening: ['listening', 'neutral'] };

  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function reduced() { return !!mq.matches; }

  /* pictogrammes d'humeur (bulle discrète près de la tête) : le visage n'est jamais retouché */
  var DROP = '<svg viewBox="0 0 24 24"><path d="M12 3c3.2 4.6 5.4 7.2 5.4 10.4a5.4 5.4 0 0 1-10.8 0C6.6 10.2 8.8 7.6 12 3z" fill="#4da3e8"/><path d="M9.6 13.2a2.7 2.7 0 0 0 1.6 2.6" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></svg>';
  var EMOTE = {
    worried: { cls: 'sweat', html: DROP }, crying: { cls: 'tear', html: DROP + DROP },
    surprised: { cls: 'txt', html: '!' }, confused: { cls: 'txt', html: '?' }, thinking: { cls: 'txt dots', html: '<i></i><i></i><i></i>' },
    reassuring: { cls: 'ico', html: SWS.icon('heart') }, angry: { cls: 'ico hot', html: SWS.icon('flame') }
  };

  /* pause hors écran : économie de batterie sur mobile */
  var io = typeof IntersectionObserver === 'function' ? new IntersectionObserver(function (ents) {
    ents.forEach(function (e) { e.target.classList.toggle('is-paused', !e.isIntersecting); });
  }, { rootMargin: '40px' }) : null;

  var REG = typeof WeakMap === 'function' ? new WeakMap() : null;

  function Actor(root) {
    this.root = root; this.st = 'idle'; this.md = 'neutral'; this.base = 'idle'; this.timer = 0; this.blinkT = 0; this.xi = 0;
    root.classList.add('is-live'); if (io) io.observe(root);
    this.key = root.getAttribute('data-key'); this.fx = root.querySelector('.a-fx');
    if (!reduced()) this.scheduleBlink();
  }
  Actor.prototype = {
    /* état de corps ; opt : { mood, then, ms } — `then` : état à reprendre après un état ponctuel */
    state: function (s, opt) {
      opt = opt || {}; if (STATES.indexOf(s) < 0) s = 'idle';
      clearTimeout(this.timer);
      var r = this.root, again = this.st === s;
      if (again && ONESHOT[s]) { r.setAttribute('data-st', ''); void r.offsetWidth; }     // relance l'animation ponctuelle
      this.st = s; r.setAttribute('data-st', s);
      var m = opt.mood || STATE_MOOD[s]; if (m) this.mood(m);
      if (ONESHOT[s]) { var back = opt.then || this.base || 'idle', self = this; this.timer = setTimeout(function () { self.state(back); }, ONESHOT[s]); }
      else this.base = s;
      return this;
    },
    /* expression ; remplace le pictogramme, ajuste la posture de la tête (CSS), et la tête-image si une image d'expression existe */
    mood: function (m) {
      if (MOODS.indexOf(m) < 0) m = 'neutral'; if (m === this.md && this.fx && this.fx.firstChild) return this;
      this.md = m; this.root.setAttribute('data-md', m);
      var e = EMOTE[m], fx = this.fx; if (fx) {
        var old = fx.firstElementChild; if (old) { old.classList.remove('on'); setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 380); }
        if (e) { var el = document.createElement('span'); el.className = 'a-emote ' + e.cls; el.innerHTML = e.html; fx.appendChild(el); requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); }); }
      }
      this.swapHead(m); return this;
    },
    /* −1 / 0 / +1 : regarde vers la gauche / face / la droite de l'écran (3° max en perspective, jamais de déformation) */
    look: function (dir) { dir = dir > 0 ? 1 : dir < 0 ? -1 : 0; this.root.style.setProperty('--dir', dir); this.root.style.setProperty('--tdir', dir || 1); return this; },
    /* parle pendant ms, puis reprend l'état `after` (écoute/repos) */
    talk: function (ms, opt) {
      opt = opt || {}; var self = this; this.state('talking', { mood: opt.mood }); clearTimeout(this.tt);
      if (ms) this.tt = setTimeout(function () { if (self.st === 'talking') self.state(opt.after || 'idle'); if (opt.done) opt.done(); }, ms);
      return this;
    },
    /* image d'expression facultative (sws-charart.js › EXPR) : fondu sur la tête, sinon rien */
    swapHead: function (m, special) {
      var id = this.root.getAttribute('data-char'), url = SWS.art && SWS.art.exprFile(id, special || m), head = this.root.querySelector('.a-hanim'); if (!head) return;
      var cur = head.querySelector('.a-head.is-x');
      if (!url) { if (cur) { cur.style.opacity = 0; setTimeout(function () { if (cur.parentNode) cur.parentNode.removeChild(cur); }, 300); } return; }
      if (cur && cur.getAttribute('src') === url) return;
      var im = new Image(); im.className = 'a-head is-x'; im.alt = ''; im.draggable = false; im.style.opacity = 0; im.onload = function () {
        head.appendChild(im); void im.offsetWidth; im.style.opacity = 1; if (cur) setTimeout(function () { if (cur.parentNode) cur.parentNode.removeChild(cur); }, 320);
      }; im.src = url;
    },
    /* clignement : uniquement si une image « blink » est fournie (sinon le visage reste intact) */
    scheduleBlink: function () {
      var self = this, id = this.root.getAttribute('data-char'); if (!(SWS.art && SWS.art.exprFile(id, 'blink'))) return;
      (function loop() { self.blinkT = setTimeout(function () { if (!self.root.isConnected) return; self.swapHead(self.md, 'blink'); setTimeout(function () { self.swapHead(self.md); }, 130); loop(); }, 2600 + Math.random() * 3400); })();
    },
    destroy: function () { clearTimeout(this.timer); clearTimeout(this.tt); clearTimeout(this.blinkT); if (io) io.unobserve(this.root); }
  };

  function of(el) {
    if (!el) return null; var r = el.matches && el.matches('.cimg.is-live') ? el : el.querySelector && el.querySelector('.cimg.is-live'); if (!r) return null;
    var a = REG && REG.get(r); if (!a) { a = new Actor(r); if (REG) REG.set(r, a); } return a;
  }
  function talkMs(text) { var n = String(text || '').length; return Math.max(1500, Math.min(7000, 400 + n * 48)); }

  /* ---------- personnage seul dans un conteneur (cartes d'intro, fiche client) ---------- */
  function mount(host, id, opts) {
    opts = opts || {}; var fe = FROM_EXPR[opts.expr] || [], st = opts.state || fe[0] || 'idle', md = opts.mood || fe[1] || 'neutral';
    var cur = host.querySelector('.cimg.is-live');
    if (cur && cur.getAttribute('data-char') === id && !opts.fresh) { var a0 = of(host); a0.state(st, { mood: md }); return a0; }
    host.innerHTML = SWS.chars.portrait(id, md, { live: true, frame: opts.frame || 'bust', pose: opts.pose, badge: opts.badge });
    var el = host.querySelector('.cimg.is-live'); if (el && !reduced()) el.classList.add('is-enter');
    var a = of(host); if (a) { a.state(st, { mood: md }); if (opts.greet) setTimeout(function () { a.state('greeting', { then: st }); }, 650); }
    return a;
  }

  /* ============================== SCÈNE ============================== */
  function Stage(host, cfg) {
    cfg = cfg || {}; this.host = host; this.cfg = cfg; this.cast = {}; this.order = []; this.focus = null; this.timers = []; this.line = null;
    host.classList.add('stage'); host.setAttribute('dir', 'ltr'); if (cfg.theme) host.setAttribute('data-theme-scene', cfg.theme);
    var n = cfg.cast.length;
    var slots = n === 1 ? [1] : n === 2 ? [0, 2] : [0, 1, 2];
    var h = '<div class="stage-bg"></div><div class="stage-cam" style="--n:' + n + '">';
    cfg.cast.forEach(function (c, i) {
      h += '<figure class="st-actor is-out" data-key="' + c.key + '" data-slot="' + slots[i] + '"><div class="st-fig">' + SWS.chars.portrait(c.id, c.mood || 'neutral', { live: true, frame: cfg.frame || 'bust', pose: c.pose, badge: false }) + '</div>' +
        '<figcaption class="st-tag"><b>' + SWS.esc(c.name || '') + '</b>' + (c.role ? '<small>' + SWS.esc(c.role) + '</small>' : '') + '</figcaption>' +
        '<span class="st-talk" aria-hidden="true"><i></i><i></i><i></i></span></figure>';
    });
    h += '</div>' + (cfg.caption ? '<div class="stage-line" aria-live="polite"><b></b><span></span></div>' : '');
    host.innerHTML = h;
    var self = this;
    cfg.cast.forEach(function (c, i) {
      var el = $('.st-actor[data-key="' + c.key + '"]', host); self.cast[c.key] = { el: el, actor: of(el), slot: slots[i], cfg: c };
      self.order.push(c.key); if (c.mood) self.cast[c.key].actor.mood(c.mood);
    });
  }
  Stage.prototype = {
    _t: function (fn, ms) { var t = setTimeout(fn, ms); this.timers.push(t); return t; },
    /* entrée élégante : fondu + glissement de 14 px + léger zoom, en cascade */
    enter: function (key, delay) {
      var c = this.cast[key]; if (!c) return this; var el = c.el; this._t(function () { el.classList.remove('is-out'); c.actor.state(c.cfg.greet ? 'greeting' : 'idle'); }, reduced() ? 0 : (delay || 0)); return this;
    },
    enterAll: function (stagger) { var self = this; this.order.forEach(function (k, i) { self.enter(k, 120 + i * (stagger == null ? 220 : stagger)); }); return this; },
    exit: function (key) { var c = this.cast[key]; if (c) { c.actor.state('idle'); c.el.classList.add('is-out'); if (this.focus === key) this.rest(); } return this; },
    exitAll: function () { var self = this; this.order.forEach(function (k, i) { self._t(function () { self.exit(k); }, i * 90); }); return this; },
    /* un seul interlocuteur : les autres écoutent en le regardant */
    say: function (key, text, opt) {
      opt = opt || {}; var sp = this.cast[key]; if (!sp) return this; var self = this;
      this.focus = key; this.host.setAttribute('data-focus', key); this.host.setAttribute('data-focus-slot', sp.slot);
      this.order.forEach(function (k) {
        var c = self.cast[k], on = k === key; c.el.classList.toggle('is-speaking', on); c.el.classList.toggle('is-dim', !on);
        if (on) { c.actor.look(0); c.actor.state(opt.state || 'talking', { mood: opt.mood || (c.cfg.mood) }); }
        else { c.actor.look(sp.slot > c.slot ? 1 : sp.slot < c.slot ? -1 : 0); c.actor.state('listening', { mood: (opt.reactMood && opt.reactMood[k]) || c.cfg.mood || 'neutral' }); }
      });
      if (this.cfg.caption && text != null) { var l = $('.stage-line', this.host); if (l) { $('b', l).textContent = sp.cfg.name || ''; $('span', l).textContent = text; l.classList.add('on'); } }
      clearTimeout(this.rt); if (opt.ms) this.rt = this._t(function () { self.rest(); if (opt.done) opt.done(); }, opt.ms);
      return this;
    },
    /* réaction d'un personnage sans prendre la parole (état et/ou humeur) */
    react: function (key, state, mood) { var c = this.cast[key]; if (c) c.actor.state(state || c.actor.st, { mood: mood }); return this; },
    /* change l'humeur ET la fait devenir l'humeur de repos du personnage (rest() la conserve) */
    mood: function (key, m) { var c = this.cast[key]; if (c) { c.cfg.mood = m; c.actor.mood(m); } return this; },
    /* fin du dialogue : tout le monde revient au repos */
    rest: function () {
      var self = this; this.focus = null; this.host.removeAttribute('data-focus'); this.host.removeAttribute('data-focus-slot'); clearTimeout(this.rt);
      this.order.forEach(function (k) { var c = self.cast[k]; c.el.classList.remove('is-speaking', 'is-dim'); c.actor.look(0); c.actor.state('idle', { mood: c.cfg.mood || 'neutral' }); });
      var l = $('.stage-line', this.host); if (l) l.classList.remove('on'); return this;
    },
    select: function (key) { var self = this; this.order.forEach(function (k) { self.cast[k].el.classList.toggle('is-selected', k === key); }); this.host.toggleAttribute('data-selected', !!key); return this; },
    /* changement de scène : fondu de la caméra, remplacement du décor, retour */
    scene: function (theme, fn) {
      var cam = $('.stage-cam', this.host), self = this; if (reduced()) { this.host.setAttribute('data-theme-scene', theme || ''); if (fn) fn(); return this; }
      this.host.classList.add('is-changing'); this._t(function () { self.host.setAttribute('data-theme-scene', theme || ''); if (fn) fn(); self.host.classList.remove('is-changing'); }, 380); return this;
    },
    /* dialogue pas à pas : lines = [{ who:key, text, mood, state }] ; manuel par défaut (les joueurs lisent à voix haute) */
    play: function (lines, opt) {
      opt = opt || {}; var self = this, i = -1, auto = opt.auto, ctl = {
        index: function () { return i; }, count: lines.length,
        next: function () {
          clearTimeout(ctl.at); i++;
          if (i >= lines.length) { self.rest(); if (opt.onEnd) opt.onEnd(); return false; }
          var L = lines[i]; self.say(L.who, L.text, { mood: L.mood, state: L.state, reactMood: L.react });
          if (opt.onLine) opt.onLine(i, L);
          if (auto) ctl.at = setTimeout(ctl.next, talkMs(L.text));
          return true;
        },
        skip: function () { clearTimeout(ctl.at); i = lines.length - 1; self.rest(); if (opt.onEnd) opt.onEnd(); },
        stop: function () { clearTimeout(ctl.at); self.rest(); }
      }; return ctl;
    },
    destroy: function () { this.timers.forEach(clearTimeout); clearTimeout(this.rt); var self = this; this.order.forEach(function (k) { self.cast[k].actor && self.cast[k].actor.destroy(); }); this.host.innerHTML = ''; this.host.classList.remove('stage'); }
  };

  SWS.anim = {
    STATES: STATES, MOODS: MOODS, reduced: reduced, of: of, mount: mount, talkMs: talkMs,
    /* applique (état, humeur) au personnage déjà affiché dans host ; accepte aussi une expression « ancienne » (worried, sad…) */
    set: function (host, stateOrExpr, mood) {
      var a = of(host); if (!a) return null; var fe = FROM_EXPR[stateOrExpr];
      if (STATES.indexOf(stateOrExpr) > -1) a.state(stateOrExpr, { mood: mood }); else if (fe) a.state(fe[0], { mood: fe[1] }); else a.state('idle');
      return a;
    },
    fromExpr: function (e) { var f = FROM_EXPR[e] || FROM_EXPR.neutral; return { state: f[0], mood: f[1] }; }
  };
  SWS.stage = { create: function (host, cfg) { return new Stage(host, cfg); } };
})();
