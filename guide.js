// Modern Setu built-in guide: a one-time welcome tour, a small tip on each page, and a "?" help sheet.
// Written so a brand-new user understands every screen without anyone explaining it.
(function () {
    "use strict";
    if (window.SetuGuide) return;
    const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    const H = {
        "dashboard.html": ["Home", "This is your home. Add goals, tick them when done, and jump to any tool.", [
            ["🎯", "Goals", "Pick a tab (Today, Daily, Weekly...), type a goal and press Add. Tick the box when it is done."],
            ["⚡", "Quick tools", "The round buttons at the top open Ask AI, Study Hub, Notes, Tests and more."],
            ["➕", "Create button", "The big + in the bottom bar lets you quickly ask a doubt, write a note or start a timer."],
            ["🔍", "Community search", "Scroll to Community, then search people, videos and channels."]]],
        "features.html": ["Feature Library", "Every tool lives here. Tap + Add to Home to keep your favourites on the Home screen.", [
            ["🔎", "Search", "Type what you want, like 'timer' or 'notes'."],
            ["📌", "Add to Home", "Tap + Add to Home on a card. It will show in Quick Access on Home. Tap − Remove any time."]]],
        "ask.html": ["Ask AI", "Type your doubt like you talk to a friend. Hindi, English or Hinglish all work.", [
            ["💬", "Ask", "Write your question and press Send. Add the class or exam for a better answer."],
            ["📋", "Copy", "Tap Copy under an answer to paste it in your notes."],
            ["🧹", "New chat", "Start fresh when you change the subject."],
            ["⚠️", "Check answers", "AI can make mistakes. Verify important answers with your book or teacher."]]],
        "notes.html": ["Notes", "Your private notes. Only you can see them.", [
            ["➕", "New note", "Tap + New, write a title and your notes, then Save."],
            ["📌", "Pin & colour", "Pin important notes to the top and give each note a colour."],
            ["🔍", "Search", "Use the search box or the subject chips to find a note fast."]]],
        "tests.html": ["Tests", "Practise with timed tests and see your score at the end.", [
            ["🧪", "Practice", "Pick a ready-made test, choose questions and time, press Start."],
            ["✍️", "Create", "Make your own test in the + Create tab. One question per line."],
            ["📈", "History", "See all your past scores in the History tab."]]],
        "study.html": ["Study Hub", "Focus for 25 minutes, then take a short break. This is the Pomodoro method.", [
            ["⏱️", "Focus timer", "Press Start. When time ends, the session is saved in your history."],
            ["🎯", "Daily goal", "Set how many minutes you want to study today and watch the bar fill."],
            ["📅", "Planner", "Add small tasks with a date and tick them when done."],
            ["🔥", "Streak", "Study every day to keep your streak going."],
            ["📡", "Study Live", "See who is studying now and the leaderboard. Turn off Visible to others to hide yourself."],
            ["⭐", "XP", "Every focus minute earns XP and raises your level."]]],
        "flashcards.html": ["Flashcards", "Make cards with a question and an answer, then practise until you remember.", [
            ["🗂️", "Deck", "A deck is a set of cards, like 'Physics formulas'. Tap + New deck."],
            ["📤", "Share", "Tap ⋮ on a deck, then Share privately to send it to one friend."],
            ["🃏", "Practise", "Tap Study. Read the question, think, tap the card to see the answer, then choose Got it or Again."],
            ["🧠", "Smart review", "Cards you miss come back sooner. Cards you know come back later."]]],
        "community.html": ["Community", "Watch lessons, read notes and ask doubts. Learn together.", [
            ["❓", "Ask", "Tap + Post and choose 'Ask a question'. Anyone can answer."],
            ["🎬", "Share a video", "Upload it to YouTube (Unlisted is fine), copy the link, then tap + Post, choose Video lesson and paste the link. Only verified teachers can do this."],
            ["👍", "Like & comment", "Open a post to like it, comment or mark the best answer."],
            ["🔖", "Save", "Tap Save on a post to find it later in the Saved tab."],
            ["🚩", "Report", "See something wrong? Tap Report. Our team will check it."]]],
        "channels.html": ["Channels", "A channel is a teacher's page with lessons and courses. Follow it to see everything in one place.", [
            ["📺", "Follow", "Open a channel and tap Follow."], ["🎓", "Teachers", "Verified teachers can create channels."]]],
        "groups.html": ["Study Groups", "Study with friends. Chat, ask doubts and share the invite link.", [
            ["👥", "Create", "Tap + Create a group. Choose Private to hide it from the public list."],
            ["🔗", "Invite", "Open your group and copy the invite link to share."]]],
        "chat.html": ["Messages", "Private one-to-one chats, like WhatsApp.", [
            ["✏️", "New chat", "Tap the + button, search a name or username and tap them."],
            ["✓✓", "Ticks", "✓ means sent. ✓✓ means the other person has seen it."],
            ["🚫", "Block", "Open someone's profile and tap Block if you do not want messages from them."]]],
        "profile.html": ["Profile", "Your public face. Add a photo and bio so people know you.", [
            ["✏️", "Edit", "Tap Edit profile to change your photo, name, bio and links."],
            ["🔒", "Private account", "Turn this on to hide your profile from search."],
            ["👁️", "What others see", "In Edit profile choose which details people see when your profile is shared."],
            ["🎓", "Stream", "Pin your stream (NEET, JEE...) to get the right notes and tests."],
            ["⭐", "Level", "Your level is shown at the top. Earn XP by studying, finishing goals and taking tests."],
            ["✓", "Verified tick", "Green tick = verified student. Purple tick = verified teacher or creator. Apply from Verification."]]],
        "models.html": ["3D Lab", "Look at 3D objects from every side. Great for biology, chemistry, geometry and machines.", [
            ["⬆️", "Upload", "Tap Upload a 3D model and choose a .glb file (up to 15 MB). Only you can see it."],
            ["👆", "Rotate and zoom", "Drag to rotate. Pinch or scroll to zoom. Tap Reset view if you get lost."],
            ["🏷️", "Add labels", "Tap Add label, then tap a spot on the object and type what it is. Everyone you share it with sees your labels."],
            ["📤", "Share", "Tap Share to send it to one friend. They can open it and save a copy."]]],
        "shared.html": ["Shared privately", "Things friends sent only to you. Nobody else can see them.", [
            ["📥", "Received", "Tap an item to open it. Tap Save a copy to keep it in your own Notes, Flashcards or Tests."],
            ["📤", "Sent by me", "See what you shared. Tap an item and choose Unshare to take it back."],
            ["📎", "How to share", "Open a note, a flashcard deck, a test or a 3D model and tap Share. Choose one person."]]],
        "settings.html": ["Settings", "Control your account, privacy, look and help from one place.", [
            ["🎨", "Appearance", "Switch between Day and Dark, or pick a colour theme."],
            ["🔐", "Privacy", "Make your account private and manage blocked people."],
            ["💾", "Your data", "Download a copy of your data any time."]]],
        "teachers.html": ["Teachers", "Verified teachers, creators and mentors. Open one to follow or message.", [["🔍", "Search", "Type a name or username to find someone."]]],
        "verify.html": ["Get verified", "Verified accounts can share videos, notes and courses.", [["📄", "Documents", "Send 1 to 3 documents. We check them by hand and keep them private."]]]
    };
    const TOUR = [
        ["👋", "Welcome to Modern Setu", "Your study space: goals, focus timer, notes, tests, flashcards, AI help and a learning community. Here is a 30-second tour."],
        ["🏠", "Home and the bottom bar", "Use the bottom bar to move around: Home, Community, the big + button to create, Chat and Profile."],
        ["⚡", "Study tools", "On Home, tap the round buttons for Ask AI, Study Hub, Notes, Tests and Flashcards. Tap All features for more."],
        ["🔒", "You are in control", "Open Settings (gear icon, top right) for dark mode, privacy and your data. Tap ? on any page for help."]
    ];
    const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    function open() {
        const h = H[page] || ["Help", "", []];
        const steps = h[2].map(s => '<div class="s-row" style="cursor:default"><span class="s-ic t-violet" style="font-size:20px">' + s[0] + '</span><span class="s-t"><b>' + esc(s[1]) + '</b><small style="white-space:normal">' + esc(s[2]) + '</small></span></div>').join("");
        const sh = SetuUI.sheet('<h3>' + esc(h[0]) + ' – how to use</h3><p class="sub">' + esc(h[1]) + '</p>' + (steps ? '<div class="s-card">' + steps + '</div>' : "") +
            '<div class="acts"><a href="help.html" class="s-chip" style="flex:1;text-align:center;padding:12px;border-radius:14px">Full help centre</a><button type="button" class="pri" id="gdClose">Got it</button></div>', { label: "Help" });
        sh.el.querySelector("#gdClose").onclick = () => sh.close();
    }

    function tour(force) {
        let i = 0;
        const s = SetuUI.sheet("", { mid: true, label: "Welcome tour", noFocus: true, onClose: () => { try { localStorage.setItem("setu-tour-done", "1"); } catch (e) {} } });
        const draw = () => {
            const t = TOUR[i], last = i === TOUR.length - 1;
            s.el.innerHTML = '<div style="text-align:center;padding:6px 4px"><div style="font-size:54px;line-height:1">' + t[0] + '</div><h3 style="margin-top:12px;font-size:1.25rem">' + esc(t[1]) + '</h3><p class="sub" style="margin-top:6px">' + esc(t[2]) + '</p>' +
                '<div style="display:flex;justify-content:center;gap:6px;margin:14px 0">' + TOUR.map((_, k) => '<i style="width:' + (k === i ? 20 : 8) + 'px;height:8px;border-radius:9px;background:' + (k === i ? "var(--c-p)" : "var(--c-line)") + '"></i>').join("") + '</div>' +
                '<div class="acts">' + (last ? "" : '<button type="button" id="tkSkip">Skip</button>') + '<button type="button" class="pri" id="tkNext">' + (last ? "Start using Setu" : "Next") + '</button></div></div>';
            const sk = s.el.querySelector("#tkSkip"); if (sk) sk.onclick = () => s.close();
            s.el.querySelector("#tkNext").onclick = () => { if (last) s.close(); else { i++; draw(); } };
        };
        draw();
    }

    function tip() {
        const h = H[page]; if (!h || !h[1]) return;
        const key = "setu-tip:" + page;
        try { if (localStorage.getItem(key)) return; } catch (e) { return; }
        const main = document.querySelector("main"); if (!main) return;
        const d = document.createElement("div"); d.className = "setu-tip"; d.setAttribute("role", "note");
        d.innerHTML = '<span style="font-size:20px">💡</span><span><b>' + esc(h[0]) + '</b>' + esc(h[1]) + ' <a href="#" data-more style="text-decoration:underline;font-weight:600">How to use</a></span><button type="button" aria-label="Hide tip">×</button>';
        d.querySelector("button").onclick = () => { try { localStorage.setItem(key, "1"); } catch (e) {} d.remove(); };
        d.querySelector("[data-more]").onclick = e => { e.preventDefault(); open(); };
        main.insertBefore(d, page === "dashboard.html" ? (main.children[4] || null) : main.firstChild);   // on Home keep search + goals at the very top
    }

    function init() {
        tip();
        let done = true; try { done = localStorage.getItem("setu-tour-done") === "1"; } catch (e) {}
        if (!done && page === "dashboard.html") setTimeout(() => tour(), 700);
    }
    window.SetuGuide = { open, tour, has: () => !!H[page] };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
