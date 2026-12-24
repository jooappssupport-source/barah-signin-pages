// A puzzle made by a friend, read from the link after #. The cards look like the daily puzzle's.
(function () {
  'use strict';
  var X = window.belBox, $ = function (id) { return document.getElementById(id); }, t = function (ar, en) { return window.belText(ar, en); };
  var PEOPLE = [['منى', 'Mona', 1], ['كريم', 'Karim', 0], ['سارة', 'Sara', 1], ['عمر', 'Omar', 0], ['ليلى', 'Laila', 1], ['يوسف', 'Youssef', 0], ['هنا', 'Hana', 1], ['علي', 'Ali', 0]];
  var L = function (p) { return t(p[0], p[1]); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  addEventListener('hashchange', function () { location.reload(); });

  var code = location.hash.slice(1), P = X.read(code);
  var rude = P && [P.w, P.s, P.n].concat(P.c).some(function (x) { return X.rude(x) || X.outside(x); });
  if (!P || rude) {
    var no = function () {
      $('h').textContent = rude ? t('اللغز ده مش هيتفتح', "This puzzle won't open") : t('اللينك ناقص', 'The link is incomplete');
      $('ask').textContent = rude ? t('فيه كلام مش مسموح بيه هنا.', "It has words that aren't allowed here.") : t('اطلب من صاحبك يبعته تاني، أو اعمل لغز إنت.', 'Ask your friend to send it again, or make one yourself.');
    };
    $('after').hidden = false; $('share').hidden = true; $('mine').classList.add('gold'); document.addEventListener('bel-lang', no); no(); return;
  }

  var seed = 0; Array.from(code).forEach(function (c) { seed = (Math.imul(seed, 31) + c.charCodeAt(0)) | 0; });
  var roll = X.dice(seed), people = X.mix(PEOPLE.slice(), roll).slice(0, 4), spy = Math.floor(roll() * 4);
  var clues = X.mix(P.c.slice(), roll); clues.splice(spy, 0, P.s);
  var A = [], tries = 0, end = '', say = ['', '', false];   // end: 'got' (typed the word) or 'gave' (asked to see it)
  var found = function () { return A.indexOf(spy) >= 0; };
  var letters = X.same(P.w).replace(/ /g, '').length;

  function paint() {
    $('h').textContent = P.n ? t('لغز من ' + P.n, 'A puzzle from ' + P.n) : t('لغز من صاحبك', 'A puzzle from your friend');
    $('ask').textContent = t('٣ بيوصفوا نفس الكلمة، والرابع جاسوس مايعرفهاش. مين الجاسوس؟', "3 describe the same word. The 4th is a spy who doesn't know it. Who is the spy?");
    var list = $('who'); list.textContent = '';
    people.forEach(function (p, i) {
      var b = el('button', 'pc'), box = el('span', 'x'), li = el('li'), n = el('span', 'n'), av = el('span', 'av', L(p).charAt(0)), c = el('span', 'c', clues[i]);
      b.type = 'button'; b.dataset.i = i; av.setAttribute('aria-hidden', 'true'); c.dir = 'auto'; n.append(el('span', '', L(p))); box.append(n, c); b.append(av, box);
      if (i === spy && found()) { b.classList.add('spy'); n.append(el('span', 't', t('الجاسوس', 'Spy'))); }
      else if (A.indexOf(i) >= 0) { b.classList.add('no'); n.append(el('span', 't', t(p[2] ? 'عارفة الكلمة' : 'عارف الكلمة', 'Knows it'))); }
      else if (found()) { b.classList.add('off'); }
      b.disabled = found() || A.indexOf(i) >= 0; li.append(b); list.append(li);
    });
    $('say').textContent = t(say[0], say[1]); $('say').className = 'say' + (say[2] ? ' bad' : ''); $('say').hidden = !!end;
    $('words').hidden = !found() || !!end;
    var ar = String(letters).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; });
    $('g-hint').textContent = t(letters === 1 ? 'حرف واحد' : letters === 2 ? 'حرفين' : letters <= 10 ? ar + ' حروف' : ar + ' حرف', letters + (letters === 1 ? ' letter' : ' letters'));
    $('won').hidden = $('after').hidden = !end;
    if (end) {
      $('w1').textContent = t('الكلمة: ', 'The word: ') + P.w;
      $('sq').textContent = squares();
      $('w2').textContent = end === 'got' ? (A.length + tries === 1 ? t('من أول مرة! إنت جامد.', 'First try! Well done.') : t('كشفت الجاسوس وعرفت الكلمة.', 'You found the spy and the word.')) : t('كشفت الجاسوس، والكلمة المرة الجاية.', 'You found the spy. The word, next time.');
    }
    $('share').textContent = t('ابعت نتيجتك', 'Send your result');
  }
  function squares() { return '🕵️ ' + A.map(function (x) { return x === spy ? '🟩' : '🟥'; }).join('') + '  💬 ' + '🟥'.repeat(Math.min(tries, 8)) + (end === 'got' ? '🟩' : '⬜'); }
  function shake(e) { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); }
  function finish(how) { end = how; paint(); $('won').classList.add('rise'); $('won').focus({ preventScroll: true }); $('after').scrollIntoView({ block: 'nearest' }); }

  $('who').addEventListener('click', function (e) {
    var b = e.target.closest('.pc'); if (!b || b.disabled) { return; }
    var i = +b.dataset.i, p = people[i]; A.push(i);
    say = i === spy ? ['صح! ' + p[0] + (p[2] ? ' هي' : ' هو') + ' الجاسوس. والكلمة كانت إيه؟', 'Yes! ' + p[1] + ' is the spy. So what was the word?', false]
      : ['لأ، ' + p[0] + (p[2] ? ' عارفة' : ' عارف') + ' الكلمة. جرّب تاني.', 'No, ' + p[1] + ' knows the word. Try again.', true];
    paint();
    if (i === spy) { $('words').classList.add('rise'); $('words').scrollIntoView({ block: 'nearest' }); if (matchMedia('(pointer: fine)').matches) { $('g').focus({ preventScroll: true }); } }
    else { shake(document.querySelector('.pc[data-i="' + i + '"]')); var n = document.querySelector('.pc:not(:disabled)'); if (n) { n.focus({ preventScroll: true }); } }
  });
  $('guess').addEventListener('submit', function (e) {
    e.preventDefault(); var g = X.same($('g').value); if (!g) { $('g').focus(); return; }
    if (g === X.same(P.w) || g.replace(/ /g, '') === X.same(P.w).replace(/ /g, '')) { $('g').blur(); finish('got'); return; }
    tries += 1; say = ['لأ، مش «' + X.tidy($('g').value, 30) + '». اقرا التلميحات تاني.', 'Not "' + X.tidy($('g').value, 30) + '". Read the clues again.', true];
    paint(); shake($('g')); $('g').select();
  });
  $('give').addEventListener('click', function () { finish('gave'); });
  $('share').addEventListener('click', function () {
    var b = this, text = t('لغزك: ', 'Your puzzle: ') + squares();
    var copy = function () { navigator.clipboard.writeText(text).then(function () { b.textContent = t('اتنسخت، ابعتها لصاحبك', 'Copied, send it to your friend'); }, function () { b.textContent = squares(); }); clearTimeout(copy.t); copy.t = setTimeout(function () { b.textContent = t('ابعت نتيجتك', 'Send your result'); }, 2600); };
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') { copy(); } }); } else { copy(); }
  });
  document.addEventListener('bel-lang', paint);
  $('game').hidden = false; paint();
})();
