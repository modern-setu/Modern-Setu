// Helper bot for public pages: a chat button at the bottom-right.
// It answers common questions from the FAQ (no server, no data leaves the browser).
(function () {
    if (document.getElementById("aiWidget")) return;
    var NAME = "ᏴᴀᴄκᏴᴇɴᴄʜᴇʀ✓";
    var loggedIn = false;
    if (typeof db !== "undefined" && db.auth) db.auth.getSession().then(function (r) { loggedIn = !!(r.data && r.data.session); });
    var KB = [
        { k: ["sign up", "signup", "register", "create account", "join", "account"], a: "Tap Get Started, enter your name and email, type the one-time code we email you, then choose a username and password.", go: ["signup.html", "Create an account"] },
        { k: ["otp", "code", "spam", "email not", "not receive", "did not get"], a: "Check your spam folder, wait a minute and try again. Make sure the email is typed correctly. If it still does not arrive, write to us from the Contact page.", go: ["contact.html", "Contact us"] },
        { k: ["password", "forgot", "reset", "login", "log in"], a: "On the Login page tap Forgot password. We email you a code and you can set a new password.", go: ["forgot.html", "Reset password"] },
        { k: ["free", "price", "cost", "pay", "money"], a: "Yes, it is free. There are no payments or products in the app right now." },
        { k: ["install", "app", "download", "play store", "home screen"], a: "On Android Chrome tap the menu and choose Install app. On iPhone Safari tap Share, then Add to Home Screen." },
        { k: ["goal", "history", "daily", "weekly", "monthly", "yearly", "lifetime"], a: "Today tasks move to History at midnight. Daily goals reset every midnight, weekly goals every Monday, monthly goals on the 1st and yearly goals on 1 January. Lifetime goals never reset." },
        { k: ["private", "privacy", "safe", "secure", "data", "delete"], a: "Profiles are public by default, and you can turn on Private account in Edit profile. Your goals are always visible only to you. We never show your email to other users. You can delete your account from Settings > Advanced (you get 30 days to change your mind).", go: ["privacy.html", "Privacy policy"] },
        { k: ["teacher", "mentor"], a: "Choose Teacher, Creator, Institute or Mentor while signing up. These accounts are verified with documents before they can share videos, notes and courses or create channels.", go: ["signup.html?role=teacher", "Join as a teacher"] },
        { k: ["verify", "verified", "verification", "document"], a: "Open Profile and tap Become a teacher or creator. Send your name and 1 to 3 documents (an ID or a certificate). We check them by hand and your documents stay private." },
        { k: ["community", "video", "post", "upload"], a: "The Community tab has videos, notes and solved doubts. Only verified teachers and creators can upload videos or notes. Learners can ask questions, comment and like." },
        { k: ["channel", "channels"], a: "Channels are created by verified teachers and creators. Follow a channel to see its lessons and courses in one place." },
        { k: ["group", "groups"], a: "Anyone can create a group, chat and clear doubts together, and invite others with a link." },
        { k: ["paid", "course", "courses"], a: "Teachers can share free or paid courses. Modern Setu does not take payments, so a paid course links to the seller's own page. Pay only on pages you trust." },
        { k: ["note", "test", "quiz", "exam"], a: "Notes and online tests are inside the app after you log in. You can also make your own tests." },
        { k: ["contact", "help", "problem", "bug", "feedback", "report", "team"], a: "Use the Contact page. Your message goes straight to the team.", go: ["contact.html", "Contact us"] }
    ];

    function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
    function answer(q) {
        q = q.toLowerCase(); var best = null, bestScore = 0;
        KB.forEach(function (e) {
            var s = 0; e.k.forEach(function (w) { if (new RegExp("\\b" + esc(w)).test(q)) s += w.length > 4 ? 2 : 1; });
            if (s > bestScore) { best = e; bestScore = s; }
        });
        return best;
    }

    var css = [
        '#aiWidget{position:fixed;right:16px;bottom:16px;z-index:70;font-family:system-ui,-apple-system,"Segoe UI",sans-serif}',
        '#aiFab{width:56px;height:56px;border-radius:50%;border:0;background:#6d28d9;color:#fff;font-size:26px;line-height:1;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.28);display:grid;place-items:center;padding:0}',
        '#aiPanel{display:none;position:absolute;right:0;bottom:68px;width:min(340px,calc(100vw - 32px));max-height:min(480px,72vh);background:#fff;color:#1d1a33;border:2px solid #e8e2d3;border-radius:20px;box-shadow:0 14px 40px rgba(0,0,0,.25);overflow:hidden;flex-direction:column}',
        '#aiPanel.open{display:flex}',
        '#aiHead{background:#6d28d9;color:#fff;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-weight:700}',
        '#aiHead small{display:block;font-weight:400;opacity:.85;font-size:12px}',
        '#aiClose{background:none;border:0;color:#fff;font-size:24px;line-height:1;cursor:pointer;padding:0 4px}',
        '#aiMsgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:8px;font-size:14.5px;line-height:1.45}',
        '#aiMsgs .m{max-width:88%;padding:8px 12px;border-radius:14px;white-space:pre-line;word-wrap:break-word}',
        '#aiMsgs .bot{background:#f1ebff;align-self:flex-start;border-bottom-left-radius:4px}',
        '#aiMsgs .me{background:#6d28d9;color:#fff;align-self:flex-end;border-bottom-right-radius:4px}',
        '#aiMsgs a.go{display:inline-block;margin-top:6px;color:#6d28d9;font-weight:700;text-decoration:underline}',
        '#aiForm{display:flex;gap:6px;padding:10px;border-top:1px solid #e8e2d3}',
        '#aiIn{flex:1;min-width:0;padding:9px 12px;border:1.5px solid #d9d2f3;border-radius:12px;font:inherit;font-size:14px;background:#fff;color:#1d1a33}',
        '#aiSend{border:0;background:#6d28d9;color:#fff;border-radius:12px;padding:0 14px;font-weight:700;cursor:pointer}',
        'html.dark #aiPanel{background:#1c1940;color:#f1eefc;border-color:#322e5e}',
        'html.dark #aiMsgs .bot{background:#2a2558}',
        'html.dark #aiMsgs a.go{color:#c4b5fd}',
        'html.dark #aiForm{border-top-color:#322e5e}',
        'html.dark #aiIn{background:#12102a;color:#f1eefc;border-color:#3a3566}',
        '@media(max-width:600px){#aiWidget{right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px))}#aiPanel{position:fixed;inset:10px;width:auto;max-height:none;height:calc(100dvh - 20px);border-radius:18px;z-index:81}#aiPanel.open{display:flex}#aiMsgs{min-height:0}#aiFab{width:52px;height:52px}}',
        '@media (prefers-reduced-motion:no-preference){#aiPanel.open{animation:aiPop .18s ease-out}@keyframes aiPop{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}}'
    ].join("\n");
    var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

    function el(tag, props, kids) {
        var n = document.createElement(tag);
        Object.keys(props || {}).forEach(function (k) { if (k === "text") n.textContent = props[k]; else if (k === "class") n.className = props[k]; else n.setAttribute(k, props[k]); });
        (kids || []).forEach(function (c) { n.appendChild(c); });
        return n;
    }

    function build() {
        var msgs = el("div", { id: "aiMsgs", role: "log", "aria-live": "polite" });
        var input = el("input", { id: "aiIn", type: "text", maxlength: "200", placeholder: "Ask me anything...", "aria-label": "Type your question", autocomplete: "off" });
        var form = el("form", { id: "aiForm" }, [input, el("button", { id: "aiSend", type: "submit", text: "Send" })]);
        var close = el("button", { id: "aiClose", type: "button", "aria-label": "Close chat", text: "×" });
        var head = el("div", { id: "aiHead" }, [el("div", {}, [el("span", { text: NAME, "aria-label": "BackBencher" }), el("small", { text: "Your helper" })]), close]);
        var panel = el("div", { id: "aiPanel", role: "dialog", "aria-label": "Chat with BackBencher" }, [head, msgs, form]);
        var fab = el("button", { id: "aiFab", type: "button", "aria-label": "Open chat", "aria-expanded": "false", text: "💬" });
        var root = el("div", { id: "aiWidget" }, [panel, fab]);
        document.body.appendChild(root);

        function say(text, who, go) {
            var m = el("div", { "class": "m " + who, text: text });
            if (go) m.appendChild(document.createElement("br")), m.appendChild(el("a", { "class": "go", href: go[0], text: go[1] + " →" }));
            msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight;
        }
        function ask(q) {
            q = q.trim().slice(0, 200); if (!q) return;
            say(q, "me");
            var hit = answer(q);
            if (hit) say(hit.a, "bot", hit.go);
            else say("I am not sure about that one yet. Try the FAQ, or write to the team and they will help you.", "bot", loggedIn ? ["ask.html", "Ask the study AI"] : ["faq.html", "Read the FAQ"]);
        }
        form.addEventListener("submit", function (e) { e.preventDefault(); ask(input.value); input.value = ""; });

        var started = false;
        function open(on) {
            panel.classList.toggle("open", on); fab.setAttribute("aria-expanded", on ? "true" : "false");
            fab.textContent = on ? "×" : "💬"; fab.setAttribute("aria-label", on ? "Close chat" : "Open chat");
            if (on) {
                if (!started) { started = true; say("Hi, I am " + NAME, "bot"); say("Ask me anything about Modern Setu.", "bot"); say(loggedIn ? "For study doubts, open Ask AI." : "For study doubts, log in and open Ask AI.", "bot", loggedIn ? ["ask.html", "Open Ask AI"] : ["login.html", "Log in"]); }
                input.focus();
            }
        }
        fab.addEventListener("click", function () { open(!panel.classList.contains("open")); });
        close.addEventListener("click", function () { open(false); fab.focus(); });
        document.addEventListener("keydown", function (e) { if (e.key === "Escape" && panel.classList.contains("open")) { open(false); fab.focus(); } });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
})();
