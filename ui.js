// Modern Setu shared UI helpers: toast, bottom sheet, confirm, prompt.
// Replaces the browser's plain alert()/confirm()/prompt() with friendly in-app versions.
(function () {
    "use strict";
    if (window.SetuUI) return;
    const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    function toast(msg, kind, action) {
        let wrap = document.getElementById("setuToasts");
        if (!wrap) { wrap = document.createElement("div"); wrap.id = "setuToasts"; wrap.setAttribute("role", "status"); wrap.setAttribute("aria-live", "polite"); document.body.appendChild(wrap); }
        const t = document.createElement("div");
        t.className = "setu-toast " + (kind === "ok" || kind === "bad" ? kind : "");
        const s = document.createElement("span"); s.textContent = String(msg); t.appendChild(s);
        if (action && action.label) {
            const b = document.createElement("button"); b.type = "button"; b.textContent = action.label;
            b.onclick = () => { try { action.run(); } catch (e) {} t.remove(); }; t.appendChild(b);
        }
        wrap.appendChild(t);
        while (wrap.children.length > 3) wrap.firstChild.remove();
        setTimeout(() => t.remove(), action ? 6000 : 3200);
    }

    // Opens a bottom sheet (phone style) or a centred dialog (mid:true). Returns {el, close}.
    function sheet(html, opts) {
        opts = opts || {};
        const prev = document.activeElement;
        const ov = document.createElement("div");
        ov.className = "setu-ov" + (opts.mid ? " mid" : "");
        const box = document.createElement("div");
        box.className = "setu-sheet"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true");
        if (opts.label) box.setAttribute("aria-label", opts.label);
        box.innerHTML = '<div class="setu-grab"></div>' + html;
        ov.appendChild(box); document.body.appendChild(ov);
        const lock = document.body.style.overflow; document.body.style.overflow = "hidden";
        let done = false;
        function close(val) {
            if (done) return; done = true;
            document.removeEventListener("keydown", onKey, true);
            document.body.style.overflow = lock; ov.remove();
            try { prev && prev.focus && prev.focus(); } catch (e) {}
            if (opts.onClose) opts.onClose(val);
        }
        function onKey(e) { if (e.key === "Escape") { e.stopPropagation(); close(null); } }
        document.addEventListener("keydown", onKey, true);
        ov.addEventListener("mousedown", e => { if (e.target === ov) close(null); });
        const f = box.querySelector("[autofocus],input,textarea,button"); if (f && !opts.noFocus) setTimeout(() => f.focus(), 30);
        return { el: box, close };
    }

    function confirm(title, text, o) {
        o = o || {};
        return new Promise(res => {
            const s = sheet('<h3>' + esc(title) + '</h3>' + (text ? '<p class="sub">' + esc(text) + '</p>' : "") +
                '<div class="acts"><button type="button" data-v="0">' + esc(o.cancel || "Cancel") + '</button><button type="button" data-v="1" class="' + (o.danger ? "dng" : "pri") + '">' + esc(o.ok || "OK") + '</button></div>',
                { mid: true, label: title, onClose: v => res(v === true), noFocus: true });
            s.el.querySelectorAll("[data-v]").forEach(b => b.onclick = () => s.close(b.dataset.v === "1"));
            const okb = s.el.querySelector('[data-v="1"]'); setTimeout(() => okb && okb.focus(), 30);
        });
    }

    function prompt(title, o) {
        o = o || {};
        return new Promise(res => {
            const field = o.multiline ? '<textarea rows="3" maxlength="' + (o.max || 300) + '" placeholder="' + esc(o.placeholder || "") + '" autofocus></textarea>'
                : '<input type="text" maxlength="' + (o.max || 120) + '" placeholder="' + esc(o.placeholder || "") + '" autofocus>';
            const s = sheet('<h3>' + esc(title) + '</h3>' + (o.text ? '<p class="sub">' + esc(o.text) + '</p>' : "") + field +
                '<div class="acts"><button type="button" data-v="0">Cancel</button><button type="button" data-v="1" class="pri">' + esc(o.ok || "Send") + '</button></div>',
                { mid: true, label: title, onClose: v => res(typeof v === "string" ? v : null) });
            const inp = s.el.querySelector("input,textarea"); if (o.value) inp.value = o.value;
            const go = () => { const v = inp.value.trim(); if (o.min && v.length < o.min) { inp.focus(); toast("Please write at least " + o.min + " characters.", "bad"); return; } s.close(v); };
            s.el.querySelector('[data-v="0"]').onclick = () => s.close(null);
            s.el.querySelector('[data-v="1"]').onclick = go;
            inp.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !o.multiline) { e.preventDefault(); go(); } });
        });
    }

    window.SetuUI = { toast, sheet, confirm, prompt, esc };
})();
