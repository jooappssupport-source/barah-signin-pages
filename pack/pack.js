// A word pack from a friend, read from the link after #: <size>.<the app's pack code as base64url>.
// The words themselves are never written on the page.
(function () {
  'use strict';
  var X = window.belBox, SITE = 'https://barah.joo-apps.com/', APP = 'com.JooApps.Barah_El_Le3ba';
  var $ = function (id) { return document.getElementById(id); }, t = function (ar, en) { return window.belText(ar, en); };
  var num = function (n) { return t(String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }), String(n)); };
  var code = location.hash.slice(1), m = /^([1-9][0-9]{0,5})\.([A-Za-z0-9_-]{8,40000})$/.exec(code), P = null, state = 'wait';
  var android = /Android/i.test(navigator.userAgent), missing = new URLSearchParams(location.search).get('app') === 'no';
  addEventListener('hashchange', function () { location.reload(); });

  function open() {   // the pack inside the code; stops at the size the game accepts
    var size = Math.min(+m[1], 200000), out = new Uint8Array(size), at = 0;
    var r = new Blob([X.bytes(m[2])]).stream().pipeThrough(new DecompressionStream('deflate')).getReader();
    return r.read().then(function step(x) {
      if (x.done) { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(out.subarray(0, at))); }
      if (at + x.value.length > size) { r.cancel().catch(function () {}); throw new Error('size'); }
      out.set(x.value, at); at += x.value.length; return r.read().then(step);
    });
  }
  function paint() {
    var ok = state === 'ok' || state === 'blind';
    $('box').hidden = state === 'wait'; $('acts').hidden = !ok; $('grid').hidden = state !== 'ok'; $('shut').hidden = state !== 'ok'; $('home').hidden = ok;
    if (state === 'bad') {
      $('h').textContent = t('اللينك ناقص', 'The link is incomplete');
      $('sub').textContent = t('اطلب من صاحبك يبعت الحزمة تاني.', 'Ask your friend to send the pack again.'); return;
    }
    if (state === 'blind') { $('h').textContent = t('حزمة كلمات من صاحبك', 'A word pack from your friend'); $('sub').textContent = t('افتحها وضيفها لكلماتك', 'Open it and add it to your words'); }
    if (state === 'ok') {
      var c = P.count, n = num(c);
      $('h').textContent = P.name ? t('حزمة «' + P.name + '»', 'Word pack "' + P.name + '"') : t('حزمة كلمات من صاحبك', 'A word pack from your friend');
      $('sub').textContent = t(c <= 10 ? n + ' كلمات' : n + ' كلمة', c + ' words') + (P.by ? t('، من ' + P.by, ', from ' + P.by) : '');
      if (!$('grid').childElementCount) { for (var i = 0; i < Math.min(9, c); i += 1) { $('grid').append(document.createElement('li')); } }
      Array.from($('grid').children).forEach(function (x) { x.textContent = t('؟؟؟', '???'); });
    }
    $('app').hidden = !android || missing; $('web').className = 'btn' + ($('app').hidden ? ' gold' : '');
    $('note').textContent = missing ? t('اللعبة مش على الموبايل ده. العب بالحزمة من المتصفح، من غير تنزيل.', "The game isn't on this phone. Play with the pack in the browser, no download.") : t('بتتضاف لكلماتك بضغطة', 'One tap adds it to your words');
  }
  function show(s) { state = s; paint(); }
  document.addEventListener('bel-lang', paint);
  if (!m) { show('bad'); return; }
  $('web').href = '../play/?pack=' + code;
  // Android: straight to the game, and back here when it isn't installed.
  $('app').href = 'intent://' + SITE.slice(8) + 'join.html?pack=' + code + '#Intent;scheme=https;package=' + APP + ';S.browser_fallback_url=' + encodeURIComponent(SITE + 'join.html?pack=' + code) + ';end';
  $('copy').dataset.copy = 'BEL2:' + m[1] + ':' + m[2].replace(/-/g, '+').replace(/_/g, '/') + '==='.slice(0, (4 - m[2].length % 4) % 4);
  if (typeof DecompressionStream === 'undefined') { show('blind'); return; }   // an older browser can still pass it on
  open().then(function (d) {
    var words = d && Array.isArray(d.w) ? d.w.filter(function (w) { return typeof w === 'string' && w.trim(); }) : [];
    if (!d || typeof d.n !== 'string' || words.length < 1 || words.length > 200) { throw new Error('pack'); }
    var line = function (s) { s = typeof s === 'string' ? X.tidy(s, 24) : ''; return s && !X.rude(s) && !X.outside(s) ? s : ''; };
    P = { name: line(d.n), by: line(d.by), count: words.length }; show('ok');
  }).catch(function () { show('bad'); });
})();
