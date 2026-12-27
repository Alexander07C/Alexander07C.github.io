/* Para mostrar el botón "Ver código" de un proyecto, pega aquí su enlace de GitHub. */
var REPOS = {
  "ebenezer": "",
  "nueva-as": "",
  "movli": "",
  "hotel": ""
};

(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var current = 'es';

  /* ---------- Idioma ---------- */
  var nodes = document.querySelectorAll('[data-en]');
  nodes.forEach(function (el) { el.dataset.es = el.innerHTML; });
  var titleEs = document.title, titleEn = document.documentElement.dataset.titleEn || document.title;

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function buildStatements() {
    document.querySelectorAll('.statement').forEach(function (el) {
      var txt = current === 'en' ? el.dataset.sEn : el.dataset.sEs;
      if (!txt) return;
      el.innerHTML = txt.split(' ').map(function (w) { return '<span class="w">' + esc(w) + '</span>'; }).join(' ');
    });
    litStatements();
  }
  function setLang(l) {
    current = l;
    document.documentElement.lang = l;
    nodes.forEach(function (el) { if (l === 'en') el.textContent = el.dataset.en; else el.innerHTML = el.dataset.es; });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lang === l)); });
    document.title = l === 'en' ? titleEn : titleEs;
    try { localStorage.setItem('lang', l); } catch (e) {}
    buildStatements();
    if (window.__heroLang) window.__heroLang(l);
  }
  document.querySelectorAll('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang); }); });
  var saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) {}
  var pref = saved || ((navigator.language || 'es').toLowerCase().indexOf('en') === 0 ? 'en' : 'es');

  /* ---------- Enlaces a repositorios ---------- */
  document.querySelectorAll('.repo').forEach(function (a) {
    var url = REPOS[a.dataset.repo];
    if (url) { a.href = url; a.hidden = false; }
  });

  /* ---------- Copiar correo ---------- */
  var copyBtn = document.getElementById('copy');
  if (copyBtn) copyBtn.addEventListener('click', function () {
    var done = function (ok) {
      copyBtn.textContent = ok ? (current === 'en' ? 'Copied' : 'Copiado') : 'dilmerpaz87@gmail.com';
      setTimeout(function () { copyBtn.textContent = current === 'en' ? copyBtn.dataset.en : copyBtn.dataset.es; }, 1800);
    };
    try { navigator.clipboard.writeText('dilmerpaz87@gmail.com').then(function () { done(true); }, function () { done(false); }); }
    catch (e) { done(false); }
  });

  /* ---------- Videos en loop: si el archivo no existe, se quitan y queda el fondo ---------- */
  var vids = document.querySelectorAll('video[data-slot]');
  vids.forEach(function (v) {
    var host = v.parentElement;
    var drop = function () { v.remove(); };
    var src = v.querySelector('source');
    if (src) src.addEventListener('error', drop);
    v.addEventListener('error', drop);
    v.addEventListener('loadeddata', function () { host.classList.add('has-video'); });
  });
  if ('IntersectionObserver' in window) {
    var vio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: .25 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  /* ---------- Galerías: quitar las imágenes que no existen ---------- */
  document.querySelectorAll('.gallery').forEach(function (g) {
    g.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () {
        var f = img.closest('figure'); if (f) f.remove();
        if (!g.querySelector('figure')) { var s = g.closest('.gal-sec'); if (s) s.hidden = true; }
      });
    });
  });

  /* ---------- Entrada al hacer scroll ---------- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.remove('pre'); e.target.classList.add('rise'); io.unobserve(e.target); }
      });
    }, { threshold: .1 });
    document.querySelectorAll('.reveal').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top > window.innerHeight * .95) { el.classList.add('pre'); io.observe(el); }
    });
  }

  /* ---------- Contadores ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function countUp(el) {
    var to = parseFloat(el.dataset.count), t0 = null, dur = 1300;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduce) {
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { countUp(e.target); cio.unobserve(e.target); } });
    }, { threshold: .6 });
    counters.forEach(function (c) { c.textContent = '0'; cio.observe(c); });
  }

  /* ---------- Frase que se ilumina con el scroll, barra de progreso y barra superior ---------- */
  function litStatements() {
    document.querySelectorAll('.statement').forEach(function (el) {
      var ws = el.querySelectorAll('.w'), vh = window.innerHeight, r = el.getBoundingClientRect();
      var p = reduce ? 1 : Math.max(0, Math.min(1, (vh * .82 - r.top) / (r.height + vh * .32)));
      var n = Math.round(p * ws.length);
      for (var i = 0; i < ws.length; i++) ws[i].classList.toggle('on', i < n);
    });
  }
  var top = document.querySelector('.top'), bar = document.querySelector('.prog-bar'), tick = false;
  function onScroll() {
    tick = false;
    var y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
    if (top) top.classList.toggle('solid', y > 40);
    if (bar) bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
    litStatements();
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- Proyectos: filas que se abren y vista previa que sigue al mouse ---------- */
  var rows = document.querySelectorAll('.prow');
  function setOpen(row, open) {
    row.classList.toggle('open', open);
    var b = row.querySelector('.ph'), pp = row.querySelector('.pp');
    if (b) b.setAttribute('aria-expanded', String(open));
    if (pp) { if (open) pp.removeAttribute('inert'); else pp.setAttribute('inert', ''); }
  }
  rows.forEach(function (row) {
    setOpen(row, row.classList.contains('open'));
    row.querySelector('.ph').addEventListener('click', function () {
      var willOpen = !row.classList.contains('open');
      rows.forEach(function (o) { if (o !== row) setOpen(o, false); });
      setOpen(row, willOpen);
    });
  });
  var peek = document.querySelector('.peek');
  if (peek && rows.length && window.matchMedia('(hover: hover)').matches) {
    var pv = peek.querySelector('video'), pno = peek.querySelector('.pkno');
    var pos = { x: 0, y: 0, tx: 0, ty: 0 }, active = false, praf = 0, lastVid = '';
    function pmove() {
      pos.x += (pos.tx - pos.x) * .16; pos.y += (pos.ty - pos.y) * .16;
      peek.style.transform = 'translate(' + (pos.x + 24).toFixed(1) + 'px,' + (pos.y - 100).toFixed(1) + 'px) scale(' + (active ? 1 : .85) + ')';
      if (active || Math.abs(pos.tx - pos.x) > .5) praf = requestAnimationFrame(pmove); else praf = 0;
    }
    rows.forEach(function (row) {
      var h = row.querySelector('.ph');
      h.addEventListener('mouseenter', function (e) {
        if (row.classList.contains('open')) return;
        peek.className = 'peek on ' + row.dataset.art;
        pno.textContent = row.dataset.no;
        var v = row.dataset.video;
        if (v && v !== lastVid) {
          lastVid = v; pv.hidden = false; pv.src = 'assets/video/' + v + '.mp4';
          pv.onerror = function () { pv.hidden = true; };
          var pr = pv.play(); if (pr && pr.catch) pr.catch(function () {});
        }
        pos.x = pos.tx = e.clientX; pos.y = pos.ty = e.clientY; active = true;
        if (!praf) praf = requestAnimationFrame(pmove);
      });
      h.addEventListener('mousemove', function (e) { pos.tx = e.clientX; pos.ty = e.clientY; });
      h.addEventListener('mouseleave', function () { active = false; peek.classList.remove('on'); });
      h.addEventListener('click', function () { active = false; peek.classList.remove('on'); });
    });
  }

  /* ---------- Portada: escena 3D de partículas que se transforma mientras me presento ---------- */
  var cv = document.getElementById('scene');
  var hero = document.getElementById('inicio');
  var capEl = document.getElementById('cap');
  if (cv && cv.getContext && hero) {
    var ctx = cv.getContext('2d');
    var BEATS = [
      { shape: 'sphere', dur: 2.9, es: 'Hola, soy Dilmer.', en: "Hi, I'm Dilmer." },
      { shape: 'knot', dur: 3.5, es: 'Estudio Ingeniería de Sistemas en la UTP, en Trujillo.', en: 'I study Systems Engineering at UTP, in Trujillo, Peru.' },
      { shape: 'lattice', dur: 3.4, es: 'Diseño y programo aplicaciones web y móviles.', en: 'I design and build web and mobile apps.' },
      { shape: 'galaxy', dur: 3.7, es: 'Del prototipo en Figma al backend en Java y Spring Boot.', en: 'From the Figma prototype to a Java and Spring Boot backend.' },
      { shape: 'name', dur: 1e9, es: 'Disponible para prácticas y puestos junior.', en: 'Open to internships and junior roles.' }
    ];
    var LAST = BEATS.length - 1;
    var TAU = Math.PI * 2, F = 1500;
    var COLS = ['93,255,201', '225,232,255', '139,123,255'];
    var ALPHA = [.28, .52, .8, 1];
    var W = 0, H = 0, dpr = 1, N = 0, R = 0, CX = 0, CY = 0, portrait = false;
    var px, py, pz, spd, dly, phs, hue, sx, sy, szs, cls;
    var shapes = {}, chaos, prevArr, curArr;
    var T = 0, beatStart = 0, bi = 0, done = false, spin = 0, read = 0, noDelay = false;
    var typeText = '', typeStart = 0, capLen = -1;
    var mouse = { x: 0, y: 0, tx: 0, ty: 0, sx: -9999, sy: -9999 };
    var running = true, raf = 0, last = 0, ready = false;
    var segs = document.querySelectorAll('.prog i');

    function rnd() { return Math.random(); }
    function gauss() { return (rnd() + rnd() + rnd() - 1.5) / 1.5; }

    function genSphere() {
      var a = new Float32Array(N * 3);
      for (var i = 0; i < N; i++) {
        var y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), th = i * 2.399963;
        a[3 * i] = Math.cos(th) * r * R; a[3 * i + 1] = y * R; a[3 * i + 2] = Math.sin(th) * r * R;
      }
      return a;
    }
    function genKnot() {
      var a = new Float32Array(N * 3), s = R * .36, tube = R * .075;
      for (var i = 0; i < N; i++) {
        var t = rnd() * TAU, r = Math.cos(3 * t) + 2;
        a[3 * i] = r * Math.cos(2 * t) * s + gauss() * tube;
        a[3 * i + 1] = r * Math.sin(2 * t) * s + gauss() * tube;
        a[3 * i + 2] = -Math.sin(3 * t) * s + gauss() * tube;
      }
      return a;
    }
    function genLattice() {
      var a = new Float32Array(N * 3), m = Math.floor(Math.cbrt(N)), side = R * 1.3, st = side / (m - 1), cells = m * m * m;
      for (var i = 0; i < N; i++) {
        var c = i < cells ? i : Math.floor(rnd() * cells);
        var ix = c % m, iy = Math.floor(c / m) % m, iz = Math.floor(c / (m * m));
        a[3 * i] = (ix - (m - 1) / 2) * st + gauss() * 1.4;
        a[3 * i + 1] = (iy - (m - 1) / 2) * st + gauss() * 1.4;
        a[3 * i + 2] = (iz - (m - 1) / 2) * st + gauss() * 1.4;
      }
      return a;
    }
    function genGalaxy() {
      var a = new Float32Array(N * 3), tilt = .85, ct = Math.cos(tilt), stt = Math.sin(tilt), RR = R * 1.25;
      for (var i = 0; i < N; i++) {
        var u = Math.pow(rnd(), .62), r = u * RR, arm = Math.floor(rnd() * 3);
        var ang = arm * TAU / 3 + u * 3.6 + gauss() * .3 * (1 - u * .5);
        var x = Math.cos(ang) * r, z = Math.sin(ang) * r, y = gauss() * RR * .05 * (1 - u * .6);
        a[3 * i] = x; a[3 * i + 1] = y * ct - z * stt; a[3 * i + 2] = y * stt + z * ct;
      }
      return a;
    }
    function genName() {
      var lines = portrait ? ['DILMER', 'PAZ'] : ['DILMER PAZ'];
      var fs = 200, font = '700 ' + fs + 'px "Space Grotesk", "Arial Black", Impact, sans-serif';
      var c = document.createElement('canvas'), x = c.getContext('2d');
      x.font = font;
      var wmax = 0; lines.forEach(function (l) { wmax = Math.max(wmax, x.measureText(l).width); });
      var pad = 20, lh = fs, cw = Math.ceil(wmax + pad * 2), ch = Math.ceil(lh * lines.length + pad * 2);
      c.width = cw; c.height = ch; x = c.getContext('2d');
      x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff';
      lines.forEach(function (l, i) { x.fillText(l, cw / 2, pad + lh * (i + .5)); });
      var d = x.getImageData(0, 0, cw, ch).data, pts = [], step = 3, minX = 1e9, maxX = -1, minY = 1e9, maxY = -1;
      for (var yy = 0; yy < ch; yy += step) for (var xx = 0; xx < cw; xx += step) {
        if (d[(yy * cw + xx) * 4 + 3] > 140) {
          pts.push(xx, yy);
          if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy;
        }
      }
      var cnt = pts.length / 2, midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
      var nameW = portrait ? W * .86 : Math.min(W * .46, R * 4.6), sc = nameW / (maxX - minX);
      if (portrait) sc = Math.min(sc, (H * .25) / (maxY - minY));
      var ox = portrait ? 0 : -W * .16, oy = portrait ? H * .09 : 0;
      var a = new Float32Array(N * 3), idx = new Uint32Array(cnt);
      for (var k = 0; k < cnt; k++) idx[k] = k;
      for (var i = 0; i < N; i++) {
        var j;
        if (i < cnt) { var r2 = i + Math.floor(rnd() * (cnt - i)); var t = idx[i]; idx[i] = idx[r2]; idx[r2] = t; j = idx[i]; }
        else j = Math.floor(rnd() * cnt);
        a[3 * i] = (pts[2 * j] + (rnd() - .5) * step - midX) * sc + ox;
        a[3 * i + 1] = (pts[2 * j + 1] + (rnd() - .5) * step - midY) * sc + oy;
        a[3 * i + 2] = (rnd() - .5) * 14;
      }
      return a;
    }
    function genChaos() {
      var a = new Float32Array(N * 3), rr = Math.max(W, H) * .8;
      for (var i = 0; i < N; i++) {
        var th = rnd() * TAU, ph = Math.acos(2 * rnd() - 1), r = rr * (.7 + rnd() * .6);
        a[3 * i] = r * Math.sin(ph) * Math.cos(th); a[3 * i + 1] = r * Math.sin(ph) * Math.sin(th); a[3 * i + 2] = r * Math.cos(ph) * .5;
      }
      return a;
    }
    function buildShapes() {
      shapes.sphere = genSphere(); shapes.knot = genKnot(); shapes.lattice = genLattice();
      shapes.galaxy = genGalaxy(); shapes.name = genName();
      curArr = shapes[BEATS[bi].shape];
      if (!prevArr) prevArr = chaos;
    }
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      portrait = W / H < .85 || W < 640;
      R = portrait ? Math.min(W * .4, H * .21) : Math.min(W, H) * .3;
      CX = W / 2; CY = portrait ? H * .31 : H * .37;
    }
    function alloc() {
      px = new Float32Array(N); py = new Float32Array(N); pz = new Float32Array(N);
      spd = new Float32Array(N); dly = new Float32Array(N); phs = new Float32Array(N);
      sx = new Float32Array(N); sy = new Float32Array(N); szs = new Float32Array(N); cls = new Uint8Array(N); hue = new Uint8Array(N);
      for (var i = 0; i < N; i++) {
        spd[i] = 2.2 + rnd() * 3; dly[i] = rnd() * .9; phs[i] = rnd() * TAU;
        var h = rnd(); hue[i] = h < .45 ? 0 : (h < .62 ? 1 : 2);
        px[i] = chaos[3 * i]; py[i] = chaos[3 * i + 1]; pz[i] = chaos[3 * i + 2];
      }
    }
    function setCaption(instant) {
      typeText = BEATS[bi][current];
      if (instant || reduce) { capLen = typeText.length; capEl.textContent = typeText; }
      else { capLen = 0; capEl.textContent = ''; typeStart = T + .12; }
    }
    function setProgress() {
      segs.forEach(function (s, i) {
        s.className = i < bi ? 'on' : (i === bi && bi < LAST ? 'cur' : (i === bi ? 'on' : ''));
        if (i === bi && bi < LAST) s.style.setProperty('--d', BEATS[bi].dur + 's');
      });
    }
    function gotoBeat(n, instant) {
      prevArr = curArr; bi = n; curArr = shapes[BEATS[bi].shape]; beatStart = T;
      if (bi === LAST) { spin = ((spin + Math.PI) % TAU + TAU) % TAU - Math.PI; }
      setCaption(instant); setProgress();
      if (bi === LAST) { done = true; hero.classList.add('done'); }
    }
    function restart() {
      done = false; hero.classList.remove('done'); noDelay = false;
      T = 0; spin = 0; read = 0; bi = 0;
      prevArr = chaos; curArr = shapes[BEATS[0].shape]; beatStart = .25;
      for (var i = 0; i < N; i++) { px[i] = chaos[3 * i]; py[i] = chaos[3 * i + 1]; pz[i] = chaos[3 * i + 2]; }
      setCaption(false); setProgress();
    }
    function replay() {
      done = false; hero.classList.remove('done'); noDelay = false;
      spin = 0; read = 0.999;
      prevArr = shapes.name; bi = 0; curArr = shapes[BEATS[0].shape]; beatStart = T;
      setCaption(false); setProgress();
    }
    function skip() {
      if (done) return;
      noDelay = true; gotoBeat(LAST, false);
      setTimeout(function () { noDelay = false; }, 1600);
    }

    function update(dt) {
      T += dt;
      if (!done && T - beatStart >= BEATS[bi].dur) gotoBeat(bi + 1, false);
      read += ((bi === LAST ? 1 : 0) - read) * (1 - Math.exp(-dt * 2.4));
      if (bi < LAST) spin += dt * .5;
      mouse.x += (mouse.tx - mouse.x) * .06; mouse.y += (mouse.ty - mouse.y) * .06;
      var k = T - beatStart, amp = 1.5 + (1 - read) * 3.4, tt = T * 1.15;
      for (var i = 0; i < N; i++) {
        var tg = (noDelay || k >= dly[i]) ? curArr : prevArr, f = 1 - Math.exp(-dt * spd[i]), ph = phs[i] + tt;
        px[i] += (tg[3 * i] + Math.cos(ph) * amp - px[i]) * f;
        py[i] += (tg[3 * i + 1] + Math.sin(ph) * amp - py[i]) * f;
        pz[i] += (tg[3 * i + 2] - pz[i]) * f;
      }
      if (capLen >= 0 && capLen < typeText.length && T >= typeStart) {
        var n = Math.min(typeText.length, Math.floor((T - typeStart) / .03));
        if (n !== capLen) { capLen = n; capEl.textContent = typeText.slice(0, n); }
      }
    }
    var fills = [];
    COLS.forEach(function (c) { ALPHA.forEach(function (a) { fills.push('rgba(' + c + ',' + a + ')'); }); });
    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      var ay = spin * (1 - read) + mouse.x * (.3 + (1 - read) * .15);
      var ax = Math.sin(T * .35) * .2 * (1 - read) + mouse.y * .22 - .06 * (1 - read);
      var cy_ = Math.cos(ay), sy_ = Math.sin(ay), cx_ = Math.cos(ax), sx_ = Math.sin(ax);
      var rad = 95, r2 = rad * rad, msx = mouse.sx, msy = mouse.sy, rz = R * 1.25, bs = 1 + read * .3;
      for (var i = 0; i < N; i++) {
        var x = px[i], y = py[i], z = pz[i];
        var x1 = x * cy_ + z * sy_, z1 = -x * sy_ + z * cy_;
        var y1 = y * cx_ - z1 * sx_, z2 = y * sx_ + z1 * cx_;
        var sc = F / (F + z2), X = CX + x1 * sc, Y = CY + y1 * sc;
        var dx = X - msx, dy = Y - msy, d2 = dx * dx + dy * dy;
        if (d2 < r2) { var d = Math.sqrt(d2) + .01, push = (1 - d / rad); push *= push * 46; X += dx / d * push; Y += dy / d * push; }
        var near = .5 - z2 / (2 * rz); near = near < 0 ? 0 : (near > 1 ? 1 : near);
        if (read > .5) near = near * (1 - read) * 2 + (.62 + .3 * near) * (read * 2 - 1); // en el nombre, brillo parejo
        sx[i] = X; sy[i] = Y;
        var b = Math.min(3, Math.floor(near * 3.999));
        cls[i] = hue[i] * 4 + b;
        szs[i] = (.9 + near * 1.5) * bs;
      }
      for (var c = 0; c < 12; c++) {
        ctx.fillStyle = fills[c];
        for (var j = 0; j < N; j++) if (cls[j] === c) { var s = szs[j]; ctx.fillRect(sx[j] - s / 2, sy[j] - s / 2, s, s); }
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    function frame(now) {
      raf = 0;
      var dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
      update(dt); draw();
      if (running && !reduce && !document.hidden) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && running && !reduce) { last = performance.now(); raf = requestAnimationFrame(frame); } }

    /* Controles de la portada */
    var skipBtn = document.getElementById('skip'), repBtn = document.getElementById('replay');
    if (skipBtn) skipBtn.addEventListener('click', skip);
    if (repBtn) repBtn.addEventListener('click', replay);
    window.__heroLang = function (l) { if (ready) { current = l; setCaption(true); } };
    /* Para revisar la escena cuadro a cuadro (pruebas) */
    window.__heroSeek = function (sec) {
      running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; }
      restart();
      while (T < sec) update(1 / 30);
      capLen = typeText.length; capEl.textContent = typeText; draw();
    };

    /* Ratón y toque */
    function track(cx, cy) {
      var r = cv.getBoundingClientRect();
      mouse.tx = ((cx - r.left) / r.width - .5) * 2; mouse.ty = ((cy - r.top) / r.height - .5) * 2;
      mouse.sx = cx - r.left; mouse.sy = cy - r.top;
    }
    hero.addEventListener('mousemove', function (e) { track(e.clientX, e.clientY); });
    hero.addEventListener('mouseleave', function () { mouse.sx = mouse.sy = -9999; mouse.tx = mouse.ty = 0; });
    hero.addEventListener('touchmove', function (e) { if (e.touches[0]) track(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    hero.addEventListener('touchend', function () { mouse.sx = mouse.sy = -9999; });

    var rt = 0;
    window.addEventListener('resize', function () {
      clearTimeout(rt);
      rt = setTimeout(function () { size(); buildShapes(); if (reduce) { snap(); } else { draw(); } }, 200);
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        running = es[0].isIntersecting;
        if (running) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; }
      }).observe(hero);
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });

    function snap() {
      bi = LAST; curArr = shapes.name; prevArr = shapes.name; read = 1; done = true; hero.classList.add('done');
      for (var i = 0; i < N; i++) { px[i] = curArr[3 * i]; py[i] = curArr[3 * i + 1]; pz[i] = curArr[3 * i + 2]; }
      setCaption(true); setProgress(); draw();
    }
    function init() {
      size();
      N = W < 700 ? 3400 : 7000;
      chaos = genChaos(); alloc(); buildShapes();
      ready = true;
      setLangInit();
      if (reduce) { snap(); }
      else { restart(); draw(); hero.classList.add('run'); start(); }
    }
    function setLangInit() { /* el idioma ya fue elegido antes de arrancar la portada */ }

    var fontReady = (document.fonts && document.fonts.load)
      ? Promise.race([document.fonts.load('700 120px "Space Grotesk"'), new Promise(function (r) { setTimeout(r, 1500); })])
      : Promise.resolve();
    window.__heroBoot = function () { fontReady.then(init, init); };
  }

  /* ---------- Arranque ---------- */
  // foto de portada: si falta, se oculta
  (function () {
    var im = document.querySelector('.portrait img'); if (!im) return;
    im.addEventListener('error', function () { var p = im.closest('.portrait'); if (p) p.remove(); });
  })();
  // inclinación de los teléfonos con el mouse
  document.querySelectorAll('.fanwrap').forEach(function (w) {
    var f = w.querySelector('.fan'); if (!f) return;
    w.addEventListener('pointermove', function (e) {
      var r = w.getBoundingClientRect();
      var mx = (e.clientX - r.left) / r.width - .5, my = (e.clientY - r.top) / r.height - .5;
      f.style.setProperty('--mx', mx.toFixed(3)); f.style.setProperty('--my', my.toFixed(3));
      w.style.setProperty('--mx', mx.toFixed(3)); w.style.setProperty('--my', my.toFixed(3));
    });
    w.addEventListener('pointerleave', function () {
      [f, w].forEach(function (n) { n.style.setProperty('--mx', 0); n.style.setProperty('--my', 0); });
    });
  });
  setLang(pref);
  if (window.__heroBoot) window.__heroBoot();
  onScroll();
})();
