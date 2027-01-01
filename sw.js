// Tum yollar goreli: GitHub Pages /eksik-sepet/ altinda da calisir.
const CACHE = "eksik-sepet-79d15e8196";
const OCR = "eksik-sepet-ocr-5.1.1";
const SHELL = ["./", "app.js", "icons/apple-touch-icon.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "index.html", "manifest.webmanifest", "platform.js", "privacy.html", "pwa.js", "share.js", "styles.css"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("eksik-sepet-") && k !== CACHE && k !== OCR).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const ocr = url.pathname.includes("/vendor/");
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request).then((res) => {
      if (ocr && res.ok) { const copy = res.clone(); e.waitUntil(caches.open(OCR).then((c) => c.put(e.request, copy))); }
      return res;
    }).catch((err) => { if (e.request.mode === "navigate") return caches.match("index.html"); throw err; }))
  );
});
