// Modern Setu small-data store. Saves on THIS device first (works offline), and also syncs to the
// user's account when the optional table `user_kv` exists (private package: sql/06-optional-features.sql).
// If the table is missing, everything keeps working on this device only. Needs auth.js (the `db` client) loaded first.
(function () {
    "use strict";
    if (window.SetuStore) return;
    let uid, cloud = null;                         // cloud: null = unknown, true/false after first try
    const P = "setu-kv:";
    async function user() {
        if (uid !== undefined) return uid;
        try { const r = await db.auth.getSession(); uid = r.data.session ? r.data.session.user.id : null; } catch (e) { uid = null; }
        return uid;
    }
    const lk = (u, k) => P + (u || "guest") + ":" + k;
    function readLocal(u, k) { try { const v = JSON.parse(localStorage.getItem(lk(u, k)) || "null"); return v && typeof v === "object" && "t" in v ? v : null; } catch (e) { return null; } }
    function writeLocal(u, k, rec) { try { localStorage.setItem(lk(u, k), JSON.stringify(rec)); } catch (e) {} }

    async function get(key, def) {
        const u = await user(), loc = readLocal(u, key);
        if (u && cloud !== false && typeof db !== "undefined") {
            try {
                const r = await db.from("user_kv").select("value").eq("user_id", u).eq("key", key).maybeSingle();
                if (r.error) cloud = false;
                else {
                    cloud = true;
                    const c = r.data && r.data.value && typeof r.data.value === "object" ? r.data.value : null;
                    if (c && (!loc || c.t > loc.t)) { writeLocal(u, key, c); return c.v; }
                    if (loc && (!c || loc.t > c.t)) push(u, key, loc);
                }
            } catch (e) { cloud = false; }
        }
        return loc ? loc.v : def;
    }
    function getLocal(key, def) { const loc = readLocal(uid, key); return loc ? loc.v : def; }   // instant, only after user() resolved
    async function push(u, key, rec) {
        if (!u || cloud === false) return false;
        try {
            const r = await db.from("user_kv").upsert({ user_id: u, key, value: rec }, { onConflict: "user_id,key" });
            if (r.error) { cloud = false; return false; } cloud = true; return true;
        } catch (e) { cloud = false; return false; }
    }
    async function set(key, value) {
        const u = await user(), rec = { t: Date.now(), v: value };
        writeLocal(u, key, rec);
        return push(u, key, rec);
    }
    async function remove(key) {
        const u = await user();
        try { localStorage.removeItem(lk(u, key)); } catch (e) {}
        if (u && cloud !== false) { try { await db.from("user_kv").delete().eq("user_id", u).eq("key", key); } catch (e) {} }
    }
    window.SetuStore = { get, set, remove, getLocal, ready: user, isCloud: () => cloud === true };
})();
