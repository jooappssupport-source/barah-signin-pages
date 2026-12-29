// Cards to print. The word is chosen when Print is pressed and is never shown on the page, only on the paper.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, t = function (ar, en) { return window.belText(ar, en); };
  var num = function (n) { return t(String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }), String(n)); };
  var P = JSON.parse(new TextDecoder().decode(window.belBox.open(window.BEL_PACKS)));   // [[ar, en, [[ar, en]…]]…]
  var LO = 3, HI = 12, n = 6, used = {};
  function roll(k) {   // 0..k-1, every number equally likely
    var a = new Uint32Array(1), top = Math.floor(4294967296 / k) * k;
    do { crypto.getRandomValues(a); } while (a[0] >= top);
    return a[0] % k;
  }
  function make() {
    var pick = $('cat').value, p = P[pick === 'any' ? roll(P.length) : +pick], left = p[2].filter(function (w) { return !used[p[1] + w[1]]; });
    if (!left.length) { p[2].forEach(function (w) { delete used[p[1] + w[1]]; }); left = p[2]; }
    var w = left[roll(left.length)]; used[p[1] + w[1]] = 1;
    var bw = $('bw').checked, spy = roll(n), backs = document.createElement('div'), faces = document.createElement('div');
    var add = function (to, tag, text) { var x = document.createElement(tag); x.textContent = text; to.append(x); };
    backs.className = 'sheet'; faces.className = 'sheet' + (bw ? '' : ' colour');
    for (var i = 0; i < n; i += 1) {
      var b = document.createElement('div'), f = document.createElement('div'), img = document.createElement('img');
      b.className = 'back'; img.src = bw ? 'back_bw.png' : 'back.png'; img.alt = ''; b.append(img); backs.append(b);
      var word = i === spy ? t('الجاسوس', 'The spy') : t(w[0], w[1]);
      f.className = 'face' + (i === spy ? ' spy' : '') + (word.length > 14 ? ' long' : '');
      add(f, 'small', i === spy ? t('إنت', 'You are') : t('الكلمة', 'The word')); add(f, 'b', word);
      add(f, 'small', t('التصنيف: ' + p[0], 'Category: ' + p[1])); faces.append(f);
    }
    $('sheets').replaceChildren(backs, faces);   // backs first: the print window opens on them, not on the word
    document.body.classList.add('go');
    return Promise.all(Array.from(backs.querySelectorAll('img')).map(function (x) { return x.decode().catch(function () {}); }));
  }
  function clear() { document.body.classList.remove('go'); $('sheets').replaceChildren(); $('said').textContent = ''; }
  function paint() {
    $('count').textContent = num(n) + t(n <= 10 ? ' لاعبين' : ' لاعب', ' players');
    $('less').disabled = n === LO; $('more').disabled = n === HI;
    Array.from($('cat').options).forEach(function (o) { o.textContent = o.value === 'any' ? t('أي تصنيف', 'Any category') : t(P[+o.value][0], P[+o.value][1]); });
    $('show').src = $('bw').checked ? 'back_bw.png' : 'back.png';
  }
  P.forEach(function (p, i) { var o = document.createElement('option'); o.value = i; $('cat').append(o); });
  $('less').addEventListener('click', function () { n = Math.max(LO, n - 1); clear(); paint(); });
  $('more').addEventListener('click', function () { n = Math.min(HI, n + 1); clear(); paint(); });
  $('cat').addEventListener('change', clear); $('bw').addEventListener('change', function () { clear(); paint(); });
  $('print').addEventListener('click', function () {
    make().then(function () {
      $('said').textContent = t('الكروت جاهزة. كل ضغطة بتطلّع كلمة جديدة.', 'The cards are ready. Every press gives a new word.');
      setTimeout(function () { window.print(); }, 60);
    });
  });
  document.addEventListener('bel-lang', function () { clear(); paint(); });
  paint(); $('opts').hidden = false;
})();
