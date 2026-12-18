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
function nameOf(p) {
    p = p || {};
    const tick = p.teacher_verified && p.role && p.role !== "student" ? '<span title="Verified account" aria-label="Verified" style="display:inline-flex;align-items:center;justify-content:center;width:16px;height:16px;border-radius:50%;background:#6d28d9;color:#fff;font-size:11px;font-weight:700;line-height:1;vertical-align:middle;margin-left:3px">✓</span>' : "";
    return esc(p.full_name || "Learner") + tick;
}
const roleOf = p => ROLE_NAME[(p || {}).role] || "Learner";
function ytId(url) {
    const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/.exec(String(url || ""));
    return m ? m[1] : null;
}
function note(el, text, good) { el.textContent = text; el.className = "text-sm " + (good ? "text-green-600" : "text-red-600"); }
function countOf(rel) { return rel && rel[0] ? rel[0].count : 0; }

function postCard(p) {
    const k = KIND[p.kind] || ["📄", "Post"];
    let tag = "";
    if (p.kind === "course") tag = +p.price_inr ? '<span class="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">₹' + (+p.price_inr) + "</span>" : '<span class="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700">Free</span>';
    else if (p.audience === "direct") tag = '<span class="text-xs px-2 py-0.5 rounded-full bg-violet-100 text-violet-700">Private question</span>';
    return '<li><a href="community.html?p=' + esc(p.id) + '" class="block bg-white rounded-3xl shadow-xl p-4 hover:-translate-y-1 transition">' +
        '<div class="flex flex-wrap items-center gap-2 text-sm text-gray-500"><span>' + k[0] + " " + k[1] + "</span>" +
        (p.subject ? '<span class="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full">' + esc(p.subject) + "</span>" : "") + tag + "</div>" +
        '<h3 class="font-bold text-lg mt-1">' + esc(p.title) + "</h3>" +
        (p.body ? '<p class="text-sm text-gray-500 truncate">' + esc(p.body.slice(0, 120)) + "</p>" : "") +
        '<div class="flex items-center gap-2 mt-3">' + face(p.a) + '<span class="min-w-0 text-sm"><b class="block truncate">' + nameOf(p.a) + "</b><small class=\"text-gray-500\">" + roleOf(p.a) + " · " + ago(p.created_at) + "</small></span>" +
        '<span class="ml-auto text-sm text-gray-500">👍 ' + countOf(p.likes) + " · 💬 " + countOf(p.comments) + "</span></div></a></li>";
}
async function requireLogin() {
    const { data } = await db.auth.getSession();
    if (!data.session) { location.href = "login.html"; return null; }
    return data.session.user;
}
async function sendReport(type, id) {
    const reason = (prompt("Why are you reporting this? (a short reason)") || "").trim();
    if (reason.length < 3) return;
    const { error } = await db.from("reports").insert({ target_type: type, target_id: id, reason: reason.slice(0, 300) });
    alert(error ? (error.code === "23505" ? "You already reported this. Thank you." : "Could not send the report. Please try again.") : "Thank you. Our team will review it.");
}
function friendlyErr(err, fallback) {
    if (!err) return "";
    if (err.code === "P0001") return err.message;           // our own friendly messages (too fast, wrong code...)
    if (err.code === "42501") return "You are not allowed to do that.";
    if (err.code === "23505") return "That already exists.";
    return fallback || "Something went wrong. Please try again.";
}
