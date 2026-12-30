// The loading screen and the start of the game. Sizes and version come from build.js, which make_play writes.
// publish_web.ps1 looks for this number and may rewrite it; nothing reads it: "index.pck":5393828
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

// 2.19.29: the five-second video of the round. The game hands over 120 pictures, the browser itself records them here.
// Nothing leaves the player's device unless they press "Send the video".
(function () {
  'use strict';
  const TYPES = ['video/mp4;codecs=avc1.42E01F', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const kind = () => { try { return TYPES.find((t) => MediaRecorder.isTypeSupported(t)) || ''; } catch (e) { return ''; } };
  let pics = [], w = 0, h = 0, fps = 24, state = '', file = null, turn = 0;
  const phone = () => matchMedia('(pointer: coarse)').matches;
  window.barahClipCan = () => !!(window.MediaRecorder && window.createImageBitmap && HTMLCanvasElement.prototype.captureStream && kind());
  window.barahClipStart = (a, b, c) => { pics = []; w = a; h = b; fps = c; state = ''; file = null; turn += 1; };
  window.barahClipDrop = () => { pics = []; file = null; state = ''; turn += 1; };
  window.barahClipAdd = (b64) => { const raw = atob(b64), n = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i += 1) { n[i] = raw.charCodeAt(i); } pics.push(new Blob([n], { type: 'image/jpeg' })); };
  window.barahClipState = () => state;
  window.barahClipMake = async () => {
    const me = turn, list = pics; pics = []; state = 'making';
    try {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { alpha: false });
      let next = await createImageBitmap(list[0]); g.drawImage(next, 0, 0);
      const type = kind(), out = [], rec = new MediaRecorder(c.captureStream(fps), { mimeType: type, videoBitsPerSecond: 4000000 });
      rec.ondataavailable = (e) => { if (e.data && e.data.size) { out.push(e.data); } };
      const ended = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = no; });
      rec.start(); const t0 = performance.now(); let shown = 0;
      for (;;) {   // by the clock: a slow phone skips pictures, the video still lasts five seconds
        const at = Math.min(list.length - 1, Math.floor((performance.now() - t0) / 1000 * fps));
        if (at > shown) { shown = at; next = await createImageBitmap(list[at]); g.drawImage(next, 0, 0); next.close(); }
        if (performance.now() - t0 > list.length / fps * 1000) { break; }
        if (me !== turn) { break; }
        await new Promise((ok) => setTimeout(ok, 8));
      }
      rec.stop(); await ended;
      if (me !== turn) { return; }
      const plain = type.split(';')[0], b = new Blob(out, { type: plain });
      if (b.size < 5000) { state = 'failed'; return; }
      file = new File([b], 'barah-round.' + (plain === 'video/mp4' ? 'mp4' : 'webm'), { type: plain }); state = 'ready';
    } catch (e) { if (me === turn) { console.error(e); state = 'failed'; } }
  };
  window.barahClipCanShare = () => { try { return phone() && !!file && !!navigator.canShare && navigator.canShare({ files: [file] }); } catch (e) { return false; } };
  window.barahClipSave = () => {
    if (!file) { return false; }
    const a = document.createElement('a'), url = URL.createObjectURL(file); a.href = url; a.download = file.name; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000); return true;
  };
  window.barahClipShare = (text) => {
    if (!window.barahClipCanShare()) { return 'no'; }
    navigator.share({ files: [file], text: text || '' }).catch((e) => { if (!e || e.name !== 'AbortError') { window.barahClipSave(); } });
    return 'sheet';
  };
}());
