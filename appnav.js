// Bottom app bar for logged-in pages
(function () {
    const p = location.pathname.split("/").pop() || "index.html";
    const items = [["dashboard.html", "🏠", "Home"], ["notes.html", "📝", "Notes"], ["tests.html", "🧪", "Tests"], ["profile.html", "👤", "Profile"]];
    const s = document.createElement("style");
    s.textContent = "body{padding-bottom:76px}#appnav{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:space-around;background:#fff;border-top:1px solid #e5e7eb;padding:6px 0 calc(6px + env(safe-area-inset-bottom,0px))}#appnav a{flex:1;text-align:center;font:600 12px system-ui,sans-serif;color:#6b7280;padding:4px}#appnav a b{display:block;font-size:20px}#appnav a.on{color:#6d28d9}";
    document.head.appendChild(s);
    const n = document.createElement("nav"); n.id = "appnav"; n.setAttribute("aria-label", "App");
    n.innerHTML = items.map(function (i) { return '<a href="' + i[0] + '" class="' + (i[0] === p ? "on" : "") + '"><b>' + i[1] + "</b>" + i[2] + "</a>"; }).join("");
    document.body.appendChild(n);
})();
