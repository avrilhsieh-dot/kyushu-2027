// 版本：4fe3df43e1（每次更新自動變更）
const C = "kyushu-4fe3df43e1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  const isPage = e.request.mode === "navigate" || u.pathname.endsWith(".html") || u.pathname.endsWith("/");
  if (isPage) {
    // 網頁：先抓最新版，沒網路時用離線版
    e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r => { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match("./"))));
  } else {
    // 圖片等：先用離線存檔，沒有再下載
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(C).then(x => x.put(e.request, c)); return res; })));
  }
});
