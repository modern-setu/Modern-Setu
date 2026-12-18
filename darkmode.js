// Themes for Modern Setu.
//   * Default theme (free): Day (bright) and Dark. Dark = the old "Night" look.
//   * Special themes (colourful, 3D-style background, glow): Teal + Gold, Royal Blue + Cyan, Sunset Orange + Pink,
//     Emerald Green + Lime, Purple + Violet, Dark White (Glass). Each one has a Day and a Dark mode.
//   * The choice is saved on this device. Loaded in <head> so the page never flashes the wrong colours.
// PAID LATER: set SPECIAL_LOCKED = true below. Special themes then need setuTheme.setUnlocked([...]) or setUnlocked(true),
//   which you call after checking the person's purchase on the SERVER (a lock in the browser alone is not real security).
(function () {
    var KEY = "setu-theme", MKEY = "setu-mode", root = document.documentElement;
    var SPECIAL_LOCKED = false;
    var unlocked = {};
    var ART = (document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^\/]*$/, "") : "") + "themes-art.js";

    function g(c1, c2, b1, b2) {
        return "radial-gradient(1100px 560px at 88% -8%," + c1 + ",transparent 60%),radial-gradient(900px 500px at -8% 8%," + c2 + ",transparent 55%),linear-gradient(160deg," + b1 + "," + b2 + ")";
    }
    function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return "rgba(" + (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")"; }

    var T = [
        { id: "default", name: "Default", tag: "Simple & clean", special: false },
        { id: "teal", name: "Teal + Gold", tag: "Modern & premium", special: true, rec: true,
            dark: { bg: "#06171d", grad: g("rgba(242,182,61,.16)", "rgba(20,184,166,.2)", "#06171d", "#071f27"), card: "rgba(11,38,48,.78)", pop: "#0d2a35", input: "rgba(8,32,42,.85)", soft: "#12404c", line: "#1c4a57", ink: "#ecfbf8", mut: "#9cc4c6", p: "#f2b63d", p2: "#14b8a6", onp: "#1b1404", pd: "#9a6b0c", glow: "rgba(242,182,61,.38)", a1: "#f2b63d", a2: "#14b8a6", hl: "#f6d27a", l1: "#0b3a44", l2: "#0d4f5a", l3: "#0a6a6c" },
            day: { bg: "#eefaf8", grad: g("rgba(224,162,27,.22)", "rgba(20,184,166,.2)", "#f1fcfa", "#e3f5f2"), card: "rgba(255,255,255,.78)", pop: "#ffffff", input: "rgba(255,255,255,.92)", soft: "#d7f0ec", line: "#b5ddd7", ink: "#0b2a30", mut: "#4a6f74", p: "#0f766e", p2: "#d99a12", onp: "#ffffff", pd: "#0a4f4a", glow: "rgba(20,184,166,.3)", a1: "#e0a21b", a2: "#14b8a6", hl: "#e0a21b", l1: "#bfe9e3", l2: "#8fd8d0", l3: "#5cc3b9" } },
        { id: "blue", name: "Royal Blue + Cyan", tag: "Clean & professional", special: true,
            dark: { bg: "#050c22", grad: g("rgba(34,211,238,.18)", "rgba(47,123,255,.24)", "#050c22", "#07123a"), card: "rgba(10,24,64,.78)", pop: "#0c1c48", input: "rgba(7,18,58,.85)", soft: "#12296a", line: "#1d3a85", ink: "#eaf2ff", mut: "#9db5e6", p: "#4f8cff", p2: "#22d3ee", onp: "#031026", pd: "#1f4fb0", glow: "rgba(34,211,238,.4)", a1: "#22d3ee", a2: "#3b82f6", hl: "#67e8f9", l1: "#0b2a6b", l2: "#0e3a99", l3: "#1555c7" },
            day: { bg: "#eef4ff", grad: g("rgba(34,211,238,.2)", "rgba(59,130,246,.2)", "#f3f7ff", "#e4edff"), card: "rgba(255,255,255,.78)", pop: "#ffffff", input: "rgba(255,255,255,.92)", soft: "#dbe7ff", line: "#bdd0f5", ink: "#0b1b3d", mut: "#4a5f8a", p: "#1d4ed8", p2: "#0891b2", onp: "#ffffff", pd: "#12308f", glow: "rgba(59,130,246,.3)", a1: "#06b6d4", a2: "#3b82f6", hl: "#06b6d4", l1: "#c7dafc", l2: "#9dbcf8", l3: "#6f9bf2" } },
        { id: "sunset", name: "Sunset Orange + Pink", tag: "Energetic & inspiring", special: true,
            dark: { bg: "#1a0a26", grad: g("rgba(255,138,61,.26)", "rgba(236,72,153,.22)", "#1a0a26", "#2a0f2e"), card: "rgba(42,18,64,.78)", pop: "#301648", input: "rgba(34,14,54,.85)", soft: "#43205c", line: "#5c2c78", ink: "#fff1ea", mut: "#e0b3c9", p: "#ff8a3d", p2: "#ec4899", onp: "#2b0f00", pd: "#b3501a", glow: "rgba(255,138,61,.4)", a1: "#ff8a3d", a2: "#ec4899", hl: "#ffb37a", l1: "#3a1550", l2: "#55205f", l3: "#7a2a6a" },
            day: { bg: "#fff3ea", grad: g("rgba(255,138,61,.28)", "rgba(236,72,153,.18)", "#fff5ee", "#ffe9e0"), card: "rgba(255,255,255,.78)", pop: "#ffffff", input: "rgba(255,255,255,.92)", soft: "#ffe1d0", line: "#f5c3a6", ink: "#3a1408", mut: "#8a5a4a", p: "#c2410c", p2: "#db2777", onp: "#ffffff", pd: "#8a2c08", glow: "rgba(255,138,61,.35)", a1: "#f97316", a2: "#ec4899", hl: "#f97316", l1: "#f6c3b0", l2: "#eea08f", l3: "#de7f8a" } },
        { id: "emerald", name: "Emerald Green + Lime", tag: "Fresh & focused", special: true,
            dark: { bg: "#04150d", grad: g("rgba(163,230,53,.18)", "rgba(34,197,94,.22)", "#04150d", "#06200f"), card: "rgba(10,42,25,.78)", pop: "#0c301d", input: "rgba(7,34,20,.85)", soft: "#123f27", line: "#1b5636", ink: "#eafff0", mut: "#a3d4b3", p: "#3ddc6a", p2: "#a3e635", onp: "#03210f", pd: "#1f8a3e", glow: "rgba(163,230,53,.4)", a1: "#a3e635", a2: "#22c55e", hl: "#bef264", l1: "#0a3a22", l2: "#0e5a30", l3: "#137a3c" },
            day: { bg: "#effcf2", grad: g("rgba(163,230,53,.25)", "rgba(34,197,94,.2)", "#f3fdf5", "#e1f7e8"), card: "rgba(255,255,255,.78)", pop: "#ffffff", input: "rgba(255,255,255,.92)", soft: "#d5f2df", line: "#b2dfc1", ink: "#0a2a16", mut: "#466b54", p: "#15803d", p2: "#65a30d", onp: "#ffffff", pd: "#0c5226", glow: "rgba(34,197,94,.3)", a1: "#65a30d", a2: "#22c55e", hl: "#65a30d", l1: "#bfeccc", l2: "#8fdca8", l3: "#5cc882" } },
        { id: "purple", name: "Purple + Violet", tag: "Smart & creative", special: true,
            dark: { bg: "#10062a", grad: g("rgba(217,70,239,.2)", "rgba(124,58,237,.3)", "#10062a", "#1a0b3d"), card: "rgba(29,15,68,.78)", pop: "#22124e", input: "rgba(23,10,56,.85)", soft: "#31196b", line: "#45288f", ink: "#f5eeff", mut: "#c4aee8", p: "#b66dff", p2: "#d946ef", onp: "#17052e", pd: "#7b2fd0", glow: "rgba(182,109,255,.45)", a1: "#d946ef", a2: "#8b5cf6", hl: "#e9b3ff", l1: "#2b1068", l2: "#3d1a8f", l3: "#5a28b8" },
            day: { bg: "#f6f0ff", grad: g("rgba(217,70,239,.2)", "rgba(139,92,246,.22)", "#f8f3ff", "#eadfff"), card: "rgba(255,255,255,.78)", pop: "#ffffff", input: "rgba(255,255,255,.92)", soft: "#e6d8fd", line: "#cdb6f5", ink: "#1d0b3d", mut: "#66508f", p: "#7e22ce", p2: "#c026d3", onp: "#ffffff", pd: "#561594", glow: "rgba(139,92,246,.32)", a1: "#c026d3", a2: "#8b5cf6", hl: "#c026d3", l1: "#d9c6fb", l2: "#bd9df6", l3: "#a078ee" } },
        { id: "glass", name: "Dark White (Glass)", tag: "Simple & elegant", special: true,
            dark: { bg: "#0c111d", grad: g("rgba(148,163,184,.26)", "rgba(100,116,139,.22)", "#0c111d", "#141b2c"), card: "rgba(255,255,255,.07)", pop: "#1a2133", input: "rgba(255,255,255,.07)", soft: "rgba(255,255,255,.12)", line: "rgba(255,255,255,.18)", ink: "#f4f6fb", mut: "#aab4c8", p: "#e8ecf6", p2: "#94a3b8", onp: "#0f1422", pd: "#8a93a8", glow: "rgba(226,232,240,.3)", a1: "#e2e8f0", a2: "#94a3b8", hl: "#ffffff", l1: "#1b2336", l2: "#263149", l3: "#33415c" },
            day: { bg: "#edf0f6", grad: g("rgba(148,163,184,.3)", "rgba(203,213,225,.4)", "#f2f4f9", "#e3e8f1"), card: "rgba(255,255,255,.62)", pop: "#ffffff", input: "rgba(255,255,255,.85)", soft: "#dfe5ef", line: "rgba(51,65,85,.18)", ink: "#111827", mut: "#5b6578", p: "#334155", p2: "#64748b", onp: "#ffffff", pd: "#1e293b", glow: "rgba(100,116,139,.3)", a1: "#64748b", a2: "#94a3b8", hl: "#94a3b8", l1: "#cfd6e4", l2: "#b3bdd0", l3: "#96a3bb" } }
    ];
    var by = {};
    T.forEach(function (t) { by[t.id] = t; });
    var theme = "default", mode = "day";

    function canUse(t) { return !t.special || !SPECIAL_LOCKED || unlocked.all || !!unlocked[t.id]; }
    function load() {
        var th = null, md = null;
        try { th = localStorage.getItem(KEY); md = localStorage.getItem(MKEY); } catch (e) {}
        if (th === "dark" || th === "night") { th = "default"; md = md || "dark"; }     // old saved values
        else if (th === "light") { th = "default"; md = md || "day"; }
        if (!by[th]) th = "default";
        if (md !== "day" && md !== "dark") md = th === "default" ? "day" : "dark";
        if (!canUse(by[th])) th = "default";
        theme = th; mode = md;
    }
    function save() { try { localStorage.setItem(KEY, theme); localStorage.setItem(MKEY, mode); } catch (e) {} }
    function sw(t, m) { return t.special ? [t[m].bg, t[m].p, t[m].p2] : (m === "dark" ? ["#12102a", "#8b5cf6", "#c4b5fd"] : ["#fbf8f1", "#6d28d9", "#f59e0b"]); }

    // ---- the CSS of the special themes (added to the page only when one is used) ----
    function cssText() {
        var H = "html[data-ct]", o = [], SC = ["a1", "a2", "hl", "l1", "l2", "l3"];
        T.forEach(function (t) {
            if (!t.special) return;
            ["dark", "day"].forEach(function (m) {
                var v = t[m], s = "color-scheme:" + (m === "dark" ? "dark" : "light") + ";--t-scrim:" + rgba(v.bg, m === "dark" ? ".5" : ".35") + ";";
                for (var k in v) s += (SC.indexOf(k) >= 0 ? "--" : "--t-") + k + ":" + v[k] + ";";
                o.push('html[data-theme="' + t.id + '"][data-mode="' + m + '"]{' + s + "}");
            });
        });
        o.push(
            H + "{--bg:var(--t-bg);--ink:var(--t-ink);--mut:var(--t-mut);--card:var(--t-card);--line:var(--t-line);--soft:var(--t-soft);--v:var(--t-p);--v2:var(--t-p2);--a:var(--t-p);--primary:var(--t-p);--white:var(--t-bg);--background:var(--t-bg);--dark:var(--t-ink);--text:var(--t-mut);--light-purple:var(--t-soft)}",
            H + " body{background-color:var(--t-bg);background-image:var(--t-grad);background-repeat:no-repeat;background-attachment:fixed;color:var(--t-ink)}",
            H + " .bg-white{background-color:var(--t-card)}",
            H + " .bg-gray-100," + H + " .bg-violet-50," + H + " .bg-violet-100," + H + " .hover\\:bg-violet-50:hover{background-color:var(--t-soft)}",
            H + " .bg-violet-600," + H + " .hover\\:bg-violet-700:hover{background-color:var(--t-p);color:var(--t-onp)}",
            H + " .hover\\:bg-violet-700:hover{filter:brightness(1.12)}",
            H + " .text-violet-700{color:var(--t-p)}",
            H + " .text-gray-800{color:var(--t-ink)}",
            H + " .text-gray-600," + H + " .text-gray-500{color:var(--t-mut)}",
            H + " .text-gray-400{color:var(--t-mut);opacity:.75}",
            H + " *," + H + " ::before," + H + " ::after{border-color:var(--t-line)}",
            H + " .border-transparent{border-color:transparent}",
            H + " .border-gray-800{border-color:var(--t-ink)}",
            H + " .border-violet-600," + H + " .border-violet-300{border-color:var(--t-p)}",
            H + " .focus\\:ring-violet-500:focus{--tw-ring-color:var(--t-p)}",
            H + " .accent-violet-600{accent-color:var(--t-p)}",
            H + " input:not([type=checkbox]):not([type=radio]):not([type=file]):not([type=range])," + H + " select," + H + " textarea{background-color:var(--t-input);color:var(--t-ink)}",
            H + " input::placeholder," + H + " textarea::placeholder{color:var(--t-mut)}",
            H + " dialog{background-color:var(--t-pop);color:var(--t-ink)}",
            H + " ::selection{background:var(--t-p);color:var(--t-onp)}",
            // public pages (home, FAQ, contact...)
            H + " .btn-g{background:var(--t-card);color:var(--t-ink)}",
            H + " .social-link{color:var(--t-p)}",
            H + " .nav-links.show{background:var(--t-pop)}",
            H + " body>p>a{color:var(--t-p)}",
            // app bar, menus, boxes, helper bot, theme button
            H + " body #appnav{background:var(--t-pop);border-top-color:var(--t-line)}",
            H + " body #appnav a{color:var(--t-mut);position:relative}",
            H + " body #appnav a.on{color:var(--t-p)}",
            H + " body #appnav a.on b img.nav-av{border-color:var(--t-p)}",
            H + " body #stMenu{background:var(--t-pop)}",
            H + " body #acctDlg," + H + " body #themeDlg{background:var(--t-pop);color:var(--t-ink)}",
            H + " body #themeDlg .th-opt[aria-pressed=true]{border-color:var(--t-p)}",
            H + " body #themeDlg .th-done," + H + " body #themeDlg .th-mode[aria-pressed=true]{background:var(--t-p);color:var(--t-onp)}",
            H + " body #themeBtn{background:var(--t-pop);border-color:var(--t-line);color:var(--t-ink)}",
            H + " body #aiFab," + H + " body #aiHead," + H + " body #aiSend," + H + " body #aiMsgs .me{background:var(--t-p);color:var(--t-onp)}",
            H + " body #aiPanel{background:var(--t-pop);color:var(--t-ink);border-color:var(--t-line)}",
            H + " body #aiMsgs .bot{background:var(--t-soft)}",
            H + " body #aiMsgs a.go{color:var(--t-p)}",
            H + " body #aiForm{border-top-color:var(--t-line)}",
            H + " body #aiIn{background:var(--t-input);color:var(--t-ink);border-color:var(--t-line)}",
            // LIGHT: glowing cards, buttons, titles, active tab; frosted glass over the 3D background
            H + " .bg-white," + H + " .card," + H + " details{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}",
            H + " .rounded-3xl.shadow-xl{border-width:1px;box-shadow:0 0 28px -8px var(--t-glow),0 14px 34px -16px rgba(0,0,0,.4)}",
            H + " .card," + H + " details{box-shadow:0 0 24px -10px var(--t-glow)}",
            H + " .hover\\:-translate-y-1:hover," + H + " a.card:hover{box-shadow:0 0 40px -4px var(--t-glow)}",
            H + " .bg-violet-600{box-shadow:0 0 18px -3px var(--t-glow)}",
            H + " .btn-p{color:var(--t-onp);box-shadow:0 6px 0 var(--t-pd),0 0 24px var(--t-glow);animation:tbPulse 2.8s ease-in-out infinite}",
            H + " .btn-p:active{animation:none;box-shadow:0 3px 0 var(--t-pd)}",
            "@keyframes tbPulse{0%,100%{box-shadow:0 6px 0 var(--t-pd),0 0 12px var(--t-glow)}50%{box-shadow:0 6px 0 var(--t-pd),0 0 34px var(--t-glow)}}",
            H + " h1{text-shadow:0 0 30px var(--t-glow)}",
            H + " .nav-links a.on{border-bottom:2px solid var(--t-p);text-shadow:0 0 14px var(--t-glow)}",
            H + " body #appnav a.on::after{content:'';position:absolute;left:32%;right:32%;bottom:-3px;height:3px;border-radius:3px;background:var(--t-p);box-shadow:0 0 10px var(--t-p)}",
            'html[data-theme="glass"] body #appnav{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);background:rgba(20,26,42,.72)}',
            'html[data-theme="glass"][data-mode="day"] body #appnav{background:rgba(255,255,255,.75)}',
            "html[data-ct][data-lite] .bg-white,html[data-ct][data-lite] .card,html[data-ct][data-lite] details{-webkit-backdrop-filter:none;backdrop-filter:none}",
            // the 3D background
            "#themeBg{position:fixed;top:0;right:0;bottom:0;left:0;z-index:-1;overflow:hidden;pointer-events:none;contain:layout paint}",
            "#themeBg::after{content:'';position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(180deg,var(--t-scrim) 0%,transparent 38%,var(--t-scrim) 100%)}",
            "#themeBg .tb-layer{position:absolute;top:0;right:0;bottom:0;left:0;transform:translate3d(calc(var(--px,0)*var(--d,10)*-1px),calc(var(--py,0)*var(--d,10)*-.6px),0);transition:transform .3s ease-out;will-change:transform}",
            "#themeBg .tb-stars{position:absolute;top:0;left:0;width:100%;height:100%;opacity:.9}",
            "html[data-mode=day] #themeBg .tb-stars{opacity:.4}",
            "#themeBg .tb-land{position:absolute;left:-2%;bottom:0;width:104%;height:34vh;min-height:180px;display:block}",
            "#themeBg .tb-hero{position:absolute;right:3vw;top:7vh;width:min(44vw,600px)}",
            "#themeBg .tb-svg{display:block;width:100%;height:auto}",
            "#themeBg .tb-float{animation:tbFloat 9s ease-in-out infinite}",
            "@keyframes tbFloat{0%,100%{transform:translateY(0) rotate(-.6deg)}50%{transform:translateY(-14px) rotate(.8deg)}}",
            "#themeBg .tb-orb{position:absolute;border-radius:50%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.92) 0,var(--c) 24%,rgba(0,0,0,.3) 100%);box-shadow:0 0 28px var(--t-glow);opacity:.85;animation:tbDrift 12s ease-in-out infinite}",
            "#themeBg .tb-orb.far{filter:blur(2px);opacity:.38}",
            "@keyframes tbDrift{0%,100%{transform:translateY(0)}50%{transform:translateY(-22px)}}",
            "#themeBg .tw{animation:tbTw 3.2s ease-in-out infinite}",
            "@keyframes tbTw{0%,100%{opacity:.25}50%{opacity:1}}",
            "@media (max-width:640px){#themeBg .tb-hero{right:-16vw;top:4vh;width:92vw;opacity:.5}#themeBg .tb-land{height:26vh}#themeBg .tb-orb.far{display:none}}",
            "@media (prefers-reduced-motion:reduce){#themeBg *,html[data-ct] .btn-p{animation:none!important}#themeBg .tb-layer{transition:none;transform:none}}",
            "html[data-lite] #themeBg *{animation:none!important}"
        );
        return o.join("\n");
    }
    function ensureCss() {
        if (document.getElementById("themeCss")) return;
        var st = document.createElement("style"); st.id = "themeCss"; st.textContent = cssText();
        document.head.appendChild(st);
    }

    // ---- the 3D background (art is loaded only when a special theme is used) ----
    var artWait = [], artState = 0;
    function loadArt(cb) {
        if (window.setuArt) return cb();
        artWait.push(cb);
        if (artState) return;
        artState = 1;
        var s = document.createElement("script"); s.src = ART;
        s.onload = function () { artState = 2; var q = artWait; artWait = []; q.forEach(function (f) { f(); }); };
        s.onerror = function () { artState = 0; artWait = []; };        // offline: the colours still work, only the scene is missing
        document.head.appendChild(s);
    }
    var parOn = false;
    function bindParallax() {
        if (parOn || !window.matchMedia || !matchMedia("(pointer:fine)").matches || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
        parOn = true;
        var raf = 0, x = 0, y = 0;
        window.addEventListener("pointermove", function (e) {
            x = e.clientX / window.innerWidth * 2 - 1; y = e.clientY / window.innerHeight * 2 - 1;
            if (raf) return;
            raf = requestAnimationFrame(function () { raf = 0; var el = document.getElementById("themeBg"); if (el) { el.style.setProperty("--px", x.toFixed(3)); el.style.setProperty("--py", y.toFixed(3)); } });
        }, { passive: true });
    }
    function mountBg() {
        var t = by[theme], el = document.getElementById("themeBg");
        if (!t.special) { if (el && el.parentNode) el.parentNode.removeChild(el); return; }
        if (!document.body || (el && el.getAttribute("data-id") === t.id)) return;
        loadArt(function () {
            if (by[theme] !== t || !window.setuArt) return;
            var e = document.getElementById("themeBg");
            if (!e) { e = document.createElement("div"); e.id = "themeBg"; e.setAttribute("aria-hidden", "true"); document.body.insertBefore(e, document.body.firstChild); }
            e.setAttribute("data-id", t.id); e.innerHTML = window.setuArt.scene(t.id);
            bindParallax();
        });
    }

    function paint() {
        var t = by[theme];
        root.setAttribute("data-theme", t.id); root.setAttribute("data-mode", mode);
        if (t.special) { ensureCss(); root.setAttribute("data-ct", "1"); } else root.removeAttribute("data-ct");
        root.classList.toggle("dark", mode === "dark");
        var m = document.querySelector('meta[name="theme-color"]');
        if (m) {
            if (!m.dataset.light) m.dataset.light = m.getAttribute("content");
            m.setAttribute("content", t.special ? t[mode].bg : (mode === "dark" ? "#12102a" : m.dataset.light));
        }
        mountBg();
        document.dispatchEvent(new CustomEvent("setu-theme", { detail: mode === "dark" }));
    }
    function say(t) { var d = document.getElementById("themeDlg"); if (d) { var p = d.querySelector(".th-msg"); if (p) p.textContent = t || ""; } }
    function setTheme(id) {
        var t = by[id]; if (!t) return;
        if (!canUse(t)) return say("✦ Special themes will be part of Modern Setu Premium. Coming soon.");
        theme = id; save(); paint(); refresh(); say("");
    }
    function setMode(m) { mode = m === "dark" ? "dark" : "day"; save(); paint(); refresh(); }
    window.setuTheme = {
        list: T,
        get: function () { return theme; },
        mode: function () { return mode; },
        setTheme: setTheme,
        setMode: setMode,
        isDark: function () { return mode === "dark"; },
        set: function (on) { setMode(on ? "dark" : "day"); },
        toggle: function () { setMode(mode === "dark" ? "day" : "dark"); },   // quick switch inside the chosen theme
        setUnlocked: function (x) { unlocked = {}; if (x === true) unlocked.all = true; else (x || []).forEach(function (id) { unlocked[id] = true; }); if (!canUse(by[theme])) { theme = "default"; save(); paint(); } refresh(); },
        openPicker: openPicker
    };
    try { if ((navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2)) root.setAttribute("data-lite", "1"); } catch (e) {}
    load(); paint();
    window.addEventListener("storage", function (e) { if (e.key === KEY || e.key === MKEY) { load(); paint(); refresh(); } });   // keep other tabs in sync
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountBg);

    // ---- the picker (works on phone and laptop) ----
    function refresh() {
        var d = document.getElementById("themeDlg"); if (!d) return;
        Array.prototype.forEach.call(d.querySelectorAll(".th-opt"), function (b) {
            var t = by[b.getAttribute("data-id")], c = sw(t, mode);
            b.setAttribute("aria-pressed", t.id === theme ? "true" : "false");
            b.querySelector(".th-sw").style.background = "linear-gradient(135deg," + c[0] + " 0%," + c[0] + " 52%," + c[1] + " 52%," + c[2] + " 100%)";
        });
        Array.prototype.forEach.call(d.querySelectorAll(".th-mode"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode") === mode ? "true" : "false"); });
    }
    var I_SUN = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    var I_MOON = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    function openPicker() {
        var d = document.getElementById("themeDlg");
        if (!d) {
            var st = document.createElement("style");
            st.textContent = "#themeDlg{border:0;border-radius:24px;padding:20px;width:min(94vw,580px);max-height:88vh;overflow:auto;background:#fff;color:#1d1a33;box-shadow:0 20px 50px rgba(0,0,0,.35);font-family:system-ui,-apple-system,'Segoe UI',sans-serif}" +
                "#themeDlg::backdrop{background:rgba(0,0,0,.5)}html.dark #themeDlg{background:#1c1940;color:#f1eefc}" +
                "#themeDlg h3{margin:0 0 4px;font-size:18px;font-weight:700}#themeDlg .th-sub{margin:0 0 12px;font-size:13px;opacity:.7}" +
                "#themeDlg .th-modes{display:flex;gap:6px;padding:4px;border-radius:14px;background:rgba(128,128,128,.16);margin-bottom:14px}" +
                "#themeDlg .th-mode{flex:1;display:flex;align-items:center;justify-content:center;gap:6px;padding:9px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}" +
                "#themeDlg .th-mode[aria-pressed=true]{background:#6d28d9;color:#fff}" +
                "#themeDlg .th-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}@media(min-width:560px){#themeDlg .th-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}" +
                "#themeDlg .th-opt{position:relative;text-align:left;border:2px solid rgba(128,128,128,.3);border-radius:16px;padding:8px;background:transparent;color:inherit;cursor:pointer;font:inherit}" +
                "#themeDlg .th-opt[aria-pressed=true]{border-color:#8b5cf6}#themeDlg .th-opt[aria-pressed=true]::after{content:'\\2713';position:absolute;top:12px;right:12px;width:20px;height:20px;border-radius:50%;background:#fff;color:#111;font-size:13px;font-weight:700;line-height:20px;text-align:center}" +
                "#themeDlg .th-sw{display:block;height:58px;border-radius:10px;margin-bottom:6px;border:1px solid rgba(128,128,128,.35)}#themeDlg b{display:block;font-size:13px}#themeDlg small{display:block;font-size:11px;opacity:.7}" +
                "#themeDlg .th-sp{display:inline-block;margin-top:3px;font-style:normal;font-size:10px;font-weight:700;padding:1px 7px;border-radius:99px;background:rgba(245,182,61,.28)}" +
                "#themeDlg .th-msg{min-height:18px;margin:12px 0 0;font-size:13px;font-weight:600;color:#b45309}" +
                "#themeDlg .th-done{margin-top:10px;width:100%;padding:12px;border:0;border-radius:12px;background:#6d28d9;color:#fff;font:inherit;font-weight:700;cursor:pointer}";
            document.head.appendChild(st);
            d = document.createElement("dialog"); d.id = "themeDlg"; d.setAttribute("aria-label", "Choose a theme");
            d.innerHTML = '<h3>Choose your look</h3><p class="th-sub">Pick a theme and a mode. It is saved on this device.</p>' +
                '<div class="th-modes" role="group" aria-label="Mode"><button type="button" class="th-mode" data-mode="day" aria-pressed="false">' + I_SUN + ' Day</button><button type="button" class="th-mode" data-mode="dark" aria-pressed="false">' + I_MOON + " Dark</button></div>" +
                '<div class="th-grid">' + T.map(function (t) {
                    return '<button type="button" class="th-opt" data-id="' + t.id + '" aria-pressed="false"><span class="th-sw"></span><b>' + t.name + "</b><small>" + t.tag + "</small>" +
                        (t.special ? '<i class="th-sp">' + (canUse(t) ? "✦ Special" : "🔒 Special") + "</i>" : "") + (t.rec ? '<i class="th-sp">Recommended</i>' : "") + "</button>";
                }).join("") + '</div><p class="th-msg" aria-live="polite"></p><button type="button" class="th-done">Done</button>';
            document.body.appendChild(d);
            d.addEventListener("click", function (e) {
                var tg = e.target, b = tg.closest ? tg.closest(".th-opt") : null, mb = tg.closest ? tg.closest(".th-mode") : null;
                if (b) setTheme(b.getAttribute("data-id"));
                else if (mb) setMode(mb.getAttribute("data-mode"));
                else if (tg.classList && tg.classList.contains("th-done")) d.close();
                else if (tg === d) d.close();
            });
        }
        refresh(); say(""); d.showModal();
    }

    // Floating theme button on pages that have no app header (home, login, FAQ...). App pages have it in Settings.
    function addBtn() {
        if (document.getElementById("themeBtn") || document.getElementById("appnav")) return;
        var st = document.createElement("style");
        st.textContent = "#themeBtn{position:fixed;left:14px;bottom:14px;z-index:60;width:44px;height:44px;padding:0;border-radius:50%;border:2px solid #d9d2f3;background:#fff;color:#1d1a33;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.18);display:grid;place-items:center}html.dark #themeBtn{background:#1c1940;border-color:#3a3566;color:#f1eefc}";
        document.head.appendChild(st);
        var b = document.createElement("button");
        b.id = "themeBtn"; b.type = "button"; b.title = "Change theme"; b.setAttribute("aria-label", "Change theme");
        b.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r="1.2"/><circle cx="17.5" cy="10.5" r="1.2"/><circle cx="8.5" cy="7.5" r="1.2"/><circle cx="6.5" cy="12.5" r="1.2"/><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 2-2 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4-4-7.5-9-7.5z"/></svg>';
        b.addEventListener("click", openPicker);
        document.body.appendChild(b);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addBtn); else addBtn();
})();
