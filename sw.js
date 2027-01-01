/* حانوتي — Service Worker: التطبيق كامل يخدم بلا أنترنت.
   ASSETS فيها غير الملفات اللي كاينة بالصح في نسخة الريبو (index.html ملف واحد
   فيه الخطوط والأيقونات مضمّنة)، وكل ملف كيتزاد بوحدو باش إلا نقص واحد ما يطيحش التثبيت. */
const CACHE = 'hanouti-v60-1';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './vendor/qrcode.js',
  './vendor/zxing.min.js',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.allSettled(ASSETS.map((a) => c.add(a))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* الشبكة أولاً: التحديثات توصل مباشرة ملي كاين أنترنت، والكاش غير للخدمة بلا أنترنت */
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true })
        .then((hit) => hit || caches.match('./index.html'))
    )
  );
});
