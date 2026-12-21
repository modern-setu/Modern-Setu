// Bottom app bar (Home, Community, + Create, Chat, Profile) + header buttons (help, dark mode, settings).
// Account, privacy and blocked-user controls now live in settings.html (WhatsApp / Instagram style).
(function () {
    "use strict";
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const GROUP = { "dashboard.html": "dashboard.html", "features.html": "dashboard.html", "ask.html": "dashboard.html", "notes.html": "dashboard.html", "tests.html": "dashboard.html", "study.html": "dashboard.html", "flashcards.html": "dashboard.html", "models.html": "dashboard.html", "shared.html": "chat.html", "help.html": "dashboard.html", "teachers.html": "community.html", "community.html": "community.html", "channels.html": "community.html", "groups.html": "community.html", "verify.html": "profile.html", "settings.html": "profile.html", "chat.html": "chat.html", "profile.html": "profile.html" };
    const PATHS = {
        home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
        globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18"/><path d="M12 3c-3 3-3 15 0 18"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
        gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
        moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8"/><path d="M12 17h.01"/>'
    };
    const ic = (k, s) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + (s || 24) + '" height="' + (s || 24) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + PATHS[k] + "</svg>";
    window.setuIcon = ic;
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const BADGE = '<span title="Verified account" aria-label="Verified" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#6d28d9;color:#fff;font-size:11px;font-weight:700;line-height:1;vertical-align:middle;margin-left:3px">✓</span>';
    function vtick(p) { if (!p.teacher_verified) return ""; const stu = !p.role || p.role === "student", t = stu ? "Verified student" : "Verified account"; return BADGE.replace('title="Verified account" aria-label="Verified"', 'title="' + t + '" aria-label="' + t + '"').replace("#6d28d9", stu ? "#16a34a" : "#6d28d9"); }
    window.okAv = function (u) { return typeof supabaseUrl !== "undefined" && typeof u === "string" && u.indexOf(supabaseUrl + "/storage/v1/object/public/avatars/") === 0; };
    window.peopleHtml = function (rows) {
        return '<ul class="space-y-2">' + rows.map(function (p) {
            const av = window.okAv(p.avatar_url) ? '<img src="' + esc(p.avatar_url) + '" alt="" class="w-full h-full object-cover">' : esc((p.full_name || "?").charAt(0).toUpperCase());
            return '<li><a href="profile.html?u=' + encodeURIComponent(p.username) + '" class="flex items-center gap-3 p-2 border rounded-xl hover:bg-violet-50"><span class="w-10 h-10 shrink-0 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold overflow-hidden">' + av + '</span><span class="min-w-0"><b class="block truncate">' + esc(p.full_name || "Learner") + vtick(p) + '</b><small class="text-gray-500">@' + esc(p.username) + (p.role && p.role !== "student" ? " · " + ({ teacher: "Teacher", creator: "Creator", institute: "Institute", mentor: "Mentor" }[p.role] || "") : "") + "</small></span></a></li>";
        }).join("") + "</ul>";
    };

    // load a helper script once, then run cb
    function need(src, test, cb) {
        if (test()) return cb && cb();
        let s = document.querySelector('script[data-need="' + src + '"]');
        if (!s) { s = document.createElement("script"); s.src = src; s.dataset.need = src; s.addEventListener("load", () => { s.dataset.done = "1"; }); document.head.appendChild(s); }
        if (s.dataset.done === "1") { if (test()) return cb && cb(); }
        s.addEventListener("load", () => cb && cb());
    }

    const st = document.createElement("style");
    st.textContent = "body{padding-bottom:84px}" +
        "#appnav{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;align-items:flex-end;justify-content:space-around;background:var(--c-card,#fff);border-top:1px solid var(--c-line,#e5e7eb);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 20px rgba(49,46,129,.06)}" +
        "#appnav a,#appnav button.nv{flex:1;min-width:0;text-align:center;font:600 11px system-ui,sans-serif;color:var(--c-mut,#6b7280);padding:2px 0;background:none;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
        "#appnav .nv b{display:flex;align-items:center;justify-content:center;position:relative;width:54px;height:30px;margin:0 auto 2px;border-radius:15px;transition:background .15s,color .15s}" +
        "#appnav .nv.on{color:var(--c-p,#6d28d9)}#appnav .nv.on b{background:var(--c-soft,#f5f3ff)}#appnav .nv.on b svg{stroke-width:2.5}" +
        "#appnav .nv b img.nav-av{width:26px;height:26px;border-radius:50%;object-fit:cover;border:2px solid transparent}#appnav .nv.on b img.nav-av{border-color:var(--c-p,#6d28d9)}" +
        "#appnav .nv.mk b{width:50px;height:40px;border-radius:14px;margin-top:-14px;background:linear-gradient(135deg,#8b5cf6,#4f46e5);color:#fff;box-shadow:0 8px 18px rgba(79,70,229,.45)}#appnav .nv.mk{color:var(--c-p,#6d28d9)}" +
        "#appnav .bdg{position:absolute;top:-4px;right:4px;font-size:10px;background:#ef4444;color:#fff;border-radius:99px;padding:0 5px;line-height:16px;min-width:16px;text-align:center;font-style:normal}" +
        ".hdr-box{display:flex;align-items:center;gap:8px}.hdr-btn{width:40px;height:40px;border-radius:50%;border:1px solid var(--c-line,#e5e7eb);background:var(--c-card,#fff);color:var(--c-ink,#1f2937);display:flex;align-items:center;justify-content:center}.hdr-btn:active{transform:scale(.95)}" +
        "@media(max-width:380px){.hdr-btn{width:36px;height:36px}.hdr-box{gap:5px}}";
    document.head.appendChild(st);

    // ---- bottom nav ----
    const items = [["dashboard.html", "home", "Home"], ["community.html", "globe", "Community"], ["#create", "plus", "Create"], ["chat.html", "chat", "Chat"], ["profile.html", "user", "Profile"]];
    const n = document.createElement("nav"); n.id = "appnav"; n.setAttribute("aria-label", "App");
    n.innerHTML = items.map(i => i[0] === "#create"
        ? '<button type="button" class="nv mk" id="nvCreate" aria-label="Create something new"><b>' + ic("plus", 26) + "</b>" + i[2] + "</button>"
        : '<a href="' + i[0] + '" class="nv ' + (i[0] === GROUP[page] ? "on" : "") + '"' + (i[0] === GROUP[page] ? ' aria-current="page"' : "") + "><b>" + ic(i[1]) + "</b>" + i[2] + "</a>").join("");
    document.body.appendChild(n);

    // ---- + Create sheet ----
    const CREATE = [
        ["🎬", "Upload a video lesson", "Paste a YouTube link (verified teachers)", "community.html?new=1&kind=video", "t-red"],
        ["📄", "Share notes or a course", "Verified teachers and creators", "community.html?new=1&kind=note", "t-green"],
        ["🤖", "Ask a doubt", "Get a step-by-step answer", "ask.html", "t-violet"],
        ["⏱️", "Start focus timer", "25 minutes, no distractions", "study.html", "t-indigo"],
        ["📝", "Write a note", "Keep your study notes", "notes.html?new=1", "t-blue"],
        ["🎯", "Add a goal", "Today, weekly or lifetime", "dashboard.html#goalsSec", "t-orange"],
        ["🧊", "Upload a 3D model", "Rotate and label objects", "models.html?new=1", "t-violet"],
        ["🃏", "Make flashcards", "Remember things faster", "flashcards.html?new=1", "t-pink"],
        ["🧪", "Create a test", "Your own questions", "tests.html?tab=create", "t-green"],
        ["❓", "Ask the community", "Post a question", "community.html?new=1", "t-cyan"],
        ["👥", "Start a study group", "Learn with friends", "groups.html?new=1", "t-purple"]
    ];
    function openCreate() {
        need("ui.js", () => !!window.SetuUI, () => {
            SetuUI.sheet('<h3>Create</h3><p class="sub">What do you want to do?</p><div class="s-card">' + CREATE.map(c => '<a class="s-row" href="' + c[3] + '"><span class="s-ic ' + c[4] + '">' + c[0] + '</span><span class="s-t"><b>' + c[1] + "</b><small>" + c[2] + '</small></span><span class="s-go">›</span></a>').join("") + "</div>", { label: "Create" });
        });
    }
    window.SetuNav = { openCreate };
    document.getElementById("nvCreate").addEventListener("click", openCreate);

    // ---- the person's own photo in the Profile tab ----
    const AVKEY = "setu-nav-av", pIcon = n.querySelector('a[href="profile.html"] b');
    window.setNavAvatar = function (url) {
        if (!pIcon) return;
        const ok = !!url && window.okAv(url);
        if (ok) { pIcon.textContent = ""; const im = document.createElement("img"); im.className = "nav-av"; im.alt = ""; im.src = url; pIcon.appendChild(im); }
        else pIcon.innerHTML = ic("user");
        try { if (ok) localStorage.setItem(AVKEY, url); else localStorage.removeItem(AVKEY); } catch (e) {}
    };
    try { const c = localStorage.getItem(AVKEY); if (c) window.setNavAvatar(c); } catch (e) {}
    if (typeof db !== "undefined") db.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        db.from("profiles").select("avatar_url").eq("id", r.data.session.user.id).maybeSingle().then(function (x) { if (x.data) window.setNavAvatar(x.data.avatar_url); });
    });

    // ---- unread messages badge on Chat (refreshes when you come back to the app) ----
    function badge() {
        if (typeof db === "undefined" || document.hidden) return;
        db.auth.getSession().then(function (r) {
            if (!r.data.session) return;
            db.from("messages").select("*", { count: "exact", head: true }).eq("receiver", r.data.session.user.id).is("read_at", null).then(function (x) {
                const b = n.querySelector('a[href="chat.html"] b'); if (!b) return;
                const old = b.querySelector(".bdg"); if (old) old.remove();
                if (x.count) b.insertAdjacentHTML("beforeend", '<i class="bdg">' + (x.count > 99 ? "99+" : x.count) + "</i>");
            });
        });
    }
    const later = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 2500 }); } : function (f) { setTimeout(f, 400); };
    later(badge); document.addEventListener("visibilitychange", badge); setInterval(badge, 90000);

    // ---- header: help, dark toggle, settings ----
    const h = document.querySelector("header");
    if (h) {
        const box = document.createElement("div"); box.className = "hdr-box";
        box.innerHTML = '<button type="button" id="hpBtn" class="hdr-btn" aria-label="Help for this page" title="Help">' + ic("help", 20) + "</button>" +
            '<button type="button" id="dmBtn" class="hdr-btn" aria-label="Switch Day / Dark mode" title="Day / Dark">' + ic("moon", 20) + "</button>" +
            '<a href="settings.html" id="stBtn" class="hdr-btn" aria-label="Settings" title="Settings">' + ic("gear", 20) + "</a>";
        h.appendChild(box);
        const g = id => document.getElementById(id);
        const isDark = () => document.documentElement.classList.contains("dark");
        const label = () => { g("dmBtn").innerHTML = ic(isDark() ? "sun" : "moon", 20); };
        document.addEventListener("setu-theme", label); label();
        g("dmBtn").onclick = () => { if (window.setuTheme) window.setuTheme.toggle(); };
        g("hpBtn").onclick = () => need("guide.js", () => !!window.SetuGuide, () => need("ui.js", () => !!window.SetuUI, () => SetuGuide.open()));
        if (page === "settings.html") g("stBtn").setAttribute("aria-current", "page");
    }

    // ---- account scheduled for deletion: offer recovery (needs sql/09) ----
    (function () {
        if (typeof db === "undefined") return;
        db.auth.getSession().then(function (r) {
            if (!r.data.session) return;
            db.rpc("my_deletion_status").then(function (x) {
                const row = x.data && (Array.isArray(x.data) ? x.data[0] : x.data);
                if (x.error || !row || !row.scheduled_for) return;
                const when = new Date(row.scheduled_for).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
                const o = document.createElement("div");
                o.setAttribute("role", "alertdialog"); o.setAttribute("aria-modal", "true");
                o.style.cssText = "position:fixed;inset:0;z-index:300;background:rgba(15,11,46,.96);display:flex;align-items:center;justify-content:center;padding:20px";
                o.innerHTML = '<div style="max-width:420px;width:100%;background:var(--c-card,#fff);color:var(--c-ink,#1f2937);border-radius:24px;padding:26px;text-align:center"><div style="font-size:46px">🗑️</div><h2 style="font-size:1.3rem;font-weight:800;margin:8px 0">Your account is scheduled for deletion</h2><p style="color:var(--c-mut,#6b7280);font-size:.95rem">It will be permanently deleted on <b>' + esc(when) + '</b> (' + row.days_left + ' day' + (row.days_left === 1 ? "" : "s") + ' left). You can still recover everything.</p><button id="rcGo" style="width:100%;margin-top:18px;padding:14px;border-radius:14px;background:#6d28d9;color:#fff;font-weight:700;border:0">Recover my account</button><button id="rcOut" style="width:100%;margin-top:10px;padding:12px;border-radius:14px;border:1px solid var(--c-line,#e5e7eb);background:none;color:inherit;font-weight:600">Log out</button><p id="rcMsg" style="font-size:.85rem;margin-top:10px;min-height:18px"></p></div>';
                document.body.appendChild(o); document.body.style.overflow = "hidden";
                o.querySelector("#rcGo").onclick = function () { this.disabled = true; db.rpc("cancel_account_deletion").then(function (c) { if (c.error) { o.querySelector("#rcMsg").textContent = "Could not recover. Please try again."; o.querySelector("#rcGo").disabled = false; } else location.reload(); }); };
                o.querySelector("#rcOut").onclick = function () { db.auth.signOut().then(function () { location.href = "index.html"; }); };
            });
        });
    })();
    // offline support: register the service worker from app pages too (the public home page redirects logged-in people before it can)
    if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
    // tips + welcome tour
    need("ui.js", () => !!window.SetuUI, () => need("guide.js", () => !!window.SetuGuide, () => {}));
})();
