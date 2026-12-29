/* Carrusel de proyectos: arrastrar, flechas, teclado y tarjeta activa */
(function () {
  var track = document.getElementById('ptrack');
  if (!track) return;
  var cards = Array.prototype.slice.call(track.querySelectorAll('.pc'));
  var prev = document.getElementById('pprev'), next = document.getElementById('pnext');
  var fill = document.getElementById('pfill'), count = document.getElementById('pcount');
  var cur = 0, n = cards.length;
  function pad(x) { return (x < 10 ? '0' : '') + x; }
  function nearest() {
    var c = track.scrollLeft + track.clientWidth / 2, best = 0, d = 1e9;
    cards.forEach(function (el, i) {
      var m = el.offsetLeft + el.offsetWidth / 2, dd = Math.abs(m - c);
      if (dd < d) { d = dd; best = i; }
    });
    return best;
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
    var el = cards[i];
    track.scrollTo({ left: el.offsetLeft + el.offsetWidth / 2 - track.clientWidth / 2, behavior: 'smooth' });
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
    if (moved) { track.classList.remove('drag'); go(nearest()); }
  });
  /* tarjeta que se toca: centrarla */
  cards.forEach(function (el, i) {
    el.addEventListener('click', function (e) { if (!e.target.closest('a,button') && i !== cur) go(i); });
  });
  /* aparece centrada en la primera tarjeta */
  track.style.scrollBehavior = 'auto'; track.scrollLeft = 0; track.style.scrollBehavior = '';
  var el0 = cards[0];
  track.scrollLeft = el0.offsetLeft + el0.offsetWidth / 2 - track.clientWidth / 2;
  paint();
})();
