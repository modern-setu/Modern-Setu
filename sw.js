const CACHE = "setu-v40";
const FILES = ["./", "index.html", "admin.html", "login.html", "signup.html", "forgot.html", "dashboard.html", "profile.html", "features.html", "teachers.html", "chat.html", "ask.html", "community.html", "channels.html", "groups.html", "study.html", "verify.html", "common.js", "style.css", "app.css", "dark.css", "script.js", "site.js", "layout.js", "theme.css", "darkmode.js", "themes-art.js", "ai.js", "faq.html", "notes.html", "tests.html", "appnav.js", "contact.html", "auth.js", "privacy.html", "terms.html", "manifest.json", "logo.png", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "offline.html", "settings.html", "shared.html", "models.html", "courses.js", "xp.js", "share.js", "help.html", "flashcards.html", "ui.js", "store.js", "guide.js", "feature-hub.js", "models/cube.glb", "models/pyramid.glb", "models/cone.glb", "models/cylinder.glb", "models/sphere.glb", "models/torus.glb"];
// Files from these other sites are also kept (the Supabase library and the fonts), so repeat visits are instant.
const KEEP_HOSTS = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];

// One missing file must not break the whole install, so add them one by one.
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

// Pages, scripts and styles: NETWORK FIRST. Online users always get the newest code (so old and new files never mix);
// offline users get the saved copy.
// Images, fonts and the Supabase library: saved copy first, refreshed in the background.
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET") return;
  const same = url.origin === location.origin;
  if (!same && !KEEP_HOSTS.includes(url.hostname)) return;        // Supabase API etc: always live
  const key = same ? url.origin + url.pathname : req.url;           // ignore ?u= / ?stream= so the cache cannot grow without limit
  const isCode = same && (req.mode === "navigate" || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith("/"));

  e.respondWith(caches.open(CACHE).then(async cache => {
    if (isCode) {
      try {
        const r = await fetch(req, { cache: "no-cache" });
        if (r && r.ok && r.type === "basic") cache.put(key, r.clone()); // never keep 404/500
        return r;
      } catch (err) {
        const saved = await cache.match(key);
        if (saved) return saved;
        return req.mode === "navigate" ? ((await cache.match("offline.html")) || Response.error()) : Response.error();
      }
    }
    const saved = await cache.match(key);
    const live = fetch(req).then(r => {
      if (r && (r.type === "opaque" || (r.ok && (r.type === "basic" || r.type === "cors")))) cache.put(key, r.clone());
      return r;
    }).catch(() => null);
    if (saved) { e.waitUntil(live); return saved; }
    const r = await live;
    return r || (req.mode === "navigate" ? ((await cache.match("offline.html")) || Response.error()) : Response.error());
  }));
});
