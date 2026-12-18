# Modern Setu — GitHub Pages files

This folder contains the public, static website only.

## Publish
1. Back up the existing repository first.
2. Upload the **contents of this folder** to the root of the GitHub Pages repository (not the folder itself).
3. Keep the repository and Pages settings consistent with your chosen public/private source policy. A GitHub Pages site is publicly viewable.
4. Open the deployed site and test signup, login, dashboard, profile, chat, community, PWA install and offline behavior.

## Important security notes
- `auth.js` contains a Supabase publishable key. Publishable keys are designed to be exposed in browser code. They are safe only when database tables, Storage buckets and RPC functions have correct Row Level Security (RLS) and grants.
- Never put Supabase `service_role` / secret keys, Anthropic API keys, passwords, or private credentials in this repository.
- The AI Edge Function and SQL migrations are intentionally not included here; they are in the separate private package.
- Do not assume frontend hiding is security. Enforce permissions in Supabase RLS and server-side functions.

## Service worker
The service worker cache was versioned and now includes `admin.html` and the maskable app icon. After deployment, refresh once online so the new worker can install.
