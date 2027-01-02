/* حانوتي — Service Worker: التطبيق كامل يخدم بلا أنترنت.
   ASSETS فيها غير الملفات اللي كاينة بالصح في نسخة الريبو (index.html ملف واحد
   فيه الخطوط والأيقونات مضمّنة)، وكل ملف كيتزاد بوحدو باش إلا نقص واحد ما يطيحش التثبيت. */
const CACHE = 'hanouti-v102';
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
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  /* version.json ما كيتكاشاش: فحص التحديث خاصو يكون جديد ديما */
  const noCache = url.pathname.endsWith('/version.json');
  /* غير ملفات التطبيق: admin/tests/legal/download ما كيتكاشاوش هنا */
  const appPath = !/\/(admin|tests|legal|download|themes)\//.test(url.pathname);
  e.respondWith(
    fetch(e.request).then((res) => {
      if (res && res.ok && !noCache && appPath) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      }
      return res;
    }).catch(() =>
      caches.match(e.request, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        /* غير التنقّل كيرجع لـindex؛ سكريبت/ستايل ما كياخدش HTML */
        if (e.request.mode === 'navigate') return caches.match('./index.html');
        return new Response('', { status: 504, statusText: 'offline' });
      })
    )
  );
});
