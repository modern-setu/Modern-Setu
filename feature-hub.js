/* Modern Setu feature shortcuts. Pins are saved on this device per account.
   Home shows them as round "quick tool" buttons (like app shortcuts). Manage them in Features. */
(function () {
    'use strict';
    const CATALOG = [
        { id: 'ask', title: 'Ask AI', desc: 'Get step-by-step help with any study doubt.', icon: '🤖', href: 'ask.html', group: 'Learn', tone: 't-violet' },
        { id: 'notes', title: 'My Notes', desc: 'Write and organise your private study notes.', icon: '📝', href: 'notes.html', group: 'Learn', tone: 't-blue' },
        { id: 'tests', title: 'Tests & Practice', desc: 'Timed tests with scores and answer review.', icon: '🧪', href: 'tests.html', group: 'Learn', tone: 't-green' },
        { id: 'flashcards', title: 'Flashcards', desc: 'Make cards and remember faster with smart review.', icon: '🃏', href: 'flashcards.html', group: 'Study', tone: 't-pink' },
        { id: 'study', title: 'Study Hub', desc: 'Focus timer, daily goal, streak and planner.', icon: '⏱️', href: 'study.html', group: 'Study', tone: 't-indigo' },
        { id: 'models', title: '3D Lab', desc: 'Upload 3D models, rotate, zoom and add labels.', icon: '🧊', href: 'models.html', group: 'Study', tone: 't-violet' },
        { id: 'live', title: 'Study Live', desc: 'See who is studying now and the weekly leaderboard.', icon: '📡', href: 'study.html#live', group: 'Study', tone: 't-green' },
        { id: 'shared', title: 'Shared with me', desc: 'Notes, decks and tests friends sent only to you.', icon: '📎', href: 'shared.html', group: 'Social', tone: 't-pink' },
        { id: 'goals', title: 'Goals & Tasks', desc: 'Daily, weekly and lifetime goals with history.', icon: '🎯', href: 'dashboard.html#goalsSec', group: 'Plan', tone: 't-orange' },
        { id: 'community', title: 'Community', desc: 'Watch lessons, read notes and ask doubts.', icon: '🌐', href: 'community.html', group: 'Social', tone: 't-cyan' },
        { id: 'channels', title: 'Channels', desc: 'Follow teachers and see all their lessons.', icon: '📺', href: 'channels.html', group: 'Social', tone: 't-red' },
        { id: 'groups', title: 'Study Groups', desc: 'Study and chat with friends in a group.', icon: '👥', href: 'groups.html', group: 'Social', tone: 't-purple' },
        { id: 'chat', title: 'Messages', desc: 'Private chats with classmates and teachers.', icon: '💬', href: 'chat.html', group: 'Social', tone: 't-blue' },
        { id: 'teachers', title: 'Teachers', desc: 'Find verified teachers and mentors.', icon: '🎓', href: 'teachers.html', group: 'Social', tone: 't-green' },
        { id: 'profile', title: 'My Profile', desc: 'Your photo, bio, stream and followers.', icon: '👤', href: 'profile.html', group: 'Account', tone: 't-slate' },
        { id: 'settings', title: 'Settings', desc: 'Dark mode, privacy, blocked people and your data.', icon: '⚙️', href: 'settings.html', group: 'Account', tone: 't-slate' },
        { id: 'help', title: 'Help centre', desc: 'Simple guides for every feature.', icon: '🛟', href: 'help.html', group: 'Account', tone: 't-orange' }
    ];
    const ESSENTIAL = ['ask', 'study', 'notes', 'tests', 'flashcards', 'models'];   // always pinned on top of Home
    const DEFAULTS = [];                                                         // extra tools the person adds show below Focus / dates
    const key = u => 'modernsetu:home-shortcuts:' + u;
    let uid = null;
    try { uid = (JSON.parse(localStorage.getItem('sb-awfgunaujjkmufawnoxo-auth-token') || '{}').user || {}).id || null; } catch (e) {}
    const user = () => uid || 'local';
    const valid = a => Array.isArray(a) ? a.filter(id => CATALOG.some(x => x.id === id)) : [];
    function get() {
        try { const raw = localStorage.getItem(key(user())); if (raw === null) return DEFAULTS.slice(); return valid(JSON.parse(raw)); } catch (e) { return DEFAULTS.slice(); }
    }
    function set(a) { try { localStorage.setItem(key(user()), JSON.stringify([...new Set(valid(a))])); } catch (e) {} }
    const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

    function card(x, pinned) {
        return '<article class="fh-card rounded-3xl p-4 sm:p-5 bg-white border border-violet-100 shadow-sm flex flex-col min-h-full">' +
            '<div class="flex items-start justify-between gap-3"><span class="fh-icon ' + x.tone + '" style="width:48px;height:48px;border-radius:16px;display:grid;place-items:center;font-size:24px;color:#fff">' + x.icon + '</span>' +
            '<span class="text-xs rounded-full bg-violet-50 text-violet-700 px-2 py-1">' + x.group + '</span></div>' +
            '<h3 class="font-bold text-lg mt-4">' + esc(x.title) + '</h3><p class="text-sm text-gray-500 mt-1 flex-1">' + esc(x.desc) + '</p>' +
            '<div class="flex items-center gap-2 mt-4"><a href="' + x.href + '" class="flex-1 text-center rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-semibold text-sm px-3 py-2.5">Open <span aria-hidden="true">→</span></a>' +
            (ESSENTIAL.includes(x.id) ? '<span class="rounded-xl border px-3 py-2.5 text-sm font-semibold text-gray-500" title="Always pinned on top of Home">📌 On top</span>' : '<button type="button" data-pin="' + x.id + '" aria-pressed="' + pinned + '" class="rounded-xl border px-3 py-2.5 text-sm font-semibold ' + (pinned ? 'text-red-600 border-red-200' : 'text-violet-700 border-violet-200') + '">' + (pinned ? '− Remove' : '+ Add to Home') + '</button>') + '</div></article>';
    }
    const topGet = () => { try { return JSON.parse(localStorage.getItem('setu-top')) || []; } catch (e) { return []; } };
    function renderFeatures() {
        const host = document.getElementById('featureGrid'); if (!host) return;
        const selected = get().filter(id => !ESSENTIAL.includes(id)), q = ((document.getElementById('featureSearch') || {}).value || '').trim().toLowerCase(), group = (document.getElementById('featureFilter') || {}).value || 'All';
        const list = CATALOG.filter(x => (group === 'All' || x.group === group) && (!q || (x.title + ' ' + x.desc + ' ' + x.group).toLowerCase().includes(q)));
        host.innerHTML = list.map(x => card(x, selected.includes(x.id))).join('') || '<p class="text-gray-500 col-span-full p-6 text-center">No features match your search.</p>';
        host.querySelectorAll('[data-pin]').forEach(b => b.addEventListener('click', () => {
            const id = b.dataset.pin, a = get(), on = !a.includes(id);
            set(on ? [...a, id] : a.filter(x => x !== id)); renderFeatures();
            if (window.SetuUI) SetuUI.toast(on ? 'Added to Home' : 'Removed from Home', 'ok');
        }));
        host.querySelectorAll('a[href]').forEach(a => { const x = CATALOG.find(c => c.href === a.getAttribute('href')); if (!x || ESSENTIAL.includes(x.id)) return;
            const b = document.createElement('button'), on = topGet().includes(x.id); b.type = 'button'; b.className = 'rounded-xl border px-3 py-2.5 text-sm font-semibold'; b.textContent = on ? 'Remove from top' : '＋ Top';
            b.onclick = () => { try { localStorage.setItem('setu-top', JSON.stringify(on ? topGet().filter(i => i !== x.id) : [...topGet(), x.id])); } catch (e) {} renderFeatures(); }; a.parentElement.append(b); });
        const count = document.getElementById('pinCount'); if (count) count.textContent = selected.length + ' on Home';
    }
    function tile(x) { return '<a role="listitem" href="' + x.href + '" style="display:flex;flex-direction:column;align-items:center;gap:5px;width:66px;flex:none;text-decoration:none;color:inherit"><span class="' + x.tone + '" style="width:52px;height:52px;border-radius:18px;display:grid;place-items:center;font-size:25px;color:#fff;box-shadow:0 6px 14px rgba(79,70,229,.25)">' + x.icon + '</span><span style="font-size:11px;font-weight:600;text-align:center;line-height:1.15">' + esc(x.title.replace(' & Practice', '').replace('Study ', '').replace('Flash', 'Flash')) + '</span></a>'; }
    function renderHome() {
        const bar = document.getElementById('homeShortcuts');
        if (bar) bar.innerHTML = '<div class="s-scroll" role="list" aria-label="Quick tools">' + [...new Set([...ESSENTIAL, ...topGet()])].map(id => CATALOG.find(x => x.id === id)).filter(Boolean).map(tile).join('') +
            '<a role="listitem" href="features.html" style="display:flex;flex-direction:column;align-items:center;gap:5px;width:66px;flex:none;text-decoration:none;color:inherit"><span style="width:52px;height:52px;border-radius:18px;display:grid;place-items:center;font-size:24px;border:2px dashed var(--c-line,#ddd);color:var(--c-p,#6d28d9)">＋</span><span style="font-size:11px;font-weight:600;text-align:center;line-height:1.15">All features</span></a></div>';
        const box = document.getElementById('addedTools'); if (!box) return;
        const items = get().filter(id => !ESSENTIAL.includes(id)).map(id => CATALOG.find(x => x.id === id)).filter(Boolean);
        box.innerHTML = items.length ? '<div class="grid grid-cols-2 gap-3">' + items.map(x => '<a href="' + x.href + '" class="rounded-3xl p-4 text-white shadow-lg block ' + x.tone + '" style="text-decoration:none"><span style="font-size:26px">' + x.icon + '</span><b class="block mt-2">' + esc(x.title) + '</b><small class="opacity-85">' + esc(x.desc.split('.')[0]) + '</small></a>').join('') + '</div>'
            : '<a href="features.html" class="s-card block p-4 text-center text-sm" style="text-decoration:none"><b class="block">➕ Add your favourite tools here</b><span class="text-gray-500">Open All features and tap + Add to Home. They will show on this page.</span></a>';
    }
    window.ModernSetuFeatures = { catalog: CATALOG, get, set, renderHome };
    document.addEventListener('DOMContentLoaded', () => {
        renderHome();
        if (document.getElementById('featureGrid')) { renderFeatures(); document.getElementById('featureSearch') && document.getElementById('featureSearch').addEventListener('input', renderFeatures); document.getElementById('featureFilter') && document.getElementById('featureFilter').addEventListener('change', renderFeatures); }
        if (typeof db !== 'undefined') db.auth.getSession().then(r => { const u = r.data.session && r.data.session.user.id; if (u && u !== uid) { uid = u; renderHome(); renderFeatures(); } });
    });
})();
