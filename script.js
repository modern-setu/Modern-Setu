
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

// Mobile menu toggle
menuBtn.addEventListener("click", function () {

    navLinks.classList.toggle("show");

    const isOpen = navLinks.classList.contains("show");

    menuBtn.setAttribute("aria-expanded", isOpen);

});

// Close menu after clicking a link
const navItems = navLinks.querySelectorAll("a");

navItems.forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.classList.remove("show");

        menuBtn.setAttribute("aria-expanded", "false");

    });

});

// Logged-in users go straight to their app home
if (document.body.dataset.home && typeof db !== "undefined") {
    db.auth.getSession().then(function (r) {
        if (r.data.session) location.replace("dashboard.html");
    });
}

// ---- Installable app (PWA) ----
if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js"); });
}
let installEvent = null;
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvent = e; });
window.addEventListener("appinstalled", function () { installEvent = null; });

const downloadBtn = document.getElementById("downloadBtn");
if (downloadBtn) {
    // Already running as an installed app? Hide the button.
    if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) {
        downloadBtn.style.display = "none";
    }
    downloadBtn.addEventListener("click", function () {
        if (installEvent) {
            installEvent.prompt();
            installEvent.userChoice.then(function () { installEvent = null; });
        } else {
            document.getElementById("installHelp").showModal();
        }
    });
    document.getElementById("closeHelp").addEventListener("click", function () {
        document.getElementById("installHelp").close();
    });
}
