# MAEVRO — Supabase-connected foundation

This package updates the supplied static frontend and adds a forward-only SQL migration.

## Files
- `index.html`, `style.css`, `script.js`: replacement frontend files.
- `migrations/001_secure_core.sql`: additive/idempotent core schema and RLS migration.
- `SETUP.md`: deployment and configuration notes.

## Supabase project
The frontend is configured with the project URL and publishable key supplied by the project owner. A Supabase publishable key is intended for browser use; do not use a `service_role` or secret key in frontend code.

## Current implemented frontend flows
- Supabase email/password sign-up and sign-in.
- Email verification flow (requires Auth email confirmation enabled).
- Password reset request.
- Profile row creation through an Auth trigger.
- Feed read from Supabase with RLS.
- Create text posts and upload JPG/PNG/WebP images (5 MB maximum) to private `post-media`.
- Like/unlike, save/unsave, basic post search, profile-owned post view.
- Empty states instead of demonstration users/posts.
- Responsive navigation and SVG line icons.

## Not yet production-complete
The supplied source project was a small static prototype. It did not contain implemented messaging, comments UI, follows UI, notifications UI, moderation UI, admin UI, account settings, video upload, appeals, or a Mastercommerce API contract. This package does not pretend those are complete. The migration provides foundational tables and policies for some of these capabilities, but the corresponding application workflows still need implementation and tests.

## Deploy
1. Back up the current MAEVRO Supabase database.
2. Apply `migrations/001_secure_core.sql` in the MAEVRO project's Supabase SQL Editor, preferably first in a separate development project.
3. Deploy the three frontend files to the same static hosting directory. Keep the filenames exactly `index.html`, `style.css`, `script.js`.
4. In Supabase Auth settings, configure the production Site URL and allowed redirect URLs.
5. Enable email confirmation and configure reliable SMTP before inviting real users.
6. In Storage, verify the `post-media` bucket is private and that the migration's policies are present.
7. Test with at least two ordinary accounts, including private-profile and block scenarios.
8. Set the first admin role manually in SQL Editor only after verifying the intended user's UUID:
   `insert into public.admin_roles(user_id, role) values ('<verified-auth-user-uuid>', 'admin');`

## Important implementation notes
- The app uses the Supabase JS v2 CDN. A network connection is required.
- Private bucket objects are not public URLs. The client stores the storage object path and requests a one-hour signed URL for posts returned by RLS. Verify this carefully with multiple accounts and private profiles; do not switch the bucket public as a shortcut.
- The initial UI currently limits post media to images. Images are stored in a private bucket; the feed requests short-lived signed URLs only for posts the current user is allowed to read. Videos and message attachments need dedicated validation, policies and UI.
- The create-conversation RPC is foundational only; direct messaging UI, invitation acceptance and group management remain outstanding.
- Mastercommerce AI is intentionally not connected. Obtain its actual API contract and credentials, then integrate through a server-side Edge Function. Never place AI provider credentials in this repository.
- The publishable key is not a secret, but database safety depends on RLS and storage policies. Never add a service-role key to browser JavaScript.
- Do not use this package as proof of production readiness. Run security review, migration rehearsal, browser/device testing, and abuse/rate-limit testing first.
