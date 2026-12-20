/* عمل بلا إنترنت بالكامل: تخزين مسبق لكل ملفات الموقع */
var VERSION = "islamcert-v7";
var ASSETS = [
  "./",
  "index.html",
  "css/styles.css",
  "js/vendor/qrcode.js",
  "js/vendor/qrcode-utf8.js",
  "js/i18n.js",
  "js/dates.js",
  "js/render.js",
  "js/pdf.js",
  "js/export.js",
  "js/app.js",
  "manifest.webmanifest",
  "assets/qr-byenah.png",
  "assets/icon-192.png",
  "assets/icon-512.png",
  "assets/icon-180.png",
  "assets/icon-maskable-192.png",
  "assets/icon-maskable-512.png",
  "assets/fonts/cairo-var-arabic.woff2",
  "assets/fonts/cairo-var-latin.woff2",
  "assets/fonts/amiri-400-arabic.woff2",
  "assets/fonts/amiri-700-arabic.woff2",
  "assets/fonts/reemkufi-600-arabic.woff2",
  "assets/fonts/notonaskh-400-arabic.woff2",
  "assets/fonts/almarai-400-arabic.woff2",
  "assets/fonts/almarai-700-arabic.woff2",
  "assets/fonts/tajawal-400-arabic.woff2",
  "assets/fonts/tajawal-700-arabic.woff2",
  "assets/fonts/elmessiri-400-arabic.woff2",
  "assets/fonts/arefruqaa-400-arabic.woff2",
  "assets/fonts/arefruqaa-700-arabic.woff2",
  "assets/fonts/rakkas-400-arabic.woff2",
  "assets/fonts/inter-var-latin.woff2",
  "assets/fonts/playfair-700-latin.woff2"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return Promise.all(ASSETS.map(function (a) {
      return c.add(new Request(a, { cache: "reload" })).catch(function () { });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copy); }).catch(function () { });
        return res;
      }).catch(function () {
        return caches.match("index.html");
      });
    })
  );
});
