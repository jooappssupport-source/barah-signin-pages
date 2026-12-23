// Google sends the browser here with ?s=<state from the game>&code=<one-time code>.
// This page only hands the code to the server under that state; the game swaps it for a login
// with a secret only the game knows, so the code is useless to anyone else.
(function () {
  'use strict';
  var URL_ = 'https://kchtszoleftzuchiqazw.supabase.co', KEY = 'sb_publishable_rf_Scfr2L5ih6bwLYrqbeg_5Pnj3ZP4';   // public by design
  var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1));
  var state = q.get('s'), code = q.get('code'), err = q.get('error_description') || h.get('error_description');
  var $ = function (id) { return document.getElementById(id); };
  var now = null;
  function show(kind, title, text, again) { now = [kind, title, text, again]; paint(); }
  function paint() {
    if (!now) { return; }
    var t = window.belText;
    $('t').className = now[0]; $('t').textContent = t(now[1][0], now[1][1]); $('m').textContent = t(now[2][0], now[2][1]);
    $('again').hidden = !now[3];
  }
  document.addEventListener('bel-lang', paint);
  var NOT = ['الدخول ماكملش', "Sign-in didn't finish"];
  function send() {
    show('', ['لحظة…', 'One moment…'], ['بندخّلك حسابك.', 'Signing you in.'], false);
    fetch(URL_ + '/rest/v1/rpc/put_oauth_code', { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_state: state, p_code: code }) })
      .then(function (r) {
        if (r.ok) { show('good', ['تم تسجيل الدخول', "You're signed in"], ['ارجع للعبة، هتلاقي نفسك جوه حسابك. تقدر تقفل الصفحة دي.', 'Go back to the game. You can close this page.'], false); }
        else { show('wrong', NOT, ['ارجع للعبة وجرّب تاني.', 'Go back to the game and try again.'], false); }
      }, function () { show('wrong', ['مفيش إنترنت', 'No connection'], ['اتأكد من النت واضغط «حاول تاني».', 'Check your internet and press "Try again".'], true); });
  }
  $('again').addEventListener('click', send);
  if (err || !state || !code) { show('wrong', NOT, ['ارجع للعبة وجرّب تاني.', 'Go back to the game and try again.'], false); }
  else { send(); }
  history.replaceState(null, '', location.pathname);   // don't leave the code in the address bar
})();
