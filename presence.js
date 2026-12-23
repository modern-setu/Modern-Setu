// Online status (green dot on profile and chat)
(async () => {
  const { data } = await db.auth.getSession(), me = data.session && data.session.user.id;
  const ch = db.channel("online", {config: {presence: {key: me || "guest-" + Math.random()}}});
  const paint = () => {
    let at = null, id = null;
    if (typeof profile !== "undefined" && profile) { at = document.getElementById("pLevel"); id = profile.id; }
    else if (typeof other !== "undefined" && other) { at = document.getElementById("tHead"); id = other.id; }
    if (!at) return;
    let t = document.getElementById("onlineDot");
    if (!t) { t = document.createElement("span"); t.id = "onlineDot"; t.title = "Online"; t.setAttribute("role", "img"); t.setAttribute("aria-label", "Online"); t.style.cssText = "width:12px;height:12px;border-radius:50%;background:#22c55e;box-shadow:0 0 0 2px #fff;margin-left:8px;flex:none;display:none;vertical-align:middle"; }
    if (t.previousElementSibling !== at) at.after(t);
    t.style.display = ch.presenceState()[id] ? "inline-block" : "none";
  };
  const track = () => { if (me) document.hidden ? ch.untrack() : ch.track({}); };
  ch.on("presence", {event: "sync"}, paint).subscribe(s => { if (s === "SUBSCRIBED") track(); });
  document.addEventListener("visibilitychange", track); setInterval(paint, 2000);
})();
