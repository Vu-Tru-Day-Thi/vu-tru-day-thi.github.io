/* Tàu Vũ Trụ Dậy Thì: dùng được khi mất mạng */
var C = 'tvtdt-v16';
var CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (/script\.google(usercontent)?\.com|youtube|googlevideo|ytimg/.test(u.hostname)) return; /* máy chủ tài khoản, video: luôn lấy từ mạng */
  if (u.hostname === 'cdnjs.cloudflare.com' || /fonts\.(googleapis|gstatic)\.com/.test(u.hostname)) {
    e.respondWith(caches.open(C).then(function (c) { return c.match(r).then(function (hit) { return hit || fetch(r).then(function (res) { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }); }); }));
    return;
  }
  if (u.origin !== location.origin || /\.(mp4|docx)$/.test(u.pathname)) return; /* phim và tài liệu: trình duyệt tự tải */
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(r, { ignoreSearch: r.mode === 'navigate' }).then(function (hit) {
      var net = fetch(r).then(function (res) { if (res.ok) c.put(r.mode === 'navigate' ? './index.html' : r, res.clone()); return res; }).catch(function () { return hit || c.match('./index.html'); });
      return hit || net;
    });
  }));
});
