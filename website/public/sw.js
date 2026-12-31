// Offline copies. The public pages are saved on the first visit; the app and recordings only after they have opened.
const V = "ddbb4bd5bd03", PUB = "iqra-web-" + V, APP = "iqra-app-" + V;
const CORE = ["./", "app.html", "fonts/amiri-arabic-400-normal.woff2", "fonts/amiri-arabic-700-normal.woff2", "fonts/amiri-latin-400-normal.woff2", "fonts/amiri-latin-700-normal.woff2", "fonts/amiri-latin-ext-400-normal.woff2", "fonts/amiri-latin-ext-700-normal.woff2", "fonts/baloo-bhaijaan-2-arabic-500-normal.woff2", "fonts/baloo-bhaijaan-2-arabic-700-normal.woff2", "fonts/baloo-bhaijaan-2-arabic-800-normal.woff2", "fonts/baloo-bhaijaan-2-latin-500-normal.woff2", "fonts/baloo-bhaijaan-2-latin-700-normal.woff2", "fonts/baloo-bhaijaan-2-latin-800-normal.woff2", "fonts/baloo-bhaijaan-2-latin-ext-500-normal.woff2", "fonts/baloo-bhaijaan-2-latin-ext-700-normal.woff2", "fonts/baloo-bhaijaan-2-latin-ext-800-normal.woff2", "fonts/fonts.css", "fonts/lilita-one-latin-400-normal.woff2", "fonts/lilita-one-latin-ext-400-normal.woff2", "fonts/nunito-latin-600-normal.woff2", "fonts/nunito-latin-700-normal.woff2", "fonts/nunito-latin-800-normal.woff2", "fonts/nunito-latin-900-normal.woff2", "fonts/nunito-latin-ext-600-normal.woff2", "fonts/nunito-latin-ext-700-normal.woff2", "fonts/nunito-latin-ext-800-normal.woff2", "fonts/nunito-latin-ext-900-normal.woff2", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "img/funpark.jpg", "img/journey.jpg", "img/lesson.jpg", "img/library.jpg", "img/salah.jpg", "img/stories.jpg", "img/surah.jpg", "manifest.webmanifest", "privacy.html", "qrcode.js", "sign-in.html", "sign-up.html", "site.css", "site.js"], AUDIO = ["audio/001001.mp3", "audio/001002.mp3", "audio/001003.mp3", "audio/001004.mp3", "audio/001005.mp3", "audio/001006.mp3", "audio/001007.mp3", "audio/105001.mp3", "audio/105002.mp3", "audio/105003.mp3", "audio/105004.mp3", "audio/105005.mp3", "audio/106001.mp3", "audio/106002.mp3", "audio/106003.mp3", "audio/106004.mp3", "audio/107001.mp3", "audio/107002.mp3", "audio/107003.mp3", "audio/107004.mp3", "audio/107005.mp3", "audio/107006.mp3", "audio/107007.mp3", "audio/108001.mp3", "audio/108002.mp3", "audio/108003.mp3", "audio/109001.mp3", "audio/109002.mp3", "audio/109003.mp3", "audio/109004.mp3", "audio/109005.mp3", "audio/109006.mp3", "audio/110001.mp3", "audio/110002.mp3", "audio/110003.mp3", "audio/111001.mp3", "audio/111002.mp3", "audio/111003.mp3", "audio/111004.mp3", "audio/111005.mp3", "audio/112001.mp3", "audio/112002.mp3", "audio/112003.mp3", "audio/112004.mp3", "audio/113001.mp3", "audio/113002.mp3", "audio/113003.mp3", "audio/113004.mp3", "audio/113005.mp3", "audio/114001.mp3", "audio/114002.mp3", "audio/114003.mp3", "audio/114004.mp3", "audio/114005.mp3", "audio/114006.mp3"];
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
