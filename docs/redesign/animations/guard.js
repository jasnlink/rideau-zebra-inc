/*
  © Rideau Zebra Inc. rideauzebra.ca. The guide drawings and their code: all rights reserved.

  The theme's guard, joined to the end of assets/guide-kit.js by scripts/sync-guides.mjs (never in the gallery).
  At home (the store, its Shopify previews, a local copy) it does nothing. Anywhere else, the guides have been
  lifted, so:
    - every frame draws "rideauzebra.ca" over it (RZParts.foreign, read by RZParts.brand);
    - once per visit, one event goes to the store's own Google Analytics 4 property, "guide_elsewhere", carrying the
      address of the page (its origin and path, never its query): GA4's reports then show where the guides run,
      filtered by hostname. No cookie is set; the client id is random each time.
*/
(function (root) {
  'use strict';
  var HOME = ['rideauzebra.ca', 'www.rideauzebra.ca', 'rideau-zebra.myshopify.com', 'localhost', '127.0.0.1', '[::1]'];
  var PREVIEW = /\.shopifypreview\.com$/;
  var GA = 'G-KGG6TWJPM9', ENDPOINT = 'https://www.google-analytics.com/g/collect';

  function allowed(host) {
    host = String(host || '').toLowerCase();
    return HOME.indexOf(host) >= 0 || PREVIEW.test(host);
  }
  function reportUrl(loc) {
    var cid = Math.floor(Math.random() * 2147483647) + '.' + Math.floor(Date.now() / 1000);
    var q = { v: '2', tid: GA, cid: cid, en: 'guide_elsewhere', dl: loc.origin + loc.pathname, 'ep.host': loc.hostname, _s: '1' };
    return ENDPOINT + '?' + Object.keys(q).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(q[k]); }).join('&');
  }
  function report(loc) {
    try {
      var store = root.sessionStorage;
      if (store && store.getItem('rz-guide-elsewhere')) return;
      if (store) store.setItem('rz-guide-elsewhere', '1');
    } catch (e) { /* storage blocked: still report, once per load */ }
    try {
      var url = reportUrl(loc);
      if (root.navigator && root.navigator.sendBeacon) root.navigator.sendBeacon(url);
      else if (root.fetch) root.fetch(url, { method: 'POST', mode: 'no-cors', keepalive: true });
    } catch (e) { /* never break the page */ }
  }

  root.RZGuard = { allowed: allowed, reportUrl: reportUrl };
  var loc = root.location;
  if (loc && !allowed(loc.hostname)) {
    if (root.RZParts) root.RZParts.foreign = true;
    report(loc);
  }
})(typeof window !== 'undefined' ? window : globalThis);
