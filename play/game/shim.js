// The engine is stored gzipped (about 9 MB instead of 39 MB) so it fits free static hosts
// (Cloudflare Pages caps files at 25 MB). Requests for index.wasm get the unpacked bytes.
(function () {
  const realFetch = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/index\.pck(\?|$)/.test(url)) {
      // stored as .pck.wasm so every static host serves it with a known type
      return realFetch('index.pck.wasm?v=' + ((typeof GODOT_CONFIG !== 'undefined' && GODOT_CONFIG.fileSizes && GODOT_CONFIG.fileSizes['index.pck']) || Date.now()), { credentials: 'same-origin' });
    }
    if (!/index\.wasm(\?|$)/.test(url)) {
      return realFetch(input, init);
    }
    const res = await realFetch('engine.gz.wasm', { credentials: 'same-origin' });
    if (!res.ok) {
      return res;
    }
    let buf = await res.arrayBuffer();
    const head = new Uint8Array(buf, 0, 2);
    if (head[0] === 0x1f && head[1] === 0x8b) {
      buf = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
    }
    return new Response(buf, { status: 200, headers: { 'Content-Type': 'application/wasm', 'Content-Length': String(buf.byteLength) } });
  };
})();
