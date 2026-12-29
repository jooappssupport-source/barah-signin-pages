// Language follows ?lang=, then the saved choice, then the browser. The button switches it and
// reloads the game with the same language (the game reads ?lang= on the web).
(function () {
  var q = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem('bel-lang'); } catch (e) {}
  var lang = q || saved || ((navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en');
  if (lang !== 'en') { lang = 'ar'; }
  // The number in this file's own address changes with every version, so the game page is never an old saved copy.
  var stamp = (document.currentScript.src.split('?v=')[1] || '');
  // 2.19.9: an invite (?c=12345678) is passed on to the game, which joins that room.
  var c = new URLSearchParams(location.search).get('c') || '';
  var room = /^[0-9]{8}$/.test(c) ? '&c=' + c : '';
  // 2.19.19: a word pack from a link (?pack=<size>.<code>) goes to the game the same way.
  var w = new URLSearchParams(location.search).get('pack') || '';
  if (/^[1-9][0-9]{0,5}\.[A-Za-z0-9_-]{8,40000}$/.test(w)) { room += '&pack=' + w; }
  // 2.19.25: a way to play from a link (?mode=<id>) goes to the game the same way.
  var m = new URLSearchParams(location.search).get('mode') || '';
  if (/^[a-z]{3,16}$/.test(m)) { room += '&mode=' + m; }
  var frame = document.getElementById('game');
  function apply(l) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl';
    document.title = l === 'en' ? "Play Who's Out? in your browser" : 'العب برّه اللعبة في المتصفح';
    frame.title = l === 'en' ? "Who's Out?" : 'برّه اللعبة';
    // replace(): switching language must not add steps to the browser's Back button
    frame.contentWindow.location.replace(new URL('game/?lang=' + l + room + '&v=' + stamp, location.href).href);
  }
  apply(lang);
  document.getElementById('lang').addEventListener('click', function () {
    lang = lang === 'en' ? 'ar' : 'en';
    try { localStorage.setItem('bel-lang', lang); } catch (e) {}
    apply(lang);
  });
})();
