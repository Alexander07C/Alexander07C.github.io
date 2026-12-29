/* Carrusel de proyectos: arrastrar, flechas, teclado y tarjeta activa */
(function () {
  var track = document.getElementById('ptrack');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.querySelectorAll('.pc'));
  var prev = document.getElementById('pprev'), next = document.getElementById('pnext');
  var fill = document.getElementById('pfill'), count = document.getElementById('pcount');
  var cur = 0, n = cards.length;
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function padL() { return parseFloat(getComputedStyle(track).paddingLeft) || 0; }
  function posOf(el) { return el.getBoundingClientRect().left - track.getBoundingClientRect().left + track.scrollLeft; }
  function maxScroll() { return Math.max(0, track.scrollWidth - track.clientWidth); }
  function nearest() {
    var m = maxScroll();
    return m ? Math.round(track.scrollLeft / m * (n - 1)) : 0;
  }
  function paint() {
    cur = nearest();
    cards.forEach(function (el, i) { el.classList.toggle('cur', i === cur); });
    if (count) count.textContent = pad(cur + 1) + ' / ' + pad(n);
    if (fill) { fill.style.width = (100 / n) + '%'; fill.style.marginLeft = (cur * 100 / n) + '%'; }
    if (prev) prev.disabled = cur === 0;
    if (next) next.disabled = cur === n - 1;
  }
  function go(i) {
    i = Math.max(0, Math.min(n - 1, i));
    track.scrollTo({ left: n > 1 ? i * maxScroll() / (n - 1) : 0, behavior: 'smooth' });
  }
  var raf = 0;
  track.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); }); }, { passive: true });
  window.addEventListener('resize', paint);
  if (prev) prev.addEventListener('click', function () { go(cur - 1); });
  if (next) next.addEventListener('click', function () { go(cur + 1); });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
  });
  /* arrastrar con el mouse */
  var down = false, sx = 0, sl = 0, moved = false;
  track.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.target.closest('a,button')) return;
    down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
  });
  window.addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - sx;
    if (Math.abs(dx) > 4) { moved = true; track.classList.add('drag'); }
    if (moved) track.scrollLeft = sl - dx;
  });
  window.addEventListener('pointerup', function () {
    if (!down) return;
    down = false;
    if (moved) { track.classList.remove('drag'); }
  });
  /* tarjeta que se toca: centrarla */
  cards.forEach(function (el, i) {
    el.addEventListener('click', function (e) { if (!e.target.closest('a,button') && i !== cur) void 0; });
  });
  /* aparece centrada en la primera tarjeta */
  track.style.scrollBehavior = 'auto'; track.scrollLeft = 0; track.style.scrollBehavior = '';
  track.scrollLeft = 0;
  paint();
})();

/* ficha "Sobre mí": pestañas y brillo que sigue al mouse; tarjetas de habilidades con brillo */
(function () {
  var f = document.getElementById('ficha');
  if (f) {
    var tabs = f.querySelectorAll('.ftabs button'), panes = f.querySelectorAll('.fp');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.classList.toggle('on', x === b); });
        panes.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-p') === b.getAttribute('data-t')); });
      });
    });
    var n = 0, auto = setInterval(function () {
      if (f.matches(':hover') || f.contains(document.activeElement)) return;
      n = (n + 1) % tabs.length; tabs[n].click();
    }, 6000);
    tabs.forEach(function (b, i) { b.addEventListener('click', function (e) { if (e.isTrusted) { n = i; clearInterval(auto); } }); });
  }
  document.querySelectorAll('.ficha,.skc').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });
})();
