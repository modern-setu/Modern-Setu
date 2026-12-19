// Bottom app bar + dark mode + settings menu + account box for logged-in pages
(function () {
    const page = location.pathname.split("/").pop() || "index.html";
    const GROUP = {"dashboard.html": "dashboard.html", "features.html": "features.html", "ask.html": "features.html", "notes.html": "features.html", "tests.html": "features.html", "study.html": "features.html", "teachers.html": "features.html", "community.html": "community.html", "channels.html": "community.html", "groups.html": "community.html", "verify.html": "profile.html", "chat.html": "chat.html", "profile.html": "profile.html"};
    // ---- real (SVG) icons: they take the colour of the text around them ----
    const PATHS = {
        home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
        globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18"/><path d="M12 3c-3 3-3 15 0 18"/>',
        spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
        chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12z"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
        gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
        moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
        mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
        lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
        out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
        key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9"/><path d="m16 7 3 3"/>',
        palette: '<circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4-4-7.5-9-7.5z"/>',
        star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
    };
    const ic = (k, s) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="' + (s || 26) + '" height="' + (s || 26) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + PATHS[k] + "</svg>";
    const items = [["dashboard.html", "home", "Home"], ["community.html", "globe", "Community"], ["features.html", "spark", "Features"], ["chat.html", "chat", "Chat"], ["profile.html", "user", "Profile"]];
    const esc = t => String(t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
    const BADGE = '<span title="Verified account" aria-label="Verified" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#6d28d9;color:#fff;font-size:11px;font-weight:700;line-height:1;vertical-align:middle;margin-left:3px">✓</span>';
    window.okAv = function (u) { return typeof supabaseUrl !== "undefined" && typeof u === "string" && u.indexOf(supabaseUrl + "/storage/v1/object/public/avatars/") === 0; };
    window.peopleHtml = function (rows) {
        return '<ul class="space-y-2">' + rows.map(function (p) {
            const av = window.okAv(p.avatar_url) ? '<img src="' + esc(p.avatar_url) + '" alt="" class="w-full h-full object-cover">' : esc((p.full_name || "?").charAt(0).toUpperCase());
            return '<li><a href="profile.html?u=' + encodeURIComponent(p.username) + '" class="flex items-center gap-3 p-2 border rounded-xl hover:bg-violet-50"><span class="w-10 h-10 shrink-0 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold overflow-hidden">' + av + '</span><span class="min-w-0"><b class="block truncate">' + esc(p.full_name || "Learner") + (p.teacher_verified && p.role && p.role !== "student" ? BADGE : "") + '</b><small class="text-gray-500">@' + esc(p.username) + (p.role && p.role !== "student" ? " · " + ({ teacher: "Teacher", creator: "Creator", institute: "Institute", mentor: "Mentor" }[p.role] || "") : "") + "</small></span></a></li>";
        }).join("") + "</ul>";
    };
    // ---- styles for the bottom bar and the account box (the theme itself is handled by darkmode.js) ----
    const st = document.createElement("style");
    st.textContent = "body{padding-bottom:76px}#appnav{position:fixed;left:0;right:0;bottom:0;z-index:40;display:flex;justify-content:space-around;background:#fff;border-top:1px solid #e5e7eb;padding:6px 0 calc(6px + env(safe-area-inset-bottom,0px))}#appnav a{flex:1;text-align:center;font:600 12px system-ui,sans-serif;color:#6b7280;padding:4px}" +
        "#appnav a b{display:block;position:relative;width:26px;height:26px;margin:0 auto 2px}#appnav a b svg{display:block;width:26px;height:26px}#appnav a.on{color:#6d28d9}#appnav a.on b svg{stroke-width:2.4}" +
        "#appnav a b img.nav-av{display:block;width:26px;height:26px;border-radius:50%;object-fit:cover;border:2px solid transparent}#appnav a.on b img.nav-av{border-color:#6d28d9}" +
        "#acctDlg{border:0;border-radius:24px;padding:20px;width:min(92vw,400px);background:#fff;color:#1f2937;box-shadow:0 20px 50px rgba(0,0,0,.3)}#acctDlg::backdrop{background:rgba(0,0,0,.45)}" +
        "html.dark #appnav{background:#1c1940;border-color:#322e5e}html.dark #appnav a{color:#b4aed6}html.dark #appnav a.on{color:#c4b5fd}html.dark #appnav a.on b img.nav-av{border-color:#c4b5fd}html.dark #acctDlg{background:#1c1940;color:#f1eefc}";
    document.head.appendChild(st);
    // ---- bottom nav ----
    const n = document.createElement("nav"); n.id = "appnav"; n.setAttribute("aria-label", "App");
    n.innerHTML = items.map(i => '<a href="' + i[0] + '" class="' + (i[0] === GROUP[page] ? "on" : "") + '"><b>' + ic(i[1]) + "</b>" + i[2] + "</a>").join("");
    document.body.appendChild(n);
    // ---- the person's own photo in the Profile tab ----
    const AVKEY = "setu-nav-av", pIcon = n.querySelector('a[href="profile.html"] b');
    window.setNavAvatar = function (url) {
        if (!pIcon) return;
        const ok = !!url && window.okAv(url);
        if (ok) {
            pIcon.textContent = "";
            const im = document.createElement("img"); im.className = "nav-av"; im.alt = ""; im.src = url;
            pIcon.appendChild(im);
        } else pIcon.innerHTML = ic("user");
        try { if (ok) localStorage.setItem(AVKEY, url); else localStorage.removeItem(AVKEY); } catch (e) {}
    };
    try { const c = localStorage.getItem(AVKEY); if (c) window.setNavAvatar(c); } catch (e) {}
    if (typeof db !== "undefined") db.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        db.from("profiles").select("avatar_url").eq("id", r.data.session.user.id).maybeSingle().then(function (x) { if (x.data) window.setNavAvatar(x.data.avatar_url); });
    });
    const later = window.requestIdleCallback ? function (f) { requestIdleCallback(f, { timeout: 2500 }); } : function (f) { setTimeout(f, 400); };
    if (typeof db !== "undefined") later(function () { db.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        db.from("messages").select("*", {count: "exact", head: true}).eq("receiver", r.data.session.user.id).is("read_at", null).then(function (x) {
            const b = n.querySelector('a[href="chat.html"] b');
            if (x.count && b) b.insertAdjacentHTML("beforeend", '<i style="position:absolute;top:-5px;right:-10px;font-size:10px;background:#ef4444;color:#fff;border-radius:99px;padding:0 5px;font-style:normal;line-height:16px;min-width:16px;text-align:center">' + x.count + "</i>");
        });
    }); });
    // ---- header: dark toggle + settings ----
    const h = document.querySelector("header");
    if (h) {
        const row = "flex items-center gap-2 w-full text-left p-2 rounded-lg hover:bg-violet-50";
        const box = document.createElement("div"); box.className = "relative flex items-center gap-2";
        box.innerHTML = '<button type="button" id="dmBtn" class="w-10 h-10 rounded-full border bg-white flex items-center justify-center" aria-label="Toggle dark mode"></button>' +
            '<button type="button" id="stBtn" class="px-3 h-10 rounded-full border bg-white text-sm font-medium flex items-center gap-2" aria-haspopup="true" aria-expanded="false">' + ic("gear", 18) + " Settings</button>" +
            '<div id="stMenu" class="hidden absolute right-0 top-12 w-56 bg-white border rounded-2xl shadow-xl p-2 z-50 text-sm">' +
            '<a class="' + row + '" href="profile.html">' + ic("user", 18) + " My profile</a>" +
            '<button type="button" id="acBtn" class="' + row + '">' + ic("key", 18) + " Account &amp; password</button>" +
            '<button type="button" id="thBtn" class="' + row + '">' + ic("palette", 18) + " Theme</button>" +
            '<button type="button" id="blBtn" class="' + row + '">' + ic("lock", 18) + " Blocked users</button>" +
            '<button type="button" id="delAccountBtn" class="flex items-center gap-2 w-full text-left p-2 rounded-lg hover:bg-red-50 text-red-600">' + ic("out", 18) + " Delete my account</button>" +
            '<a class="' + row + '" href="contact.html">' + ic("mail", 18) + " Help &amp; contact</a>" +
            '<a class="' + row + '" href="privacy.html">' + ic("lock", 18) + " Privacy policy</a>" +
            '<button type="button" id="lgBtn" class="flex items-center gap-2 w-full text-left p-2 rounded-lg hover:bg-red-50 text-red-600 font-semibold">' + ic("out", 18) + " Log out</button></div>";
        h.appendChild(box);
        const g = id => document.getElementById(id);
        const isDark = () => document.documentElement.classList.contains("dark");
        const label = () => { g("dmBtn").innerHTML = ic(isDark() ? "sun" : "moon", 20); };
        const flip = () => { if (window.setuTheme) window.setuTheme.toggle(); };
        document.addEventListener("setu-theme", label);
        label();
        g("dmBtn").onclick = flip;
        g("thBtn").onclick = () => { menu.classList.add("hidden"); btn.setAttribute("aria-expanded", "false"); if (window.setuTheme) window.setuTheme.openPicker(); };
        const menu = g("stMenu"), btn = g("stBtn");
        btn.onclick = e => { e.stopPropagation(); const open = menu.classList.toggle("hidden") === false; btn.setAttribute("aria-expanded", open); };
        document.addEventListener("click", e => { if (!menu.contains(e.target)) { menu.classList.add("hidden"); btn.setAttribute("aria-expanded", "false"); } });
        g("lgBtn").onclick = async () => { try { localStorage.removeItem(AVKEY); } catch (e) {} try { await db.auth.signOut(); } catch (e) {} location.href = "index.html"; };

        // ---- Privacy controls: blocked users + account deletion live only in Settings ----
        const blockedKey = uid => "modernsetu:blocked-users:" + uid;
        async function currentUser(){const r=await db.auth.getSession();return r.data.session&&r.data.session.user;}
        g("blBtn").onclick=async()=>{menu.classList.add("hidden");btn.setAttribute("aria-expanded","false");let d=g("blockedDlg");if(!d){d=document.createElement("dialog");d.id="blockedDlg";d.style.cssText="border:0;border-radius:22px;padding:20px;width:min(92vw,480px);max-height:80vh;overflow:auto;background:white;color:#1f2937;box-shadow:0 20px 50px #0003";d.innerHTML='<h3 class="font-bold text-lg">Blocked users</h3><p class="text-sm text-gray-500 mt-1">People you block on this device. Unblock them here.</p><div id="blockedList" class="space-y-2 my-4"></div><button id="blockedClose" class="w-full p-3 border rounded-xl">Close</button>';document.body.appendChild(d);g("blockedClose").onclick=()=>d.close();}
          const u=await currentUser();if(!u)return;let rows=[];try{rows=JSON.parse(localStorage.getItem(blockedKey(u.id))||"[]")}catch(e){}const host=g("blockedList");host.innerHTML=rows.length?rows.map(x=>'<div class="flex items-center gap-3 border rounded-xl p-3"><span class="min-w-0 flex-1"><b class="block truncate">'+String(x.name||"User").replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))+'</b><small class="text-gray-500">@'+String(x.username||"").replace(/[&<>"']/g,'')+'</small></span><button data-unblock="'+String(x.id).replace(/[^a-zA-Z0-9-]/g,'')+'" class="text-sm font-semibold text-violet-700">Unblock</button></div>').join(""):'<p class="text-sm text-gray-500 rounded-xl bg-gray-50 p-4">You have not blocked anyone.</p>';
          host.querySelectorAll('[data-unblock]').forEach(b=>b.onclick=()=>{const next=rows.filter(x=>x.id!==b.dataset.unblock);localStorage.setItem(blockedKey(u.id),JSON.stringify(next));b.closest('div').remove();if(!next.length)host.innerHTML='<p class="text-sm text-gray-500 rounded-xl bg-gray-50 p-4">You have not blocked anyone.</p>';});d.showModal();};
        g("delAccountBtn").onclick=async()=>{menu.classList.add("hidden");btn.setAttribute("aria-expanded","false");if(!confirm("Permanently delete your Modern Setu account and associated data? This cannot be undone."))return;if(!confirm("Final confirmation: delete this account now?"))return;const u=await currentUser();if(!u)return alert("Please sign in again.");try{const {error}=await db.rpc("delete_my_account");if(error)throw error;try{localStorage.removeItem(blockedKey(u.id));localStorage.removeItem("modernsetu:home-shortcuts:"+u.id);}catch(e){}await db.auth.signOut();location.href="index.html";}catch(e){alert("Account deletion could not be completed: "+(e.message||"Please contact support."));}};

        // ---- Account box: the email used to log in, level, change password ----
        const errText = (er, fb) => (typeof friendly === "function" ? friendly(er) : (er && er.message) || fb);
        g("acBtn").onclick = () => {
            menu.classList.add("hidden"); btn.setAttribute("aria-expanded", "false");
            let dlg = g("acctDlg");
            if (!dlg) {
                dlg = document.createElement("dialog"); dlg.id = "acctDlg";
                dlg.innerHTML = '<h3 class="font-bold text-lg mb-3">Account</h3><div class="space-y-3 text-sm">' +
                    '<div><p class="text-gray-500 text-xs">Email you use to log in</p><p id="acEmail" class="font-semibold break-all"></p></div>' +
                    '<div id="acLevelBox" class="hidden"><p class="text-gray-500 text-xs">Your level</p><p class="font-semibold flex items-center gap-2">' + ic("star", 16) + '<span id="acLevel">Level 0</span></p></div>' +
                    '<form id="pwForm" class="space-y-3 pt-3 border-t"><h4 class="font-semibold">Change password</h4>' +
                    '<input id="pwOld" type="password" required autocomplete="current-password" class="w-full p-3 border rounded-xl" placeholder="Current password" aria-label="Current password">' +
                    '<input id="pwNew" type="password" required minlength="8" maxlength="72" autocomplete="new-password" class="w-full p-3 border rounded-xl" placeholder="New password (8 to 72 characters)" aria-label="New password">' +
                    '<input id="pwNew2" type="password" required minlength="8" maxlength="72" autocomplete="new-password" class="w-full p-3 border rounded-xl" placeholder="New password again" aria-label="New password again">' +
                    '<p id="pwMsg" class="text-sm" aria-live="polite"></p>' +
                    '<button id="pwBtn" type="submit" class="w-full bg-violet-600 text-white p-3 rounded-xl font-semibold disabled:opacity-50">Change password</button>' +
                    '<a href="forgot.html" class="block text-center text-xs text-violet-700 underline">Forgot your current password?</a></form>' +
                    '<button id="acClose" type="button" class="w-full p-3 border rounded-xl">Close</button></div>';
                document.body.appendChild(dlg);
                g("acClose").onclick = () => dlg.close();
                g("pwForm").onsubmit = async e => {
                    e.preventDefault();
                    const say = (t, ok) => { g("pwMsg").textContent = t; g("pwMsg").className = "text-sm " + (ok ? "text-green-600" : "text-red-600"); };
                    const oldP = g("pwOld").value, p1 = g("pwNew").value, p2 = g("pwNew2").value;
                    if (p1.length < 8 || p1.length > 72) return say("New password must be 8 to 72 characters.");
                    if (p1 !== p2) return say("The new passwords do not match.");
                    if (p1 === oldP) return say("The new password must be different from the current one.");
                    g("pwBtn").disabled = true; say("Please wait...", true);
                    try {
                        const s = await db.auth.getSession(), u = s.data.session && s.data.session.user;
                        if (!u || !u.email) throw new Error("Please log in again.");
                        const chk = await db.auth.signInWithPassword({ email: u.email, password: oldP });
                        if (chk.error) throw new Error(/invalid login credentials/i.test(chk.error.message) ? "Your current password is wrong." : errText(chk.error, "Could not check your password."));
                        const up = await db.auth.updateUser({ password: p1 });
                        if (up.error) throw up.error;
                        g("pwForm").reset(); say("Password changed ✓", true);
                    } catch (err) { say(errText(err, "Could not change the password. Please try again.")); }
                    finally { g("pwBtn").disabled = false; }
                };
            }
            g("pwMsg").textContent = "";
            db.auth.getSession().then(r => {
                const u = r.data.session && r.data.session.user; if (!u) return;
                g("acEmail").textContent = u.email || "";
                db.from("profiles").select("level").eq("id", u.id).maybeSingle().then(x => {
                    if (x.error) return;                       // the level column is not created yet
                    g("acLevelBox").classList.remove("hidden");
                    g("acLevel").textContent = "Level " + (x.data && x.data.level != null ? x.data.level : 0);
                });
            });
            dlg.showModal();
        };
    }
})();
