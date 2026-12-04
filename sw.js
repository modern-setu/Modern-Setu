const CACHE = "setu-v12";
const FILES = ["./", "index.html", "login.html", "signup.html", "forgot.html", "dashboard.html", "profile.html", "style.css", "script.js", "site.js", "layout.js", "theme.css", "faq.html", "notes.html", "tests.html", "appnav.js", "contact.html", "auth.js", "privacy.html", "terms.html", "manifest.json", "logo.png", "icon-192.png", "icon-512.png", "offline.html"];
// One missing file must not break the whole install, so add them one by one.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return; // Supabase / CDN: network only
  const key = url.origin + url.pathname; // ignore ?u= and ?stream= so the cache cannot grow without limit
  e.respondWith(fetch(req).then(r => {
    if (r.ok && r.type === "basic") { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); } // never cache 404/500
    return r;
  }).catch(() => caches.match(key).then(r => r || (req.mode === "navigate" ? caches.match("offline.html") : Response.error()))));
});
