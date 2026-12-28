// The game on the TV: type the room's code, and everyone sees who's asking and the time.
// It reads two things from the server, tv_open and tv_view, and neither ever holds a role or the word
// of a running round. Names and answers are written by players: always textContent, never HTML.
// Old TV browsers run this, so it keeps to plain JavaScript.
(function () {
  'use strict';
  var API = 'https://kchtszoleftzuchiqazw.supabase.co';
  var KEY = 'sb_publishable_rf_Scfr2L5ih6bwLYrqbeg_5Pnj3ZP4';
  var COLOURS = ['#F5B942', '#6CB8FF', '#B38CFF', '#3DDC97', '#FF8A65', '#4DD0E1', '#FF7BAC', '#C5E063', '#FFA726', '#7C9CFF', '#E57373', '#80CBC4'];
  var PENS = ['#f4ecd8', '#e45b5b', '#f2c14e', '#5bc0a0', '#6aa7ff', '#b98cff'];
  var $ = function (id) { return document.getElementById(id); };
  var T = function (ar, en) { return window.belText(ar, en); };
  var key = null, code = '', state = null, version = null, offset = 0, misses = 0, timer = 0;
  var strokes = [], lastStroke = 0, drawing = '', wake = null;

  function num(n) { return T(String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(d); }), String(n)); }
  function tidy(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/\D/g, '').slice(0, 8);
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text !== undefined) { e.textContent = text; }
    for (var i = 3; i < arguments.length; i++) { if (arguments[i]) { e.appendChild(arguments[i]); } }
    return e;
  }
  function name(text, cls, tag) { var e = el(tag || 'span', cls, text); e.dir = 'auto'; return e; }
  function call(fn, args) {
    return fetch(API + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) }).then(function (r) {
      if (r.status === 404) { return { error: 'not_yet' }; }   // the server doesn't know this page yet
      if (!r.ok) { throw new Error(String(r.status)); }
      return r.json();
    });
  }
  function why(e) {
    return {
      room_not_found: T('مفيش غرفة مفتوحة بالكود ده. راجع الكود من موبايل المضيف.', 'No open room has this code. Check it on the host\'s phone.'),
      need_password: T('الغرفة دي بكلمة سر. اكتبها هنا.', 'This room has a password. Type it here.'),
      wrong_password: T('كلمة السر مش صح.', 'Wrong password.'),
      tv_closed: T('المضيف قفل العرض على التلفزيون.', 'The host has turned the TV off for this room.'),
      too_many_tvs: T('الغرفة معروضة على ٥ شاشات خلاص.', 'This room is already on 5 screens.'),
      rate_limited: T('محاولات كتير النهارده. جرّب بكرة.', 'Too many tries today. Try again tomorrow.'),
      not_yet: T('العرض على التلفزيون لسه مش متاح. جرّب بعد التحديث الجاي.', 'The TV page isn\'t open yet. Try after the next update.'),
      net: T('مفيش اتصال بالإنترنت. جرّب تاني.', 'No connection. Try again.')
    }[e] || T('حصلت مشكلة. جرّب تاني.', 'Something went wrong. Try again.');
  }
  function hint(text, bad) { $('hint').textContent = text; $('hint').className = 'hint' + (bad ? ' bad' : ''); }

  // ---------------------------------------------------------------- opening a room
  function open(quiet) {
    $('go').disabled = true;
    return call('tv_open', { p_code: code, p_password: $('pass').value }).then(function (r) {
      $('go').disabled = false;
      if (r.error) {
        if (r.error === 'need_password' || r.error === 'wrong_password') { $('pw').hidden = false; $('pass').focus(); }
        hint(why(r.error), r.error !== 'need_password');
        return;
      }
      begin(r.key);
    }, function () { $('go').disabled = false; if (!quiet) { hint(why('net'), true); } });
  }
  function begin(k) {
    key = k; version = null; state = null; strokes = []; lastStroke = 0; misses = 0;
    try { sessionStorage.setItem('bel-tv', k); } catch (e) {}
    hint('');
    poll();
  }
  function leave(e) {
    key = null; state = null; clearTimeout(timer);
    try { sessionStorage.removeItem('bel-tv'); } catch (x) {}
    document.documentElement.classList.remove('on'); $('tv').hidden = true;
    hint(e ? why(e) : '', !!e);
    if (wake) { try { wake.release(); } catch (x) {} wake = null; }
  }
  function poll() {
    clearTimeout(timer);
    var asked = key;
    call('tv_view', { p_key: key, p_version: version, p_stroke: lastStroke }).then(function (r) {
      if (asked !== key) { return; }
      if (r.error) { leave(r.error === 'room_not_found' ? 'ended' : r.error); if (r.error === 'room_not_found') { hint(T('الغرفة دي اتقفلت.', 'This room has closed.'), true); } return; }
      misses = 0; $('lost').hidden = true;
      offset = r.server_now - Date.now() / 1000;
      take(r);
      timer = setTimeout(poll, document.hidden ? 6000 : 2000);
    }, function () {
      if (asked !== key) { return; }
      misses++;
      if (misses > 1) { $('lost').hidden = false; }
      timer = setTimeout(poll, Math.min(15000, 2000 * misses));
    });
  }
  function take(r) {
    if (r.phase) {
      var turn = r.round + ':' + r.q_index;
      if (turn !== drawing) { drawing = turn; strokes = []; lastStroke = 0; }
      state = r; version = r.version;
    }
    var fresh = false;
    (r.strokes || []).forEach(function (s) {
      if (s.id <= lastStroke) { return; }
      lastStroke = s.id; fresh = true;
      if (s.d && s.d.clear) { strokes = []; } else if (s.d && Array.isArray(s.d.p)) { strokes.push(s.d); }
    });
    if (r.phase) { show(); } else if (fresh) { paint(); }
  }

  // The questions of "Three emoji", the same list and order as online/EmojiAnswer.gd in the game.
  var ASKS = [["أول حاجة بتيجي في بالك؟", "What comes to mind first?"],
    ["بتحس بإيه لما تشوفه؟", "How do you feel when you see it?"],
    ["بتلاقيه فين؟", "Where do you find it?"],
    ["مين بيحبه أكتر؟", "Who loves it most?"],
    ["إيه اللي بييجي معاه؟", "What goes with it?"],
    ["إمتى بتفتكره؟", "When do you think of it?"],
    ["شكله عامل إزاي؟", "What does it look like?"],
    ["لو كان جو، يبقى عامل إزاي؟", "If it were weather, what would it be?"],
    ["لو كان أكلة، يبقى طعمها إيه؟", "If it were a meal, how would it taste?"],
    ["لو كان حيوان، يبقى عامل إزاي؟", "If it were an animal, what would it be like?"],
    ["حصل إيه آخر مرة شفته؟", "What happened last time you saw it?"],
    ["لو اختفى بكرة، الناس تعمل إيه؟", "If it vanished tomorrow, what would people do?"],
    ["مين في العيلة يليق عليه؟", "Who in the family does it suit?"],
    ["لو كان فيلم، يبقى نوعه إيه؟", "If it were a film, what kind?"],
    ["لو كان أغنية، تبقى عاملة إزاي؟", "If it were a song, how would it feel?"],
    ["غالي ولا رخيص؟", "Expensive or cheap?"],
    ["بالليل ولا بالنهار؟", "Night or day?"],
    ["بيعمل صوت إيه؟", "What does it sound like?"],
    ["إيه أحلى حاجة فيه؟", "What's the best thing about it?"],
    ["إيه أوحش حاجة فيه؟", "What's the worst thing about it?"]];

  // ---------------------------------------------------------------- the picture
  // 2.19.24: four people are saved as a thing with one more invisible sign (Peeps.gd in the game); here they are people
  var PEOPLE = { '⭐\uFE0F': '🧕', '👑\uFE0F': '👵', '⚽\uFE0F': '👨', '🏆\uFE0F': '👴' };
  function face(p, big) {
    var a = el('div', 'av' + (big ? ' xl' : ''), PEOPLE[p.emoji] || p.emoji || String(p.name || '?').charAt(0).toUpperCase());
    a.style.backgroundColor = COLOURS[Math.max(0, Math.min(COLOURS.length - 1, p.colour | 0))];
    return a;
  }
  function who(id) {
    for (var i = 0; i < state.players.length; i++) { if (state.players[i].user_id === id) { return state.players[i]; } }
    return { name: '?', emoji: '', colour: 0 };
  }
  function person(id) { var p = who(id); return el('div', '', undefined, face(p, true), name(p.name, 'n', 'div')); }
  function clock() {
    var c = el('div', 'clock'); c.id = 'clock';
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('aria-hidden', 'true');
    ['', 'arc'].forEach(function (k) {
      var o = document.createElementNS(ns, 'circle');
      o.setAttribute('cx', 50); o.setAttribute('cy', 50); o.setAttribute('r', 44); o.setAttribute('class', k);
      svg.appendChild(o);
    });
    c.appendChild(svg); c.appendChild(el('b')); c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function tick() {
    var c = $('clock'); if (!c || !state || !state.phase_ends_at) { return; }
    var left = Math.max(0, state.phase_ends_at - Date.now() / 1000 - offset), all = Math.max(1, state.phase_ends_at - state.phase_started_at);
    c.lastChild.textContent = num(Math.ceil(left));
    c.className = 'clock' + (left <= 5 ? ' low' : '');
    c.querySelector('.arc').setAttribute('stroke-dasharray', (276.5 * Math.min(1, left / all)).toFixed(1) + ' 277');
  }
  function paint() {
    var c = $('pad'); if (!c) { return; }
    var g = c.getContext('2d'), w = c.width, h = c.height;
    g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
    strokes.forEach(function (s) {
      g.strokeStyle = g.fillStyle = PENS[Math.max(0, Math.min(PENS.length - 1, s.c | 0))];
      g.lineWidth = Math.max(2, Math.min(30, s.w || 6)) * w / 600;
      g.beginPath();
      s.p.forEach(function (p, i) { g[i ? 'lineTo' : 'moveTo'](p[0] / 1000 * w, p[1] / 1000 * h); });
      if (s.p.length === 1) { g.arc(s.p[0][0] / 1000 * w, s.p[0][1] / 1000 * h, g.lineWidth / 2, 0, 7); g.fill(); } else { g.stroke(); }
    });
  }
  function answers() {   // everybody's written answers; more than six players get two blocks, if the answers are few
    if (!state.answers.length) { return null; }
    var by = {}, turns = 0, per = state.players.length <= 4 ? 4 : state.players.length <= 6 ? 6 : 99, box = el('div', 'said'), t = null, n = 0;
    state.answers.forEach(function (a) { (by[a.user_id] = by[a.user_id] || {})[a.turn] = a.body; turns = Math.max(turns, a.turn + 1); });
    if (per === 99 && turns <= 2) { per = Math.ceil(state.players.length / 2); }
    state.players.forEach(function (p) {
      if (!by[p.user_id]) { return; }
      if (n++ % per === 0) { t = el('table', 'ans'); box.appendChild(t); }
      var tr = el('tr', '', undefined, name(p.name, p.done ? 'ok' : '', 'th'));
      for (var i = 0; i < turns; i++) { tr.appendChild(name(by[p.user_id][i] || '…', '', 'td')); }
      t.appendChild(tr);
    });
    return box;
  }
  function fit() {   // a full room with long answers: smaller letters rather than cut ones
    var m = $('mid'), box = m.querySelector('.said'); if (!box) { return; }
    for (var size = 1.45; size > 0.5; size -= 0.05) {
      box.style.fontSize = size + 'rem';
      if (m.scrollHeight <= m.clientHeight && box.scrollWidth <= m.clientWidth) { return; }
    }
  }
  // Words are saved in Arabic. The English names come from words_en.js, which only an English page loads.
  function word(w) { return T(w || '', (window.BEL_EN || {})[w] || w || ''); }
  function english() {
    if (T('ar', 'en') !== 'en' || window.BEL_EN) { return; }
    window.BEL_EN = {};
    var s = document.createElement('script'); s.src = 'words_en.js'; s.onload = show; document.body.appendChild(s);
  }
  function pretty(c) { return c.slice(0, 4) + ' ' + c.slice(4); }

  var VIEWS = {
    lobby: function (m) {
      m.appendChild(el('h1', '', T('ادخلوا بالكود ده', 'Join with this code')));
      m.appendChild(el('div', 'big', pretty(state.code)));
      m.appendChild(el('p', '', T('من اللعبة على الموبايل، أو barah.joo-apps.com', 'In the game on your phone, or barah.joo-apps.com')));
    },
    reveal: function (m) {
      m.appendChild(el('h1', '', T('كل واحد يشوف كارته', 'Everyone, look at your card')));
      m.appendChild(el('p', '', T('على موبايله هو بس!', 'Only on your own phone!')));
    },
    questions: function (m) {
      if (state.style === 'written') {
        m.appendChild(el('div', 'side', undefined, el('h1', '', T('اكتبوا إجاباتكم', 'Write your answers')), clock()));
        var t = answers(); if (t) { m.appendChild(t); }
      } else if (state.style === 'emoji') {   // 2.19.23: one question for everybody, answered with three emoji
        var a = ASKS[(state.ask | 0) % ASKS.length];
        m.appendChild(el('div', 'side', undefined, el('div', '', undefined, el('h1', '', T(a[0], a[1])), el('p', '', T('جاوبوا بتلات إيموجي بس', 'Answer with three emoji only'))), clock()));
        var e = answers(); if (e) { m.appendChild(e); }
      } else if (state.style === 'draw') {
        var pad = el('canvas', 'pad'); pad.id = 'pad'; pad.width = pad.height = 900;
        m.appendChild(el('div', 'duo', undefined, el('div', '', undefined, person(state.asker), el('div', 'w', T('بيرسم', 'is drawing'))), pad, clock()));
        paint();
      } else {
        m.appendChild(el('div', 'duo', undefined, person(state.asker), el('div', '', undefined, el('div', 'w', T('بيسأل', 'asks')), clock()), person(state.target)));
      }
    },
    vote: function (m) {
      m.appendChild(el('div', 'side', undefined, el('div', '', undefined, el('h1', '', T('مين الجاسوس؟', 'Who is the spy?')), el('p', '', T('صوّتوا من موبايلاتكم', 'Vote on your phones'))), clock()));
      var t = answers(); if (t) { m.appendChild(t); }
    },
    guess: function (m) {
      m.appendChild(el('div', 'side', undefined, el('div', '', undefined, el('h1', '', T('آخر فرصة للجاسوس', 'The spy\'s last chance')), el('p', '', T('بيختار الكلمة دلوقتي…', 'Picking the word right now…'))), clock()));
    },
    results: function (m) {
      var r = state.result || {};
      if (r.cancelled) { m.appendChild(el('h1', '', T('الجولة اتلغت', 'The round was cancelled'))); m.appendChild(el('p', '', T('مفيش لاعبين كفاية', 'Not enough players left'))); return; }
      if (r.night) { return night(m, r.night); }
      if (r.teams) {
        r.teams.forEach(function (t) { m.appendChild(el('p', '', T('فريق ', 'Team ') + num(t.team + 1) + ': ' + word(t.word) + '، ' + num(t.points) + T(' نقطة', ' points'))); });
        return;
      }
      m.appendChild(el('p', '', T('الكلمة كانت', 'The word was')));
      m.appendChild(name(word(r.word), '', 'h1'));
      m.appendChild(el('p', '', r.citizens_win ? T('المواطنين كسبوا!', 'The citizens win!') : T('الجاسوس كسب!', 'The spy wins!')));
    }
  };
  function night(m, n) {
    m.className = 'mid night';
    m.appendChild(el('h1', '', T('بطل السهرة', 'Winner of the night')));
    var pod = el('div', 'pod');
    [1, 0, 2].forEach(function (i) {
      var p = n.podium[i]; if (!p) { return; }
      pod.appendChild(el('div', 'p p' + (i + 1), undefined, face(p), name(p.name, '', 'div'), el('div', 'pt', num(p.points) + T(' نقطة', ' points')), el('div', 'st', num(i + 1))));
    });
    m.appendChild(pod);
    var z = el('div', 'prz');
    function prize(label, p) { if (p) { var s = el('span', '', label + ': '); s.appendChild(name(p.name, '', 'b')); z.appendChild(s); } }
    prize(T('أحسن كدبة', 'Best lie'), n.best_lie); prize(T('أحدّ عين', 'Sharpest eye'), n.sharp_eye); prize(T('أسرع إجابة', 'Fastest answer'), n.fastest);
    m.appendChild(z);
  }
  function under(p) {   // the line under each player: [text, look]
    var s = state, mine = null;
    if (s.phase === 'results') {
      ((s.result || {}).players || []).forEach(function (x) { if (x.user_id === p.user_id) { mine = x; } });
      return mine && mine.role === 'spy' ? [T('الجاسوس، ', 'Spy, ') + num(p.score), 'spy'] : [num(p.score) + T(' نقطة', ' points'), ''];
    }
    if (s.phase === 'lobby') { return p.ready ? [T('جاهز', 'Ready'), 'ok'] : [T('لسه', 'Not yet'), '']; }
    if (!p.in_round) { return [T('الجولة الجاية', 'Next round'), 'off']; }
    if (s.phase === 'reveal') { return p.done ? [T('شاف كارته', 'Ready'), 'ok'] : [T('بيشوف كارته', 'Looking'), '']; }
    if (s.phase === 'vote') { return p.done ? [T('صوّت', 'Voted'), 'ok'] : [T('بيفكر', 'Thinking'), '']; }
    if (s.phase === 'questions') {
      if (s.style === 'written') { return p.done ? [T('جاوب', 'Answered'), 'ok'] : [T('بيكتب', 'Writing'), '']; }
      if (s.style === 'emoji') { return p.done ? [T('جاوب', 'Answered'), 'ok'] : [T('بيختار', 'Picking'), '']; }
      if (p.user_id === s.asker) { return s.style === 'draw' ? [T('بيرسم', 'Drawing'), 'hi'] : [T('بيسأل', 'Asking'), 'hi']; }
      if (p.user_id === s.target) { return [T('بيجاوب', 'Answering'), 'hi']; }
      return s.style === 'draw' ? [T('بيتفرج', 'Watching'), ''] : [T('بيسمع', 'Listening'), ''];
    }
    return ['', ''];
  }
  function show() {
    if (!key || !state) { return; }
    document.documentElement.classList.add('on');
    document.body.className = /^(cafe|beach|roof|desert)$/.test(state.place || '') ? 'at-' + state.place : '';   // 2.19.23: where the host sat everybody
    $('tv').hidden = false;
    stay();
    var s = state, asking = s.phase === 'questions', playing = s.phase !== 'lobby' && s.phase !== 'results', part = '';
    if (asking) {
      part = (s.style === 'draw' ? T('رسمة ', 'Drawing ') : T('سؤال ', 'Question ')) + num(s.q_index + 1) + T(' من ', ' of ') + num(s.q_total);
    } else if (s.round) { part = T('جولة ', 'Round ') + num(s.round); }
    $('step').textContent = part + (playing && s.category ? ' | ' + word(s.category) : '');
    $('roomcode').textContent = pretty(s.code);
    var m = $('mid'), row = $('row'); m.className = 'mid'; m.textContent = ''; row.textContent = '';
    (VIEWS[s.phase] || VIEWS.lobby)(m);
    row.className = 'row' + (s.players.length > 7 ? ' many' : '');
    s.players.forEach(function (p) {
      var u = under(p);
      row.appendChild(el('div', 'pl ' + u[1] + (p.online ? '' : ' off'), undefined, face(p), name(p.name, 'n'), el('span', 's', u[0])));
    });
    // the podium, and the answers of many players, need the whole screen (a green name there has answered or voted)
    row.hidden = s.phase === 'results' ? !!(s.result || {}).night : s.players.length > 4 && !!m.querySelector('.said');
    fit(); tick();
  }
  function stay() {   // keep the screen from going to sleep, where the browser can
    if (wake || !navigator.wakeLock || document.hidden) { return; }
    wake = true;
    navigator.wakeLock.request('screen').then(function (w) { wake = w; w.addEventListener('release', function () { wake = null; }); }, function () {});
  }

  $('code').addEventListener('input', function () { this.value = tidy(this.value); $('pw').hidden = true; $('pass').value = ''; hint(''); });
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    code = tidy($('code').value);
    if (code.length < 8) { hint(T('الكود ٨ أرقام.', 'The code has 8 digits.'), true); $('code').focus(); return; }
    open();
  });
  document.addEventListener('bel-lang', function () { english(); show(); });
  english();
  document.addEventListener('visibilitychange', function () { if (key && !document.hidden) { poll(); } });
  setInterval(tick, 250);

  var had = null; try { had = sessionStorage.getItem('bel-tv'); } catch (e) {}
  code = tidy(new URLSearchParams(location.search).get('c') || ''); $('code').value = code;
  if (code.length === 8) { open(true); } else if (had) { begin(had); }
})();
