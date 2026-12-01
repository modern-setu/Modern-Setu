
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

// Show Dashboard instead of Login/Get Started when signed in
if (typeof db !== "undefined") {
    db.auth.getSession().then(function (r) {
        if (!r.data.session) return;
        const l = document.getElementById("loginLink"), s = document.getElementById("signupLink");
        if (l) { l.textContent = "Dashboard"; l.href = "dashboard.html"; }
        if (s) s.style.display = "none";
    });
}
