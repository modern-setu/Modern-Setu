// Theme (light / dark). Light is the default. The choice is saved on this device.
// Loaded in <head> so the page never flashes the wrong colours.
(function () {
    var KEY = "setu-theme", root = document.documentElement;
    function saved() { try { return localStorage.getItem(KEY) === "dark"; } catch (e) { return false; } }
    function paint(on) {
        root.classList.toggle("dark", on);
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) { if (!m.dataset.light) m.dataset.light = m.getAttribute("content"); m.setAttribute("content", on ? "#12102a" : m.dataset.light); }
        var b = document.getElementById("themeBtn");
        if (b) {
            b.textContent = on ? "☀️" : "🌙";
            b.setAttribute("aria-label", on ? "Switch to light mode" : "Switch to dark mode");
            b.title = on ? "Light mode" : "Dark mode";
            b.setAttribute("aria-pressed", on ? "true" : "false");
        }
        document.dispatchEvent(new CustomEvent("setu-theme", { detail: on }));
    }
    window.setuTheme = {
        isDark: function () { return root.classList.contains("dark"); },
        set: function (on) { try { localStorage.setItem(KEY, on ? "dark" : "light"); } catch (e) {} paint(on); },
        toggle: function () { this.set(!this.isDark()); }
    };
    paint(saved());
    window.addEventListener("storage", function (e) { if (e.key === KEY) paint(saved()); }); // keep other tabs in sync

    // Floating button on pages that have no app header (home, login, FAQ...). App pages have it in Settings.
    function addBtn() {
        if (document.getElementById("themeBtn") || document.getElementById("appnav")) return;
        var st = document.createElement("style");
        st.textContent = "#themeBtn{position:fixed;left:14px;bottom:14px;z-index:60;width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #d9d2f3;background:#fff;color:#1d1a33;font-size:20px;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18);display:grid;place-items:center}html.dark #themeBtn{background:#1c1940;border-color:#3a3566}";
        document.head.appendChild(st);
        var b = document.createElement("button");
        b.id = "themeBtn"; b.type = "button";
        b.addEventListener("click", function () { window.setuTheme.toggle(); });
        document.body.appendChild(b);
        paint(window.setuTheme.isDark());
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addBtn); else addBtn();
})();
