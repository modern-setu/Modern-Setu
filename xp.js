// Modern Setu XP + levels. XP is earned from real activity (studying, goals, tests, notes, posts, flashcards, followers).
// The total is sent to the server (sql/07), which only lets XP go up and sets the public level. Needs auth.js, store.js, ui.js.
(function () {
    "use strict";
    if (window.SetuXP) return;
    const RULES = [
        ["⏱️", "Focus time", "1 XP for every minute you study"],
        ["📅", "Study days", "15 XP for each day you studied"],
        ["🎯", "Goals", "10 XP for each goal you complete"],
        ["🧪", "Tests", "20 XP for each test you finish"],
        ["📝", "Notes", "5 XP for each note you write (up to 100)"],
        ["🃏", "Flashcards", "2 XP for each flashcard you make (up to 500)"],
        ["🌐", "Community", "25 XP for each post you publish"],
        ["👥", "Followers", "3 XP for each follower"]
    ];
    const levelOf = xp => 1 + Math.floor(Math.sqrt(Math.max(0, xp) / 50));   // everyone starts at Level 1
    const startOf = l => 50 * (l - 1) * (l - 1);
    function info(xp) {
        const l = levelOf(xp), a = startOf(l), b = startOf(l + 1);
        return { level: l, xp, from: a, to: b, pct: Math.min(100, Math.round((xp - a) / (b - a) * 100)), toNext: b - xp };
    }
    const count = async (q) => { try { const r = await q; return r.error ? 0 : (r.count || 0); } catch (e) { return 0; } };
    async function compute(uid) {
        let focus = 0, days = new Set();
        try {
            const r = await db.from("study_sessions").select("minutes,completed_at").limit(5000);
            (r.data || []).forEach(s => { focus += Math.min(+s.minutes || 0, 240); const d = new Date(s.completed_at); days.add(d.getFullYear() + "-" + d.getMonth() + "-" + d.getDate()); });
        } catch (e) {}
        const head = t => db.from(t).select("*", { count: "exact", head: true });
        const [goals, tests, notes, posts, fol] = await Promise.all([
            count(head("goal_logs")), count(head("test_attempts")), count(head("notes")),
            count(head("posts").eq("author", uid)), count(head("follows").eq("following", uid))]);
        let cards = 0; try { const f = await SetuStore.get("flashcards", null); cards = f && f.decks ? f.decks.reduce((a, d) => a + d.cards.length, 0) : 0; } catch (e) {}
        const parts = { focus, studyDays: days.size * 15, goals: goals * 10, tests: tests * 20, notes: Math.min(notes, 100) * 5, cards: Math.min(cards, 500) * 2, posts: posts * 25, followers: fol * 3 };
        return { total: Object.values(parts).reduce((a, b) => a + b, 0), parts };
    }
    let busy = null;
    // returns {xp, level, local}. Falls back to an on-device estimate if the server function is not installed yet.
    function sync() {
        if (busy) return busy;
        busy = (async () => {
            try {
                const s = await db.auth.getSession(); if (!s.data.session) return null;
                const uid = s.data.session.user.id, c = await compute(uid);
                let out = { xp: c.total, level: levelOf(c.total), local: true, parts: c.parts };
                try {
                    const r = await db.rpc("sync_my_xp", { p_xp: c.total });
                    const row = r.data && (Array.isArray(r.data) ? r.data[0] : r.data);
                    if (!r.error && row) out = { xp: row.out_xp, level: row.out_level, local: false, parts: c.parts };
                } catch (e) {}
                try { localStorage.setItem("setu-xp", JSON.stringify({ xp: out.xp, t: Date.now() })); } catch (e) {}
                return out;
            } catch (e) { return null; } finally { setTimeout(() => { busy = null; }, 4000); }
        })();
        return busy;
    }
    function cached() { try { const c = JSON.parse(localStorage.getItem("setu-xp") || "null"); return c ? c.xp : null; } catch (e) { return null; } }
    function guide(out) {
        const i = out ? info(out.xp) : null;
        const g = SetuUI.sheet('<h3>⭐ XP and levels</h3><p class="sub">' + (i ? "You have <b>" + i.xp + " XP</b> and are <b>Level " + i.level + "</b>. " + i.toNext + " XP to Level " + (i.level + 1) + "." : "Earn XP by learning. Your level shows on your profile.") + '</p><div class="s-card">' +
            RULES.map(r => '<div class="s-row" style="cursor:default;min-height:52px"><span class="s-ic t-orange" style="width:34px;height:34px">' + r[0] + '</span><span class="s-t"><b>' + r[1] + '</b><small style="white-space:normal">' + r[2] + '</small></span></div>').join("") +
            '</div><p class="sub" style="margin-top:12px">Level 1 starts at 0 XP, Level 2 = 50 XP, Level 3 = 200 XP, Level 6 = 1,250 XP, Level 11 = 5,000 XP. You can earn up to 2,500 XP a day.</p><div class="acts"><button type="button" class="pri" id="xpOk">Got it</button></div>', { label: "XP guide" });
        g.el.querySelector("#xpOk").onclick = () => g.close();
    }
    window.SetuXP = { info, levelOf, sync, cached, guide, RULES };
})();
