// Shared by "make a puzzle", the friend's puzzle and the word pack page: the code in the link, and the word filter.
// Everything after # stays in the browser: it is never sent to the website.
(function () {
  'use strict';
  var B = window.belBox = {};
  B.dice = function (seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; };
  B.mix = function (list, roll) { for (var i = list.length - 1; i > 0; i -= 1) { var j = Math.floor(roll() * (i + 1)), k = list[i]; list[i] = list[j]; list[j] = k; } return list; };
  B.bytes = function (code) {   // base64url without "=" to bytes, throws when it isn't one
    var raw = atob(code.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i += 1) { b[i] = raw.charCodeAt(i); }
    return b;
  };
  function cover(b) { var roll = B.dice(20261224); return b.map(function (x) { return x ^ Math.floor(roll() * 256); }); }   // hidden from a quick look, not a secret
  B.open = function (code) { return cover(B.bytes(code)); };
  function sum(b) { var s = 7; b.forEach(function (x) { s = (s * 31 + x) & 255; }); return s; }

  // --- one line of text as people type it
  // hidden marks, direction signs and control characters out, spaces tidy
  B.tidy = function (s, max) { return Array.from(String(s).normalize('NFC').replace(/[\u0000-\u001F\u007F\u00AD\u061C\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g, ' ').replace(/\s+/g, ' ').trim()).slice(0, max).join('').trim(); };
  // for comparing: one spelling per Arabic letter, no marks, no "ال"
  B.same = function (s) { return String(s).normalize('NFKC').toLowerCase().replace(/[\u0640\u064B-\u065F\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىی]/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').map(function (w) { return w.length > 4 ? w.replace(/^ال/, '') : w; }).join(' '); };

  // --- the friend's puzzle: [word, 3 true clues, the spy's clue, name of the sender, language]
  B.MAX = { word: 30, clue: 60, name: 20 };
  B.write = function (p) {
    var b = new TextEncoder().encode(JSON.stringify([p.w, p.c[0], p.c[1], p.c[2], p.s, p.n || '', p.l === 'en' ? 'en' : 'ar']));
    var all = new Uint8Array(b.length + 1); all.set(b); all[b.length] = sum(b);
    return btoa(String.fromCharCode.apply(null, cover(all))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  };
  B.read = function (code) {   // null when the link is cut or changed
    try {
      if (!/^[A-Za-z0-9_-]{20,2000}$/.test(code)) { return null; }
      var all = cover(B.bytes(code)), b = all.slice(0, -1);
      if (sum(b) !== all[all.length - 1]) { return null; }
      var a = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b));
      if (!Array.isArray(a) || a.length !== 7 || !a.every(function (x) { return typeof x === 'string'; })) { return null; }
      var c = a.slice(1, 5).map(function (x) { return B.tidy(x, B.MAX.clue); }), w = B.tidy(a[0], B.MAX.word);
      if (!w || !c.every(Boolean)) { return null; }
      return { w: w, c: c.slice(0, 3), s: c[3], n: B.tidy(a[5], B.MAX.name), l: a[6] === 'en' ? 'en' : 'ar' };
    } catch (e) { return null; }
  };

  // --- the word filter: the same rules as the game's server (word_filter.sql), on words from words.js
  // Rules after github.com/Salem-qahtani/arabic-profanity, MIT License, Copyright (c) 2026 Salem Al-Qahtani.
  var HID = '\\u00AD\\u0610-\\u061A\\u061C\\u0640\\u064B-\\u065F\\u0670\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u2069\\uFE00-\\uFE0F\\uFEFF', rules = null;
  var plain = function (s) { return String(s).normalize('NFKC').toLowerCase().replace(new RegExp('[' + HID + ']', 'g'), '').replace(/[أإآٱ]/g, 'ا').replace(/[ىی]/g, 'ي').replace(/ة/g, 'ه').replace(/[کگ]/g, 'ك'); };
  function rule(word, inside) {
    var w = plain(word), ar = /[\u0621-\u064A]/.test(w), gap = '[\\s._*\\-]', solid = '', spaced = '', n = 0, pre = '', post = '';
    (w.match(/(.)\1*/gu) || []).forEach(function (run) {
      var ch = run[0], k = run.length;
      if (!/[\p{L}\p{N}]/u.test(ch)) { solid += gap + '*'; spaced += gap + '*'; return; }
      var c = { a: '[a@4]', s: '[s$5]', i: '[i!1]', o: '[o0]', e: '[e3]' }[ch] || ch;
      n += k;
      solid += ar ? '(?:' + c + '{' + (k + 2) + ',}|' + c + '{' + k + '})' : c + '{' + k + ',}';
      spaced += (spaced ? gap + '+' : '') + '(?:' + c + gap + '*){' + (k - 1) + '}' + c;
    });
    if (n >= 4) { pre = ar ? '(?:[وفبلك]?(?:ال)?|لل|يا?)' : ''; post = ar ? '(?:ين|ات|ه|ي|ك|ها|هم)?' : '(?:s|es|z|y|ed|er|ers|in|ing)?'; }
    var L = '(?:^|[^\\p{L}\\p{N}])', R = '(?![\\p{L}\\p{N}])';
    return (inside ? '(?:' + solid + ')' : L + pre + solid + post + R) + (n >= 3 ? '|' + L + spaced + R : '');
  }
  B.rude = function (s) {
    if (!rules) { rules = JSON.parse(new TextDecoder().decode(cover(B.bytes(window.BEL_WORDS || '')))).map(function (x) { return new RegExp(rule(x[0], x[1]), 'u'); }); }
    var t = plain(s); return rules.some(function (r) { return r.test(t); });
  };
  // links, addresses and phone numbers, as in the game's own words
  B.outside = function (s) { return /https?:|www\.|[a-z0-9]\.[a-z]{2,}|@|\//i.test(s) || /(?:[0-9٠-٩][\s-]?){6,}/.test(s); };
})();
