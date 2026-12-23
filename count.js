// Counts visits for the private statistics page. Sends only words like "view" or "visit": no cookie, no visitor
// id. The browser keeps the date of its last visit so one person isn't counted twice in a day.
// Use: <script src="count.js" defer></script>, and data-count="dl_windows" / "dl_android" on download links.
(function () {
  var URL_ = 'https://kchtszoleftzuchiqazw.supabase.co/rest/v1/rpc/site_count';
  var KEY = 'sb_publishable_rf_Scfr2L5ih6bwLYrqbeg_5Pnj3ZP4';
  if (navigator.webdriver || !/^https?:$/.test(location.protocol)) { return; }
  var tag = document.currentScript;
  if (tag && tag.dataset.api) { URL_ = tag.dataset.api; KEY = tag.dataset.key; }   // tests only

  function send(events) {
    try {
      fetch(URL_, { method: 'POST', keepalive: true, headers: { apikey: KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_events: events }) }).catch(function () {});
    } catch (e) {}
  }
  // true the first time today; without storage (private mode) it says no, so nobody is counted twice
  function firstToday(name) {
    try {
      var today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' });
      var last = localStorage.getItem(name);
      if (last === today) { return false; }
      localStorage.setItem(name, today);
      return last === null ? 'ever' : 'today';
    } catch (e) { return false; }
  }

  var events = ['view'];
  var visit = firstToday('bel-visit');
  if (visit) { events.push('visit'); }
  if (visit === 'ever') { events.push('new'); }
  if (/\/play\/(index\.html)?$/.test(location.pathname) && firstToday('bel-play')) { events.push('play'); }
  send(events);

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-count]');
    if (a) { send([a.dataset.count]); }
  });
})();
