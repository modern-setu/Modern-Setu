// Mobile menu (only on pages that have it)
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
        navLinks.classList.toggle("show");
        menuBtn.setAttribute("aria-expanded", navLinks.classList.contains("show"));
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("show");
            menuBtn.setAttribute("aria-expanded", "false");
        });
    });
}

// Logged-in users: home page goes straight to the app, other public pages show "Dashboard"
if (typeof db !== "undefined") {
    db.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        if (document.body.dataset.home) { location.replace("dashboard.html"); return; }
        const l = document.getElementById("loginLink"), s = document.getElementById("signupLink");
        if (l) { l.textContent = "Dashboard"; l.href = "dashboard.html"; }
        if (s) s.style.display = "none";
    });
}

// ---- Installable app (PWA) ----
if ("serviceWorker" in navigator) {
    var regSW = function () { navigator.serviceWorker.register("sw.js").catch(function () {}); };
    if (document.readyState === "complete") regSW(); else window.addEventListener("load", regSW);
}
let installEvent = null;
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvent = e; });
window.addEventListener("appinstalled", function () { installEvent = null; });

const downloadBtn = document.getElementById("downloadBtn");
const installHelp = document.getElementById("installHelp");
if (downloadBtn) {
    if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) downloadBtn.style.display = "none";
    downloadBtn.addEventListener("click", function () {
        if (installEvent) {
            installEvent.prompt();
            installEvent.userChoice.then(function () { installEvent = null; });
        } else if (installHelp) installHelp.showModal();
    });
    const closeHelp = document.getElementById("closeHelp");
    if (closeHelp && installHelp) closeHelp.addEventListener("click", function () { installHelp.close(); });
}
