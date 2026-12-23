// 2.19.0 site settings. Fill these in when the site goes live; empty = turned off.
//
// Visitor counts without cookies (Cloudflare Web Analytics, free): Cloudflare dashboard >
// Analytics & Logs > Web Analytics > Add a site > copy the token from the snippet it shows.
// No cookies and no personal data, so no cookie banner is needed (see privacy.html, "Website").
window.BEL_CONFIG = {
  cfBeaconToken: ""
};
(()=>{const t=window.BEL_CONFIG.cfBeaconToken;if(!t)return;
  const s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';
  s.setAttribute('data-cf-beacon',JSON.stringify({token:t}));document.head.appendChild(s)})();
