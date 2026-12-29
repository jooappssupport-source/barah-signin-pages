// The invite page: shows the room code and opens the game in the browser with it.
// With the app installed, Android opens the room by itself and this page is never seen.
(function () {
  'use strict';
  // A word pack (2.19.19): ?pack=<size>.<code> opens in the app; without it, the pack page takes over.
  var pack = new URLSearchParams(location.search).get('pack') || '';
  if (/^[1-9][0-9]{0,5}\.[A-Za-z0-9_-]{8,40000}$/.test(pack)) { location.replace('pack/?app=no#' + pack); return; }
  // A way to play (2.19.25): ?mode=<id> opens in the app; without it, the game opens in the browser with it.
  var mode = new URLSearchParams(location.search).get('mode') || '';
  if (/^[a-z]{3,16}$/.test(mode)) { location.replace('play/?mode=' + mode); return; }
  var STORE_URL = /Android/i.test(navigator.userAgent) ? './#android' : '';   // the Android download ('' hides the button)
  var $ = function (id) { return document.getElementById(id); };
  var tidy = function (s) { return String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '').slice(0, 8); };
  var code = tidy(new URLSearchParams(location.search).get('c') || '');
  function paint() {
    var good = code.length === 8;
    $('have').hidden = !good; $('ask').hidden = good;
    if (!good) { return; }
    $('c').textContent = code.slice(0, 4) + ' ' + code.slice(4);
    $('c').setAttribute('aria-label', code.split('').join(' '));
    $('play').href = 'play/?c=' + code;
    // The game notices this text on the clipboard and offers to join the room.
    $('copy').dataset.copy = 'تعال العب معي «برّه اللعبة» أونلاين! افتح اللعبة > أونلاين > ادخل بالكود: ' + code;
  }
  function hint(bad) {
    var n = 8 - $('code').value.length;
    $('hint').className = 'hint' + (bad ? ' bad' : n === 0 ? ' ok' : '');
    $('code').setAttribute('aria-invalid', bad ? 'true' : 'false');
    $('hint').textContent = n === 0 ? window.belText('تمام', 'Good') : window.belText('الكود ٨ أرقام، المضيف عنده الكود', 'The code has 8 digits. The host has it.');
  }
  $('code').addEventListener('input', function () { this.value = tidy(this.value); hint(false); });
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    if ($('code').value.length < 8) { hint(true); $('code').focus(); return; }
    code = $('code').value; history.replaceState(null, '', '?c=' + code); paint(); $('play').focus();
  });
  document.addEventListener('bel-lang', function () { hint(false); });
  if (STORE_URL) { $('get').href = STORE_URL; $('get').hidden = false; }
  hint(false); paint();
})();
