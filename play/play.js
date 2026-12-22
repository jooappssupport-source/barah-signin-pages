// Language follows ?lang=, then the saved choice, then the browser. The button switches it and
// reloads the game with the same language (the game reads ?lang= on the web).
(function () {
  var q = new URLSearchParams(location.search).get('lang');
  var saved = null;
  try { saved = localStorage.getItem('bel-lang'); } catch (e) {}
  var lang = q || saved || ((navigator.language || '').slice(0, 2) === 'ar' ? 'ar' : 'en');
  if (lang !== 'en') { lang = 'ar'; }
  function apply(l) {
    document.documentElement.lang = l;
    document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl';
  }
  apply(lang);
  // 2.19.9: an invite (?c=12345678) is passed on to the game, which joins that room.
  var c = new URLSearchParams(location.search).get('c') || '';
  var room = /^[0-9]{8}$/.test(c) ? '&c=' + c : '';
  var frame = document.getElementById('game');
  frame.src = 'game/?lang=' + lang + room;
  document.getElementById('lang').addEventListener('click', function () {
    lang = lang === 'en' ? 'ar' : 'en';
    try { localStorage.setItem('bel-lang', lang); } catch (e) {}
    apply(lang);
    frame.src = 'game/?lang=' + lang + room;
  });
})();
