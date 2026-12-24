// Fatefall Frontline web build: network-first service worker.
// Godot's own worker serves the cached game first, so phones would keep running
// an old version after a release. tools/release.ps1 copies this file over it.
// It always asks the server for the newest files and only uses the cache when
// offline.
//
// All of the owner's games share one web address (jiewh1.github.io), and so one
// list of caches. Only ever touch the cache named here, never the others.
const CACHE = 'fatefall-frontline-net-first';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
	const req = event.request;
	if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) {
		return;
	}
	event.respondWith((async () => {
		const cache = await caches.open(CACHE);
		try {
			const res = await fetch(req, { cache: 'no-cache' });
			if (res.ok) {
				cache.put(req, res.clone());
			}
			return res;
		} catch (e) {
			const cached = await cache.match(req, { ignoreSearch: true });
			if (cached) {
				return cached;
			}
			throw e;
		}
	})());
});
