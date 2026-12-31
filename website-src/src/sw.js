// Offline copies. The public pages are saved on the first visit; the app and recordings only after they have opened.
const V = "__VERSION__", PUB = "iqra-web-" + V, APP = "iqra-app-" + V;
const CORE = __CORE__, AUDIO = __AUDIO__;
const plain = r => r.redirected ? r.blob().then(b => new Response(b, { status: 200, headers: { "Content-Type": r.headers.get("Content-Type") || "text/html" } })) : Promise.resolve(r);
const save = (name, u) => fetch(u, { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(u + " " + r.status); return plain(r); }).then(r => caches.open(name).then(c => c.put(u, r)));
const forget = () => caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("iqra-app-")).map(k => caches.delete(k))));
self.addEventListener("install", e => e.waitUntil(Promise.all(CORE.map(u => save(PUB, u))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("iqra-") && k !== PUB && k !== APP).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("message", e => {
  if (e.data === "save-app") e.waitUntil(caches.open(APP).then(c => c.keys()).then(k => k.length > AUDIO.length ? null : save(APP, "play").then(() => Promise.all(AUDIO.map(u => save(APP, u))))).catch(() => {}));
  if (e.data === "forget-app") e.waitUntil(forget());
});
const part = (r, h) => r.arrayBuffer().then(b => { const m = /bytes=(\d*)-(\d*)/.exec(h) || [], n = b.byteLength, a = m[1] ? +m[1] : Math.max(0, n - (+m[2] || n)), z = m[1] && m[2] ? Math.min(+m[2], n - 1) : n - 1; return new Response(b.slice(a, z + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": `bytes ${a}-${z}/${n}`, "Accept-Ranges": "bytes" } }); });
self.addEventListener("fetch", e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || u.origin !== self.location.origin || u.pathname.startsWith("/api/")) return;
  if (q.mode === "navigate") {
    if (u.pathname === "/play") {
      e.respondWith(fetch(q).then(r => {
        if (r.type === "opaqueredirect") { e.waitUntil(forget()); return r; }          // no longer signed in: drop the saved copy
        if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(APP).then(x => x.put("play", c))); return r; }
        return r.status >= 500 ? caches.match("play").then(h => h || r) : r;
      }).catch(() => caches.match("play").then(h => h || caches.match("./"))));
      return;
    }
    const f = u.pathname.slice(1), key = f && CORE.includes(f) ? f : f && CORE.includes(f + ".html") ? f + ".html" : "./";
    e.respondWith(fetch(q).catch(() => caches.match(key)));
    return;
  }
  const rg = q.headers.get("range");
  if (rg) { e.respondWith(caches.match(u.href).then(h => h ? part(h, rg) : fetch(q))); return; }
  e.respondWith(caches.match(q).then(h => h || fetch(q)));
});
