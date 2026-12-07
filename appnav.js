// Bottom app bar + dark mode + settings menu for logged-in pages
(function () {
    const page = location.pathname.split("/").pop() || "index.html";
    const GROUP = {"dashboard.html": "dashboard.html", "features.html": "features.html", "ask.html": "features.html", "notes.html": "features.html", "tests.html": "features.html", "teachers.html": "teachers.html", "chat.html": "chat.html", "profile.html": "profile.html"};
    const items = [["dashboard.html", "🏠", "Home"], ["features.html", "✨", "Features"], ["teachers.html", "🎓", "Teachers"], ["chat.html", "💬", "Chat"], ["profile.html", "👤", "Profile"]];
    const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    window.okAv = function (u) { return typeof supabaseUrl !== "undefined" && typeof u === "string" && u.indexOf(supabaseUrl + "/storage/v1/object/public/avatars/") === 0; };
    window.peopleHtml = function (rows) {
        return '<ul class="space-y-2">' + rows.map(function (p) {
            const av = window.okAv(p.avatar_url) ? '<img src="' + esc(p.avatar_url) + '" alt="" class="w-full h-full object-cover">' : esc((p.full_name || "?").charAt(0).toUpperCase());
            return '<li><a href="profile.html?u=' + encodeURIComponent(p.username) + '" class="flex items-center gap-3 p-2 border rounded-xl hover:bg-violet-50"><span class="w-10 h-10 shrink-0 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold overflow-hidden">' + av + '</span><span class="min-w-0"><b class="block truncate">' + esc(p.full_name || "Learner") + '</b><small class="text-gray-500">@' + esc(p.username) + (p.role === "teacher" ? " · Teacher" : "") + "</small></span></a></li>";
        }).join("") + "</ul>";
    };
    // ---- bottom bar styles (the theme itself is handled by darkmode.js) ----
    const st = document.createElement("style");
    st.textContent = "body{padding-bottom:76px}#appnav{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:space-around;background:#fff;border-top:1px solid #e5e7eb;padding:6px 0 calc(6px + env(safe-area-inset-bottom,0px))}#appnav a{flex:1;text-align:center;font:600 12px system-ui,sans-serif;color:#6b7280;padding:4px}#appnav a b{display:block;font-size:20px}#appnav a.on{color:#6d28d9}" +
        "html.dark #appnav{background:#1c1940;border-color:#322e5e}html.dark #appnav a{color:#b4aed6}html.dark #appnav a.on{color:#c4b5fd}";
    document.head.appendChild(st);
    // ---- bottom nav ----
    const n = document.createElement("nav"); n.id = "appnav"; n.setAttribute("aria-label", "App");
    n.innerHTML = items.map(i => '<a href="' + i[0] + '" class="' + (i[0] === GROUP[page] ? "on" : "") + '"><b>' + i[1] + "</b>" + i[2] + "</a>").join("");
    document.body.appendChild(n);
    const later = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 2500 }); } : function (f) { setTimeout(f, 400); };
    if (typeof db !== "undefined") later(function () { db.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        db.from("messages").select("*", {count: "exact", head: true}).eq("receiver", r.data.session.user.id).is("read_at", null).then(function (x) {
            const b = n.querySelector('a[href="chat.html"] b');
            if (x.count && b) b.insertAdjacentHTML("beforeend", '<i style="font-size:10px;background:#ef4444;color:#fff;border-radius:99px;padding:0 5px;font-style:normal;margin-left:2px">' + x.count + "</i>");
        });
    }); });
    // ---- header: dark toggle + settings ----
    const h = document.querySelector("header");
    if (h) {
        const box = document.createElement("div"); box.className = "relative flex items-center gap-2";
        box.innerHTML = '<button type="button" id="dmBtn" class="w-10 h-10 rounded-full border bg-white" aria-label="Toggle dark mode"></button>' +
            '<button type="button" id="stBtn" class="px-3 h-10 rounded-full border bg-white text-sm font-medium" aria-haspopup="true" aria-expanded="false">⚙️ Settings</button>' +
            '<div id="stMenu" class="hidden absolute right-0 top-12 w-56 bg-white border rounded-2xl shadow-xl p-2 z-50 text-sm">' +
            '<a class="block p-2 rounded-lg hover:bg-violet-50" href="profile.html">👤 My profile</a>' +
            '<button type="button" id="dmBtn2" class="block w-full text-left p-2 rounded-lg hover:bg-violet-50"></button>' +
            '<a class="block p-2 rounded-lg hover:bg-violet-50" href="contact.html">✉️ Help &amp; contact</a>' +
            '<a class="block p-2 rounded-lg hover:bg-violet-50" href="privacy.html">🔒 Privacy policy</a>' +
            '<button type="button" id="lgBtn" class="block w-full text-left p-2 rounded-lg hover:bg-red-50 text-red-600 font-semibold">Log out</button></div>';
        h.appendChild(box);
        const isDark = () => document.documentElement.classList.contains("dark");
        const label = () => { document.getElementById("dmBtn").textContent = isDark() ? "☀️" : "🌙"; document.getElementById("dmBtn2").textContent = isDark() ? "☀️ Light mode" : "🌙 Dark mode"; };
        const flip = () => { if (window.setuTheme) window.setuTheme.toggle(); };
        document.addEventListener("setu-theme", label);
        label();
        document.getElementById("dmBtn").onclick = flip; document.getElementById("dmBtn2").onclick = flip;
        const menu = document.getElementById("stMenu"), btn = document.getElementById("stBtn");
        btn.onclick = e => { e.stopPropagation(); const open = menu.classList.toggle("hidden") === false; btn.setAttribute("aria-expanded", open); };
        document.addEventListener("click", e => { if (!menu.contains(e.target)) { menu.classList.add("hidden"); btn.setAttribute("aria-expanded", "false"); } });
        document.getElementById("lgBtn").onclick = async () => { try { await db.auth.signOut(); } catch (e) {} location.href = "index.html"; };
    }
})();
