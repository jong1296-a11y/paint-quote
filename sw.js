/* Service worker for PAINT CALC · 페인트 견적 계산기 — offline-first shell
   v3: 내 회사 정보(상호·대표·연락처·사업자번호·주소·입금 계좌·안내 문구) 설정 추가,
       견적서 A4·PDF·PNG에 발행사 정보 자동 반영. 이전 캐시(paint-quote-pwa-v2) 무효화
   build 2026-12-07e */
const CACHE = 'paint-quote-pwa-v3';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './brand-colors.json',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && new URL(req.url).origin === self.location.origin) {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => {
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return Response.error();
      });
    })
  );
});
