// Cho phép mở checklist khi mất mạng. Đổi VERSION mỗi lần sửa index.html để máy người dùng lấy bản mới.
const VERSION = 'ht-checklist-v11-1';
const CORE = ['./', 'index.html', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Trang chính: lấy bản mới khi có mạng, mất mạng thì dùng bản đã lưu.
  if (req.mode === 'navigate' || (url.origin === location.origin && CORE.some(p => url.pathname.endsWith(p.replace('./', '/'))))) {
    e.respondWith(fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
    return;
  }
  // Thư viện PDF, font: dùng bản đã lưu, chưa có thì tải rồi lưu.
  if (/cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(url.host)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return res; })));
  }
});
