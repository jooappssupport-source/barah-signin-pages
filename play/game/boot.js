// The loading screen and the start of the game. Sizes and version come from build.js, which make_play writes.
// publish_web.ps1 looks for this number and may rewrite it; nothing reads it: "index.pck":5225016
(function () {
  'use strict';
  const B = window.BUILD, L = window.GameLoader, $ = (id) => document.getElementById(id);
  const en = document.documentElement.lang === 'en', t = (ar, eng) => (en ? eng : ar);
  const num = (n) => (en ? n : String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]).replace('.', '٫'));
  const mb = (n) => num((n / 1048576).toFixed(1));
  let done = false, starting = 0;
  const steps = document.querySelectorAll('#how li');   // the rules on the loading page
  $('name').textContent = t('برّه اللعبة', "Who's Out?");
  $('ver').textContent = t('نسخة ', 'Version ') + B.version;
  $('again').textContent = t('حاول تاني', 'Try again');
  $('bar').setAttribute('aria-label', t('تحميل اللعبة', 'Loading the game'));

  const WORDS = {
    slow: ['النت بطيء شوية. بنكمّل من مكان ما وقفنا.', 'The connection is slow. Picking up where it stopped.'],
    offline: ['مفيش إنترنت. أول ما يرجع هنكمّل لوحدنا.', "You're offline. It will go on by itself when the internet is back."],
    stuck: ['التحميل وقف. اتأكد من النت واضغط «حاول تاني»، وهنكمّل من نفس المكان.', 'The download stopped. Check your internet and press "Try again". It goes on from the same place.'],
    failed: ['اللعبة مافتحتش. حاول تاني.', "The game didn't open. Try again."],
    old: ['المتصفح ده قديم على اللعبة. حدّثه أو افتح الصفحة في Chrome أو Safari جديد.', 'This browser is too old for the game. Update it, or open the page in a recent Chrome or Safari.'],
    gl: ['المتصفح ده مش بيشغّل الرسومات اللي اللعبة محتاجاها (WebGL 2). جرّب متصفح تاني، أو شغّل «تسريع الأجهزة» من إعداداته.', 'This browser can\'t show the game\'s graphics (WebGL 2). Try another browser, or turn on "hardware acceleration" in its settings.'],
    long: ['بتجهّز على الجهاز ده… ممكن تاخد دقيقة أول مرة.', 'Getting ready on this device… it can take a minute the first time.'],
  };
  const button = (on, act) => { $('again').hidden = !on; $('again').onclick = act; };
  const line = (text) => { if ($('say').textContent !== text) { $('say').textContent = text; } };

  function paint() {
    if (done) { return; }
    const p = Math.min(1, L.got / L.total);
    $('fill').style.transform = 'scaleX(' + p + ')';
    $('bar').setAttribute('aria-valuenow', String(Math.round(p * 100)));
    $('count').textContent = p < 1 ? t(mb(L.got) + ' من ' + mb(L.total) + ' ميجا', mb(L.got) + ' of ' + mb(L.total) + ' MB') : '';
    steps.forEach((s, i) => s.classList.toggle('on', p >= i / steps.length));
    const w = WORDS[L.state];
    document.body.classList.toggle('bad', L.state === 'stuck' || L.state === 'failed' || L.state === 'old' || L.state === 'gl');
    if (w) { line(t(w[0], w[1])); }
    else if (p < 1) { line(t('بنحمّل اللعبة. المرة الجاية هتفتح أسرع.', 'Loading the game. It opens faster next time.')); }
    else if (!starting) {
      line(t('خلاص، بنفتح اللعبة…', 'Almost there, opening the game…'));
      document.body.classList.add('ready');
      starting = setTimeout(() => { if (!done && L.state === 'loading') { line(t(WORDS.long[0], WORDS.long[1])); button(true, () => location.reload()); } }, 20000);
    }
    if (L.state === 'stuck' || L.state === 'offline') { button(true, L.retry); }
    else if (L.state === 'failed') { button(true, () => location.reload()); }
    else if (p < 1) { button(false, null); }
  }
  let queued = false;
  L.onchange = () => { if (!queued) { queued = true; setTimeout(() => { queued = false; paint(); }, 60); } };
  paint();
  const fail = (state) => { L.state = state; paint(); };
  if (L.state === 'old') { return; }
  if (typeof Engine === 'undefined') { fail('failed'); return; }
  if (Engine.getMissingFeatures({ threads: false }).length) { fail('gl'); return; }
  new Engine(B.config).startGame({}).then(() => {
    done = true; clearTimeout(starting);
    try { sessionStorage.removeItem('barah-again'); } catch (e) { /* no storage */ }
    $('status').remove();
  }, (err) => { console.error(err); fail('failed'); });
}());

// The game's "Share picture" button in the browser: opens the phone's own share sheet with the picture.
// Returns "sheet" when it opened, "no" when this browser can't, and the game then downloads the picture.
(function () {
  'use strict';
  const phone = () => matchMedia('(pointer: coarse)').matches;
  const can = (file) => { try { return !!navigator.share && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch (e) { return false; } };
  window.barahCanShare = () => phone() && can(new File([new Uint8Array(1)], 'a.png', { type: 'image/png' }));
  window.barahShare = (b64, name, text) => {
    try {
      const raw = atob(b64), bytes = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i += 1) { bytes[i] = raw.charCodeAt(i); }
      const file = new File([bytes], name || 'barah-result.png', { type: 'image/png' });
      const active = !navigator.userActivation || navigator.userActivation.isActive;
      if (!phone() || !active || !can(file)) { return 'no'; }
      navigator.share({ files: [file], text: text || '' }).catch((e) => {
        if (e && e.name === 'AbortError') { return; }   // closed by the player
        const a = document.createElement('a'), url = URL.createObjectURL(file);
        a.href = url; a.download = file.name; a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
      });
      return 'sheet';
    } catch (e) { return 'no'; }
  };
}());
