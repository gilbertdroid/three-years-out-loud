/* Three Years, Out Loud — offline-first PWA; bump VERSION on every release. */
const VERSION = 'three-years-out-loud-v1';
const APP_ROOT = self.registration.scope;
const appURL = path => new URL(path, APP_ROOT).href;
const CORE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './voice-note.m4a',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png'
].map(appURL);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(VERSION)
      .then(cache => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('three-years-out-loud-') && k !== VERSION)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Safari and other browsers request MP4/AAC audio using HTTP Range requests.
// Serve 206 responses from the cached whole file so seeking and offline work.
async function audioResponse(request) {
  const url = appURL('./voice-note.m4a');
  const cache = await caches.open(VERSION);
  let response = await cache.match(url);
  if (!response) {
    response = await fetch(url);
    if (response.ok) await cache.put(url, response.clone());
  }
  const range = request.headers.get('range');
  if (!range || !response.ok) return response;

  const blob = await response.blob();
  const total = blob.size;
  const match = /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (!match) return new Response(null, {
    status: 416, headers: { 'Content-Range': `bytes */${total}` }
  });
  let start, end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!suffix) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${total}` } });
    start = Math.max(0, total - suffix);
    end = total - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Math.min(Number(match[2]), total - 1) : total - 1;
  }
  if (start >= total || start > end) return new Response(null, {
    status: 416, headers: { 'Content-Range': `bytes */${total}` }
  });
  const part = blob.slice(start, end + 1, 'audio/mp4');
  return new Response(part, {
    status: 206,
    headers: {
      'Content-Type': 'audio/mp4',
      'Accept-Ranges': 'bytes',
      'Content-Range': `bytes ${start}-${end}/${total}`,
      'Content-Length': String(end - start + 1)
    }
  });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const inApp = url.origin === self.location.origin && url.href.startsWith(APP_ROOT);

  if (inApp && url.pathname.endsWith('/voice-note.m4a')) {
    event.respondWith(audioResponse(request));
    return;
  }

  if (inApp && request.mode === 'navigate') {
    // Fresh HTML when online, cached app shell when offline.
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(VERSION);
          await cache.put(appURL('./index.html'), response.clone());
        }
        return response;
      } catch {
        return await caches.match(appURL('./index.html')) || Response.error();
      }
    })());
    return;
  }

  if (inApp) {
    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(VERSION);
        await cache.put(request, response.clone());
      }
      return response;
    })());
    return;
  }

  // Optional Google Fonts: reuse after first online load, with local fallbacks.
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith((async () => {
      const cache = await caches.open(VERSION + '-fonts');
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await fetch(request);
      if (response.ok || response.type === 'opaque') await cache.put(request, response.clone());
      return response;
    })());
  }
});
