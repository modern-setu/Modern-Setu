// Shared helpers for Community, Channels, Groups and Verify. Load AFTER auth.js.
const $ = id => document.getElementById(id);
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ROLE_NAME = { student: "Learner", teacher: "Teacher", creator: "Creator", institute: "Institute", mentor: "Mentor" };
const PUBLISHER_ROLES = ["teacher", "creator", "institute", "mentor"];
const KIND = { video: ["🎬", "Video"], note: ["📝", "Note"], question: ["❓", "Question"], course: ["🎓", "Course"] };
const PROFILE_COLS = "username,full_name,avatar_url,role,teacher_verified";
const POST_SEL = "id,kind,title,body,subject,video_url,link_url,price_inr,audience,created_at,author,channel_id,to_user,a:profiles!posts_author_fkey(" + PROFILE_COLS + "),likes(count),comments(count)";

const avOk = u => typeof u === "string" && u.indexOf(supabaseUrl + "/storage/v1/object/public/avatars/") === 0;
function ago(d) {
    const s = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 1000));
    if (s < 60) return "just now";
    const m = Math.round(s / 60); if (m < 60) return m + " min ago";
    const h = Math.round(m / 60); if (h < 24) return h + " h ago";
    const days = Math.round(h / 24); if (days < 30) return days + " d ago";
    return new Date(d).toLocaleDateString();
}
function face(p) {
    p = p || {};
    return '<span class="w-10 h-10 shrink-0 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold overflow-hidden">' +
        (avOk(p.avatar_url) ? '<img src="' + esc(p.avatar_url) + '" alt="" class="w-full h-full object-cover">' : esc((p.full_name || "?").trim().charAt(0).toUpperCase())) + "</span>";
}
// Blue-violet tick = verified teacher/creator/institute/mentor. Green tick = verified student.
function verTick(p) {
    p = p || {}; if (!p.teacher_verified) return "";
    const stu = !p.role || p.role === "student", t = stu ? "Verified student" : "Verified " + ((ROLE_NAME && ROLE_NAME[p.role]) || "account");
    return '<span title="' + t + '" aria-label="' + t + '" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:' + (stu ? "#16a34a" : "#6d28d9") + ';color:#fff;font-size:11px;font-weight:700;line-height:1;vertical-align:middle;margin-left:3px">✓</span>';
}
function nameOf(p) {
    p = p || {};
    return esc(p.full_name || "Learner") + verTick(p);
}
const roleOf = p => ROLE_NAME[(p || {}).role] || "Learner";
// Accepts watch?v=, youtu.be/, shorts/, live/, embed/ and m.youtube.com links (with extra ?si=, &t= etc.)
function ytId(url) {
    try {
        const u = new URL(String(url || "").trim()), h = u.hostname.replace(/^(www|m|music)\./, "");
        if (u.protocol !== "https:" && u.protocol !== "http:") return null;
        let id = null;
        if (h === "youtu.be") id = u.pathname.split("/")[1];
        else if (h === "youtube.com" || h === "youtube-nocookie.com") {
            if (u.pathname === "/watch") id = u.searchParams.get("v");
            else { const m = /^\/(?:shorts|live|embed|v)\/([^/?#]+)/.exec(u.pathname); id = m && m[1]; }
        }
        return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
    } catch (e) { return null; }
}
const ytNorm = url => { const id = ytId(url); return id ? "https://www.youtube.com/watch?v=" + id : null; };
function note(el, text, good) { el.textContent = text; el.className = "text-sm " + (good ? "text-green-600" : "text-red-600"); }
function countOf(rel) { return rel && rel[0] ? rel[0].count : 0; }

function postCard(p) {
    const k = KIND[p.kind] || ["📄", "Post"];
    let tag = "";
    if (p.kind === "course") tag = +p.price_inr ? '<span class="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">₹' + (+p.price_inr) + "</span>" : '<span class="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700">Free</span>';
    else if (p.audience === "direct") tag = '<span class="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">Private question</span>';
    const vid = p.kind === "video" ? ytId(p.video_url) : null;
    const thumb = vid ? '<span style="position:relative;display:block;margin:-4px -4px 10px;border-radius:18px;overflow:hidden;background:#111"><img src="https://i.ytimg.com/vi/' + vid + '/mqdefault.jpg" alt="" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;display:block"><span aria-hidden="true" style="position:absolute;inset:0;display:grid;place-items:center"><span style="width:52px;height:52px;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;display:grid;place-items:center;font-size:22px;padding-left:4px">▶</span></span></span>' : "";
    const un = p.a && p.a.username ? " · @" + esc(p.a.username) : "";
    return '<li><div class="bg-white rounded-3xl shadow-xl p-4 hover:-translate-y-1 transition"><a href="community.html?p=' + esc(p.id) + '" class="block">' + thumb +
        '<div class="flex flex-wrap items-center gap-2 text-sm text-gray-500"><span>' + k[0] + " " + k[1] + "</span>" +
        (p.subject ? '<span class="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">' + esc(p.subject) + "</span>" : "") + tag + "</div>" +
        '<h3 class="font-bold text-lg mt-1">' + esc(p.title) + "</h3>" +
        (p.body ? '<p class="text-sm text-gray-500 truncate">' + esc(p.body.slice(0, 120)) + "</p>" : "") +
        '<div class="flex items-center gap-2 mt-3">' + face(p.a) + '<span class="min-w-0 text-sm"><b class="block truncate">' + nameOf(p.a) + "</b><small class=\"text-gray-500\">Uploaded by" + un + " · " + roleOf(p.a) + " · " + ago(p.created_at) + "</small></span></div></a>" +
        '<div class="flex items-center gap-2 mt-3 pt-3" style="border-top:1px solid var(--c-line,#e5e7eb)"><button type="button" data-like="' + esc(p.id) + '" class="s-chip" aria-label="Like">👍 <span data-lc>' + countOf(p.likes) + '</span></button><a href="community.html?p=' + esc(p.id) + '" class="s-chip" style="text-decoration:none">💬 ' + countOf(p.comments) + '</a><button type="button" data-share="' + esc(p.id) + '" data-title="' + esc(p.title) + '" class="s-chip" aria-label="Share">↗ Share</button></div></div></li>';
}
// Like / Share straight from a post card (works anywhere postCard is used)
window.__liked = window.__liked || new Set();
document.addEventListener("click", async e => {
    const lb = e.target.closest("[data-like]"), sb = e.target.closest("[data-share]");
    if (sb) { shareLink(location.origin + location.pathname.replace(/[^/]*$/, "") + "community.html?p=" + encodeURIComponent(sb.dataset.share), sb.dataset.title); return; }
    if (!lb || lb.disabled) return;
    const id = lb.dataset.like, s = await db.auth.getSession(), me = s.data.session && s.data.session.user.id;
    if (!me) { location.href = "login.html"; return; }
    lb.disabled = true; const n = lb.querySelector("[data-lc]");
    let r = await db.from("likes").insert({ post_id: id }), liked = true;
    if (r.error && r.error.code === "23505") { r = await db.from("likes").delete().eq("post_id", id).eq("user_id", me); liked = false; }
    lb.disabled = false;
    if (r.error) { if (window.SetuUI) SetuUI.toast("Could not like this. Please try again.", "bad"); return; }
    n.textContent = Math.max(0, (+n.textContent || 0) + (liked ? 1 : -1)); lb.style.background = liked ? "var(--c-p,#6d28d9)" : ""; lb.style.color = liked ? "var(--c-onp,#fff)" : "";
});
async function requireLogin() {
    const { data } = await db.auth.getSession();
    if (!data.session) { location.href = "login.html"; return null; }
    return data.session.user;
}
async function sendReport(type, id) {
    let reason = "";
    if (window.SetuUI) reason = (await SetuUI.prompt("Report this " + type, { text: "Tell us briefly what is wrong. Our team will review it.", placeholder: "Reason (at least 3 letters)", multiline: true, min: 3, ok: "Report" }) || "").trim();
    else reason = (prompt("Why are you reporting this? (a short reason)") || "").trim();
    if (reason.length < 3) return;
    const { error } = await db.from("reports").insert({ target_type: type, target_id: id, reason: reason.slice(0, 300) });
    const msg = error ? (error.code === "23505" ? "You already reported this. Thank you." : "Could not send the report. Please try again.") : "Thank you. Our team will review it.";
    if (window.SetuUI) SetuUI.toast(msg, error && error.code !== "23505" ? "bad" : "ok"); else alert(msg);
}
// Share a link with the phone's share sheet, or copy it.
async function shareLink(url, title) {
    try {
        if (navigator.share) { await navigator.share({ title: title || "Modern Setu", url }); return; }
        await navigator.clipboard.writeText(url);
        if (window.SetuUI) SetuUI.toast("Link copied", "ok");
    } catch (e) { /* cancelled */ }
}
function friendlyErr(err, fallback) {
    if (!err) return "";
    if (err.code === "P0001") return err.message;           // our own friendly messages (too fast, wrong code...)
    if (err.code === "42501") return "You are not allowed to do that.";
    if (err.code === "23505") return "That already exists.";
    return fallback || "Something went wrong. Please try again.";
}
