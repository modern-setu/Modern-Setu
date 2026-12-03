// Ek jagah se email aur social links badlo. Khali ("") wale link dikhte hi nahi.
const SITE = {
    email: "modern.setu0@gmail.com",
    social: {
        Instagram: "",   // e.g. "https://instagram.com/modernsetu"
        YouTube: "",     // e.g. "https://youtube.com/@modernsetu"
        Facebook: "",
        "X (Twitter)": "",
        LinkedIn: "",
        WhatsApp: ""     // e.g. "https://wa.me/91XXXXXXXXXX"
    }
};
document.querySelectorAll("[data-email]").forEach(function (a) {
    a.href = "mailto:" + SITE.email; if (a.dataset.email === "show") a.textContent = SITE.email;
});
document.querySelectorAll("[data-social]").forEach(function (box) {
    const items = Object.entries(SITE.social).filter(function (x) { return /^https?:\/\//.test(x[1]); });
    items.forEach(function (x) {
        const a = document.createElement("a");
        a.href = x[1]; a.textContent = x[0]; a.target = "_blank"; a.rel = "noopener noreferrer"; a.className = "social-link";
        box.appendChild(a);
    });
    if (!items.length) box.textContent = "";
});
