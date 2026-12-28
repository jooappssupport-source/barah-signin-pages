// The turning shelf of word categories. Without this script, or with reduced motion, it stays a plain row to scroll.
(function () {
  'use strict';
  var shelf = document.getElementById('shelf'), out = document.getElementById('shout'), ctl = document.getElementById('shctl');
  if (!shelf || matchMedia('(prefers-reduced-motion:reduce)').matches) { return; }
  var items = [].slice.call(shelf.querySelectorAll('.bk')), n = items.length;
  var pos = 0, goal = 0, frame = 0, last = 0, shown = -1, width = 220, start = null;
  var sign = function () { return document.documentElement.dir === 'rtl' ? -1 : 1; };
  var near = function (x) { return ((Math.round(x) % n) + n) % n; };

  function draw() {
    var s = sign();
    items.forEach(function (el, i) {
      var d = ((i - pos) % n + n) % n; if (d > n / 2) { d -= n; }
      var a = Math.abs(d), hide = a > 3.6;
      el.style.visibility = hide ? 'hidden' : 'visible';
      if (hide) { return; }
      var turn = Math.max(-72, Math.min(72, -24 * d * s));
      el.style.zIndex = String(20 - Math.round(a * 2));
      el.style.transform = 'translateX(' + (d * s * width * 0.76).toFixed(1) + 'px) translateZ(' + (60 - 130 * a).toFixed(1) + 'px) rotateY(' + turn.toFixed(2) + 'deg)';
      el.style.setProperty('--dim', Math.min(0.62, a * 0.2).toFixed(2));
    });
  }
  // The three words follow the category in the middle, once it stops moving past.
  function tell() {
    var i = near(goal); if (i === shown) { return; } shown = i;
    items.forEach(function (el, k) { el.tabIndex = k === i ? 0 : -1; if (k === i) { el.setAttribute('aria-current', 'true'); } else { el.removeAttribute('aria-current'); } });
    out.innerHTML = items[i].querySelector('.bw').innerHTML;   // our own words, written in this page
  }
  // By the clock, not by the frame: the same speed on a 60, a 120 and a struggling 20 frames a second.
  function tick(now) {
    var ms = last ? Math.min(100, now - last) : 16; last = now;
    var gap = goal - pos;
    if (Math.abs(gap) < 0.002) { pos = goal; frame = 0; last = 0; draw(); return; }
    pos += gap * (1 - Math.exp(-ms / 96)); draw(); frame = requestAnimationFrame(tick);
  }
  function go(to, focus) {
    goal = Math.round(to); tell();
    if (focus) { items[near(goal)].style.visibility = 'visible'; items[near(goal)].focus({ preventScroll: true }); }
    if (!frame) { frame = requestAnimationFrame(tick); }
  }
  // All covers load as soon as the shelf is close, so none comes round empty.
  var load = function () { items.forEach(function (el) { el.querySelector('img').loading = 'eager'; }); };
  if (window.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { load(); io.disconnect(); } }, { rootMargin: '600px' }); io.observe(shelf);
  } else { load(); }
  function measure() { width = items[0].offsetWidth || width; draw(); }

  shelf.classList.add('spin'); ctl.hidden = false;
  measure(); tell();
  addEventListener('resize', measure);
  document.getElementById('shprev').addEventListener('click', function () { go(goal - 1); });
  document.getElementById('shnext').addEventListener('click', function () { go(goal + 1); });
  shelf.addEventListener('keydown', function (e) {
    var step = e.key === 'ArrowRight' ? sign() : e.key === 'ArrowLeft' ? -sign() : 0;
    if (!step) { return; }
    e.preventDefault(); go(goal + step, true);
  });
  shelf.addEventListener('pointerdown', function (e) {
    if (e.button) { return; }
    start = { x: e.clientX, pos: pos, id: e.pointerId, moved: false, last: e.clientX, at: e.timeStamp, speed: 0 };
  });
  shelf.addEventListener('pointermove', function (e) {
    if (!start || e.pointerId !== start.id) { return; }
    var dx = e.clientX - start.x;
    if (!start.moved) {
      if (Math.abs(dx) < 7) { return; }
      start.moved = true; shelf.setPointerCapture(start.id); shelf.classList.add('drag'); cancelAnimationFrame(frame); frame = 0; last = 0;
    }
    var ms = Math.max(1, e.timeStamp - start.at); start.speed = (e.clientX - start.last) / ms; start.last = e.clientX; start.at = e.timeStamp;
    pos = start.pos - dx * sign() / (width * 0.76); goal = pos; draw(); tell();
  });
  function drop(e) {
    if (!start || e.pointerId !== start.id) { return; }
    var s = start; start = null; shelf.classList.remove('drag');
    if (!s.moved) { return; }
    // a flick carries on for a few boxes
    var far = e.type === 'pointerup' && e.timeStamp - s.at < 80 ? Math.max(-4, Math.min(4, s.speed * 2)) : 0;
    dragged = e.timeStamp; go(pos - far * sign());
  }
  var dragged = -1000;
  shelf.addEventListener('pointerup', drop); shelf.addEventListener('pointercancel', drop);
  shelf.addEventListener('dragstart', function (e) { e.preventDefault(); });
  shelf.addEventListener('click', function (e) {
    if (e.timeStamp - dragged < 60) { return; }   // the end of a drag, not a press
    var el = e.target.closest('.bk'); if (!el) { return; }
    var d = ((items.indexOf(el) - goal) % n + n) % n; if (d > n / 2) { d -= n; }
    go(goal + d);
  });
  // The language button turns the page around.
  function names() {
    var ar = document.documentElement.dir === 'rtl';
    shelf.setAttribute('aria-label', ar ? 'تصنيفات الكلمات' : 'Word categories');
    document.getElementById('shprev').setAttribute('aria-label', ar ? 'اللي قبله' : 'Previous');
    document.getElementById('shnext').setAttribute('aria-label', ar ? 'اللي بعده' : 'Next');
    draw();
  }
  names();
  new MutationObserver(names).observe(document.documentElement, { attributes: true, attributeFilter: ['dir'] });
})();
