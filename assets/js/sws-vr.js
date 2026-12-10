/* =====================================================================
   sws-vr.js — visionneuse panoramique 360° pour le Social Worker Simulator
   · panorama équirectangulaire rendu en WebGL (1 triangle plein écran, aucune bibliothèque)
   · personnages = « billboards » (images détourées, canal alpha) placés par longitude / latitude
   · bulles de texte DANS la scène (canvas → texture) : apparition mot à mot, RTL/LTR, bulle « superviseur » multi-lignes
   · navigation : glisser / molette / pincer / clavier ; gyroscope ; mode Cardboard (écran partagé) ; WebXR immersive-vr
   · repli sans WebGL (ou image bloquée en file://) : rendu cylindrique 2D avec les mêmes acteurs et bulles

   Honnêteté technique : WebGL, gyroscope, Cardboard et le repli 2D sont testés dans un navigateur de bureau
   (Chromium). Le chemin WebXR (casque) et la distorsion de lentilles Cardboard ne sont PAS validés sur un casque réel.
   ===================================================================== */
(function () {
  'use strict';
  var root = typeof window !== 'undefined' ? window : global, SWS = root.SWS = root.SWS || {};
  var D2R = Math.PI / 180, TAU = Math.PI * 2;
  var FONT = "Cairo, 'Noto Naskh Arabic', 'DejaVu Sans Condensed', 'DejaVu Sans', Arial, sans-serif";

  /* ------------------------------ mathématiques (matrices 4×4 colonne-major) ------------------------------ */
  function ident() { var m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; }
  function mul(a, b) {
    var o = new Float32Array(16);
    for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) {
      var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
    return o;
  }
  function rotX(a) { var m = ident(), c = Math.cos(a), s = Math.sin(a); m[5] = c; m[6] = s; m[9] = -s; m[10] = c; return m; }
  function rotY(a) { var m = ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[2] = -s; m[8] = s; m[10] = c; return m; }
  function rotZ(a) { var m = ident(), c = Math.cos(a), s = Math.sin(a); m[0] = c; m[1] = s; m[4] = -s; m[5] = c; return m; }
  function transpose3(m) { var o = ident(); for (var r = 0; r < 3; r++) for (var c = 0; c < 3; c++) o[c * 4 + r] = m[r * 4 + c]; return o; }
  function perspective(fovy, aspect, n, f) {
    var t = 1 / Math.tan(fovy / 2), o = new Float32Array(16);
    o[0] = t / aspect; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o;
  }
  function invert(m) {
    var a = m, o = new Float32Array(16), inv = new Array(16), det, i;
    inv[0] = a[5] * a[10] * a[15] - a[5] * a[11] * a[14] - a[9] * a[6] * a[15] + a[9] * a[7] * a[14] + a[13] * a[6] * a[11] - a[13] * a[7] * a[10];
    inv[4] = -a[4] * a[10] * a[15] + a[4] * a[11] * a[14] + a[8] * a[6] * a[15] - a[8] * a[7] * a[14] - a[12] * a[6] * a[11] + a[12] * a[7] * a[10];
    inv[8] = a[4] * a[9] * a[15] - a[4] * a[11] * a[13] - a[8] * a[5] * a[15] + a[8] * a[7] * a[13] + a[12] * a[5] * a[11] - a[12] * a[7] * a[9];
    inv[12] = -a[4] * a[9] * a[14] + a[4] * a[10] * a[13] + a[8] * a[5] * a[14] - a[8] * a[6] * a[13] - a[12] * a[5] * a[10] + a[12] * a[6] * a[9];
    inv[1] = -a[1] * a[10] * a[15] + a[1] * a[11] * a[14] + a[9] * a[2] * a[15] - a[9] * a[3] * a[14] - a[13] * a[2] * a[11] + a[13] * a[3] * a[10];
    inv[5] = a[0] * a[10] * a[15] - a[0] * a[11] * a[14] - a[8] * a[2] * a[15] + a[8] * a[3] * a[14] + a[12] * a[2] * a[11] - a[12] * a[3] * a[10];
    inv[9] = -a[0] * a[9] * a[15] + a[0] * a[11] * a[13] + a[8] * a[1] * a[15] - a[8] * a[3] * a[13] - a[12] * a[1] * a[11] + a[12] * a[3] * a[9];
    inv[13] = a[0] * a[9] * a[14] - a[0] * a[10] * a[13] - a[8] * a[1] * a[14] + a[8] * a[2] * a[13] + a[12] * a[1] * a[10] - a[12] * a[2] * a[9];
    inv[2] = a[1] * a[6] * a[15] - a[1] * a[7] * a[14] - a[5] * a[2] * a[15] + a[5] * a[3] * a[14] + a[13] * a[2] * a[7] - a[13] * a[3] * a[6];
    inv[6] = -a[0] * a[6] * a[15] + a[0] * a[7] * a[14] + a[4] * a[2] * a[15] - a[4] * a[3] * a[14] - a[12] * a[2] * a[7] + a[12] * a[3] * a[6];
    inv[10] = a[0] * a[5] * a[15] - a[0] * a[7] * a[13] - a[4] * a[1] * a[15] + a[4] * a[3] * a[13] + a[12] * a[1] * a[7] - a[12] * a[3] * a[5];
    inv[14] = -a[0] * a[5] * a[14] + a[0] * a[6] * a[13] + a[4] * a[1] * a[14] - a[4] * a[2] * a[13] - a[12] * a[1] * a[6] + a[12] * a[2] * a[5];
    inv[3] = -a[1] * a[6] * a[11] + a[1] * a[7] * a[10] + a[5] * a[2] * a[11] - a[5] * a[3] * a[10] - a[9] * a[2] * a[7] + a[9] * a[3] * a[6];
    inv[7] = a[0] * a[6] * a[11] - a[0] * a[7] * a[10] - a[4] * a[2] * a[11] + a[4] * a[3] * a[10] + a[8] * a[2] * a[7] - a[8] * a[3] * a[6];
    inv[11] = -a[0] * a[5] * a[11] + a[0] * a[7] * a[9] + a[4] * a[1] * a[11] - a[4] * a[3] * a[9] - a[8] * a[1] * a[7] + a[8] * a[3] * a[5];
    inv[15] = a[0] * a[5] * a[10] - a[0] * a[6] * a[9] - a[4] * a[1] * a[10] + a[4] * a[2] * a[9] + a[8] * a[1] * a[6] - a[8] * a[2] * a[5];
    det = a[0] * inv[0] + a[1] * inv[4] + a[2] * inv[8] + a[3] * inv[12];
    if (!det) return ident();
    det = 1 / det; for (i = 0; i < 16; i++) o[i] = inv[i] * det; return o;
  }
  function dirOf(lon, lat) { var cl = Math.cos(lat); return [Math.sin(lon) * cl, Math.sin(lat), -Math.cos(lon) * cl]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm3(a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function wrapDeg(d) { d = ((d + 180) % 360 + 360) % 360 - 180; return d; }

  /* matrice « appareil → monde » depuis deviceorientation (même convention que three.js DeviceOrientationControls) */
  function deviceMatrix(alpha, beta, gamma, orient) {
    var m = mul(mul(rotY(alpha * D2R), rotX(beta * D2R)), rotZ(-gamma * D2R));
    m = mul(m, rotX(-Math.PI / 2));
    return mul(m, rotZ(-(orient || 0) * D2R));
  }
  function headingOf(m) { var fx = -m[8], fz = -m[10]; return Math.atan2(fx, -fz); }   /* avant = M·(0,0,−1) = −colonne 2 */

  /* ------------------------------ shaders ------------------------------ */
  var VS_PANO = 'attribute vec2 aP;varying vec2 vN;void main(){vN=aP;gl_Position=vec4(aP,0.,1.);}';
  var FS_PANO = 'precision mediump float;varying vec2 vN;uniform mat4 uInv;uniform sampler2D uTex;uniform vec3 uTint;' +
    'void main(){vec4 p=uInv*vec4(vN,1.,1.);vec3 d=normalize(p.xyz/p.w);' +
    'float u=atan(d.x,-d.z)/6.2831853+.5;float v=.5-asin(clamp(d.y,-1.,1.))/3.1415927;' +
    'gl_FragColor=vec4(texture2D(uTex,vec2(u,v)).rgb*uTint,1.);}';
  var VS_BB = 'attribute vec2 aP;uniform mat4 uVP;uniform vec3 uC,uR,uU;uniform vec2 uS,uA;varying vec2 vUv;' +
    'void main(){vec2 o=(aP-uA)*uS;vec3 p=uC+uR*o.x+uU*o.y;vUv=vec2(aP.x,1.-aP.y);gl_Position=uVP*vec4(p,1.);}';
  var FS_BB = 'precision mediump float;varying vec2 vUv;uniform sampler2D uTex;uniform float uAlpha,uFade,uFlip,uCrop;uniform vec3 uTint;' +
    'void main(){vec2 uv=vec2(mix(vUv.x,1.-vUv.x,uFlip),vUv.y*uCrop);vec4 c=texture2D(uTex,uv);c.rgb*=uTint;' +
    'float f=uFade>0.?smoothstep(0.,uFade,1.-vUv.y):1.;gl_FragColor=c*(uAlpha*f);}';

  /* ------------------------------ bulles de texte ------------------------------ */
  var STYLE = {
    ben:  { bg: '#fff7ea', fg: '#1b1412', bd: '#6b5a4a' },
    sw:   { bg: '#1d2a44', fg: '#ffffff', bd: '#7d92c4' },
    note: { bg: '#ffffff', fg: '#222222', bd: '#c9a24b' },
    say:  { bg: '#fff7ea', fg: '#1b1412', bd: '#6b5a4a' }
  };
  var TONE = { good: '#17703a', bad: '#c0262d', neutral: '#555555' };

  function newBubble(input, o) {
    o = o || {};
    var kind = STYLE[o.kind] ? o.kind : 'ben', st = STYLE[kind], rtl = !!o.rtl, fs = o.fs || 34, lh = Math.round(fs * 1.55), pad = 28, tail = o.notail ? 8 : 38;
    var cv = document.createElement('canvas'), cx = cv.getContext('2d');
    cx.font = '600 ' + fs + 'px ' + FONT; cx.direction = rtl ? 'rtl' : 'ltr';
    var maxW = o.maxW || 640, items = Array.isArray(input) ? input : [{ t: String(input), tone: null }], lines = [], idx = 0, widest = 0;
    items.forEach(function (it) {
      var words = String(it.t).split(/\s+/).filter(Boolean), cur = [];
      function w(arr) { return cx.measureText(arr.map(function (k) { return k.s; }).join(' ')).width; }
      words.forEach(function (s) {
        var tok = { s: s, i: idx++ }, test = cur.concat([tok]);
        if (cur.length && w(test) > maxW) { lines.push({ w: cur, c: it.tone }); widest = Math.max(widest, w(cur)); cur = [tok]; } else cur = test;
      });
      if (cur.length) { lines.push({ w: cur, c: it.tone }); widest = Math.max(widest, w(cur)); }
    });
    var W = Math.max(250, Math.ceil(widest) + pad * 2), bodyH = lines.length * lh + pad * 2, H = bodyH + tail;
    cv.width = W; cv.height = H;
    var b = { kind: kind, st: st, cv: cv, W: W, H: H, bodyH: bodyH, lines: lines, fs: fs, lh: lh, pad: pad, tail: tail, notail: !!o.notail, rtl: rtl, n: idx, shown: -1,
              t0: 0, a: 0, ttl: o.ttl || 0, speed: o.speed == null ? 55 : o.speed, tex: null, dirty: true, instant: kind === 'note' || o.speed === 0, text: items.map(function (i) { return i.t; }).join(' ') };
    return b;
  }
  function rrect(x, X, Y, W, H, r) {
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath();
  }
  function paintBubble(b, reveal) {
    var cv = b.cv, x = cv.getContext('2d'), st = b.st;
    x.clearRect(0, 0, cv.width, cv.height);
    x.save(); x.shadowColor = 'rgba(0,0,0,.35)'; x.shadowBlur = 14; x.shadowOffsetY = 4;
    x.fillStyle = st.bg; rrect(x, 8, 6, b.W - 16, b.bodyH - 10, 26); x.fill();
    if (!b.notail) { x.beginPath(); x.moveTo(b.W / 2 - 16, b.bodyH - 6); x.lineTo(b.W / 2, b.H - 6); x.lineTo(b.W / 2 + 16, b.bodyH - 6); x.closePath(); x.fill(); }
    x.restore();
    x.lineWidth = 3; x.strokeStyle = st.bd; rrect(x, 8, 6, b.W - 16, b.bodyH - 10, 26); x.stroke();
    x.font = '600 ' + b.fs + 'px ' + FONT; x.direction = b.rtl ? 'rtl' : 'ltr'; x.textBaseline = 'middle';
    x.textAlign = b.rtl ? 'right' : 'left';
    b.lines.forEach(function (ln, li) {
      var shown = ln.w.filter(function (w) { return w.i < reveal; }).map(function (w) { return w.s; }).join(' ');
      if (!shown) return;
      x.fillStyle = ln.c && TONE[ln.c] ? TONE[ln.c] : st.fg;
      x.fillText(shown, b.rtl ? b.W - b.pad : b.pad, b.pad + (li + 0.5) * b.lh);
    });
    b.dirty = true;
  }

  /* ============================== visionneuse ============================== */
  function create(host, opts) {
    opts = opts || {};
    var cv = document.createElement('canvas');
    cv.className = 'vr-canvas'; cv.setAttribute('role', 'img'); cv.tabIndex = 0;
    cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab;outline:none';
    host.appendChild(cv);

    var V = { caps: { webgl: false, xr: false, gyro: !!(window.DeviceOrientationEvent), cardboard: false }, mode: 'flat', ready: null, canvas: cv, fallback: false };
    var listeners = {}, actors = {}, order = [], hud = null, gl = null, progs = {}, buf = null, panoTex = null, panoImg = null, shadowTex = null;
    var W = 1, H = 1, dpr = 1, yaw = (opts.yaw || 0) * D2R, pitch = (opts.pitch || 0) * D2R, fov = (opts.fov || 78) * D2R, vy = 0, vp = 0;
    var raf = 0, running = true, visible = true, destroyed = false, gyroOn = false, devM = null, yawOff = 0, cbFov = 88 * D2R;
    var xrSession = null, xrLayer = null, xrRef = null, ctx2 = null, cache2 = {};
    var dragging = false, moved = 0, last = null, pointers = {}, pinch0 = 0, fov0 = 0;

    function emit(n, a) { (listeners[n] || []).forEach(function (f) { try { f(a); } catch (e) { /* écouteur utilisateur */ } }); }
    V.on = function (n, f) { (listeners[n] = listeners[n] || []).push(f); return V; };

    /* ---------- initialisation WebGL ---------- */
    function prog(vs, fs) {
      function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
      var p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      var u = {}; p.u = function (n) { return u[n] != null ? u[n] : (u[n] = gl.getUniformLocation(p, n)); }; return p;
    }
    function initGL() {
      try {
        gl = cv.getContext('webgl', { antialias: true, alpha: false, premultipliedAlpha: true, xrCompatible: true }) || cv.getContext('experimental-webgl');
        if (!gl) return false;
        progs.pano = prog(VS_PANO, FS_PANO); progs.bb = prog(VS_BB, FS_BB);
        buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3, 0, 0, 1, 0, 1, 1, 0, 1]), gl.STATIC_DRAW);   /* 0-2 : triangle plein écran ; 3-6 : quad unité (ordre horaire, pour TRIANGLE_FAN) */
        V.caps.webgl = true; return true;
      } catch (e) { gl = null; return false; }
    }
    function mkTex(src) {
      var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    function toFallback(why) {
      if (V.fallback) return; V.fallback = true; V.caps.webgl = false; V.caps.cardboard = false; V.caps.xr = false; V.why = why || 'no-webgl';
      if (gl) { try { var ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); } catch (e) { /* ignore */ } gl = null; }
      /* un canvas qui a eu un contexte WebGL ne peut plus fournir de contexte 2D : on en recrée un */
      var n = document.createElement('canvas'); n.className = cv.className; n.style.cssText = cv.style.cssText; n.tabIndex = 0; n.setAttribute('role', 'img');
      host.replaceChild(n, cv); unbind(); cv = n; V.canvas = n; bind(); ctx2 = cv.getContext('2d'); resize(); emit('fallback', V.why);
    }

    /* ---------- chargement du panorama ---------- */
    V.ready = new Promise(function (res) {
      panoImg = new Image(); panoImg.decoding = 'async';
      panoImg.onload = function () {
        if (gl) { try { panoTex = mkTex(panoImg); } catch (e) { toFallback('tainted'); } }
        res(true); emit('ready');
      };
      panoImg.onerror = function () { res(false); emit('error', 'pano'); };
      panoImg.src = opts.pano;
    });

    /* ---------- acteurs ---------- */
    function Actor(d) {
      var a = { id: d.id, lon: d.lon * D2R, lat: d.lat * D2R, h: d.h, src: d.src, fade: d.fade || 0, crop: d.crop || 1, flip: d.flip ? 1 : 0, shadow: !!d.shadow, name: d.name || d.id, tint: d.tint || [1, .98, .95],
                aspect: 0.5, tex: null, img: null, bubble: null, talkUntil: 0, phase: Math.random() * 6, show: d.show !== false, born: performance.now() };
      a.img = new Image(); a.img.decoding = 'async';
      a.img.onload = function () { a.aspect = a.img.naturalWidth / (a.img.naturalHeight * a.crop); if (gl) { try { a.tex = mkTex(a.img); } catch (e) { toFallback('tainted'); } } };
      a.img.src = d.src; return a;
    }
    V.setActors = function (list) {
      Object.keys(actors).forEach(function (k) { dropActor(actors[k]); }); actors = {}; order = [];
      list.forEach(function (d) { actors[d.id] = Actor(d); order.push(d.id); });
    };
    function dropActor(a) { if (gl) { a.tex && gl.deleteTexture(a.tex); a.bubble && a.bubble.tex && gl.deleteTexture(a.bubble.tex); } }
    V.actor = function (id) { return actors[id] || null; };

    V.say = function (id, input, o) {
      var a = actors[id]; if (!a) return;
      if (a.bubble && a.bubble.tex && gl) gl.deleteTexture(a.bubble.tex);
      var b = newBubble(input, o); b.t0 = performance.now(); b.a = 0; b.tex = null; a.bubble = b;
      a.talkUntil = b.instant ? 0 : b.t0 + Math.max(900, b.n * b.speed + 300);
      paintBubble(b, b.instant ? 1e9 : 0); b.shown = b.instant ? 1e9 : 0;
      return b;
    };
    V.clearBubble = function (id) { var a = actors[id]; if (a && a.bubble) { a.bubble.ttl = 1; a.bubble.t0 = performance.now() - 5; } };
    V.talk = function (id, ms) { var a = actors[id]; if (a) a.talkUntil = performance.now() + (ms || 1200); };
    /* bulles collées à la vue : « me » = la parole du travailleur social (il est la caméra) ; « coach » = carte d'observations du superviseur (aucun personnage) */
    var hudB = { me: null, coach: null };
    function sayHud(name, input, o) {
      var old = hudB[name]; if (old && old.tex && gl) gl.deleteTexture(old.tex);
      o = o || {}; if (o.speed == null) o.speed = 0;
      var b = newBubble(input, o); b.t0 = performance.now(); b.a = 0; b.tex = null; hudB[name] = b; paintBubble(b, b.instant ? 1e9 : 0); b.shown = b.instant ? 1e9 : 0; return b;
    }
    V.sayMe = function (input, o) { o = o || {}; o.kind = o.kind || 'sw'; return sayHud('me', input, o); };
    V.sayCoach = function (input, o) { o = o || {}; o.kind = 'note'; o.notail = true; return sayHud('coach', input, o); };
    V.clearMe = function () { if (hudB.me) hudB.me.ttl = 1; };
    V.clearCoach = function () { if (hudB.coach) hudB.coach.ttl = 1; };
    function tickHud(name, now) {
      var b = hudB[name]; if (!b) return false;
      if (b.ttl === 1) { b.a -= 0.08; } else if (b.ttl > 1 && now - b.t0 > b.ttl) { b.a -= 0.05; } else b.a = Math.min(1, b.a + 0.12);
      if (b.a <= 0) { if (b.tex && gl) gl.deleteTexture(b.tex); hudB[name] = null; return false; }
      if (!b.instant) { var n = Math.min(b.n, Math.floor((now - b.t0) / b.speed) + 1); if (n !== b.shown) { b.shown = n; paintBubble(b, n); } }
      return true;
    }
    V.setHud = function (d) { hud = hud || { cv: document.createElement('canvas'), tex: null, dirty: true }; hud.d = d; hud.dirty = true; };
    V.look = function (lonDeg, latDeg, ms) {
      var t0 = performance.now(), y0 = yaw, p0 = pitch, y1 = lonDeg * D2R, p1 = (latDeg || 0) * D2R, dur = ms || 700;
      var dy = ((y1 - y0 + Math.PI) % TAU + TAU) % TAU - Math.PI;
      V._look = function (now) { var k = Math.min(1, (now - t0) / dur), e = k * k * (3 - 2 * k); yaw = y0 + dy * e; pitch = p0 + (p1 - p0) * e; if (k >= 1) V._look = null; };
    };

    function paintHud() {
      var d = hud.d || {}, c = hud.cv, x; c.width = 640; c.height = 170; x = c.getContext('2d'); x.clearRect(0, 0, 640, 170);
      x.fillStyle = 'rgba(14,10,10,.82)'; rrect(x, 6, 6, 628, 158, 22); x.fill(); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; rrect(x, 6, 6, 628, 158, 22); x.stroke();
      x.font = '700 30px ' + FONT; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.direction = d.rtl ? 'rtl' : 'ltr'; x.textAlign = d.rtl ? 'right' : 'left';
      x.fillText(d.title || '', d.rtl ? 612 : 28, 42);
      var v = clamp(d.value || 0, 0, 100), bx = 28, bw = 584, by = 78;
      x.fillStyle = 'rgba(255,255,255,.18)'; rrect(x, bx, by, bw, 16, 8); x.fill();
      x.fillStyle = v >= 65 ? '#3fbf6f' : v >= 40 ? '#e0b43a' : '#e3262d';
      if (v > 0) { rrect(x, bx, by, Math.max(16, bw * v / 100), 16, 8); x.fill(); }
      (d.marks || []).forEach(function (m) { x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(bx + bw * m / 100 - 1, by - 5, 3, 26); });
      x.font = '600 24px ' + FONT; x.fillStyle = '#ddd'; x.direction = d.rtl ? 'rtl' : 'ltr'; x.textAlign = d.rtl ? 'right' : 'left';
      x.fillText(d.caption || '', d.rtl ? 612 : 28, 132);
      hud.dirty = true;
    }

    /* ---------- dimensions & événements ---------- */
    function resize() {
      var r = host.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    }
    function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    function onDown(e) {
      cv.setPointerCapture && cv.setPointerCapture(e.pointerId); pointers[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pointers);
      if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch0 = Math.hypot(a[0] - b[0], a[1] - b[1]); fov0 = fov; }
      dragging = true; moved = 0; last = [e.clientX, e.clientY]; cv.style.cursor = 'grabbing'; V._look = null;
    }
    function onMove(e) {
      if (!pointers[e.pointerId]) return; pointers[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pointers);
      if (ids.length === 2 && pinch0) { var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); fov = clamp(fov0 * pinch0 / Math.max(10, d), 38 * D2R, 105 * D2R); return; }
      if (!dragging || !last) return;
      var dx = e.clientX - last[0], dy = e.clientY - last[1], rect = cv.getBoundingClientRect(), k = fov / rect.height; last = [e.clientX, e.clientY]; moved += Math.abs(dx) + Math.abs(dy);
      if (gyroOn) yawOff -= dx * k; else { yaw -= dx * k; pitch = clamp(pitch + dy * k, -82 * D2R, 82 * D2R); vy = -dx * k; vp = dy * k; }
    }
    function onUp(e) {
      delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinch0 = 0;
      if (Object.keys(pointers).length) return;
      dragging = false; cv.style.cursor = 'grab';
      if (moved < 6) { var p = pt(e), id = hit(p[0], p[1]); if (id) emit('pick', id); vy = vp = 0; }
    }
    function onWheel(e) { e.preventDefault(); fov = clamp(fov * (e.deltaY > 0 ? 1.07 : 0.93), 38 * D2R, 105 * D2R); }
    function onKey(e) {
      var s = 5 * D2R * (fov / (78 * D2R)), h = true;
      if (e.key === 'ArrowLeft') yaw -= s; else if (e.key === 'ArrowRight') yaw += s;
      else if (e.key === 'ArrowUp') pitch = clamp(pitch + s, -82 * D2R, 82 * D2R); else if (e.key === 'ArrowDown') pitch = clamp(pitch - s, -82 * D2R, 82 * D2R);
      else if (e.key === '+' || e.key === '=') fov = clamp(fov * 0.93, 38 * D2R, 105 * D2R); else if (e.key === '-') fov = clamp(fov * 1.07, 38 * D2R, 105 * D2R);
      else h = false;
      if (h) { e.preventDefault(); V._look = null; }
    }
    function bind() {
      cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
      cv.addEventListener('wheel', onWheel, { passive: false }); cv.addEventListener('keydown', onKey);
    }
    function unbind() {
      cv.removeEventListener('pointerdown', onDown); cv.removeEventListener('pointermove', onMove); cv.removeEventListener('pointerup', onUp); cv.removeEventListener('pointercancel', onUp);
      cv.removeEventListener('wheel', onWheel); cv.removeEventListener('keydown', onKey);
    }
    bind();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { resize(); }) : null; ro && ro.observe(host);
    var io = window.IntersectionObserver ? new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }) : null; io && io.observe(host);
    function onDev(e) {
      if (e.alpha == null && e.beta == null) return;
      var o = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
      var m = deviceMatrix(e.alpha || 0, e.beta || 0, e.gamma || 0, o);
      if (gyroOn && !devM) { yawOff = yaw - headingOf(m); }
      devM = m;
    }

    /* ---------- géométrie d'un billboard ---------- */
    /* panneau vertical tangent au cylindre de rayon 1 : le point d'ancrage est à l'élévation `lat` vue de l'observateur */
    function basis(lon, lat) {
      var la = Math.min(lat, 84 * D2R);
      return { d: [Math.sin(lon), Math.tan(la), -Math.cos(lon)], r: [Math.cos(lon), 0, Math.sin(lon)], u: [0, 1, 0], n: [Math.sin(lon), 0, -Math.cos(lon)] };
    }
    function actorQuad(a, now) {
      var hh = Math.tan(Math.min(a.lat + a.h * D2R, 84 * D2R)) - Math.tan(a.lat), bob = 0, br = 1 + 0.005 * Math.sin(now / 620 + a.phase);
      if (a.talkUntil > now) bob = Math.abs(Math.sin(now / 130 + a.phase)) * 0.012 * hh;
      var B = basis(a.lon, a.lat), c = [B.d[0], B.d[1] + bob, B.d[2]];
      return { B: B, c: c, w: hh * br * a.aspect, h: hh * br, hTop: a.lat + a.h * D2R };
    }
    function hit(nx, ny) {
      var m = viewProj(W / H, fov, null), inv = invert(m), x = nx * 2 - 1, y = 1 - ny * 2;
      var p = [inv[0] * x + inv[4] * y + inv[8] + inv[12], inv[1] * x + inv[5] * y + inv[9] + inv[13], inv[2] * x + inv[6] * y + inv[10] + inv[14]], rw = inv[3] * x + inv[7] * y + inv[11] + inv[15];
      var ray = norm3([p[0] / rw, p[1] / rw, p[2] / rw]), best = null, now = performance.now();
      order.forEach(function (id) {
        var a = actors[id]; if (!a || !a.show || !a.tex && !a.aspect) return;
        var q = actorQuad(a, now), den = dot(q.B.n, ray); if (den <= 0.01) return;
        var lam = 1 / den, P = [ray[0] * lam - q.B.d[0], ray[1] * lam - q.B.d[1], ray[2] * lam - q.B.d[2]];
        var s = 0.5 + dot(P, q.B.r) / q.w, t = P[1] / q.h;
        if (s >= 0 && s <= 1 && t >= 0 && t <= 1) best = id;
      });
      return best;
    }

    /* ---------- vue ---------- */
    function viewRot() {
      if (gyroOn && devM) return transpose3(mul(rotY(-yawOff), devM));
      return transpose3(mul(rotY(-yaw), rotX(pitch)));
    }
    function viewProj(aspect, f, vr) { return mul(perspective(f, aspect, 0.05, 20), vr || viewRot()); }

    /* ---------- rendu WebGL ---------- */
    function bindQuad(p, loc) { gl.bindBuffer(gl.ARRAY_BUFFER, buf); var l = gl.getAttribLocation(p, 'aP'); gl.enableVertexAttribArray(l); return l; }
    function drawBB(vpm, c, r, u, w, h, ax, ay, tex, alpha, fade, flip, tint, crop) {
      var p = progs.bb; gl.useProgram(p); var l = bindQuad(p);
      gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 6 * 4);
      gl.uniformMatrix4fv(p.u('uVP'), false, vpm); gl.uniform3fv(p.u('uC'), c); gl.uniform3fv(p.u('uR'), r); gl.uniform3fv(p.u('uU'), u);
      gl.uniform2f(p.u('uS'), w, h); gl.uniform2f(p.u('uA'), ax, ay); gl.uniform1f(p.u('uAlpha'), alpha); gl.uniform1f(p.u('uFade'), fade || 0); gl.uniform1f(p.u('uFlip'), flip || 0); gl.uniform1f(p.u('uCrop'), crop || 1);
      gl.uniform3fv(p.u('uTint'), tint || [1, 1, 1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(p.u('uTex'), 0);
      gl.drawArrays(gl.TRIANGLE_FAN, 0, 4);
    }
    function ensureShadowTex() {
      if (shadowTex) return shadowTex; var c = document.createElement('canvas'); c.width = 128; c.height = 64; var x = c.getContext('2d');
      var g = x.createRadialGradient(64, 32, 2, 64, 32, 62); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.save(); x.scale(1, .5); x.translate(0, 32); x.fillStyle = g; x.fillRect(0, -32, 128, 128); x.restore(); shadowTex = mkTex(c); return shadowTex;
    }
    function drawScene(aspect, f, vrot, pm, now, withHud) {
      var vpm = pm ? mul(pm, vrot) : viewProj(aspect, f, vrot);
      /* panorama */
      var p = progs.pano; gl.disable(gl.BLEND); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      var l = gl.getAttribLocation(p, 'aP'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
      gl.uniformMatrix4fv(p.u('uInv'), false, invert(vpm)); gl.uniform3fv(p.u('uTint'), opts.tint || [1, 1, 1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, panoTex); gl.uniform1i(p.u('uTex'), 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      /* ombres puis acteurs */
      order.forEach(function (id) {
        var a = actors[id]; if (!a || !a.show || !a.tex) return; var q = actorQuad(a, now), k = Math.min(1, (now - a.born) / 350);
        if (a.shadow) drawBB(vpm, q.B.d, q.B.r, q.B.u, q.w * 0.9, q.h * 0.075, 0.5, 0.5, ensureShadowTex(), 0.8 * k, 0, 0);
        drawBB(vpm, q.c, q.B.r, q.B.u, q.w, q.h, 0.5, 0, a.tex, k, a.fade, a.flip, a.tint, a.crop);
      });
      /* bulles */
      order.forEach(function (id) {
        var a = actors[id]; if (!a || !a.show || !a.bubble) return; var b = a.bubble;
        if (b.ttl && now - b.t0 > b.ttl && b.ttl > 1) { var fo = 1 - (now - b.t0 - b.ttl) / 400; if (fo <= 0) { b.tex && gl.deleteTexture(b.tex); a.bubble = null; return; } b.a = Math.min(b.a, fo); }
        else if (b.ttl === 1) { b.a -= 0.08; if (b.a <= 0) { b.tex && gl.deleteTexture(b.tex); a.bubble = null; return; } }
        else b.a = Math.min(1, b.a + 0.12);
        if (!b.instant) { var n = Math.min(b.n, Math.floor((now - b.t0) / b.speed) + 1); if (n !== b.shown) { b.shown = n; paintBubble(b, n); } }
        if (b.dirty || !b.tex) { if (b.tex) gl.deleteTexture(b.tex); b.tex = mkTex(b.cv); b.dirty = false; }
        var wDeg = clamp(b.W / 640 * 40, 22, 46), bw = 2 * Math.tan(wDeg * D2R / 2), bh = bw * b.H / b.W;
        var top = a.lat + a.h * D2R + 0.02, Bb = basis(a.lon, top), pop = 0.88 + 0.12 * Math.min(1, b.a * 1.4);
        drawBB(vpm, Bb.d, Bb.r, Bb.u, bw * pop, bh * pop, 0.5, 0, b.tex, b.a, 0, 0);
      });
      var pm2 = pm || perspective(f, aspect, 0.05, 20), tf = f ? Math.tan(f / 2) : 1, dz = 1.7;
      ['me', 'coach'].forEach(function (nm) {
        if (!tickHud(nm, now)) return; var hb = hudB[nm];
        if (hb.dirty || !hb.tex) { if (hb.tex) gl.deleteTexture(hb.tex); hb.tex = mkTex(hb.cv); hb.dirty = false; }
        var k = nm === 'me' ? 0.9 : 0.95, mw = k * dz * tf * clamp(hb.W / 640, 0.5, 1.15), mh = mw * hb.H / hb.W, pop = 0.9 + 0.1 * Math.min(1, hb.a * 1.4);
        if (nm === 'me') drawBB(pm2, [0, -dz * tf * 0.82, -dz], [1, 0, 0], [0, 1, 0], mw * pop, mh * pop, 0.5, 0, hb.tex, hb.a, 0, 0);
        else { var xo = Math.min(0, -(dz * tf * aspect - mw * pop / 2 - 0.1)); drawBB(pm2, [xo, dz * tf * 0.86, -dz], [1, 0, 0], [0, 1, 0], mw * pop, mh * pop, 0.5, 1, hb.tex, hb.a, 0, 0); }
      });
      /* HUD collé à la tête (Cardboard / WebXR seulement) */
      if (withHud && hud) {
        if (hud.dirty) { paintHud(); if (hud.tex) gl.deleteTexture(hud.tex); hud.tex = mkTex(hud.cv); hud.dirty = false; }
        var pr = pm || perspective(f, aspect, 0.05, 20);
        drawBB(pr, [0, -0.78, -1.9], [1, 0, 0], [0, 1, 0], 1.45, 1.45 * 170 / 640, 0.5, 0.5, hud.tex, 0.95, 0, 0);
      }
    }
    function renderGL(now) {
      if (!panoTex) { gl.viewport(0, 0, W, H); gl.clearColor(.05, .04, .04, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
      if (V.mode === 'cardboard') {
        var w2 = Math.floor(W / 2), vr = viewRot(); gl.clearColor(0, 0, 0, 1); gl.viewport(0, 0, W, H); gl.clear(gl.COLOR_BUFFER_BIT);
        for (var e = 0; e < 2; e++) { gl.viewport(e * w2, 0, w2, H); drawScene(w2 / H, cbFov, vr, null, now, true); }
      } else { gl.viewport(0, 0, W, H); drawScene(W / H, fov, viewRot(), null, now, false); }
    }

    /* ---------- repli 2D (cylindrique) ---------- */
    function faded(a) {
      var c = cache2[a.id]; if (c && c.src === a.src && c.fade === a.fade && c.crop === a.crop) return c.cv;
      var cn = document.createElement('canvas'); cn.width = a.img.naturalWidth; cn.height = Math.round(a.img.naturalHeight * a.crop); var x = cn.getContext('2d');
      x.drawImage(a.img, 0, 0, cn.width, cn.height, 0, 0, cn.width, cn.height);
      if (a.fade) { var g = x.createLinearGradient(0, cn.height, 0, cn.height * (1 - a.fade)); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, cn.height * (1 - a.fade), cn.width, cn.height * a.fade + 1); }
      cache2[a.id] = { src: a.src, fade: a.fade, crop: a.crop, cv: cn }; return cn;
    }
    function render2D(now) {
      var x = ctx2, vf = fov / D2R, hf = vf * W / H, py = clamp(pitch / D2R, -(90 - vf / 2), 90 - vf / 2), yw = yaw / D2R;
      x.fillStyle = '#0d0a0a'; x.fillRect(0, 0, W, H);
      if (panoImg && panoImg.naturalWidth) {
        var iw = panoImg.naturalWidth, ih = panoImg.naturalHeight, sw = iw * Math.min(hf, 360) / 360, sh = ih * vf / 180, sy = clamp((0.5 - (py + vf / 2) / 180) * ih, 0, ih - sh), sx = ((yw - hf / 2) / 360 + 0.5) * iw;
        sx = ((sx % iw) + iw) % iw;
        if (sx + sw <= iw) x.drawImage(panoImg, sx, sy, sw, sh, 0, 0, W, H);
        else { var w1 = iw - sx, k = W * w1 / sw; x.drawImage(panoImg, sx, sy, w1, sh, 0, 0, k, H); x.drawImage(panoImg, 0, sy, sw - w1, sh, k, 0, W - k, H); }
      }
      var ppx = W / hf, ppy = H / vf;
      order.forEach(function (id) {
        var a = actors[id]; if (!a || !a.show || !a.img.naturalWidth) return;
        var dx = wrapDeg(a.lon / D2R - yw), cxp = W / 2 + dx * ppx, bot = H / 2 - (a.lat / D2R - py) * ppy, hp = a.h * ppy * (1 + 0.005 * Math.sin(now / 620 + a.phase)), wp = hp * a.aspect;
        if (a.talkUntil > now) bot -= Math.abs(Math.sin(now / 130 + a.phase)) * 0.012 * hp;
        if (cxp + wp < 0 || cxp - wp > W) return;
        if (a.shadow) { x.fillStyle = 'rgba(0,0,0,.3)'; x.beginPath(); x.ellipse(cxp, bot, wp * .42, hp * .03, 0, 0, TAU); x.fill(); }
        x.save(); if (a.flip) { x.translate(cxp, 0); x.scale(-1, 1); x.drawImage(faded(a), -wp / 2, bot - hp, wp, hp); } else x.drawImage(faded(a), cxp - wp / 2, bot - hp, wp, hp); x.restore();
        var b = a.bubble; if (!b) return;
        if (b.ttl === 1) { b.a -= 0.08; if (b.a <= 0) { a.bubble = null; return; } } else if (b.ttl && now - b.t0 > b.ttl) { a.bubble = null; return; } else b.a = Math.min(1, b.a + 0.12);
        if (!b.instant) { var n = Math.min(b.n, Math.floor((now - b.t0) / b.speed) + 1); if (n !== b.shown) { b.shown = n; paintBubble(b, n); } }
        var bwp = clamp(b.W / 640 * 40, 22, 46) * ppx, bhp = bwp * b.H / b.W; x.globalAlpha = b.a;
        x.drawImage(b.cv, cxp - bwp / 2, bot - hp - bhp - 0.02 * ppy * 57, bwp, bhp); x.globalAlpha = 1;
      });
      renderMe2D(now);
    }

    function renderMe2D(now) {
      ['me', 'coach'].forEach(function (nm) {
        if (!tickHud(nm, now)) return; var b = hudB[nm], bh = H * (nm === 'me' ? 0.34 : 0.34) * clamp(b.W / 640, 0.5, 1.2), bw = bh * b.W / b.H;
        ctx2.globalAlpha = b.a; ctx2.drawImage(b.cv, nm === 'me' ? (W - bw) / 2 : Math.max(8, W * 0.02), nm === 'me' ? H * 0.985 - bh : H * 0.02, bw, bh); ctx2.globalAlpha = 1;
      });
    }
    /* ---------- boucle ---------- */
    function frame(now) {
      if (destroyed) return;
      if (V._look) V._look(now);
      if (!dragging && !gyroOn && (Math.abs(vy) > 1e-5 || Math.abs(vp) > 1e-5)) { yaw += vy; pitch = clamp(pitch + vp, -82 * D2R, 82 * D2R); vy *= 0.92; vp *= 0.92; }
      if (visible && !document.hidden) { try { gl ? renderGL(now) : (ctx2 || (ctx2 = cv.getContext('2d')), render2D(now)); } catch (e) { if (gl) toFallback('gl-error'); } }
      raf = requestAnimationFrame(frame);
    }
    if (!initGL()) { V.fallback = true; V.why = 'no-webgl'; ctx2 = cv.getContext('2d'); }
    V.caps.cardboard = !!gl;
    resize(); raf = requestAnimationFrame(frame);
    if (navigator.xr && navigator.xr.isSessionSupported && gl) { navigator.xr.isSessionSupported('immersive-vr').then(function (ok) { V.caps.xr = !!ok; emit('caps'); }).catch(function () { /* pas de WebXR */ }); }

    /* ---------- modes ---------- */
    V.setMode = function (m) {
      if (m === 'cardboard' && !gl) return false;
      V.mode = m; host.classList.toggle('is-cb', m === 'cardboard');
      if (m === 'cardboard') {
        try { var p = host.requestFullscreen ? host.requestFullscreen() : null; p && p.catch && p.catch(function () { /* refus */ }); } catch (e) { /* ignore */ }
        try { screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(function () { /* non supporté */ }); } catch (e) { /* ignore */ }
      } else {
        try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* ignore */ }
        try { screen.orientation && screen.orientation.unlock && screen.orientation.unlock(); } catch (e) { /* ignore */ }
      }
      resize(); emit('mode', m); return true;
    };
    document.addEventListener('fullscreenchange', function () { if (V.mode === 'cardboard' && !document.fullscreenElement) V.setMode('flat'); });

    V.gyro = function (on) {
      if (on === gyroOn) return Promise.resolve(gyroOn);
      if (!on) { gyroOn = false; devM = null; removeEventListener('deviceorientation', onDev); emit('gyro', false); return Promise.resolve(false); }
      function go() { devM = null; gyroOn = true; addEventListener('deviceorientation', onDev); emit('gyro', true); return true; }
      var DO = window.DeviceOrientationEvent;
      if (!DO) return Promise.resolve(false);
      if (typeof DO.requestPermission === 'function') return DO.requestPermission().then(function (r) { return r === 'granted' ? go() : false; }).catch(function () { return false; });
      return Promise.resolve(go());
    };

    V.xr = function () {
      if (!gl || !navigator.xr) return Promise.resolve(false);
      return gl.makeXRCompatible().then(function () { return navigator.xr.requestSession('immersive-vr', { optionalFeatures: ['local'] }); }).then(function (s) {
        xrSession = s; xrLayer = new XRWebGLLayer(s, gl); s.updateRenderState({ baseLayer: xrLayer });
        return s.requestReferenceSpace('local').then(function (ref) {
          xrRef = ref; cancelAnimationFrame(raf); V.mode = 'xr'; emit('mode', 'xr');
          s.addEventListener('end', function () { xrSession = null; V.mode = 'flat'; emit('mode', 'flat'); raf = requestAnimationFrame(frame); });
          s.requestAnimationFrame(xrFrame); return true;
        });
      }).catch(function () { xrSession = null; return false; });
    };
    function xrFrame(now, frame) {
      if (!xrSession) return; xrSession.requestAnimationFrame(xrFrame);
      var pose = frame.getViewerPose(xrRef); if (!pose || !panoTex) return;
      gl.bindFramebuffer(gl.FRAMEBUFFER, xrLayer.framebuffer); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
      pose.views.forEach(function (v) {
        var vp = xrLayer.getViewport(v); gl.viewport(vp.x, vp.y, vp.width, vp.height);
        var m = new Float32Array(v.transform.inverse.matrix); m[12] = m[13] = m[14] = 0;      /* rotation seule : le décor est à l'infini */
        drawScene(vp.width / vp.height, 0, m, v.projectionMatrix, performance.now(), true);
      });
    }

    V.destroy = function () {
      destroyed = true; cancelAnimationFrame(raf); unbind(); ro && ro.disconnect(); io && io.disconnect(); removeEventListener('deviceorientation', onDev);
      if (xrSession) { try { xrSession.end(); } catch (e) { /* ignore */ } }
      if (gl) { var ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); }
      if (cv.parentNode) cv.parentNode.removeChild(cv);
    };
    V.setLabel = function (s) { cv.setAttribute('aria-label', s); };
    V._deviceMatrix = deviceMatrix; V._heading = headingOf;
    return V;
  }

  SWS.vr = { create: create, _math: { mul: mul, rotX: rotX, rotY: rotY, rotZ: rotZ, invert: invert, perspective: perspective, dirOf: dirOf, deviceMatrix: deviceMatrix, headingOf: headingOf } };
  if (typeof module !== 'undefined' && module.exports) module.exports = SWS.vr;
})();
