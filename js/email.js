// Links in our emails end here (#access_token=…, #error=… or #message=…): says what happened, and lets the
// player set a new password when the link was for that. Nothing is stored.
(function () {
  'use strict';
  var URL_ = 'https://kchtszoleftzuchiqazw.supabase.co', KEY = 'sb_publishable_rf_Scfr2L5ih6bwLYrqbeg_5Pnj3ZP4';   // public by design
  var h = new URLSearchParams(location.hash.slice(1)), q = new URLSearchParams(location.search);
  var tok = h.get('access_token'), err = h.get('error_description') || q.get('error_description');
  history.replaceState(null, '', location.pathname);
  var $ = function (id) { return document.getElementById(id); };
  var t = function (p) { return window.belText(p[0], p[1]); }, now, note = null;
  function show(kind, title, text) { now = [kind, title, text]; paint(); }
  function say(kind, pair) { note = [kind, pair]; paint(); }
  function paint() {
    $('t').className = now[0]; $('t').textContent = t(now[1]); $('m').textContent = t(now[2]);
    if (note) { $('hint').className = 'hint ' + note[0]; $('hint').textContent = t(note[1]); }
    $('pw').setAttribute('aria-invalid', note && note[0] === 'bad' ? 'true' : 'false');
    $('show').textContent = $('pw').type === 'password' ? t(['إظهار', 'Show']) : t(['إخفاء', 'Hide']);
  }
  if (err) { show('wrong', ['اللينك انتهى أو اتستخدم', 'Link expired or already used'], ['ارجع للعبة واطلب كود جديد.', 'Go back to the game and ask for a new code.']); }
  else if (tok && h.get('type') === 'recovery') { $('form').hidden = false; show('', ['كلمة مرور جديدة', 'New password'], ['اكتبها هنا، وبعدها ادخل بيها في اللعبة.', 'Type it here, then use it in the game.']); }
  else if (h.get('message') && !tok) { show('', ['نص الطريق', 'Almost there'], ['افتح اللينك اللي وصل على بريدك التاني كمان، وبعدين ارجع للعبة.', 'Open the link sent to your other email too, then go back to the game.']); }
  else if (tok) { show('good', ['تم تأكيد بريدك', 'Email confirmed'], ['ارجع للعبة، هتكمّل لوحدها خلال ثواني.', 'Go back to the game. It goes on by itself in a few seconds.']); }
  else { show('', ['الصفحة دي للينكات البريد', 'This page is for email links'], ['افتح اللينك من الرسالة اللي وصلتك.', 'Open the link in the email we sent you.']); }
  document.addEventListener('bel-lang', paint);
  $('show').addEventListener('click', function () { $('pw').type = $('pw').type === 'password' ? 'text' : 'password'; paint(); });
  function live() { var n = 8 - $('pw').value.length; if (n > 0) { say('', ['٨ حروف أو أرقام على الأقل', '8 characters or more']); } else { say('ok', ['تمام، طولها كفاية', 'Good, long enough']); } }
  $('pw').addEventListener('input', live); live();
  var busy = false;
  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) { return; }
    if ($('pw').value.length < 8) { say('bad', ['قصيرة. اكتب ٨ حروف أو أرقام على الأقل', 'Too short. Use 8 characters or more']); $('pw').focus(); return; }
    busy = true; $('save').disabled = true;
    fetch(URL_ + '/auth/v1/user', { method: 'PUT', headers: { apikey: KEY, Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('pw').value }) })
      .then(function (r) {
        if (r.ok) { $('form').hidden = true; tok = null; show('good', ['اتغيّرت كلمة المرور', 'Password changed'], ['ارجع للعبة وادخل بكلمة المرور الجديدة.', 'Go back to the game and sign in with your new password.']); return; }
        return r.json().catch(function () { return {}; }).then(function (j) {
          var c = j.error_code || j.code || '';
          if (c === 'same_password') { say('bad', ['دي نفس كلمة المرور القديمة. اختار واحدة جديدة', 'That is your old password. Choose a new one']); }
          else if (c === 'weak_password') { say('bad', ['سهلة التخمين. اختار واحدة أصعب', 'Too easy to guess. Choose a stronger one']); }
          else if (r.status === 401 || r.status === 403) { say('bad', ['اللينك انتهى، اطلب واحد جديد من اللعبة', 'The link expired. Ask the game for a new one']); }
          else { say('bad', ['حصلت مشكلة. جرّب تاني بعد شوية', 'Something went wrong. Try again in a moment']); }
        });
      }, function () { say('bad', ['مفيش إنترنت. اتأكد من النت وجرّب تاني', 'No connection. Check your internet and try again']); })
      .then(function () { busy = false; $('save').disabled = false; });
  });
})();
