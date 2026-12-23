// Shared by the small pages: language button, reading line, smooth jumps, copy buttons.
(function () {
  'use strict';
  var root = document.documentElement, saved = null;
  var q = new URLSearchParams(location.search).get('lang');
  try { saved = localStorage.getItem('bel-lang'); } catch (e) {}
  var lang = q || saved || ((navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en');
  function set(l) {
    lang = l === 'en' ? 'en' : 'ar'; root.lang = lang; root.dir = lang === 'en' ? 'ltr' : 'rtl';
    var t = document.body.dataset[lang + 'Title']; if (t) { document.title = t; }
    document.dispatchEvent(new CustomEvent('bel-lang', { detail: lang }));
  }
  window.belText = function (ar, en) { return lang === 'en' ? en : ar; };
  set(lang);
  document.getElementById('lang').addEventListener('click', function () {
    var to = lang === 'en' ? 'ar' : 'en';
    try { localStorage.setItem('bel-lang', to); } catch (e) {}
    set(to); line();
  });
  var bar = document.querySelector('.prgs');
  function line() { var max = root.scrollHeight - innerHeight; if (bar) { bar.style.transform = 'scaleX(' + (max > 400 ? Math.min(1, scrollY / max) : 0) + ')'; } }
  addEventListener('scroll', line, { passive: true }); addEventListener('resize', line); line();

  // Same glide as the home page (the user's system may have CSS smooth scrolling off).
  var run = 0;
  function stop() { cancelAnimationFrame(run); }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (n) { addEventListener(n, stop, { passive: true }); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip') || e.ctrlKey || e.metaKey || e.shiftKey) { return; }
    var el = document.getElementById(a.getAttribute('href').slice(1)); if (!el) { return; }
    e.preventDefault(); stop(); history.replaceState(null, '', a.hash);
    var from = scrollY, t0 = performance.now(), to = Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - 82, root.scrollHeight - innerHeight));
    run = requestAnimationFrame(function tick(now) {
      var p = Math.min(1, Math.max(0, (now - t0) / 650)), k = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      scrollTo({ top: from + (to - from) * k, behavior: 'instant' });
      if (p < 1) { run = requestAnimationFrame(tick); } else { el.tabIndex = -1; el.focus({ preventScroll: true }); }
    });
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b || b.dataset.busy) { return; }
    var old = b.innerHTML;
    function show(text) { b.dataset.busy = '1'; b.textContent = text; setTimeout(function () { b.innerHTML = old; delete b.dataset.busy; }, 2400); }
    navigator.clipboard.writeText(b.dataset.copy).then(function () { show(window.belText('اتنسخ', 'Copied')); }, function () { show(b.dataset.copy); });
  });
})();
