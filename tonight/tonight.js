// Three answers, one way to play. The names, sentences and player numbers come from the game (modes.js).
(function () {
  'use strict';
  var M = window.BEL_MODES, SITE = 'barah.joo-apps.com/', APP = 'com.JooApps.Barah_El_Le3ba';
  var $ = function (id) { return document.getElementById(id); }, t = function (ar, en) { return window.belText(ar, en); };
  var num = function (n) { return t(String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }), String(n)); };
  var android = /Android/i.test(navigator.userAgent), at = 0, last = '';
  // Best first. A way to play that needs more people than you are is skipped.
  var BEST = window.BEL_BEST;
  function picked(k) { var x = document.querySelector('input[name=' + k + ']:checked'); return x ? x.value : ''; }
  function list(n, who, how) {
    var all = (n >= 8 ? BEST[who + '-' + how + '-8'] || [] : []).concat(BEST[who + '-' + how]);
    return all.filter(function (id, i) { return M[id] && M[id].min <= n && all.indexOf(id) === i; });
  }
  function paint(moved) {
    var a = [picked('n'), picked('who'), picked('how')], have = a.filter(Boolean).length, done = have === 3;
    $('wait').hidden = done; $('got').hidden = !done; $('ans').classList.toggle('on', done);
    Array.from($('dots').children).forEach(function (d, i) { d.className = i < have ? 'f' : ''; });
    $('left').textContent = [t('جاوبوا على ٣ أسئلة وهتظهر هنا', 'Answer the 3 questions and it shows here'), t('فاضل سؤالين', '2 questions left'), t('فاضل سؤال واحد', '1 question left'), ''][have];
    if (!done) { return; }
    var key = a.join(); if (key !== last) { at = 0; last = key; }
    var ids = list(+a[0], a[1], a[2]), id = ids[at % ids.length], other = ids[(at + 1) % ids.length], m = M[id];
    $('pic').src = 'pics/' + id + '.svg';
    $('t').textContent = t(m.ar, m.en); $('d').textContent = t(m.dar, m.den) + '.';
    $('n').textContent = t('من ' + num(m.min) + ' لاعبين', 'From ' + m.min + ' players');
    $('web').href = '../play/?mode=' + id;
    // Android: straight to the game, and to the browser version when it isn't installed.
    $('app').hidden = !android; $('web').className = 'btn' + (android ? '' : ' gold');
    $('app').href = 'intent://' + SITE + 'join.html?mode=' + id + '#Intent;scheme=https;package=' + APP + ';S.browser_fallback_url=' + encodeURIComponent('https://' + SITE + 'play/?mode=' + id) + ';end';
    $('other').hidden = ids.length < 2;
    if (ids.length > 1) { $('other').textContent = t('مش عاجباكم؟ جرّبوا «' + M[other].ar + '»', 'Not for you? Try "' + M[other].en + '"'); }
    if (moved) {
      $('ans').classList.remove('pop'); void $('ans').offsetWidth; $('ans').classList.add('pop');
      if ($('ans').getBoundingClientRect().bottom > innerHeight) { $('ans').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }
    }
  }
  document.querySelectorAll('.opts input').forEach(function (x) { x.addEventListener('change', function () { paint(true); }); });
  $('other').addEventListener('click', function () { at += 1; paint(true); });
  document.addEventListener('bel-lang', function () { paint(false); });
  paint(false);   // the browser may have kept the answers when coming back
})();
