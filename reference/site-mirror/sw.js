/*
 * Sansad Showdown service worker: keeps the heavy, versioned files (3D models, sounds, code, faces,
 * fonts, the portal video) on the device so a return visit doesn't download them again; phone
 * browsers clear their normal cache quickly. Rules:
 *   - only same-origin GETs, never /api, never the page itself (index.html always comes fresh);
 *   - /assets/* (content-hashed names) and files with a ?v= version are cache-first;
 *   - anything else goes straight to the network, untouched (e.g. the UPI QR, which has no version);
 *   - a new version of a file replaces the old one; a new build drops old /assets/ files.
 */
const CACHE = 'ss-files-v1';
const BUILD = new URL(self.location.href).searchParams.get('b') || 'dev';
const VERSIONED = /^\/(models|faces|art|fonts|video)\//;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) if (name !== CACHE) await caches.delete(name);
      const cache = await caches.open(CACHE);
      const marker = new Request('/__build');
      const prev = await cache.match(marker);
      if (!prev || (await prev.text()) !== BUILD) {
        for (const req of await cache.keys()) if (new URL(req.url).pathname.startsWith('/assets/')) await cache.delete(req);
        await cache.put(marker, new Response(BUILD));
      }
      await self.clients.claim();
    })(),
  );
});

function cacheable(req, url) {
  if (req.method !== 'GET' || url.origin !== self.location.origin || req.headers.has('range')) return false;
  if (url.pathname.startsWith('/assets/')) return true;
  return VERSIONED.test(url.pathname) && url.searchParams.has('v') && !url.searchParams.has('retry');
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (!cacheable(req, url)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const hit = await cache.match(req, { ignoreVary: true });
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.status === 200 && res.type === 'basic') {
        const copy = res.clone();
        event.waitUntil(
          (async () => {
            // Older versions of the same file are dead weight now.
            for (const old of await cache.keys()) {
              const o = new URL(old.url);
              if (o.pathname === url.pathname && o.search !== url.search) await cache.delete(old);
            }
            await cache.put(req, copy);
          })().catch(() => undefined),
        );
      }
      return res;
    })(),
  );
});
