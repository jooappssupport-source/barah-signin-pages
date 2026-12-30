// The daily puzzle: three friends describe one word, the spy describes another. Find the spy, then the word.
// A new one every day at midnight in Cairo. The result stays in this browser only (bel-puzzle).
// Used by puzzle/ and, from 2.19.28, by the home page, where every id starts with pz-. Both share one saved result.
(function () {
  'use strict';
  var FIRST = Date.UTC(2026, 11, 25), DAY = 864e5, KEY = 'bel-puzzle', URL_ = 'https://barah.joo-apps.com/puzzle/';
  var HOME = !!document.getElementById('pz-game'), PRE = HOME ? 'pz-' : '';
  var $ = function (id) { return document.getElementById(PRE + id); };
  var t = function (ar, en) { return document.documentElement.lang === 'en' ? en : ar; };
  var num = function (n) { return t(String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }), String(n)); };
  var PEOPLE = [['منى', 'Mona', 1], ['كريم', 'Karim', 0], ['سارة', 'Sara', 1], ['عمر', 'Omar', 0], ['ليلى', 'Laila', 1], ['يوسف', 'Youssef', 0], ['هنا', 'Hana', 1], ['علي', 'Ali', 0]];

  function cairo() {   // today's date and the minutes left in it, in Cairo
    var p = {};
    new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Cairo', hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = +x.value; });
    return { ms: Date.UTC(p.year, p.month - 1, p.day), left: 1440 - p.hour * 60 - p.minute };
  }
  function dice(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  function mix(list, roll) { for (var i = list.length - 1; i > 0; i -= 1) { var j = Math.floor(roll() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; }
  function read(i) {   // the days file is scrambled, so tomorrow's answer isn't seen by accident
    var raw = atob(window.PUZZLES[i]), roll = dice(7919 * (i + 1)), b = new Uint8Array(raw.length);
    for (var k = 0; k < raw.length; k += 1) { b[k] = raw.charCodeAt(k) ^ Math.floor(roll() * 256); }
    return JSON.parse(new TextDecoder().decode(b));
  }

  var today, day, old, P, people, spy, clues, words, right, save = {}, A, B;   // A and B: what was tapped, in order
  function start() {   // today's puzzle, or the one in ?d= on the puzzle page
    today = Math.max(1, Math.round((cairo().ms - FIRST) / DAY) + 1);
    var asked = HOME ? today : +(new URLSearchParams(location.search).get('d') || today);
    day = asked >= 1 && asked < today && asked % 1 === 0 ? asked : today; old = day !== today;
    P = read((day - 1) % window.PUZZLES.length);
    var roll = dice(day * 104729);
    people = mix(PEOPLE.slice(), roll).slice(0, 4); spy = Math.floor(roll() * 4);
    clues = mix(P.c.slice(), roll); clues.splice(spy, 0, P.s);
    words = mix([[P.w, 1], [P.t, 0], [P.x, 0], [P.y, 0]], roll);
    right = words.findIndex(function (w) { return w[1]; });
    try { save = JSON.parse(localStorage.getItem(KEY)) || save; } catch (e) {}
    readAll();
    var now = !old && save.day === day && Array.isArray(save.a) && Array.isArray(save.b) ? save : { a: [], b: [] };
    A = now.a; B = now.b;
    say = foundSpy() && !done() ? ['والكلمة كانت إيه؟', 'So what was the word?', false] : ['', '', false];
  }
  var L = function (pair) { return t(pair[0], pair[1]); };
  var foundSpy = function () { return A.indexOf(spy) >= 0; };
  var done = function () { return B.indexOf(right) >= 0; };
  // 2.19.29: which days were solved (2) or only tried (1), for the calendar. It never touches the streak.
  var ALL = 'bel-puzzle-all', all = {};
  function readAll() {
    try { all = JSON.parse(localStorage.getItem(ALL)) || {}; } catch (e) { all = {}; }
    for (var d = (save.last || 0); d > 0 && d > (save.last || 0) - (save.streak || 0); d -= 1) { all[d] = 2; }   // days from before the calendar
    if (save.day && save.day !== save.last && save.a && save.a.length) { all[save.day] = all[save.day] || 1; }
  }
  function note() {
    var v = done() ? 2 : 1; if ((all[day] || 0) >= v) { return; }
    all[day] = v; try { localStorage.setItem(ALL, JSON.stringify(all)); } catch (e) {}
  }
  function keep() {
    note();
    if (old) { return; }
    var s = { day: day, a: A, b: B, streak: save.streak || 0, last: save.last || 0 };
    if (done() && s.last !== day) { s.streak = s.last === day - 1 ? s.streak + 1 : 1; s.last = day; }
    save = s; try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  }

  var say = ['', '', false];   // the line under the cards: Arabic, English, is it a "no"
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) { e.className = cls; } if (text !== undefined) { e.textContent = text; } return e; }
  function paint() {
    $('day').textContent = t('رقم ', 'No. ') + num(day) + (old ? t(' (قديم)', ' (past)') : '');
    var list = $('who'); list.textContent = '';
    people.forEach(function (p, i) {
      var b = el('button', 'pc'), box = el('span'), li = el('li');
      b.type = 'button'; b.dataset.i = i;
      var av = el('span', 'av', L(p).charAt(0)); av.setAttribute('aria-hidden', 'true'); b.append(av);
      var n = el('span', 'n'); n.append(el('span', '', L(p))); box.className = 'x'; box.append(n, el('span', 'c', L(clues[i]))); b.append(box);
      if (i === spy && foundSpy()) { b.classList.add('spy'); n.append(el('span', 't', t('الجاسوس', 'Spy'))); }
      else if (A.indexOf(i) >= 0) { b.classList.add('no'); n.append(el('span', 't', t(p[2] ? 'عارفة الكلمة' : 'عارف الكلمة', 'Knows it'))); }
      else if (foundSpy()) { b.classList.add('off'); }
      b.disabled = foundSpy() || A.indexOf(i) >= 0;
      li.append(b); list.append(li);
    });
    $('say').textContent = t(say[0], say[1]); $('say').className = 'say' + (say[2] ? ' bad' : ''); $('say').hidden = done();
    $('words').hidden = !foundSpy() || done();
    var ws = $('ws'); ws.textContent = '';
    words.forEach(function (w, i) { var b = el('button', 'btn' + (B.indexOf(i) >= 0 ? ' no' : ''), L(w[0])); b.type = 'button'; b.dataset.i = i; b.disabled = B.indexOf(i) >= 0; ws.append(b); });
    $('won').hidden = $('after').hidden = !done();
    if (done()) {
      var s = people[spy];
      $('w1').textContent = t('الكلمة: ', 'The word: ') + L(P.w);
      $('w2').textContent = t((s[2] ? s[0] + ' هي الجاسوس، وكانت فاكراها «' : s[0] + ' هو الجاسوس، وكان فاكرها «') + P.t[0] + '».', s[1] + ' was the spy, and thought it was "' + P.t[1] + '".');
      $('sq').textContent = squares();
      var k = !old && save.last === day ? save.streak : 0; $('st').hidden = k < 2;
      $('st').textContent = t(k === 2 ? 'يومين ورا بعض!' : k <= 10 ? num(k) + ' أيام ورا بعض!' : num(k) + ' يوم ورا بعض!', k + ' days in a row!');
    }
    if (!HOME) { $('yes').hidden = day <= 1; $('yes').href = '?d=' + (day - 1); $('back').hidden = !old; calendar(); }
    time();
  }
  // The calendar: one month at a time, weeks start on Saturday. Days that haven't come can't be opened.
  var month = null, WEEK = [['س', 'Sa'], ['ح', 'Su'], ['ن', 'Mo'], ['ت', 'Tu'], ['ر', 'We'], ['خ', 'Th'], ['ج', 'Fr']];
  function calendar() {
    var at = new Date(FIRST + (day - 1) * DAY), now = new Date(FIRST + (today - 1) * DAY), low = new Date(FIRST);
    if (!month) { month = [at.getUTCFullYear(), at.getUTCMonth()]; }
    var first = Date.UTC(month[0], month[1], 1), many = new Date(Date.UTC(month[0], month[1] + 1, 0)).getUTCDate(), g = $('days'), won = 0, k;
    $('mon').textContent = new Intl.DateTimeFormat(t('ar-EG', 'en-GB'), { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(first);
    $('old').disabled = month[0] * 12 + month[1] <= low.getUTCFullYear() * 12 + low.getUTCMonth();
    $('new').disabled = month[0] * 12 + month[1] >= now.getUTCFullYear() * 12 + now.getUTCMonth();
    g.textContent = '';
    WEEK.forEach(function (w) { var h = el('span', 'wd', L(w)); h.setAttribute('aria-hidden', 'true'); g.append(h); });
    for (k = (new Date(first).getUTCDay() + 1) % 7; k > 0; k -= 1) { g.append(el('span')); }
    for (k = 1; k <= many; k += 1) {
      var n = Math.round((first - FIRST) / DAY) + k, open = n >= 1 && n <= today, st = all[n] || 0;
      var c = el(open ? 'a' : 'span', 'dy' + (open ? [' wait', ' try', ' yes'][st] : ' shut') + (n === day ? ' here' : ''));
      c.append(el('span', '', num(k)));
      if (open) {
        c.href = n === today ? './' : '?d=' + n; if (n === day) { c.setAttribute('aria-current', 'date'); }
        c.setAttribute('aria-label', new Intl.DateTimeFormat(t('ar-EG', 'en-GB'), { timeZone: 'UTC', day: 'numeric', month: 'long' }).format(first + (k - 1) * DAY) + t('، ', ', ') + [t('مستنيك', 'waiting'), t('جرّبته', 'tried'), t('حلّيته', 'solved')][st]);
        if (st) { var m = el('i', '', st === 2 ? '✓' : '•'); m.setAttribute('aria-hidden', 'true'); c.append(m); }
      }
      g.append(c);
    }
    for (k = 1; k <= today; k += 1) { if (all[k] === 2) { won += 1; } }
    $('sum').textContent = t('حلّيت ' + num(won) + ' من ' + num(today), 'Solved ' + won + ' of ' + today);
  }
  function turn(d) { var m = month[0] * 12 + month[1] + d; month = [Math.floor(m / 12), m % 12]; calendar(); }

  function row(a, ok) { return a.map(function (x) { return x === ok ? '🟩' : '🟥'; }).join(''); }
  function squares() { return '🕵️ ' + row(A, spy) + '  💬 ' + row(B, right); }
  function time() {
    var m = cairo().left, h = Math.floor(m / 60);
    $('next').textContent = old ? '' : h >= 1
      ? t('اللغز الجديد بعد ' + (h === 1 ? 'ساعة' : h === 2 ? 'ساعتين' : h <= 10 ? num(h) + ' ساعات' : num(h) + ' ساعة'), 'New puzzle in ' + h + (h === 1 ? ' hour' : ' hours'))
      : t('اللغز الجديد بعد أقل من ساعة', 'New puzzle in less than an hour');
  }
  function shake(sel) { var e = document.querySelector(sel); if (e) { e.classList.add('shake'); } }

  $('who').addEventListener('click', function (e) {
    var b = e.target.closest('.pc'); if (!b || b.disabled) { return; }
    var i = +b.dataset.i, p = people[i]; A.push(i);
    if (i === spy) { say = ['صح! ' + p[0] + (p[2] ? ' هي' : ' هو') + ' الجاسوس. والكلمة كانت إيه؟', 'Yes! ' + p[1] + ' is the spy. So what was the word?', false]; }
    else { say = ['لأ، ' + p[0] + (p[2] ? ' عارفة' : ' عارف') + ' الكلمة. جرّب تاني.', 'No, ' + p[1] + ' knows the word. Try again.', true]; }
    keep(); paint();
    if (i === spy) { $('words').classList.add('rise'); $('ws').firstElementChild.focus({ preventScroll: true }); $('words').scrollIntoView({ block: 'nearest' }); }
    else { shake('.pc[data-i="' + i + '"]'); var n = document.querySelector('.pc:not(:disabled)'); if (n) { n.focus({ preventScroll: true }); } }
  });
  $('ws').addEventListener('click', function (e) {
    var b = e.target.closest('.btn'); if (!b || b.disabled) { return; }
    var i = +b.dataset.i; B.push(i);
    say = i === right ? ['', '', false] : ['لأ، مش «' + words[i][0][0] + '». اقرا الكلام تاني.', 'Not "' + words[i][0][1] + '". Read the clues again.', true];
    keep(); paint();
    if (i === right) { $('won').classList.add('rise'); $('won').focus({ preventScroll: true }); $('after').scrollIntoView({ block: 'nearest' }); }
    else { shake('#' + PRE + 'ws [data-i="' + i + '"]'); var n = document.querySelector('#' + PRE + 'ws .btn:not(:disabled)'); if (n) { n.focus({ preventScroll: true }); } }
  });
  if (!HOME) {
    $('old').addEventListener('click', function () { turn(-1); if (this.disabled) { $('new').focus(); } });
    $('new').addEventListener('click', function () { turn(1); if (this.disabled) { $('old').focus(); } });
  }
  $('share').addEventListener('click', function () {
    var b = this, link = URL_ + (old ? '?d=' + day : '');
    var text = t('لغز برّه اللعبة رقم ', "Who's Out? puzzle no. ") + num(day) + '\n' + squares() + '\n' + t('تعرف تطلّع الجاسوس؟', 'Can you find the spy?') + '\n' + link;
    var copy = function () {
      navigator.clipboard.writeText(text).then(function () { flash(t('اتنسخت، ابعتها لأصحابك', 'Copied, send it to your friends')); }, function () { flash(link); });
    };
    function flash(s) { b.textContent = s; clearTimeout(flash.t); flash.t = setTimeout(function () { b.textContent = t('شارك النتيجة', 'Share the result'); }, 2600); }
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ text: text }).catch(function (e) { if (!e || e.name !== 'AbortError') { copy(); } }); }
    else { copy(); }
  });
  document.addEventListener('bel-lang', function () { $('share').textContent = t('شارك النتيجة', 'Share the result'); paint(); });
  // left open overnight: show the new puzzle on return, in place, so nothing typed elsewhere on the page is lost
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !old && Math.round((cairo().ms - FIRST) / DAY) + 1 > today) { month = null; start(); paint(); } else { time(); } });
  setInterval(time, 60000);
  start();
  $('share').textContent = t('شارك النتيجة', 'Share the result');
  $('game').hidden = false; paint();
})();
