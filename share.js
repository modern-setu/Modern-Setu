// Private sharing: send a note, flashcard deck or test to ONE chosen person. Only you and that person can see it.
// Needs auth.js, ui.js and (on the server) sql/07-social-xp-sharing.sql.
(function () {
    "use strict";
    if (window.SetuShare) return;
    const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const ICON = { note: "📝", deck: "🃏", test: "🧪", model: "🧊" }, NAME = { note: "note", deck: "flashcard deck", test: "test", model: "3D model" };
    const okAv = u => typeof u === "string" && typeof supabaseUrl !== "undefined" && u.indexOf(supabaseUrl + "/storage/v1/object/public/avatars/") === 0;
    const face = p => '<span class="s-av" style="width:42px;height:42px;font-size:17px">' + (okAv(p.avatar_url) ? '<img src="' + esc(p.avatar_url) + '" alt="">' : esc((p.full_name || p.username || "?").charAt(0).toUpperCase())) + "</span>";
    const COLS = "id,username,full_name,avatar_url,role,teacher_verified";

    async function open(item) {            // item = {kind, title, payload}
        const s0 = await db.auth.getSession(); if (!s0.data.session) { location.href = "login.html"; return; }
        const me = s0.data.session.user.id;
        if (JSON.stringify(item.payload).length > 280000) return SetuUI.toast("This " + NAME[item.kind] + " is too big to share.", "bad");
        const sh = SetuUI.sheet('<h3>Share privately</h3><p class="sub">' + ICON[item.kind] + " <b>" + esc(item.title) + '</b><br>Only the person you choose can see it.</p><input id="shQ" type="search" autocomplete="off" placeholder="🔍 Search a name or @username" autofocus><div id="shRes" class="s-card" style="margin-top:12px"></div>', { label: "Share privately" });
        const res = sh.el.querySelector("#shRes"), q = sh.el.querySelector("#shQ"); let t;
        const paint = rows => {
            rows = rows.filter(p => p.id !== me);
            res.innerHTML = rows.length ? rows.map(p => '<button type="button" class="s-row" data-id="' + esc(p.id) + '">' + face(p) + '<span class="s-t"><b>' + esc(p.full_name || p.username) + '</b><small>@' + esc(p.username) + '</small></span><span class="s-chip on">Send</span></button>').join("") : '<p class="p-5 text-sm text-center text-gray-500">No one found. Check the username and try again.</p>';
            res.querySelectorAll("[data-id]").forEach(b => b.onclick = () => send(rows.find(p => p.id === b.dataset.id), b));
        };
        async function send(p, btn) {
            btn.disabled = true; btn.querySelector(".s-chip").textContent = "Sending…";
            const { error } = await db.from("shared_items").insert({ recipient_id: p.id, kind: item.kind, title: item.title.slice(0, 120), payload: item.payload });
            if (error) {
                btn.disabled = false; btn.querySelector(".s-chip").textContent = "Send";
                const m = String(error.message || ""), code = error.code || "";
                return SetuUI.toast(/relation .* does not exist|schema cache|PGRST205/i.test(m) || code === "42P01" || code === "PGRST205" ? "Sharing is not switched on yet. Please tell the app owner." : /cannot receive/i.test(m) ? "This person cannot receive shared items (private profile)." : /up to 40/i.test(m) ? "You reached today's sharing limit (40)." : "Could not share. Please try again.", "bad");
            }
            try { await db.from("messages").insert({ receiver: p.id, body: "📎 Shared a " + NAME[item.kind] + " with you: " + item.title.slice(0, 80) }); } catch (e) {}
            sh.close(); SetuUI.toast("Shared with @" + p.username + " ✓", "ok");
        }
        res.innerHTML = '<p class="p-4 text-sm text-gray-500">Loading people you follow…</p>';
        try {
            const f = await db.from("follows").select("following").eq("follower", me).limit(40), ids = (f.data || []).map(r => r.following);
            const r = ids.length ? await db.from("profiles").select(COLS).in("id", ids).eq("is_public", true) : { data: [] };
            if (!q.value.trim()) { (r.data || []).length ? paint(r.data) : res.innerHTML = '<p class="p-5 text-sm text-center text-gray-500">Type a name or username above to find someone.</p>'; }
        } catch (e) { res.innerHTML = ""; }
        q.addEventListener("input", () => {
            clearTimeout(t); const v = q.value.trim().replace(/^@/, "").replace(/[%_,()\\*]/g, ""); if (v.length < 2) return;
            t = setTimeout(async () => {
                const { data, error } = await db.from("profiles").select(COLS).or("username.ilike.%" + v + "%,full_name.ilike.%" + v + "%").eq("is_public", true).limit(15);
                if (error) res.innerHTML = '<p class="p-4 text-sm text-red-600">Search failed. Try again.</p>'; else paint(data || []);
            }, 250);
        });
    }
    window.SetuShare = { open, ICON, NAME };
})();
