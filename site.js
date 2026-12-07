// Change the email and social links here. Paste only the full link; the name (Instagram, LinkedIn...) is shown automatically.
const SITE = {
    email: "modern.setu0@gmail.com",
    social: [
        // "https://instagram.com/modernsetu",
        // "https://youtube.com/@modernsetu",
        // "https://linkedin.com/company/modernsetu",
    ]
};
const SOCIAL_NAMES = {"instagram.com":"Instagram","youtube.com":"YouTube","youtu.be":"YouTube","facebook.com":"Facebook","fb.com":"Facebook","x.com":"X","twitter.com":"X","linkedin.com":"LinkedIn","wa.me":"WhatsApp","whatsapp.com":"WhatsApp","t.me":"Telegram","telegram.me":"Telegram","github.com":"GitHub","threads.net":"Threads","pinterest.com":"Pinterest"};
function socialLabel(u) { try { const h = new URL(u).hostname.replace(/^www\./, ""); for (const k in SOCIAL_NAMES) { if (h === k || h.endsWith("." + k)) return SOCIAL_NAMES[k]; } return h; } catch (e) { return u; } }
document.querySelectorAll("[data-email]").forEach(function (a) {
    a.href = "mailto:" + SITE.email; if (a.dataset.email === "show") a.textContent = SITE.email;
});
document.querySelectorAll("[data-social]").forEach(function (box) {
    SITE.social.filter(function (u) { return /^https?:\/\//.test(u); }).forEach(function (u) {
        const a = document.createElement("a");
        a.href = u; a.textContent = socialLabel(u); a.target = "_blank"; a.rel = "noopener noreferrer"; a.className = "social-link";
        box.appendChild(a);
    });
});
