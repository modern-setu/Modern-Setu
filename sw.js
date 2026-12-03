const CACHE = "setu-v11";
const FILES = ["./","index.html","login.html","signup.html","forgot.html","dashboard.html","profile.html","style.css","script.js","site.js","layout.js","theme.css","faq.html","notes.html","tests.html","appnav.js","contact.html","auth.js","logo.png","icon-192.png","icon-512.png","offline.html"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return; // Supabase/CDN: network only
  e.respondWith(fetch(e.request).then(r => {
    // Only cache good responses (never 404/500 pages)
    if (r.ok && r.type === "basic") { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === "navigate" ? caches.match("offline.html") : Response.error()))));
});
