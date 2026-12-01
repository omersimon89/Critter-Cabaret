// ===== Critter Cabaret — the app's offline helper (service worker) =====
// It keeps a copy of the game on the device, so the installed app opens even without internet.
// The page always asks the internet first, so a new version on the website replaces the old one by itself.
'use strict';
const V = new URL(self.location).searchParams.get('v') || '0';
const CACHE = 'critter-cabaret-' + V;
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    const res = await fetch('./?v=' + V, { cache: 'no-store' });
    const html = await res.clone().text();
    await c.put('./', res);
    // every script, icon and file the page links to (same website only)
    const files = [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => !/^https?:/.test(u));
    await Promise.all(files.map(u => c.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('critter-cabaret-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // the page itself: internet first, the saved copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return res; }).catch(() => caches.match('./')));
    return;
  }
  // the game's own files carry a ?v= version, so a saved copy is always the right one
  if (url.origin === self.location.origin) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return res; })));
    return;
  }
  // the web fonts: use the saved copy and refresh it in the background
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => { const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit); return hit || net; })));
  }
  // everything else (online play, sign-in, leaderboard) always goes to the internet
});
