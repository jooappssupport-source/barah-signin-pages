// "Make a puzzle for a friend": the puzzle goes in the link itself, after #. Nothing is saved or sent from here.
(function () {
  'use strict';
  var X = window.belBox, URL_ = 'https://barah.joo-apps.com/puzzle/f/';
  var $ = function (id) { return document.getElementById(id); }, t = function (ar, en) { return window.belText(ar, en); };
  var F = ['w', 'c1', 'c2', 'c3', 's', 'n'], seen = {};
  var max = function (id) { return id === 'w' ? X.MAX.word : id === 'n' ? X.MAX.name : X.MAX.clue; };
  var val = function (id) { return X.tidy($(id).value, max(id)); };

  function wrong(id) {   // '' when the box is right, else what to do about it
    var v = val(id), me = X.same(v);
    if (id === 'n' && !v) { return ''; }
    if (!v) { return id === 'w' ? t('اكتب الكلمة', 'Type the word') : t('اكتب التلميح ده', 'Type this clue'); }
    if (!me) { return t('اكتب حروف، مش رموز بس', 'Use letters, not only signs'); }
    if (X.rude(v)) { return t('فيه كلمة مش لطيفة، غيّرها', "There's a rude word in it, change it"); }
    if (X.outside(v)) { return t('من غير لينكات ولا أرقام تليفون', 'No links or phone numbers'); }
    if (id === 'w' || id === 'n') { return ''; }
    var w = X.same(val('w'));
    if (w.length > 1 && (' ' + me + ' ').indexOf(' ' + w + ' ') >= 0) { return t('التلميح فيه الكلمة نفسها، كده اتكشفت', 'The clue has the word in it, that gives it away'); }
    var twin = F.slice(1, 5).some(function (o) { return o !== id && F.indexOf(o) < F.indexOf(id) && X.same(val(o)) === me; });
    return twin ? t('كتبت التلميح ده قبل كده', 'You already wrote this clue') : '';
  }
  function show(id) {
    var m = seen[id] ? wrong(id) : '';
    $(id).setAttribute('aria-invalid', m ? 'true' : 'false'); $('e-' + id).textContent = m; $(id).classList.toggle('ok', !m && !!val(id) && !wrong(id));
    return !m;
  }
  function paint() { F.forEach(show); $('try').hidden = !F.every(function (id) { return !wrong(id); }); if (!$('try').hidden) { $('try').href = '../f/' + tail(); } }
  function tail() { return '?lang=' + document.documentElement.lang + '#' + X.write({ w: val('w'), c: [val('c1'), val('c2'), val('c3')], s: val('s'), n: val('n'), l: document.documentElement.lang }); }
  function message() { return t('عملت لك لغز، مين الجاسوس؟', 'I made you a puzzle. Who is the spy?') + '\n' + URL_ + tail(); }
  function ready() {   // every box right? else go to the first wrong one
    F.forEach(function (id) { seen[id] = true; }); paint();
    var bad = F.filter(wrong)[0]; if (!bad) { return true; }
    $(bad).focus({ preventScroll: true }); $(bad).scrollIntoView({ block: 'center' }); return false;
  }
  F.forEach(function (id) {
    $(id).maxLength = max(id);
    $(id).addEventListener('input', paint);
    $(id).addEventListener('blur', function () { if (this.value) { this.value = val(id); seen[id] = true; paint(); } });
    $(id).addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); var n = F[F.indexOf(id) + 1]; if (n) { $(n).focus(); } else { $('wa').focus(); } } });
  });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); });
  $('wa').addEventListener('click', function (e) { if (!ready()) { e.preventDefault(); return; } this.href = 'https://wa.me/?text=' + encodeURIComponent(message()); });
  $('copy').addEventListener('click', function () {
    if (!ready()) { return; }
    var b = this, text = message();
    function flash(s) { b.textContent = s; clearTimeout(flash.t); flash.t = setTimeout(names, 2600); }
    navigator.clipboard.writeText(text).then(function () { flash(t('اتنسخ، ابعته لصاحبك', 'Copied, send it to your friend')); }, function () { $('link').hidden = false; $('link').value = text.split('\n').join(' '); $('link').select(); });
  });
  function names() { $('copy').textContent = t('انسخ الرابط', 'Copy the link'); }
  document.addEventListener('bel-lang', function () { names(); paint(); });
  names(); $('form').hidden = false; paint();
})();
