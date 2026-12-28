// Cadensa Progressive Web App (PWA) Service Worker v2.6.0
const CACHE_NAME = 'cadensa-v2.6.0';

const STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/favicon.ico',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/icon-maskable-192x192.png',
  '/icons/icon-maskable-512x512.png',
  // Portadas WebP de las 7 técnicas fonoaudiológicas (estación + tutorial)
  '/media/techniques/syllable-timed-speech_portada.webp',
  '/media/techniques/syllable-timed-speech_tutorial_portada.webp',
  '/media/techniques/easy-onset_portada.webp',
  '/media/techniques/easy-onset_tutorial_portada.webp',
  '/media/techniques/light-contact_portada.webp',
  '/media/techniques/light-contact_tutorial_portada.webp',
  '/media/techniques/prolonged-speech_portada.webp',
  '/media/techniques/prolonged-speech_tutorial_portada.webp',
  '/media/techniques/box-breathing_portada.webp',
  '/media/techniques/box-breathing_tutorial_portada.webp',
  '/media/techniques/pull-out_portada.webp',
  '/media/techniques/pull-out_tutorial_portada.webp',
  '/media/techniques/cancellation_portada.webp',
  '/media/techniques/cancellation_tutorial_portada.webp',
];

// Videos clínicos institucionales precacheados o en demanda offline (14 MP4: 7 estaciones + 7 tutoriales)
const CLINICAL_MEDIA = [
  '/media/techniques/syllable-timed-speech_avatar_final.mp4',
  '/media/techniques/syllable-timed-speech_tutorial.mp4',
  '/media/techniques/easy-onset_avatar_final.mp4',
  '/media/techniques/easy-onset_tutorial.mp4',
  '/media/techniques/light-contact_avatar_final.mp4',
  '/media/techniques/light-contact_tutorial.mp4',
  '/media/techniques/prolonged-speech_avatar_final.mp4',
  '/media/techniques/prolonged-speech_tutorial.mp4',
  '/media/techniques/box-breathing_avatar_final.mp4',
  '/media/techniques/box-breathing_tutorial.mp4',
  '/media/techniques/pull-out_avatar_final.mp4',
  '/media/techniques/pull-out_tutorial.mp4',
  '/media/techniques/cancellation_avatar_final.mp4',
  '/media/techniques/cancellation_tutorial.mp4',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // 1. Precarga atómica del app shell y las 14 portadas WebP (~0.75 MB)
      await cache.addAll(STATIC_ASSETS);
      // 2. Precarga resiliente de los 14 MP4s (~18.71 MB) sin abortar la instalación por cuota o red móvil lenta
      await Promise.allSettled(
        CLINICAL_MEDIA.map((url) =>
          cache.add(url).catch(() => null)
        )
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

/**
 * Genera una respuesta HTTP 206 Partial Content a partir de una respuesta 200 completa
 * para compatibilidad con reproducción y búsqueda de `<video>` en Safari iOS (WebKit).
 */
async function buildRangeResponse(response, rangeHeader) {
  const match = /^bytes=(\d*)-(\d*)$/.exec((rangeHeader || '').trim());
  if (!match) return response;

  const fullBuffer = await response.arrayBuffer();
  const totalSize = fullBuffer.byteLength;
  const startRaw = match[1];
  const endRaw = match[2];

  let start;
  let end;
  if (startRaw === '' && endRaw === '') {
    return response;
  } else if (startRaw === '') {
    const suffixLength = Number.parseInt(endRaw, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${totalSize}` },
      });
    }
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  } else {
    start = Number.parseInt(startRaw, 10);
    end = endRaw === '' ? totalSize - 1 : Math.min(Number.parseInt(endRaw, 10), totalSize - 1);
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= totalSize || end < start) {
    return new Response(null, {
      status: 416,
      headers: { 'Content-Range': `bytes */${totalSize}` },
    });
  }

  const chunk = fullBuffer.slice(start, end + 1);
  return new Response(chunk, {
    status: 206,
    statusText: 'Partial Content',
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'video/mp4',
      'Content-Range': `bytes ${start}-${end}/${totalSize}`,
      'Content-Length': String(chunk.byteLength),
      'Accept-Ranges': 'bytes',
    },
  });
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // 1. Estrategia Cache-First para Videos y Multimedia de Técnicas (soporte Range 206 para Safari iOS)
  if (url.pathname.startsWith('/media/techniques/')) {
    const rangeHeader = event.request.headers.get('range');
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cachedResponse =
          (await cache.match(url.pathname)) || (await cache.match(event.request));
        if (cachedResponse) {
          if (rangeHeader && cachedResponse.status === 200) {
            return buildRangeResponse(cachedResponse, rangeHeader);
          }
          return cachedResponse;
        }
        try {
          const networkResponse = await fetch(event.request);
          // Per Cache API spec, cache.put() only accepts 200 full responses (206 throws TypeError).
          if (networkResponse && networkResponse.status === 200) {
            const cacheKey = rangeHeader ? url.pathname : event.request;
            await cache.put(cacheKey, networkResponse.clone());
            if (rangeHeader) {
              return buildRangeResponse(networkResponse, rangeHeader);
            }
          }
          return networkResponse;
        } catch {
          const fallback = await cache.match(url.pathname);
          if (fallback && rangeHeader && fallback.status === 200) {
            return buildRangeResponse(fallback, rangeHeader);
          }
          return fallback || Response.error();
        }
      })
    );
    return;
  }

  // 2. Estrategia Network-First con Fallback a Cache para Páginas y Navegación
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          if (event.request.headers.get('accept')?.includes('text/html')) {
            return caches.match('/');
          }
        });
      })
  );
});
