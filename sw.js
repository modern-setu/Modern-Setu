const CACHE = "setu-v19";
const FILES = ["./", "index.html", "login.html", "signup.html", "forgot.html", "dashboard.html", "profile.html", "features.html", "teachers.html", "chat.html", "ask.html", "style.css", "app.css", "dark.css", "script.js", "site.js", "layout.js", "theme.css", "darkmode.js", "ai.js", "faq.html", "notes.html", "tests.html", "appnav.js", "contact.html", "auth.js", "privacy.html", "terms.html", "manifest.json", "logo.png", "icon-192.png", "icon-512.png", "offline.html"];
// Files from these other sites are also kept (the Supabase library and the fonts), so repeat visits are instant.
const KEEP_HOSTS = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];

// One missing file must not break the whole install, so add them one by one.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  const same = url.origin === location.origin;
  if (!same && !KEEP_HOSTS.includes(url.hostname)) return;        // Supabase API etc: always live
  const key = same ? url.origin + url.pathname : req.url;           // ignore ?u= / ?stream= so the cache cannot grow without limit
  const keep = (cache, r) => { if (r && (r.type === "opaque" || (r.ok && (r.type === "basic" || r.type === "cors")))) cache.put(key, r.clone()); return r; }; // never keep 404/500

  if (req.mode === "navigate") {
    // Pages: network first, so every update (and every security fix) arrives at once.
    // If the network is slow (3 s) or offline, the saved copy is shown instead.
    e.respondWith(caches.open(CACHE).then(async cache => {
      const net = fetch(req).then(r => keep(cache, r));
      e.waitUntil(net.catch(() => null));
      try { return await Promise.race([net, new Promise((_, no) => setTimeout(no, 3000))]); }
      catch (_) { return (await cache.match(key)) || (await net.catch(() => null)) || (await caches.match("offline.html")) || Response.error(); }
    }));
    return;
  }
  // Scripts, styles, images, fonts: instant from the saved copy, refreshed quietly in the background.
  e.respondWith(caches.open(CACHE).then(async cache => {
    const saved = await cache.match(key);
    const live = fetch(req).then(r => keep(cache, r)).catch(() => null);
    if (saved) { e.waitUntil(live); return saved; }
    return (await live) || Response.error();
  }));
});
