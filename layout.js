// Shared header, footer and Buddy helper for public pages
(function () {
    const here = location.pathname.split("/").pop() || "index.html";
    const L = [["index.html#choose", "Explore"], ["index.html#features", "Features"], ["faq.html", "FAQ"], ["contact.html", "Contact"]];
    const nav = document.getElementById("nav");
    if (nav) nav.outerHTML = `<header><nav class="navbar wrap">
  <a href="index.html" class="logo"><img src="logo.png" alt="Modern Setu logo">Modern Setu</a>
  <div class="nav-links" id="navLinks">${L.map(x => `<a href="${x[0]}" class="${x[0] === here ? "on" : ""}">${x[1]}</a>`).join("")}</div>
  <div class="nav-buttons"><a href="login.html" class="btn btn-g" id="loginLink">Login</a><a href="signup.html" class="btn btn-p" id="signupLink">Get Started</a></div>
  <button class="menu-btn" id="menuBtn" aria-label="Toggle navigation" aria-expanded="false"><span></span><span></span><span></span></button></nav></header>`;
    const foot = document.getElementById("foot");
    if (foot) foot.outerHTML = `<footer><div class="wrap"><div class="fcols">
  <div><a href="index.html" class="logo"><img src="logo.png" alt="">Modern Setu</a><p style="color:var(--mut);margin:10px 0">Your bridge from today to your goals.</p>
    <a data-email="show" href="#" style="color:var(--v)"></a><div data-social style="margin-top:8px"></div></div>
  <div><h4>Explore</h4><a href="index.html#choose">Ecosystem</a><a href="index.html#features">Features</a><a href="signup.html?role=teacher">For teachers</a></div>
  <div><h4>Help</h4><a href="faq.html">FAQ</a><a href="contact.html">Contact &amp; feedback</a><a href="dashboard.html">My account</a><a href="profile.html">My profile</a></div>
  <div><h4>Legal</h4><a href="privacy.html">Privacy policy</a><a href="terms.html">Terms of use</a></div>
  </div><div class="copy">© 2026 Modern Setu. All rights reserved.</div></div></footer>
<div id="buddy"><div id="buddyBox"><b>Hi, I'm Buddy! 👋</b><p style="color:var(--mut)">What do you need today?</p><a href="signup.html">Create an account</a><a href="faq.html">Read the FAQ</a><a href="contact.html">Talk to the team</a></div><button type="button" aria-label="Open Buddy helper" onclick="document.getElementById('buddyBox').classList.toggle('open')">💬</button></div>`;
})();
