// Keeps the MX page working with no signal: the page itself, and every map tile you've already looked at.
const APP = 'rt-app-v104', TILES = 'mx-tiles-v1', LIBS = 'rt-libs-v1', MAX_TILES = 4000;
const SHELL = ['./', './index.html', './manifest.json', './icon.svg'];

const LIB_URLS = ['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'];
self.addEventListener('install', e => {
  e.waitUntil(Promise.all([
    caches.open(APP).then(c => c.addAll(SHELL)),
    // the race map library, fetched now so race mode works at the track even the first time (no signal needed)
    caches.open(LIBS).then(c => Promise.all(LIB_URLS.map(u => c.match(u).then(h => h || fetch(new Request(u, { mode: 'no-cors' })).then(r => c.put(u, r)))))).catch(() => {})
  ]));
  self.skipWaiting();
});
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // Map tiles: from the phone if we have them, otherwise fetch and keep.
  if (/arcgisonline\.com|tile\.openstreetmap\.org/.test(u.hostname)) {
    e.respondWith(caches.open(TILES).then(async c => {
      // The session picture needs tiles it's allowed to copy ("cors"). Tiles saved by older versions aren't, so those are
      // fetched once more. New ones are always saved in the copyable form, which works for the map too.
      const hit = await c.match(e.request, { ignoreVary: true });
      if (hit && !(hit.type === 'opaque' && e.request.mode === 'cors')) return hit;
      const r = await fetch(new Request(e.request.url, { mode: 'cors', credentials: 'omit' })).catch(x => { if (e.request.mode === 'cors') throw x; return fetch(e.request); });
      if (r.ok || r.type === 'opaque') { c.put(e.request, r.clone()); trim(c); }
      return r;
    }));
    return;
  }
  // The race map library (Leaflet) and the font: kept after the first load, so race mode works with no signal.
  if (/cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com/.test(u.hostname)) {
    e.respondWith(caches.open(LIBS).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    }));
    return;
  }
  // The page: try the network first (so updates arrive), fall back to the saved copy.
  if (u.origin === location.origin) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(APP).then(c => c.put(e.request, k)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  }
});

let trimming = false;
async function trim(c) {
  if (trimming) return; trimming = true;
  try { const keys = await c.keys(); for (let i = 0; i < keys.length - MAX_TILES; i++) await c.delete(keys[i]); } finally { trimming = false; }
}
