# Modern Setu v2 — GitHub Pages files (public)

Public static website only. Upload the **contents** of this folder to the root of your GitHub Pages repository (back up the old repo first).

## After upload
1. Open the site online and refresh once (service worker is now `setu-v25`). Close and reopen the installed app once.
2. Test: signup, login, Home goals, Study Hub, Flashcards, Chat (+ button), Community, Settings.

## Security
`auth.js` holds a Supabase *publishable* key (safe only with correct RLS). Never add service_role keys, Anthropic keys or SQL files here. The private package is separate.

## Needs the private package (optional)
- `sql/05-study-hub.sql` for cloud Study Hub, `sql/06-optional-features.sql` to sync flashcards/exam/goal/saved posts across devices. Without them those features still work on the device.
