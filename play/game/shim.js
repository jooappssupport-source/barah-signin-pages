// Loads the two big files of the game (engine and content) for index.js.
// - The bar moves with real bytes: both downloads start at once and are counted as they arrive.
// - A download that goes quiet is dropped and picked up where it stopped, so one bad moment on the
//   network can't leave the page hanging. After several tries in a row it asks the player to try again.
// - The engine is stored gzipped (10 MB instead of 39 MB) and compiles while it is still arriving.
// - Finished files stay in this browser, so the next visit opens from there. A new version replaces them.
// build.js holds the version, sizes and fingerprints (written by make_play.py).
(function () {
  'use strict';
  const B = window.BUILD, QUIET = 12000, TRIES = 5, STORE = 'barah-game';
  const realFetch = window.fetch.bind(window);
  const L = window.GameLoader = { got: 0, total: B.engine.size + B.pack.size, onchange: null, state: 'loading', saved: 0 };
  const say = (state) => { L.state = state; if (L.onchange) { L.onchange(L); } };
  let wake = null, waiting = null;
  L.retry = () => { if (wake) { const w = wake; wake = null; waiting = null; say('loading'); w(); } };
  const askPlayer = (why) => { waiting = waiting || new Promise((ok) => { wake = ok; }); say(why); return waiting; };
  window.addEventListener('online', L.retry);
  const sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const openStore = async () => { try { return await caches.open(STORE); } catch (e) { return null; } };

  // Runs until the whole file is in. feed(chunk) gets every piece once, in order.
  async function download(item, feed) {
    const url = item.file + '?v=' + item.hash;
    let have = 0, bad = 0;
    while (have < item.size) {
      const before = have, stop = new AbortController();
      let timer = 0;
      const alive = () => { clearTimeout(timer); timer = setTimeout(() => stop.abort(), QUIET); };
      try {
        alive();
        const res = await realFetch(url, { credentials: 'same-origin', signal: stop.signal,
          headers: have ? { Range: 'bytes=' + have + '-' } : {}, cache: bad > 1 ? 'no-store' : 'default' });
        if (res.status === 416) { throw new Error('CHANGED'); }   // the file on the site is shorter now
        if (!res.ok) { throw new Error('HTTP ' + res.status); }
        let skip = have && res.status !== 206 ? have : 0;   // the host sent it all again
        const reader = res.body.getReader();
        for (;;) {
          alive();
          const r = await reader.read();
          if (r.done) { break; }
          let part = r.value;
          if (skip) { const cut = Math.min(skip, part.length); skip -= cut; part = part.subarray(cut); }
          if (!part.length) { continue; }
          have += part.length; L.got += part.length;
          if (have > item.size) { throw new Error('CHANGED'); }
          feed(part);
          if (L.state !== 'loading' && !waiting) { say('loading'); } else if (L.onchange) { L.onchange(L); }
        }
        if (have < item.size && have === before) { throw new Error('SHORT'); }
      } catch (e) {
        if (e.message === 'CHANGED') { throw e; }
      } finally { clearTimeout(timer); }
      if (have >= item.size) { break; }
      bad = have > before ? 0 : bad + 1;
      if (navigator.onLine === false) { await askPlayer('offline'); bad = 0; }
      else if (bad >= TRIES) { await askPlayer('stuck'); bad = 0; }
      else { if (!waiting) { say('slow'); } await sleep(Math.min(4000, 400 * 2 ** bad)); }
    }
  }

  // A stream of the file's bytes: from this browser if it is saved, otherwise from the site.
  function open(item) {
    let out;
    const stream = new ReadableStream({ start: (c) => { out = c; } });
    (async () => {
      const key = item.file + '?v=' + item.hash, store = await openStore();
      try {
        const hit = store && await store.match(key);
        const buf = hit && new Uint8Array(await hit.arrayBuffer());
        if (buf && buf.length === item.size) {
          L.got += buf.length; L.saved++; out.enqueue(buf); out.close(); if (L.onchange) { L.onchange(L); }
          return;
        }
      } catch (e) { /* fall through to the network */ }
      const parts = [];
      await download(item, (p) => { parts.push(p); out.enqueue(p); });
      out.close();
      if (!store) { return; }
      try {
        for (const old of await store.keys()) {
          if (old.url.includes('/' + item.file + '?') && !old.url.endsWith(key)) { await store.delete(old); }
        }
        await store.put(key, new Response(new Blob(parts), { headers: { 'Content-Type': 'application/octet-stream' } }));
      } catch (e) { /* private window or full disk: the game still starts, it just downloads next time */ }
    })().catch(async (e) => {
      // The site has a newer version than this page: load the page again, once.
      try { out.error(e); } catch (x) { /* already closed */ }
      let again = false;
      try { again = !sessionStorage.getItem('barah-again'); sessionStorage.setItem('barah-again', '1'); } catch (x) { /* no storage */ }
      if (again) { location.reload(); } else { say('failed'); }
    });
    return stream;
  }

  if (typeof DecompressionStream === 'undefined' || typeof ReadableStream === 'undefined') { L.state = 'old'; return; }
  const engine = open(B.engine), pack = open(B.pack);
  const reply = (body, type, size) => new Response(body, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(size) } });
  window.fetch = function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/index\.pck(\?|$)/.test(url)) { return Promise.resolve(reply(pack, 'application/octet-stream', B.pack.size)); }
    if (/index\.wasm(\?|$)/.test(url)) {
      return Promise.resolve(reply(engine.pipeThrough(new DecompressionStream('gzip')), 'application/wasm', B.engine.raw));
    }
    return realFetch(input, init);
  };
})();
