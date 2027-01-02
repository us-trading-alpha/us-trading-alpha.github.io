// 2026-12-31
// オフライン用: 一度開いたページとデータを端末に保存し、電波がないときはそれを表示する。
// ネットにつながるときは常に最新を取りに行く(待ちすぎたら保存分を先に出し、裏で更新)。
const CACHE = 'sa-offline-v1';
const SHELL = ["./", "d3.min.js", "lwc.js", "methods.js", "msum.js", "flows.js", "rsrank.js", "research.js", "pa.js", "glossary.js", "glossary.json", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];
const WAIT = 4000;
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.all(SHELL.map((u) => fetch(u, {cache: 'no-cache'}).then((r) => r.ok && c.put(u, r)).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('sa-offline-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
function keyOf(req) {
  const u = new URL(req.url);
  if (req.mode === 'navigate' || u.pathname.endsWith('/')) return new URL('./', self.registration.scope).href;
  return u.origin + u.pathname;
}
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const key = keyOf(req);
  e.respondWith(caches.open(CACHE).then((c) => {
    // 機内Wi-Fiのログイン画面などに転送された応答は保存しない
    const net = fetch(req, {cache: 'no-cache'}).then((r) => { if (!r.ok || r.redirected) throw new Error('bad'); c.put(key, r.clone()).catch(() => {}); return r; });
    return c.match(key).then((hit) => {
      if (!hit) return net.catch(() => fetch(req));
      e.waitUntil(net.catch(() => {}));
      return Promise.race([net.catch(() => hit), new Promise((ok) => setTimeout(() => ok(hit), WAIT))]);
    });
  }));
});
